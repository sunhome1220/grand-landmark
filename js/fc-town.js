/* 台北城時間軸：地面、街道、官署、廟宇、街屋、城外。
   史實（年份與今址）：臺北府署 1879 年、坐東朝西，在今開封街／漢口街／重慶南路／館前路之間；文廟 1880 年代、今北一女中；武廟、今司法大廈；布政使司衙門 1889 年、欽差行臺 1894 年，今中山堂與廣場一帶，1932 年拆遷改建公會堂（js/fc-zhongshan.js）；巡撫衙門在其北側、今延平南路與武昌街口，1895 年已大部分燒毀；淡水縣署、今城中市場一帶；天后宮 1888 年、今臺灣博物館，1911 年風災毀損後拆除；西學堂 1887 年、番學堂 1890 年，今寶慶路與延平南路口；登瀛書院、今總統府後方；考棚 1880 年、城內東北角。
   史實（街道）：府前街＝今重慶南路、府後街＝今館前路、西門街＝今衡陽路、北門街＝今博愛路、撫臺街＝今延平南路北段、文武廟街＝今重慶南路南段。城內街道是正南北向，城牆轉了約 16°，兩者不平行。東南半邊多是田和水塘。
   示意：每座官署廟宇的進數、大小與外形、沒有寫座向的一律朝南、縣署／武廟／城隍廟／登瀛書院的年份、拆除年份（除布政使司與天后宮）、街屋數量與樣式、田塘位置 */
FC.rest = E => { let [a, b] = E; for (const s of [1, 2, 3]) { if (a > s && a < s + GY.RAMP) a = a < s + GY.RAMP / 2 ? s - (a - s) * .3 : s + GY.RAMP + (a - s) * .3; if (b < 5 && b > s - GY.RAMP && b < s) b = b < s - GY.RAMP / 2 ? s - GY.RAMP - (s - b) * .2 : s + (s - b) * .3 } return [a, b] };
FC.LM = [
  { n: '臺北府署', y: 1879, E: FC.E(1879, 1903), at: [85, 14, -464], box: [92, -464, 150, 74, 9] },
  { n: '考棚', y: 1880, E: FC.E(1880, 1903), at: [405, 11, -400], box: [405, -400, 70, 110, 7] },
  { n: '文廟', y: 1881, ys: '1880 年代', E: FC.E(1880, 1901), at: [72, 17, 390], box: [72, 385, 70, 120, 13] },
  { n: '武廟', y: 1884, ys: '1880 年代', E: FC.E(1883, 1901), at: [-140, 13, 385], box: [-140, 385, 40, 70, 10] },
  { n: '城隍廟', y: 1882, ys: '1880 年代', E: FC.E(1882, 1901), at: [-286, 12, -480], box: [-286, -482, 26, 40, 8] },
  { n: '淡水縣署', y: 1883, ys: '1880 年代', E: FC.E(1882, 1902), at: [-84, 12, -262], box: [-84, -262, 62, 90, 8] },
  { n: '布政使司衙門', y: 1889, f: 1, E: [FC.e(1889), FC.e(1932.85)], at: [-241, 14, -205], box: [-241, -209, 84, 138, 9] },
  { n: '欽差行臺', y: 1894, f: 1, E: [FC.e(1893.5), FC.e(1932.85)], at: [-327, 13, -232], box: [-327, -237, 72, 80, 9] },
  { n: '巡撫衙門', y: 1887, E: FC.E(1886, 1895.45), at: [-376, 14, -322], box: [-376, -322, 92, 112, 9] },
  { n: '天后宮', y: 1888, E: FC.E(1887, 1911), at: [184, 15, -148], box: [184, -152, 44, 66, 11] },
  { n: '西學堂・番學堂', y: 1887, E: FC.E(1887, 1901), at: [-348, 10, 8], box: [-348, 8, 56, 40, 7] },
  { n: '登瀛書院', y: 1884, ys: '1880 年代', E: FC.E(1883, 1903), at: [-245, 11, 150], box: [-245, 150, 40, 50, 7] },
  { n: '接官亭', y: 1884, E: FC.E(1884, 1901), at: [-255, 8, -768], box: null },
  { n: '河溝口引水道', y: 1882, E: FC.E(1882, 1903), at: [-590, 6, -782], box: null },
  { n: '臺灣博物館', y: 1915, E: FC.E(1913, null), at: [184, 34, -150], box: [184, -150, 84, 28, 20] },
  { n: '總督府（今總統府）', y: 1919, f: 1, to: '此時已不叫總督府', E: [FC.e(1912.4), FC.e(1945.97)], at: [-90, 71, 161], box: [-120, 158, 80, 130, 24] },
  { n: '總統府（原總督府）', y: 1948, pre: [1919, '此時叫總督府'], ys: '1919 年落成，1948 年修復後改稱介壽館', f: 1, E: [FC.e(1945.97), 9], at: [-90, 71, 161], box: null },
  { n: '總督府圖書館', y: 1915, ys: '1908 年建，1915 年起當圖書館', f: 1, to: '1945 年空襲燒毀', E: [FC.e(1907.6), FC.e(1944.53)], at: [-206, 16, 62], box: null },
  { n: '臺北公會堂', y: 1936, f: 1, to: '此時已改名中山堂', E: [FC.e(1935.7), FC.e(1945.97)], at: [-340, 29, -199], box: [-362, -205, 98, 46, 20] },
  { n: '中山堂（原公會堂）', y: 1945, pre: [1936, '此時叫臺北公會堂'], ys: '1936 年落成，1945 年改名', f: 1, E: [FC.e(1945.97), 9], at: [-340, 29, -199], box: null },
  { n: '孫中山銅像', y: 1949, f: 1, E: [FC.e(1949.8), 9], at: [-289, 8, -259], box: null },
  { n: '抗日戰爭勝利暨臺灣光復紀念碑', y: 1999, f: 1, E: [FC.e(1999.8), 9], at: [-266, 9, -184], box: null },
  { n: '大稻埕的火車站', y: 1891, f: 1, E: [FC.e(1891), FC.e(1901.6)], at: [-401, 14, -1050], box: null },
  { n: '臺北車站（第二代）', y: 1901, f: 1, to: '此時已改建成新車站', E: [FC.e(1901.6), FC.e(1939)], at: [192, 24, -667], box: null },
  { n: '臺北車站（第三代）', y: 1940, f: 1, to: '此時已改建成新車站', E: [FC.e(1940), FC.e(1986.2)], at: [192, 22, -667], box: null },
  { n: '臺北車站', y: 1989, f: 1, E: [FC.e(1989.7), 9], at: [386, 54, -712], box: [386, -712, 149, 110, 46] },
  { n: '鐵道飯店', y: 1908, f: 1, to: '1945 年空襲燒毀', E: [FC.e(1908.8), FC.e(1944.53)], at: [204, 24, -512], box: null },
  { n: '鐵道部', y: 1919, f: 1, E: [FC.e(1919), 9], at: [-185, 19, -809], box: [-200, -815, 50, 50, 14] },
  { n: '臺北郵局', y: 1930, f: 1, E: [FC.e(1930), 9], at: [-158, 27, -648], box: null },
  { n: '撫臺街洋樓', y: 1910, f: 1, E: [FC.e(1910), 9], at: [-238, 15, -592], box: null },
  { n: '三井倉庫', y: 1914, f: 1, to: '此時已從這裡移到旁邊重建', E: [FC.e(1914.8), FC.e(2016.3)], at: [-124, 16, -721], box: null },
  { n: '三井倉庫（移到這裡）', y: 2018, pre: [1914, '此時還在西邊約 50 公尺的原址'], f: 1, E: [FC.e(2018.8), 9], at: [-73, 16, -707], box: null },
  { n: '交八廣場', y: 2018, f: 1, E: [FC.e(2018.8), 9], at: [-50, 11, -707], box: null },
  { n: '國家攝影文化中心', y: 1937, f: 1, E: [FC.e(1937), 9], at: [128, 22, -579], box: null },
  { n: '臺北工場', y: 1909, f: 1, E: [FC.e(1909), 9], at: [-244, 18, -926], box: null },
  { n: '機場捷運 A1 站', y: 2017, f: 1, to: '此時地面併入雙子星工程，地下車站仍在', E: [FC.e(2017.2), FC.e(2023.0)], at: [-1, 13, -820], box: null },
  { n: '舊臺北市議會', y: 1964, f: 1, E: [FC.e(1964), FC.e(2016.3)], at: [585, 22, -410], box: null },
  { n: '臺灣菸酒公賣局', y: 1922, f: 1, E: [FC.e(1922), 9], at: [342, 31, 913], box: null },
  { n: '司法大廈', y: 1934, f: 1, E: [FC.e(1934), 9], at: [-125, 32, 382], box: null },
  { n: '外交部', y: 1972, f: 1, E: [FC.e(1972), 9], at: [357, 23, 146], box: null },
  { n: '國家圖書館', y: 1986, f: 1, E: [FC.e(1986), 9], at: [343, 27, 423], box: null },
  { n: '張榮發基金會', y: 1998, f: 1, E: [FC.e(1998), 9], at: [569, 48, 302], box: null },
  { n: '行政院', y: 1940, f: 1, E: [FC.e(1940), 9], at: [688, 22, -601], box: null },
  { n: '監察院', y: 1915, f: 1, E: [FC.e(1915), 9], at: [729, 28, -484], box: null },
  { n: '臺大醫院舊館', y: 1916, f: 1, E: [FC.e(1916), 9], at: [424, 19, -30], box: null },
  { n: '臺大醫院東址（新院區）', y: 1991, f: 1, E: [FC.e(1991.9), 9], at: [730, 74, 50], box: null },
  { n: '臺大兒童醫院', y: 2008, f: 1, E: [FC.e(2008.9), 9], at: [642, 106, -88], box: null },
  { n: '中華商場', y: 1961, f: 1, E: [FC.e(1961.3), FC.e(1992.8)], at: [-470, 24, -170], box: null },
  { n: '愛國西路陸橋', y: 1980, f: 1, E: [FC.e(1980.5), FC.e(2007.13)], at: [-565, 16, 492], box: null },
  { n: '北門高架橋', y: 1978, f: 1, E: [FC.e(1978.8), FC.e(2016.1)], at: [-60, 18, -676], box: null },
  ...FC.GATES.map(g => ({ n: g.n, gate: 1, y: 1884, E: FC.E(1882, g.gone ? 1900 : null), at: FC.w(g.u, 19, g.v), box: null }))];
