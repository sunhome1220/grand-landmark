// 雄鋒地下停車場的模型（B1–B6）：第一次進停車場才建。明暗直接畫在頂點色與貼圖上，不用燈光計算，手機較省；配置與推估處見 parking-plan.js
const PKM = (() => {
  const P = PKP, LY = 5, FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', BAND = ['#c9a24e', '#3f8fd0', '#49a86a', '#e08a3c', '#9a6bc4', '#d4574e'];
  const lin = c => new T.Color(c).convertSRGBToLinear(), bm = o => new T.MeshBasicMaterial(Object.assign({ toneMapped: false, fog: false }, o));
  const { RX1, RZ0, RZ1, X0, X1, Z0, Z1, CORE, COL, HC, Y, XM, YM, SEC, H } = P;
  /* 坡道在樓板與天花上的開口輪廓：[x, z]。arc＝含圓弧段，否則只有直線段 */
  const HOLE = arc => arc ? [...SEC.map(q => [q[0], q[1]]), [RX1, RZ0], [RX1, RZ1], ...SEC.map(q => [q[2], q[3]]).reverse()] : [[XM, RZ0], [RX1, RZ0], [RX1, RZ1], [XM, RZ1]];
  const plate = (x0, x1, y, holes, uv) => { const s = new T.Shape([[x0, Z0], [X1, Z0], [X1, Z1], [x0, Z1]].map(q => new T.Vector2(...q))); for (const h of holes) s.holes.push(new T.Path(h.map(q => new T.Vector2(...q)))); const g = new T.ShapeGeometry(s), a = g.attributes.position, n = a.count, c = new Float32Array(n * 3), u = new Float32Array(n * 2), C = lin(uv ? '#fff' : '#5d6163'), k = uv ? 1 : .62; for (let i = 0; i < n; i++) { const x = a.getX(i), z = a.getY(i); a.setXYZ(i, x, y, z); u.set([(x - X0) / (X1 - X0), 1 - (z - Z0) / (Z1 - Z0)], i * 2); c.set([C.r * k, C.g * k, C.b * k], i * 3) } g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); return g };
  let G = null, ap = null, lv = [], own = null, wf = [], cars = [], M = null;
  /* 收集三角面：q(四點, 色, 四角亮度, uv) */
  const bag = () => { const p = [], c = [], u = [], I = []; return {
    q(a, b, d, e, col, sh = 1, uv) { const n = p.length / 3, k = Array.isArray(sh) ? sh : [sh, sh, sh, sh], C = lin(col);[a, b, d, e].forEach((v, i) => { p.push(...v); c.push(C.r * k[i], C.g * k[i], C.b * k[i]) }); u.push(...(uv || [0, 0, 1, 0, 1, 1, 0, 1])); I.push(n, n + 1, n + 2, n, n + 2, n + 3) },
    /* 直立面：從 (x0,z0) 到 (x1,z1)，站在左手邊看得到；每 3 m 一段，燈下亮、兩燈之間暗 */
    w(x0, z0, x1, z1, y0, y1, col, k = 1) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 3)); for (let i = 0; i < n; i++) { const t = i / n, s = (i + 1) / n, f = v => k * (.86 + .1 * Math.cos(v * n * Math.PI)), a = [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t], b = [x0 + (x1 - x0) * s, z0 + (z1 - z0) * s]; this.q([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col, [f(t) * .8, f(s) * .8, f(s), f(t)]) } },
    box(x0, x1, y0, y1, z0, z1, col, k = 1) { this.w(x0, z1, x1, z1, y0, y1, col, k); this.w(x1, z0, x0, z0, y0, y1, col, k * .95); this.w(x1, z1, x1, z0, y0, y1, col, k * .88); this.w(x0, z0, x0, z1, y0, y1, col, k * .88); this.q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col, k * 1.05); this.q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col, k * .6) },
    geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(I); return g } } };
  const put = (geo, mat, g, y = 0) => { const m = new T.Mesh(geo, mat); m.position.y = y; m.renderOrder = -8; m.layers.set(LY); g.add(m); return m };
  /* ---- 地坪貼圖：環氧地坪、停車格、格號、方向箭頭、燈光倒映 ---- */
  function floorTex(l) {
    const K = IOS ? 30 : 42, W = Math.round((X1 - X0) * K), Hh = Math.round((Z1 - Z0) * K), [c, g] = cvs(W, Hh), X = x => (x - X0) * K, Zz = z => (z - Z0) * K;
    g.fillStyle = '#a9aca6'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#7f8684'; g.fillRect(X(16.6), 0, W, Hh); g.fillRect(X(-16.4), Zz(6), W, 5.9 * K); g.fillRect(X(-16.4), Zz(-3.6), 4.9 * K, 10 * K); g.fillRect(0, Zz(-25.3), W, 6.1 * K);
    let s = 7; const rn = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rn() < .5 ? '30,32,34' : '235,235,230'},${.02 + rn() * .03})`; g.fillRect(rn() * W, rn() * Hh, 10 + rn() * 90, 4 + rn() * 26) }
    const glow = (x, z, w, d, a) => { g.save(); g.translate(X(x), Zz(z)); g.scale(w * K, d * K); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(255,255,248,${a})`); q.addColorStop(1, 'rgba(255,255,248,0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore() };
    const dark = (x, z, r, a) => { const q = g.createRadialGradient(X(x), Zz(z), 0, X(x), Zz(z), r * K); q.addColorStop(0, `rgba(20,22,24,${a})`); q.addColorStop(1, 'rgba(20,22,24,0)'); g.fillStyle = q; g.fillRect(X(x - r), Zz(z - r), 2 * r * K, 2 * r * K) };
    for (const t of P.all[l]) { const wx = t.dx ? 2.75 : 1.25, wz = t.dx ? 1.25 : 2.75; g.fillStyle = '#b9bcb4'; g.fillRect(X(t.x - wx), Zz(t.z - wz), wx * 2 * K, wz * 2 * K); g.strokeStyle = '#f7f7f2'; g.lineWidth = .1 * K; g.strokeRect(X(t.x - wx) + 1, Zz(t.z - wz) + 1, wx * 2 * K - 2, wz * 2 * K - 2); dark(t.x, t.z, 2.2, .16);
      /* 格號寫在靠車道那一端，從車道看是正的 */
      g.save(); g.translate(X(t.x - t.dx * 2), Zz(t.z - t.dz * 2)); g.rotate(Math.atan2(t.dx, -t.dz)); g.fillStyle = '#ffffff'; g.font = `700 ${.78 * K}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(t.n).padStart(2, '0'), 0, 0); g.restore() }
    /* 機車格（B1 後側） */
    if (!l) for (const [z, x0, x1] of MOTO) for (let x = x0; x < x1; x += 1) { g.strokeStyle = 'rgba(247,247,242,.9)'; g.lineWidth = .06 * K; g.strokeRect(X(x), Zz(z - 1), K, 2 * K) }
    const arrow = (x, z, a, col = '#f4f4ee') => { g.save(); g.translate(X(x), Zz(z)); g.rotate(a); g.scale(K, K); g.fillStyle = col; g.beginPath(); for (const [p, q] of [[-.13, 1.2], [.13, 1.2], [.13, -.2], [.5, -.2], [0, -1.2], [-.5, -.2], [-.13, -.2]]) g.lineTo(p, q); g.fill(); g.restore() };
    for (const z of [0, 5]) arrow(19, z, Math.PI); for (const x of [10, 1, -8]) arrow(x, 8.2, -Math.PI / 2); arrow(-12.6, 2.5, 0); for (const x of [12, 0]) arrow(x, -23.3, -Math.PI / 2); arrow(l ? 20.6 : 18.9, -14, 0); if (l < 5) arrow(-13.9, -20.9, Math.PI);
    g.strokeStyle = '#e2c34f'; g.lineWidth = .1 * K; g.setLineDash([1.2 * K, .8 * K]); g.beginPath(); g.moveTo(X(19.6), Zz(-2)); g.lineTo(X(19.6), Zz(5)); g.moveTo(X(13), Zz(9.4)); g.lineTo(X(-9), Zz(9.4)); g.moveTo(X(-11.4), Zz(4)); g.lineTo(X(-11.4), Zz(-2)); g.stroke(); g.setLineDash([]);
    /* 梯廳前的斑馬線與人行區 */
    g.fillStyle = '#f4f4ee'; for (let i = 0; i < 6; i++) g.fillRect(X(-3.4 + i * .9), Zz(6.2), .45 * K, 5.4 * K);
    for (const [x, z] of COL) dark(x, z, 1.7, .4); g.globalAlpha = .5; for (const [x0, z0, x1, z1] of [[X0, Z0, X1, Z0], [X0, Z1, X1, Z1], [X0, Z0, X0, Z1], [X1, Z0, X1, Z1]]) { const n = 14; for (let i = 0; i <= n; i++) dark(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, 2.6, .28) } g.globalAlpha = 1;
    for (const [x, z, a] of LED(l)) glow(x, z, a ? 1.1 : 2.6, a ? 2.6 : 1.1, .3);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); return t
  }
  const MOTO = [[-29.9, -20, 21], [-15, -7, 8], [-18, -7, 8]];   // B1 機車格 [z, 起, 迄]
  /* 車道燈的位置 [x, z, 是否沿 z] */
  const LED = l => { const a = []; for (const z of [-28, -22, -16, -9, -2, 5, 11, 16]) a.push([19.6, z, 1]); for (const x of [13, 7, 1, -5, -11]) a.push([x, 8.9, 0], [x, 15.6, 0], [x, -22.2, 0], [x, -28, 0]); for (const z of [-1, 4]) a.push([-12.1, z, 1]); for (const z of [0, 8]) a.push([-18.8, z, 1]); a.push([-19, -17, 0]); return a };
  const signT = l => cv(512, 512, (g, W) => {
    const n = P.LV[l], b = BAND[l]; g.fillStyle = b; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 150px ${FONT}`; g.fillText(n, 128, 138);   // 柱面樓層
    g.fillStyle = l ? '#f3efe6' : '#3a2c1f'; g.fillRect(256, 0, 256, 256); g.fillStyle = l ? b : '#e5c98e'; g.fillRect(256, 0, 256, 34); g.fillStyle = l ? '#2c2a27' : '#ffe9bf'; g.font = `700 ${l ? 78 : 50}px ${FONT}`; g.fillText(l ? '梯廳' : '第二迎賓', 384, 104); g.font = `600 ${l ? 40 : 50}px ${FONT}`; g.fillText(l ? '電梯 LIFT' : '門廳', 384, 178);   // 梯廳
    const bar = (y, t, u) => { g.fillStyle = '#17324d'; g.fillRect(0, y, 512, 128); g.fillStyle = '#ffffff'; g.font = `700 62px ${FONT}`; g.fillText(t, 256, y + 68); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; g.strokeRect(8, y + 8, 496, 112) };
    bar(256, l < 5 ? `↓ 往 ${P.LV[l + 1]}${l < 4 ? '–B6' : ''}` : '最底層 B6'); bar(384, l ? `↑ 往 ${P.LV[l - 1]}・出口` : '↑ 出口 民治街 8 巷')
  });
  const cell = k => [[0, .5, .5, .5, .5, 1, 0, 1], [.5, .5, 1, .5, 1, 1, .5, 1], [0, .25, 1, .25, 1, .5, 0, .5], [0, 0, 1, 0, 1, .25, 0, .25]][k];
  /* ---- 一層的牆、柱、天花、中央坡道 ---- */
  function shell(l) {
    const b = bag(), n = bag(), s = bag(), ex = [], hc = l ? 3 : 5, W = '#e9e8e2', B = '#ffffff', cy = '#5d6163', top = l ? hc : null;
    const ceil = (x0, x1, z0, z1, y) => b.q([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], cy, [.62, .62, .62, .62]);
    const CH = x => l ? hc : x < XM ? 2.55 : hc;
    const wall = (x0, z0, x1, z1, y1 = hc) => { b.w(x0, z0, x1, z1, 0, y1, W); const L = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / L * -.015, nz = -(x1 - x0) / L * .015; n.q([x0 - nx, .95, z0 - nz], [x1 - nx, .95, z1 - nz], [x1 - nx, 1.3, z1 - nz], [x0 - nx, 1.3, z0 - nz], B, .95) };
    /* 外牆（朝內） */
    wall(X0, Z0, X1, Z0); wall(X1, Z1, X0, Z1); wall(X1, Z0, X1, Z1); wall(X0, Z1, X0, Z0);
    /* 天花：避開坡道開口 */
    ex.push(l ? plate(X0, X1, hc, [HOLE(1)]) : plate(XM, X1, hc, [])); if (!l) { ceil(X0, XM, Z0, Z1, 2.55); b.w(XM, Z1, XM, RZ1, 2.55, hc, '#d8d6cf'); b.w(XM, RZ0, XM, Z0, 2.55, hc, '#d8d6cf') }
    if (!l) { /* 一樓下來的坡道：直線段的兩側牆、坡底 */
      const w1 = RZ1 + .2, w0 = RZ0 - .2, rh = 5.6, ya = YM - Y[0]; b.w(XM, w1, RX1, w1, 0, hc, W, .9); b.w(RX1, w0, XM, w0, 0, hc, W, .9); b.w(RX1, RZ1, XM, RZ1, 0, rh, '#dcdad2', .9); b.w(XM, RZ0, RX1, RZ0, 0, rh, '#dcdad2', .9);
      for (const z of [RZ0 - .2, RZ1]) b.box(RX1 - .03, RX1 + .03, 0, hc, z, z + .2, '#d9d7cf'); b.q([XM, ya - .32, RZ0], [RX1, -.32, RZ0], [RX1, -.32, RZ1], [XM, ya - .32, RZ1], '#6a6d6e', .7);
      b.q([XM, 5.5, RZ0], [RX1, 5.5, RZ0], [RX1, 5.5, RZ1], [XM, 5.5, RZ1], cy, .7); b.w(RX1, RZ0, RX1, RZ1, hc, 5.6, '#d8d6cf', .8);
      for (let x = XM + 3; x < RX1; x += 4.5) for (const z of [RZ0 + .02, RZ1 - .1]) b.box(x - .6, x + .6, ya * (1 - (x - XM) / (RX1 - XM)) + 2, ya * (1 - (x - XM) / (RX1 - XM)) + 2.07, z, z + .08, '#fff8e6', 1.15);
    }
    /* 梯廳與樓梯間 */
    b.w(CORE[0], CORE[3], CORE[2], CORE[3], 0, hc, l ? '#e3d9c6' : '#c9ae7f'); b.w(CORE[2], CORE[3], CORE[2], CORE[1], 0, hc, W, .9); b.w(CORE[2], CORE[1], CORE[0], CORE[1], 0, hc, W, .85); b.w(CORE[0], CORE[1], CORE[0], CORE[3], 0, hc, W, .9);
    const zf = CORE[3] + .03; b.q([-3.6, .05, zf], [1.6, .05, zf], [1.6, 2.5, zf], [-3.6, 2.5, zf], '#fff0cf', [.95, .95, 1.05, 1.05]); for (const x of [-3.6, -2.3, -1, .3, 1.6]) b.box(x - .05, x + .05, 0, 2.55, zf, zf + .06, l ? '#4a4d50' : '#9c7a3f'); b.box(-3.7, 1.7, 2.5, 2.62, zf, zf + .5, l ? '#4a4d50' : '#b8924e'); b.box(-3.2, -2.6, .05, 2.1, zf - .001, zf + .012, '#c9b48a'); b.box(-.7, 0, .05, 2.1, zf - .001, zf + .012, '#c9b48a');
    s.q([2.2, 1.05, zf], [4.2, 1.05, zf], [4.2, 2.35, zf], [2.2, 2.35, zf], '#fff', 1, cell(1));
    /* 柱：下段樓層色帶、朝車道兩面有樓層號 */
    for (const [x, z] of COL) { const h = CH(x); b.box(x - HC, x + HC, 0, h, z - HC, z + HC, '#efeee8', .98); const e = HC + .012; n.box(x - e, x + e, .25, 1.25, z - e, z + e, B, .95); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const f = e + .012, a = [x + dx * f + dz * .42, z + dz * f - dx * .42], c = [x + dx * f - dz * .42, z + dz * f + dx * .42]; s.q([a[0], 1.4, a[1]], [c[0], 1.4, c[1]], [c[0], 2.24, c[1]], [a[0], 2.24, a[1]], '#fff', .97, dz ? (dz > 0 ? cell(0).map((v, i) => i % 2 ? v : .5 - v) : cell(0).map((v, i) => i % 2 ? v : .5 - v)) : cell(0).map((v, i) => i % 2 ? v : .5 - v)) } }
    /* 吊牌：進中央坡道前、坡道出來 */
    const hang = (x, z, r, k, sm) => { const w = sm ? .8 : 1.6, h = sm ? .23 : .4, y0 = sm ? 2.15 : 2.3; for (const d of [1, -1]) { const dx = r ? 0 : d, dz = r ? d : 0, a = [x + dx * .03 - dz * w * -1, z + dz * .03 - dx * w], c = [x + dx * .03 + dz * w * -1, z + dz * .03 + dx * w]; s.q([c[0], y0, c[1]], [a[0], y0, a[1]], [a[0], y0 + h * 1.6, a[1]], [c[0], y0 + h * 1.6, c[1]], '#fff', 1, cell(k)) } }; if (l < 5) hang(-12.35, P.ZR - .1, 1, 2, !l); hang(16.7, -9.6, 0, 3);
    /* 輪擋、樑、消防管、線槽（車位預留充電管線） */
    for (const t of P.all[l]) { const x = t.x + t.dx * 2.05, z = t.z + t.dz * 2.05; for (const o of [-.55, .55]) { const cx = x + t.dz * o, cz = z + t.dx * o, a = t.dx ? .07 : .27, c = t.dx ? .27 : .07; b.box(cx - a, cx + a, 0, .11, cz - c, cz + c, '#e0b93a') } }
    for (const x of [-15.7, -5.4, 5.4, 15.7]) for (const [z0, z1] of x < -10 ? [[Z0, P.ZR - .3], [-3.4, Z1]] : [[Z0, RZ0 - .19], [RZ1 + .19, Z1]]) if (l || x > XM) b.box(x - .3, x + .3, hc - .45, hc, z0, z1, '#777b7d', .75);
    const pipe = (x0, x1, z0, z1, y, c) => b.box(x0, x1, y - .06, y + .06, z0, z1, c, .95); const yp = hc - .55; pipe(l ? X0 : XM, X1, 11.2, 11.32, yp, '#c8372d'); pipe(l ? X0 : XM, X1, -24.4, -24.28, yp, '#c8372d'); pipe(17.4, 17.52, Z0, Z1, yp, '#c8372d'); b.box(l ? X0 : XM, X1, yp - .1, yp + .12, 12.2, 12.6, '#aeb4b8', .85); b.box(l ? X0 : XM, X1, yp - .1, yp + .12, -25.9, -25.5, '#aeb4b8', .85);
    /* 燈條 */
    for (const [x, z, a] of LED(l)) { const h = CH(x) - .62, w = a ? .07 : .65, d = a ? .65 : .07; if (!l && x < XM) b.box(x - w, x + w, 2.42, 2.48, z - d, z + d, '#ffffff', 1.15); else b.box(x - w, x + w, h, h + .06, z - d, z + d, '#ffffff', 1.15) }
    return [b.geo(), n.geo(), s.geo(), ...ex]
  }
  const floorGeo = hole => plate(X0, X1, 0, hole ? [HOLE(1)] : [], 1);
  const rampT = () => { const t = cv(256, 1024, (g, w, h) => { g.fillStyle = '#6d7272'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = 'rgba(30,32,34,.35)'; g.fillRect(0, y, w, 5) } g.fillStyle = '#e2c34f'; g.fillRect(w / 2 - 3, 0, 6, h); g.fillStyle = 'rgba(255,255,245,.12)'; for (let y = 60; y < h; y += 190) g.fillRect(0, y, w, 70); g.fillStyle = '#f4f4ee'; const ar = (x, y, d) => { g.beginPath(); for (const [a, b] of [[-7, -40], [7, -40], [7, 6], [20, 6], [0, 40], [-20, 6], [-7, 6]]) g.lineTo(x + a, y + d * b); g.fill() }; for (const y of [220, 560, 880]) { ar(w * .75, y, 1); ar(w * .25, y - 60, -1) } }); return t };
  /* 一樓坡道進到 B1 的直線段；往下開靠右（z 大的一側） */
  const rampGeo = () => { const b = bag(), ya = YM - Y[0]; b.q([XM, ya, RZ1], [RX1, 0, RZ1], [RX1, 0, RZ0], [XM, ya, RZ0], '#fff', [.9, 1, 1, .9], [1, 1, 1, 0, 0, 0, 0, 1]); return b.geo() };
  /* 上一層下到這一層的圓弧坡道：坡面、底面、兩側牆、牆燈。高度從這一層地面起算 */
  function spiral(l) {
    const f = bag(), b = bag(), Q = SEC.concat([1, 2, 3, 4].map(i => { const t = i / 4, x = XM + (RX1 - XM) * t; return [x, RZ0, x, RZ1, P.LS + (P.LT - P.LS) * t] }));
    for (let i = 1; i < Q.length; i++) {
      const o = Q[i - 1], r = Q[i], h0 = P.rampY(o[4]), h1 = P.rampY(r[4]), v0 = 1 - o[4] / P.LT, v1 = 1 - r[4] / P.LT, arc = i <= 32, sh = .9 + .05 * Math.cos(i * .8);
      f.q([o[0], h0, o[1]], [o[2], h0, o[3]], [r[2], h1, r[3]], [r[0], h1, r[1]], '#fff', .95, [0, v0, 1, v0, 1, v1, 0, v1]); b.q([o[0], h0 - .3, o[1]], [o[2], h0 - .3, o[3]], [r[2], h1 - .3, r[3]], [r[0], h1 - .3, r[1]], '#7a7d7e', .72);
      const t0 = l > 1 ? h0 + H : arc ? H + 2.55 : H, t1 = l > 1 ? h1 + H : arc ? H + 2.55 : H, lo = l === 5;
      for (const e of [0, 2]) {
        const A = [o[e], o[e + 1]], B = [r[e], r[e + 1]], n = Math.hypot(r[2] - r[0], r[3] - r[1]), ux = (r[2] - r[0]) / n * (e ? -1 : 1), uz = (r[3] - r[1]) / n * (e ? -1 : 1), at = (P2, y, k) => [P2[0] + ux * k, y, P2[1] + uz * k];
        b.q(at(A, lo ? 0 : h0, 0), at(B, lo ? 0 : h1, 0), at(B, t1, 0), at(A, t0, 0), '#e2dfd7', [sh * .85, sh * .85, sh, sh]);
        b.q(at(A, h0 + .5, .03), at(B, h1 + .5, .03), at(B, h1 + .66, .03), at(A, h0 + .66, .03), '#d8a93e', 1);   /* 黃色防撞帶 */
        if (arc ? i % 6 === 3 : 1) { const m = .5 - Math.min(.5, .6 / (r[4] - o[4])), M0 = [A[0] + (B[0] - A[0]) * m, A[1] + (B[1] - A[1]) * m], M1 = [B[0] + (A[0] - B[0]) * m, B[1] + (A[1] - B[1]) * m], y0 = h0 + (h1 - h0) * m + 2, y1 = h1 + (h0 - h1) * m + 2; if (l > 1 || arc) { b.q(at(M0, y0, .06), at(M1, y1, .06), at(M1, y1 + .09, .06), at(M0, y0 + .09, .06), '#fff8e6', 1.2) } }
      }
    }
    if (l === 5) b.q([-9.2, 0, P.ZR], [-15.5, 0, P.ZR], [-15.5, H, P.ZR], [-9.2, H, P.ZR], '#e2dfd7', .9);
    for (const z of [RZ0 - .1, RZ1]) b.box(RX1 - .05, RX1 + .05, 0, 3, z, z + .1, '#d9d7cf');
    return [f.geo(), b.geo()]
  }
  /* ---- 車：車身用 instanceColor 上色，玻璃、輪子、燈是另一份 ---- */
  function carGeo() {
    const ex = (pts, d) => { const g = new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(...p))), { depth: d, bevelEnabled: true, bevelThickness: .09, bevelSize: .06, bevelSegments: 3 }); g.translate(0, 0, -d / 2); return g };
    const paint = (g, col, f) => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); const N = g.attributes.normal, Q = g.attributes.position, a = new Float32Array(N.count * 3), c = lin(col); for (let i = 0; i < N.count; i++) { const k = f ? f : (.62 + .42 * Math.max(0, N.getY(i)) + .1 * Math.abs(N.getX(i))) * (.72 + .28 * Math.min(1, Q.getY(i) / .7)); a.set([c.r * k, c.g * k, c.b * k], i * 3) } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g };
    const join = L => { const o = new T.BufferGeometry(); for (const k of ['position', 'color']) { const n = L.reduce((s, g) => s + g.attributes[k].array.length, 0), a = new Float32Array(n); let i = 0; for (const g of L) { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length } o.setAttribute(k, new T.BufferAttribute(a, 3)) } return o };
    const body = paint(ex([[-2.2, .34], [2.15, .34], [2.28, .5], [2.24, .74], [2.0, .86], [1.05, .98], [.35, 1.42], [-.2, 1.5], [-1.1, 1.46], [-1.75, 1.08], [-2.22, 1.0], [-2.3, .7]], 1.6), '#ffffff');
    const P2 = [paint(ex([[.98, 1.0], [.33, 1.38], [-.2, 1.45], [-1.08, 1.41], [-1.6, 1.08]], 1.63), '#26313b')], bx = (w, h, d, x, y, z, c, f) => P2.push(paint(new T.BoxGeometry(w, h, d).translate(x, y, z), c, f));
    P2.push(paint(new T.BoxGeometry(.66, .02, 1.34).rotateZ(.529).translate(-1.46, 1.335, 0), '#26313b'), paint(new T.BoxGeometry(.74, .02, 1.4).rotateZ(-.561).translate(.737, 1.262, 0), '#26313b')); bx(4.3, .16, 1.74, -.02, .33, 0, '#26282b'); bx(.05, .2, 1.3, -2.37, .42, 0, '#3a3d41'); bx(2.9, .025, 1.795, -.15, .93, 0, '#8f9499', .8);
    for (const x of [1.4, -1.38]) for (const z of [-.83, .83]) { P2.push(paint(new T.CylinderGeometry(.34, .34, .24, 18).rotateX(Math.PI / 2).translate(x, .34, z), '#1a1b1d')); P2.push(paint(new T.CylinderGeometry(.21, .21, .26, 10).rotateX(Math.PI / 2).translate(x, .34, z), '#b9bec3', .95)) }
    for (const z of [-.62, .62]) { bx(.1, .13, .42, 2.27, .72, z, '#fffbe8', 1.1); bx(.08, .13, .46, -2.31, .84, z, '#e23a30', 1) } bx(.06, .14, .5, -2.36, .6, 0, '#f2f2ee', .95); bx(.06, .16, .9, 2.31, .48, 0, '#2a2d30'); for (const z of [-.98, .98]) bx(.2, .13, .16, .75, 1.02, z, '#2a2d30');
    return [body, join(P2)]
  }
  function scooterGeo() { const L = [], c = (g, col, k) => { g = g.toNonIndexed(); const n = g.attributes.position.count, a = new Float32Array(n * 3), q = lin(col), N = g.attributes.normal; for (let i = 0; i < n; i++) { const f = k * (.7 + .35 * Math.max(0, N.getY(i))); a.set([q.r * f, q.g * f, q.b * f], i * 3) } g.setAttribute('color', new T.BufferAttribute(a, 3)); L.push(g) }; for (const z of [-.62, .62]) c(new T.CylinderGeometry(.24, .24, .12, 12).rotateZ(Math.PI / 2).translate(0, .24, z), '#1b1c1e', 1); c(new T.BoxGeometry(.32, .32, .75).translate(0, .55, -.38), '#ffffff', 1); c(new T.BoxGeometry(.28, .1, .7).translate(0, .77, -.35), '#232426', 1); c(new T.BoxGeometry(.3, .12, .5).translate(0, .32, .15), '#d8d8d4', .8); c(new T.BoxGeometry(.34, .75, .1).rotateX(-.25).translate(0, .68, .5), '#ffffff', 1); c(new T.BoxGeometry(.62, .05, .05).translate(0, 1.05, .42), '#232426', 1); const o = new T.BufferGeometry(); for (const k of ['position', 'color']) { const a = []; L.forEach(g => a.push(...g.attributes[k].array)); o.setAttribute(k, new T.Float32BufferAttribute(a, 3)) } return o }
  /* ---- 一樓弧形坡道在大樓下方的那段：坡面、兩側牆、天花，跟 site.js 同一條 ---- */
  function approach() {
    const { R: Q, Y: h, D: d, len, map } = __RAMP, g = new T.Group(), b = bag(), f = bag(), top = i => Q[i][3] > -13.6 ? 4.2 : 1.05; G.add(g);
    for (let i = 1; i < Q.length; i++) { const o = Q[i - 1], r = Q[i], v0 = d[i - 1] / len, v1 = d[i] / len, k = .92 - .12 * v1; f.q([o[0], h[i - 1], o[1]], [o[2], h[i - 1], o[3]], [r[2], h[i], r[3]], [r[0], h[i], r[1]], '#fff', k, [0, v0, 1, v0, 1, v1, 0, v1]); const t = top(i), sh = i % 6 < 3 ? .9 : .84;
      for (const e of [0, 2]) { b.q([o[e], h[i - 1] - .1, o[e + 1]], [r[e], h[i] - .1, r[e + 1]], [r[e], t, r[e + 1]], [o[e], t, o[e + 1]], '#d9d2c4', [sh * .8, sh * .8, sh, sh]); const c = .03 * (e ? -1 : 1), y0 = h[i - 1] + .5, y1 = h[i] + .5, n = Math.hypot(r[2] - r[0], r[3] - r[1]), ux = (r[2] - r[0]) / n * c, uz = (r[3] - r[1]) / n * c; b.q([o[e] + ux, y0, o[e + 1] + uz], [r[e] + ux, y1, r[e + 1] + uz], [r[e] + ux, y1 + .16, r[e + 1] + uz], [o[e] + ux, y0 + .16, o[e + 1] + uz], '#d8a93e', 1) }
      if (t > 4) { b.q([o[0], 4.2, o[1]], [o[2], 4.2, o[3]], [r[2], 4.2, r[3]], [r[0], 4.2, r[1]], '#b7a98e', .8); if (i % 5 === 0) { const x = (r[0] + r[2]) / 2, z = (r[1] + r[3]) / 2, a = (r[0] - r[2]) * .22, c = (r[1] - r[3]) * .22, n = Math.hypot(a, c), px = -c / n * .1, pz = a / n * .1; b.q([x - a - px, 4.14, z - c - pz], [x + a - px, 4.14, z + c - pz], [x + a + px, 4.14, z + c + pz], [x - a + px, 4.14, z - c + pz], '#fffbe9', 1.2) } } }
    b.w(XM - .02, RZ1, XM - .02, RZ0, -.62, 4.2, '#d9d2c4', .85); b.q([-15.6, 1.05, -13.7], [-9.1, 1.05, -13.7], [-9.1, 4.2, -13.7], [-15.6, 4.2, -13.7], '#cfe6f7', 1);
    put(b.geo(), M.v, g); const rm = bm({ map, vertexColors: true, side: T.DoubleSide }); rm.userData.keep = true; put(f.geo(), rm, g); return g
  }
  const PAL = [0xf1f1ee, 0xe6e6e2, 0x2a2d31, 0x9aa1a7, 0x5d656d, 0x7c2326, 0x26436b, 0xcfc8ba, 0x38564a, 0x17191c];
  /* ---- B1 車道水瀑端景（官方情境圖）：岩牆、三層水幕、水池、環形吊燈、金屬格柵牆、松樹。位置放在坡道正前方，是推估 ---- */
  function fall(g) {
    const b = bag(), x = X1; let s = 5; const rn = () => (s = s * 16807 % 2147483647) / 2147483647; for (let y = 0; y < 4.4; y += .62) for (let z = -12.2; z < -3.6;) { const w = .7 + rn() * 1.2, d = .15 + rn() * .4; b.box(x - d, x, y, y + .58, z, Math.min(-3.4, z + w - .04), ['#6f6a62', '#7d776d', '#5f5b55', '#88807a'][rn() * 4 | 0], .75 + rn() * .3); z += w }
    b.box(x - 1.5, x - 1.3, 0, .5, -12.2, -3.4, '#3f4449', 1); b.box(x - 1.5, x, 0, .5, -12.2, -12, '#3f4449', 1); b.box(x - 1.5, x, 0, .5, -3.6, -3.4, '#3f4449', 1); for (const [y, z0, z1, d] of [[3.5, -8.9, -7.1, .75], [2.3, -9.6, -6.6, .95], [1.15, -10.6, -5.4, 1.12]]) b.box(x - d, x, y - .12, y, z0, z1, '#8b857b', 1);
    for (let z = -17.4; z < -12.3; z += .3) { const d = .1 + (Math.round(z * 10) % 3 + 3) % 3 * .07; b.box(x - d, x, 0, 4.4, z, z + .2, '#c99a52', .7 + ((Math.round(z * 10) % 5 + 5) % 5) * .1) }   /* 金屬格柵牆 */
    const pine = (px, pz) => { b.box(px - .06, px + .06, .5, 1.25, pz - .06, pz + .06, '#5a4030', 1); for (const [dx, dy, dz, r] of [[0, 1.45, 0, .46], [-.3, 1.15, .45, .38], [.05, 1.22, -.48, .4], [-.15, 1.78, .1, .32]]) { const e = new T.SphereGeometry(r, 12, 7).scale(1, .38, 1), N = e.attributes.normal, a = []; for (let i = 0; i < N.count; i++) { const k = .5 + .45 * Math.max(0, N.getY(i)) + (i * 7 % 5) * .03, c = lin('#4f8246'); a.push(c.r * k, c.g * k, c.b * k) } e.setAttribute('color', new T.Float32BufferAttribute(a, 3)); put(e, M.v, g).position.set(px + dx, dy, pz + dz) } }; pine(x - .85, -4.6);
    put(b.geo(), M.v, g);
    const wt = cv(128, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#d9f4ff'); q.addColorStop(1, '#8fd4f5'); c.fillStyle = q; c.fillRect(0, 0, w, h); let k = 3; const r = () => (k = k * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '70,160,215'},${.15 + r() * .35})`; c.fillRect(r() * w, r() * h, 1 + r() * 4, 20 + r() * 90) } }); wt.wrapS = wt.wrapT = T.RepeatWrapping; wf = [wt];
    const wm = bm({ map: wt, transparent: true, opacity: .85, depthWrite: false }), pm = bm({ color: lin('#3aa7dc'), transparent: true, opacity: .85 });
    for (const [y0, y1, z0, z1, d] of [[2.3, 3.5, -8.7, -7.3, .8], [1.15, 2.3, -9.4, -6.8, 1.0], [.42, 1.15, -10.4, -5.6, 1.17]]) { const m = put(new T.PlaneGeometry(z1 - z0, y1 - y0), wm, g); m.rotation.y = -Math.PI / 2; m.position.set(x - d, (y0 + y1) / 2, (z0 + z1) / 2); m.renderOrder = -7.5 }
    const pl = put(new T.PlaneGeometry(1.3, 8.4), pm, g); pl.rotation.x = -Math.PI / 2; pl.position.set(x - .65, .44, -7.8);
    const rm = bm({ color: 0xfff6e2 }); for (const [dx, dz, r, y] of [[-3.2, -9.5, .9, 4.1], [-2.1, -7.6, 1.2, 3.8], [-3.6, -5.9, .75, 4.2], [-1.6, -10.8, .65, 3.95], [-4.4, -7.8, .55, 4.25]]) { const m = put(new T.TorusGeometry(r, .045, 6, 40), rm, g); m.rotation.x = Math.PI / 2; m.position.set(x + dx, y, dz) }
    const st = cv(512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fff2d4'; c.shadowColor = '#ffca7a'; c.shadowBlur = 24; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 150px ${FONT}`; c.fillText('雄鋒', w / 2, 150); c.font = `500 40px ${FONT}`; c.fillText('僑蓮', w / 2, 46) }), sg = put(new T.PlaneGeometry(2.8, 1.4), bm({ map: st, transparent: true, depthWrite: false }), g); sg.rotation.y = -Math.PI / 2; sg.position.set(x - .36, 2.3, -14.8); sg.renderOrder = -7.4
  }
  function build() {
    if (G) return G; G = new T.Group(); const o = tower; G.position.copy(o.position); G.rotation.copy(o.rotation); G.visible = false; S.add(G);
    M = { v: bm({ vertexColors: true, side: T.DoubleSide }), band: BAND.map(c => bm({ color: lin(c), vertexColors: true, side: T.DoubleSide })), ramp: bm({ map: rampT(), vertexColors: true, side: T.DoubleSide }), body: bm({ vertexColors: true }), rest: bm({ vertexColors: true }), sc: bm({ vertexColors: true }) };
    const fg = floorGeo(1), fg5 = floorGeo(0), ft = [floorTex(0), floorTex(1)], fm = ft.map(t => bm({ map: t, side: T.DoubleSide })), sp = {}, [cb, cr] = carGeo(), sh = {}, sg = scooterGeo(), O = new T.Object3D(), C = new T.Color(); let q = 11; const rn = () => (q = q * 16807 % 2147483647) / 2147483647;
    lv = P.LV.map((_, l) => {
      const g = new T.Group(); g.position.y = Y[l]; G.add(g); const k = l === 0 ? 0 : l === 5 ? 5 : 1, own = k === 0 || k === 5 || !sh[1] ? shell(l) : sh[1]; if (!sh[k]) sh[k] = own;
      /* 柱上的樓層號、往上往下的指示每層不同，用各層自己的貼圖 */
      put(own[0], M.v, g); put(own[1], M.band[l], g); put(own[2], bm({ map: signT(l), side: T.DoubleSide }), g); put(own[3], M.v, g); put(l < 5 ? fg : fg5, fm[l ? 1 : 0], g);
      if (l) { const v = l === 1 || l === 5 ? l : 2, q = sp[v] || (sp[v] = spiral(v)); put(q[0], M.ramp, g); put(q[1], M.v, g) } else put(rampGeo(), M.ramp, g);
      /* 停著的車（示意，約六成） */
      const L = P.all[l], bi = new T.InstancedMesh(cb, M.body, L.length), ri = new T.InstancedMesh(cr, M.rest, L.length), pk = L.map(t => rn() < .6 ? [t, PAL[rn() * PAL.length | 0], .94 + rn() * .08, rn() < .7] : null);
      for (const im of [bi, ri]) { im.renderOrder = -8; im.layers.set(LY); im.frustumCulled = false; g.add(im) } cars[l] = { pk, bi, ri, O, C };
      if (!l) { fall(g); const n = 100, im = new T.InstancedMesh(sg, M.sc, n); let i = 0; for (const [z, x0, x1] of MOTO) for (let x = x0 + .5, d = z > -20; x < x1 && i < n; x += 1) { if (rn() < .35 || COL.some(c => Math.abs(c[0] - x) < 1 && Math.abs(c[1] - z) < 1.8)) continue; O.position.set(x, 0, z); O.rotation.set(0, (d ? 0 : Math.PI) + (rn() - .5) * .12, 0); O.scale.setScalar(1); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.setColorAt(i++, C.set(PAL[rn() * PAL.length | 0]).convertSRGBToLinear()) } im.count = i; im.renderOrder = -8; im.layers.set(LY); im.frustumCulled = false; g.add(im) }
      return g
    });
    /* 自己的車：香檳金，前方有頭燈光 */
    own = new T.Group(); const pb = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, color: lin('#d8b878') }); for (const [g, m] of [[cb, pb], [cr, M.rest]]) { const o = new T.Mesh(g, m); o.renderOrder = -7.8; o.layers.set(LY); own.add(o) }
    const bt = cv(128, 256, (c, w, h) => { const im = c.createRadialGradient(w / 2, h * .95, 4, w / 2, h * .8, h * .8); im.addColorStop(0, 'rgba(255,244,214,.75)'); im.addColorStop(1, 'rgba(255,244,214,0)'); c.fillStyle = im; c.beginPath(); c.moveTo(w * .38, h); c.lineTo(0, 0); c.lineTo(w, 0); c.lineTo(w * .62, h); c.fill() }), bl = new T.Mesh(new T.PlaneGeometry(4.4, 8), bm({ map: bt, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); bl.rotation.set(-Math.PI / 2, 0, -Math.PI / 2, 'YXZ'); bl.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); bl.position.set(6.4, .06, 0); bl.renderOrder = -7.6; bl.layers.set(LY); own.add(bl); own.userData.beam = bl;
    const sd = new T.Mesh(new T.PlaneGeometry(5.2, 2.5), bm({ map: cv(128, 64, (c, w, h) => { c.save(); c.scale(1, .5); const q = c.createRadialGradient(64, 64, 20, 64, 64, 62); q.addColorStop(0, 'rgba(0,0,0,.55)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); c.restore() }), transparent: true, depthWrite: false })); sd.rotation.x = -Math.PI / 2; sd.position.y = .03; sd.renderOrder = -7.7; sd.layers.set(LY); own.add(sd);
    G.add(own); ap = approach(); return G
  }
  /* 目標車位空出來，其餘照種子停車 */
  function park(t) { cars.forEach(({ pk, bi, ri, O, C }, l) => { let i = 0; pk.forEach(v => { if (!v || t && l === t.l && v[0].n === t.n) return; const a = v[0], f = v[3] ? 1 : -1; O.position.set(a.x + (f < 0 ? 0 : a.dx * .1), 0, a.z + (f < 0 ? 0 : a.dz * .1)); O.rotation.set(0, Math.atan2(-a.dz * f, a.dx * f), 0); O.scale.setScalar(v[2]); O.updateMatrix(); bi.setMatrixAt(i, O.matrix); ri.setMatrixAt(i, O.matrix); bi.setColorAt(i++, C.set(v[1]).convertSRGBToLinear()) }); bi.count = ri.count = i; for (const m of [bi, ri]) m.instanceMatrix.needsUpdate = true; if (bi.instanceColor) bi.instanceColor.needsUpdate = true }) }
  /* 只畫鏡頭所在樓層與上下一層 */
  function near(y, deep) { ap.visible = deep; lv.forEach((g, l) => { g.visible = y > Y[l] - 4.8 && y < Y[l] + (l ? 6.9 : 9) || (l === 1 && y > Y[0] - 1 && y < Y[0] + 3) || (l > 1 && y > Y[l] && y < Y[l] + 5.6) }) }
  function free() { if (!G) return; S.remove(G); G.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); const m = o.material; if (m.map && !m.userData.keep) m.map.dispose(); m.dispose() }); G = null; lv = []; cars = []; own = null; wf = [] }
  return { LY, BAND, build, park, near, free, get own() { return own }, get g() { return G }, tick(t) { if (wf[0]) wf[0].offset.y = t * .55 % 1 } }
})();
