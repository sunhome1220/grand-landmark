/* 載入進度條（Sean 2026/12/31：「任何的載入中都加個進度條及載入什麼檔案？」）。要在其他程式之前載入，主頁、taipei/、時間軸共用。
   開頁時間多半花在建模、不是下載，所以進度照「每個檔案下載加建模大約要多久」算，不是照檔案大小。
   名稱表：檔案: '畫面上的名稱|大約毫秒'（省略＝ 6）；@ 開頭是載完之後的建模步驟。毫秒是電腦上量的，只看彼此的比例，手機較慢會自動換算。
   新增檔案沒寫進來也能用，畫面會直接顯示檔名。名稱會給看網頁的人看，用白話寫。
   both＝兩頁都有，home＝主頁，his＝taipei/，time＝時間軸，more＝用到才載入 */
const LOADP = (() => {
  /* 名稱表開始 */
  const LIST = {
   both: {
    'three.min.js': '3D 引擎',
    'OrbitControls.js': '旋轉與縮放操作',
    'RoundedBoxGeometry.js': '圓角造型工具',
    'RoomEnvironment.js': '環境光',
    'js/filever.js': '檔案版本表',
    'js/boot-cache.js': '上次的畫面與計算結果',
    'js/share-boot.js': '分享連結',
    'data/terrain.js': '地形高程',
    'data/peaks.js': '觀音山與大屯山地形',
    'data/geo.js': 'YouBike 站點與戶別資料',
    'data/jiangcui.js': '江翠北側建案資料',
    'data/floors.js': '建案樓層資料',
    'data/city.js': '雄鋒周邊建物輪廓',
    'data/cityfar.js': '三重、蘆洲、新莊、板橋城市輪廓',
    'data/parks.js': '公園綠地資料',
    'data/streetside.js': '人行道與行道樹資料',
    'data/streetnames.js': '雄鋒周邊街道名稱',
    'data/streetnames-far.js': '河溪與外圍街道名稱',
    'data/citywh.js': '萬華、西門建物輪廓',
    'data/citygq.js': '江翠北側建物與街道',
    'data/cityzh.js': '中和街道與捷運資料',
    'data/citybq.js': '新埔、新板特區建物與街道',
    'data/newbuild.js': '各區新成屋資料',
    'data/near1k.js': '雄鋒 1 公里內房屋資料',
    'data/nearroof.js': '1 公里內屋頂資料',
    'data/jngreen.js': '新建案綠化資料',
    'data/futuretw.js': '台北興建中高樓資料',
    'js/core.js': '3D 場景與材質|90',
    'js/lens.js': '鏡頭焦段與光圈',
    'js/podium.js': '僑蓮雄鋒基座與大廳|25',
    'js/shops.js': '一樓店面|40',
    'js/tower.js': '僑蓮雄鋒塔身與頂樓|15',
    'js/site.js': '中庭花園與周邊巷道|60',
    'js/facades.js': '鄰近建案外觀',
    'js/facades-park.js': '資訊公園後方社區外觀',
    'data/facades-nb.js': '建案外觀資料',
    'js/facades-one.js': '特殊造型建案',
    'js/facades-nb.js': '建案完工外觀',
    'js/tpelm.js': '台北 101、中正紀念堂等地標|15',
    'js/nanhai.js': '南海學園',
    'js/ckshall.js': '中正紀念堂主殿',
    'js/cksdeck.js': '中正紀念堂三層平台',
    'js/pier.js': '三重忠孝碼頭',
    'js/xumu.js': '三輝序慕|20',
    'js/bangka-park.js': '艋舺公園',
    'js/cinepark.js': '電影主題公園',
    'js/bangka-park-old.js': '改造前的艋舺公園',
    'js/mvp.js': '長虹 MVP',
    'js/kangding.js': '康定路建案',
    'js/zhonghe.js': '中和映象太和',
    'js/jingqi.js': '台北晶麒',
    'js/dinghe.js': '新碩鼎和',
    'js/nanhaiduan.js': '潤泰南海段',
    'js/jzc-renew.js': '江子翠站沿線建案',
    'js/wanhua-sty.js': '萬華新建案外觀',
    'js/wanhua-renew.js': '萬華都更與新建案',
    'js/wanhua-street.js': '萬華街角',
    'js/xiezhai.js': '艋舺謝宅',
    'js/xie-future.js': '謝宅修復想像',
    'js/xie-now.js': '謝宅細部',
    'js/oldhouses.js': '萬華老屋',
    'js/oldhouses-a.js': '剝皮寮與萬華林宅',
    'js/oldhouses-b.js': '慈惠醫院與金義合行',
    'js/honganji.js': '西本願寺的殿堂與鐘樓',
    'js/honganji-old.js': '西本願寺歷年的樣子',
    'js/honganji-wall.js': '台灣歷史風貌雕繪',
    'js/bangka-park-hist.js': '艋舺公園的早期樣貌',
    'js/wanhua-towers.js': '萬華桂林路大樓',
    'js/yijiazi.js': '一甲子餐飲',
    'data/zushi-text.js': '祖師廟山門題字資料',
    'js/zushi-text.js': '祖師廟山門題字',
    'js/kangding-row.js': '康定路店面',
    'js/zushi-front.js': '祖師廟三川殿',
    'js/zushi.js': '艋舺祖師廟',
    'js/guiyang-gates.js': '貴陽街牌樓',
    'js/xining.js': '西寧國宅',
    'js/dadaocheng.js': '大稻埕碼頭',
    'js/yuquan.js': '玉泉公園',
    'js/infopark.js': '資訊公園',
    'js/zhmrt.js': '中和捷運',
    'js/wenhua-towers.js': '文化路二段大樓',
    'js/roofs.js': '老屋屋頂與水塔|40',
    'js/surroundings.js': '周邊房屋|545',
    'js/skyline.js': '台北市天際線|75',
    'js/terrain.js': '學校、捷運站、橋與遠山|85',
    'js/fireworks.js': '煙火',
    'js/danjiang.js': '淡江大橋與跨河煙火',
    'js/traffic.js': '車流與路燈|15',
    'js/streetside.js': '人行道與行道樹',
    'js/southwest.js': '萬華、中和街區|1210',
    'js/dijing8.js': '帝景 8 號|30',
    'js/greenery.js': '基地綠化與公園|15',
    'js/campus.js': '附近的學校|15',
    'js/cityfar.js': '三重、蘆洲、新莊街區|45',
    'js/parks.js': '公園綠地|35',
    'js/cityxy.js': '台北 101 周邊的準備',
    'js/futuretw.js': '台北興建中的高樓|25',
    'js/oldtowers.js': '三輝玳門與昇陽立都|15',
    'js/streetnames.js': '街道名稱|100',
    'js/fc-place.js': '台北城年代與地點',
    'js/autoplay.js': '年代自動播放',
    'js/timeline.js': '時間軸控制列',
    'js/clouds.js': '天空與白雲|20',
    'js/find-items.js': '搜尋清單',
    'data/dates.js': '建築開工、完工日期',
    'js/years-old.js': '老房子的年份',
    'js/years.js': '年份切換',
    'js/xnm-street.js': '桂林路、小南門周邊',
    'js/nanhai-road.js': '南海路與國語實小',
    'js/twtrees.js': '台北市行道樹',
    'js/river-streaks.js': '河面燈光',
    'js/river.js': '河面倒影',
    'js/refresh.js': '重新整理鈕',
    'js/history-find.js': '歷史地點搜尋',
    'js/drone.js': '空拍機',
    'js/drone-game.js': '空拍機飛行遊戲',
    'js/drone-map.js': '空拍機小地圖',
    'js/drone-wall.js': '空拍機擋牆',
    'data/dronezone.js': '空拍機訊號範圍',
    'js/drone-zone.js': '空拍機隱形結界',
    'js/court-lock.js': '司法大廈門禁',
    'js/automove.js': '鏡頭自動移動',
    'data/changelog.js': '更新紀錄內容',
    'js/changelog.js': '更新紀錄',
    '@js/years.js': '各建築的年份|850'
   },
   home: {
    'js/kitchenwin.js': '廚房窗',
    'js/interior-plans.js': '各戶室內格局',
    'js/interior-mep.js': '室內管線',
    'js/interior-core.js': '室內材質|180',
    'js/interior-furniture.js': '家具',
    'js/interior-fixtures.js': '廚房與衛浴',
    'js/interior-storage.js': '收納櫃',
    'js/interior-doors.js': '房門',
    'js/interior-lobby.js': '標準層梯廳',
    'js/interior-build.js': '室內空間|110',
    'js/daylight.js': '自然採光',
    'js/vent.js': '新風與排風',
    'js/amenity.js': '2F、3F 公設',
    'js/airflow-base.js': '氣流模擬設定',
    'js/airflow-field.js': '室內氣流',
    'js/airflow-cook.js': '烹調油煙',
    'js/airflow-smoke.js': '油煙粒子',
    'js/airflow-legend.js': '氣流圖例',
    'js/airflow.js': '氣流模擬',
    'js/labels.js': '地名標籤',
    'js/views.js': '視角清單',
    'js/panels.js': '裝潢面板',
    'js/lighting.js': '日夜燈光',
    'js/hq.js': '高畫質畫面',
    'js/install.js': '加到主畫面',
    'js/stage.js': '第一次繪製畫面|500',
    'js/walk.js': '室內走動',
    'js/airflow-ui.js': '氣流面板',
    'js/parking-plan.js': '停車場配置',
    'js/parking-vehicles.js': '停車場車輛',
    'js/parking-model.js': '地下停車場',
    'js/parking.js': '停車動畫',
    'js/dinghe-gate.js': '新碩鼎和的門',
    'js/dinghe-drive.js': '新碩鼎和進門後的鏡頭',
    'js/app.js': '主畫面|195',
    'js/sunset.js': '頂樓夕陽',
    'js/moon.js': '中秋賞月',
    'js/myhome.js': '找我家',
    'js/skycalc.js': '太陽與月亮位置',
    'js/phototime.js': '頂樓拍照時間',
    'js/find-sight.js': '視線遮擋計算',
    'js/find-view.js': '搜尋視角',
    'js/find.js': '建案搜尋',
    'js/light101.js': '101 點燈',
    'js/caption.js': '地點與時間小字',
    'js/share.js': '分享',
    'js/back.js': '返回鈕'
   },
   his: {
    'js/history-stub.js': '歷史頁設定|30',
    'js/history-app.js': '歷史頁|180'
   },
   time: {
    'js/mp4-muxer.js': '影片輸出格式|20',
    'js/director.js': '導演腳本',
    'js/timeline-out.js': '影片輸出',
    'js/timeline-fly.js': '空拍手把操作',
    'data/shots.js': '運鏡參數',
    'js/timeline-shot.js': '運鏡管理',
    'js/timeline-rec.js': '錄影工具',
    'data/canals.js': '舊水圳資料',
    'js/canals.js': '舊水圳',
    'data/cityyr.js': '歷年房屋完工年',
    'data/cityfc.js': '台北城內建物輪廓',
    'data/fcnorth.js': '北門一帶資料',
    'data/qingland.js': '清代河岸輪廓',
    'data/keelung.js': '基隆河新舊河道',
    'data/labtops.js': '地標標籤位置',
    'js/gy-core.js': '時間軸工具',
    'js/gy-stages.js': '重要建築興建階段',
    'js/gy-temple.js': '廟宇',
    'js/gy-light.js': '晨昏與夜間光線',
    'js/timeline-fw.js': '時間軸煙火',
    'js/fc-core.js': '台北城牆與城門',
    'js/fc-gatehouse.js': '城樓',
    'js/fc-court.js': '司法大廈',
    'js/fc-skin.js': '各年代外牆材質',
    'js/fc-west.js': '台北車站與中華商場',
    'js/fc-north.js': '北門周邊',
    'js/fc-ximen.js': '西門',
    'js/fc-zhongshan.js': '中山堂',
    'js/fc-1945.js': '1945 年的台北',
    'js/gy-land.js': '歷史地形',
    'data/oldroads.js': '1904 年的道路位置',
    'js/gy-roads.js': '歷年的路面',
    'js/gy-lungshan.js': '龍山寺',
    'js/gy-town.js': '貴陽街街屋',
    'js/gy-xie.js': '歷年的艋舺謝宅',
    'js/gy-oldhouses.js': '歷年的萬華老屋',
    'js/gy-river.js': '淡水河與帆船',
    'js/gy-today.js': '今天的貴陽街',
    'js/fc-town.js': '台北城街道與官署',
    'js/fc-life.js': '街上的行人與車',
    'js/fc-today.js': '今天的台北城',
    'js/fc-rec.js': '台北城夜燈',
    'js/gy-out.js': '城外街區',
    'js/timeline-evt.js': '歷史事件動畫',
    '@js/gy-land.js': '歷史地形與遠山|60',
    '@js/gy-town.js': '貴陽街街屋與廟宇|390',
    '@js/gy-xie.js': '歷年的艋舺謝宅|65',
    '@js/gy-oldhouses.js': '歷年的萬華老屋|130',
    '@js/gy-river.js': '淡水河與帆船|85',
    '@js/gy-today.js': '今天的貴陽街|70',
    '@js/fc-core.js': '台北城牆與城門|185',
    '@js/fc-town.js': '台北城街道與官署|290',
    '@js/fc-west.js': '台北車站與中華商場|95',
    '@js/fc-north.js': '北門周邊|130',
    '@js/fc-ximen.js': '西門|65',
    '@js/fc-zhongshan.js': '中山堂|70',
    '@js/fc-today.js': '今天的台北城|215',
    '@js/fc-rec.js': '台北城夜燈|30',
    '@js/fc-life.js': '街上的行人與車|70',
    '@js/gy-out.js': '城外街區|115',
    '@js/timeline.js': '地名標籤與光影|170'
   },
   more: {
    'data/years-old.js': '老房子的完工年',
    'data/cityxy.js': '台北 101 周邊街區',
    'data/twroads.js': '臺北市車道與分隔島資料',
    'js/twroads.js': '臺北市車道與分隔島',
    'data/twtrees.js': '台北市行道樹',
    'data/danjiang.js': '淡水河口兩岸'
   }
  };
  /* 名稱表結束 */
  const ALL = Object.assign({}, ...Object.values(LIST)), HIS = document.body.classList.contains('his-entry');
  const ms = k => +(ALL[k] || '').split('|')[1] || 6, nm = k => (ALL[k] || '').split('|')[0], sum = L => L.reduce((a, k) => a + ms(k), 0);
  const HTML = '<b class="lb-t"></b><div class="lb-b" role="progressbar" aria-label="載入進度" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="lb-r"><span class="lb-n"></span><span class="lb-p"></span></div><small class="lb-f"></small>';
  let now = null, hold = false;   /* 正在用的那一條；hold＝等著建模的步驟先佔住名稱，不被後面的小檔案蓋掉 */
  const log = [];   /* [檔案, 開始時間]：量每一步花多久用 */
  /* 一條進度條。total＝全部大約幾毫秒；from、to＝佔整條的哪一段（taipei/ 開頁和進時間軸接成同一條） */
  function bar(el, title, total, from = 0, to = 1, least = 200) {   /* least＝每一步至少走多久（毫秒） */
    if (!el.querySelector('.lb-b')) el.innerHTML = HTML;
    const q = c => el.querySelector(c), b = q('.lb-b'), f = q('i'), n = q('.lb-n'), pc = q('.lb-p'), fl = q('.lb-f'), t0 = performance.now(); let cur = 0, past = 0, bad = false;
    q('.lb-t').textContent = title;
    const at = v => from + (to - from) * Math.min(.99, v / total), pct = v => { const p = Math.floor(v * 100); pc.textContent = p + '%'; b.setAttribute('aria-valuenow', p) };
    /* 條子先往這一步的終點慢慢走：建模時程式忙，畫面仍由瀏覽器自己推進，看起來不會卡住 */
    const go = (v, t) => { f.style.transition = `transform ${Math.round(t)}ms ${least > 200 ? 'ease-out' : 'linear'}`; f.style.transform = `scaleX(${v})` };
    pct(from); f.style.transition = 'none'; f.style.transform = `scaleX(${from})`; f.getBoundingClientRect();
    return now = {
      at(k) {
        const w = ms(k), t = performance.now(), slow = past > 150 ? Math.max(.5, Math.min(12, (t - t0) / past)) : 2; log.push([k, t]); if (hold) { past += w; return } past += cur; cur = w;
        pct(at(past)); go(at(past + w * .95), Math.max(least, w * slow)); if (bad) return;
        const file = k.replace(/^@/, ''); n.textContent = (k[0] === '@' ? '正在建模：' : '正在載入：') + (nm(k) || file.split('/').pop()); fl.textContent = file
      },
      bad(k) { bad = true; n.textContent = `沒有載入到「${nm(k) || k}」，請檢查網路後重新整理`; fl.textContent = k },
      done() { log.push(['', performance.now()]); pct(to); go(to, 150); now = null }
    }
  }
  /* 開頁：網頁每讀到一個 <script> 就更新一次，不用改每個檔案 */
  const sPage = sum(Object.keys({ ...LIST.both, ...(HIS ? LIST.his : LIST.home) })), sTime = sum(Object.keys(LIST.time)), cut = HIS ? sPage / (sPage + sTime) : 1;
  const box = document.querySelector('#load .lb'), page = box && bar(box, box.querySelector('.lb-t').textContent, sPage, 0, cut);
  const key = s => { const u = new URL(s.src, location.href); return u.origin === location.origin ? (u.pathname.match(/(?:js|data)\/[^/]+$/) || [u.pathname])[0] : u.pathname.split('/').pop() };
  const mo = new MutationObserver(L => { for (const r of L) for (const s of r.addedNodes) if (s.tagName === 'SCRIPT' && s.src) page.at(key(s)) }), err = e => { if (e.target && e.target.tagName === 'SCRIPT') page.bad(key(e.target)) };
  const end = () => { mo.disconnect(); removeEventListener('error', err, true) };
  if (page) { mo.observe(document.body, { childList: true }); addEventListener('error', err, true); addEventListener('load', end) }
  /* 等畫面更新過再繼續（分頁在背景時不會更新，最多等 80 毫秒） */
  const paint = () => new Promise(ok => { requestAnimationFrame(() => setTimeout(ok, 0)); setTimeout(ok, 80) });
  return {
    log, paint, title: t => { if (box) box.querySelector('.lb-t').textContent = t },
    finish: () => { if (page) page.done() },
    /* 開頁最後的建模步驟 */
    step: async k => { if (!now) return; now.at(k); hold = true; await paint(); setTimeout(() => { hold = false }, 0) },
    /* 蓋在畫面中間的大進度條（進時間軸） */
    open: (el, title, keys) => bar(el, title, sum(keys), cut < 1 ? cut : 0, 1),
    /* 用到才載入的東西：上方的小進度條，載完自己消失 */
    pill(title, keys) {
      const d = document.createElement('div'); d.className = 'lb lb-pill'; document.body.appendChild(d); const b = bar(d, title, sum(keys), 0, 1, 1500), x = b.done;
      b.done = () => { x(); setTimeout(() => d.remove(), 250) }; return b
    }
  }
})();