/* 分階段興建與增修（js/gy-stages.js）。
   史實：文廟 1879 動工、1881/8 大成殿等完成、1884 全殿落成、1907 拆除（維基百科「臺北府文廟」）；城隍廟 1881 創建；武廟 1929 年為蓋法院拆除、司法大廈 1934 竣工、1977 增建第四層（司法院網站）；天后宮 1888 建、1911 風災倒塌、1912 拆除（維基百科「台北天后宮」）；
     博物館 1913/4/1 動工、1915 完工（「國立臺灣博物館」）；公會堂 1932/11/23 動工；鐵道部廳舍第一期（中央和北翼）1918、第二期（南翼）1919 開工，1920 完工（微笑台灣 6781）；郵局 1928/4/3 動工、1930/3/15 完工、1969 加蓋四樓並拆門廊（「臺北郵局」）；
     專賣局 1912/7/15 動工、1915 主體完工、1922–1923 擴建東翼（「臺灣總督府專賣局 (文化資產)」）；監察院（臺北廳舍）1912 動工、1915/4/24 落成、隔年續擴建（「監察院廳舍」）；臺大醫院 1912 起改建、1921 完工（「臺大醫院舊館」）；行政院（臺北市役所）1937–1940（行政院網站）；
     第三代車站 1939 改建、1940 落成，1986/3 拆；中華商場 1961/4 落成。
   推估：其他只查到完工年的，動工年往前抓一到三年（府署、考棚、武廟、縣署、巡撫衙門、天后宮、學堂書院、接官亭、第一二代車站、臺北工場、撫臺街洋樓、三井倉庫、大阪商船、舊市議會、外交部、國家圖書館、張榮發基金會、中華商場、第四代車站）。城牆動工 1882/3，各段先後是推估 */
{
  const L = n => FC.LM.find(l => l.n.startsWith(n)), S = (n, a, b, h, ...ph) => { const l = L(n); GY.staged(FC, l, a, b, h); l.ph.push(...ph); return l }, till = (n, y) => { L(n).E[1] = FC.e(y) - .14 };
  till('文廟', 1907.5); till('武廟', 1929.2); till('天后宮', 1912.7);
  S('臺北府署', 1878, 1879); S('考棚', 1879, 1880); S('文廟', 1879, 1884).y = 1881; S('武廟', 1882, 1884); S('城隍廟', 1880, 1881.5); S('淡水縣署', 1881.5, 1883); S('布政使司', 1888, 1889.6); S('欽差行臺', 1892.4, 1894); S('巡撫衙門', 1886, 1887); S('天后宮', 1887, 1888, undefined, [1911.65, '（風災毀損）']); S('西學堂', 1886.3, 1887, undefined, [1889.2, '（增建番學堂）'], [1890, '']); S('登瀛書院', 1883, 1884); S('接官亭', 1883.4, 1884);
  S('臺灣博物館', 1913.25, 1915.6); S('臺北公會堂', 1932.9, 1936); S('大稻埕的火車站', 1890, 1891); S('臺北車站（第二代）', 1900.2, 1901.6); S('臺北車站（第三代）', 1939.1, 1940.9); L('臺北車站（第三代）').y = 1940;
  const s4 = FC.LM.find(l => l.n === '臺北車站'); GY.staged(FC, s4, 1986.4, 1989.7);
  const rl = S('鐵道部', 1918, 1920); rl.ph = [[1918, '（第一期興建中）'], [1919.3, '（南翼興建中）'], [1920, '']]; rl.y = 1919;
  S('臺北郵局', 1928.25, 1930.2, undefined, [1968.6, '（加蓋四樓中）'], [1969.8, ''], [2020.6, '（門廊復原中）'], [2021.6, '']); S('撫臺街洋樓', 1909.4, 1910.5); S('三井倉庫', 1913.8, 1914.8); S('國家攝影', 1936, 1937.9, undefined, [2014.5, '（修復中）'], [2020.8, '']); S('臺北工場', 1908.2, 1909); S('舊臺北市議會', 1962.4, 1964);
  S('臺灣菸酒', 1912.55, 1915.9, undefined, [1922, '（擴建東翼中）'], [1923.2, '']); S('司法大廈', 1929.3, 1934, undefined, [1977, '（增建四樓中）'], [1977.9, '']); S('外交部', 1970, 1972); S('國家圖書館', 1983, 1986); S('張榮發', 1995.5, 1998); S('行政院', 1937.2, 1940); S('監察院', 1912.4, 1915.3, undefined, [1916, '（擴建中）'], [1917.3, '']); S('臺大醫院舊館', 1912.4, 1921, '改建中'); S('臺大醫院東址', 1985.3, 1991.9); S('臺大兒童醫院', 2003.8, 2008.9); S('中華商場', 1960.3, 1961.3);
  FC.GATES.forEach(g => S(g.n, 1882.2, 1884, undefined, ...g.re ? [[1965.1, '（改建中）'], [1966, '']] : []))
}
/* 清代街道：[名, 清代寬, 點…]；A＝城內主街，兩側有店屋的範圍另外列 */
FC.ST = [['府前街', 7, 5, -419, 5, 100], ['府後街', 6, 186, -512, 186, -110], ['府直街', 5.5, -330, -512, 186, -512], ['西門街', 7.5, -486, -84, -425, -80, -300, -93, 184, -101], ['北門街', 7, -192, -690, -160, -640, -166, -186, -172, -90], ['撫臺街', 5.5, -331, -600, -302, -303], ['文武廟街', 6, 5, 100, -27, 164, -57, 340, -66, 520], ['東門街', 5, -27, 164, 67, 178, 193, 195, 311, 223, 440, 262], ['南門街', 5, 248, 206, 215, 480, 186, 690], ['小南門街', 5, -300, -93, -335, -20, -430, 230, -477, 357, -512, 492], ['漢口街', 4, -302, -419, 186, -419], ['武昌街', 4, -302, -303, 5, -303]];

