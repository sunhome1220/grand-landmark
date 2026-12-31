// 搜尋：可搜尋的建案與地標清單、名稱比對
const FINDX = {};   // 這幾個檔案共用的狀態與函式（會變的值一律經由 FINDX 讀寫）
(() => {
  const $ = id => document.getElementById(id), st = { cur: null, view: 'out', tgt: null }, D = JNDATA;
  const sq = (x, z, a) => [x - a, z - a, x + a, z - a, x + a, z + a, x - a, z + a], cen = f => JNF.cent(f);
  /* ---- 可搜尋的項目：{n 名稱, s 說明, k 種類, b [[輪廓, 高]…]} ---- */
  /* b＝[輪廓, 高, {n 樓層數, L1 一樓含挑高, fh 層高, f0 最低可選樓層, ok 樓高有查到}]；沒有第三項的（地標、學校、公園）不提供窗外視野 */
  const flr = (h, n, fh, ok) => { let L1 = h - fh * (n - 1); if (L1 < 3.5 || L1 > 9) { L1 = 5.5; fh = (h - L1) / (n - 1) } return { n, L1, fh, f0: 2, ok } };
  const items = [], add = (n, s, k, b, a) => { const [x, z] = cen(b[0][0]); items.push({ n, s, k, b, x, z, cx: b.reduce((m, q) => m + cen(q[0])[0], 0) / b.length, cz: b.reduce((m, q) => m + cen(q[0])[1], 0) / b.length, a: a || '', h: Math.max(...b.map(q => q[1])), d: Math.hypot(x - SITE.x, z - SITE.z) }) };
  { const r = [[-17, -13.3], [17, -13.3], [17, 13.3], [-17, 13.3]].flatMap(([x, z]) => { const v = LW(x, 0, z); return [v[0], v[2]] }); add('僑蓮雄鋒', '興建中', 'b', [[r, CORE_TOP, { n: 35, L1: PH - 3 * FH, fh: FH, f0: 5, ok: 1 }]], '我家 雄鋒') }
  D.P.forEach((p, i) => { const b = []; D.B.forEach((q, k) => { if (q[0] === i) b.push([q[3], q[1], flr(q[1], FLOORS[k][0], q[2], FLOORS[k][1])]) }); if (b.length) add(p[0], [p[0] === '久泰宸品' ? '即將完工' : p[1], p[2]].filter(Boolean).join(' '), 'b', b) });
  { const q = items.find(i => i.n === '麗翠珍寶'); if (q) q.va = 1.35 }   /* 從河岸側看，南邊緊鄰新濠一川 */
  add('三輝玳門', '已完工', 'b', [[OLDFP.sh, 108, flr(108, 32, 3.2, 0)]]); add('昇陽立都', '已完工', 'b', [[OLDFP.y35, 119, flr(119, 35, 3.25, 0)], [OLDFP.y27, 91, flr(91, 27, 3.2, 0)]]);
  FUTW.forEach(o => {
    const yr = (o.n.match(/(\d{4})）/) || ['', ''])[1];
    const st = o.st || (/規劃/.test(o.n) ? 'plan' : 'todo');
    const lbl = st === 'done' ? ('已完工' + (yr ? ' ' + yr : '')) : st === 'plan' ? '規劃中' : ('興建中' + (yr ? ' ' + yr : ''));
    add(o.n.replace(/\s+(?:約\s*)?\d+(?:\.\d+)?(?:／\d+)?\s*m.*$/, ''), lbl, 'l', o.b || [[sq(o.x, o.z, 22), o.h]], o.a || '');
    Object.assign(items[items.length - 1], { fk: o.k, site: o.site || null });
  });
  SWB.forEach(b => { add(b.n, b.s || '已完工', 'b', (b.B || [[b.f, b.h, b.fl]]).map(([f, h, fl, f0]) => [f, h, Object.assign(flr(h, fl, 3.2, 0), f0 && { f0 })]), b.a); Object.assign(items[items.length - 1], { va: b.va, bn: b.bn, sd: b.dt, note: b.note, alt: b.alt }); if (b.B) { const q = items[items.length - 1]; q.x = q.cx; q.z = q.cz } });
  /* 板橋、三重、萬華、中和 2021 年後完工的新成屋（data/newbuild.js） */
  items.forEach(i => { i.dt = i.sd || (/新碩鼎和|台北晶麒/.test(i.n) ? '萬華' : '板橋') });
  NEWB.B.forEach(([n, d, y, fl, h, est, f, a]) => { add(n, `已完工 ${y}・${NEWB.D[d]}`, 'b', f.map(q => [q, h + .05, flr(h, fl, 3.2, 0)]), a); Object.assign(items[items.length - 1], { dt: NEWB.D[d], note: est ? '位置依門牌，輪廓大小為推估' : '' }) });
  LMK.forEach(l => { if (/^新巨蛋/.test(l.name)) return; if (l.y0) { add(l.name.replace(/（.*$/, ''), '地標', 'p', [[sq(l.x, l.z, l.r), l.top - l.y0]], l.a); Object.assign(items[items.length - 1], { y0: l.y0, vd: l.vd, va: l.va, ch: l.ch, alt: l.alt }) } else if (l.r) add(l.name.replace(/（.*$/, ''), '地標', 'p', [[sq(l.x, l.z, l.r), l.top]], l.a + ' ' + l.name); else if (/總統府|紀念堂|國家/.test(l.name)) add(l.name.replace(/（.*$/, ''), '地標', 'p', [[sq(l.x, l.z, 58), l.top]], '兩廳院'); else if (!/摩天輪|大巨蛋/.test(l.name)) add(l.name.replace(/（.*$/, ''), '', 'l', [[sq(l.x, l.z, 20), l.top]], /三重站聯開/.test(l.name) ? '潤泰CITY PARK' : '') });
  if (typeof BEIMEN !== 'undefined') { const bm = items.find(i => i.n === '北門'); if (bm) bm.alt = BEIMEN.alt }
  add('台北 101', '', 'l', [[sq(T101[0], T101[1], 24), 455]], 'taipei101'); add('台北雙星 D1', '興建中', 'l', [[sq(TW_D1[0], TW_D1[1], 30), 360]], '台北雙子星'); add('台北雙星 C1', '興建中', 'l', [[sq(TW_C1[0], TW_C1[1], 28), 280]], '台北雙子星');
  CITYFAR.C.forEach(c => add(c.n, '學校', 'p', [[c.g[0], 16]]));
  JN.labels.forEach(l => { if (l[1] !== 'pk') return; const n = l[0].replace('🌳 ', ''), e = l[4] || {}, y0 = Math.round(l[2][1] - 10), r = e.area ? Math.min(260, Math.max(25, Math.sqrt(e.area) * .6)) : l[3] > 4000 ? 260 : 70; add(n, e.dt ? `${e.dt}區公園綠地・約 ${e.area < 1e4 ? Math.round(e.area / 100) * 100 + ' m²' : (e.area / 1e4).toFixed(1) + ' 公頃'}` : '公園', 'p', [[sq(l[2][0], l[2][2], r), 6]]); const i = items[items.length - 1]; if (e.dt) i.pd = e.dt; if (y0 > 2) Object.assign(i, { y0, vd: 260, ch: 190 }); if (items.some(q => q !== i && q.n === n)) i.cn = n + Math.round(l[2][0] / 40) + ',' + Math.round(l[2][2] / 40) });
  { const [x, z] = P(318, 718); add('捷運江子翠站', '板南線', 'p', [[sq(x, z, 20), 8]]) }
  /* ---- 每個標籤都能點擊抵達（Sean 2026/12/23：「任何標籤都能點擊後抵達」）：先對到已有的項目；對不到的（山、橋、路、河、YouBike、本案設施）各補一個只有外觀的項目 ----
     cn＝同名時的分享代號、own＝僑蓮雄鋒自己的設施（不切換成簡單介面）、np＝不另做分享預覽頁 */
  const LBI = new Map(), bare = t => t.replace(/^[^\u4e00-\u9fffA-Za-z0-9]+/, '').replace(/\s*[（(].*$/, '').trim();
  for (const l of L) {
    if (l.room) continue; const c = l.d.className, t = l.d.textContent.trim(), yb = /\byb\b/.test(c), b = yb ? t.replace(/^\S+\s/, '').replace(/（[^）]*）$/, '') : bare(t), pt = yb || /\broad\b/.test(c), { x, y, z } = l.p; if (/\bmain\b/.test(c)) { LBI.set(l, items[0]); continue }
    let m = null, md = 1e9; for (const i of items) { const d = Math.hypot(x - i.x, z - i.z), p = i.k === 'p'; if (pt ? d < 90 && i.n === b : d < (p ? 420 : 90) && (t.startsWith(i.n) || b.startsWith(i.n) || p && i.n.includes(b)) && (!m || i.n.length > m.n.length || i.n.length === m.n.length && d < md)) { m = i; md = d } }
    if (!m && /\bjnb?\b/.test(c)) for (const i of items) { const d = Math.hypot(x - i.x, z - i.z); if (i.k === 'b' && d < 30 && d < md) { m = i; md = d } }
    if (m) { LBI.set(l, m); continue }
    const ex = (t.match(yb ? /（([^）]*)）$/ : /[（(]([^（）()]*)[)）]/) || ['', ''])[1], dS = Math.hypot(x - SITE.x, z - SITE.z), toS = Math.atan2(SITE.x - x, z - SITE.z), far = /\bfar\b/.test(c), pk = far && /山|嶺/.test(b), own = dS < 75 && !far && !pt, tall = far && (y > 80 || /巨蛋/.test(b)) && !pk;
    const s = [pk ? '山' : yb ? 'YouBike 2.0' : /water/.test(c) ? '河流' : /橋/.test(b) ? '橋' : /road/.test(c) ? '道路' : own ? '僑蓮雄鋒' : '', ex].filter(Boolean).join('・');
    add(b, s, 'p', [[sq(x, z, /water/.test(c) ? 190 : /預定地/.test(b) ? 90 : yb ? 12 : 40), Math.max(6, y)]]); const i = items[items.length - 1]; i.nm = 1; if (yb) i.yb = 1;   /* nm：不畫地面光暈 */
    if (items.some(q => q !== i && q.n === b)) i.cn = b + Math.round(x / 40) + ',' + Math.round(z / 40); if (own || yb) i.np = 1;
    if (pk) Object.assign(i, { y0: y * .55, h: y * .5, vd: Math.max(2200, y * 3.2), va: toS }); else if (tall) Object.assign(i, { y0: .01, h: y - 4, ch: /巨蛋/.test(b) ? 280 : 0, vd: /巨蛋/.test(b) ? 420 : Math.max(260, y * 3.2), va: toS }); else if (own) Object.assign(i, { own: 1, go: /^2F/.test(b) ? 'a2f' : /^3F/.test(b) ? 'a3f' : /^中庭/.test(b) ? 'garden' : '', y0: y - (y < 40 ? 8 : 6), h: y < 40 ? 30 : 12, vd: y < 40 ? 46 : 62, va: dS < 12 ? .6 : Math.atan2(x - SITE.x, SITE.z - z) });
    LBI.set(l, i)
  }
  /* 路名、河名（js/streetnames.js）：搜尋得到、點得到，不另做分享預覽頁。雄鋒 1 公里以外的巷弄不列入搜尋，點到時才建 */
  const flatItem = (r, x, z) => { const h = r.c > 2 ? Math.min(190, Math.max(30, r.w)) : 20; add(r.n, r.c > 2 ? '河溪' : /橋$/.test(r.n) ? '橋' : '道路', 'p', [[sq(x, z, h * 2), 6]]); return Object.assign(items[items.length - 1], { nm: 1, np: 1 }) };
  { const best = new Map(), had = new Set(items.map(i => i.n)); for (const r of STN.R) if (!(r.g && !r.c) && !had.has(r.n) && (!best.has(r.n) || best.get(r.n).L < r.L)) best.set(r.n, r); for (const r of best.values()) { const [x, z] = STN.at(r, r.L / 2); flatItem(r, x, z) } }
  const mine0 = i => i === items[0] || !!i && !!i.own;
  /* ---- 搜尋：忽略大小寫、空白、括號，常見異體字視為相同 ---- */
  const VAR = { 壕: '濠', 滙: '匯', 臺: '台', 豊: '豐', 寀: '彩', 寶: '宝', 珍: '珍', 垣: '峘', 恒: '恆', 瀚: '翰', 蘊: '藴', 樺: '華', 号: '號', 儷: '麗', 緹: '堤' };
  const nz = t => [...t.normalize('NFKC').toLowerCase().replace(/[\s()（）・·,，.。\-_]/g, '')].map(c => VAR[c] || c).join('').replace(/九泰/g, '久泰');
  /* 也能用這些字找到 */
  const ALIAS = { 淡江大橋: '淡水漁人碼頭跨河煙火' };
  items.forEach(i => { i.q = nz(i.n + (ALIAS[i.n] || '') + i.a + (i.k === 'b' ? i.dt : '')) });
  const sub = (q, t) => { let k = 0; for (const c of t) if (c === q[k]) k++; return k === q.length };
  FINDX.area = '';   /* 沒打字時的清單可選區 */
  const search = (t, A = items) => { const q = nz(t); if (!q) return A.filter(i => i.k === 'b' && (!FINDX.area || i.dt === FINDX.area)).sort((a, b) => a.d - b.d); const r = []; for (const i of A) { const p = i.q.indexOf(q), s = p === 0 ? 0 : p > 0 ? 1 : q.length > 1 && sub(q, i.q) ? 2 : -1; if (s >= 0) r.push([s, i]) } return r.sort((a, b) => a[0] - b[0] || a[1].d - b[1].d).map(v => v[1]) };
  /* 找不到時：列出只差一兩個字的案名（Sean 2026/12/23：「麗緹珍寶」找不到）。算查詢字和名稱中任一段的最少差異字數 */
  const near = (t, A = items) => { const q = [...nz(t)], n = q.length, mx = n < 2 ? 0 : n < 4 ? 1 : 2; if (!mx) return []; const r = []; for (const i of A) { const w = [...i.q]; let p = Array(w.length + 1).fill(0); for (let a = 1; a <= n; a++) { const c = [a]; for (let b = 1; b <= w.length; b++) c[b] = Math.min(p[b] + 1, c[b - 1] + 1, p[b - 1] + (q[a - 1] === w[b - 1] ? 0 : 1)); p = c } const d = Math.min(...p); if (d <= mx) r.push([d, i]) } return r.sort((a, b) => a[0] - b[0] || a[1].d - b[1].d).slice(0, 8).map(v => v[1]) };
  const dir8 = i => ['北', '東北', '東', '東南', '南', '西南', '西', '西北'][Math.round(((Math.atan2(i.x - SITE.x, -(i.z - SITE.z)) * 180 / Math.PI + 360) % 360) / 45) % 8];
  const dist = i => i.d < 25 ? '' : `雄鋒${dir8(i)}方 ` + (i.d < 1000 ? Math.round(i.d / 10) * 10 + ' m' : (i.d / 1000).toFixed(1) + ' km');
  Object.assign(FINDX, { ALIAS, flatItem, $, st, D, cen, items, LBI, mine0, nz, search, near, dist });
})();
