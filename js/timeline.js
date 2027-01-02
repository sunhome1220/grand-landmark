/* ---------- 時間軸模式：貴陽街二段 1709 → 今天、台北城 1875 → 今天（Sean 2026/12/28） ----------
   網址 ?mode=time 或分享連結的 gy 參數進入。這支只有切換、控制列、標籤與畫面接手；建模在 js/gy-*.js，第一次進入才載入，平常開頁不會變慢。
   e＝年代座標（0 1709、1 1792、2 1853、3 1908、4 今天、5 2036），見 js/gy-core.js。1709–1908 畫歷史場景 GY.H；今天畫主頁場景 S 加上 GY.today；3.62–3.95 兩者淡接。
   台北城的地點資料（年代、事件、標籤、視角）在 js/fc-place.js，建模在 js/fc-*.js。
   兩個地點是同一個場景、同一片地面和河，換地點只換視角、標籤和滑桿刻度（Sean 2026/12/28：「應該只是不同視角，模型應該同步？」）。
   X＝目前的地點，X.G＝它的命名空間（GY 或 FC）。兩邊的 e 刻度不同（各自的五個年份），st.e 是目前地點的；每一格換算成年份，再算出另一個地點的 e */
const TL = (() => {
  const $ = (t, a = {}, h) => { const e = document.createElement(t); for (const k in a) k === 'on' ? e.addEventListener('click', a[k]) : e.setAttribute(k, a[k]); if (h != null) e.innerHTML = h; return e }, V3 = a => new T.Vector3(...a);
  const get = (k, d) => { try { return localStorage.getItem('qiaolian-tl-' + k) || d } catch (_) { return d } }, put = (k, v) => { try { localStorage.setItem('qiaolian-tl-' + k, v) } catch (_) { } };
  let play = null;   /* 自動播放（js/autoplay.js），控制列建好後才接上 */
  const st = { on: false, ready: false, e: 1, tw: null, lab: get('lab', '1') === '1', ghost: get('ghost', '0') === '1', canalGhost: get('canal-ghost', '0') === '1', sunFlow: get('sunflow', '1') === '1', view: 'all', focus: '', cam: null, min: false, snaps: [], lastSnap: null, gps: null }, D0 = 3.62, D1 = 3.95;
  /* 里程碑刻度年份（滑桿上的阻尼吸附點） */
  const MILESTONES = {
    fc: [1884, 1895, 1904, 1909, 1919, 1936, 1945, 1966, 1978, 1989, 1999, 2016, 2017.6, 2026, 2029.9, 2036],
    gy: [1709, 1738, 1792, 1853, 1908, 1945, 1947, 1968, 2026, 2036]
  };
  /* 事件文字：史實依 Sean 提供的影片腳本 */
  const EV = [[1709, '漢人與平埔族交易番薯，形成番薯市街'], [1738, '龍山寺動土'], [1740, '龍山寺中殿竣工'], [1787, '清水巖祖師廟創建'], [1792, '一府二鹿三艋舺，八里坌開港後帆船雲集'], [1853, '頂下郊拚，祖師廟被燒'], [1856, '青山宮動工'], [1860, '河道淤積，大船難進，商業移往大稻埕'], [1908, '市區改正，番薯市街拓寬，改名歡慈市街'], [1920, '艋舺改名萬華'], [1927, '龍山寺前的水池填平後，改成龍山寺公園'], [1945, '台北大空襲，龍山寺正殿燒毀'], [1947, '改名貴陽街，港口成為堤防與河濱公園'], [1968, '華江橋通車；龍山寺前蓋起龍山商場'], [1993, '捷運板南線施工，龍山商場拆除'], [2000, '貴陽街二段現況']];
  /* 廟的興建與增修（出處見 js/gy-temple.js） */ EV.push([1744, '新興宮（媽祖廟）創建'], [1790, '清水巖祖師廟落成，三進兩護龍'], [1813, '新興宮毀於火災，1825 年重修完成'], [1859, '青山宮落成'], [1867, '清水巖重建，1875 年完工'], [1935, '新富町食料品小賣市場落成（今新富町文化市場）'], [1938, '青山宮前殿重修'], [1979, '青山宮後殿改建成高樓']); EV.sort((a, b) => a[0] - b[0]);
  const ZUSHI_M = [1787, 1790, 1817, 1853, 1867, 1875, 1896, 1922, 1940, 1952, 1971, 1985, 1995, 2024, 2026, 2028.9];
  const ZUSHI_YR = [1787, 1853, 1867, 1940, 1971, 2026];
  const ZUSHI_EV = [
    [1709, '祖師廟創建前：艋舺番薯市街尚未建廟'],
    [1787, '乾隆 52 年：安溪移民動工創建清水巖'],
    [1790, '乾隆 55 年：清水巖落成，三進兩護龍'],
    [1817, '嘉慶 22 年：遭颱風侵襲，募資五千銀元首度大修'],
    [1853, '咸豐 3 年：頂下郊拚戰火焚毀，僅存焦黑殘垣'],
    [1867, '同治 6 年：白其祥發起重建三殿兩護龍'],
    [1875, '光緒元年：重建完工'],
    [1884, '光緒 10 年：清法戰爭淡水之役，光緒帝御賜「功資拯濟」匾'],
    [1896, '日治初期：廟宇借作國語學校附屬學校（老松國小前身）'],
    [1915, '1915 年：總督府圖書館臨時事務所設於後殿'],
    [1922, '1922 年：臺北州立二中（今成功高中）於清水巖創校'],
    [1940, '1940 年：後殿遭大火焚毀未再重建，格局縮為兩殿兩護龍'],
    [1952, '戰後 1950 年代：違建與店面陸續佔據後殿空地及廟口'],
    [1971, '1971 年：長沙街拓寬，北側右護龍被切除約十分之三'],
    [1985, '1985 年：公告指定為三級古蹟（今市定古蹟）'],
    [1995, '1990s–2013：清拆後殿違建為空地，考古試掘重現後殿基址'],
    [2024, '2024 年：北側右護龍修復啟用文昌殿與地藏殿'],
    [2026, '2026 年底：收回廟前土地開拆店面（貴陽街側剩鋼骨圍籬）'],
    [2028, '完工後（模擬）：廟口店面拆除、廟埕重新打開']
  ];
  /* 手機上只放得下約 22 個字 */
  const XIE_EV = [
    [1709, '謝宅還沒有蓋'],
    [1890, '約 1890：歐陽長庚蓋三落大厝，開建發船頭行'],
    [1920, '約 1920：拓寬道路，門廳改成騎樓街屋'],
    [1945, '1945：歐陽家因債務，賣給布商謝溪圳'],
    [1952, '1952：前落改星光旅社，後落改月光浴室'],
    [1971, '1971：浴室因煤煙停業，改建四層公寓'],
    [1999, '1999：指定為市定古蹟，旅社同年歇業'],
    [2022, '2022：文資審議會通過修復計畫'],
    [2026, '今天：鷹架鋼棚照照片，破損雜草為示意'],
    [2027, '修復何時動工、完工，沒查到公布時程'],
    [2035, '想像圖，非官方設計']
  ];
  /* 四處老屋（js/oldhouses-a.js、oldhouses-b.js）：出處寫在那兩支的開頭 */
  const LIN_EV = [
    [1709, '萬華林宅還沒有蓋（早年的矮房為示意）'],
    [1931, '1931：林家買下這塊地，準備蓋新家'],
    [1935, '1935：落成（另一說 1932），林家大家族同住'],
    [1965, '戰後：房子變舊，頂樓加了雨遮（示意）'],
    [2000, '2000：指定為市定古蹟'],
    [2009, '2009：雨遮掉落砸車，62 位產權人談修復'],
    [2010, '2010：家族整合產權，籌備並進行修復'],
    [2013, '2013：修復完成'],
    [2016, '2016：星巴克進駐，用租金養古蹟'],
    [2026, '今天：樓下喝咖啡，樓上仍是林家公媽廳']
  ];
  const JIN_EV = [
    [1709, '金義合行還沒有蓋（早年的矮房為示意）'],
    [1884, '1884：陳義塗創立玻璃工場'],
    [1927, '1927：蓋起三開間的三層洋樓'],
    [1936, '1936：南側增建一間'],
    [1958, '1958：登記為股份有限公司，經營陶瓷'],
    [1984, '1984：結束陶瓷工廠，改做進口經銷'],
    [2021, '2021：列市定古蹟，不蓋 14 層商辦'],
    [2026, '今天：等待修復，動工時程沒查到']
  ];
  const CI_EV = [
    [1709, '慈惠醫院還沒有蓋（早年的街屋為示意）'],
    [1930, '約 1930 年代：醫師王式玉開設慈惠醫院'],
    [1944, '1944：王式玉被徵召當軍醫'],
    [1945, '1945：神靖丸沉沒罹難，醫院關閉'],
    [1955, '戰後：一樓租給小吃店，二樓長年關著'],
    [2023, '2023：登錄歷史建築'],
    [2025, '2025：修復計畫進行中，還沒查到動工'],
    [2026, '今天：紅磚二樓還在，樓下是臭豆腐店']
  ];
  const BP_EV = [
    [1709, '剝皮寮還沒有成街'],
    [1799, '1799：地契上已有這條街，窄巷平房'],
    [1908, '1908：市區改正，廣州街側蓋起牌樓厝'],
    [1941, '1941：劃為老松公學校用地，從此限建'],
    [1955, '戰後：限建讓老房子意外留下來'],
    [1988, '1988：決定徵收'],
    [1997, '1997 底：接到拆除通知，居民組自救會'],
    [1999, '1999/6：居民強制遷離，街區圍起來'],
    [2004, '2004–2009：分區整修（先後為示意）'],
    [2009, '2009：整修驗收，開放參觀'],
    [2010, '2010：登錄歷史建築群'],
    [2026, '今天：藝文街區與鄉土教育中心']
  ];
  /* 龍山寺（js/gy-lungshan.js）、總督府（js/fc-1945.js）：出處寫在那兩支的開頭 */
  const LS_EV = [[1709, '還沒有龍山寺'], [1738, '1738：5 月動土'], [1740, '1740：2 月中殿竣工安座'], [1755, '前殿、護龍加建（年份為推估）'], [1761, '三進兩護龍的格局（示意）'], [1815, '1815：地震，除佛座外全倒'], [1816, '1815 年底重修竣工'], [1867, '1867：颱風暴雨毀四壁'], [1868, '1867 年底修好'], [1920, '1920：動工改成宮殿式'], [1924, '1924：竣工，現在的規模'], [1945, '1945：空襲燒毀正殿，觀音像倖存'], [1946, '1945 年底正殿簡單修好'], [1952, '1952：正殿重建開工'], [1957, '1957：正殿重建竣工']];
  const GG_EV = [[1875, '還沒有總督府'], [1912, '1912：6 月動工'], [1919, '1919：3 月完工'], [1945, '1945：正面炸出大洞，塔樓傾斜'], [1946, '準備修復'], [1947, '1947：7 月修復動工'], [1948, '1948：年底修好，改稱介壽館'], [1949, '修復後的樣子'], [2006, '正式名稱定為總統府']];
  /* 西本願寺（js/honganji.js、honganji-old.js、honganji-wall.js）：出處寫在 honganji.js 的開頭 */
  const HG_EV = [[1709, '還是空地'], [1897, '1897：本願寺派買下新起町的地'], [1900.34, '1900：5 月第一代本堂動工'], [1901.7, '1901：9 月落成，改稱臺北別院'], [1921.77, '1921：御廟所動工'], [1922.47, '1922：樹心會館、鐘樓動工'], [1923.13, '1923：御廟所、會館、鐘樓完工'], [1924.03, '1924/1：集會所燒毀'], [1924.68, '1924/9：輪番所完工'], [1930.5, '1930：第二代本堂動工'], [1931.95, '1931 年底：第二代本堂完工'], [1934.27, '1934：庫裡、山門、參道完成'], [1945.9, '戰後：警備總部等單位進駐'], [1949.6, '1949 起：院子蓋滿違建'], [1954.5, '1950 年代：成為理教總公所'], [1975.26, '1975/4：大火，本堂只剩臺座'], [1977.2, '臺座上蓋起簡易的理教堂'], [2004.18, '2004：外牆雕繪完成'], [2005.56, '2005：違建拆除，會館失火剩磚牆'], [2006.2, '2006：公告古蹟、歷史建築'], [2011.4, '2011：動工修復'], [2013.5, '2013：修復完成，廣場開放'], [2014.3, '2014：臺北市文獻委員會進駐']];
  const HW_EV = [[1709, '還沒有這道牆'], [1999, '鐵路地下化後的通風口（年份推估）'], [2003.6, '外牆雕繪施工（示意）'], [2004.18, '2004/3：「台灣歷史風貌雕繪」完成']];
  const fo = (EV, ...Y) => ({ M: Y, YR: Y, EV });
  /* 有自己年表的視角：刻度、年代按鈕、事件 */
  const FOC = { ls: fo(LS_EV, 1738, 1740, 1815, 1924, 1945, 1957, 2026), gg: fo(GG_EV, 1912, 1919, 1945, 1947, 1949, 2026), zs: { M: ZUSHI_M, YR: ZUSHI_YR, EV: ZUSHI_EV }, xz: { M: [1890, 1920, 1952, 1971, 1999, 2026, 2036], YR: [1890, 1920, 1952, 1971, 1999, 2026, 2036], EV: XIE_EV }, bp: fo(BP_EV, 1799, 1908, 1941, 1998, 2001, 2005, 2026), ci: fo(CI_EV, 1900, 1930, 1945, 1970, 2026), lin: fo(LIN_EV, 1900, 1935, 1980, 2012, 2016, 2026), jin: fo(JIN_EV, 1900, 1927, 1936, 1970, 2026), hg: fo(HG_EV, 1899, 1902, 1923, 1932, 1970, 1976, 2008, 2026), hw: fo(HW_EV, 1970, 1999, 2004, 2026) };
  /* 標籤：[文字, 位置, 從 e, 到 e, 優先（小的先放）] */
  const LB = [['龍山寺池', [5, 5, 420], .373, 3.136, 2, 0], ['龍山寺公園', [5, 9, 412], 3.161, 3.508, 2, 0], ['龍山商場', [5, 9, 415], 3.508, 3.728, 2, 0], ['艋舺公園', [6, 12, 454], 3.823, 9, 2, 0], ['剝皮寮（窄巷平房）', [235, 9, 357], 1.115, 3.0, 1, 0, 'bp'], ['廣州街牌樓厝', [215, 12, 383], 3.0, 9, 1, 0, 'bp'], ['173 巷（清代老街）', [250, 8, 356], 3.0, 9, 2, 0, 'bp'], ['剝皮寮歷史街區', [285, 11, 372], 3.863, 9, 1, 0, 'bp'], ['原慈惠醫院（店面）', [226, 11.5, -4], 3.314, 9, 1, 0, 'ci'], ['星巴克', [-154, 14.5, 736], 3.915, 9, 1, 0, 'lin'], ['公媽廳', [-143, 18.5, 734], 3.229, 9, 2, 0, 'lin'], ['第一代本堂', [688, 12.5, -51], 2.885, 3.19, 1, 0, 'hg', 1], ['集會所', [735, 8, -43], 2.885, 3.136, 2, 0, 'hg', 1], ['第二代本堂', [683, 24, -10], 3.203, 3.57, 1, 0, 'hg', 1], ['本堂臺座（火災後）', [689, 5.5, -10], 3.57, 3.827, 1, 0, 'hg', 1], ['本堂臺座（文獻館）', [691, 5.5, -10], 3.894, 9, 1, 0, 'hg', 1], ['御廟所', [685, 20.5, 24], 3.128, 3.57, 1, 0, 'hg', 1], ['御廟所臺基', [688, 2.3, 24], 3.57, 9, 2, 0, 'hg', 1], ['鐘樓', [738, 11.7, 13.5], 3.128, 9, 1, 0, 'hg', 1], ['樹心會館', [717, 8.3, 43], 3.128, 3.827, 1, 0, 'hg', 1], ['樹心會館（燒得只剩磚牆）', [717, 4.6, 43], 3.827, 3.878, 1, 0, 'hg', 1], ['樹心會館', [717, 8.3, 43], 3.891, 9, 1, 0, 'hg', 1], ['輪番所', [738.4, 6.6, -31.4], 3.141, 9, 2, 0, 'hg', 1], ['庫裡', [710, 10, -36.5], 3.223, 3.827, 2, 0, 'hg', 1], ['山門', [747, 7.5, -5], 3.223, 3.453, 1, 0, 'hg', 1], ['參道', [727, 0.6, -6], 3.894, 9, 3, 0, 'hg', 1], ['違建聚落', [717, 4.5, 10], 3.381, 3.827, 2, 0, 'hg', 1], ['台灣歷史風貌雕繪', [756.6, 3.4, -22], 3.815, 9, 2, 0, 'hw', 1], ['1936 增建', [126.5, 12, 662], 3.237, 9, 2, 0, 'jin'], /* 謝宅的標籤有引線，座標就是引線要點到的屋頂或招牌 */ ['建發船頭行', [70.1, 5.8, -85.4], 2.68, 3.035, 1, 0, 'xz', 1], ['正廳', [46.2, 7.4, -90.6], 2.68, 3.95, 2, 0, 'xz', 1], ['正廳（鋼棚下）', [46.2, 8.9, -90.6], 3.95, 4.88, 2, 0, 'xz', 1], ['正廳', [46.2, 7.4, -90.6], 4.88, 9, 2, 0, 'xz', 1], ['轉角騎樓街屋', [70.7, 10.7, -87], 3.1, 3.37, 1, 0, 'xz', 1], ['星光旅社', [70.5, 8.4, -94.6], 3.37, 3.95, 1, 0, 'xz', 1], ['星光旅社舊招牌', [70.2, 8.1, -95.4], 3.95, 4.88, 1, 0, 'xz', 1], ['月光浴室', [23.2, 8.7, -95.6], 3.37, 3.533, 1, 0, 'xz', 1], ['修復後的謝宅（想像）', [70.7, 10.7, -87], 4.88, 9, 1, 0, 'xz', 1], ['天井・石條牆展示（想像）', [57, 1, -88], 4.88, 9, 2, 0, 'xz', 1], ['四層公寓（原月光浴室）', [24.8, 13.6, -95.5], 3.535, 9, 2, 0, 'xz', 1], ['祖師廟廟埕（推估）', [236, 7, -12], 4.21, 9, 1], ['祖師廟後殿（乾隆原建）', [318, 13, -9], 0.94, 2.0, 2, 0, 'zs'], ['祖師廟後殿（1940 焚毀）', [318, 13, -9], 2.26, 3.27, 2, 0, 'zs'], ['祖師廟焚毀殘垣', [290, 10, -14], 2.0, 2.25, 1, 0, 'zs'], ['北側右護龍（1971 拓寬切除）', [292, 11, -34], 2.26, 3.53, 2, 0, 'zs'], ['祖師廟後街', [342, 9, -8], 0.94, 2.96, 3, 0, 'zs'], ['蓮花池（清代沼澤）', [186, 7, 212], -1, 2.96, 3], ['西門外水田・水塘', [388, 8, -88], -1, 2.96, 4, 0, 'zs'], ['番薯市街', [-75, 12, 8], -1, 2.96, 0], ['歡慈市街', [-75, 13, 7], 2.96, 3.33, 0], ['貴陽街二段', [-75, 24, 7], 3.33, 9, 0], ['大溪口', [-222, 7, 34], -1, .75, 1], ['艋舺碼頭', [-222, 9, 14], .75, 2.35, 1], ['淤積的泥灘', [-345, 5, 30], 2.2, 3.3, 1], ['淡水河', [-640, 4, -30], -1, 3.3, 3, 1], ['堤防', [-315, 9, 48], 3.4, 9, 1], ['華江河濱公園', [-440, 8, 30], 3.5, 9, 1], ['淡水河', [-1450, 6, -80], 3.5, 9, 3, 1], ['台北城', [1340, 40, -142], 2.6, 2.93, 2, 1], ['大稻埕', [820, 14, -1472], 2.1, 3.3, 3, 1], ['往龍山寺的舊街', [2, 9, 150], .8, 3.1, 4], ['西園路', [2, 12, 90], 3.5, 9, 4], ['華西街', [-145, 14, 60], 3.5, 9, 5], ['康定路', [212, 14, -70], 3.5, 9, 5]];
  /* 視角：鏡頭、注視點（以貴陽街／西園路口為原點） */
  const VW = { all: ['全景', [-430, 235, 300], [-50, 0, 20]], dock: ['碼頭', [-395, 34, 96], [-190, 4, 2]], st: ['街上', [-153, 4.3, 11], [-88, 3.9, 7.2]], qs: ['青山宮', [-48, 4.7, -.3], [-35, 5.4, 13]], zs: ['祖師廟', [228, 32, -40], [292, 5, -14]], xz: ['謝宅', [95, 23, -106], [62, -3, -87]], bp: ['剝皮寮', [124, 36, 402], [212, -12, 372]], ci: ['慈惠醫院', [205, 10, 13], [227, .5, -6]], lin: ['林宅', [-186, 13, 722], [-147, -1, 735]], jin: ['金義合行', [96, 9, 656], [130, -1, 656]], hg: ['西本願寺', [775, 41, 40], [697, 2, -8]], hw: ['外牆雕繪', [765.5, 2.5, -20.2], [757, 1.95, -22.3]], ls: ['龍山寺', [-30, 40, 418], [2, -10, 326]] };

  /* 地點 */
  const PLS = {
    gy: { k: 'gy', n: '貴陽街', t: '貴陽街二段時間軸', gate: '🕰 貴陽街時間軸 1709 → 今天', c: [2345, -650, 700], YR: [1709, 1792, 1853, 1908, 2026], e0: 1, far: { all: 1.35, ls: 1.3, zs: 1.3, xz: 1.35, bp: 1.4, ci: 1.35, lin: 1.35, jin: 1.4, hg: 1.5, hw: 1 }, EV, LB, VW, get G() { return GY }, sun: { x: 20, z: 60, r: 290, far: 1400, nb: .25, m: 1 } },
    fc: { ...FCPL, get G() { return FC } }
  }; let X = PLS.gy;

  /* ---------- 控制列 ---------- */
  const ui = $('div', { id: 'tlui', hidden: '' }), lay = $('div', { id: 'tl-lab', 'aria-hidden': 'true' }), pan = $('div', { id: 'tlp' });
  /* 地點選單（Sean 2026/12/31：「下方 UI 优化精简，地点可以分群组」）：兩個地點的視角合在一起分群組，[地點, 視角, 改用的名稱]。
     沒列在這裡的視角會自動排在自己地點那一組的最後面 */
  const GRP = [['艋舺', [['gy', 'all', '貴陽街全景'], ['gy', 'st', '貴陽街上'], ['gy', 'dock']]], ['寺廟', [['gy', 'ls'], ['gy', 'zs'], ['gy', 'qs'], ['gy', 'hg'], ['gy', 'hw', '西本願寺外牆雕繪'], ['fc', 'm']]], ['老屋', [['gy', 'xz'], ['gy', 'bp'], ['gy', 'lin'], ['gy', 'ci'], ['gy', 'jin']]], ['台北城', [['fc', 'all', '台北城全景'], ['fc', 'w'], ['fc', 'g']]], ['城門', [['fc', 'n'], ['fc', 'e'], ['fc', 's']]], ['官廳', [['fc', 'gg'], ['fc', 's1']]]];
  for (const [p, i] of [['gy', 0], ['fc', 3]]) for (const v in PLS[p].VW) if (!GRP.some(g => g[1].some(q => q[0] === p && q[1] === v))) GRP[i][1].push([p, v]);
  const vName = (p, v) => { for (const g of GRP) for (const q of g[1]) if (q[0] === p && q[1] === v) return q[2] || PLS[p].VW[v][0]; return '' };
  pan.innerHTML = `<div class="tl-pop" id="tl-gp" role="group" aria-label="地點" hidden>${GRP.map(g => `<div class="tl-g"><b>${g[0]}</b><div>${g[1].map(([p, v]) => `<button type="button" data-g="${p}" data-v="${v}">${vName(p, v)}</button>`).join('')}</div></div>`).join('')}</div>
<div class="tl-pop" id="tl-op" role="group" aria-label="更多選項" hidden><div class="tl-ch"><button type="button" data-t="lab">🏷 標籤</button><button type="button" data-l="1" id="tl-lt">☀️ 上午</button><button type="button" data-cn="1" id="tl-cn">💧 舊水圳</button><button type="button" data-t="ghost">👻 未到地標</button><button type="button" data-fw="1" id="tl-fw" title="台北 101、大稻埕煙火（示意）" hidden>🎆 煙火</button><button type="button" data-lt="1" id="tl-l101" title="在台北 101 點亮自己輸入的字（模擬）" hidden>✨ 101 點燈</button></div></div>
<div class="tl-hd"><span class="tl-go1"></span><b id="tl-y"></b><span id="tl-ev"></span><button type="button" data-ev="1" id="tl-ev-go" hidden></button><button id="tl-min" type="button" aria-label="收合控制列">▾</button></div><div class="tl-ax"><div class="tl-rw"><div id="tl-ticks" aria-hidden="true"></div><input id="tl-r" type="range" min="0" max="5" step="0.01" aria-label="年代滑桿"></div><div class="tl-ys" role="group" aria-label="年代"></div></div><div class="tl-bar"><button type="button" data-o="tl-gp" aria-expanded="false"><span id="tl-at"></span></button><span class="tl-sp1"></span><button type="button" id="tl-share" title="分享當下景點、鏡頭、時間點與所有設定">🔗 分享</button><button type="button" data-o="tl-op" aria-expanded="false">⋯ 更多</button></div>`;
  /* 兩個選單：一次只開一個，點選單外面就收起來 */
  const pop = id => { let o = false; pan.querySelectorAll('.tl-pop').forEach(p => { p.hidden = p.id !== id || !p.hidden; o = o || !p.hidden }); pan.querySelectorAll('[data-o]').forEach(b => { const v = !document.getElementById(b.dataset.o).hidden; b.classList.toggle('on', v); b.setAttribute('aria-expanded', v) }); document.body.classList.toggle('tlpop', o) };
  document.addEventListener('pointerdown', e => { if (document.body.classList.contains('tlpop') && !e.target.closest('.tl-pop,[data-o]')) pop() }, true); addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('tlpop')) pop() });
  const note = $('div', { id: 'tl-note' }, '歷史場景為示意，非精確復原'), wait = $('div', { id: 'tl-wait', class: 'lb', hidden: '' }), fade = $('div', { id: 'tl-fade' }); ui.append(lay, note, pan, wait, fade); view.appendChild(ui);
  { const b = $('button', { type: 'button', 'data-m': 'time', 'aria-pressed': 'false', title: '貴陽街二段、台北城的歷史時間軸' }, '🕰 時間軸'); document.getElementById('modesw').appendChild(b) }
  /* 三層事件焦點：1. 單一景點（點擊標籤切換）→ 2. 區域事件 → 3. 拉高俯瞰全城大事件（cam.position.y > 260） */
  const MACRO_EV = [
    [1709, '【臺北】漢人墾殖，番薯市街形成'],
    [1738, '【臺北】艋舺龍山寺創建'],
    [1860, '【臺北】淡水開港，貿易北移大稻埕'],
    [1884, '【臺北】臺北府城竣工，五座城門落成'],
    [1895, '【臺北】日治開始，臺灣總督府設立'],
    [1908, '【臺北】市區改正，拆除城牆闢建三線道'],
    [1945, '【臺北】台北大空襲'],
    [1968, '【臺北】華江橋通車，現代都市擴張'],
    [1993, '【臺北】捷運工程展開，舊商場陸續拆除'],
    [2016, '【臺北】北門廣場重現，西區門戶計畫啟動'],
    [2026, '【臺北】今日臺北']
  ];
  const MACRO_M = MACRO_EV.map(e => e[0]);
  const LM_EV = {
    '新富町': [[1935, '新富町食料品小賣市場落成（6/28 開業）'], [1955, '戰後周邊攤販聚集、加蓋鐵皮'], [2006, '指定為臺北市定古蹟'], [2013, '古蹟本館空間修復完工'], [2015, '東三水街入口意象微改造'], [2017, '「新富町文化市場」正式對外開放']],
    '剝皮寮': [[1799, '清代地契出現福地寮街名'], [1908, '市區改正，廣州街側改建牌樓厝'], [1941, '劃為老松公學校用地，從此限建保存'], [1999, '強制遷離圍籬，居民爭取保留'], [2006, '東側修復完成'], [2009, '全區驗收開放為歷史街區']],
    '老松國小': [[1896, '創校（日治國語學校附屬學校）'], [1920, '興建 RC 三翼 U 型古蹟校舍與大草地操場'], [2006, '校舍登錄臺北市定古蹟'], [2025, '老松國小故事牆完工，呈現萬華百年產業記憶']],
    '慈惠醫院': [[1930, '醫師王式玉開設慈惠醫院'], [1945, '戰後關閉，一樓改作小吃店面'], [2023, '登錄臺北市歷史建築']],
    '西本願寺': [[1901, '第一代本堂（朝南）落成'], [1931, '原地改建第二代本堂（朝東）'], [1945, '挺過台北大空襲，戰後改作警總／理教公所'], [1975, '大火焚毀本堂與庫裡，僅餘基座與殘牆'], [2013, '修復完成，開放西本願寺廣場'], [2026, '輪番所修復開放（八拾捌茶輪番所）、萬華故事節點']],
    '西門紅樓': [[1908, '新起街市場（八角堂與十字樓）落成'], [1945, '戰後轉型「紅樓劇場／戲院」'], [1997, '戲院熄燈並指定為三級古蹟'], [2000, '7/22 大火燒毀十字樓，八角堂倖存'], [2002, '紙風車基金會進駐推動古蹟再造'], [2015, '十字樓修復完成為「16 工房」'], [2018, '八角堂整修完畢，百年紅樓全面重啟']],
    '北門': [[1884, '承恩門（北門）竣工'], [1908, '城牆拆除，保留北門'], [1976, '忠孝橋引道包夾北門'], [2016, '拆除忠孝橋引道，重現北門廣場']],
    '東門': [[1884, '景福門（東門）竣工'], [1966, '改建為北方宮殿式'], [2026, '現況景福門圓環']],
    '南門': [[1884, '麗正門（南門）竣工'], [1966, '改建為北方宮殿式']],
    '小南門': [[1884, '重熙門（小南門）竣工'], [1966, '改建為北方宮殿式'], [1978, '愛國西路高架橋經過上方'], [2001, '高架橋拆除']],
    '臺大醫院': [[1916, '臺大醫院舊館（西址）落成'], [1991, '東址新大樓啟用'], [1998, '舊館指定為臺北市定古蹟']]
  };
  const findLmEv = name => { if (!name) return null; for (const k in LM_EV) if (name.includes(k)) return { key: k, EV: LM_EV[k], M: LM_EV[k].map(e => e[0]) }; return null };
  const activeTier = () => {
    const h = typeof cam !== 'undefined' ? cam.position.y : 0;
    if (h > 260) return { kind: 'macro', EV: MACRO_EV, M: MACRO_M, tag: '' };
    if (st.lmSel && st.lmSel.EV) return { kind: 'lm', EV: st.lmSel.EV, M: st.lmSel.M, tag: `［${st.lmSel.key}］` };
    const fo = foc();
    if (fo) return { kind: 'foc', EV: fo.EV, M: fo.M, tag: '' };
    return { kind: 'reg', EV: X.EV, M: MILESTONES[X.k] || [], tag: '' };
  };
  let lastTierKey = '';
  const foc = () => X.VW[st.focus] && FOC[st.focus] || null;   /* 目前視角自己的年表，沒有就是 null */
  const now = e => e > 3.97 && e < 4.03;   /* 4 今天、5 2036；4 之後是未來（年份由 js/years.js 接手） */
  const q = s => ui.querySelector(s), rng = q('#tl-r'), ticksEl = q('#tl-ticks');
  /* 滑桿里程碑刻度點 */
  const buildTicks = () => {
    st.snaps = [];
    if (!ticksEl) return;
    let g = null;
    try { g = X.G } catch (_) { }
    if (!g || !g.e) return;
    const tr = activeTier(), ys = tr.M, kept = [];
    lastTierKey = tr.kind + ':' + (tr.tag || X.k);
    for (const y of ys) {
      const ev = Math.max(0, Math.min(5, g.e(y)));
      if (!kept.some(o => Math.abs(o.e - ev) < .0165)) kept.push({ y, e: ev });
    }
    ticksEl.innerHTML = '';
    for (const m of kept) {
      const i = document.createElement('i');
      i.style.left = (m.e / 5 * 100).toFixed(2) + '%';
      ticksEl.appendChild(i);
      m.el = i;
    }
    st.snaps = kept;
  };
  const flashTick = m => {
    if (!m || !m.el) return;
    m.el.classList.add('hit');
    clearTimeout(m._t);
    m._t = setTimeout(() => m.el.classList.remove('hit'), 320);
  };
  /* 年代與視角的按鈕跟著地點或選取景點換（景點不足 5 個時自動補重要時代節點） */
  const lmYears = () => {
    if (!st.lmSel || !st.lmSel.M) return null;
    const s = new Set(st.lmSel.M);
    if (s.size < 5) for (const y of [1908, 1945, 2026]) s.add(y);
    if (!s.has(2026)) s.add(2026);
    const arr = [...s].sort((a, b) => a - b);
    return arr.length > 7 ? arr.filter((_, i) => i === 0 || i === arr.length - 1 || i % Math.ceil(arr.length / 6) === 0) : arr;
  };
  const face = () => {
    const lmY = typeof GY !== 'undefined' && GY.e && (X.k !== 'fc' || typeof FC !== 'undefined' && FC.e) && lmYears();
    const zm = !lmY && typeof GY !== 'undefined' && GY.e && (X.k !== 'fc' || typeof FC !== 'undefined' && FC.e) && foc();
    const yrs = lmY || (zm ? zm.YR : null);
    q('.tl-ys').style.gridTemplateColumns = yrs ? `repeat(${yrs.length},1fr)` : 'repeat(7,1fr)';
    q('.tl-ys').classList.toggle('n7', !yrs || yrs.length > 6);
    q('.tl-ys').innerHTML = yrs
      ? yrs.map(y => `<button type="button" data-e="${y === 2026 ? 4 : X.G.e(y).toFixed(4)}">${y === 2026 ? '現況' : y}</button>`).join('')
      : X.YR.map((y, i) => `<button type="button" data-e="${i}">${i < 4 ? y : '現況'}</button>${i === 3 ? `<button type="button" data-e="${(3 + (1945 - y) / (2026 - y)).toFixed(4)}">1945</button>` : ''}`).join('') + '<button type="button" data-e="5">2036</button>';
    buildTicks();
  }; face();
  const sync = () => { const e = st.e, y = Math.round(X.G.year(e)), tr = activeTier(), tk = tr.kind + ':' + (tr.tag || X.k); if (tk !== lastTierKey) buildTicks(); const evList = tr.EV; q('#tl-y').textContent = now(e) ? '現況' : y; let t = evList[0][1]; for (const v of evList) if (y >= v[0]) t = v[1]; if (e > 4.03 && tr.kind !== 'lm') t = '未來：依公布時程，多為預計或推估'; const fullT = tr.tag && !t.startsWith('［') ? tr.tag + t : t; if (q('#tl-ev').textContent !== fullT) q('#tl-ev').textContent = fullT; if (document.activeElement !== rng || st.tw || play && play.on) rng.value = e; ui.querySelectorAll('[data-e]').forEach(b => { const o = Math.abs(e - b.dataset.e) < (st.focus === 'ls' || st.focus === 'gg' ? .004 : .02); b.classList.toggle('on', o); b.setAttribute('aria-pressed', o) }); note.hidden = e > 3.9 && e < 4.03; note.textContent = e > 4 ? '未來時程為預計或推估，樣子為示意' : '歷史場景為示意，非精確復原'; fwUi(); evUi() };
  const LT = { am: '☀️ 上午', dusk: '🌇 黃昏', night: '🌙 夜間' }, LK = Object.keys(LT);
  const syncMenuBtn = (id, on, lbl) => { const b = document.getElementById(id); if (!b) return; b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = lbl };
  const flags = () => {
    const ltTxt = typeof TLSUN !== 'undefined' ? (TLSUN.k === 'am' && st.sunFlow ? '🌅 日照' : LT[TLSUN.k]) : '☀️ 上午';
    q('#tl-lt').textContent = ltTxt;
    q('#tl-cn').textContent = '💧 舊水圳'; q('#tl-cn').classList.toggle('on', st.canalGhost); q('#tl-cn').setAttribute('aria-pressed', st.canalGhost ? 'true' : 'false');
    q('[data-t=lab]').classList.toggle('on', st.lab);
    q('[data-t=ghost]').classList.toggle('on', st.ghost);
    fwUi(); evUi();
    lay.hidden = !st.lab;
    ui.querySelectorAll('[data-v]').forEach(b => { const o = b.dataset.g === X.k && b.dataset.v === st.view; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o) }); q('#tl-at').textContent = '📍 ' + (vName(X.k, st.view || st.focus) || X.n);
    syncMenuBtn('v-tl-lab', st.lab, `🏷 標籤：${st.lab ? '顯示' : '隱藏'}`);
    syncMenuBtn('v-tl-sun', st.sunFlow, `🌅 日照流動：${st.sunFlow ? '開' : '關'}`);
    syncMenuBtn('v-tl-cn', st.canalGhost, `💧 舊水圳：${st.canalGhost ? '開' : '關'}`);
    syncMenuBtn('v-tl-gh', st.ghost, `👻 未到地標：${st.ghost ? '開' : '關'}`);
  };
  const toggleFlag = k => {
    if (k === 'lab') { st.lab = !st.lab; put('lab', st.lab ? '1' : '0') }
    else if (k === 'ghost') { st.ghost = !st.ghost; put('ghost', st.ghost ? '1' : '0') }
    else if (k === 'canalGhost') { st.canalGhost = !st.canalGhost; put('canal-ghost', st.canalGhost ? '1' : '0') }
    flags();
  };
  /* 煙火：2005 年起才有按鈕；白天按下會切到夜間（和看屋頁的煙火鈕一樣），換回白天就停 */
  const fwUi = () => {
    if (typeof LIGHT101 !== 'undefined') q('#tl-l101').hidden = !LIGHT101.okTL();   /* 101 點燈：101 蓋好的年代才有（js/light101.js） */
    if (typeof TLFW === 'undefined') return; const b = q('#tl-fw'), on = TLFW.want; b.hidden = !(X.G.year && TLFW.ok(X.G.year(st.e))); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    syncMenuBtn('v-tl-fw', on, `🎆 煙火：${on ? '開' : '關'}`);
  };
  /* 當年的事件動畫（js/timeline-evt.js）：1895、1945 年才有按鈕 */
  const evUi = () => { const b = q('#tl-ev-go'), k = typeof TLEV !== 'undefined' && TLEV.avail(); b.hidden = !k; if (k) b.textContent = TLEV.label(k); b.classList.toggle('on', !!k && !!TLEV.on) };
  const toggleFw = () => {
    if (!M || typeof TLFW === 'undefined') return;
    if (!TLFW.want && !TLFW.ok(X.G.year(st.e))) { window.__share && __share.toast('煙火要 2005 年以後才有，請先把年代往後拉'); return }
    const on = !TLFW.want; if (on && TLSUN.k !== 'night') light('night'); TLFW.set(on);
    if (on && !TLFW.seen(cam, pan.offsetHeight / Math.max(1, view.clientHeight))) { const w = TLFW.view(); st.view = ''; st.cam = { t0: performance.now(), p0: cam.position.clone(), g0: ctl.target.clone(), p1: w.p, g1: w.t, ms: 2200 } }   /* 放煙火的地方不在畫面裡，按了會像沒反應 */
    flags();
  };
  const toggleSunFlow = () => {
    st.sunFlow = !st.sunFlow; put('sunflow', st.sunFlow ? '1' : '0');
    if (M && typeof TLSUN !== 'undefined') {
      if (st.sunFlow && TLSUN.k === 'am') TLSUN.flow(st.e, two());
      else if (!st.sunFlow && TLSUN.k === 'am') TLSUN.resetFlow(two());
      st.sh = true; markShadow(true, true);
    }
    flags();
  };
  const ez = t => t * t * t * (t * (t * 6 - 15) + 10);
  /* 換年代：1.8 秒連續過渡，不跳換 */
  function to(e, ms = 1800) { st.tw = ms ? { a: st.e, b: e, t0: performance.now(), ms } : null; if (!ms) st.e = e }
  const pose = k => { const v = X.VW[k] || X.VW.all, nw = v[3] && (st.tw ? st.tw.b : st.e) > 3.7, p = V3(v[nw ? 3 : 1]), t = V3(v[nw ? 4 : 2]); if (view.clientWidth < view.clientHeight && X.far[k]) p.sub(t).multiplyScalar(X.far[k]).add(t); const o = V3([X.G.OX, 0, X.G.OZ]); return { p: p.add(o), t: t.add(o) } };
  function look(k, ms = 1800) { const w = pose(k), pf = st.focus; st.lmSel = null; st.view = k; st.focus = X.VW[k] && FOC[k] ? k : ''; if (ms) st.cam = { t0: performance.now(), p0: cam.position.clone(), g0: ctl.target.clone(), p1: w.p, g1: w.t, ms }; else { st.cam = null; cam.position.copy(w.p); ctl.target.copy(w.t) } face(); sync(); flags() }
  const shareNow = async () => {
    const vs = document.getElementById('v-share');
    if (vs && window.__share && __share.raw && __share.raw()) { vs.click(); return }
    const P = cam.position, G = ctl.target, d = G.clone().sub(P), L = d.length() || 1, R2D = 180 / Math.PI, f = n => (+n.toFixed(1));
    const q = new URLSearchParams();
    q.set('gy', pack());
    if (X.k !== 'gy') q.set('gp', X.k);
    if (st.lmSel && st.lmSel.key) q.set('gl', st.lmSel.key);
    const spd = document.querySelector('.tl-sp1 select.ap-sp');
    if (spd && spd.value && spd.value !== '5') q.set('gs', spd.value);
    q.set('c', [f(P.x), f(P.y), f(P.z), (+(Math.atan2(d.x, -d.z) * R2D).toFixed(2)), (+(Math.asin(d.y / L) * R2D).toFixed(2)), Math.round(L)].join(','));
    const url = location.href.split('#')[0].split('?')[0] + '?' + q.toString();
    const title = api.title();
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title, text: title, url }); return } catch (e) { if (e && e.name === 'AbortError') return } }
    let ok = false; try { await navigator.clipboard.writeText(url); ok = true } catch (_) { }
    if (window.__share && __share.toast) __share.toast(ok ? '已複製分享連結（含景點、角度、時間與所有設定）' : '無法自動複製，請複製網址列');
  };
  ui.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.id === 'tl-go') pop(); else if (b.id === 'tl-share') { pop(); shareNow() } else if (b.dataset.o) pop(b.dataset.o); else if (b.dataset.e) to(+b.dataset.e); else if (b.dataset.v) { pop(); if (b.dataset.g !== X.k) swap(b.dataset.g, true); look(b.dataset.v, 2000) } else if (b.dataset.l) { light(LK[(LK.indexOf(TLSUN.k) + 1) % 3]); flags() } else if (b.dataset.fw) toggleFw(); else if (b.dataset.lt) { pop(); LIGHT101.ask() } else if (b.dataset.ev) TLEV.play(); else if (b.dataset.cn) { st.canalGhost = !st.canalGhost; put('canal-ghost', st.canalGhost ? '1' : '0'); flags() } else if (b.dataset.t) { st[b.dataset.t] = !st[b.dataset.t]; put(b.dataset.t, st[b.dataset.t] ? '1' : '0'); flags() } else if (b.id === 'tl-min') { pop(); st.min = !st.min; pan.classList.toggle('min', st.min); b.textContent = st.min ? '▴' : '▾'; b.setAttribute('aria-label', st.min ? '展開控制列' : '收合控制列') } });
  rng.addEventListener('input', () => {
    st.tw = null;
    const raw = +rng.value;
    let best = null, bd = st.focus === 'ls' || st.focus === 'gg' ? .008 : .032;   /* 這兩個視角前後一兩年就換樣子，吸附範圍要小，滑桿才停得到中間的年份 */
    for (const m of st.snaps) { const d = Math.abs(raw - m.e); if (d < bd) { bd = d; best = m } }
    if (best) {
      st.e = best.e; rng.value = best.e;
      if (st.lastSnap !== best.y) {
        st.lastSnap = best.y;
        flashTick(best);
        try { if (navigator.vibrate) navigator.vibrate(8) } catch (_) { }
      }
    } else {
      st.e = raw; st.lastSnap = null;
    }
  });
  rng.addEventListener('change', () => {
    let best = null, bd = st.focus === 'ls' || st.focus === 'gg' ? .008 : .04;
    for (const m of st.snaps) { const d = Math.abs(st.e - m.e); if (d < bd) { bd = d; best = m } }
    if (best) { st.e = best.e; rng.value = best.e; flashTick(best) }
    else { const n = Math.round(st.e); if (Math.abs(st.e - n) < .06) st.e = n }
  });
  /* 自動播放：手指按著滑桿、正在飛往某一年時先等一下；開錄影工具就停。播到 1945 年自動減速停頓 2.5 秒並顯示台北大空襲精簡提示（不搶鏡頭，正倒退皆支援） */
  { let held = false, raidHoldUntil = 0, raidDone = false, lastPlayY = null;
    const rfx = $('div', { id: 'tl-raid-fx', 'aria-hidden': 'true' }), rcap = $('div', { id: 'tl-raid-cap', 'aria-hidden': 'true' }, '1945/5/31 台北大空襲 — 117 架 B-24 轟炸台北');
    document.body.append(rfx, rcap);
    const triggerRaidPulse = () => {
      raidDone = true; raidHoldUntil = performance.now() + 2500;
      rfx.classList.remove('on'); void rfx.offsetWidth; rfx.classList.add('on'); rcap.classList.add('on');
      setTimeout(() => { rfx.classList.remove('on'); rcap.classList.remove('on') }, 2500);
    };
    rng.addEventListener('pointerdown', () => { held = true }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { held = false }, true);
    play = AUTOP.add(q('.tl-go1'), {
      box2: q('.tl-sp1'), icon: true,
      get: () => X.G.year(st.e),
      set: y => {
        if (lastPlayY != null && ((lastPlayY < 1945 && y >= 1945) || (lastPlayY > 1945 && y <= 1945)) && !raidDone && !TREC.s.open) {
          y = 1945; triggerRaidPulse();
        }
        if (Math.abs(y - 1945) > 3) raidDone = false;
        lastPlayY = y; st.lastSnap = null; st.e = Math.max(0, Math.min(5, X.G.e(y)));
      },
      min: () => X.YR[0], max: () => 2036,
      ok: () => st.on && !TREC.s.open && !TLEV.on,
      hold: () => held || !!st.tw || performance.now() < raidHoldUntil,
      start: () => { lastPlayY = X.G.year(st.e); if (st.on && TLEV.on) TLEV.stop() }
    }) }
  R.domElement.addEventListener('pointerdown', () => { if (st.on) { st.cam = null; st.view = ''; flags() } }); view.addEventListener('pointerup', e => { if (st.on) e.lbl = 1 }, true); view.addEventListener('dblclick', e => { if (st.on && e.target === R.domElement) e.stopImmediatePropagation() }, true);
  { const rb = document.getElementById('v-rec'); if (rb) rb.addEventListener('click', () => { if (typeof closeTogM === 'function') closeTogM(); openMainRec() }) }
  { const cb = document.getElementById('v-canal'); if (cb) cb.addEventListener('click', async () => { try { await loadCanals(); const on = CANAL.toggleMainGhost(); cb.classList.toggle('on', on); cb.textContent = on ? '💧 舊水圳疊圖：開' : '💧 舊水圳疊圖'; if (window.__share) __share.toast(on ? '已顯示雙北 6 大舊水圳疊圖（瑠公、霧裡薛、大坪林、大安、永豐、後村）' : '已關閉舊水圳疊圖') } catch (e) { console.warn('水圳載入失敗', e); window.__share && __share.toast('水圳圖層載入失敗，請檢查網路後再試') } }) }

  /* ---------- 載入與進出 ---------- */
  const need = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = fileUrl(src); s.onload = ok; s.onerror = () => { s.remove(); no(new Error(src)) }; document.head.appendChild(s) }), tick = () => new Promise(k => setTimeout(k, 30));
  const REC_SRC = ['js/mp4-muxer.js', 'js/director.js', 'js/timeline-out.js', 'js/timeline-fly.js', 'data/shots.js', 'js/timeline-shot.js', 'js/timeline-rec.js'];
  const CANAL_SRC = ['data/canals.js', 'js/canals.js'];
  const HIST_SRC = ['data/canals.js', 'js/canals.js', 'data/cityyr.js', 'data/cityfc.js', 'data/twroads.js', 'data/fcnorth.js', 'data/qingland.js', 'data/keelung.js', 'data/labtops.js', 'js/gy-core.js', 'js/gy-stages.js', 'js/gy-temple.js', 'js/gy-light.js', 'js/timeline-fw.js', 'js/fc-core.js', 'js/fc-gatehouse.js', 'js/fc-court.js', 'js/fc-skin.js', 'js/fc-west.js', 'js/fc-north.js', 'js/fc-ximen.js', 'js/fc-zhongshan.js', 'js/fc-1945.js', 'js/gy-land.js', 'js/gy-lungshan.js', 'js/gy-town.js', 'js/gy-xie.js', 'js/gy-oldhouses.js', 'js/gy-river.js', 'js/gy-today.js', 'js/fc-town.js', 'data/oldroads.js', 'js/gy-roads.js', 'js/fc-life.js', 'js/fc-today.js', 'js/fc-rec.js', 'js/gy-out.js', 'js/timeline-evt.js'];
  const got = {}, once = s => got[s] = got[s] || need(s).catch(e => { delete got[s]; throw e }), ALL = Object.values(PLS); let sv = null, rtA, mixS, mixC, mixM, M = null, loading = null, recLoading = null, canalLoading = null, LABS = [];   /* M＝建好的歷史場景與光；LABS＝兩個地點的標籤 */
  async function loadCanals() {
    if (canalLoading) return canalLoading;
    canalLoading = (async () => { const P = LOADP.pill('舊水圳載入中', CANAL_SRC); try { for (const s of CANAL_SRC) { P.at(s); await once(s) } CANAL.initNow() } finally { P.done() } })().catch(e => { canalLoading = null; throw e });
    return canalLoading;
  }
  async function loadRec(Q) {   /* Q＝時間軸的大進度條；單獨開錄影工具時用小的 */
    if (recLoading) return recLoading;
    recLoading = (async () => { const P = Q || LOADP.pill('錄影工具載入中', REC_SRC); try { for (const s of REC_SRC) { P.at(s); await once(s) } } finally { if (!Q) P.done() } })().catch(e => { recLoading = null; throw e });
    return recLoading;
  }
  async function openMainRec() {
    try { await loadRec() } catch (e) { console.warn('錄影模組載入失敗', e); window.__share && __share.toast('錄影工具載入失敗，請檢查網路後再試'); return false }
    if (st.on) TREC.show(true); else TREC.showMain(true);
    return true;
  }
  async function build() {
    /* 建模步驟：[進度條上的名稱代號（js/loadbar.js）, 函式] */
    const lamp0 = () => { GY.LAMP.length = 0 }, STEP = [['gy-land', () => { lamp0(); return GY.land() }], ['gy-town', () => GY.town()], ['gy-xie', () => GY.xie()], ['gy-oldhouses', () => GY.oldh()], ['gy-river', () => GY.river()], ['gy-today', () => GY.now()], ['fc-core', () => { lamp0(); return FC.walls() }], ['fc-town', () => FC.town()], ['fc-west', () => FC.west()], ['fc-north', () => FC.north()], ['fc-ximen', () => { FC.ximen(); FC.ximenSigns([FC.root, FC.today], true) }], ['fc-zhongshan', () => FC.zhongshan()], ['fc-today', () => FC.now()], ['fc-rec', () => FC.lamps()], ['fc-life', () => FC.life()], ['gy-out', () => GY.out()]], id = k => `@js/${k}.js`;
    const P = LOADP.open(wait, '時間軸場景載入中', [...(recLoading ? [] : REC_SRC), ...HIST_SRC, ...STEP.map(s => id(s[0])), id('timeline')]);
    await loadRec(P);
    for (const s of HIST_SRC) { P.at(s); await once(s) }
    /* 兩個地點一起建。夜燈是共用的清單，換地點前要清空 */
    for (const [k, f] of STEP) { P.at(id(k)); await tick(); await f() } P.at(id('timeline')); GY.far(); await tick();
    /* 歷史場景的光：和主頁同一組天光、太陽方向；陰影範圍跟著地點換（attach） */
    const H = GY.H; H.background = new T.Color(DAY.sky); CLOUD.add(H); H.fog = new T.Fog(DAY.fog, 900, 3200); const hemiH = new T.HemisphereLight(0xdfefff, 0x8a8070, .75); const sunH = new T.DirectionalLight(0xfff3df, 1.35); sunH.castShadow = true; sunH.shadow.mapSize.set(2048, 2048); sunH.shadow.bias = -.0006; H.add(hemiH, sunH, sunH.target);
    LABS = []; tipE = null; for (const X of ALL) {
      const N = X.G;
      /* 半透明量體 */
      X.ghosts = N.LM.map(l => { if (!l.box) return null; const [x, z, w, d, h] = l.box, g = new T.Group(), bx = new T.BoxGeometry(w, h, d), m = new T.Mesh(bx, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false })), ln = new T.LineSegments(new T.EdgesGeometry(bx), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 })); g.add(m, ln); g.position.set(x, h / 2 + .1, z); g.visible = false; N.root.add(g); return g });
      LABS.push(...[...X.LB.map(l => ({ t: l[0], at: l[1], a: l[2], b: l[3], p: l[4], own: l[5], onlyView: l[6] || '', lead: !!l[7] })), ...N.LM.map(l => ({ t: l.n, lm: l, at: l.at, a: l.E[0] - (l.f ? .01 : .14), b: l.E[1] + (l.f ? 0 : .14), p: /車站|高架橋|商場/.test(l.n) ? 1.1 : /門（/.test(l.n) ? 1.2 : /宮|廟|寺/.test(l.n) ? 1.5 : 4 }))].map(l => { l.X = X; l.t0 = l.t; l.n0 = X.k; l.d = $('span', l.lm ? { class: 'lm', role: 'button', tabindex: '0', title: `飛往「${l.t}」` } : {}); l.d.textContent = l.t; l.v = V3(l.at).add(V3([N.OX, 0, N.OZ])); if (l.lm) { const goLm = ev => { if (!l.on || !st.on) return; ev.stopPropagation(); st.lmSel = findLmEv(l.t); face(); const bx = l.lm.box, span = bx ? Math.max(bx[2] || 30, bx[3] || 30) : 34, dist = Math.max(46, Math.min(135, span * 1.45)), tx = l.v.x, tz = l.v.z, ty = Math.max(2, l.v.y * .35); const startE = l.lm.E ? (l.X === X ? l.lm.E[0] : X.G.e(l.X.G.year(l.lm.E[0]))) : (l.lm.y != null ? X.G.e(l.lm.y) : null), curE = st.tw ? st.tw.b : st.e; if (startE != null && curE < startE - 1e-4) to(Math.max(0, Math.min(5, startE)), 1500); st.view = ''; st.cam = { t0: performance.now(), p0: cam.position.clone(), g0: ctl.target.clone(), p1: new T.Vector3(tx - dist * .58, Math.max(26, dist * .68), tz + dist * .95), g1: new T.Vector3(tx, ty, tz), ms: 1200 }; sync(); flags() }; l.d.addEventListener('click', goLm); l.d.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') goLm(ev) }) } return l })); S.add(N.today); N.today.visible = false
    }
    if (typeof CANAL !== 'undefined') { CANAL.initHist(); CANAL.initNow(); for (const c of CANAL.labelDefs()) { const d = $('span', { class: 'cn' }); d.textContent = c.text; LABS.push({ t: c.text, d, X: PLS.gy, canal: true, own: false, p: 2.2, a: GY.e(c.openYr), b: GY.e(c.closeYr), v: new T.Vector3(c.x, c.y, c.z) }) } }
    lay.replaceChildren(...LABS.map(l => l.d)); mixM = new T.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }); mixS = new T.Scene(); mixC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); { const m = new T.Mesh(new T.PlaneGeometry(2, 2), mixM); m.frustumCulled = false; mixS.add(m) }
    M = { H, sunH, hemiH }; P.done()
  }
  /* 放掉顯示卡上的那一份（主記憶體的還在，下次畫到會自動再上傳） */
  const free = g => g.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.isInstancedMesh) m.dispose() });
  /* 已經載過就直接用 */
  const load = async () => { if (!M) try { await (loading = loading || build()) } catch (e) { console.warn('時間軸載入失敗', e); loading = null; try { for (const N of [GY, FC]) for (const g of [N.root, N.today]) { free(g); g.clear() } GY.H.clear(); GY.H.add(GY.root, FC.root) } catch (_) { }   /* 蓋到一半的要清掉，不然每重試一次就多佔一份記憶體，手機會當掉 */ window.__share && __share.toast('時間軸沒有載入成功，請檢查網路後再按一次'); return false } return true };
  /* 接上目前地點：光和陰影對準那裡、滑桿刻度、錄影鏡頭 */
  const attach = () => { if (FC.homeG) FC.homeG.visible = false; const U = X.sun, h = M.sunH.shadow; Object.assign(h.camera, { left: -U.r, right: U.r, top: U.r, bottom: -U.r, near: 50, far: U.far }); h.camera.updateProjectionMatrix(); h.normalBias = U.nb; M.sunH.target.position.set(X.G.OX + U.x, 0, X.G.OZ + U.z); TLSUN.at(M.sunH.target.position, U.m); sun.target.position.copy(M.sunH.target.position); for (const P of ALL) P.G.today.visible = true; OLDH.now.visible = false; ctl.maxDistance = 3600; TREC.place(X.k, X.G.REC); face(); st.was = -9; st.shown = null };
  /* 一般模式：看到台北城附近才載入城門和北門一帶的房子（js/fc-north.js FC.home） */
  let hm = 0; const home = async () => { hm = 1; try { for (const s of ['data/fcnorth.js', 'js/gy-core.js', 'js/gy-stages.js', 'js/fc-core.js', 'js/fc-gatehouse.js', 'js/fc-court.js', 'js/fc-north.js', 'js/fc-ximen.js']) await once(s); FC.home(); FC.homeG.visible = !st.on } catch (e) { console.warn('城門載入失敗', e); setTimeout(() => { hm = 0 }, 60000) } };
  const detach = () => { if (FC.homeG) FC.homeG.visible = true; for (const P of ALL) P.G.today.visible = false; OLDH.now.visible = true; FC.hide(false); if (st.gps) { st.gps.pinS.visible = st.gps.pinH.visible = false } if (typeof CANAL !== 'undefined') CANAL.update({ showHist: false, showNow: CANAL.mainGhost, ghost: true }) };
  /* 某個地點現在的 e */
  const eOf = P => P === X ? st.e : P.G.e(X.G.year(st.e));
  /* 換地點：同一個場景，年代不變，鏡頭飛過去。1875 年以前台北城還沒有刻度，切過去時年代走到 1875 */
  function swap(k, keep) {
    if (!PLS[k] || k === X.k || !st.on) return; const y = st.tw ? X.G.year(st.tw.b) : X.G.year(st.e), e = PLS[k].G.e(X.G.year(st.e)), lt = TLSUN.k; TREC.leave(); X = PLS[k]; st.tw = st.cam = null; st.focus = ''; attach(); light(lt); st.e = e; const b = Math.max(0, X.G.e(y)); if (Math.abs(b - e) > 1e-6) to(b); if (!keep) look('all', 2000); url(true); sync(); flags()
  }
  async function enter(o = {}) {
    if (st.on) { if (o.place && o.place !== X.k) swap(o.place, true); if (o.code) code(o.code); if (o.cam) at(o.cam); if (o.code) TREC.unpack(o.code); return } if (st.ent) return; st.ent = true; if (PLS[o.place]) X = PLS[o.place]; else if (o.code) X = PLS.gy; face(); wait.hidden = false; ui.hidden = false; document.body.classList.add('tlload');   /* 載入中只留畫面和提示，主頁和時間軸的底部面板都先收起來，不會疊在一起 */
    if (HQ.on) HQ.stop(); if (HQ.pano) HQ.exitPano(); if (MODE !== 'full') setMode('full'); FIND.leave(); if (MYHOME.state.on) MYHOME.exit(); if (curT === 'a7') tab('ext'); go('hero'); if (FW.on) fwBtn.click();
    if (typeof CITYNEAR !== 'undefined') CITYNEAR.load().catch(() => { });
    const ok = await load(); st.ent = false; if (!ok) { wait.hidden = true; ui.hidden = true; document.body.classList.remove('tlload'); return }
    await tick(); wait.hidden = true; anim = null; const nt = night; if (night) document.getElementById('v-night').click();
    sv = { sp: sun.position.clone(), st: sun.target.position.clone(), si: sun.intensity, hi: hemi.intensity, sc: sun.color.clone(), hd: hud.style.display, nt, bg: S.background, md: ctl.maxDistance }; hud.style.display = 'none';
    st.on = true; document.body.classList.remove('tlload'); document.body.classList.add('timeline'); document.querySelectorAll('#modesw button').forEach(b => { const on = b.dataset.m === 'time'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) }); url(true);
    attach(); size(); light(); cam.zoom = 1; cam.updateProjectionMatrix(); st.e = X.e0; if (o.code) code(o.code); if (o.cam) at(o.cam); else look(X.VW[st.view] ? st.view : 'all', 0); st.was = -9; sync(); flags(); if (o.code) TREC.unpack(o.code); SHOT.boot()
  }
  function leave() {
    if (!st.on) return; if (typeof TLEV !== 'undefined') TLEV.stop(); TREC.leave(); TLFW.set(false); TLSUN.off(two()); st.on = false; st.tw = st.cam = null; st.focus = ''; pop(); ui.hidden = true; document.body.classList.remove('timeline'); hud.style.display = sv.hd; detach(); sun.position.copy(sv.sp); sun.target.position.copy(sv.st); sun.intensity = sv.si; hemi.intensity = sv.hi; sun.color.copy(sv.sc); S.background = sv.bg; ctl.maxDistance = sv.md; markShadow(true, true); if (sv.nt && !night) document.getElementById('v-night').click(); if (rtA) { rtA.dispose(); rtA = null } free(M.H); OUT.cold(); if (M.sunH.shadow.map) { M.sunH.shadow.map.dispose(); M.sunH.shadow.map = null } url(false); go('hero'); if (anim) { cam.position.copy(anim.p1); ctl.target.copy(anim.t1); anim = null } modeUI(); requestAnimationFrame(() => size())
  }
  const url = on => { try { const u = new URL(location.href); on ? u.searchParams.set('mode', 'time') : u.searchParams.delete('mode'); on && X.k !== 'gy' ? u.searchParams.set('place', X.k) : u.searchParams.delete('place'); u.searchParams.delete('v'); history.replaceState(null, '', u.pathname + u.search + u.hash) } catch (_) { } };
  /* 光：上午沿用主頁白天（春秋分上午 9:00）的方向與強度；開啟日照流動時隨年代平滑走動 */
  const two = () => [{ sun, hemi, scene: S }, { sun: M.sunH, hemi: M.hemiH, scene: M.H }];
  function light(k = 'am') { if (k !== 'night') TLFW.set(false); TLSUN.set(k, two()); if (k === 'am' && st.sunFlow) TLSUN.flow(st.e, two()); st.sh = true; markShadow(true, true) }

  /* ---------- GPS 現在位置 3D 標記 ---------- */
  const mkGpsPin = () => {
    const g = new T.Group(), matBlue = new T.MeshBasicMaterial({ color: 0x2b8cff, depthTest: false, transparent: true, opacity: .95 });
    const matWhite = new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true, opacity: .95 });
    const matBeam = new T.MeshBasicMaterial({ color: 0x4ca3ff, transparent: true, opacity: .45, depthWrite: false });
    const matRing = new T.MeshBasicMaterial({ color: 0x2b8cff, transparent: true, opacity: .35, side: T.DoubleSide, depthWrite: false });
    const sphere = new T.Mesh(new T.SphereGeometry(2.6, 16, 12), matBlue); sphere.position.y = 3.2; sphere.renderOrder = 20;
    const collar = new T.Mesh(new T.TorusGeometry(2.9, .45, 8, 24), matWhite); collar.rotation.x = Math.PI / 2; collar.position.y = 3.2; collar.renderOrder = 19;
    const beam = new T.Mesh(new T.CylinderGeometry(.55, .55, 22, 12), matBeam); beam.position.y = 11; beam.renderOrder = 18;
    const ring = new T.Mesh(new T.RingGeometry(.75, 1, 32), matRing); ring.rotation.x = -Math.PI / 2; ring.position.y = .35; ring.renderOrder = 17;
    g.add(ring, beam, collar, sphere);
    g.userData.ring = ring; g.userData.beam = beam; g.userData.ringMat = matRing;
    return g;
  };
  function locate(lat, lon, acc = 15) {
    if (!M || typeof GEO !== 'function') return { ok: false };
    const [x, z] = GEO(lat, lon);
    if (x < -5500 || x > 16500 || z < -11000 || z > 7500) {
      const distKm = Math.max(1, Math.round(Math.hypot(x - 3685, z + 792) / 100) / 10);
      return { ok: false, distKm };
    }
    const rAcc = Math.max(8, Math.min(35, acc || 15));
    if (!st.gps) {
      const pinS = mkGpsPin(), pinH = mkGpsPin();
      S.add(pinS); M.H.add(pinH);
      const d = $('span', { class: 'gps' }); d.textContent = '📍 現在位置';
      const lab = { t: '📍 現在位置', d, X, own: false, gps: true, p: .5, a: -9, b: 9, v: new T.Vector3(x, 24, z) };
      LABS.push(lab); lay.appendChild(d);
      st.gps = { pinS, pinH, lab, rAcc };
    }
    st.gps.rAcc = rAcc;
    st.gps.pinS.position.set(x, 0, z);
    st.gps.pinH.position.set(x, 0, z);
    st.gps.lab.v.set(x, 24, z);
    st.gps.lab.X = X;
    st.gps.pinS.visible = st.gps.pinH.visible = true;
    /* 平滑飛到所在位置上方斜鳥瞰 */
    st.view = '';
    st.cam = { t0: performance.now(), p0: cam.position.clone(), g0: ctl.target.clone(), p1: new T.Vector3(x - 95, 85, z + 115), g1: new T.Vector3(x, 4, z), ms: 1500 };
    flags();
    return { ok: true, x, z };
  }

  /* ---------- 每一格 ---------- */
  const v = new T.Vector3(), DB = new T.Vector2();
  function step(now) {
    if (st.tw) { const w = st.tw, t = Math.min(1, (now - w.t0) / w.ms); st.e = w.a + (w.b - w.a) * ez(Math.max(0, t)); if (t >= 1) { st.e = w.b; st.tw = null } }
    if (st.cam) { const w = st.cam, t = Math.min(1, Math.max(0, (now - w.t0) / w.ms)), k = ez(t); cam.position.lerpVectors(w.p0, w.p1, k); ctl.target.lerpVectors(w.g0, w.g1, k); if (t >= 1) st.cam = null }
  }
  function frame(dt, now) {
    step(now); if (typeof TLEV !== 'undefined') TLEV.tick(dt); FPM.on = false; ctl.rotateSpeed = 1; ctl.minDistance = 3; ctl.enableZoom = ctl.enablePan = true; const rc = TREC.step(dt), fv = st.fov || wantFov();
    if (Math.abs(cam.fov - fv) > .01) {
      const inst = (typeof OUT !== 'undefined' && OUT.offline) || (typeof SHOT !== 'undefined' && SHOT.dir) || (typeof LENS !== 'undefined' && LENS.snapping) || Math.abs(cam.fov - fv) < .35;
      cam.fov = inst ? fv : cam.fov + (fv - cam.fov) * Math.min(1, dt * 10);
      cam.updateProjectionMatrix();
    }
    if (typeof LENS !== 'undefined') LENS.tick(dt, typeof OUT !== 'undefined' && OUT.offline);
    if (!rc) { ctl.update(); if (cam.position.y < 1.6) cam.position.y = 1.6 } draw(dt, now); if (!st.hideUi) { tips(); labels3(); if (st.shown !== st.e) { st.shown = st.e; sync() } } if (typeof OUT !== 'undefined') OUT.tick(dt)   /* 錄影：畫面畫好才能抄進影片 */
  }
  function draw(dt, now) {
    CLOUD.tick();   /* 換光影的那一格就要換好，錄影才不會閃一下 */
    const e = st.e, mv = Math.abs(e - st.was) > 1e-5, h = e < D1, s = e > D0; const eg = GY.uE.value = eOf(PLS.gy), ef = FC.uE.value = eOf(PLS.fc), H = M.H; if (st.was === -9) GY.uE.was = FC.uE.was = null;   /* 剛進來或換地點：直接到位，不播蓋房過程 */ if (GY.fade(GY.uE, dt) | GY.fade(FC.uE, dt)) st.sh = true; GY.outM.visible = eg > 2.95; if (GY.farM) GY.farM.visible = eg > 2.95; if (h) { if (typeof CITYNEAR !== 'undefined' && CITYNEAR.mountHist) CITYNEAR.mountHist(H); GY.setRiver(eg); FC.set(ef); GY.tickRiver(now / 1000) } FC.tick(now / 1000); if (e > 3.5) GY.tickNow(now / 1000);
    if ((mv || st.sh) && st.sunFlow && typeof TLSUN !== 'undefined' && TLSUN.k === 'am') { TLSUN.flow(e, two()); st.sh = true }
    if (st.gps) {
      const ph = (now / 1600) % 1, r = st.gps.rAcc * (.75 + .65 * ph), op = .48 * (1 - ph);
      for (const pin of [st.gps.pinS, st.gps.pinH]) {
        pin.userData.ring.scale.set(r, r, 1);
        pin.userData.ringMat.opacity = op;
      }
    }
    if (GY.uKL) { const y = X.G.year(e); GY.uKL.value = y - 1900; if (FC.intakeOut) FC.intakeOut.visible = y > 1883 && y < 1903 }
    if (typeof CANAL !== 'undefined') { const cnGhost = st.canalGhost && e > 3.92; CANAL.update({ year: X.G.year(e), t: now / 1000, showHist: h, showNow: s, ghost: cnGhost, night: TLSUN.k === 'night' }) }
    /* Director 跨區運鏡：陰影中心跟著鏡頭注視點移動（40m 格點量化避免閃爍） */
    if (typeof SHOT !== 'undefined' && SHOT.dir && M && M.sunH) {
      const qx = Math.round(ctl.target.x / 40) * 40, qz = Math.round(ctl.target.z / 40) * 40;
      const hs = M.sunH.shadow;
      if (hs.camera.right < 760) { Object.assign(hs.camera, { left: -760, right: 760, top: 760, bottom: -760, near: 50, far: 2600 }); hs.camera.updateProjectionMatrix(); st.sh = true }
      if (Math.hypot(M.sunH.target.position.x - qx, M.sunH.target.position.z - qz) > 1) {
        M.sunH.target.position.set(qx, 0, qz); TLSUN.at(M.sunH.target.position, 1.8); sun.target.position.copy(M.sunH.target.position); st.sh = true;
      }
    }
    const d = cam.position.distanceTo(ctl.target); H.fog.near = Math.max(d * .8 + 1800, cam.position.y * 45); H.fog.far = H.fog.near + 10500 + cam.position.y * 180; S.fog.near = H.fog.near; S.fog.far = H.fog.far;
    if (h) for (const P of ALL) { const e = eOf(P); P.G.LM.forEach((l, i) => { if (P.ghosts[i]) P.ghosts[i].visible = st.ghost && e < l.E[0] - GY.RAMP * .6 }) }
    TLFW.tick(dt, X.G.year(e), e > 3.97 && e < 4.03);
    const drawPass = () => {
      if (s) { FC.hide(true); if (TLSUN.hold({ sun, hemi, scene: S })) st.sh = true; CITYNEAR.tick(); WHST.tick(); carTick(dt); GLASSU.sync(); if (typeof RIVER !== 'undefined') RIVER.tick(dt); R.shadowMap.needsUpdate = SHD.s || mv || st.sh; SHD.s = false; R.render(S, cam) }
      /* 陰影：年代在動時才重算；手機隔一格算一次 */
      if (h) { st.n = (st.n || 0) + 1; const up = st.sh || (mv ? !(IOS || LITE) || st.n % 2 === 0 : st.late); st.late = mv && !up; R.shadowMap.needsUpdate = !!up; if (!s) R.render(H, cam); else { const baseRT = R.getRenderTarget(); R.getDrawingBufferSize(DB); if (!rtA || rtA.width !== DB.x || rtA.height !== DB.y) { if (rtA) rtA.dispose(); const p = { encoding: T.sRGBEncoding }; rtA = R.capabilities.isWebGL2 ? new T.WebGLMultisampleRenderTarget(DB.x, DB.y, p) : new T.WebGLRenderTarget(DB.x, DB.y, p); mixM.map = rtA.texture; mixM.needsUpdate = true } R.setRenderTarget(rtA); R.render(H, cam); R.setRenderTarget(baseRT); const t = (e - D0) / (D1 - D0); mixM.opacity = 1 - t * t * (3 - 2 * t); R.autoClear = false; R.render(mixS, mixC); R.autoClear = true } }
    };
    if (typeof LENS !== 'undefined') LENS.render(drawPass); else drawPass();
    if (rtA && !(h && s)) { rtA.dispose(); rtA = null; mixM.map = null }   /* 淡接用的全螢幕畫布只在淡接時留著 */
    st.sh = false; st.was = e
  }
  /* 標籤要讓開的介面：上方模式列、左上提示條。每半秒量一次位置，不必每格重排版 */
  let obT = 0, obs = []; const block = () => { if (performance.now() - obT > 500) { obT = performance.now(); const o = view.getBoundingClientRect(); obs = ['modesw', 'tl-note'].map(i => document.getElementById(i)).filter(d => d && d.offsetWidth).map(d => { const r = d.getBoundingClientRect(); return [r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top] }) } return obs };
  /* 標籤：依年代顯示，重疊時留優先的。lead 的標籤用引線點到建築，擠在一起時往上疊；被提示條擋到的往下讓 */
  /* 地標標籤的落點跟著年代走（data/labtops.js，由 tools/label-tops.js 量出來）：還在蓋、受損、改建時引線都點在當時的最高處；還沒蓋的點在半透明量體上 */
  let tipE = null, tipX = null; function tips() {
    if (tipE === st.e && tipX === X || typeof LABTOP === 'undefined') return; tipE = st.e; tipX = X;
    for (const l of LABS) if (l.lm) { const G = l.X.G, e = eOf(l.X), k = LABTOP[l.n0 + '|' + l.t0]; if (!k) continue; if (e < l.a && l.lm.box) { l.v.set(l.lm.box[0] + G.OX, l.lm.box[4], l.lm.box[1] + G.OZ); continue } const y = G.year(e) + .02; let q = k[0]; for (const w of k) if (y >= w[0]) q = w; l.v.set(q[1] + G.OX, q[2], q[3] + G.OZ) }
  }
  function labels3() {
    if (!st.lab) return; if (st.fr) return TREC.labels(LABS, X, eOf); const W = view.clientWidth, Hh = view.clientHeight, eo = new Map(ALL.map(P => [P, eOf(P)])), pr = l => l.X === X ? l.p : l.p + 10, used = [], F = st.fr || { x: 0, y: 0, w: W, h: Hh }, X0 = F.x, X1 = F.x + F.w, Y0 = F.y + 20, Y1 = st.fr ? F.y + F.h * (TREC.s.card === '0' ? .84 : .74) : Hh - pan.offsetHeight - 6; LABS.sort((a, b) => pr(a) - pr(b));   /* 目前地點的先放；另一個地點的靠近才出現 */
    for (const l of LABS) {
      const e = (l.onlyView && st.focus !== l.onlyView || st.focus === 'hw' && l.onlyView !== 'hw' || st.focus === 'hg' && l.t === '西本願寺') ? -99 : l.canal ? eo.get(PLS.gy) : (l.gps ? st.e : (l.X === X || !l.own && cam.position.distanceTo(l.v) < 900 ? eo.get(l.X) : -99)), gh = l.lm && st.ghost && e > -99 && e < l.a && l.lm.box, cnKeep = l.canal && st.canalGhost && st.e > 3.92, on = l.gps || gh || cnKeep || e >= l.a && e < l.b; let x = 0, y = 0, py = 0, stem = 0, ok = on; if (on) { const t = gh ? `${l.t}（${l.lm.ys || l.lm.y + ' 年'}才有）` : l.lm && l.lm.ph ? l.t + GY.phase(l.lm, l.X.G.year(e)) : l.t; if (l.s !== t) { l.s = l.d.textContent = t; l.w = 0; l.d.classList.toggle('gh', !!gh) } if (!l.w) { l.w = l.d.offsetWidth || 64; l.h = l.d.offsetHeight || 20 }
        v.copy(l.v).project(cam); x = F.x + (v.x + 1) / 2 * F.w; y = F.y + (1 - v.y) / 2 * F.h; const lift = l.lead ? 24 : l.lm ? 16 : l.gps ? 12 : 8, hit = () => used.some(u => Math.abs(u[0] - x) < (u[2] + l.w) / 2 + 4 && Math.abs(u[1] - py + l.h / 2) < (u[3] + l.h) / 2 + 2); py = Math.max(Y0 + l.h, y - lift); if (l.lead) for (let k = 0; k < 3 && hit(); k++) py = Math.max(Y0 + l.h, py - l.h - 5); for (const b of block()) if (x + l.w / 2 > b[0] - 4 && x - l.w / 2 < b[2] + 4 && py > b[1] - 2 && py - l.h < b[3] + 4) py = b[3] + 6 + l.h; stem = l.lead ? Math.max(0, y - py) : l.lm ? Math.max(0, Math.min(32, y - py)) : 0;
        ok = v.z < 1 && x > X0 + l.w / 2 + 4 && x < X1 - l.w / 2 - 4 && y > Y0 && y < Y1 && !hit() }
      if (ok) { l.px = x; l.py = py; l.anc = 'b'; l.stem = stem; l.sx = l.w / 2; l.d.classList.toggle('pin', stem >= 6); if (stem >= 6) { l.d.style.setProperty('--stem', stem.toFixed(1) + 'px'); l.d.style.setProperty('--sx', (l.w / 2).toFixed(1) + 'px') } used.push([x, py - l.h / 2, l.w, l.h]); l.d.style.transform = `translate(${(x - l.w / 2).toFixed(1)}px,${(py - l.h).toFixed(1)}px)` } if (l.on !== ok) { l.on = ok; l.d.style.opacity = ok ? 1 : 0 }
    }
  }
  /* ---------- 分享：gy＝年代×100.旗標（1 標籤、2 未到地標、4 黃昏、8 夜間、16 煙火、32 舊水圳、64 日照流動、128 收合控制列、256 倒退播放） ---------- */
  const pack = () => Math.round((st.tw ? st.tw.b : st.e) * 100) + '.' + ((st.lab ? 1 : 0) + (st.ghost ? 2 : 0) + 4 * LK.indexOf(TLSUN.k) + (TLFW.want ? 16 : 0) + (st.canalGhost ? 32 : 0) + (st.sunFlow ? 64 : 0) + (st.min ? 128 : 0) + (play && play.dir < 0 ? 256 : 0)) + TREC.pack();
  function code(s) {
    const m = String(s).match(/^(\d{1,3})(?:\.(\d{1,4}))?/); if (!m) return;
    st.tw = null; st.e = Math.min(5, +m[1] / 100);
    if (m[2]) {
      const f = +m[2];
      st.lab = !!(f & 1); st.ghost = !!(f & 2);
      st.canalGhost = !!(f & 32); st.sunFlow = !!(f & 64);
      st.min = !!(f & 128); pan.classList.toggle('min', st.min);
      const mb = q('#tl-min'); if (mb) { mb.textContent = st.min ? '▴' : '▾'; mb.setAttribute('aria-label', st.min ? '展開控制列' : '收合控制列') }
      if (play && play.setDir) play.setDir(f & 256 ? -1 : 1);
      light(LK[f >> 2 & 3] || 'am');
      if (st.sunFlow && TLSUN.k === 'am' && typeof TLSUN !== 'undefined') TLSUN.flow(st.e, two());
      if (f & 16 && TLSUN.k === 'night') TLFW.set(true);
    }
    st.view = ''; face(); sync(); flags()
  }
  function at(c) { const a = String(c).split(',').map(Number), D = Math.PI / 180; if (a.length !== 6 || !a.every(Number.isFinite) || Math.abs(a[0]) > 9000 || Math.abs(a[2]) > 9000 || a[5] <= 0) return look('all', 0); const y = a[3] * D, p = a[4] * D, h = Math.cos(p) * a[5]; st.cam = null; st.view = ''; cam.position.set(a[0], a[1], a[2]); ctl.target.set(a[0] + Math.sin(y) * h, a[1] + Math.sin(p) * a[5], a[2] - Math.cos(y) * h); flags() }
  /* 看貴陽街一帶的地點時，上方的模式列是收起來的，另外放一顆入口（Sean 2026/12/28：從貴陽街二段連結進去找不到時間軸） */
  const gate = $('button', { type: 'button', id: 'tl-gate', hidden: '', on: () => enter({ place: gate.dataset.k }) }); view.appendChild(gate);
  setInterval(() => { if (!hm && !st.on && !st.ent && Math.hypot(cam.position.x - 3685, cam.position.z + 792) < 2600) home(); const P = document.body.classList.contains('other') && !st.on && Object.values(PLS).find(p => Math.hypot(ctl.target.x - p.c[0], ctl.target.z - p.c[1]) < p.c[2]); if (P && gate.dataset.k !== P.k) { gate.dataset.k = P.k; gate.textContent = P.gate } if (gate.hidden !== !P) gate.hidden = !P }, 300);
  const setYear = y => { if (!st.on || !X) return; st.tw = null; st.e = Math.max(0, Math.min(5, X.G.e(y))) };
  const setLm = k => { st.lmSel = k ? findLmEv(k) : null; face(); sync(); flags() };
  const api = { st, get on() { return st.on }, get busy() { return !!(st.tw || st.cam) || (typeof TREC !== 'undefined' && TREC.busy) }, enter, leave, to, look, swap, loadRec, loadCanals, openMainRec, loadHome: () => hm ? Promise.resolve() : home(), setYear, setLm, toggleFlag, toggleSunFlow, toggleFw, locate, get place() { return X.k }, get G() { return X.G }, year: () => st.on ? X.G.year(st.e) : (typeof YRS !== 'undefined' && YRS.st.Y != null ? YRS.st.Y : 2026), flags, sync, frame, draw, places: PLS, addLab: l => { LABS.push(l); lay.appendChild(l.d); return l }, get allLabs() { return LABS }, labs: () => typeof SHOT !== 'undefined' && SHOT.labs.length ? LABS.concat(SHOT.labs) : LABS, step, pack, light, pose, ui, code, title: () => `${X.t}${st.lmSel ? '・' + st.lmSel.key : ''}・${now(st.e) ? '現況' : Math.round(X.G.year(st.e)) + ' 年'}`, end: () => st.cam && { p: st.cam.p1, t: st.cam.g1 } };
  /* 網址 ?mode=time 或 ?director=（app.js 開頁後會把不認得的 mode 清掉，所以這裡先記下來）；有分享連結時由 share.js 處理 */
  if (/[?&]mode=time\b/.test(location.search) || SHARE.q && SHARE.q.get('gy')) { document.body.classList.add('tlload'); ui.hidden = wait.hidden = false; setTimeout(() => { if (!st.on && !st.ent) { document.body.classList.remove('tlload'); ui.hidden = true } }, 30000) }
  if (/[?&]mode=time\b/.test(location.search) && !(SHARE.q && SHARE.q.get('gy'))) { const u = new URLSearchParams(location.search), y = +u.get('y'); const w = setInterval(() => { if (!window.__share || !__share.ready) return; clearInterval(w); enter({ place: u.get('place') || 'gy' }).then(() => { if (y && st.on) st.e = Math.max(0, X.G.e(y)) }) }, 200) }   /* 等其他程式都載入、起始畫面放好 */
  else if (/[?&](director|shots)=/.test(location.search) && !(SHARE.q && SHARE.q.get('gy'))) { const u = new URLSearchParams(location.search), sv = u.get('director') || u.get('shots'); const w = setInterval(() => { if (!window.__share || !__share.ready) return; clearInterval(w); loadRec().then(() => SHOT.bootVal(sv)).catch(e => console.warn('導演腳本網址載入失敗', e)) }, 200) }
  return api
})();
