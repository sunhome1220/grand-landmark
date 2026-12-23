/* ---------- 搜尋建案／地標，並切換「外觀／窗外視野／頂樓河景／頂樓市景」（Sean 2026/12/23） ----------
   頂樓站位：站在屋頂邊緣外 4 m（避開冠頂裝飾）、高出屋頂 2.2 m。朝向由程式沿各方位量「看得到的河面」或「目標有沒有被前面的樓擋住」挑出來；
   遮擋用周邊建物的實際輪廓＋推估樓高，屬於模擬，不是實測 */
const FIND = (() => {
  const $ = id => document.getElementById(id), st = { cur: null, view: 'out', tgt: null }, D = JNDATA;
  const sq = (x, z, a) => [x - a, z - a, x + a, z - a, x + a, z + a, x - a, z + a], cen = f => JNF.cent(f);
  /* ---- 可搜尋的項目：{n 名稱, s 說明, k 種類, b [[輪廓, 高]…]} ---- */
  /* b＝[輪廓, 高, {n 樓層數, L1 一樓含挑高, fh 層高, f0 最低可選樓層, ok 樓高有查到}]；沒有第三項的（地標、學校、公園）不提供窗外視野 */
  const flr = (h, n, fh, ok) => { let L1 = h - fh * (n - 1); if (L1 < 3.5 || L1 > 9) { L1 = 5.5; fh = (h - L1) / (n - 1) } return { n, L1, fh, f0: 2, ok } };
  const items = [], add = (n, s, k, b, a) => { const [x, z] = cen(b[0][0]); items.push({ n, s, k, b, x, z, cx: b.reduce((m, q) => m + cen(q[0])[0], 0) / b.length, cz: b.reduce((m, q) => m + cen(q[0])[1], 0) / b.length, a: a || '', h: Math.max(...b.map(q => q[1])), d: Math.hypot(x - SITE.x, z - SITE.z) }) };
  { const r = [[-17, -13.3], [17, -13.3], [17, 13.3], [-17, 13.3]].flatMap(([x, z]) => { const v = LW(x, 0, z); return [v[0], v[2]] }); add('僑蓮雄鋒', '即將完工 2026', 'b', [[r, CORE_TOP, { n: 35, L1: PH - 3 * FH, fh: FH, f0: 5, ok: 1 }]], '我家 雄鋒') }
  D.P.forEach((p, i) => { const b = []; D.B.forEach((q, k) => { if (q[0] === i) b.push([q[3], q[1], flr(q[1], FLOORS[k][0], q[2], FLOORS[k][1])]) }); if (b.length) add(p[0], [p[0] === '久泰宸品' ? '即將完工' : p[1], p[2]].filter(Boolean).join(' '), 'b', b) });
  add('三輝玳門', '已完工', 'b', [[OLDFP.sh, 108, flr(108, 32, 3.2, 0)]]); add('昇陽立都', '已完工', 'b', [[OLDFP.y35, 119, flr(119, 35, 3.25, 0)], [OLDFP.y27, 91, flr(91, 27, 3.2, 0)]]);
  FUTW.forEach(o => add(o.n.replace(/ (約 )?\d.*$/, ''), (/規劃/.test(o.n) ? '規劃中' : '興建中 ' + (o.n.match(/（(\d+)/) || ['', ''])[1]), 'l', [[sq(o.x, o.z, 22), o.h]]));
  LMK.forEach(l => { if (!/總統府|紀念堂|摩天輪|大巨蛋/.test(l.name)) add(l.name.replace(/（.*$/, ''), '', 'l', [[sq(l.x, l.z, 20), l.top]]) });
  add('台北 101', '', 'l', [[sq(T101[0], T101[1], 24), 455]], 'taipei101'); add('台北雙星 D1', '興建中', 'l', [[sq(TW_D1[0], TW_D1[1], 30), 360]], '台北雙子星'); add('台北雙星 C1', '興建中', 'l', [[sq(TW_C1[0], TW_C1[1], 28), 280]], '台北雙子星');
  CITYFAR.C.forEach(c => add(c.n, '學校', 'p', [[c.g[0], 16]]));
  JN.labels.forEach(l => { if (l[1] === 'pk') add(l[0].replace('🌳 ', ''), '公園', 'p', [[sq(l[2][0], l[2][2], l[3] > 4000 ? 260 : 70), 6]]) });
  { const [x, z] = P(318, 718); add('捷運江子翠站', '板南線', 'p', [[sq(x, z, 20), 8]]) }
  /* ---- 搜尋：忽略大小寫、空白、括號，常見異體字視為相同 ---- */
  const VAR = { 壕: '濠', 滙: '匯', 臺: '台', 豊: '豐', 寀: '彩', 寶: '宝', 珍: '珍', 垣: '峘', 恒: '恆', 瀚: '翰', 蘊: '藴', 樺: '華', 号: '號' };
  const nz = t => [...t.normalize('NFKC').toLowerCase().replace(/[\s()（）・·,，.。\-_]/g, '')].map(c => VAR[c] || c).join('').replace(/九泰/g, '久泰');
  items.forEach(i => { i.q = nz(i.n + i.a) });
  const sub = (q, t) => { let k = 0; for (const c of t) if (c === q[k]) k++; return k === q.length };
  const search = t => { const q = nz(t); if (!q) return items.filter(i => i.k === 'b').sort((a, b) => a.d - b.d); const r = []; for (const i of items) { const p = i.q.indexOf(q), s = p === 0 ? 0 : p > 0 ? 1 : q.length > 1 && sub(q, i.q) ? 2 : -1; if (s >= 0) r.push([s, i]) } return r.sort((a, b) => a[0] - b[0] || a[1].d - b[1].d).map(v => v[1]) };
  const dir8 = i => ['北', '東北', '東', '東南', '南', '西南', '西', '西北'][Math.round(((Math.atan2(i.x - SITE.x, -(i.z - SITE.z)) * 180 / Math.PI + 360) % 360) / 45) % 8];
  const dist = i => i.d < 25 ? '' : `雄鋒${dir8(i)}方 ` + (i.d < 1000 ? Math.round(i.d / 10) * 10 + ' m' : (i.d / 1000).toFixed(1) + ' km');
  /* ---- 高度格網：15 m 一格，記最高的樓 ---- */
  const CS = 15, key = (x, z) => (Math.floor(x / CS) + 4096) * 8192 + Math.floor(z / CS) + 4096; let grid = null, own = null, box = [], pol = [], gk = '', self = null;
  const put = (x, z, h, f) => { const k = key(x, z); if (h > (grid.get(k) || 0)) { grid.set(k, h); if (f) own.set(k, f); else own.delete(k) } };
  const gh = (x, z) => { const k = key(x, z); return self && own.get(k) === self ? 0 : grid.get(k) };   /* self＝自己這棟，從窗戶往外看時不算遮擋 */
  const poly = (f, h) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const q = []; for (let i = 0; i < f.length; i += 2) { a = Math.min(a, f[i]); c = Math.max(c, f[i]); b = Math.min(b, f[i + 1]); d = Math.max(d, f[i + 1]); q.push([f[i], f[i + 1]]); put(f[i], f[i + 1], h, f) } pol.push([(a + c) / 2, (b + d) / 2, Math.hypot(c - a, d - b) / 2, f, h]); for (let x = a + 3; x < c; x += 7) for (let z = b + 3; z < d; z += 7) if (inPoly(x, z, q)) put(x, z, h, f) };
  const rect = (x, z, w, d, a, h) => { if (Math.abs(x) < 2800 && Math.abs(z) < 2800) box.push([x, z, w, d, a, h]); const c = Math.cos(a), s = Math.sin(a), n = Math.ceil(w / 12), m = Math.ceil(d / 12); for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = (i / n - .5) * w, v = (j / m - .5) * d; put(x + u * c - v * s, z + u * s + v * c, h) } };
  function build() {
    const k = [JN.todo.visible, JN.d8.solid.visible].join(); if (grid && gk === k) return; gk = k; grid = new Map(); own = new Map(); box = []; pol = [];
    CITYDATA.N.forEach(q => poly(q.slice(2), q[0])); CITYDATA.F.forEach(q => rect(q[0], q[1], q[2], q[3], q[4] * Math.PI / 180, q[5]));
    const b = atob(CITYFAR.B), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const v = new DataView(u.buffer); for (let i = 0; i < u.length; i += 8) rect(v.getInt16(i, true), v.getInt16(i + 2, true), u[i + 4], u[i + 5], u[i + 6] * Math.PI / 180, u[i + 7]);
    const todo = s => s !== '已完工'; D.B.forEach(q => { const p = D.P[q[0]]; if (/^帝景8號/.test(p[0]) ? JN.d8.solid.visible : JN.todo.visible || !todo(p[1])) poly(q[3], q[1] + (/^帝景8號/.test(p[0]) ? 9 : 4)) });   /* 資料樓高不含屋突：帝景8 計畫書寫屋突 9 m，其他抓 4 m */
    items.forEach(i => { if (i.k !== 'p' && !D.P.some(p => p[0] === i.n)) i.b.forEach(q => poly(q[0], q[1])) })
  }
  /* ---- 屋頂邊緣站位與視線 ---- */
  function eye(f, h, a) { const [cx, cz] = cen(f), dx = Math.sin(a), dz = -Math.cos(a); let t = 0; for (let i = 0; i < f.length; i += 2) { const j = (i + 2) % f.length, ex = f[j] - f[i], ez = f[j + 1] - f[i + 1], det = ex * dz - ez * dx; if (Math.abs(det) < 1e-6) continue; const wx = f[i] - cx, wz = f[i + 1] - cz, r = (ex * wz - ez * wx) / det, s = (dx * wz - dz * wx) / det; if (s >= -.001 && s <= 1.001 && r > t) t = r } return [cx + dx * (t + 4), h + 2.2, cz + dz * (t + 4)] }
  const WB = CITYFAR.W.map(p => { const r = p[0], q = []; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < r.length; i += 2) { q.push([r[i], r[i + 1]]); a = Math.min(a, r[i]); c = Math.max(c, r[i]); b = Math.min(b, r[i + 1]); d = Math.max(d, r[i + 1]) } return [a, b, c, d, q] });
  const wet = (x, z) => WB.some(w => x > w[0] && x < w[2] && z > w[1] && z < w[3] && inPoly(x, z, w[4]));
  /* 沿方位 a 往外走：回傳看得到的河面量（近處河面佔視角大，權重高） */
  function river(e, a) { const dx = Math.sin(a), dz = -Math.cos(a); let mx = -9, s = 0; for (let r = 12; r < 4200; r += r < 900 ? 12 : 40) { const x = e[0] + dx * r, z = e[2] + dz * r, g = -e[1] / r; if (g > mx && wet(x, z)) s += (r < 900 ? 12 : 40) / (r + 150); const h = gh(x, z); if (h) mx = Math.max(mx, (h - e[1]) / r) } return s }
  /* 目標頂端以下露出多少（0–1） */
  function seen(e, x, z, h, hw) { const L = Math.hypot(x - e[0], z - e[2]); let ok = 0; for (const o of [-.6, 0, .6]) { const a = Math.atan2(x - e[0], -(z - e[2])) + Math.atan2(o * hw, L), dx = Math.sin(a), dz = -Math.cos(a); let mx = -9; for (let r = 12; r < L - hw - 25; r += 12) { const q = gh(e[0] + dx * r, e[2] + dz * r); if (q) mx = Math.max(mx, (q - e[1]) / r) } const top = (h - e[1]) / L, bot = -e[1] / L; ok += Math.max(0, Math.min(1, (top - mx) / (top - bot))) } return ok / 3 }
  const CT = [['台北 101', () => [T101[0], T101[1], 500, 28]], ['台北雙星', () => [(TW_D1[0] + TW_C1[0]) / 2, (TW_D1[1] + TW_C1[1]) / 2, 345, 60]], ['新板特區', () => { const [x, z] = GEO(25.0135, 121.4648); return [x, z, 200, 130] }], ['三重新莊', () => { const [x, z] = GEO(25.0605, 121.4585); return [x, z, 185, 200] }]];
  function analyse(i) {
    build(); if (i.r && i.rk === gk) return; i.rk = gk; let best = null;
    for (const [f, h] of i.b) { const s = []; for (let k = 0; k < 48; k++) { const a = k * Math.PI / 24; s.push(river(eye(f, h, a), a)) } for (let k = 0; k < 48; k++) { const v = s[k] * 2 + (s[(k + 1) % 48] + s[(k + 47) % 48]) * 1.5 + s[(k + 2) % 48] + s[(k + 46) % 48]; if (!best || v > best.v) best = { v, a: k * Math.PI / 24, f, h } } }
    i.r = best;
    i.c = CT.map(([n, g]) => { const [x, z, h, w] = g(); if (Math.hypot(x - i.x, z - i.z) < 450) return null; let b = null; for (const [f, H] of i.b) { const c = cen(f), a = Math.atan2(x - c[0], -(z - c[1])), e = eye(f, H, a), s = seen(e, x, z, h, w); if (!b || s > b.s) b = { n, s, e, x, z, h } } return b }).filter(Boolean)
  }
  /* ---- 窗外視野（Sean 2026/12/23：任選建案、樓層、朝向） ----
     站位：該面最外側的牆中間、離牆 2.5 m（避開陽台與外牆線條）；前方距離用建物實際輪廓算，不用格網 */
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
    const i = st.cur, b = i.b[W.bi], F = b[2]; W.f = Math.max(F.f0, Math.min(F.n, W.f)); const w = i.w[W.bi][W.fi], y = eyeY(F, W.f), q = FP([w.x, y, w.z], [w.x + Math.sin(w.a) * 100, y - 4, w.z - Math.cos(w.a) * 100]); q.zoom = 1; lift(q, .4);
    if (slide && curK === 'bld' && !anim) { const d = y - V.bld.p[1]; cam.position.y += d; ctl.target.y += d; V.bld = q }   /* 換樓層：直接升降，保留目前轉到的方向 */
    else { if (typeof closeTogM === 'function') closeTogM(); V.bld = q; go('bld') }
    if (mk) mk.visible = false; if (lab) lab.mx = 0; hideBlocked([w.x, y, w.z], b[0]); ui('')
  }
  /* 窗外視野時，被樓擋住的地方不放標籤，免得以為看得到 */
  function hideBlocked(e, f) { self = f; for (const l of L) { const dx = l.p.x - e[0], dz = l.p.z - e[2], D = Math.hypot(dx, dz); let b = false; for (let r = 12; r < D - 45 && !b; r += 12) { const h = gh(e[0] + dx * r / D, e[2] + dz * r / D); if (h && h > e[1] + (l.p.y - e[1]) * r / D) b = true } l.blk = b } self = null; LK = null }
  const bnm = (i, k) => { if (i.b.length < 2) return ''; const n = i.b.map(q => { const c = cen(q[0]); return Math.hypot(c[0] - i.cx, c[1] - i.cz) < 6 ? '中' : CD8(Math.atan2(c[0] - i.cx, -(c[1] - i.cz))) }); return n.filter(q => q === n[k]).length > 1 ? n[k] + '側' + (n.slice(0, k).filter(q => q === n[k]).length + 1) : n[k] + '棟' };
  /* ---- 標示：輪廓金框＋標籤 ---- */
  let mk = null, lab = null; const gold = new T.MeshBasicMaterial({ color: 0xffc23d, toneMapped: false, fog: false });
  const unmark = () => { if (mk) { S.remove(mk); mk.geometry.dispose(); mk = null } if (lab) { lab.d.remove(); const k = L.indexOf(lab); if (k >= 0) L.splice(k, 1); lab = null } };
  function mark(i) {
    unmark(); const o = { pos: [], nor: [], col: [] }, c = new T.Color(1, 1, 1), t = i.k === 'p' ? 1.6 : Math.min(2.4, .7 + i.d / 2500);
    for (const [f, h] of i.b) for (const y of i.k === 'p' ? [1] : [h + .6, .8]) JNF.edges(f).forEach(e => JNF.obox(o, e.mx + e.nx * t * .6, y, e.mz + e.nz * t * .6, e.ux, e.uz, e.L + t * 1.6, t, t, c));
    mk = new T.Mesh(JN.mk(o.pos, o.nor, null, null), gold); S.add(mk);
    if (i === items[0]) return;   /* 雄鋒本來就有金色主標籤 */
    const d = document.createElement('div'); d.className = 'lbl hit'; d.textContent = '📍 ' + i.n; d.style.setProperty('--L', '23px'); d.style.setProperty('--a', '30deg'); hud.appendChild(d); lab = { d, p: new T.Vector3(i.x, i.h + 6, i.z), mx: 1e9, gap: 20, dx: 12, pri: 9 }; L.push(lab)
  }
  /* ---- 視角 ---- */
  function outside(i) {
    build(); const por = view.clientWidth < view.clientHeight, wd = Math.max(...i.b.map(([f]) => Math.max(...f.map((v, k) => k % 2 ? Math.abs(v - i.z) : Math.abs(v - i.x))))), park = i.k === 'p';
    const R = park ? Math.max(120, wd * (por ? 3.4 : 2.4)) : Math.max(i.h * (por ? 1.75 : 2), wd * (por ? 4.2 : 2.6), 60) + 25, y = park ? R * .75 : i.h * .8 + 14, ty = park ? 0 : i.h * .5;
    let b = null; for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, px = i.x + Math.sin(a) * R, pz = i.z - Math.cos(a) * R; let s = 0;
      for (const q of park ? [1] : [.15, .45, .75, .95]) { const h1 = i.h * q; for (let r = wd + 18; r < R; r += 9) { const g = grid.get(key(i.x + Math.sin(a) * r, i.z - Math.cos(a) * r)); if (g && g > h1 + (y - h1) * r / R) { s += q > .5 ? 3 : 1; break } } }
      const g0 = grid.get(key(px, pz)); if (g0 && g0 > y - 6) s += 8; s += .5 * Math.abs(Math.sin((a - 3.6) / 2)); if (!b || s < b.s) b = { s, px, pz } }   /* 沒差時偏好從西南側看，背景是河和台北 */
    return lift({ p: [b.px, y, b.pz], t: [i.x, ty, i.z], zoom: 1 }, por ? .45 : .48)
  }
  /* 把目標往上移，避開下方面板：k＝目標在畫面的高度（0 上緣、.5 正中） */
  const lift = (q, k) => { const [x, y, z] = q.p, dx = q.t[0] - x, dz = q.t[2] - z, L = Math.hypot(dx, dz), half = Math.atan(Math.tan(cam.fov * Math.PI / 360) / q.zoom), a = Math.atan2(q.t[1] - y, L) - Math.atan((1 - 2 * k) * Math.tan(half)); q.t = [q.t[0], y + Math.tan(a) * L, q.t[2]]; return q };
  function show(v, n) {
    const i = st.cur; if (!i) return; st.view = v; if (v === 'win') { winInit(i); winGo(false); return } for (const l of L) l.blk = false; let q, msg = '';
    if (v === 'out') { q = outside(i); msg = [i.s, i.k === 'p' ? '' : `高約 ${Math.round(i.h)} m`, dist(i)].filter(Boolean).join('・') }
    else {
      analyse(i);
      if (v === 'riv') { const r = i.r, e = eye(r.f, r.h, r.a), dx = Math.sin(r.a), dz = -Math.cos(r.a); q = FP(e, [e[0] + dx * 100, e[1] - 5, e[2] + dz * 100]); q.zoom = 1; lift(q, .4); msg = r.v < .12 ? '周圍的樓擋住了，這個方向只看得到一點點或看不到河面' : `朝${CD8(r.a)}，河面${r.v > 2.2 ? '開闊' : r.v > .8 ? '看得到一段' : '只露出一小段'}` }
      else { const c = i.c.find(o => o.n === n) || [...i.c].sort((a, b) => (b.s > .3) - (a.s > .3) || CT.findIndex(t => t[0] === a.n) - CT.findIndex(t => t[0] === b.n))[0]; st.tgt = c.n; const far = Math.hypot(c.x - c.e[0], c.z - c.e[2]); q = FP(c.e, [c.x, c.h * .45, c.z]); q.zoom = Math.max(1, Math.min(2.4, far / 3200)); lift(q, .4); msg = `${(far / 1000).toFixed(1)} km，${c.s > .75 ? '幾乎沒有遮擋' : c.s > .3 ? '看得到上半部' : c.s > .04 ? '只露出頂端' : '被前面的樓擋住'}` }
      msg += '（模擬，樓高為推估）'
    }
    if (typeof closeTogM === 'function') closeTogM(); V.bld = q; go('bld'); if (mk) mk.visible = v === 'out'; if (lab) { lab.mx = v === 'out' ? 1e9 : 0 }
    ui(msg)
  }
  const CD8 = a => ['北', '東北', '東', '東南', '南', '西南', '西', '西北'][Math.round((((a * 180 / Math.PI) + 360) % 360) / 45) % 8];
  /* ---- 介面 ---- */
  const fp = $('findp'), bp = $('bldp'), inp = $('find-q'), ls = $('find-l');
  function ui(msg) {
    const i = st.cur; $('bld-t').textContent = '📍 ' + i.n; { const w = st.view === 'win', p = w ? winInfo(i) : [msg]; $('bld-info').textContent = p.join('\n') } bp.querySelectorAll('[data-bv]').forEach(b => { b.classList.toggle('on', b.dataset.bv === st.view); b.hidden = i.k === 'p' && b.dataset.bv !== 'out' || b.dataset.bv === 'win' && !i.b[0][2] });
    bp.querySelector('.chips').hidden = i.k === 'p';   /* 學校、公園只有外觀，不用切換列 */
    $('bld-w').hidden = $('bw-n').hidden = st.view !== 'win'; if (st.view === 'win') winUi(i);
    const t = $('bld-c'); t.textContent = ''; t.hidden = st.view !== 'city'; if (st.view === 'city') i.c.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c.n + (c.s > .04 ? '' : '（擋住）'); b.dataset.bt = c.n; b.classList.toggle('on', c.n === st.tgt); t.appendChild(b) })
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
  function list() {
    const r0 = search(inp.value).slice(0, 80), rec = nz(inp.value) ? [] : hist.map(n => items.find(i => i.n === n)), r = [...rec, ...r0.filter(i => !rec.includes(i))]; ls.textContent = '';
    if (!r.length) { const p = document.createElement('p'); p.textContent = '找不到。可以只打一兩個字，例如「新濠」「帝景」「101」。'; ls.appendChild(p); return }
    r.forEach((i, k) => { if (rec.length && k === 0) head('最近搜尋', true); if (rec.length && k === rec.length) head('全部建案（由近到遠）'); const b = document.createElement('button'), a = document.createElement('b'), s = document.createElement('span'); b.type = 'button'; a.textContent = i.n; s.textContent = [i.s, dist(i)].filter(Boolean).join('・'); b.append(a, s); b.addEventListener('click', () => pick(i)); ls.appendChild(b) }); ls.scrollTop = 0
  }
  function open() { if (typeof closeTogM === 'function') closeTogM(); if (MODE !== 'full') setMode('full'); if (curT === 'a7') tab('nbh'); fp.hidden = false; inp.value = ''; list(); inp.focus({ preventScroll: true }) }
  function pick(i, quiet) { fp.hidden = true; inp.blur(); if (typeof MYHOME !== 'undefined' && MYHOME.state.on) MYHOME.exit(); if (/興建|預售|規劃/.test(i.s) && !JN.todo.visible && i.k !== 'p') $('v-jn').click(); st.cur = i; if (!quiet) histSave([i.n, ...hist.filter(n => n !== i.n)].slice(0, 8)); other(); mark(i); show('out'); if (!raf) { raf = 1; follow() } }
  /* 按 ✕ 只收起卡片與金框，鏡頭留在原地（Sean 2026/12/23） */
  function close() { unmark(); st.cur = null; bp.hidden = true; other() }
  /* 看其他建案時用簡單介面（Sean 2026/12/23）：只留建案卡，雄鋒專屬的模式、分頁、戶別、下方資料都收起來；按「回僑蓮雄鋒」才恢復。
     這時按 ✕ 是把卡片縮成一顆小標籤 */
  function other() { const on = !!st.cur && st.cur !== items[0]; if (document.body.classList.contains('other') !== on) { document.body.classList.toggle('other', on); if (on) window.scrollTo(0, 0); requestAnimationFrame(() => size()) } $('bldmin-t').textContent = st.cur ? st.cur.n : '' }
  $('backb').addEventListener('click', () => { close(); fp.hidden = true; for (const l of L) l.blk = false; tab('ext'); go('hero') });
  $('bldmin').addEventListener('click', () => { if (curK === 'bld') { sheetOff = false; sheetSync() } else show(st.view) });
  /* 面板跟著視角顯示：切到別的視角就收起，金框保留到按 ✕ */
  let raf = 0;
  function follow() { if (!st.cur) { raf = 0; $('bldmin').hidden = true; return } requestAnimationFrame(follow); sheetPos(bp, 'bld'); { const m = $('bldmin'), h = st.cur === items[0] || !bp.hidden; if (m.hidden !== h) m.hidden = h } if (curK !== 'bld' && mk && !mk.visible) { mk.visible = true; if (lab) lab.mx = 1e9 } }
  view.appendChild(bp); view.appendChild(fp);
  $('v-find').addEventListener('click', () => { if (fp.hidden) open(); else fp.hidden = true }); $('find-x').addEventListener('click', () => { fp.hidden = true; inp.blur() });
  inp.addEventListener('input', list); inp.addEventListener('keydown', e => { if (e.isComposing) return; if (e.key === 'Enter') { const r = search(inp.value)[0]; if (r) pick(r) } else if (e.key === 'Escape') fp.hidden = true });
  for (const e of [fp, bp]) for (const t of ['pointerdown', 'wheel', 'touchstart']) e.addEventListener(t, q => q.stopPropagation(), { passive: true });
  bp.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.bv) show(b.dataset.bv); else if (b.id === 'bw-dn' || b.id === 'bw-up') { W.f += b.id === 'bw-up' ? 1 : -1; winGo(true) } else if (b.dataset.wd) { W.fi = +b.dataset.wd; winGo(false) } else if (b.dataset.bt) show('city', b.dataset.bt); else if (b.id === 'bld-x') { if (st.cur === items[0]) close(); sheetOff = true; sheetSync() } else if (b.id === 'bld-f') open() });
  $('bw-s').addEventListener('input', e => { W.f = +e.target.value; winGo(true) }); $('bw-f').addEventListener('change', e => { W.f = +e.target.value; winGo(true) });
  $('bw-b').addEventListener('change', e => { const i = st.cur, a = i.w[W.bi][W.fi].a; W.bi = +e.target.value; const n = i.w[W.bi]; W.fi = n.reduce((m, w, k) => Math.cos(w.a - a) > Math.cos(n[m].a - a) ? k : m, 0); winGo(false) });
  /* 點畫面上的標籤＝搜尋那一棟（Sean 2026/12/23），條件是屋頂看得到河景或市景。標籤本身不攔觸控，拖曳仍可從標籤上開始 */
  const ofLabel = l => { if (l.d.classList.contains('hit')) return null; if (l.d.classList.contains('main')) return items[0]; const t = l.d.textContent.trim(); let b = null; for (const i of items) if (i.k !== 'p' && Math.hypot(l.p.x - i.x, l.p.z - i.z) < 90 && t.startsWith(i.n) && (!b || i.n.length > b.n.length)) b = i; return b };
  /* 原本沒有標籤的建案補上（靠近 700 m 內才顯示），才點得到 */
  { const had = new Set(L.map(ofLabel)); for (const i of items) if (i.k === 'b' && !had.has(i)) { const d = document.createElement('div'), un = !/已完工/.test(i.s); d.className = 'lbl ' + (un ? 'jn' : 'jnb'); d.textContent = i.n + (un ? `（${i.s}）` : ''); d.style.setProperty('--L', '17px'); d.style.setProperty('--a', '30deg'); hud.appendChild(d); L.push({ d, p: new T.Vector3(i.x, i.h + 5, i.z), mx: 700, gap: 15, dx: 9 }) } }
  const hasView = i => { analyse(i); return i.r.v >= .12 || i.c.some(c => c.s > .3) };
  { let d = null; const cv = R.domElement;
    cv.addEventListener('pointerdown', e => { d = e.isPrimary ? [e.clientX, e.clientY, performance.now()] : null });
    cv.addEventListener('pointerup', e => {
      if (!d || !e.isPrimary || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 8 || performance.now() - d[2] > 450 || MODE !== 'full' || isI(curK) || HQ.on || HQ.pano || hud.style.display === 'none') return;
      let hit = null, m = 1e9; for (const l of L) { if (l.d.style.display === 'none' || l.room) continue; const r = l.d.getBoundingClientRect(); if (!r.width || getComputedStyle(l.d).visibility === 'hidden') continue; const o = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (o < 9 && o < m) { m = o; hit = l } }
      const i = hit && ofLabel(hit); if (!i || i === st.cur && curK === 'bld' && st.view === 'out') return;
      if (hasView(i)) { fp.hidden = true; pick(i) } else window.__share.toast('這棟屋頂沒有河景或市景')
    }) }
  /* 分享連結用：建案代碼＝名稱雜湊（清單增減不影響舊連結），視角＝out／riv／city.第幾個目標／win.棟.面.樓 */
  const hs = n => { let h = 2166136261; for (const c of n) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h >>> 0).toString(36) };
  const code = () => { const i = st.cur; return i && curK === 'bld' ? [hs(i.n), st.view === 'win' ? `win.${W.bi}.${W.fi}.${W.f}` : st.view === 'city' ? 'city.' + CT.findIndex(c => c[0] === st.tgt) : st.view] : null };
  function restore(c, w) {
    const i = items.find(q => hs(q.n) === c); if (!i) return false; pick(i, true); const a = w.split('.'), n = a.slice(1).map(Number);
    if (a[0] === 'win' && i.b[0][2]) { winInit(i); if (i.b[n[0]] && i.w[n[0]][n[1]]) { W.bi = n[0]; W.fi = n[1]; W.f = n[2] || W.f } show('win') } else if (i.k !== 'p' && a[0] === 'riv') show('riv'); else if (i.k !== 'p' && a[0] === 'city') show('city', (CT[n[0]] || [])[0]); return true
  }
  const title = () => { const i = st.cur; if (!i || curK !== 'bld') return ''; return i.n + (st.view === 'win' ? ` ${W.f}F 朝${CD8(i.w[W.bi][W.fi].a)}窗外` : st.view === 'riv' ? '・頂樓河景' : st.view === 'city' ? '・頂樓看' + st.tgt : i.k === 'b' ? '・外觀' : '') };
  return { ofLabel, hasView, code, restore, title, items, search, pick, show, W, get state() { return st } }
})();
