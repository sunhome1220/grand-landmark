// 搜尋：河景／市景／窗外／拍月亮夕陽／101 觀景台的視角
(() => {
  const { st, cen, items, mine0, dist, key, gh, hidden, build, eye, spot, rmM, drop, railOn, roomOn, hideOwn, showOwn, indoor } = FINDX;
  Object.assign(FINDX, { outside, analyse, winInit, winInfo, winGo, mark, show });
  const WB = CITYFAR.W.map(p => { const r = p[0], q = []; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < r.length; i += 2) { q.push([r[i], r[i + 1]]); a = Math.min(a, r[i]); c = Math.max(c, r[i]); b = Math.min(b, r[i + 1]); d = Math.max(d, r[i + 1]) } return [a, b, c, d, q] });
  const wet = (x, z) => WB.some(w => x > w[0] && x < w[2] && z > w[1] && z < w[3] && inPoly(x, z, w[4]));
  /* 沿方位 a 往外走：回傳看得到的河面量（近處河面佔視角大，權重高） */
  function river(e, a) { const dx = Math.sin(a), dz = -Math.cos(a); let mx = -9, s = 0; for (let r = 12; r < 4200; r += r < 900 ? 12 : 40) { const x = e[0] + dx * r, z = e[2] + dz * r, g = -e[1] / r; if (g > mx && wet(x, z)) s += (r < 900 ? 12 : 40) / (r + 150); const h = gh(x, z); if (h) mx = Math.max(mx, (h - e[1]) / r) } return s }
  /* 目標頂端以下露出多少（0–1） */
  function seen(e, x, z, h, hw) { const L = Math.hypot(x - e[0], z - e[2]); let ok = 0; for (const o of [-.6, 0, .6]) { const a = Math.atan2(x - e[0], -(z - e[2])) + Math.atan2(o * hw, L), dx = Math.sin(a), dz = -Math.cos(a); let mx = -9; for (let r = 12; r < L - hw - 25; r += 12) { const q = gh(e[0] + dx * r, e[2] + dz * r); if (q) mx = Math.max(mx, (q - e[1]) / r) } const top = (h - e[1]) / L, bot = -e[1] / L; ok += Math.max(0, Math.min(1, (top - mx) / (top - bot))) } return ok / 3 }
  const CT = [['台北 101', () => [T101[0], T101[1], 500, 28]], ['台北雙星', () => [(TW_D1[0] + TW_C1[0]) / 2, (TW_D1[1] + TW_C1[1]) / 2, 345, 60]], ['新板特區', () => { const [x, z] = GEO(25.0135, 121.4648); return [x, z, 200, 130] }], ['三重新莊', () => { const [x, z] = GEO(25.0605, 121.4585); return [x, z, 185, 200] }], ['僑蓮雄鋒', () => [SITE.x, SITE.z, 118, 17]]];
  function analyse(i) {
    build(); if (i.r && i.rk === FINDX.gk) return; i.rk = FINDX.gk; let best = null;
    for (const [f, h] of i.b) { FINDX.self = f; const s = []; for (let k = 0; k < 48; k++) { const a = k * Math.PI / 24; s.push(river(eye(f, h, a), a)) } for (let k = 0; k < 48; k++) { const v = s[k] * 2 + (s[(k + 1) % 48] + s[(k + 47) % 48]) * 1.5 + s[(k + 2) % 48] + s[(k + 46) % 48]; if (!best || v > best.v) best = { v, a: k * Math.PI / 24, f, h } } }
    i.r = best;
    i.c = CT.map(([n, g]) => { const [x, z, h, w] = g(); if (Math.hypot(x - i.x, z - i.z) < 450) return null; let b = null; for (const [f, H] of i.b) { const c = cen(f), a = Math.atan2(x - c[0], -(z - c[1])), e = eye(f, H, a); FINDX.self = f; const s = seen(e, x, z, h, w); if (!b || s > b.s) b = { n, s, e, x, z, h, f, H, a } } return b }).filter(Boolean); FINDX.self = null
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
    const N = 21, out = Array.from({ length: N }, () => []), cand = FINDX.pol.filter(p => p[3] !== b[0] && Math.hypot(p[0] - w.x, p[1] - w.z) < RG + p[2]).map(p => [p[3], p[4]]);
    for (const q of FINDX.box) if (Math.hypot(q[0] - w.x, q[1] - w.z) < RG + 60) { const c = Math.cos(q[4]), s = Math.sin(q[4]), f = []; for (const [u, v] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) f.push(q[0] + u * q[2] * c - v * q[3] * s, q[1] + u * q[2] * s + v * q[3] * c); cand.push([f, q[5]]) }
    for (let i = 0; i < N; i++) { const a = w.a + (i - 10) * Math.PI / 36, dx = Math.sin(a), dz = -Math.cos(a); for (const [f, h] of cand) { let t = 1e9; for (let j = 0; j < f.length; j += 2) { const k = (j + 2) % f.length; t = Math.min(t, hit(w.x, w.z, dx, dz, f[j], f[j + 1], f[k], f[k + 1])) } if (t < RG) out[i].push([t, h]) } }
    return out
  }
  /* 高度 y 時：正前方 ±15° 最近一棟高過視線的距離、±50° 內沒被擋的比例 */
  const block = (R, y) => { let d = 1e9, o = 0; R.forEach((r, i) => { let m = 1e9; for (const [t, h] of r) if (h > y && t < m) m = t; if (m > 1e8) o++; if (Math.abs(i - 10) <= 3) d = Math.min(d, m) }); return { d, o: o / R.length } };
  const LM = [...CT, ['觀音山', () => { const [x, z] = GEO(25.1358, 121.4263); return [x, z, 600, 700] }], ['大屯山系', () => { const [x, z] = GEO(25.1763, 121.5221); return [x, z, 1080, 1500] }]];
  const W = { bi: 0, fi: 0, f: 0 };
  function winInit(i) {
    build(); if (i.wk !== FINDX.gk) { i.w = i.b.map(b => faces(b).map(w => Object.assign(w, { R: around(b, w) }))); i.wk = FINDX.gk }
    if (st.wi === i) return; st.wi = i; let best = -1; const F = i.b[0][2]; W.bi = 0; W.f = i === items[0] ? UF : Math.max(F.f0, Math.round(F.n * .6)); i.w[0].forEach((w, k) => { const e = [w.x, eyeY(F, W.f), w.z], q = block(w.R, e[1]); FINDX.self = i.b[0][0]; const v = q.o + Math.min(1, river(e, w.a)) * .3; FINDX.self = null; if (v > best) { best = v; W.fi = k } }); if (i === items[0]) { const a = /東南/.test(UNITS[UU][3]) ? 2.25 : 5.39; W.fi = i.w[0].reduce((m, w, k) => Math.cos(w.a - a) > Math.cos(i.w[0][m].a - a) ? k : m, 0) }   /* 雄鋒：從目前選的樓層與那一戶的朝向開始 */
  }
  function winInfo(i) {
    const b = i.b[W.bi], F = b[2], w = i.w[W.bi][W.fi], y = eyeY(F, W.f), e = [w.x, y, w.z], q = block(w.R, y), see = []; FINDX.self = b[0];
    let rv = 0; for (let k = -4; k <= 4; k++) rv += river(e, w.a + k * Math.PI / 18) / 9; if (rv > .06) see.push(rv > .5 ? '河景' : '一小段河');
    for (const [n, g] of LM) { const [x, z, h, hw] = g(), a = Math.atan2(x - e[0], -(z - e[2])); if (Math.hypot(x - e[0], z - e[2]) > 450 && Math.cos(a - w.a) > .55 && seen(e, x, z, h, hw) > .3) see.push(n) } FINDX.self = null;
    let up = 0; if (q.o < .8) for (let f = W.f + 1; f <= F.n; f++) if (block(w.R, eyeY(F, f)).o >= .8) { up = f; break }
    return [`離地約 ${Math.round(y)} m・` + (q.d < RG ? `正前方約 ${Math.max(5, Math.round(q.d / 5) * 5)} m 有樓擋住` : q.o >= .8 ? `前方 ${RG} m 內開闊` : '正前方沒擋，側邊有樓'), (up ? `約 ${up}F 以上才開闊` : q.o < .8 ? '到頂樓仍有遮擋' : '') + (see.length ? (q.o < .8 ? '・' : '') + '看得到：' + see.slice(0, 4).join('、') : '')].filter(Boolean)
  }
  function winGo(slide) {
    const i = st.cur, b = i.b[W.bi], F = b[2]; W.f = Math.max(F.f0, Math.min(F.n, W.f)); const w = i.w[W.bi][W.fi], y = eyeY(F, W.f), sx = Math.sin(w.a), sz = -Math.cos(w.a), q = FP([w.x - sx * 4.4, y, w.z - sz * 4.4], [w.x + sx * 100, y - 4, w.z + sz * 100]); q.zoom = 1; lift(q, .4);
    if (slide && curK === 'bld' && !anim) { const d = y - V.bld.p[1]; cam.position.y += d; ctl.target.y += d; V.bld = q }   /* 換樓層：直接升降，保留目前轉到的方向 */
    else { if (typeof closeTogM === 'function') closeTogM(); V.bld = q; go('bld') }
    if (i === items[0]) { showOwn(); tower.visible = false } else hideOwn(b[0], b[1]); roomOn(w.x - sx * 2.6, y - 1.5, w.z - sz * 2.6, w.a);
    if (FINDX.mk) FINDX.mk.visible = false; if (FINDX.lab) FINDX.lab.mx = 0; hideBlocked([w.x, y, w.z], b[0]); FINDX.ui('')
  }
  /* 窗外視野時，被樓擋住的地方不放標籤，免得以為看得到 */
  function hideBlocked(e, f) { FINDX.self = f; for (const l of L) { const dx = l.p.x - e[0], dz = l.p.z - e[2], D = Math.hypot(dx, dz); let b = false; for (let r = 12; r < D - 45 && !b; r += 12) { const h = gh(e[0] + dx * r / D, e[2] + dz * r / D); if (h && h > e[1] + (l.p.y - e[1]) * r / D) b = true } l.blk = b } FINDX.self = null; LK = null }
  const bnm = (i, k) => { if (i.b.length < 2) return ''; if (i.bn) return i.bn[k]; const n = i.b.map(q => { const c = cen(q[0]); return Math.hypot(c[0] - i.cx, c[1] - i.cz) < 6 ? '中' : CD8(Math.atan2(c[0] - i.cx, -(c[1] - i.cz))) }); return n.filter(q => q === n[k]).length > 1 ? n[k] + '側' + (n.slice(0, k).filter(q => q === n[k]).length + 1) : n[k] + '棟' };
  /* ---- 標示：選到時一道柔光沿外牆由下往上掃過，之後只在地面留一圈淡淡的光暈＋標籤（Sean 2026/12/23：「選取時的方框很醜」） ---- */
  FINDX.mk = null, FINDX.lab = null; let mkT = 0, twin = null; const glow = new T.MeshBasicMaterial({ color: 0xffb93a, vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), beam = glow.clone();
  const unmark = () => { cancelAnimationFrame(mkT); if (FINDX.mk) { S.remove(FINDX.mk); FINDX.mk.traverse(m => m.geometry && m.geometry.dispose()); FINDX.mk = null } if (FINDX.lab) { FINDX.lab.d.remove(); const k = L.indexOf(FINDX.lab); if (k >= 0) L.splice(k, 1); FINDX.lab = null } if (twin) { twin[0].mx = twin[1]; twin = null } };
  /* 輪廓往外推 w：各角沿角平分線（尖角限制長度），凹角也適用 */
  function grow(f, w) { const n = f.length / 2; let A = 0; for (let k = 0; k < n; k++) { const j = (k + 1) % n; A += f[2 * k] * f[2 * j + 1] - f[2 * j] * f[2 * k + 1] } const s = A > 0 ? 1 : -1, q = []; const nr = (a, b) => { const x = f[2 * b] - f[2 * a], z = f[2 * b + 1] - f[2 * a + 1], l = Math.hypot(x, z) || 1; return [z / l * s, -x / l * s] };
    for (let k = 0; k < n; k++) { const a = nr((k + n - 1) % n, k), b = nr(k, (k + 1) % n); let x = a[0] + b[0], z = a[1] + b[1]; const l2 = Math.max(.7, (x * x + z * z) / 2); x = x / l2 * w; z = z / l2 * w; q.push(f[2 * k] + x, f[2 * k + 1] + z) } return q }
  /* 兩圈輪廓之間的面：a、b＝[輪廓, 高度, 不透明度] */
  function band(P, C, a, b) { const n = a[0].length / 2, v = (q, k) => { P.push(q[0][2 * k], q[1], q[0][2 * k + 1]); C.push(1, 1, 1, q[2]) }; for (let k = 0; k < n; k++) { const j = (k + 1) % n; v(a, k); v(a, j); v(b, j); v(a, k); v(b, j); v(b, k) } }
  const gmesh = (P, C, m) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 4)); const o = new T.Mesh(g, m); o.renderOrder = 6; return o };
  function mark(i) {
    unmark(); FINDX.mk = new T.Group(); S.add(FINDX.mk); const P = [], C = [], P2 = [], C2 = [], park = i.k === 'p', w = park ? 5 : Math.min(20, 7 + i.h * .07), bh = Math.max(9, i.h * .16);
    if (!i.y0 && !i.nm) for (const [f, h] of i.b) { const y = park ? 1 : .45; band(P, C, [f, y, .85], [grow(f, w * .3), y, .42]); band(P, C, [grow(f, w * .3), y, .42], [grow(f, w), y, 0]);
      if (!park) { const g = grow(f, .7), t = h / i.h; band(P2, C2, [g, 0, 0], [g, bh * .75 * t, .55]); band(P2, C2, [g, bh * .75 * t, .55], [g, bh * t, 0]) } }
    const halo = gmesh(P, C, glow); FINDX.mk.add(halo); glow.opacity = 1;
    if (P2.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const up = gmesh(P2, C2, beam), g = FINDX.mk, t0 = performance.now(); FINDX.mk.add(up); const step = () => { if (FINDX.mk !== g) return; const t = (performance.now() - t0) / 1000 - .9; if (t > 1.7) { g.remove(up); up.geometry.dispose(); return } up.visible = t > 0; const k = Math.max(0, t) / 1.7; up.position.y = (1 - (1 - k) ** 2) * i.h; beam.opacity = 1 - k * k * k; mkT = requestAnimationFrame(step) }; step() }
    if (i === items[0]) return;   /* 雄鋒本來就有金色主標籤 */
    const d = document.createElement('div'); d.className = 'lbl hit'; d.textContent = '📍 ' + i.n; if (/興建|預售|規劃|即將/.test(i.s)) { const b = document.createElement('b'), s = document.createElement('i'); b.textContent = d.textContent; s.textContent = i.s; d.textContent = ''; d.append(b, s); d.classList.add('two') } d.style.setProperty('--L', '23px'); d.style.setProperty('--a', '30deg'); hud.appendChild(d); FINDX.lab = { d, p: new T.Vector3(i.x, (i.y0 || 0) + i.h + 6, i.z), mx: 1e9, gap: 20, dx: 12, pri: 9 }; const o = L.find(l => FINDX.ofLabel(l) === i); if (o) { twin = [o, o.mx]; o.mx = 0 } L.push(FINDX.lab)   /* 同一棟原本的標籤先收起 */
  }
  /* ---- 視角 ---- */
  function outside(i) {
    build(); if (i.y0) { const R = i.vd || i.h * 3.2, a = i.va || .6; return lift({ p: [i.x + Math.sin(a) * R, i.y0 + (i.ch || i.h * 1.25), i.z - Math.cos(a) * R], t: [i.x, i.y0 + i.h * .5, i.z], zoom: 1 }, view.clientWidth < view.clientHeight ? .45 : .48) } const por = view.clientWidth < view.clientHeight, wd = Math.max(...i.b.map(([f]) => Math.max(...f.map((v, k) => k % 2 ? Math.abs(v - i.z) : Math.abs(v - i.x))))), park = i.k === 'p';
    const R = park ? Math.max(120, wd * (por ? 3.4 : 2.4)) : Math.max(i.h * (por ? 1.75 : 2), wd * (por ? 4.2 : 2.6), 60) + 25, y = park ? R * .75 : i.h * .8 + 14, ty = park ? 0 : i.h * .5;
    let b = null; for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, px = i.x + Math.sin(a) * R, pz = i.z - Math.cos(a) * R; let s = 0;
      for (const q of park ? [1] : [.15, .45, .75, .95]) { const h1 = i.h * q; for (let r = park ? 14 : wd + 18; r < R; r += 9) { const g = FINDX.grid.get(key(i.x + Math.sin(a) * r, i.z - Math.cos(a) * r)); if (g && g > h1 + (y - h1) * r / R) { s += q > .5 ? 3 : 1; break } } }
      const g0 = FINDX.grid.get(key(px, pz)); if (g0 && g0 > y - 6) s += 8; s += i.va ? 3 * (1 - Math.cos(a - i.va)) : .5 * Math.abs(Math.sin((a - 3.6) / 2)); if (!b || s < b.s) b = { s, px, pz } }   /* 沒差時偏好從西南側看，背景是河和台北 */
    return lift({ p: [b.px, y, b.pz], t: [i.x, ty, i.z], zoom: 1 }, por ? .45 : .48)
  }
  /* 把目標往上移，避開下方面板：k＝目標在畫面的高度（0 上緣、.5 正中） */
  const lift = (q, k) => { const [x, y, z] = q.p, dx = q.t[0] - x, dz = q.t[2] - z, L = Math.hypot(dx, dz), half = Math.atan(Math.tan(cam.fov * Math.PI / 360) / q.zoom), a = Math.atan2(q.t[1] - y, L) - Math.atan((1 - 2 * k) * Math.tan(half)); q.t = [q.t[0], y + Math.tan(a) * L, q.t[2]]; return q };
  function show(v, n) {
    const i = st.cur; if (!i) return; if (i.x > 4200) CITYNEAR.load(true).catch(() => window.__share.toast('台北市區的建物沒載到，請檢查網路')); if (i === T101I && v !== 'out') { obs(OB.f, OB.d); return } if (v === 'deck' && isTw(i)) { twDeck(n != null ? n : TWD.d); return } if (v === 'court' && isNtuh(i)) { ntuhCourt(); return } st.view = v; if (v !== 'out' && i.alt && i.alt.win) i.alt.set(1); if (v !== 'mn') { if (MOON.state.x) MOON.exit() } if (v !== 'sr') { if (SUNSET.state.x) SUNSET.exit() } if (v === 'win') { FINDX.rail = drop(FINDX.rail); winInit(i); winGo(false); return } indoor(); if (mine0(i)) tower.visible = true; for (const l of L) l.blk = false; let q, msg = '';
    if (v === 'out') { q = outside(i); msg = [i.s, i.k === 'p' ? '' : i === T101I ? '高 508 m' : `高約 ${Math.round(i.h)} m`, dist(i)].filter(Boolean).join('・'); const g = JNF.get(i.n, 0); for (const t of [STAGE[i.n], g && g.guess, i.note, i.alt && i.alt.note()]) if (t) msg += '\n' + t }
    else if (v === 'mn' || v === 'sr') { photo(i, v, n); return }
    else {
      analyse(i);
      if (v === 'riv') { const r = i.r, e = spot(i, r.f, r.h, r.a), dx = Math.sin(r.a), dz = -Math.cos(r.a); q = FP(e, [e[0] + dx * 100, e[1] - 5, e[2] + dz * 100]); q.zoom = 1; lift(q, .4); st.rf = [r.f, r.h, i.k === 'b' && i !== items[0]]; msg = r.v < .12 ? '河面被周圍的樓擋住，幾乎看不到' : `河面在${CD8(r.a)}邊，${r.v > 2.2 ? '開闊' : r.v > .8 ? '看得到一段' : '只露出一小段'}` }
      else { const c = i.c.find(o => o.n === n) || [...i.c].sort((a, b) => (b.s > .3) - (a.s > .3) || CT.findIndex(t => t[0] === a.n) - CT.findIndex(t => t[0] === b.n))[0]; st.tgt = c.n; st.rf = [c.f, c.H, i.k === 'b' && i !== items[0]]; const e = spot(i, c.f, c.H, c.a), far = Math.hypot(c.x - e[0], c.z - e[2]); q = FP(e, [c.x, c.h * .45, c.z]); q.zoom = Math.max(1, Math.min(2.4, far / 3200)); lift(q, .4); msg = `${(far / 1000).toFixed(1)} km，${c.s > .75 ? '幾乎沒有遮擋' : c.s > .3 ? '看得到上半部' : c.s > .04 ? '只露出頂端' : '被前面的樓擋住'}` }
      if (i.k === 'b' && i !== items[0]) railOn(v === 'riv' ? i.r.f : i.c.find(o => o.n === st.tgt).f, q.p[1] - 1.65);
      msg += '（模擬，樓高為推估）'; st.dir = ''; if (!st.tip) { st.tip = 1; setTimeout(() => window.__share.toast('點屋頂地面可以走動，拖曳轉頭'), 1800) }
    }
    if (typeof closeTogM === 'function') closeTogM(); V.bld = q; go('bld'); if (FINDX.mk) FINDX.mk.visible = v === 'out'; if (FINDX.lab) { FINDX.lab.mx = v === 'out' ? 1e9 : 0 }
    FINDX.ui(msg)
  }
  /* ---- 月亮與 101、夕陽與河橋（Sean 2026/12/24：「到頂樓時出現這兩個選項」） ---- 算法在 js/phototime.js。n＝選第幾個日期，st.pk＝第幾個時刻 */
  const PT = { mn: { n: 0, k: 1 }, sr: { n: 0, k: 0 } };
  function photo(i, v, n) {
    analyse(i); const o = PT[v]; let e, q, msg, f, h;
    if (!i.ph || i.ph.gk !== FINDX.gk) i.ph = { gk: FINDX.gk }; const fresh = !i.ph[v];
    if (v === 'mn') {
      if (fresh) { let b = null; for (const [F, H] of i.b) { const c = cen(F), a = Math.atan2(T101[0] - c[0], -(T101[1] - c[1])), p = spot(i, F, H, a), r = PHOTO.moon(p, hidden); if (!b || r.vis > b.vis) b = Object.assign(r, { p, f: F, h: H }) } i.ph.mn = b }
      const r = i.ph.mn, E = r.ev; if (fresh && n == null) { o.n = Math.max(0, E.findIndex(q => q.best)); o.k = 1 } else if (n != null) o.n = Math.max(0, Math.min(E.length - 1, n)); e = r.p; f = r.f; h = r.h; const g = E[o.n], a = r.az * Math.PI / 180, km = (r.L / 1000).toFixed(1);
      if (g) { const ms = g.ms + (o.k - 1) * 9e5, m = Object.assign(PHOTO.moonAt(e, ms, r.off), { ms }), sp = Math.max(g.alt, r.alt) + 1.2; q = FP(e, [e[0] + Math.sin(a) * 100, e[1] + Math.tan(sp * .45 * Math.PI / 180) * 100, e[2] - Math.cos(a) * 100]); q.zoom = Math.max(1.4, Math.min(5, 45 / (sp * 2.6))); lift(q, .33); msg = PHOTO.moonText(g) + `\n101 在 ${km} km 外${r.vis > .8 ? '' : '，下半部被樓擋住'}`; MOON.ext(m) }
      else { q = FP(e, [T101[0], 220, T101[1]]); q.zoom = Math.max(1, Math.min(2.4, r.L / 3200)); lift(q, .4); msg = r.tip ? '兩年內月亮不會經過 101 的方向' : `101 在 ${km} km 外，塔尖被前面的樓擋住，從這裡拍不到月亮與 101`; if (MOON.state.x) MOON.exit() }
      if (SUNSET.state.x) SUNSET.exit()
    } else {
      if (fresh) { let b = null; for (const [F, H] of i.b) { let s = 0; FINDX.self = F; for (let a = 242; a <= 298; a += 4) s += river(eye(F, H, a * Math.PI / 180), a * Math.PI / 180); FINDX.self = null; if (!b || s > b.s) b = { s, f: F, h: H } } const p = spot(i, b.f, b.h, 1.5 * Math.PI); FINDX.self = b.f; i.ph.sr = Object.assign(PHOTO.sun(p, hidden, a => river(p, a * Math.PI / 180)), b, { p }); FINDX.self = null }
      const r = i.ph.sr, E = r.opt; if (fresh && n == null) { o.n = 0; o.k = 0 } else if (n != null) o.n = Math.max(0, Math.min(E.length - 1, n)); const g = E[o.n], d = g ? g.q : r.eq, a = d.a * Math.PI / 180, T0 = [0, 1, 2].map(k => PHOTO.sunOff(d, k, r.rg(d.a))); f = r.f; h = r.h; e = i === items[0] ? r.p : spot(i, f, h, a);
      q = FP(e, [e[0] + Math.sin(a) * 100, e[1], e[2] - Math.cos(a) * 100]); q.zoom = g ? 1.7 : 1.2; lift(q, .3); SUNSET.ext(d.m, d.d, T0[o.k][0]);
      msg = g ? `${g.n === '河面最長' ? '對著最長的河面' : '對著' + g.n}：${g.r.join('、')}\n${d.m}/${d.d} 倒影 ${PHOTO.mh(T0[0][1])}・落山 ${PHOTO.mh(T0[1][1])}・藍調 ${PHOTO.mh(T0[2][1])}` : r.blk ? '夕陽方向有河，但太陽落下前就被樓擋住，拍不到夕陽與河' : '全年的夕陽方向（西南到西北）都看不到河面，這裡只有夕陽，沒有河'; if (MOON.state.x) MOON.exit()
    }
    st.rf = [f, h, i.k === 'b' && i !== items[0]]; if (i.k === 'b' && i !== items[0]) railOn(f, q.p[1] - 1.65);
    if (typeof closeTogM === 'function') closeTogM(); V.bld = q; go('bld'); if (FINDX.mk) FINDX.mk.visible = false; if (FINDX.lab) FINDX.lab.mx = 0; FINDX.ui(msg)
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
    FINDX.room = new T.Mesh(JN.mk(o.pos, o.nor, null, o.col), rmM); rmM.color.setScalar(typeof night !== 'undefined' && night ? .3 : 1); S.add(FINDX.room)
  }
  function obsGo() {
    indoor(); for (const l of L) l.blk = false; const [n, g] = OD[OB.d], [tx, tz] = g(), a = Math.atan2(tx - T101[0], -(tz - T101[1])), dx = Math.sin(a), dz = -Math.cos(a), R = OB.f === 89 ? 21.6 : 23.7, y = (OB.f === 89 ? 382 : 391.8) + 1.6, m = Math.max(Math.abs(dx), Math.abs(dz)); let px = dx / m * R, pz = dz / m * R;
    /* 室內：外牆每一面正中央有突出的如意裝飾，往旁邊站開 */
    if (OB.f === 89) { const k = v => (v < 0 ? -1 : 1) * Math.max(11.7, Math.min(16.9, Math.abs(v))); if (Math.abs(dx) > Math.abs(dz)) pz = k(pz); else px = k(px) }
    else { px = Math.max(-R, Math.min(R, px)); pz = Math.max(-R, Math.min(R, pz)); if (Math.abs(dx) > Math.abs(dz)) pz = Math.max(-17, Math.min(17, pz)); else px = Math.max(-17, Math.min(17, px)) }
    const e = [T101[0] + px, y, T101[1] + pz], L2 = Math.hypot(tx - e[0], tz - e[2]), ux = (tx - e[0]) / L2, uz = (tz - e[2]) / L2, q = FP(e, [e[0] + ux * 100, y - 9 / (OD[OB.d][2] || 1), e[2] + uz * 100]); q.zoom = OD[OB.d][2] || 1;
    obsRoom(OB.f); if (typeof closeTogM === 'function') closeTogM(); V.bld = q; go('bld'); if (FINDX.mk) FINDX.mk.visible = false; if (FINDX.lab) FINDX.lab.mx = 0;
    let t = `${OB.f}F ${OB.f === 89 ? '室內，樓面 382' : '戶外，平台 391.8'} m・朝${CD8(Math.atan2(ux, -uz))}`; if (!OB.d) { build(); const v = seen(e, SITE.x, SITE.z, 118, 17); t += `\n雄鋒在 ${(L2 / 1000).toFixed(1)} km 外，${v > .6 ? '看得到整棟' : v > .2 ? '看得到上半部' : v > .03 ? '只露出樓頂' : '被前面的樓擋住'}（模擬）` } FINDX.ui(t)
  }
  const obs = (f, d) => { OB.f = f === 89 ? 89 : 91; if (OD[d]) OB.d = d; st.view = 'obs'; obsGo() };
  /* ---- 台北雙星 10F 空中綠化觀景平台（離地約 45 m） ---- */
  const isTw = i => i && (i.n === '台北雙星 D1' || i.n === '台北雙星 C1');
  const TWD = { d: 0 };
  const TWDD = [
    ['北門廣場', () => [3488, 12, -1496], 1.2],
    ['淡水河夕陽', () => [1800, 15, -1600], 1.1],
    ['台北車站', () => [4071, 28, -1504], 1.2],
    ['台北 101', () => [T101[0], 220, T101[1]], 1.4],
    ['僑蓮雄鋒', () => [SITE.x, 85, SITE.z], 1.5],
    ['中正紀念堂', () => [4138, 25, -527], 1.2]
  ];
  function twDeck(d) {
    const i = st.cur; if (!isTw(i)) return;
    st.view = 'deck';
    TWD.d = Math.max(0, Math.min(TWDD.length - 1, d | 0));
    const [nm, fn, zm] = TWDD[TWD.d], [tx, ty, tz] = fn();
    const a = Math.atan2(tx - i.x, -(tz - i.z));
    const e = [i.x + Math.sin(a) * 46, 45.65, i.z - Math.cos(a) * 46];
    const q = FP(e, [tx, ty, tz]); q.zoom = zm || 1.1; lift(q, .44);
    indoor(); for (const l of L) l.blk = false;
    if (typeof closeTogM === 'function') closeTogM();
    V.bld = q; go('bld');
    if (FINDX.mk) FINDX.mk.visible = false;
    if (FINDX.lab) FINDX.lab.mx = 0;
    FINDX.ui('10F 空中綠化觀景平台（離地約 45 m）・看' + nm + '，可拖曳 360° 環景');
  }
  /* ---- 臺大醫院舊館（西址）紅磚拱廊中庭一鍵進入 ---- */
  const isNtuh = i => i && i.n === '臺大醫院舊館';
  function ntuhCourt() {
    const i = st.cur; if (!isNtuh(i)) return;
    st.view = 'court';
    const c = (typeof TPELM !== 'undefined' && TPELM.ntuhCourt) || { eye: [4090.5, 2.6, -827.1], look: [4115.1, 4.6, -821.5] };
    const q = FP(c.eye, c.look); q.zoom = .92; lift(q, .36);
    indoor(); for (const l of L) l.blk = false;
    if (typeof closeTogM === 'function') closeTogM();
    V.bld = q; go('bld');
    if (FINDX.mk) FINDX.mk.visible = false;
    if (FINDX.lab) FINDX.lab.mx = 0;
    FINDX.ui('臺大醫院舊館中庭（市定古蹟）・紅磚拱廊迴廊與噴水池，可拖曳 360° 環景');
  }
  const CD8 = a => ['北', '東北', '東', '東南', '南', '西南', '西', '西北'][Math.round((((a * 180 / Math.PI) + 360) % 360) / 45) % 8];
  Object.assign(FINDX, { CT, W, bnm, glow, beam, unmark, PT, T101I, OB, OD, obs, isTw, TWD, TWDD, twDeck, isNtuh, ntuhCourt, CD8 });
})();
