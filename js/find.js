/* ---------- 搜尋建案／地標，並切換「外觀／窗外視野／頂樓河景／頂樓市景」（Sean 2026/12/23） ----------
   頂樓站位：站在屋頂範圍內、離邊緣 1.3 m，眼睛高出屋頂 1.65 m（Sean 2026/12/23：不要跑到空中），同一側挑冠頂裝飾擋最少的位置。朝向由程式沿各方位量「看得到的河面」或「目標有沒有被前面的樓擋住」挑出來；
   遮擋用周邊建物的實際輪廓＋推估樓高，屬於模擬，不是實測 */
const FIND = (() => {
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
  FUTW.forEach(o => add(o.n.replace(/ (約 )?\d.*$/, ''), (/規劃/.test(o.n) ? '規劃中' : '興建中 ' + (o.n.match(/(\d{4})）/) || ['', ''])[1]), 'l', [[sq(o.x, o.z, 22), o.h]]));
  SWB.forEach(b => { add(b.n, '已完工', 'b', (b.B || [[b.f, b.h, b.fl]]).map(([f, h, fl]) => [f, h, flr(h, fl, 3.2, 0)]), b.a); Object.assign(items[items.length - 1], { va: b.va, bn: b.bn }); if (b.B) { const q = items[items.length - 1]; q.x = q.cx; q.z = q.cz } });
  /* 板橋、三重、萬華、中和 2021 年後完工的新成屋（data/newbuild.js） */
  items.forEach(i => { i.dt = /新碩鼎和|台北晶麒/.test(i.n) ? '萬華' : '板橋' });
  NEWB.B.forEach(([n, d, y, fl, h, est, f, a]) => { add(n, `已完工 ${y}・${NEWB.D[d]}`, 'b', f.map(q => [q, h + .05, flr(h, fl, 3.2, 0)]), a); Object.assign(items[items.length - 1], { dt: NEWB.D[d], note: est ? '位置依門牌，輪廓大小為推估' : '' }) });
  LMK.forEach(l => { if (/^新巨蛋/.test(l.name)) return; if (l.y0) { add(l.name.replace(/（.*$/, ''), '地標', 'p', [[sq(l.x, l.z, l.r), l.top - l.y0]], l.a); Object.assign(items[items.length - 1], { y0: l.y0, vd: l.vd, va: l.va }) } else if (/總統府|紀念堂|國家/.test(l.name)) add(l.name.replace(/（.*$/, ''), '地標', 'p', [[sq(l.x, l.z, 58), l.top]], '兩廳院'); else if (!/摩天輪|大巨蛋/.test(l.name)) add(l.name.replace(/（.*$/, ''), '', 'l', [[sq(l.x, l.z, 20), l.top]], /三重站聯開/.test(l.name) ? '潤泰CITY PARK' : '') });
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
  const mine0 = i => i === items[0] || !!i && !!i.own;
  /* ---- 搜尋：忽略大小寫、空白、括號，常見異體字視為相同 ---- */
  const VAR = { 壕: '濠', 滙: '匯', 臺: '台', 豊: '豐', 寀: '彩', 寶: '宝', 珍: '珍', 垣: '峘', 恒: '恆', 瀚: '翰', 蘊: '藴', 樺: '華', 号: '號', 儷: '麗', 緹: '堤' };
  const nz = t => [...t.normalize('NFKC').toLowerCase().replace(/[\s()（）・·,，.。\-_]/g, '')].map(c => VAR[c] || c).join('').replace(/九泰/g, '久泰');
  items.forEach(i => { i.q = nz(i.n + i.a + (i.k === 'b' ? i.dt : '')) });
  const sub = (q, t) => { let k = 0; for (const c of t) if (c === q[k]) k++; return k === q.length };
  let area = '';   /* 沒打字時的清單可選區 */
  const search = t => { const q = nz(t); if (!q) return items.filter(i => i.k === 'b' && (!area || i.dt === area)).sort((a, b) => a.d - b.d); const r = []; for (const i of items) { const p = i.q.indexOf(q), s = p === 0 ? 0 : p > 0 ? 1 : q.length > 1 && sub(q, i.q) ? 2 : -1; if (s >= 0) r.push([s, i]) } return r.sort((a, b) => a[0] - b[0] || a[1].d - b[1].d).map(v => v[1]) };
  /* 找不到時：列出只差一兩個字的案名（Sean 2026/12/23：「麗緹珍寶」找不到）。算查詢字和名稱中任一段的最少差異字數 */
  const near = t => { const q = [...nz(t)], n = q.length, mx = n < 2 ? 0 : n < 4 ? 1 : 2; if (!mx) return []; const r = []; for (const i of items) { const w = [...i.q]; let p = Array(w.length + 1).fill(0); for (let a = 1; a <= n; a++) { const c = [a]; for (let b = 1; b <= w.length; b++) c[b] = Math.min(p[b] + 1, c[b - 1] + 1, p[b - 1] + (q[a - 1] === w[b - 1] ? 0 : 1)); p = c } const d = Math.min(...p); if (d <= mx) r.push([d, i]) } return r.sort((a, b) => a[0] - b[0] || a[1].d - b[1].d).slice(0, 8).map(v => v[1]) };
  const dir8 = i => ['北', '東北', '東', '東南', '南', '西南', '西', '西北'][Math.round(((Math.atan2(i.x - SITE.x, -(i.z - SITE.z)) * 180 / Math.PI + 360) % 360) / 45) % 8];
  const dist = i => i.d < 25 ? '' : `雄鋒${dir8(i)}方 ` + (i.d < 1000 ? Math.round(i.d / 10) * 10 + ' m' : (i.d / 1000).toFixed(1) + ' km');
  /* ---- 高度格網：15 m 一格，記最高的樓 ---- */
  const CS = 15, key = (x, z) => (Math.floor(x / CS) + 4096) * 8192 + Math.floor(z / CS) + 4096; let grid = null, own = null, box = [], pol = [], gk = '', self = null;
  const put = (x, z, h, f) => { const k = key(x, z); if (h > (grid.get(k) || 0)) { grid.set(k, h); if (f) own.set(k, f); else own.delete(k) } };
  const gh = (x, z) => { const k = key(x, z); return self && own.get(k) === self ? 0 : grid.get(k) };   /* self＝自己這棟，從窗戶往外看時不算遮擋 */
  /* ---- 標籤遮擋（Sean 2026/12/23：「後方標籤別穿透前方的建築」）：每棟的實際輪廓放進 60 m 格子，從鏡頭到標籤拉一條線，中間有樓就算擋住 ---- */
  const CL = 60; let cel = null, xyIn = false, stamp = 0; const reg = (e, a, b, c, d) => { for (let i = Math.floor(a / CL); i <= Math.floor(c / CL); i++) for (let j = Math.floor(b / CL); j <= Math.floor(d / CL); j++) { const k = i * 4096 + j, q = cel.get(k); if (q) q.push(e); else cel.set(k, [e]) } };
  const regR = (x, z, w, d, a, h) => { const R = Math.hypot(w, d) / 2; reg({ x, z, w: w / 2, d: d / 2, c: Math.cos(a), s: Math.sin(a), h, n: 0 }, x - R, z - R, x + R, z + R) };
  /* 水平線段 (ox,oz)→(px,pz) 進出這棟的位置（0–1），沒碰到回傳 null */
  const cross = (e, ox, oz, px, pz) => {
    let t0 = 0, t1 = 1; if (!e.f) { const X = ox - e.x, Z = oz - e.z, D = px - ox, E = pz - oz; for (const [o, d, r] of [[X * e.c + Z * e.s, D * e.c + E * e.s, e.w], [-X * e.s + Z * e.c, -D * e.s + E * e.c, e.d]]) { if (Math.abs(d) < 1e-9) { if (Math.abs(o) > r) return null; continue } let a = (-r - o) / d, b = (r - o) / d; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 >= t1) return null } return [t0, t1] }
    const f = e.f, dx = px - ox, dz = pz - oz; let a = 9, b = -9; for (let i = 0; i < f.length; i += 2) { const j = (i + 2) % f.length, ex = f[j] - f[i], ez = f[j + 1] - f[i + 1], q = dx * ez - dz * ex; if (Math.abs(q) < 1e-9) continue; const wx = f[i] - ox, wz = f[i + 1] - oz, t = (wx * ez - wz * ex) / q, u = (wx * dz - wz * dx) / q; if (u < 0 || u > 1 || t < 0 || t > 1) continue; a = Math.min(a, t); b = Math.max(b, t) } return b < a ? null : a === b ? inP(f, ox, oz) ? [0, a] : [a, 1] : [a, b]
  };
  /* end：終點前多少公尺內的樓不算（標籤自己那棟） */
  function hidden(ox, oy, oz, px, py, pz, end, own) {
    const has = (e, x, z) => { if (e.f) return inP(e.f, x, z); const X = x - e.x, Z = z - e.z; return Math.abs(X * e.c + Z * e.s) <= e.w && Math.abs(-X * e.s + Z * e.c) <= e.d };
    build(); if (!xyIn && typeof CITYXY !== 'undefined') { xyIn = true; const b = atob(CITYXY.B), v = new DataView(Uint8Array.from(b, c => c.charCodeAt(0)).buffer); for (let i = 0; i < b.length; i += 8) regR(v.getInt16(i, true), v.getInt16(i + 2, true), v.getUint8(i + 4), v.getUint8(i + 5), v.getUint8(i + 6) * Math.PI / 180, v.getUint8(i + 7)) }
    const dx = px - ox, dz = pz - oz, dy = py - oy, L = Math.hypot(dx, dz); if (L < 1) return false; stamp++; let T1 = Math.min(1 - end / L, 14000 / L), T0 = 0; if (dy > 0) T1 = Math.min(T1, (300 - oy) / dy); else if (dy < 0) T0 = Math.max(0, (300 - oy) / dy); if (T1 <= T0) return false;
    let x = ox + dx * T0, z = oz + dz * T0, i = Math.floor(x / CL), j = Math.floor(z / CL); const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ax = Math.abs(CL / (dx || 1e-9)), az = Math.abs(CL / (dz || 1e-9)); let tx = T0 + ((dx > 0 ? (i + 1) * CL - x : x - i * CL)) / Math.abs(dx || 1e-9), tz = T0 + ((dz > 0 ? (j + 1) * CL - z : z - j * CL)) / Math.abs(dz || 1e-9), t = T0;
    while (t < T1) { const q = cel.get(i * 4096 + j); if (q) for (const e of q) { if (e.n === stamp) continue; e.n = stamp; const c = cross(e, ox, oz, px, pz); if (!c || c[0] > T1 || c[0] <= 0 && oy < e.h + 4) continue;   /* 人就在這棟裡面或屋頂上時不算 */ if (Math.min(oy + dy * c[0], oy + dy * Math.min(c[1], T1)) < e.h - .5 && !(own && has(e, own.x, own.z))) return true } if (tx < tz) { t = tx; tx += ax; i += sx } else { t = tz; tz += az; j += sz } } return false
  }
  const inP = (f, x, z) => { let r = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if (f[i + 1] > z !== f[j + 1] > z && x < (f[j] - f[i]) * (z - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) r = !r; return r };
  const poly = (f, h) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const q = []; for (let i = 0; i < f.length; i += 2) { a = Math.min(a, f[i]); c = Math.max(c, f[i]); b = Math.min(b, f[i + 1]); d = Math.max(d, f[i + 1]); q.push([f[i], f[i + 1]]); put(f[i], f[i + 1], h, f) } pol.push([(a + c) / 2, (b + d) / 2, Math.hypot(c - a, d - b) / 2, f, h]); reg({ f, h, n: 0 }, a, b, c, d); for (let x = a + 3; x < c; x += 7) for (let z = b + 3; z < d; z += 7) if (inPoly(x, z, q)) put(x, z, h, f) };
  const rect = (x, z, w, d, a, h) => { if (Math.abs(x) < 2800 && Math.abs(z) < 2800) box.push([x, z, w, d, a, h]); regR(x, z, w, d, a, h); const c = Math.cos(a), s = Math.sin(a), n = Math.ceil(w / 12), m = Math.ceil(d / 12); for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = (i / n - .5) * w, v = (j / m - .5) * d; put(x + u * c - v * s, z + u * s + v * c, h) } };
  function build() {
    const k = [JN.todo.visible, JN.d8.solid.visible].join(); if (grid && gk === k) return; gk = k; grid = new Map(); own = new Map(); box = []; pol = []; cel = new Map(); xyIn = false;
    CITYDATA.N.forEach(q => poly(q.slice(2), q[0])); CITYDATA.F.forEach(q => rect(q[0], q[1], q[2], q[3], q[4] * Math.PI / 180, q[5]));
    const b = atob(CITYFAR.B), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const v = new DataView(u.buffer); for (let i = 0; i < u.length; i += 8) rect(v.getInt16(i, true), v.getInt16(i + 2, true), u[i + 4], u[i + 5], u[i + 6] * Math.PI / 180, u[i + 7]);
    const todo = s => s !== '已完工'; D.B.forEach(q => { const p = D.P[q[0]]; if (p[1] === '規劃中' ? JN.plan.visible : JN.todo.visible || !todo(p[1])) poly(q[3], q[1] + (/^帝景8號/.test(p[0]) ? 9 : 4)) });   /* 資料樓高不含屋突：帝景8 計畫書寫屋突 9 m，其他抓 4 m */
    items.forEach(i => { if (i.k !== 'p' && !D.P.some(p => p[0] === i.n)) i.b.forEach(q => poly(q[0], q[1])) })
  }
  /* ---- 屋頂邊緣站位與視線 ---- */
  function eye(f, h, a) { const [cx, cz] = cen(f), dx = Math.sin(a), dz = -Math.cos(a); let t = 0; for (let i = 0; i < f.length; i += 2) { const j = (i + 2) % f.length, ex = f[j] - f[i], ez = f[j + 1] - f[i + 1], det = ex * dz - ez * dx; if (Math.abs(det) < 1e-6) continue; const wx = f[i] - cx, wz = f[i + 1] - cz, r = (ex * wz - ez * wx) / det, s = (dx * wz - dz * wx) / det; if (s >= -.001 && s <= 1.001 && r > t) t = r } t = Math.max(t * .6, t - 1.3); return [cx + dx * t, h + 1.65, cz + dz * t] }
  /* 自己這棟的三角形：從場景已合併的網格裡挑出來。near＝屋頂附近（算站位用）、all＝整棟（窗外視野時暫時收起） */
  const own3 = new Map();
  function mine(f, h) {
    const id = f[0] + ',' + f[1] + ',' + h; let o = own3.get(id); if (o && o.gk === gk) return o; o = { gk, near: [], all: [] };
    const [cx, cz] = cen(f), q = [], v = new T.Vector3(), w = [0, 1, 2].map(() => new T.Vector3()); let R2 = 0; for (let i = 0; i < f.length; i += 2) { const x = f[i] - cx, z = f[i + 1] - cz, L = Math.hypot(x, z), k = (L + 2.5) / L; q.push([cx + x * k, cz + z * k]); R2 = Math.max(R2, L + 3) }
    S.traverseVisible(m => {
      if (!m.isMesh || m.isInstancedMesh || m.material === glow || m.material === beam || m === rail || m === room || !m.geometry.attributes.position) return; const g = m.geometry, P0 = g.attributes.position, ix = g.index; if (!g.boundingSphere) g.computeBoundingSphere();
      v.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld); if (Math.hypot(v.x - cx, v.z - cz) > g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis() + R2) return;
      const id3 = m.matrixWorld.equals(I4), n = ix ? ix.count : P0.count, A = P0.array, hitT = []; if (P0.isInterleavedBufferAttribute) return;
      for (let t = 0; t + 2 < n; t += 3) { const a = ix ? ix.getX(t) : t; let x = A[a * 3], z = A[a * 3 + 2]; if (!id3) { v.fromArray(A, a * 3).applyMatrix4(m.matrixWorld); x = v.x; z = v.z } if (Math.abs(x - cx) > R2 || Math.abs(z - cz) > R2) continue;
        let ok = true, top = -1e9; for (let k = 0; k < 3 && ok; k++) { w[k].fromArray(A, (ix ? ix.getX(t + k) : t + k) * 3); if (!id3) w[k].applyMatrix4(m.matrixWorld); top = Math.max(top, w[k].y); if (!inPoly(w[k].x, w[k].z, q)) ok = false } if (!ok || top < 1.2) continue;
        hitT.push(t); if (top > h - 60) o.near.push(w.map(p => p.clone())) }
      if (hitT.length) o.all.push([m, hitT])
    }); own3.set(id, o); return o
  }
  const I4 = new T.Matrix4(), ray = new T.Ray(), tmp = new T.Vector3();
  const cast = (o, x, y, z, dx, dy, dz) => { ray.origin.set(x, y, z); ray.direction.set(dx, dy, dz).normalize(); let d = 1e9; for (const t of o.near) if (ray.intersectTriangle(t[0], t[1], t[2], false, tmp)) d = Math.min(d, tmp.distanceTo(ray.origin)); return d };
  const deck = (o, x, z, h) => { const d = cast(o, x, h + .6, z, 0, -1, 0); return d < 14 ? h + .6 - d : h };   /* 腳下的屋頂面 */
  /* 實際站位：朝方位 a 的那幾側，沿屋頂邊緣內 1.3 m 找冠頂裝飾擋最少的地方 */
  function spot(i, f, h, a) {
    if (i === items[0]) return RFSPOT(i.x + Math.sin(a) * 4000, i.z - Math.cos(a) * 4000);
    const o = mine(f, h), dx = Math.sin(a), dz = -Math.cos(a), e0 = eye(f, h, a);
    if (i.k !== 'b') {   /* 地標輪廓只是概略方框：從中心往外找最外側的屋頂平面 */
      const [cx, cz] = cen(f); let r0 = 0, y0 = h, pv = -1e9; for (let r = 1; r < 70; r++) { const d = cast(o, cx + dx * r, h + 6, cz + dz * r, 0, -1, 0), y = h + 6 - d; if (d > 1e8 || y < h * .72) { if (r > 24 || r0) break; continue } if (Math.abs(y - pv) < .4 || !r0) { r0 = r; y0 = y } pv = y }
      let k = Math.max(r0 * .6, r0 - 1.3); const d = cast(o, cx + dx * k, y0 + 1.65, cz + dz * k, dx, 0, dz); if (d < 9) k += d + .5;   /* 四周是玻璃帷幕的樓：站在玻璃邊往外看 */
      return [cx + dx * k, y0 + 1.65, cz + dz * k]
    }
    const q = []; for (let k = 0; k < f.length; k += 2) q.push([f[k], f[k + 1]]); const C = [[e0[0], e0[2]]];
    for (const e of JNF.edges(f)) if (e.nx * dx + e.nz * dz > .45) { const n = Math.max(1, Math.min(7, Math.floor((e.L - 2.6) / 3))); for (let k = 0; k <= n; k++) { const t = 1.3 + (e.L - 2.6) * k / n; C.push([e.x0 + e.ux * t - e.nx * 1.3, e.z0 + e.uz * t - e.nz * 1.3]) } }
    let b = null; for (const [x, z] of C) { if (!inPoly(x, z, q)) continue; const y = deck(o, x, z, h) + 1.65; if (y < h - 3) continue; let s = Math.hypot(x - e0[0], z - e0[2]) * .015; for (let k = -3; k <= 3; k++) { const g = a + k * .13, d = cast(o, x, y, z, Math.sin(g), -.02, -Math.cos(g)); if (d < 70) s += k ? 1 : 2 } if (!b || s < b.s) b = { s, p: [x, y, z] } }
    return b ? b.p : e0
  }
  /* 在屋頂上走動（Sean 2026/12/23）：從現在的位置直線走向 p，遇到護欄、女兒牆、屋突或高低差就停在前面 */
  const roof = () => !!st.cur && /^(riv|city|mn|sr)$/.test(st.view) && !!st.rf;
  function stroll(p) {
    const [f, h, py] = st.rf, o = mine(f, h), y = cam.position.y, fy = y - 1.65, E = JNF.edges(f), q = [], c = cam.position.clone(); for (let k = 0; k < f.length; k += 2) q.push([f[k], f[k + 1]]);
    const near = (x, z) => { let b = null; for (const e of E) { const t = Math.min(e.L, Math.max(0, (x - e.x0) * e.ux + (z - e.z0) * e.uz)), d = Math.hypot(x - e.x0 - e.ux * t, z - e.z0 - e.uz * t); if (!b || d < b.d) b = { d, e } } return b }, r0 = Math.min(1.2, near(c.x, c.z).d - .02);
    const floor = (x, z) => { const g = fy + .6 - cast(o, x, fy + .6, z, 0, -1, 0); return py ? g < fy + .3 && (g > fy - .5 || g < -1e8) : Math.abs(g - fy) < .3 };
    for (let pass = 0; pass < 3; pass++) {
      let dx = p.x - c.x, dz = p.z - c.z, e = null; if (pass) { e = near(c.x, c.z).e; if (!py) break; const t = dx * e.ux + dz * e.uz; dx = e.ux * t; dz = e.uz * t } const D = Math.hypot(dx, dz); if (D < .2) break; const ux = dx / D, uz = dz / D;   /* 第二段起沿著最近的護欄滑過去 */
      let m = D, s = 0, edge = false; for (const k of [.55, 1.1, 1.6]) m = Math.min(m, cast(o, c.x, fy + k, c.z, ux, 0, uz) - .6);
      for (let k = .35; s < m; k += .35) { const t = Math.min(k, m), x = c.x + ux * t, z = c.z + uz * t; if (py && (!inPoly(x, z, q) || near(x, z).d < r0 - pass * .01)) { edge = true; break } if (!floor(x, z) || !py && !floor(x + ux, z + uz)) break; s = t }
      c.x += ux * s; c.z += uz * s; if (!edge) break
    }
    return c
  }
  /* 站在屋頂時腳邊的欄杆（高 1.15 m） */
  let rail = null, room = null, gone = null; const vcM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 }), rmM = new T.MeshBasicMaterial({ vertexColors: true });
  const drop = m => { if (m) { S.remove(m); m.geometry.dispose() } return null };
  function railOn(f, y) { const o = { pos: [], nor: [], col: [] }, c = JNF.col('#6d655a'), g = JNF.col('#c9c4ba'); JNF.edges(f).forEach(e => { const x = e.mx - e.nx * .5, z = e.mz - e.nz * .5; JNF.obox(o, x, y + .16, z, e.ux, e.uz, e.L - .9, .32, .22, g); for (const q of [1.15, .74]) JNF.obox(o, x, y + q, z, e.ux, e.uz, e.L - .9, .06, .06, c); const n = Math.max(1, Math.round((e.L - 1) / 1.5)); for (let k = 0; k <= n; k++) { const t = .5 + (e.L - 1) * k / n; JNF.obox(o, e.x0 + e.ux * t - e.nx * .5, y + .6, e.z0 + e.uz * t - e.nz * .5, e.ux, e.uz, .05, 1.1, .05, c) } }); rail = new T.Mesh(JN.mk(o.pos, o.nor, null, o.col), vcM); S.add(rail) }
  /* 窗外視野：人站在室內、離窗 1.8 m。整棟外牆先收起，換成一間簡單的房間（窗寬 3.4 m、窗台 0.8 m，示意） */
  function roomOn(x, y, z, a) { room = drop(room); const o = { pos: [], nor: [], col: [] }, nx = Math.sin(a), nz = -Math.cos(a), ux = -nz, uz = nx, c = JNF.col, W1 = c('#d9d5cc'), W2 = c('#c6c1b6'), F1 = c('#a98d6c'), K = c('#3a3d41'), bx = (u, v, w, L, H, Dp, col) => JNF.obox(o, x + ux * u + nx * w, y + v, z + uz * u + nz * w, ux, uz, L, H, Dp, col);
    bx(0, -.1, -1.9, 4.8, .2, 4, F1); bx(0, 2.8, -1.9, 4.8, .2, 4, c('#e4e1da')); for (const s of [-1, 1]) { bx(s * 2.3, 1.35, -1.9, .2, 2.7, 4, W2); bx(s * 1.95, 1.35, 0, .5, 2.7, .2, W1); bx(s * 1.68, 1.62, 0, .06, 1.7, .1, K) } bx(0, 1.35, -3.9, 4.8, 2.7, .2, W2);
    bx(0, .4, 0, 4.4, .8, .2, W1); bx(0, 2.58, 0, 4.4, .25, .2, W1); bx(0, .81, -.06, 3.5, .05, .34, c('#efece5')); bx(0, .87, 0, 3.4, .07, .1, K); bx(0, 2.43, 0, 3.4, .07, .1, K); bx(-.55, 1.65, 0, .06, 1.55, .08, K);
    room = new T.Mesh(JN.mk(o.pos, o.nor, null, o.col), rmM); rmM.color.setScalar(typeof night !== 'undefined' && night ? .3 : 1); S.add(room) }
  function hideOwn(f, h) { if (gone && gone.f === f && gone.gk === gk) return; showOwn(); const o = mine(f, h); gone = { f, gk, b: [] };
    for (const [m, ts] of o.all) { const g = m.geometry, a = g.index || g.attributes.position, A = a.array, n = g.index ? 1 : 3, old = new A.constructor(ts.length * 3 * n); ts.forEach((t, k) => { for (let j = 0; j < 3 * n; j++) old[k * 3 * n + j] = A[t * n + j]; for (let j = n; j < 3 * n; j++) A[t * n + j] = A[t * n + j % n] }); a.needsUpdate = true; gone.b.push([a, ts, old, n]) } }
  function showOwn() { if (!gone) return; for (const [a, ts, old, n] of gone.b) { ts.forEach((t, k) => { for (let j = 0; j < 3 * n; j++) a.array[t * n + j] = old[k * 3 * n + j] }); a.needsUpdate = true } gone = null }
  const indoor = () => { rail = drop(rail); room = drop(room); showOwn() };
  const WB = CITYFAR.W.map(p => { const r = p[0], q = []; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < r.length; i += 2) { q.push([r[i], r[i + 1]]); a = Math.min(a, r[i]); c = Math.max(c, r[i]); b = Math.min(b, r[i + 1]); d = Math.max(d, r[i + 1]) } return [a, b, c, d, q] });
  const wet = (x, z) => WB.some(w => x > w[0] && x < w[2] && z > w[1] && z < w[3] && inPoly(x, z, w[4]));
  /* 沿方位 a 往外走：回傳看得到的河面量（近處河面佔視角大，權重高） */
  function river(e, a) { const dx = Math.sin(a), dz = -Math.cos(a); let mx = -9, s = 0; for (let r = 12; r < 4200; r += r < 900 ? 12 : 40) { const x = e[0] + dx * r, z = e[2] + dz * r, g = -e[1] / r; if (g > mx && wet(x, z)) s += (r < 900 ? 12 : 40) / (r + 150); const h = gh(x, z); if (h) mx = Math.max(mx, (h - e[1]) / r) } return s }
  /* 目標頂端以下露出多少（0–1） */
  function seen(e, x, z, h, hw) { const L = Math.hypot(x - e[0], z - e[2]); let ok = 0; for (const o of [-.6, 0, .6]) { const a = Math.atan2(x - e[0], -(z - e[2])) + Math.atan2(o * hw, L), dx = Math.sin(a), dz = -Math.cos(a); let mx = -9; for (let r = 12; r < L - hw - 25; r += 12) { const q = gh(e[0] + dx * r, e[2] + dz * r); if (q) mx = Math.max(mx, (q - e[1]) / r) } const top = (h - e[1]) / L, bot = -e[1] / L; ok += Math.max(0, Math.min(1, (top - mx) / (top - bot))) } return ok / 3 }
  const CT = [['台北 101', () => [T101[0], T101[1], 500, 28]], ['台北雙星', () => [(TW_D1[0] + TW_C1[0]) / 2, (TW_D1[1] + TW_C1[1]) / 2, 345, 60]], ['新板特區', () => { const [x, z] = GEO(25.0135, 121.4648); return [x, z, 200, 130] }], ['三重新莊', () => { const [x, z] = GEO(25.0605, 121.4585); return [x, z, 185, 200] }], ['僑蓮雄鋒', () => [SITE.x, SITE.z, 118, 17]]];
  function analyse(i) {
    build(); if (i.r && i.rk === gk) return; i.rk = gk; let best = null;
    for (const [f, h] of i.b) { self = f; const s = []; for (let k = 0; k < 48; k++) { const a = k * Math.PI / 24; s.push(river(eye(f, h, a), a)) } for (let k = 0; k < 48; k++) { const v = s[k] * 2 + (s[(k + 1) % 48] + s[(k + 47) % 48]) * 1.5 + s[(k + 2) % 48] + s[(k + 46) % 48]; if (!best || v > best.v) best = { v, a: k * Math.PI / 24, f, h } } }
    i.r = best;
    i.c = CT.map(([n, g]) => { const [x, z, h, w] = g(); if (Math.hypot(x - i.x, z - i.z) < 450) return null; let b = null; for (const [f, H] of i.b) { const c = cen(f), a = Math.atan2(x - c[0], -(z - c[1])), e = eye(f, H, a); self = f; const s = seen(e, x, z, h, w); if (!b || s > b.s) b = { n, s, e, x, z, h, f, H, a } } return b }).filter(Boolean); self = null
  }
  /* ---- 窗外視野（Sean 2026/12/23：任選建案、樓層、朝向） ----
     站位：該面最外側的牆中間、w＝離牆 2.5 m（算遮擋用），鏡頭在牆內 1.8 m；前方距離用建物實際輪廓算，不用格網 */
  const eyeY = (F, f) => F.L1 + F.fh * (f - 2) + 1.5;
  function faces(b) {
    const f = b[0], E = JNF.edges(f), G = []; for (const e of [...E].sort((a, c) => c.L - a.L)) { const g = G.find(q => q.nx * e.nx + q.nz * e.nz > .9); if (g) { g.e.push(e); g.L += e.L } else G.push({ nx: e.nx, nz: e.nz, e: [e], L: e.L }) }
    const mx = Math.max(...G.map(g => g.L)); return G.filter(g => g.L > mx * .3).map(g => { const s = e => e.mx * g.nx + e.mz * g.nz, top = Math.max(...g.e.filter(e => e.L > 3).map(s), -1e9), e = g.e.find(q => s(q) > top - 5) || g.e[0], a = Math.atan2(e.nx, -e.nz); return { a: (a + 2 * Math.PI) % (2 * Math.PI), x: e.mx + e.nx * 2.5, z: e.mz + e.nz * 2.5 } }).sort((p, q) => p.a - q.a)
  }
  /* 射線打到線段的距離 */
  const hit = (x, z, dx, dz, ax, az, bx, bz) => { const ex = bx - ax, ez = bz - az, det = ex * dz - ez * dx; if (Math.abs(det) < 1e-9) return 1e9; const wx = ax - x, wz = az - z, t = (ex * wz - ez * wx) / det, s = (dx * wz - dz * wx) / det; return s >= 0 && s <= 1 && t > .5 ? t : 1e9 };
  const RG = 260;   /* 前方多遠內的樓算遮擋（公尺） */
  function around(b, w) {   /* 這一面前方的樓：[方位格, 距離, 高] */
    const N = 21, out = Array.from({ length: N }, () => []), cand = pol.filter(p => p[3] !== b[0] && Math.hypot(p[0] - w.x, p[1] - w.z) < RG + p[2]).map(p => [p[3], p[4]]);
    for (const q of box) if (Math.hypot(q[0] - w.x, q[1] - w.z) < RG + 60) { const c = Math.cos(q[4]), s = Math.sin(q[4]), f = []; for (const [u, v] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) f.push(q[0] + u * q[2] * c - v * q[3] * s, q[1] + u * q[2] * s + v * q[3] * c); cand.push([f, q[5]]) }
    for (let i = 0; i < N; i++) { const a = w.a + (i - 10) * Math.PI / 36, dx = Math.sin(a), dz = -Math.cos(a); for (const [f, h] of cand) { let t = 1e9; for (let j = 0; j < f.length; j += 2) { const k = (j + 2) % f.length; t = Math.min(t, hit(w.x, w.z, dx, dz, f[j], f[j + 1], f[k], f[k + 1])) } if (t < RG) out[i].push([t, h]) } }
    return out
  }
  /* 高度 y 時：正前方 ±15° 最近一棟高過視線的距離、±50° 內沒被擋的比例 */
  const block = (R, y) => { let d = 1e9, o = 0; R.forEach((r, i) => { let m = 1e9; for (const [t, h] of r) if (h > y && t < m) m = t; if (m > 1e8) o++; if (Math.abs(i - 10) <= 3) d = Math.min(d, m) }); return { d, o: o / R.length } };
  const LM = [...CT, ['觀音山', () => { const [x, z] = GEO(25.1358, 121.4263); return [x, z, 600, 700] }], ['大屯山系', () => { const [x, z] = GEO(25.1763, 121.5221); return [x, z, 1080, 1500] }]];
  const W = { bi: 0, fi: 0, f: 0 };
  function winInit(i) {
    build(); if (i.wk !== gk) { i.w = i.b.map(b => faces(b).map(w => Object.assign(w, { R: around(b, w) }))); i.wk = gk }
    if (st.wi === i) return; st.wi = i; let best = -1; const F = i.b[0][2]; W.bi = 0; W.f = i === items[0] ? UF : Math.max(F.f0, Math.round(F.n * .6)); i.w[0].forEach((w, k) => { const e = [w.x, eyeY(F, W.f), w.z], q = block(w.R, e[1]); self = i.b[0][0]; const v = q.o + Math.min(1, river(e, w.a)) * .3; self = null; if (v > best) { best = v; W.fi = k } }); if (i === items[0]) { const a = /東南/.test(UNITS[UU][3]) ? 2.25 : 5.39; W.fi = i.w[0].reduce((m, w, k) => Math.cos(w.a - a) > Math.cos(i.w[0][m].a - a) ? k : m, 0) }   /* 雄鋒：從目前選的樓層與那一戶的朝向開始 */
  }
  function winInfo(i) {
    const b = i.b[W.bi], F = b[2], w = i.w[W.bi][W.fi], y = eyeY(F, W.f), e = [w.x, y, w.z], q = block(w.R, y), see = []; self = b[0];
    let rv = 0; for (let k = -4; k <= 4; k++) rv += river(e, w.a + k * Math.PI / 18) / 9; if (rv > .06) see.push(rv > .5 ? '河景' : '一小段河');
    for (const [n, g] of LM) { const [x, z, h, hw] = g(), a = Math.atan2(x - e[0], -(z - e[2])); if (Math.hypot(x - e[0], z - e[2]) > 450 && Math.cos(a - w.a) > .55 && seen(e, x, z, h, hw) > .3) see.push(n) } self = null;
    let up = 0; if (q.o < .8) for (let f = W.f + 1; f <= F.n; f++) if (block(w.R, eyeY(F, f)).o >= .8) { up = f; break }
    return [`離地約 ${Math.round(y)} m・` + (q.d < RG ? `正前方約 ${Math.max(5, Math.round(q.d / 5) * 5)} m 有樓擋住` : q.o >= .8 ? `前方 ${RG} m 內開闊` : '正前方沒擋，側邊有樓'), (up ? `約 ${up}F 以上才開闊` : q.o < .8 ? '到頂樓仍有遮擋' : '') + (see.length ? (q.o < .8 ? '・' : '') + '看得到：' + see.slice(0, 4).join('、') : '')].filter(Boolean)
  }
  function winGo(slide) {
    const i = st.cur, b = i.b[W.bi], F = b[2]; W.f = Math.max(F.f0, Math.min(F.n, W.f)); const w = i.w[W.bi][W.fi], y = eyeY(F, W.f), sx = Math.sin(w.a), sz = -Math.cos(w.a), q = FP([w.x - sx * 4.4, y, w.z - sz * 4.4], [w.x + sx * 100, y - 4, w.z + sz * 100]); q.zoom = 1; lift(q, .4);
    if (slide && curK === 'bld' && !anim) { const d = y - V.bld.p[1]; cam.position.y += d; ctl.target.y += d; V.bld = q }   /* 換樓層：直接升降，保留目前轉到的方向 */
    else { if (typeof closeTogM === 'function') closeTogM(); V.bld = q; go('bld') }
    if (i === items[0]) { showOwn(); tower.visible = false } else hideOwn(b[0], b[1]); roomOn(w.x - sx * 2.6, y - 1.5, w.z - sz * 2.6, w.a);
    if (mk) mk.visible = false; if (lab) lab.mx = 0; hideBlocked([w.x, y, w.z], b[0]); ui('')
  }
  /* 窗外視野時，被樓擋住的地方不放標籤，免得以為看得到 */
  function hideBlocked(e, f) { self = f; for (const l of L) { const dx = l.p.x - e[0], dz = l.p.z - e[2], D = Math.hypot(dx, dz); let b = false; for (let r = 12; r < D - 45 && !b; r += 12) { const h = gh(e[0] + dx * r / D, e[2] + dz * r / D); if (h && h > e[1] + (l.p.y - e[1]) * r / D) b = true } l.blk = b } self = null; LK = null }
  const bnm = (i, k) => { if (i.b.length < 2) return ''; if (i.bn) return i.bn[k]; const n = i.b.map(q => { const c = cen(q[0]); return Math.hypot(c[0] - i.cx, c[1] - i.cz) < 6 ? '中' : CD8(Math.atan2(c[0] - i.cx, -(c[1] - i.cz))) }); return n.filter(q => q === n[k]).length > 1 ? n[k] + '側' + (n.slice(0, k).filter(q => q === n[k]).length + 1) : n[k] + '棟' };
  /* ---- 標示：選到時一道柔光沿外牆由下往上掃過，之後只在地面留一圈淡淡的光暈＋標籤（Sean 2026/12/23：「選取時的方框很醜」） ---- */
  let mk = null, lab = null, mkT = 0, twin = null; const glow = new T.MeshBasicMaterial({ color: 0xffb93a, vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), beam = glow.clone();
  const unmark = () => { cancelAnimationFrame(mkT); if (mk) { S.remove(mk); mk.traverse(m => m.geometry && m.geometry.dispose()); mk = null } if (lab) { lab.d.remove(); const k = L.indexOf(lab); if (k >= 0) L.splice(k, 1); lab = null } if (twin) { twin[0].mx = twin[1]; twin = null } };
  /* 輪廓往外推 w：各角沿角平分線（尖角限制長度），凹角也適用 */
  function grow(f, w) { const n = f.length / 2; let A = 0; for (let k = 0; k < n; k++) { const j = (k + 1) % n; A += f[2 * k] * f[2 * j + 1] - f[2 * j] * f[2 * k + 1] } const s = A > 0 ? 1 : -1, q = []; const nr = (a, b) => { const x = f[2 * b] - f[2 * a], z = f[2 * b + 1] - f[2 * a + 1], l = Math.hypot(x, z) || 1; return [z / l * s, -x / l * s] };
    for (let k = 0; k < n; k++) { const a = nr((k + n - 1) % n, k), b = nr(k, (k + 1) % n); let x = a[0] + b[0], z = a[1] + b[1]; const l2 = Math.max(.7, (x * x + z * z) / 2); x = x / l2 * w; z = z / l2 * w; q.push(f[2 * k] + x, f[2 * k + 1] + z) } return q }
  /* 兩圈輪廓之間的面：a、b＝[輪廓, 高度, 不透明度] */
  function band(P, C, a, b) { const n = a[0].length / 2, v = (q, k) => { P.push(q[0][2 * k], q[1], q[0][2 * k + 1]); C.push(1, 1, 1, q[2]) }; for (let k = 0; k < n; k++) { const j = (k + 1) % n; v(a, k); v(a, j); v(b, j); v(a, k); v(b, j); v(b, k) } }
  const gmesh = (P, C, m) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); const o = new T.Mesh(g, m); o.renderOrder = 6; return o };
  function mark(i) {
    unmark(); mk = new T.Group(); S.add(mk); const P = [], C = [], P2 = [], C2 = [], park = i.k === 'p', w = park ? 5 : Math.min(20, 7 + i.h * .07), bh = Math.max(9, i.h * .16);
    if (!i.y0 && !i.nm) for (const [f, h] of i.b) { const y = park ? 1 : .45; band(P, C, [f, y, .85], [grow(f, w * .3), y, .42]); band(P, C, [grow(f, w * .3), y, .42], [grow(f, w), y, 0]);
      if (!park) { const g = grow(f, .7), t = h / i.h; band(P2, C2, [g, 0, 0], [g, bh * .75 * t, .55]); band(P2, C2, [g, bh * .75 * t, .55], [g, bh * t, 0]) } }
    const halo = gmesh(P, C, glow); mk.add(halo); glow.opacity = 1;
    if (P2.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const up = gmesh(P2, C2, beam), g = mk, t0 = performance.now(); mk.add(up); const step = () => { if (mk !== g) return; const t = (performance.now() - t0) / 1000 - .9; if (t > 1.7) { g.remove(up); up.geometry.dispose(); return } up.visible = t > 0; const k = Math.max(0, t) / 1.7; up.position.y = (1 - (1 - k) ** 2) * i.h; beam.opacity = 1 - k * k * k; mkT = requestAnimationFrame(step) }; step() }
    if (i === items[0]) return;   /* 雄鋒本來就有金色主標籤 */
    const d = document.createElement('div'); d.className = 'lbl hit'; d.textContent = '📍 ' + i.n; if (/興建|預售|規劃|即將/.test(i.s)) { const b = document.createElement('b'), s = document.createElement('i'); b.textContent = d.textContent; s.textContent = i.s; d.textContent = ''; d.append(b, s); d.classList.add('two') } d.style.setProperty('--L', '23px'); d.style.setProperty('--a', '30deg'); hud.appendChild(d); lab = { d, p: new T.Vector3(i.x, (i.y0 || 0) + i.h + 6, i.z), mx: 1e9, gap: 20, dx: 12, pri: 9 }; const o = L.find(l => ofLabel(l) === i); if (o) { twin = [o, o.mx]; o.mx = 0 } L.push(lab)   /* 同一棟原本的標籤先收起 */
  }
  /* ---- 視角 ---- */
  function outside(i) {
    build(); if (i.y0) { const R = i.vd || i.h * 3.2, a = i.va || .6; return lift({ p: [i.x + Math.sin(a) * R, i.y0 + (i.ch || i.h * 1.25), i.z - Math.cos(a) * R], t: [i.x, i.y0 + i.h * .5, i.z], zoom: 1 }, view.clientWidth < view.clientHeight ? .45 : .48) } const por = view.clientWidth < view.clientHeight, wd = Math.max(...i.b.map(([f]) => Math.max(...f.map((v, k) => k % 2 ? Math.abs(v - i.z) : Math.abs(v - i.x))))), park = i.k === 'p';
    const R = park ? Math.max(120, wd * (por ? 3.4 : 2.4)) : Math.max(i.h * (por ? 1.75 : 2), wd * (por ? 4.2 : 2.6), 60) + 25, y = park ? R * .75 : i.h * .8 + 14, ty = park ? 0 : i.h * .5;
    let b = null; for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, px = i.x + Math.sin(a) * R, pz = i.z - Math.cos(a) * R; let s = 0;
      for (const q of park ? [1] : [.15, .45, .75, .95]) { const h1 = i.h * q; for (let r = park ? 14 : wd + 18; r < R; r += 9) { const g = grid.get(key(i.x + Math.sin(a) * r, i.z - Math.cos(a) * r)); if (g && g > h1 + (y - h1) * r / R) { s += q > .5 ? 3 : 1; break } } }
      const g0 = grid.get(key(px, pz)); if (g0 && g0 > y - 6) s += 8; s += i.va ? 3 * (1 - Math.cos(a - i.va)) : .5 * Math.abs(Math.sin((a - 3.6) / 2)); if (!b || s < b.s) b = { s, px, pz } }   /* 沒差時偏好從西南側看，背景是河和台北 */
    return lift({ p: [b.px, y, b.pz], t: [i.x, ty, i.z], zoom: 1 }, por ? .45 : .48)
  }
  /* 把目標往上移，避開下方面板：k＝目標在畫面的高度（0 上緣、.5 正中） */
  const lift = (q, k) => { const [x, y, z] = q.p, dx = q.t[0] - x, dz = q.t[2] - z, L = Math.hypot(dx, dz), half = Math.atan(Math.tan(cam.fov * Math.PI / 360) / q.zoom), a = Math.atan2(q.t[1] - y, L) - Math.atan((1 - 2 * k) * Math.tan(half)); q.t = [q.t[0], y + Math.tan(a) * L, q.t[2]]; return q };
  function show(v, n) {
    const i = st.cur; if (!i) return; if (i.x > 4200) CITYNEAR.load().catch(() => window.__share.toast('台北市區的建物沒載到，請檢查網路')); if (i === T101I && v !== 'out') { obs(OB.f, OB.d); return } st.view = v; if (v !== 'mn') { if (MOON.state.x) MOON.exit() } if (v !== 'sr') { if (SUNSET.state.x) SUNSET.exit() } if (v === 'win') { rail = drop(rail); winInit(i); winGo(false); return } indoor(); if (mine0(i)) tower.visible = true; for (const l of L) l.blk = false; let q, msg = '';
    if (v === 'out') { q = outside(i); msg = [i.s, i.k === 'p' ? '' : i === T101I ? '高 508 m' : `高約 ${Math.round(i.h)} m`, dist(i)].filter(Boolean).join('・'); const g = JNF.get(i.n, 0); for (const t of [STAGE[i.n], g && g.guess, i.note]) if (t) msg += '\n' + t }
    else if (v === 'mn' || v === 'sr') { photo(i, v, n); return }
    else {
      analyse(i);
      if (v === 'riv') { const r = i.r, e = spot(i, r.f, r.h, r.a), dx = Math.sin(r.a), dz = -Math.cos(r.a); q = FP(e, [e[0] + dx * 100, e[1] - 5, e[2] + dz * 100]); q.zoom = 1; lift(q, .4); st.rf = [r.f, r.h, i.k === 'b' && i !== items[0]]; msg = r.v < .12 ? '河面被周圍的樓擋住，幾乎看不到' : `河面在${CD8(r.a)}邊，${r.v > 2.2 ? '開闊' : r.v > .8 ? '看得到一段' : '只露出一小段'}` }
      else { const c = i.c.find(o => o.n === n) || [...i.c].sort((a, b) => (b.s > .3) - (a.s > .3) || CT.findIndex(t => t[0] === a.n) - CT.findIndex(t => t[0] === b.n))[0]; st.tgt = c.n; st.rf = [c.f, c.H, i.k === 'b' && i !== items[0]]; const e = spot(i, c.f, c.H, c.a), far = Math.hypot(c.x - e[0], c.z - e[2]); q = FP(e, [c.x, c.h * .45, c.z]); q.zoom = Math.max(1, Math.min(2.4, far / 3200)); lift(q, .4); msg = `${(far / 1000).toFixed(1)} km，${c.s > .75 ? '幾乎沒有遮擋' : c.s > .3 ? '看得到上半部' : c.s > .04 ? '只露出頂端' : '被前面的樓擋住'}` }
      if (i.k === 'b' && i !== items[0]) railOn(v === 'riv' ? i.r.f : i.c.find(o => o.n === st.tgt).f, q.p[1] - 1.65);
      msg += '（模擬，樓高為推估）'; st.dir = ''; if (!st.tip) { st.tip = 1; setTimeout(() => window.__share.toast('點屋頂地面可以走動，拖曳轉頭'), 1800) }
    }
    if (typeof closeTogM === 'function') closeTogM(); V.bld = q; go('bld'); if (mk) mk.visible = v === 'out'; if (lab) { lab.mx = v === 'out' ? 1e9 : 0 }
    ui(msg)
  }
  /* ---- 月亮與 101、夕陽與河橋（Sean 2026/12/24：「到頂樓時出現這兩個選項」） ---- 算法在 js/phototime.js。n＝選第幾個日期，st.pk＝第幾個時刻 */
  const PT = { mn: { n: 0, k: 1 }, sr: { n: 0, k: 0 } };
  function photo(i, v, n) {
    analyse(i); const o = PT[v]; let e, q, msg, f, h;
    if (!i.ph || i.ph.gk !== gk) i.ph = { gk }; const fresh = !i.ph[v];
    if (v === 'mn') {
      if (fresh) { let b = null; for (const [F, H] of i.b) { const c = cen(F), a = Math.atan2(T101[0] - c[0], -(T101[1] - c[1])), p = spot(i, F, H, a), r = PHOTO.moon(p, hidden); if (!b || r.vis > b.vis) b = Object.assign(r, { p, f: F, h: H }) } i.ph.mn = b }
      const r = i.ph.mn, E = r.ev; if (fresh && n == null) { o.n = Math.max(0, E.findIndex(q => q.best)); o.k = 1 } else if (n != null) o.n = Math.max(0, Math.min(E.length - 1, n)); e = r.p; f = r.f; h = r.h; const g = E[o.n], a = r.az * Math.PI / 180, km = (r.L / 1000).toFixed(1);
      if (g) { const ms = g.ms + (o.k - 1) * 9e5, m = Object.assign(PHOTO.moonAt(e, ms, r.off), { ms }), sp = Math.max(g.alt, r.alt) + 1.2; q = FP(e, [e[0] + Math.sin(a) * 100, e[1] + Math.tan(sp * .45 * Math.PI / 180) * 100, e[2] - Math.cos(a) * 100]); q.zoom = Math.max(1.4, Math.min(5, 45 / (sp * 2.6))); lift(q, .33); msg = PHOTO.moonText(g) + `\n101 在 ${km} km 外${r.vis > .8 ? '' : '，下半部被樓擋住'}`; MOON.ext(m) }
      else { q = FP(e, [T101[0], 220, T101[1]]); q.zoom = Math.max(1, Math.min(2.4, r.L / 3200)); lift(q, .4); msg = r.tip ? '兩年內月亮不會經過 101 的方向' : `101 在 ${km} km 外，塔尖被前面的樓擋住，從這裡拍不到月亮與 101`; if (MOON.state.x) MOON.exit() }
      if (SUNSET.state.x) SUNSET.exit()
    } else {
      if (fresh) { let b = null; for (const [F, H] of i.b) { let s = 0; self = F; for (let a = 242; a <= 298; a += 4) s += river(eye(F, H, a * Math.PI / 180), a * Math.PI / 180); self = null; if (!b || s > b.s) b = { s, f: F, h: H } } const p = spot(i, b.f, b.h, 1.5 * Math.PI); self = b.f; i.ph.sr = Object.assign(PHOTO.sun(p, hidden, a => river(p, a * Math.PI / 180)), b, { p }); self = null }
      const r = i.ph.sr, E = r.opt; if (fresh && n == null) { o.n = 0; o.k = 0 } else if (n != null) o.n = Math.max(0, Math.min(E.length - 1, n)); const g = E[o.n], d = g ? g.q : r.eq, a = d.a * Math.PI / 180, T0 = [0, 1, 2].map(k => PHOTO.sunOff(d, k, r.rg(d.a))); f = r.f; h = r.h; e = i === items[0] ? r.p : spot(i, f, h, a);
      q = FP(e, [e[0] + Math.sin(a) * 100, e[1], e[2] - Math.cos(a) * 100]); q.zoom = g ? 1.7 : 1.2; lift(q, .3); SUNSET.ext(d.m, d.d, T0[o.k][0]);
      msg = g ? `${g.n === '河面最長' ? '對著最長的河面' : '對著' + g.n}：${g.r.join('、')}\n${d.m}/${d.d} 倒影 ${PHOTO.mh(T0[0][1])}・落山 ${PHOTO.mh(T0[1][1])}・藍調 ${PHOTO.mh(T0[2][1])}` : r.blk ? '夕陽方向有河，但太陽落下前就被樓擋住，拍不到夕陽與河' : '全年的夕陽方向（西南到西北）都看不到河面，這裡只有夕陽，沒有河'; if (MOON.state.x) MOON.exit()
    }
    st.rf = [f, h, i.k === 'b' && i !== items[0]]; if (i.k === 'b' && i !== items[0]) railOn(f, q.p[1] - 1.65);
    if (typeof closeTogM === 'function') closeTogM(); V.bld = q; go('bld'); if (mk) mk.visible = false; if (lab) lab.mx = 0; ui(msg)
  }
  /* ---- 台北 101 觀景台（Sean 2026/12/23：「可以去101的觀景台看景？」） ----
     89F 室內樓面 382 m、91F 戶外平台 391.8 m（維基百科）；眼睛高出樓面 1.6 m。窗框、地板、護欄是示意 */
  const T101I = items.find(i => i.n === '台北 101'), OB = { f: 91, d: 0 }, G2 = (la, lo) => () => GEO(la, lo);
  const OD = [['僑蓮雄鋒', () => [SITE.x, SITE.z], 2.2], ['台北雙星', () => [(TW_D1[0] + TW_C1[0]) / 2, (TW_D1[1] + TW_C1[1]) / 2], 1.6], ['松山機場', G2(25.0690, 121.5520)], ['陽明山', G2(25.1706, 121.5534)], ['南港', G2(25.0525, 121.6065)], ['象山', G2(25.0275, 121.5712)], ['大安公園', G2(25.0303, 121.5357)]];
  function obsRoom(f) {
    const o = { pos: [], nor: [], col: [] }, C = JNF.col, c = Math.cos(1.2 * Math.PI / 180), s = Math.sin(1.2 * Math.PI / 180), bx = (u, y, v, L, H, D, col) => JNF.obox(o, T101[0] + u * c + v * s, y, T101[1] - u * s + v * c, c, -s, L, H, D, C(col));
    const side = g => { for (let q = 0; q < 4; q++) g((u, y, w, L, H, D, col) => q % 2 ? bx((q < 2 ? 1 : -1) * w, y, u, D, H, L, col) : bx(u, y, (q < 2 ? 1 : -1) * w, L, H, D, col)) };
    if (f === 89) { bx(0, 381.9, 0, 52.4, .2, 52.4, '#5a5f66'); bx(0, 385.5, 0, 52.4, .2, 52.4, '#d9dad8'); bx(0, 383.7, 0, 30, 3.4, 30, '#b9b2a6'); side(w => { w(0, 382.15, 26.1, 52, .3, .3, '#3b4046'); w(0, 383.05, 25.6, 50, .06, .06, '#c4c8cb'); w(0, 385.25, 26.1, 52, .35, .3, '#3b4046'); for (let k = -10; k <= 10; k++) w(k * 2.6, 383.7, 26.15, .08, 3.2, .16, '#4a5056') }) }
    else side(w => { w(0, 392.3, 24.3, 48.8, 1, .25, '#8f9896'); w(0, 392.84, 24.3, 48.8, .08, .34, '#c9cecb'); for (const y of [393.15, 393.3]) w(0, y, 24.3, 48.8, .02, .02, '#9aa3a1'); for (let k = -16; k <= 16; k++) w(k * 1.52, 393.13, 24.3, .03, .34, .03, '#9aa3a1') });
    room = new T.Mesh(JN.mk(o.pos, o.nor, null, o.col), rmM); rmM.color.setScalar(typeof night !== 'undefined' && night ? .3 : 1); S.add(room)
  }
  function obsGo() {
    indoor(); for (const l of L) l.blk = false; const [n, g] = OD[OB.d], [tx, tz] = g(), a = Math.atan2(tx - T101[0], -(tz - T101[1])), dx = Math.sin(a), dz = -Math.cos(a), R = OB.f === 89 ? 21.6 : 23.7, y = (OB.f === 89 ? 382 : 391.8) + 1.6, m = Math.max(Math.abs(dx), Math.abs(dz)); let px = dx / m * R, pz = dz / m * R;
    /* 室內：外牆每一面正中央有突出的如意裝飾，往旁邊站開 */
    if (OB.f === 89) { const k = v => (v < 0 ? -1 : 1) * Math.max(11.7, Math.min(16.9, Math.abs(v))); if (Math.abs(dx) > Math.abs(dz)) pz = k(pz); else px = k(px) }
    else { px = Math.max(-R, Math.min(R, px)); pz = Math.max(-R, Math.min(R, pz)); if (Math.abs(dx) > Math.abs(dz)) pz = Math.max(-17, Math.min(17, pz)); else px = Math.max(-17, Math.min(17, px)) }
    const e = [T101[0] + px, y, T101[1] + pz], L2 = Math.hypot(tx - e[0], tz - e[2]), ux = (tx - e[0]) / L2, uz = (tz - e[2]) / L2, q = FP(e, [e[0] + ux * 100, y - 9 / (OD[OB.d][2] || 1), e[2] + uz * 100]); q.zoom = OD[OB.d][2] || 1;
    obsRoom(OB.f); if (typeof closeTogM === 'function') closeTogM(); V.bld = q; go('bld'); if (mk) mk.visible = false; if (lab) lab.mx = 0;
    let t = `${OB.f}F ${OB.f === 89 ? '室內，樓面 382' : '戶外，平台 391.8'} m・朝${CD8(Math.atan2(ux, -uz))}`; if (!OB.d) { build(); const v = seen(e, SITE.x, SITE.z, 118, 17); t += `\n雄鋒在 ${(L2 / 1000).toFixed(1)} km 外，${v > .6 ? '看得到整棟' : v > .2 ? '看得到上半部' : v > .03 ? '只露出樓頂' : '被前面的樓擋住'}（模擬）` } ui(t)
  }
  const obs = (f, d) => { OB.f = f === 89 ? 89 : 91; if (OD[d]) OB.d = d; st.view = 'obs'; obsGo() };
  const CD8 = a => ['北', '東北', '東', '東南', '南', '西南', '西', '西北'][Math.round((((a * 180 / Math.PI) + 360) % 360) / 45) % 8];
  /* ---- 介面 ---- */
  const fp = $('findp'), bp = $('bldp'), inp = $('find-q'), ls = $('find-l');
  function ui(msg) {
    const i = st.cur; $('bld-t').textContent = '📍 ' + i.n; { const w = st.view === 'win', p = w ? winInfo(i) : [msg]; st.msg = msg; $('bld-info').textContent = p.join('\n') } bp.querySelectorAll('[data-bv]').forEach(b => { b.classList.toggle('on', b.dataset.bv === st.view); b.hidden = i.k === 'p' && b.dataset.bv !== 'out' || b.dataset.bv === 'win' && !i.b[0][2] || i === T101I && b.dataset.bv !== 'out' }); bp.querySelectorAll('[data-ob]').forEach(b => { b.hidden = i !== T101I; b.classList.toggle('on', st.view === 'obs' && +b.dataset.ob === OB.f) });
    bp.querySelector('.chips').hidden = i.k === 'p';   /* 學校、公園只有外觀，不用切換列 */
    $('bld-w').hidden = $('bw-n').hidden = st.view !== 'win'; if (st.view === 'win') winUi(i);
    const t = $('bld-c'), tk = $('bld-k'), pv = PT[st.view], pe = pv ? st.view === 'mn' ? i.ph.mn.ev : i.ph.sr.opt : []; $('bld-s').hidden = !/^(riv|city|mn|sr)$/.test(st.view); t.textContent = ''; t.hidden = st.view !== 'city' && st.view !== 'obs' && !pe.length; tk.textContent = ''; tk.hidden = !pe.length;
    if (pe.length) { const add = (p, x, k, n, on) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.dataset[k] = n; b.classList.toggle('on', on); p.appendChild(b); if (on && p === t) requestAnimationFrame(() => { t.scrollLeft = b.offsetLeft - t.offsetLeft - 40 }) };
      pe.forEach((q, k) => add(t, st.view === 'mn' ? (q.best ? '★ ' : '') + q.lab : `${q.n} ${q.q.m}/${q.q.d}`, 'pn', k, k === pv.n)); (st.view === 'mn' ? ['−15分', '對準', '+15分'] : ['倒影', '落山', '藍調']).forEach((x, k) => add(tk, x, 'pk', k, k === pv.k)) } if (st.view === 'obs') OD.forEach(([n], k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.dataset.od = k; b.classList.toggle('on', k === OB.d); t.appendChild(b); if (k === OB.d) requestAnimationFrame(() => { t.scrollLeft = b.offsetLeft - 60 }) }); if (st.view === 'city') i.c.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c.n + (c.s > .04 ? '' : '（擋住）'); b.dataset.bt = c.n; b.classList.toggle('on', c.n === st.tgt); t.appendChild(b) })
  }
  /* 樓層列與朝向列 */
  function winUi(i) {
    const F = i.b[W.bi][2], sl = $('bw-s'), se = $('bw-f'), k = i.n + W.bi; if (se.dataset.k !== k) { se.dataset.k = k; se.textContent = ''; for (let f = F.f0; f <= F.n; f++) { const o = document.createElement('option'); o.value = f; o.textContent = f + 'F'; se.appendChild(o) } sl.min = F.f0; sl.max = F.n }
    se.value = W.f; sl.value = W.f; $('bw-dn').disabled = W.f <= F.f0; $('bw-up').disabled = W.f >= F.n;
    const t = $('bw-d'), dk = k + gk; if (t.dataset.k !== dk) { t.dataset.k = dk; t.textContent = ''; const mk1 = (x, a, v) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.dataset[a] = v; t.appendChild(b) }; const nm = i.w[W.bi].map(w => CD8(w.a)); nm.forEach((x, n) => mk1('朝' + x + (nm.indexOf(x) !== n ? '２' : ''), 'wd', n)) }
    t.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.wd === W.fi));
    const bs = $('bw-b'); bs.hidden = i.b.length < 2; if (bs.dataset.k !== i.n) { bs.dataset.k = i.n; bs.textContent = ''; i.b.forEach((_, n) => { const o = document.createElement('option'); o.value = n; o.textContent = bnm(i, n); bs.appendChild(o) }) } bs.value = W.bi
  }
  /* 最近搜尋（Sean 2026/12/23）：記住選過的 8 個，沒打字時列在最上面；存在這台裝置上 */
  const HK = 'qiaolian-find'; let hist = []; try { const v = JSON.parse(localStorage.getItem(HK)); if (Array.isArray(v)) hist = v.filter(n => items.some(i => i.n === n)).slice(0, 8) } catch (_) { }
  const histSave = v => { hist = v; try { localStorage.setItem(HK, JSON.stringify(hist)) } catch (_) { } };
  const head = (t, clr) => { const d = document.createElement('div'); d.className = 'find-s'; d.textContent = t; if (clr) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '清除'; b.addEventListener('click', () => { histSave([]); list() }); d.appendChild(b) } ls.appendChild(d) };
  const ar = $('find-a'); ['', ...new Set(items.filter(i => i.k === 'b').map(i => i.dt))].forEach(a => { const b = document.createElement('button'); b.type = 'button'; b.dataset.a = a; b.textContent = a || '全部'; b.addEventListener('click', () => { area = a; list() }); ar.appendChild(b) });
  function list() {
    ar.hidden = !!nz(inp.value); ar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.a === area)); let r0 = search(inp.value).slice(0, 300); const nr = !r0.length; if (nr) r0 = near(inp.value); const rec = nz(inp.value) || area ? [] : hist.map(n => items.find(i => i.n === n)), r = [...rec, ...r0.filter(i => !rec.includes(i))]; ls.textContent = '';
    if (nr && r.length) { const p = document.createElement('p'); p.textContent = '沒有完全相符的，你要找的可能是：'; ls.appendChild(p) }
    if (!r.length) { const p = document.createElement('p'); p.textContent = '找不到。可以只打一兩個字，例如「新濠」「帝景」「101」。'; ls.appendChild(p); return }
    r.forEach((i, k) => { if (rec.length && k === 0) head('最近搜尋', true); if (rec.length && k === rec.length) head('全部建案（由近到遠）'); const b = document.createElement('button'), a = document.createElement('b'), s = document.createElement('span'); b.type = 'button'; a.textContent = i.n; s.textContent = [i.s, dist(i)].filter(Boolean).join('・'); b.append(a, s); b.addEventListener('click', () => pick(i)); ls.appendChild(b) }); ls.scrollTop = 0
  }
  function open() { if (typeof closeTogM === 'function') closeTogM(); if (MODE !== 'full') setMode('full'); if (curT === 'a7') tab('nbh'); fp.hidden = false; inp.value = ''; list(); inp.focus({ preventScroll: true }) }
  function pick(i, quiet) { fp.hidden = true; inp.blur(); if (typeof MYHOME !== 'undefined' && MYHOME.state.on) MYHOME.exit(); if (i.go) { if (st.cur) close(); go(i.go); return } if (i.k !== 'p') { if (/規劃/.test(i.s)) { if (!JN.plan.visible && !JN.d8.dash.visible) setD8('solid') } else if (i !== items[0] && /興建|預售/.test(i.s) && !JN.todo.visible) $('v-jn').click() } if (i.yb && !YB.visible) $('v-yb').click(); st.cur = i; if (!quiet) histSave([i.n, ...hist.filter(n => n !== i.n)].slice(0, 8)); other(); mark(i); show('out'); if (!raf) { raf = 1; follow() } }
  /* 按 ✕ 只收起卡片與金框，鏡頭留在原地（Sean 2026/12/23） */
  function indoorOff() { if (curK === 'bld') raf = requestAnimationFrame(() => { raf = 0; indoorOff() }); else { indoor(); raf = 0 } }   /* 收起卡片後鏡頭還在原地：離開這個視角才還原 */
  function close() { unmark(); st.cur = null; bp.hidden = true; other() }
  /* 看其他建案時用簡單介面（Sean 2026/12/23）：只留建案卡，雄鋒專屬的模式、分頁、戶別、下方資料都收起來；按「回僑蓮雄鋒」才恢復。
     這時按 ✕ 是把卡片縮成一顆小標籤 */
  function other() { const on = !!st.cur && !mine0(st.cur); if (document.body.classList.contains('other') !== on) { document.body.classList.toggle('other', on); if (on) window.scrollTo(0, 0); requestAnimationFrame(() => size()) } $('bldmin-t').textContent = st.cur ? st.cur.n : '' }
  $('backb').addEventListener('click', () => { close(); fp.hidden = true; for (const l of L) l.blk = false; tab('ext'); go('hero') });
  $('bldmin').addEventListener('click', () => { if (curK === 'bld') { sheetOff = false; sheetSync() } else show(st.view) });
  /* 面板跟著視角顯示：切到別的視角就收起，金框保留到按 ✕ */
  let raf = 0; const fv = new T.Vector3();
  /* 頂樓：文字裡的方向跟著目前看的方向變 */
  function facing() { if (curK !== 'bld' || !roof()) return; cam.getWorldDirection(fv); const d = CD8(Math.atan2(fv.x, -fv.z)); if (d === st.dir) return; st.dir = d; $('bld-info').textContent = `現在朝${d}・${st.msg}` }
  function follow() { if (!st.cur) { raf = 0; if (rail || room || gone) indoorOff(); $('bldmin').hidden = true; return } requestAnimationFrame(follow); if (room && st.cur === items[0] && tower.visible) tower.visible = false; sheetPos(bp, 'bld'); facing(); { const m = $('bldmin'), h = mine0(st.cur) || !bp.hidden; if (m.hidden !== h) m.hidden = h } if (curK !== 'bld' && (rail || room || gone)) indoor(); if (curK !== 'bld' && mk && !mk.visible) { mk.visible = true; if (lab) lab.mx = 1e9 } }
  view.appendChild(bp); view.appendChild(fp);
  $('v-find').addEventListener('click', () => { if (fp.hidden) open(); else fp.hidden = true }); $('find-x').addEventListener('click', () => { fp.hidden = true; inp.blur() });
  inp.addEventListener('input', list); inp.addEventListener('keydown', e => { if (e.isComposing) return; if (e.key === 'Enter') { const r = search(inp.value)[0] || near(inp.value)[0]; if (r) pick(r) } else if (e.key === 'Escape') fp.hidden = true });
  for (const e of [fp, bp]) for (const t of ['pointerdown', 'wheel', 'touchstart']) e.addEventListener(t, q => q.stopPropagation(), { passive: true });
  bp.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.bv) show(b.dataset.bv); else if (b.dataset.ob) obs(+b.dataset.ob, OB.d); else if (b.dataset.od) obs(OB.f, +b.dataset.od); else if (b.id === 'bw-dn' || b.id === 'bw-up') { W.f += b.id === 'bw-up' ? 1 : -1; winGo(true) } else if (b.dataset.wd) { W.fi = +b.dataset.wd; winGo(false) } else if (b.dataset.bt) show('city', b.dataset.bt); else if (b.dataset.pn) show(st.view, +b.dataset.pn); else if (b.dataset.pk) { PT[st.view].k = +b.dataset.pk; show(st.view, PT[st.view].n) } else if (b.id === 'bld-x') { if (mine0(st.cur)) close(); sheetOff = true; sheetSync() } else if (b.id === 'bld-f') open() });
  $('bw-s').addEventListener('input', e => { W.f = +e.target.value; winGo(true) }); $('bw-f').addEventListener('change', e => { W.f = +e.target.value; winGo(true) });
  $('bw-b').addEventListener('change', e => { const i = st.cur, a = i.w[W.bi][W.fi].a; W.bi = +e.target.value; const n = i.w[W.bi]; W.fi = n.reduce((m, w, k) => Math.cos(w.a - a) > Math.cos(n[m].a - a) ? k : m, 0); winGo(false) });
  /* 點畫面上的標籤＝飛到那裡（Sean 2026/12/23：「任何標籤都能點擊後抵達」）。標籤本身不攔觸控，拖曳仍可從標籤上開始 */
  const ofLabel = l => l.d.classList.contains('hit') ? null : LBI.get(l) || null;
  /* 原本沒有標籤的建案補上（靠近 700 m 內才顯示），才點得到 */
  { const had = new Set(L.map(ofLabel)); for (const i of items) if (i.k === 'b' && !had.has(i)) { const d = document.createElement('div'), un = !/已完工/.test(i.s); d.className = 'lbl ' + (un ? 'jn' : 'jnb'); d.textContent = i.n + (un ? `（${i.s}）` : ''); d.style.setProperty('--L', '17px'); d.style.setProperty('--a', '30deg'); hud.appendChild(d); L.push({ d, p: new T.Vector3(i.x, i.h + 5, i.z), mx: 700, gap: 15, dx: 9 }); LBI.set(L[L.length - 1], i) } }
  /* 標籤改兩行（Sean 2026/12/23：括號換行、字縮小）：名稱一行，括號、高度、年份放第二行小字 */
  for (const l of L) {
    if (l.room || l.d.children.length || /\b(main|road)\b/.test(l.d.className)) continue; const t = l.d.textContent.trim(), ex = []; let n = t.replace(/\s*[（(]([^（）()]*)[)）]/g, (_, q) => { ex.push(q); return '' });
    n = n.replace(/\s+((?:約 ?)?\d+(?:\.\d+)? m)$/, (_, q) => { ex.unshift(q); return '' }); if (!ex.length && [...n].length > 11 && n.includes('・')) { const k = n.indexOf('・'); ex.push(n.slice(k + 1)); n = n.slice(0, k) } if (!ex.length || !n) continue;
    l.t0 = t; const b = document.createElement('b'), i = document.createElement('i'); b.textContent = n; i.textContent = ex.join('・').replace(/[，、]/g, '・'); l.d.textContent = ''; l.d.append(b, i); l.d.classList.add('two'); l.W = l.H = 0; l.wm = 0; l.ln = [n, i.textContent]
  }
  const hasView = i => { analyse(i); return i.r.v >= .12 || i.c.some(c => c.s > .3) };
  /* 室內平面圖的房間標籤：有現成視角的用現成視角，沒有的（浴室、更衣室…）站在門口側往裡看 */
  const RV = [[/客廳|沙發|電視/, '客廳'], [/餐|廚|吧台|中島/, '餐廚'], [/主臥/, '主臥'], [/次臥|孩子|小孩/, '次臥'], [/第三房|書房|客房|琴房/, '第三房'], [/第四房/, '第四房'], [/陽台/, '陽台'], [/玄關/, '玄關']];
  function room2(l) {
    const t = l.ln[0], v = IN.P.views, r = /浴|衛|更衣|儲|洗/.test(t) ? null : RV.find(q => q[0].test(t)), k = r ? v.findIndex(w => w[0] === r[1]) : -1; if (k >= 0) return 'i' + k; if (/梯廳/.test(t)) return 'i9';
    const y = l.p.y - .4 + 1.5, o = new T.Vector3(l.p.x, IN.FY + 1.5, l.p.z), rc = new T.Raycaster(), D = [], dv = a => new T.Vector3(Math.sin(a), 0, Math.cos(a)); o.y = LW(0, IN.FY + 1.5, 0)[1]; rc.far = 9; rc.camera = cam;
    for (let n = 0; n < 16; n++) { rc.set(o, dv(n * Math.PI / 8)); const h = rc.intersectObject(IG, true).find(h => h.object.visible); D.push(h ? h.distance : 9) }
    let b = 0; for (let n = 1; n < 16; n++) if (D[n] + D[(n + 1) % 16] * .5 + D[(n + 15) % 16] * .5 > D[b] + D[(b + 1) % 16] * .5 + D[(b + 15) % 16] * .5) b = n;
    /* 最開闊的方向通常是門口：站到門口那側往房間裡看 */
    const d = dv(b * Math.PI / 8 + Math.PI), e = o.clone().addScaledVector(d, -Math.max(0, Math.min(1.1, D[b] - .35))); V.iroom = FP([e.x, e.y, e.z], [e.x + d.x * 2.2, e.y - .75, e.z + d.z * 2.2]); return 'iroom'
  }
  { let d = null; const cv = R.domElement;
    cv.addEventListener('pointerdown', e => { d = e.isPrimary ? [e.clientX, e.clientY, performance.now()] : null });
    /* 掛在外層、先於畫面上其他點擊（走動、開門）處理；點到標籤時留記號，其他處理就略過這一下 */
    view.addEventListener('pointerup', e => {
      const plan = hud.classList.contains('dh'); if (e.target !== cv || !d || !e.isPrimary || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 8 || performance.now() - d[2] > 450 || (plan ? !isI(curK) : MODE !== 'full' || isI(curK)) || HQ.on || HQ.pano || hud.style.display === 'none') return;
      let hit = null, m = 1e9; for (const l of L) { if (l.d.style.display === 'none' || !!l.room !== plan || l.d.classList.contains('sb')) continue; const r = l.d.getBoundingClientRect(); if (!r.width || getComputedStyle(l.d).visibility === 'hidden') continue; const o = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (o < (plan ? 3 : 9) && o < m) { m = o; hit = l } }
      if (!hit) return; if (plan) { e.lbl = 1; go(room2(hit)); return }
      const i = ofLabel(hit); if (!i) return; e.lbl = 1; if (i === st.cur && curK === 'bld' && st.view === 'out') return; fp.hidden = true; pick(i)
    }, true) }
  /* 分享連結用：建案代碼＝名稱雜湊（清單增減不影響舊連結），視角＝out／riv／city.第幾個目標／win.棟.面.樓 */
  const OLDN = { '麗翠珍寶': '珍寶環翠段案' };   /* 改過名的案：舊分享連結仍可開 */
  const idn = i => i.cn || i.n, hs = n => { let h = 2166136261; for (const c of n) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h >>> 0).toString(36) };
  const phc = i => { const v = st.view, q = i.ph && i.ph[v], g = q && (v === 'mn' ? q.ev : q.opt)[PT[v].n]; return !g ? 0 : v === 'mn' ? Math.round(g.ms / 6e4) : g.q.m * 31 + g.q.d };   /* 日期存進連結，日後打開仍是同一天 */
  const code = () => { const i = st.cur; return i && curK === 'bld' ? [hs(idn(i)), st.view === 'win' ? `win.${W.bi}.${W.fi}.${W.f}` : st.view === 'obs' ? `obs.${OB.f}.${OB.d}` : st.view === 'city' ? 'city.' + CT.findIndex(c => c[0] === st.tgt) : PT[st.view] ? `${st.view}.${phc(i)}.${PT[st.view].k}` : st.view] : null };
  function restore(c, w) {
    const i = items.find(q => hs(idn(q)) === c || OLDN[q.n] && hs(OLDN[q.n]) === c); if (!i) return false; pick(i, true); const a = w.split('.'), n = a.slice(1).map(Number);
    if (a[0] === 'win' && i.b[0][2]) { winInit(i); if (i.b[n[0]] && i.w[n[0]][n[1]]) { W.bi = n[0]; W.fi = n[1]; W.f = n[2] || W.f } show('win') } else if (i === T101I && a[0] === 'obs') obs(n[0], n[1]); else if (i.k !== 'p' && a[0] === 'riv') show('riv'); else if (i.k !== 'p' && PT[a[0]]) { const v = a[0], o = PT[v]; show(v); const E = v === 'mn' ? i.ph.mn.ev.map(q => Math.abs(q.ms / 6e4 - n[0])) : i.ph.sr.opt.map(q => Math.abs(q.q.m * 31 + q.q.d - n[0])), k = E.indexOf(Math.min(...E)); if (k >= 0 && E[k] < (v === 'mn' ? 1440 : 9)) { o.k = n[1] === 0 || n[1] === 2 ? n[1] : v === 'mn' ? 1 : n[1] ? 1 : 0; show(v, k) } } else if (i.k !== 'p' && a[0] === 'city') show('city', (CT[n[0]] || [])[0]); return true
  }
  /* 分享預覽（Sean 2026/12/23：「分享後的預覽中文文字可以是分享的那個建案？」）：LINE 等軟體收不到 # 後面的內容，所以每個建案、每種視角各有一個小頁 s/代碼-視角.html（tools/gen-share.js 產生），文字寫在裡面，打開後帶著 # 轉回主頁 */
  const VN = { out: 'o', win: 'w', riv: 'r', city: 'c', obs: 'b', mn: 'c', sr: 'r' }, page = () => { const i = st.cur; return i && !i.np && curK === 'bld' ? `s/${hs(idn(i))}-${VN[st.view]}.html` : '' };
  const dump = () => { build(); return items.filter(i => !i.np).map(i => { const p = i.k === 'p'; if (!p) analyse(i); return { c: hs(idn(i)), n: i.n, s: i.s, e: STAGE[i.n] || '', k: i.k, d: dist(i), h: p || i.y0 ? 0 : Math.round(i.h), w: !!i.b[0][2], g: (JNF.get(i.n, 0) || {}).guess ? 1 : 0, r: p ? null : [CD8(i.r.a), i.r.v > 2.2 ? 3 : i.r.v > .8 ? 2 : i.r.v >= .12 ? 1 : 0], t: p ? [] : i.c.filter(c => c.s > .3).map(c => c.n), ob: i === T101I } }) };
  /* 畫面角落的常駐小字（js/caption.js）用：人在哪裡 */
  const place = () => { const i = st.cur; return !i ? '' : st.view === 'win' ? `${i.n} ${W.f}F 窗邊` : st.view === 'obs' ? `台北 101 ${OB.f}F 觀景台` : st.view === 'out' ? `從外面看${i.n}` : i.n + ' 頂樓' };
  const title = () => { const i = st.cur; if (!i || curK !== 'bld') return ''; return i.n + (st.view === 'win' ? ` ${W.f}F 朝${CD8(i.w[W.bi][W.fi].a)}窗外` : st.view === 'obs' ? `觀景台 ${OB.f}F・看${OD[OB.d][0]}` : st.view === 'riv' ? '・頂樓河景' : st.view === 'mn' ? '・頂樓拍月亮與 101' : st.view === 'sr' ? '・頂樓拍夕陽' : st.view === 'city' ? '・頂樓看' + st.tgt : i.k === 'b' ? '・外觀' : '') };
  { const l = L.find(l => l.d.classList.contains('main')); if (l) l.mx = 22000 }   /* 從 101 也看得到雄鋒的標籤 */
  $('v-obs').addEventListener('click', () => { pick(T101I); CITYNEAR.load().catch(() => { }); obs(91, 0) });
  setTimeout(() => CITYNEAR.load().catch(() => { }), 5000);
  return { page, place, dump, roof, stroll, hidden, ofLabel, hasView, code, restore, title, items, search, pick, show, W, get state() { return st } }
})();
