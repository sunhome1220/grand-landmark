// 雄鋒地下停車場的模型（B1–B6）：第一次進停車場才建。明暗直接畫在頂點色與貼圖上，不用燈光計算，手機較省；配置與推估處見 parking-plan.js
const PKM = (() => {
  const P = PKP, LY = 5, FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', BAND = ['#c9a24e', '#3f8fd0', '#49a86a', '#e08a3c', '#9a6bc4', '#d4574e'];
  const lin = c => new T.Color(c).convertSRGBToLinear(), bm = o => new T.MeshBasicMaterial(Object.assign({ toneMapped: false, fog: false }, o));
  const { X0, X1, Z0, Z1, COL, Y, XM, XU, UZ0, UZ1, XH, XD, H, UP, DN, LT, XX, ZZ } = P, V = (x, z) => new T.Vector2(x, z), HC1 = 3.6, HC2 = 2.95, hcOf = l => l ? HC2 : HC1;
  /* 樓板與天花：照外牆輪廓切，扣掉往下坡道的開口 */
  const HOLE = [...DN.slice(0, 26).map(q => [q[0], q[1]]), ...DN.slice(0, 26).map(q => [q[2], q[3]]).reverse()], UPH = [...UP.slice(9).map(q => [q[0], q[1]]), [2.6, UZ0], [2.6, UZ1], ...UP.slice(9).map(q => [q[2], q[3]]).reverse()];
  /* 樓板外框：弧形坡道外側往外多留一點（在牆後面看不到），開口才不會切到邊 */
  const RIM = [...P.OUT.slice(0, 25), [XX(711), ZZ(1440)], [XX(150), ZZ(1440)], [XX(150), ZZ(1132)], ...P.OUT.slice(30)];
  const plate = (y, hole, uv) => { const s = new T.Shape(RIM.map(q => V(...q))); if (hole) s.holes.push(new T.Path(hole.map(q => V(...q)))); const g = new T.ShapeGeometry(s), a = g.attributes.position, n = a.count, c = new Float32Array(n * 3), u = new Float32Array(n * 2), C = lin(uv ? '#fff' : '#5d6163'), k = uv ? 1 : .62; for (let i = 0; i < n; i++) { const x = a.getX(i), z = a.getY(i); a.setXYZ(i, x, y, z); u.set([(x - X0) / (X1 - X0), 1 - (z - Z0) / (Z1 - Z0)], i * 2); c.set([C.r * k, C.g * k, C.b * k], i * 3) } g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); return g };
  let motos = [], mim = null, car = null, bikeV = null, G = null, ap = null, lv = [], own = null, wf = [], cars = [], M = null;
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
    const K = IOS ? 30 : 36, W = Math.round((X1 - X0) * K), Hh = Math.round((Z1 - Z0) * K), [c, g] = cvs(W, Hh), X = x => (x - X0) * K, Zz = z => (z - Z0) * K, E = l ? P.E2 : P.E1;
    g.fillStyle = '#a9aca6'; g.fillRect(0, 0, W, Hh); g.strokeStyle = '#7f8684'; g.lineCap = 'round'; for (const e of E) { g.lineWidth = (l ? 5.2 : 1.45) * K; g.beginPath(); g.moveTo(X(XX(e[0])), Zz(ZZ(e[1]))); g.lineTo(X(XX(e[2])), Zz(ZZ(e[3]))); g.stroke() }
    if (!l) { g.lineWidth = 6 * K; g.lineJoin = 'round'; g.beginPath(); for (const [a, b] of [[500, 840], [330, 860], [318, 1100]]) g.lineTo(X(XX(a)), Zz(ZZ(b))); g.stroke() } g.lineCap = 'butt';
    let s = 7; const rn = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rn() < .5 ? '30,32,34' : '235,235,230'},${.02 + rn() * .03})`; g.fillRect(rn() * W, rn() * Hh, 10 + rn() * 90, 4 + rn() * 26) }
    const glow = (x, z, w, d, a) => { g.save(); g.translate(X(x), Zz(z)); g.scale(w * K, d * K); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(255,255,248,${a})`); q.addColorStop(1, 'rgba(255,255,248,0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore() };
    const dark = (x, z, r, a) => { const q = g.createRadialGradient(X(x), Zz(z), 0, X(x), Zz(z), r * K); q.addColorStop(0, `rgba(20,22,24,${a})`); q.addColorStop(1, 'rgba(20,22,24,0)'); g.fillStyle = q; g.fillRect(X(x - r), Zz(z - r), 2 * r * K, 2 * r * K) };
    const cell = (t, lw, fs, fill) => { const wx = t.dx ? t.L / 2 : t.w / 2, wz = t.dx ? t.w / 2 : t.L / 2; g.fillStyle = fill; g.fillRect(X(t.x - wx), Zz(t.z - wz), wx * 2 * K, wz * 2 * K); g.strokeStyle = '#f7f7f2'; g.lineWidth = lw * K; g.strokeRect(X(t.x - wx) + 1, Zz(t.z - wz) + 1, wx * 2 * K - 2, wz * 2 * K - 2); if (t.k === 'car') dark(t.x, t.z, 2.2, .16);
      /* 格號寫在靠車道那一端，從車道看是正的 */
      const o = t.L / 2 - fs * .75; g.save(); g.translate(X(t.x - t.dx * o), Zz(t.z - t.dz * o)); g.rotate(Math.atan2(t.dx, -t.dz)); g.fillStyle = '#ffffff'; g.font = `700 ${fs * K}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t.k === 'car' ? String(t.n).padStart(2, '0') : t.n, 0, 0); g.restore() };
    for (const t of P.all[l]) cell(t, .1, .78, '#b9bcb4');
    if (!l) { for (const t of P.moto) cell(t, .05, .34, '#aeb4b1'); g.strokeStyle = 'rgba(247,247,242,.75)'; g.lineWidth = .04 * K; for (const b of P.bike) { g.strokeRect(X(b.x - b.w / 2), Zz(b.z - b.d / 2), b.w * K, b.d * K); g.fillStyle = '#e2c34f'; g.fillRect(X(b.x) - 3, Zz(b.z) - 3, 6, 6) } for (const [a, b, w, h, t] of [[374, 668, 76, 160, '垃圾車臨停'], [427, 562, 50, 50, 'M'], [1143, 1062, 50, 56, 'M']]) { g.strokeStyle = '#e2c34f'; g.lineWidth = .1 * K; g.strokeRect(X(XX(a + w / 2)), Zz(ZZ(b + h / 2)), w / 30 * K, h / 30 * K); g.save(); g.translate(X(XX(a)), Zz(ZZ(b))); g.rotate(Math.PI); g.fillStyle = '#f2dc7c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${(t === 'M' ? 1 : .48) * K}px ${FONT}`; g.fillText(t, 0, 0); g.restore() } }
    const arrow = (px, py, a) => { g.save(); g.translate(X(XX(px)), Zz(ZZ(py))); g.rotate(a); g.scale(K, K); g.fillStyle = '#f4f4ee'; g.beginPath(); for (const [p, q] of [[-.13, 1.2], [.13, 1.2], [.13, -.2], [.5, -.2], [0, -1.2], [-.5, -.2], [-.13, -.2]]) g.lineTo(p, q); g.fill(); g.restore() }, PI = Math.PI;
    if (l) { arrow(905, 1290, PI); arrow(905, 1050, PI); arrow(780, 846, PI / 2); arrow(420, 846, PI / 2); arrow(1100, 1215, -PI / 2); arrow(1400, 1215, -PI / 2); arrow(876, 640, PI); arrow(362, 640, PI); if (l < 5) arrow(290, 1040, 0) } else { arrow(430, 787, PI / 2); arrow(290, 1040, 0) }
    for (const [x, z] of COL) dark(x, z, 1.7, .4); g.globalAlpha = .5; P.OUT.forEach((a, i) => { const b = P.OUT[(i + 1) % P.OUT.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (let k = 0; k <= n; k++) dark(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, 2.2, .24) }); g.globalAlpha = 1;
    for (const [x, z, a] of LED(l)) glow(x, z, a ? 1.1 : 2.6, a ? 2.6 : 1.1, .3);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); return t
  }
  /* 燈沿著車道中心線排 [x, z, 是否沿 z] */
  const LED = l => { const a = []; for (const e of (l ? P.E2 : [...P.E1, [285, 800, 285, 1100]])) { const h = Math.abs(e[0] - e[2]) > Math.abs(e[1] - e[3]), L = Math.hypot(e[0] - e[2], e[1] - e[3]), n = Math.max(1, Math.round(L / 160)); if (L < 70) continue; for (let i = 0; i < n; i++) { const t = (i + .5) / n; a.push([XX(e[0] + (e[2] - e[0]) * t), ZZ(e[1] + (e[3] - e[1]) * t), h ? 0 : 1]) } } return a };
  const signT = l => cv(512, 512, (g, W) => {
    const n = P.LV[l], b = BAND[l]; g.fillStyle = b; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 150px ${FONT}`; g.fillText(n, 128, 138);   // 柱面樓層
    g.fillStyle = l ? '#f3efe6' : '#3a2c1f'; g.fillRect(256, 0, 256, 256); g.fillStyle = l ? b : '#e5c98e'; g.fillRect(256, 0, 256, 34); g.fillStyle = l ? '#2c2a27' : '#ffe9bf'; g.font = `700 78px ${FONT}`; g.fillText('梯廳', 384, 104); g.font = `600 40px ${FONT}`; g.fillText('電梯 LIFT', 384, 178);   // 梯廳
    const bar = (y, t, u) => { g.fillStyle = '#17324d'; g.fillRect(0, y, 512, 128); g.fillStyle = '#ffffff'; g.font = `700 62px ${FONT}`; g.fillText(t, 256, y + 68); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; g.strokeRect(8, y + 8, 496, 112) };
    bar(256, l < 5 ? `↓ 往 ${P.LV[l + 1]}${l < 4 ? '–B6' : ''}` : '最底層 B6'); bar(384, l ? `↑ 往 ${P.LV[l - 1]}・出口` : '↑ 出口 民治街 8 巷')
  });
  const cell = k => [[0, .5, .5, .5, .5, 1, 0, 1], [.5, .5, 1, .5, 1, 1, .5, 1], [0, .25, 1, .25, 1, .5, 0, .5], [0, 0, 1, 0, 1, .25, 0, .25]][k];
  /* ---- 一層的牆、柱、天花 ---- */
  function shell(l) {
    const b = bag(), n = bag(), s = bag(), hc = hcOf(l), W = '#e9e8e2', B = '#ffffff', cy = '#5d6163';
    const wall = (a, c, bd, col = W) => { b.w(a[0], a[1], c[0], c[1], 0, hc, col); if (bd) { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = (c[1] - a[1]) / L * .02, nz = -(c[0] - a[0]) / L * .02; for (const k of [1, -1]) n.q([a[0] + nx * k, .95, a[1] + nz * k], [c[0] + nx * k, .95, c[1] + nz * k], [c[0] + nx * k, 1.3, c[1] + nz * k], [a[0] + nx * k, 1.3, a[1] + nz * k], B, .95) } };
    P.OUT.forEach((a, i) => { if (!P.SKIP.includes(i) || l === 5) wall(a, P.OUT[(i + 1) % P.OUT.length], !P.SKIP.includes(i)) });
    for (const w of P.wallsOf(l)) for (let i = 1; i < w.length; i++) { wall(w[i - 1], w[i], 0, '#e4e1d8'); }
    /* 坡道開口靠平面圖右側的端牆；開口前緣的車阻 */
    if (!l) wall([XH, -20], [XH, -25.8], 1);
    if (!l) { /* 一樓下來的坡道：弧形段下方不能用，沿外緣內緣封起來；直線段兩側牆、坡底 */
      const U = UP.slice(9); for (let i = 1; i < U.length; i++) for (const e of [0, 2]) { const o = r => { const n = Math.hypot(r[2] - r[0], r[3] - r[1]), k = (e ? .14 : -.14) / n; return [r[e] + (r[2] - r[0]) * k, r[e + 1] + (r[3] - r[1]) * k] }; b.w(...o(U[i - 1]), ...o(U[i]), 0, hc, W, .9) }   /* 退 14 公分，跟坡道自己的牆面錯開 */ b.w(U[0][0], U[0][1], U[0][2], U[0][3], 0, hc, W, .9);
      const ya = P.YM - Y[0], k = (x) => ya * (XU - x) / (XU - XM); for (const z of [UZ0, UZ1]) { b.w(XM, z, XU, z, 0, hc, '#dcdad2', .92); b.w(XM, z, 2.6, z, hc, 4.4, '#dcdad2', .92); b.box(XU - .06, XU + .06, 0, hc, z - .06, z + .06, '#d9d7cf') }
      for (let x = XM + 2; x < XU; x += 3.4) for (const z of [UZ0 + .04, UZ1 - .1]) b.box(x - .6, x + .6, k(x) + 1.75, k(x) + 1.82, z, z + .06, '#fff8e6', 1.15);
      b.q([XM, 4.4, UZ0], [2.6, 4.4, UZ0], [2.6, 4.4, UZ1], [XM, 4.4, UZ1], cy, .7); b.w(2.6, UZ0, 2.6, UZ1, hc, 4.4, '#dcdad2', .85);   /* 坡道上方挑高一點，車高才過得去 */
      b.box(XU + .1, XU + .4, 0, .02, UZ0, UZ1, '#3b3f42', .9);   /* 截水溝 */
      for (const [x0, x1, y0, y1] of [[178, 322, 411, 428], [393, 443, 411, 428], [443, 460, 338, 408], [488, 503, 282, 328], [122, 200, 447, 460]]) b.box(XX(x1), XX(x0), 0, 2.1, ZZ(y1), ZZ(y0), '#9aa3a8', .95);   /* 受電箱 */
    }
    /* 梯廳：電梯門與排煙室入口 */
    const xf = P.DOOR[0], zf = P.DOOR[1]; b.q([xf + .02, .05, zf - .8], [xf + .02, .05, zf + .8], [xf + .02, 2.3, zf + .8], [xf + .02, 2.3, zf - .8], '#fff0cf', 1); for (const d of [-.83, 0, .83]) b.box(xf - .05, xf + .05, 0, 2.38, zf + d - .04, zf + d + .04, '#9c7a3f'); b.box(xf - .35, xf + .02, 2.38, 2.5, zf - .95, zf + .95, '#b8924e');
    s.q([xf - .04, 1.05, ZZ(545)], [xf - .04, 1.05, ZZ(580)], [xf - .04, 1.98, ZZ(580)], [xf - .04, 1.98, ZZ(545)], '#fff', 1, cell(1));
    /* 柱：下段樓層色帶、四面有樓層號 */
    for (const [x, z, HC] of COL) { b.box(x - HC, x + HC, 0, hc, z - HC, z + HC, '#efeee8', .98); const e = HC + .012; n.box(x - e, x + e, .25, 1.25, z - e, z + e, B, .95); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const f = e + .012, h = HC * .7, a = [x + dx * f + dz * h, z + dz * f - dx * h], c = [x + dx * f - dz * h, z + dz * f + dx * h]; s.q([a[0], 1.4, a[1]], [c[0], 1.4, c[1]], [c[0], 1.4 + h * 2, c[1]], [a[0], 1.4 + h * 2, a[1]], '#fff', .97, cell(0).map((v, i) => i % 2 ? v : .5 - v)) } }
    /* 吊牌：下坡道前（往下）、上坡道口（出口） */
    const hang = (x, z, r, k) => { const w = 1.5, h = .38, y0 = 2.32; for (const d of [1, -1]) { const dx = r ? 0 : d, dz = r ? d : 0, a = [x + dx * .03 + dz * w, z + dz * .03 - dx * w], c = [x + dx * .03 - dz * w, z + dz * .03 + dx * w]; s.q([c[0], y0, c[1]], [a[0], y0, a[1]], [a[0], y0 + h * 1.5, a[1]], [c[0], y0 + h * 1.5, c[1]], '#fff', 1, cell(k)) } }; if (l < 5) hang(10, P.ZD + .15, 1, 2); if (l) hang(XD - .1, -21.6, 0, 3); else hang(XU + .1, -8.6, 0, 3);
    /* 輪擋、管線、燈條 */
    for (const t of P.all[l]) { const x = t.x + t.dx * 2.05, z = t.z + t.dz * 2.05; for (const o of [-.55, .55]) { const cx = x + t.dz * o, cz = z + t.dx * o, a = t.dx ? .07 : .27, c = t.dx ? .27 : .07; b.box(cx - a, cx + a, 0, .11, cz - c, cz + c, '#e0b93a') } }
    for (const e of (l ? P.E2 : P.E1)) { const h = Math.abs(e[0] - e[2]) > Math.abs(e[1] - e[3]), xa = XX(Math.max(e[0], e[2])), xb = XX(Math.min(e[0], e[2])), za = ZZ(Math.max(e[1], e[3])), zb = ZZ(Math.min(e[1], e[3])), y = hc - .28; if (Math.max(xb - xa, zb - za) < 6) continue; const f = l ? 1.9 : .5; if (h) { b.box(xa, xb, y - .06, y + .06, za + f, za + f + .12, '#c8372d', .95); if (l) b.box(xa, xb, y - .1, y + .12, za - f - .4, za - f, '#aeb4b8', .85) } else { b.box(xa + f, xa + f + .12, y - .06, y + .06, za, zb, '#c8372d', .95); if (l) b.box(xa - f - .4, xa - f, y - .1, y + .12, za, zb, '#aeb4b8', .85) } }
    for (const [x, z, a] of LED(l)) { const h = hc - .34, w = a ? .07 : .65, d = a ? .65 : .07; b.box(x - w, x + w, h, h + .06, z - d, z + d, '#ffffff', 1.15) }
    return [b.geo(), n.geo(), s.geo(), plate(hc, l ? HOLE : UPH)]
  }
  const floorGeo = hole => plate(0, hole, 1);
  const rampT = () => { const t = cv(256, 1024, (g, w, h) => { g.fillStyle = '#6d7272'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = 'rgba(30,32,34,.35)'; g.fillRect(0, y, w, 5) } g.fillStyle = '#e2c34f'; g.fillRect(w / 2 - 3, 0, 6, h); g.fillStyle = 'rgba(255,255,245,.12)'; for (let y = 60; y < h; y += 190) g.fillRect(0, y, w, 70); g.fillStyle = '#f4f4ee'; const ar = (x, y, d) => { g.beginPath(); for (const [a, b] of [[-7, -40], [7, -40], [7, 6], [20, 6], [0, 40], [-20, 6], [-7, 6]]) g.lineTo(x + a, y + d * b); g.fill() }; for (const y of [220, 560, 880]) { ar(w * .75, y, 1); ar(w * .25, y - 60, -1) } }); return t };
  /* 一樓坡道進到 B1 的直線段；往下開靠右（z 大的一側） */
  const rampGeo = () => { const b = bag(), ya = P.YM - Y[0]; b.q([XM, ya, UZ1], [XU, .01, UZ1], [XU, .01, UZ0], [XM, ya, UZ0], '#fff', [.9, 1, 1, .9], [1, .5, 1, 0, 0, 0, 0, .5]); return b.geo() };
  /* 上一層下到這一層的圓弧坡道：坡面、底面、兩側牆、牆燈。高度從這一層地面起算 */
  function spiral(l) {
    const f = bag(), b = bag(), Q = DN.slice(0, 25).concat(Array.from({ length: 5 }, (_, i) => { const A = DN[i < 3 ? 24 : 25], B = DN[i < 3 ? 25 : 26], t = i < 3 ? (i + 1) / 3 : (i - 2) / 2; return A.map((v, k) => v + (B[k] - v) * t) }));
    for (let i = 1; i < Q.length; i++) {
      const o = Q[i - 1], r = Q[i], h0 = P.rampY(o[4]), h1 = P.rampY(r[4]), v0 = 1 - o[4] / LT, v1 = 1 - r[4] / LT, arc = i <= 24, open = r[0] > XH - .1, sh = .9 + .05 * Math.cos(i * .8);
      f.q([o[0], h0, o[1]], [o[2], h0, o[3]], [r[2], h1, r[3]], [r[0], h1, r[1]], '#fff', .95, [0, v0, 1, v0, 1, v1, 0, v1]); if (l > 1 || open) b.q([o[0], h0 - .3, o[1]], [o[2], h0 - .3, o[3]], [r[2], h1 - .3, r[3]], [r[0], h1 - .3, r[1]], '#7a7d7e', .72);
      const t0 = l > 1 ? h0 + H - .3 : open ? H + HC1 : h0 + H, t1 = l > 1 ? h1 + H - .3 : open ? H + HC1 : h1 + H, lo = l === 5;
      for (const e of [0, 2]) {
        const A = [o[e], o[e + 1]], B = [r[e], r[e + 1]], n = Math.hypot(r[2] - r[0], r[3] - r[1]), ux = (r[2] - r[0]) / n * (e ? -1 : 1), uz = (r[3] - r[1]) / n * (e ? -1 : 1), at = (P2, y, k) => [P2[0] + ux * k, y, P2[1] + uz * k];
        b.q(at(A, lo ? 0 : h0, 0), at(B, lo ? 0 : h1, 0), at(B, t1, 0), at(A, t0, 0), '#e2dfd7', [sh * .85, sh * .85, sh, sh]);
        b.q(at(A, h0 + .5, .03), at(B, h1 + .5, .03), at(B, h1 + .66, .03), at(A, h0 + .66, .03), '#d8a93e', 1);   /* 黃色防撞帶 */
        if (arc ? i % 6 === 3 : 1) { const m = .5 - Math.min(.5, .6 / (r[4] - o[4])), M0 = [A[0] + (B[0] - A[0]) * m, A[1] + (B[1] - A[1]) * m], M1 = [B[0] + (A[0] - B[0]) * m, B[1] + (A[1] - B[1]) * m], y0 = h0 + (h1 - h0) * m + 2, y1 = h1 + (h0 - h1) * m + 2; { b.q(at(M0, y0, .06), at(M1, y1, .06), at(M1, y1 + .09, .06), at(M0, y0 + .09, .06), '#fff8e6', 1.2) } }
      }
    }
    if (l === 5) b.q([DN[0][0], 0, DN[0][1]], [DN[0][2], 0, DN[0][3]], [DN[0][2], H, DN[0][3]], [DN[0][0], H, DN[0][1]], '#e2dfd7', .9);
    return [f.geo(), b.geo()]
  }
  function approach() {
    const { R: Q, Y: h, D: d, len, map } = __RAMP, g = new T.Group(), b = bag(), f = bag(), top = i => Q[i][3] > -12.8 ? 4.2 : 1.05; G.add(g);
    for (let i = 1; i < Q.length; i++) { const o = Q[i - 1], r = Q[i], v0 = d[i - 1] / len, v1 = d[i] / len, k = .92 - .12 * v1; f.q([o[0], h[i - 1], o[1]], [o[2], h[i - 1], o[3]], [r[2], h[i], r[3]], [r[0], h[i], r[1]], '#fff', k, [0, v0, 1, v0, 1, v1, 0, v1]); const t = top(i), sh = i % 6 < 3 ? .9 : .84;
      for (const e of [0, 2]) { b.q([o[e], h[i - 1] - .1, o[e + 1]], [r[e], h[i] - .1, r[e + 1]], [r[e], t, r[e + 1]], [o[e], t, o[e + 1]], '#d9d2c4', [sh * .8, sh * .8, sh, sh]); const c = .03 * (e ? -1 : 1), y0 = h[i - 1] + .5, y1 = h[i] + .5, n = Math.hypot(r[2] - r[0], r[3] - r[1]), ux = (r[2] - r[0]) / n * c, uz = (r[3] - r[1]) / n * c; b.q([o[e] + ux, y0, o[e + 1] + uz], [r[e] + ux, y1, r[e + 1] + uz], [r[e] + ux, y1 + .16, r[e + 1] + uz], [o[e] + ux, y0 + .16, o[e + 1] + uz], '#d8a93e', 1) }
      if (t > 4) { b.q([o[0], 4.2, o[1]], [o[2], 4.2, o[3]], [r[2], 4.2, r[3]], [r[0], 4.2, r[1]], '#b7a98e', .8); if (i % 5 === 0) { const x = (r[0] + r[2]) / 2, z = (r[1] + r[3]) / 2, a = (r[0] - r[2]) * .22, c = (r[1] - r[3]) * .22, n = Math.hypot(a, c), px = -c / n * .1, pz = a / n * .1; b.q([x - a - px, 4.14, z - c - pz], [x + a - px, 4.14, z + c - pz], [x + a + px, 4.14, z + c + pz], [x - a + px, 4.14, z - c + pz], '#fffbe9', 1.2) } } }
    b.w(XM - .02, UZ1, XM - .02, UZ0, 0, 4.2, '#d9d2c4', .85); b.q([-14.6, 1.05, -12.9], [-8.1, 1.05, -12.9], [-8.1, 4.2, -12.9], [-14.6, 4.2, -12.9], '#cfe6f7', 1);
    put(b.geo(), M.v, g); const rm = bm({ map, vertexColors: true, side: T.DoubleSide }); rm.userData.keep = true; put(f.geo(), rm, g); return g
  }
  const PAL = [0xf1f1ee, 0xe6e6e2, 0x2a2d31, 0x9aa1a7, 0x5d656d, 0x7c2326, 0x26436b, 0xcfc8ba, 0x38564a, 0x17191c];
  /* ---- B1 車道水瀑端景（官方情境圖）：岩牆、三層水幕、水池、環形吊燈、松樹。平面圖沒有標位置，放在一樓坡道正前方的牆是推估 ---- */
  function fall(g0) {
    const b = bag(), x = 22.4, g = new T.Group(); g.position.set(XX(237) - 22.4 * .6, 0, ZZ(800) + 7.8 * .5); g.scale.set(.6, .8, .5); g0.add(g); let s = 5; const rn = () => (s = s * 16807 % 2147483647) / 2147483647; for (let y = 0; y < 4.4; y += .62) for (let z = -12.2; z < -3.6;) { const w = .7 + rn() * 1.2, d = .15 + rn() * .4; b.box(x - d, x, y, y + .58, z, Math.min(-3.4, z + w - .04), ['#6f6a62', '#7d776d', '#5f5b55', '#88807a'][rn() * 4 | 0], .75 + rn() * .3); z += w }
    b.box(x - 1.5, x - 1.3, 0, .5, -12.2, -3.4, '#3f4449', 1); b.box(x - 1.5, x, 0, .5, -12.2, -12, '#3f4449', 1); b.box(x - 1.5, x, 0, .5, -3.6, -3.4, '#3f4449', 1); for (const [y, z0, z1, d] of [[3.5, -8.9, -7.1, .75], [2.3, -9.6, -6.6, .95], [1.15, -10.6, -5.4, 1.12]]) b.box(x - d, x, y - .12, y, z0, z1, '#8b857b', 1);
    const pine = (px, pz) => { b.box(px - .06, px + .06, .5, 1.25, pz - .06, pz + .06, '#5a4030', 1); for (const [dx, dy, dz, r] of [[0, 1.45, 0, .46], [-.3, 1.15, .45, .38], [.05, 1.22, -.48, .4], [-.15, 1.78, .1, .32]]) { const e = new T.SphereGeometry(r, 12, 7).scale(1, .38, 1), N = e.attributes.normal, a = []; for (let i = 0; i < N.count; i++) { const k = .5 + .45 * Math.max(0, N.getY(i)) + (i * 7 % 5) * .03, c = lin('#4f8246'); a.push(c.r * k, c.g * k, c.b * k) } e.setAttribute('color', new T.Float32BufferAttribute(a, 3)); put(e, M.v, g).position.set(px + dx, dy, pz + dz) } }; pine(x - .85, -4.6);
    put(b.geo(), M.v, g);
    const wt = cv(128, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#d9f4ff'); q.addColorStop(1, '#8fd4f5'); c.fillStyle = q; c.fillRect(0, 0, w, h); let k = 3; const r = () => (k = k * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '70,160,215'},${.15 + r() * .35})`; c.fillRect(r() * w, r() * h, 1 + r() * 4, 20 + r() * 90) } }); wt.wrapS = wt.wrapT = T.RepeatWrapping; wf = [wt];
    const wm = bm({ map: wt, transparent: true, opacity: .85, depthWrite: false }), pm = bm({ color: lin('#3aa7dc'), transparent: true, opacity: .85 });
    for (const [y0, y1, z0, z1, d] of [[2.3, 3.5, -8.7, -7.3, .8], [1.15, 2.3, -9.4, -6.8, 1.0], [.42, 1.15, -10.4, -5.6, 1.17]]) { const m = put(new T.PlaneGeometry(z1 - z0, y1 - y0), wm, g); m.rotation.y = -Math.PI / 2; m.position.set(x - d, (y0 + y1) / 2, (z0 + z1) / 2); m.renderOrder = -7.5 }
    const pl = put(new T.PlaneGeometry(1.3, 8.4), pm, g); pl.rotation.x = -Math.PI / 2; pl.position.set(x - .65, .44, -7.8);
    const rm = bm({ color: 0xfff6e2 }); for (const [dx, dz, r, y] of [[-3.2, -9.5, .9, 4.1], [-2.1, -7.6, 1.2, 3.8], [-3.6, -5.9, .75, 4.2], [-1.6, -10.8, .65, 3.95], [-4.4, -7.8, .55, 4.25]]) { const m = put(new T.TorusGeometry(r, .045, 6, 40), rm, g); m.rotation.x = Math.PI / 2; m.position.set(x + dx, y, dz) }
  }
  function build() {
    if (G) return G; G = new T.Group(); const o = tower; G.position.copy(o.position); G.rotation.copy(o.rotation); G.visible = false; S.add(G);
    M = { v: bm({ vertexColors: true, side: T.DoubleSide }), band: BAND.map(c => bm({ color: lin(c), vertexColors: true, side: T.DoubleSide })), ramp: bm({ map: rampT(), vertexColors: true, side: T.DoubleSide }), body: bm({ vertexColors: true }), rest: bm({ vertexColors: true }), sc: bm({ vertexColors: true }) };
    const fg = floorGeo(HOLE), fg5 = floorGeo(null), ft = [floorTex(0), floorTex(1)], fm = ft.map(t => bm({ map: t, side: T.DoubleSide })), sp = {}, [cb, cr] = PKV.carGeo(), sh = {}, sg = PKV.scooterGeo(), O = new T.Object3D(), C = new T.Color(); let q = 11; const rn = () => (q = q * 16807 % 2147483647) / 2147483647;
    lv = P.LV.map((_, l) => {
      const g = new T.Group(); g.position.y = Y[l]; G.add(g); const k = l === 0 ? 0 : l === 5 ? 5 : 1, own = k === 0 || k === 5 || !sh[1] ? shell(l) : sh[1]; if (!sh[k]) sh[k] = own;
      /* 柱上的樓層號、往上往下的指示每層不同，用各層自己的貼圖 */
      put(own[0], M.v, g); put(own[1], M.band[l], g); put(own[2], bm({ map: signT(l), side: T.DoubleSide }), g); put(own[3], M.v, g); put(l < 5 ? fg : fg5, fm[l ? 1 : 0], g);
      if (l) { const v = l === 1 || l === 5 ? l : 2, q = sp[v] || (sp[v] = spiral(v)); put(q[0], M.ramp, g); put(q[1], M.v, g) } else put(rampGeo(), M.ramp, g);
      /* 停著的車（示意，約六成） */
      const L = P.all[l], bi = new T.InstancedMesh(cb, M.body, L.length), ri = new T.InstancedMesh(cr, M.rest, L.length), pk = L.map(t => rn() < .6 ? [t, PAL[rn() * PAL.length | 0], .94 + rn() * .08, rn() < .7] : null);
      for (const im of [bi, ri]) { im.renderOrder = -8; im.layers.set(LY); im.frustumCulled = false; g.add(im) } cars[l] = { pk, bi, ri, O, C };
      if (!l) { fall(g); motos = P.moto.map(t => rn() < .62 ? [t, PAL[rn() * PAL.length | 0], (rn() - .5) * .1] : null); mim = new T.InstancedMesh(sg, M.sc, P.moto.length); mim.renderOrder = -8; mim.layers.set(LY); mim.frustumCulled = false; g.add(mim) }
      return g
    });
    /* 自己的車：白色 Tesla Model Y，前方有頭燈光；機車是香檳金 */
    own = new T.Group(); car = new T.Group(); own.add(car); const pb = bm({ vertexColors: true, color: lin('#d8b878') }), pw = bm({ vertexColors: true, side: T.DoubleSide, color: lin('#f6f7f8') }), [tb, tr] = PKV.teslaGeo(); for (const [g, m] of [[tb, pw], [tr, M.v]]) { const o = new T.Mesh(g, m); o.renderOrder = -7.8; o.layers.set(LY); car.add(o) }
    { const m = new T.Mesh(new T.PlaneGeometry(.62, .07), bm({ map: cv(512, 58, (c, w, h) => { c.fillStyle = '#1b1f24'; c.fillRect(0, 0, w, h); c.fillStyle = '#eef0f2'; c.font = '600 40px "Helvetica Neue",Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; [...'TESLA'].forEach((t, i) => c.fillText(t, w * (.12 + .19 * i), h * .54)) }) })); m.rotation.y = -Math.PI / 2; m.position.set(-2.445, .902, 0); m.renderOrder = -7.75; m.layers.set(LY); car.add(m) }   /* 車尾字樣 */
    const bt = cv(128, 256, (c, w, h) => { const im = c.createRadialGradient(w / 2, h * .95, 4, w / 2, h * .8, h * .8); im.addColorStop(0, 'rgba(255,244,214,.75)'); im.addColorStop(1, 'rgba(255,244,214,0)'); c.fillStyle = im; c.beginPath(); c.moveTo(w * .38, h); c.lineTo(0, 0); c.lineTo(w, 0); c.lineTo(w * .62, h); c.fill() }), bl = new T.Mesh(new T.PlaneGeometry(4.4, 8), bm({ map: bt, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); bl.rotation.set(-Math.PI / 2, 0, -Math.PI / 2, 'YXZ'); bl.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); bl.position.set(6.4, .06, 0); bl.renderOrder = -7.6; bl.layers.set(LY); own.add(bl); own.userData.beam = bl;
    const sd = new T.Mesh(new T.PlaneGeometry(5.2, 2.5), bm({ map: cv(128, 64, (c, w, h) => { c.save(); c.scale(1, .5); const q = c.createRadialGradient(64, 64, 20, 64, 64, 62); q.addColorStop(0, 'rgba(0,0,0,.55)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); c.restore() }), transparent: true, depthWrite: false })); sd.rotation.x = -Math.PI / 2; sd.position.y = .03; sd.renderOrder = -7.7; sd.layers.set(LY); own.add(sd); own.userData.shadow = sd;
    bikeV = new T.Group(); { const o = new T.Mesh(sg, pb); o.rotation.y = Math.PI / 2; o.renderOrder = -7.8; o.layers.set(LY); bikeV.add(o) } own.add(bikeV);
    G.add(own); ap = approach(); return G
  }
  /* 目標車位空出來，其餘照種子停車 */
  function park(t) {
    const m = t && t.k === 'moto'; car.visible = !m; bikeV.visible = m; own.userData.shadow.scale.set(m ? .4 : 1, m ? .35 : 1, 1);
    { let i = 0; const c0 = cars[0], { O, C } = c0; for (const q of motos) { if (!q || q[0] === t) continue; const a = q[0], k = Math.min(1, a.L / 1.9); O.position.set(a.x + a.dx * .05, 0, a.z + a.dz * .05); O.rotation.set(0, Math.atan2(a.dx, a.dz) + q[2], 0); O.scale.setScalar(k); O.updateMatrix(); mim.setMatrixAt(i, O.matrix); mim.setColorAt(i++, C.set(q[1]).convertSRGBToLinear()) } mim.count = i; mim.instanceMatrix.needsUpdate = true; mim.instanceColor.needsUpdate = true }
    cars.forEach(({ pk, bi, ri, O, C }, l) => { let i = 0; pk.forEach(v => { if (!v || t && l === t.l && v[0].n === t.n) return; const a = v[0], f = v[3] ? 1 : -1; O.position.set(a.x + (f < 0 ? 0 : a.dx * .1), 0, a.z + (f < 0 ? 0 : a.dz * .1)); O.rotation.set(0, Math.atan2(-a.dz * f, a.dx * f), 0); O.scale.setScalar(v[2]); O.updateMatrix(); bi.setMatrixAt(i, O.matrix); ri.setMatrixAt(i, O.matrix); bi.setColorAt(i++, C.set(v[1]).convertSRGBToLinear()) }); bi.count = ri.count = i; for (const m of [bi, ri]) m.instanceMatrix.needsUpdate = true; if (bi.instanceColor) bi.instanceColor.needsUpdate = true }) }
  /* 只畫鏡頭所在樓層與上下一層 */
  function near(y, deep) { ap.visible = deep; lv.forEach((g, l) => { g.visible = y > Y[l] - 4.6 && y < Y[l] + (l ? 6.9 : 9) }) }
  function free() { if (!G) return; S.remove(G); G.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); const m = o.material; if (m.map && !m.userData.keep) m.map.dispose(); m.dispose() }); G = null; lv = []; cars = []; own = null; wf = []; motos = [] }
  return { LY, BAND, build, park, near, free, get own() { return own }, get g() { return G }, tick(t) { if (wf[0]) wf[0].offset.y = t * .55 % 1 } }
})();