FC.town = () => {
  for (const l of FC.LM) if (l.E[0] > 1 && l.E[0] < 1 + GY.RAMP && l.box && !l.ph) l.E = FC.rest(l.E);   /* 官署、廟同樣處理 */
  const B = new FC.Batch(), C = GY.col, r = GY.rand(1889), LM = Object.fromEntries(FC.LM.map(l => [l.n.slice(0, 2), l])), PV = C('#b3aa98'), WL = C('#c9bda6'), BR = C('#a0644f'), RT = '#8a4f3e', GT = '#6f6a62';
  const S = (x, z) => GY.frame(x, z, 0, true), WF = (x, z) => GY.frame(x, z, -Math.PI / 2), sh = (f, k) => (u, y, v) => f(u, y, v + k);
  /* 官署：照壁、頭門、儀門、大堂、二堂一路排進去，兩側廂房，外圍一圈牆 */
  const yamen = (f, w, d, n, roof = GT) => {
    B.box(f, 0, d / 2, 0, w, d, .1, PV); const wall = (u, v, lu, lv) => { B.box(f, u, v, 0, lu, lv, 2.9, WL); B.box(f, u, v, 2.9, lu + .5, lv + .5, .35, C(roof)) }; for (const s of [-1, 1]) { wall(s * w / 2, d / 2, .6, d); wall(s * (w / 4 + 5), 0, w / 2 - 10, .6) } wall(0, d, w, .6); wall(0, -13, 16, .7);
    const p = Math.min(22, w * .42); for (let i = 0; i < n; i++) { const v = 3 + (d - 20) * i / (n - 1), big = i === 2; GY.hall(B, sh(f, v), { w: i === 0 ? p * .8 : big ? p * 1.15 : p, d: big ? 13 : 9, eave: big ? 5 : 4, H: big ? 3.3 : 2.5, lift: .35, roof, step: 0, stairs: big, body: '#8a5a44' }) }
    for (const s of [-1, 1]) { const m = (d - 20) / (n - 1); for (let i = 0; i < n - 1; i++) GY.wing(B, f, s * (p / 2 + 6), 3 + m * i + 11, 3 + m * (i + 1) - 1, 6, 3.2, roof); if (w > 66) for (let i = 0; i < n - 1; i++) GY.wing(B, f, s * (w / 2 - 6), 5 + m * i + 4, 5 + m * (i + 1) - 4, 7, 3.2, roof) }
  };
  /* 分階段：E＝[0, 拆除]，一進一進往後蓋 */
  const go = (l, f, y0, y1, d, n, fn, w = 20, h = 7.4) => { B.E = [0, l.E[1]]; GY.raise(FC, B, y0, y1, fn, { by: GY.byRow(f, -13, d, n) }); const D = (y1 - y0) / n; for (let i = 0; i < n; i++) GY.site(FC, B, f, { v: 8 + (d - 16) * i / Math.max(1, n - 1), w: w * .9, d: 8.6, h, y0: y0 + D * i, y1: y0 + D * (i + 1) + D * .1, k: 'timber', fence: false, pile: !i }) };
  { const a = WF(18, -464), b = S(-84, -217), c = S(-376, -266); go(LM['臺北'], a, 1878, 1879, 150, 5, () => yamen(a, 74, 150, 5)); go(LM['淡水'], b, 1881.5, 1883, 88, 4, () => yamen(b, 60, 88, 4)); go(LM['巡撫'], c, 1886, 1887, 112, 5, () => yamen(c, 92, 112, 5)) }
  /* 考棚：兩長列號舍夾著中間的大堂 */
  { const f = WF(372, -400); B.E = [0, LM['考棚'].E[1]]; GY.site(FC, B, f, { v: 4, w: 15, d: 8, h: 6.4, y0: 1879, y1: 1879.6, k: 'timber' }); GY.site(FC, B, f, { v: 58, w: 23, d: 12, h: 7.8, y0: 1879.4, y1: 1880, k: 'timber' }); const up = GY.raising(FC, B, 1879, 1880, { by: GY.byRow(f, 0, 66, 2) }); B.box(f, 0, 34, 0, 112, 70, .1, PV); GY.hall(B, f, { w: 16, d: 8, eave: 4, H: 2.4, lift: .3, roof: GT, step: 0 }); GY.hall(B, sh(f, 52), { w: 24, d: 12, eave: 4.8, H: 3, lift: .3, roof: GT, step: 0 }); for (const s of [-1, 1]) for (const u of [18, 29, 40, 51]) GY.wing(B, f, s * u, 3, 60, 7, 3, GT); up() }
  /* 廟 */
  { const f = S(72, 445), z = [0, LM['文廟'].E[1]]; B.E = z; /* 1879–1881 大成門、大成殿、崇聖祠；1882–1884 泮池、前門和兩廡 */ let up = GY.raising(FC, B, 1879, 1881.6, { by: GY.byRow(f, 36, 114, 3) }); B.box(f, 0, 58, 0, 70, 122, .1, PV); const P = Array.from({ length: 15 }, (_, i) => { const a = Math.PI * i / 14; return f(Math.cos(a) * 13, 0, 4 - Math.sin(a) * 11) }).map(p => [p[0], p[2]]); GY.hall(B, sh(f, 40), { w: 30, d: 9, eave: 4.8, H: 2.9, lift: .9, roof: '#a3603f' }); B.box(f, 0, 78, 0, 32, 30, 1, C('#aaa294')); GY.hall(B, (u, y, v) => f(u, y + .9, v + 70), { w: 25, d: 19, eave: 7.4, H: 5, hip: true, roof: '#a3603f', stairs: false }); GY.hall(B, sh(f, 104), { w: 26, d: 9, eave: 4.6, H: 2.7, roof: '#a3603f', stairs: false, step: 0 }); up(); up = GY.raising(FC, B, 1882, 1884, { by: GY.byRow(f, -8, 104, 3) }); B.poly(P, .16, C('#5f7f78')); GY.hall(B, sh(f, 16), { w: 22, d: 8, eave: 4.3, H: 2.5, lift: .8, roof: '#a3603f' }); for (const s of [-1, 1]) GY.wing(B, f, s * 24, 50, 100, 7, 3.8, '#a3603f'); up(); GY.site(FC, B, f, { v: 44, w: 29, d: 8.6, h: 7.6, y0: 1879, y1: 1879.9, k: 'timber', fence: false }); GY.site(FC, B, f, { v: 79, w: 24, d: 18, h: 12, y0: 1879.8, y1: 1880.8, k: 'timber', fence: false, pile: false }); GY.site(FC, B, f, { v: 108, w: 25, d: 8.6, h: 7.2, y0: 1880.7, y1: 1881.6, k: 'timber', fence: false, pile: false }); GY.site(FC, B, f, { v: 20, w: 21, d: 7.6, h: 6.7, y0: 1882, y1: 1882.8, k: 'timber', fence: false }) }
  const temple = (l, x, z, w, sc, y0, y1) => { const f = S(x, z), m = (y0 + y1) / 2; B.E = [0, l.E[1]]; GY.site(FC, B, f, { v: 4.5, w: w - .6, d: 8.6, h: 7, y0, y1: m + .1, k: 'timber', fence: false }); GY.site(FC, B, f, { v: 22 * sc + 7 * sc, w: w - .6, d: 13.4 * sc, h: 9.2 * sc, y0: m - .1, y1, k: 'timber', fence: false, pile: false }); const up = GY.raising(FC, B, y0, y1, { by: GY.byRow(f, -6, 44 * sc, 2) }); B.box(f, 0, 20 * sc, 0, w + 16, 56 * sc, .1, PV); GY.incense(B, f, 0, -5); GY.hall(B, f, { w, d: 9, eave: 4.5, H: 2.7, roof: RT }); GY.hall(B, sh(f, 22 * sc), { w, d: 14 * sc, eave: 5.6 * sc, H: 3.8 * sc, roof: RT, stairs: false, lift: 1.1, hip: sc > 1.05 }); for (const s of [-1, 1]) GY.wing(B, f, s * (w / 2 + 4.4), 2, 40 * sc, 6.4, 3.5); up() };
  temple(LM['武廟'], -140, 408, 18, 1, 1882, 1884); temple(LM['城隍'], -286, -466, 13, .85, 1880, 1881.5); { const l = LM['天后'], e = l.E; l.E = [0, FC.e(1911.65)]; temple(l, 184, -124, 22, 1.2, 1887, 1888); l.E = e;
    /* 1911 年颱風倒塌，隔年拆除：殘牆和瓦堆（示意） */ const f = S(184, -124); B.E = GY.till(FC, 1911.6, 1912.8); B.box(f, 0, 24, 0, 38, 67, .1, PV); for (const [u, v, a, b, h] of [[-9, 4, 1, 8, 3.1], [8, 6, 5, .8, 2.2], [0, 9, 14, .8, 1.4], [-10, 34, .9, 15, 4.2], [10, 32, .9, 9, 2.6], [2, 42, 15, .9, 3.4], [15, 20, 6, 24, .9], [-15, 26, 6, 18, 1.3]]) B.box(f, u, v, .1, a, b, h, C(h < 1.4 ? RT : '#8a5a44')); for (let i = 0; i < 26; i++) B.box(GY.frame(184 + (i * 7.3) % 24 - 12, -128 - (i * 11.9) % 44, i), 0, 0, .1, 1.6 + i % 4, .5 + i % 3 * .5, .3 + i % 4 * .2, C(i % 3 ? RT : '#6f4a33')) }
  { const f = S(-348, 26), z = [0, LM['西學'].E[1]]; for (const s of [-1, 1]) { const y0 = s < 0 ? 1886.3 : 1889.2, y1 = s < 0 ? 1887 : 1890; B.E = z; GY.site(FC, B, f, { u: s * 14, v: 24, w: 16, d: 8.6, h: 6.4, y0, y1, k: 'timber', fence: false }); const up = GY.raising(FC, B, y0, y1); B.box(f, s * 14, 18, 0, 28, 42, .1, PV); const g = (u, y, v) => f(u + s * 14, y, v); GY.hall(B, sh(g, 20), { w: 17, d: 9, eave: 4, H: 2.4, lift: .3, roof: GT, step: 0 }); for (const q of [-1, 1]) GY.wing(B, g, q * 9, 2, 18, 5.5, 3, GT); up() } }
  { const f = S(-245, 172); B.E = [0, LM['登瀛'].E[1]]; GY.site(FC, B, f, { v: 30, w: 17, d: 10.6, h: 7.6, y0: 1883, y1: 1884, k: 'timber', fence: false }); const up = GY.raising(FC, B, 1883, 1884, { by: GY.byRow(f, 0, 36, 2) }); B.box(f, 0, 20, 0, 40, 50, .1, PV); GY.hall(B, f, { w: 16, d: 8, eave: 4, H: 2.4, lift: .5, step: 0 }); GY.hall(B, sh(f, 24), { w: 18, d: 11, eave: 4.8, H: 3, lift: .6, step: 0 }); for (const s of [-1, 1]) GY.wing(B, f, s * 13, 2, 36, 6, 3.3); up() }
  B.E = [0, LM['接官'].E[1]]; { const up = GY.raising(FC, B, 1883.4, 1884), f = GY.frame(-255, -768, FC.A); B.box(f, 0, 0, 0, 8, 6, .4, PV); for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(f, a * 3, b * 2, .4, .3, .3, 3, C('#8d2f22')); GY.hip(B, f, 0, 0, 3.4, 4.2, 3.2, 2.4, .3, 2, .6, C(RT)); up() }

  /* 街道：清代石板土路；1909 市區改正後拓寬。一段一段出現 */
  const strip = (Q, p, w, y, col, E) => { for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / 24)), nx = -dz / L * w / 2, nz = dx / L * w / 2; for (let k = 0; k < n; k++) { const P = (t, s) => [p[i] + dx * t + nx * s, y, p[i + 1] + dz * t + nz * s]; Q.E = E(k / n); Q.quad(P(k / n, -1), P((k + 1) / n, -1), P((k + 1) / n, 1), P(k / n, 1), col) } } }; FC.strip = strip;
  /* 路面改由 js/gy-roads.js 畫；這裡照舊抽亂數，後面房子的樣子才不會跟著變 */
  { const B = new FC.Batch(); FC.ST.forEach((s, i) => { const p = s.slice(2); strip(B, p, s[1], .13, C('#b39d78'), () => [.42 + i * .03 + r() * .06, 9]); strip(B, p, s[1] * .4, .17, C('#a59d8d'), () => [1 + r() * .3, 9]); if (i < 7 || i > 9) strip(B, p, Math.max(12, s[1] * 2), .21, C('#b7ab94'), () => [2.72 + i * .02 + r() * .1, 9]) }) }

  /* 房子：幾種外形重複使用。v=0 是臨街面，寬 5 m */
  const DK = C('#2c211b'), WD = C('#6f4a33'), PL = C('#d3c6ae'), body = (Q, f, w, d, h, c) => Q.box(f, 0, d / 2, 0, w, d, h, c), end = (Q, f, w, d, h, H, c) => { for (const s of [-1, 1]) Q.tri(f(s * w / 2, h, 0), f(s * w / 2, h, d), f(s * w / 2, h + H, d / 2), c) };
  const G1 = [['#9a5b46', '#a0644f'], ['#7c493c', '#d3c6ae'], ['#8f5342', '#a87059']].map(([a, b], i) => GY.geo((Q, f) => { const h = i === 1 ? 5 : 3.2, c = C(b); Q.box(f, 0, 5.9, 0, 4.96, 7.8, h, c); GY.gable(Q, f, -2.5, 2.5, -.3, 4.9, 10.1, h, h + 2.3, C(a), { ridge: PL }); end(Q, (u, y, v) => f(u, y, v), 4.9, 9.8, h, 2.2, c); for (const u of [-2.2, 2.2]) Q.box(f, u, .2, 0, .32, .32, h, WD); Q.box(f, 0, 1.96, .1, 3.8, .12, 2.3, DK); if (i === 1) for (const u of [-1.2, 1.2]) Q.box(f, u, 1.96, 3.3, .9, .12, 1, DK); Q.box(f, 0, 14, 0, 4.9, 5.6, 2.7, c); GY.gable(Q, f, -2.5, 2.5, 11, 14, 17, 2.7, 4.6, C(a), { ridge: PL }) }));
  /* 1909：兩層磚造街屋，立面有女兒牆 */
  const G2 = GY.geo((Q, f) => { const c = C('#a0533f'); Q.box(f, 0, 7.4, 0, 4.98, 9, 7, c); Q.box(f, 0, 1.6, 3.4, 4.98, 3.2, 3.6, c); for (const u of [-2.2, 2.2]) Q.box(f, u, .3, 0, .55, .55, 3.4, c); Q.box(f, 0, -.05, 7, 4.98, .3, .9, PL); Q.box(f, 0, -.06, 3.3, 4.98, .2, .35, PL); for (const u of [-1.3, 0, 1.3]) Q.box(f, u, -.02, 4.2, .85, .1, 1.7, DK); Q.box(f, 0, 2.86, .1, 3.9, .12, 2.6, DK); GY.gable(Q, f, -2.5, 2.5, .3, 6, 12, 7, 8.9, C('#6b6560'), { rh: .15 }) });
  /* 農家：三合院 */
  const G3 = GY.geo((Q, f) => { const c = C('#b08a68'), a = C('#93604a'); Q.box(f, 0, 4, 0, 14, 6, 3, c); GY.gable(Q, f, -7.3, 7.3, .5, 4, 7.6, 3, 5.2, a, { ridge: PL }); end(Q, (u, y, v) => f(u, y, v + 1), 14, 6, 3, 2, c); for (const s of [-1, 1]) { Q.box(f, s * 5.4, -3.5, 0, 4, 8, 2.6, c); const k = (u, y, v) => f(s * 5.4 + v, y, -3.5 + u); GY.gable(Q, k, -4.2, 4.2, -2.5, 0, 2.5, 2.6, 4.2, a, { rh: .15 }) } Q.box(f, 0, .96, .1, 1.6, .1, 2, DK) });
  /* 1909：日式木造官舍，灰瓦四坡 */
  const G4 = GY.geo((Q, f) => { Q.box(f, 0, 0, .4, 11, 7, 2.7, C('#8b7358')); Q.box(f, 0, 0, 0, 10.6, 6.6, .4, C('#a39c8d')); GY.hip(Q, f, 0, 0, 3.1, 6.3, 4.3, 2.4, .2, 2.4, 0, C('#5f6365'), C('#74787a')); for (const s of [-1, 1]) Q.box(f, 0, s * 3.48, 1, 8, .1, 1.7, C('#d8d2c0')) }), L4 = [];
  const L1 = [[], [], []], L2 = [], L3 = [], tr = [], used = [[12, 192, -508, -420], [364, 440, -462, -338], [30, 114, 318, 468], [-170, -110, 350, 424], [-306, -266, -508, -454], [-118, -50, -310, -198], [-368, -197, -281, -136], [-428, -326, -382, -248], [148, 220, -190, -108], [-382, -316, -20, 34], [-270, -220, 116, 180], [178, 230, -530, -494]];
  const free = (x, z, m = 4) => !used.some(b => x > b[0] - m && x < b[1] + m && z > b[2] - m && z < b[3] + m), IN = (x, z, m = 12) => { const c = Math.cos(FC.A), s = Math.sin(FC.A), u = x * c + z * s, v = -x * s + z * c; return Math.abs(u) < FC.HU - m && Math.abs(v) < FC.HV - m };
  /* 店屋沿街排：[街, 起點比例, 終點比例, 開始年, 填滿率] */
  const ROW = [['西門街', 0, 1, 1884, .9], ['北門街', .1, 1, 1884, .86], ['府前街', 0, .8, 1883, .85], ['府後街', 0, .95, 1887, .7], ['府直街', .02, 1, 1885, .72], ['撫臺街', .05, .95, 1888, .62], ['武昌街', .05, 1, 1890, .4], ['文武廟街', 0, .3, 1888, .4], ['小南門街', .02, .16, 1889, .4]];
  const cross = (x, z, me) => FC.ST.some(s => { if (s[0] === me) return false; for (let i = 2; i + 3 < s.length; i += 2) { const dx = s[i + 2] - s[i], dz = s[i + 3] - s[i + 1], t = Math.max(0, Math.min(1, ((x - s[i]) * dx + (z - s[i + 1]) * dz) / (dx * dx + dz * dz))); if (Math.hypot(x - s[i] - dx * t, z - s[i + 1] - dz * t) < s[1] / 2 + 6) return true } return false });
  for (const [n, a, b, y, fill] of ROW) { const s = FC.ST.find(q => q[0] === n), p = s.slice(2); let T0 = 0; for (let i = 0; i + 3 < p.length; i += 2) T0 += Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]); let D = 0;
    for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], L = Math.hypot(dx, dz), an = Math.atan2(dz, dx); for (let t = 3; t < L - 2; t += 5) { const q = (D + t) / T0; if (q < a || q > b) continue; for (const sd of [-1, 1]) { const o = s[1] / 2 + .4, X = k => [p[i] + dx * t / L - dz / L * sd * k, p[i + 1] + dz * t / L + dx / L * sd * k], [x, z] = X(o), [mx, mz] = X(o + 9); if (!free(mx, mz, 7) || !IN(mx, mz) || cross(mx, mz, n) || cross(x, z, n)) continue; const ry = -(an + (sd < 0 ? Math.PI : 0)), g = FC.e(y) + r() * .5; if (r() < fill) L1[Math.floor(r() * 3)].push({ x, z, a: ry, s: 1, E: [g + .2, 2.7 + r() * .2] }); if (r() < .93) { const [x2, z2] = X(Math.max(12, s[1] * 2) / 2 + .2); L2.push({ x: x2, z: z2, a: ry, s: 1, E: [2.95 + r() * .12, 3.3 + r() * .25] }) } } } D += L } }
  /* 街屋後面、街廓裡的零星房子；城內其餘是田、水塘、竹叢 */
  const PD = ['#a9a95a', '#7f9446', '#bdb068', '#6c8544', '#8fa35a'].map(C); for (let gx = -640; gx < 660; gx += 21) for (let gz = -740; gz < 740; gz += 18) { const x = gx + r() * 7, z = gz + r() * 6; if (!IN(x, z, 20) || !free(x, z, 9)) continue; if (cross(x, z)) continue; const near = Math.min(...ROW.slice(0, 6).map(w => { const s = FC.ST.find(q => q[0] === w[0]); let d = 1e9; for (let i = 2; i + 3 < s.length; i += 2) { const dx = s[i + 2] - s[i], dz = s[i + 3] - s[i + 1], t = Math.max(0, Math.min(1, ((x - s[i]) * dx + (z - s[i + 1]) * dz) / (dx * dx + dz * dz))); d = Math.min(d, Math.hypot(x - s[i] - dx * t, z - s[i + 1] - dz * t)) } return d })), q = r();
    if (near < 24) continue; if (near < 75 && q < .3) L3.push({ x, z, a: (r() < .7 ? Math.PI : Math.PI / 2) + (r() - .5) * .1, s: .8 + r() * .25, E: [1.1 + r() * .8, 2.85 + r() * .25] }); else if (q < .72) { B.E = [-9, near < 120 ? 2.3 + r() * .4 : 2.9 + r() * .3]; const f = GY.frame(x, z, (r() < .5 ? 0 : FC.A) + (r() - .5) * .06); B.box(f, 0, 0, -.6, 17, 14, .68 + r() * .03, q < .36 && x > 0 && z > 60 && r() < .18 ? C('#64857c') : GY.pick(r, PD)) } else if (q < .84) tr.push({ x, z, s: 4 + r() * 4, a: r() * 6, E: [-9, 3.1 + r() * .2] }); if (r() < (x < 120 ? .42 : .2)) L4.push({ x, z, a: r() < .8 ? 0 : Math.PI / 2, s: 1, E: [2.95 + r() * .15, 3.35 + r() * .2] }) }
  /* 城外：田、農家、竹叢；西北是大稻埕（1853 年頂下郊拚後才成街，範圍與密度示意）。西南的艋舺由貴陽街那邊的 js/gy-town.js 畫，兩個地點共用同一片 */
  /* 城外聯外道路防擋：護城河橋外 40–130 m 範圍不種樹與農家 */
  const GATE_OUT = FC.GATES.map(g => { const f = FC.side(g.face), t = FC.gt(g) + (g.bar ? 23 : 0), a = f(t, 0, 40), b = f(t, 0, 130); return [a[0], a[2], b[0], b[2]] });
  const onGateRoad = (x, z) => GATE_OUT.some(([x0, z0, x1, z1]) => { const dx = x1 - x0, dz = z1 - z0, tt = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - x0 - dx * tt, z - z0 - dz * tt) < 9 });
  const INTAKE = FC.MOAT_INTAKE || [];
  const onMoatIntake = (x, z) => INTAKE.some((p, i) => { if (!i) return false; const a = INTAKE[i - 1], dx = p[0] - a[0], dz = p[1] - a[1], tt = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * tt, z - a[1] - dz * tt) < 18 });
  /* 大稻埕的範圍照 1904 年《臺灣堡圖》（約今民族西路南側到鄭州路、迪化街到延平北路以東）；以前畫在今天的河面上，只露出一條 */
  const TW = [[-235, -1775, 275, 640]], TW0 = [[-640, -1330, 210, 420]], inTW = (x, z) => Math.hypot((x - TW[0][0]) / TW[0][2], (z - TW[0][1]) / TW[0][3]) < 1, GX = GY.OX - FC.OX, GZ = GY.OZ - FC.OZ, DD = FC.e(1853) + GY.RAMP, old = () => -4.4 + r() * 3;   /* 大稻埕：中心與半徑；田從 1700 年代起陸續開墾（示意） */
  for (let gx = -1750; gx < 1500; gx += 26) for (let gz = -1950; gz < 1400; gz += 24) { const x = gx + r() * 9, z = gz + r() * 8, X = x + FC.OX, Z = z + FC.OZ; if (FC.off(X, Z) < 50 || Math.abs(x - GX - 100) < 672 && Math.abs(z - GZ) < 772 || !GY.onLand(X, Z) || FC.railD(x, z) < 20 || onGateRoad(x, z) || onMoatIntake(x, z)) continue; const t = Math.min(...TW0.map(w => Math.hypot((x - w[0]) / w[2], (z - w[1]) / w[3]))), q = r();
    if (t < 1) { for (let k = 0; k < 2; k++) if (r() < .8 - t * .35) { r(); if (r() >= .5) r(); r(); r() } }   /* 舊範圍：只抽亂數，不放房子 */ else if (q < .05) { L3.push({ x, z, a: Math.PI + (r() - .5) * .5, s: 1, E: [old(), 3 + r() * .4] }); tr.push({ x: x + 9, z: z - 8, s: 6 + r() * 4, E: [-9, 3.3] }) } else if (q < .42) { B.E = [old(), 3.2 + r() * .2]; if (inTW(x, z)) B.E = [99, 99]; B.box(GY.frame(x, z, (r() - .5) * .5), 0, 0, -.6, 21, 18, .67 + r() * .03, GY.pick(r, PD)) } else if (q < .58) tr.push({ x, z, s: 5 + r() * 6, a: r() * 6, E: [-9, 3.3 + r() * .1] }) }
  for (const l of [L3, tr]) { const o = l.filter(q => !inTW(q.x, q.z)); l.length = 0; l.push(...o) }
  const CN = []; if (typeof CANALS !== 'undefined') for (const c of CANALS) { const p = c.pts.map(q => GEO(q[0], q[1])); for (let i = 1; i < p.length; i++) { const n = Math.ceil(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / 15); for (let k = 0; k <= n; k++) { const q = [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n]; if (Math.hypot(q[0] - 3450, q[1] + 2560) < 1000) CN.push(q) } } }   /* 大稻埕附近的水圳，房子讓開 */
  { const r = GY.rand(1853); for (let gx = -860; gx < 120; gx += 15) for (let gz = -2560; gz < -900; gz += 15) { const x = gx + r() * 5, z = gz + r() * 5, X = x + FC.OX, Z = z + FC.OZ; if (![[0, 0], [16, 0], [-16, 0], [0, 16], [0, -16]].every(d => GY.onLand(X + d[0], Z + d[1])) || FC.off(X, Z) < 50 || FC.railD(x, z) < 20 || CN.some(c => Math.hypot(c[0] - X, c[1] - Z) < 26)) continue; const t = Math.hypot((x - TW[0][0]) / TW[0][2], (z - TW[0][1]) / TW[0][3]), q = r();
    if (t < 1) { if (q < .9 - t * .3) L1[Math.floor(r() * 3)].push({ x, z, a: r() < .5 ? 0 : Math.PI / 2 * (r() < .5 ? 1 : 3), s: 1.15, E: [DD + r() * .3 + t * .9, 3.1 + r() * .3] }) }
    else if (Math.hypot((x + 640) / 210, (z + 1330) / 420) < 1) { if (q < .2) { B.E = [-9, 3.2 + r() * .2]; B.box(GY.frame(x, z, (r() - .5) * .5), 0, 0, -.6, 21, 18, .67 + r() * .03, GY.pick(r, PD)) } else if (q < .3) tr.push({ x, z, s: 5 + r() * 6, a: r() * 6, E: [-9, 3.35] }) } } }
  /* 1879–1881：城址上先種竹子讓土變紮實（史實；棵數示意） */
  for (let s = 0; s < 4; s++) { const f = FC.side(s), L = s % 2 ? FC.HV : FC.HU; for (let t = -L; t < L; t += 9) { const p = f(t, 0, (r() - .5) * 5); tr.push({ x: p[0], z: p[2], s: 6 + r() * 3, a: r() * 6, E: [FC.e(1880) + .1, .56 + r() * .1], b: 1 }) } }
  /* 三線路：兩排安全島分成三條車道，種樹（1909 年完成，寬約 40 步的林蔭道） */
  const isl = []; for (let s = 0; s < 4; s++) { const f = FC.side(s), L = s % 2 ? FC.HV : FC.HU, pt = (t, o) => { const p = f(t, 0, o); return [p[0], p[2]] }; strip(B, [...pt(-L - 26, 6), ...pt(L + 26, 6)], 44, .24, C('#b8ae9c'), k => [2.74 + s * .05 + k * .04, 9]); for (const o of s === 3 ? [-4] : [-4, 16]) for (let t = -L; t < L; t += 24) { if (FC.GATES.some(g => g.face === s && Math.abs(FC.gt(g) - t - 9) < 26)) continue; const e1 = s === 3 ? 3.2 : 3.6;   /* 西側有鐵路，1961 年起又蓋了中華商場 */ B.E = [2.9 + s * .02, e1]; const h = (u, y, v) => f(t + 9 + u, y, o + v); B.box(h, 0, 0, .1, 18, 5, .28, C('#7f9a58')); for (const u of [-6, 0, 6]) { const p = h(u, 0, 0); isl.push({ x: p[0], z: p[2], s: 4.6 + r() * 1.6, a: r() * 6, E: [2.98, e1] }) } } }
  /* 樹：面數壓低，數量多 */
  const TR = (c, tall) => GY.geo((Q, f) => { const g = C(c), k = 5, R = tall ? [[0, 1], [.13, .7], [.17, .4], [.06, .16]] : [[0, 1], [.29, .76], [.3, .46], [.1, .28]]; Q.cyl(f, 0, 0, 0, .05, .04, .4, C('#5b4a3a'), 3); for (let j = 0; j < 3; j++) for (let i = 0; i < k; i++) { const P = (q, a) => { const t = (a + (q & 1) * .5) / k * 6.283; return f(Math.cos(t) * R[q][0], R[q][1], Math.sin(t) * R[q][0]) }; Q.quad(P(j, i), P(j, i + 1), P(j + 1, i + 1), P(j + 1, i), g.clone().multiplyScalar(1.22 - j * .26)) } });
  FC.TREE = TR;
  /* 1884、1895、1909 是常停下來看的年份，房子不要剛好長到一半（只露屋頂）：那幾年前後才開始長或開始拆的，挪到已經長滿或還沒開始 */
  for (const l of [...L1, L2, L3]) for (const q of l) q.E = FC.rest(q.E);
  for (let i = tr.length; i--;) if (!FC.keepOff(tr[i])) tr[i].s = .01;
  /* 大稻埕的店屋沿路排、面向路；城內外的房子和樹讓開路（js/gy-roads.js） */
  { const R = GY.RD, snap = R.snapper(), hit = (q, m, y0, y1, k = 0) => { const o = R.near(q.x + FC.OX + Math.sin(q.a) * k, q.z + FC.OZ + Math.cos(q.a) * k, y0, y1); return o && o.d < m }, keep = (L, fn) => { const o = L.filter(fn); L.length = 0; L.push(...o) };
    for (const l of L1) keep(l, q => { if (q.s === 1) return true; const k = snap(q.x + FC.OX + Math.sin(q.a) * 8, q.z + FC.OZ + Math.cos(q.a) * 8, 1700, 1940, 2.9, 19); if (k) { q.x = k.x - FC.OX; q.z = k.z - FC.OZ; q.a = Math.atan2(k.n[0], k.n[1]); q.k = 1 } return k !== false });
    for (const l of L1) keep(l, q => q.s === 1 || q.k || !snap.near(q.x + FC.OX + Math.sin(q.a) * 9, q.z + FC.OZ + Math.cos(q.a) * 9, 14));
    keep(L2, q => !hit(q, 2.5, 1910, 1940, 8)); keep(L3, q => !hit(q, 11, 1700, 1905)); keep(L4, q => !hit(q, 5, 1908, 1940)); tr.forEach(t => { if (!t.b && hit({ ...t, a: 0 }, 1, 1700, 1940)) t.E = [99, 99] }) }
  GY.inst(TR('#5d7a42'), [...tr.filter((t, i) => !t.b && i % 3), ...isl], [FC.root]); GY.inst(TR('#7b9550', true), tr.filter((t, i) => t.b || i % 3 === 0), [FC.root]);
  G1.forEach((g, i) => GY.inst(g, L1[i], [FC.root])); GY.inst(G2, L2, [FC.root]); GY.inst(G3, L3.filter(FC.keepOff), [FC.root]); GY.inst(G4, L4.filter(FC.keepOff), [FC.root]); FC.count = { shop: L1.map(l => l.length), l2: L2.length, farm: L3.length, tree: tr.length, mer: 0 };
  B.done([FC.root])
};
