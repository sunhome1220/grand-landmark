/* ---------- 貴陽街二段的實景（Sean 2026/12/28 早上拍的六段影片，影片沒有放進頁面） ----------
   青山宮牌樓（西園路口西側，橫匾「艋舺青山宮」「台北第一街」）與街上的彩色燈籠、龍山寺山門與圍牆、西昌街口的「合義成」轉角樓與紅磚老屋、西園路以東的紅磚路面。
   有依據：位置照臺北市 114 年模型的輪廓，樣子、顏色、字照影片。示意：尺寸用影片裡的人與機車比例估（誤差約 0.5 m），剪黏與對聯只取大意，燈籠數量與顏色排列、圍牆長度是示意。
   青山宮祭典的燈籠可能只掛一段時間 */
const GYG = (() => {
  const X0 = 2345, Z0 = -650, w = (x, z) => [X0 + x, Z0 + z], LL = (x, z) => [25.0342874 - (Z0 + z) / 111320, 121.4766518 + (X0 + x) / 100890];
  const GATE = w(1.6, 372.1), HY = [103.1, -1.5, 90.6, -1.1, 87.1, 2.4, 85.8, 6.2, 95.2, 6.6, 103.1, 6.9], BR = [99, -21.6, 90.8, -21.7, 90.6, -14.1, 103.2, -14.9, 103.9, -22.3];
  /* 資料把山門當成 4 m 高的實心方塊，擋住整座廟；拿掉改畫牌樓 */
  const old = q => { const [x, z] = JNF.cent(q); return Math.hypot(x - GATE[0], z - GATE[1]) < 2.5 };
  /* 這幾面牆自己畫，歷史時間軸不要再補示意的招牌 */
  const own = (x, z) => [HY, BR].some(f => { for (let i = 0; i < f.length; i += 2) { const j = (i + 2) % f.length; if (Math.hypot(x - (f[i] + f[j]) / 2, z - (f[i + 1] + f[j + 1]) / 2) < .6) return true } return false });
  const CL = [[-83, 6.5], [-45, 3], [-15, 0], [25, -3.5], [55, -5.5], [105, -7.5], [155, -10.5], [183, -9], [212, 5]], zc = x => { for (let i = 0; i < CL.length - 1; i++) if (x <= CL[i + 1][0]) { const t = (x - CL[i][0]) / (CL[i + 1][0] - CL[i][0]); return CL[i][1] + (CL[i + 1][1] - CL[i][1]) * t } return 5 };
  /* 字：p0、p1＝左右兩端（世界座標 x,z），由左往右排；要由右往左讀的先把字反過來 */
  function text(t, p0, p1, y0, y1, bg, fg, k = .72, serif = true) {
    const W = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), H = y1 - y0, c = document.createElement('canvas'), h = 128; c.height = h; c.width = Math.min(2048, Math.round(h * W / H)); const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, h) } g.fillStyle = fg; g.font = `700 ${Math.round(h * k)}px ${serif ? '"Noto Serif TC","Songti TC","PMingLiU",serif' : '"Noto Sans TC","PingFang TC",sans-serif'}`; g.textAlign = 'center'; g.textBaseline = 'middle'; [...t].forEach((s, i) => g.fillText(s, c.width * (i + .5) / t.length, h * .54));
    const x = new T.CanvasTexture(c); x.anisotropy = 4; x.encoding = T.sRGBEncoding; const m = new T.MeshStandardMaterial({ map: x, roughness: .8, transparent: !bg, alphaTest: bg ? 0 : .35 }); dimN(m, .8); const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute([p0[0], y0, p0[1], p1[0], y0, p1[1], p1[0], y1, p1[1], p0[0], y1, p0[1]], 3)); G.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); G.setIndex([0, 1, 2, 0, 2, 3]); G.computeVertexNormals(); S.add(new T.Mesh(G, m))
  }
  const xz = (K, u, v) => { const p = K.W(u, 0, v); return [p[0], p[2]] };
  /* 剪黏的龍：一節一節的小方塊，頭朝中間 */
  function dragon(K, s, a, b, y, v, k, P) { const n = 12; for (let i = 0; i < n; i++) { const t = i / (n - 1), u = s * (a + (b - a) * t), h = y + Math.sin(t * 8) * .2 * k + t * .25 * k; K.box(u, v, h, Math.abs(b - a) / n * 1.35, .26 * k, .3 * k, P[i & 1]); if (i % 2) K.box(u, v, h + .3 * k, .08, .07, .17 * k, P[2]) } K.box(s * (a - .14 * k), v, y + .22 * k, .42 * k, .34 * k, .36 * k, P[0]); K.box(s * (a - .3 * k), v, y + .52 * k, .12 * k, .4 * k, .16 * k, P[2]) }
  function tiles(K, c, a, b, y, H, A, B) { const n = Math.round(a * 2 / .4); for (let i = 0; i <= n; i++) { const u = c - a + 2 * a * i / n; for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) { const t = (k + .5) / 4; K.box(u, s * b * t, y + H * (1 - t) * (1 - .22 * t) + .03, .15, b / 4 + .03, .1, A) } K.box(u, s * b, y - .06, .2, .07, .18, B) } } }

  /* ---- 青山宮牌樓：兩柱、單簷，正面朝東 ---- */
  function qs() {
    const C = TPELM.C, K = TPELM.kit(...LL(-10.6, -.3), 0), ST = C('#c9c7c1'), S2 = C('#aeaca6'), BS = C('#5a2c26'), GO = C('#d0a52c'), GR = C('#3f7a58'), G2 = C('#2f6650'), OR = C('#b4603c'), DR = C('#6e1f1c'), BL = C('#2f6fa0'), RD = C('#c43a2c'), LG = C('#7fae3c'), Y = C('#e0bd3a'), Q = .3;
    for (const u of [-3.85, 3.85]) { K.box(u, 0, Q, 1.6, 1.6, .16, BS); K.box(u, 0, Q + .16, 1.4, 1.4, .62, BS); K.box(u, 0, Q + .78, 1.55, 1.55, .12, BS); for (const s of [-1, 1]) { K.box(u, s * .71, Q + .24, .95, .04, .46, GO); K.box(u + s * .71, 0, Q + .24, .04, .95, .46, GO); K.box(u, s * .735, Q + .36, .26, .02, .22, BS) }
      K.box(u, 0, Q + .9, 1, 1, 5.6, ST); for (let k = 1; k < 6; k++) K.box(u, 0, Q + .9 + k * .95, 1.015, 1.015, .025, S2); for (const s of [-1, 1]) { K.box(u, s * .51, Q + 5.55, .55, .02, .6, S2); for (let k = 0; k < 8; k++) K.box(u, s * .512, Q + 1.7 + k * .46, .2, .02, .28, C('#c2b48a')) } }   /* 對聯只示意 */
    K.box(0, 0, 5.75, 6.8, .5, .42, ST); K.box(0, 0, 6.42, 7.4, .5, .86, DR); K.box(0, 0, 7.28, 10, 1.5, .14, DR); K.box(0, 0, 7.42, 10.9, 2.5, .12, BS);
    for (const s of [-1, 1]) for (const u of [-3, 3]) K.box(u, s * .27, 6.5, 1.1, .03, .7, BL);
    ZUSHI.gable(C('#4f8074'), K, 0, 0, 7.5, 5.7, 1.65, 1.15, OR, C('#9c4f33'), GR, true, .9); tiles(K, 0, 5.5, 1.65, 7.5, 1.15, OR, GR);
    /* 脊：花草剪黏帶、雙龍、火珠 */
    for (let i = 0; i < 38; i++) { const u = -4.9 + i * 9.8 / 37, l = Math.pow(Math.abs(u) / 5.7, 3) * .5; K.box(u, 0, 8.75 + l, .27, .48, .5, [BL, GR, RD, Y, C('#d9d3c6'), GR][i * 7 % 6]) }
    for (const s of [-1, 1]) { dragon(K, s, 2.1, 4.1, 9.4, 0, 1.25, [LG, C('#a9b83e'), RD]); dragon(K, s, 5.2, 6.1, 7.9, 0, .7, [Y, LG, RD]) }
    K.box(0, 0, 9.25, 1.1, .3, .22, GR); K.box(0, 0, 9.45, .5, .34, .5, RD); for (const [u, h] of [[0, .6], [-.3, .42], [.3, .42]]) K.box(u, 0, 9.9, .09, .1, h, RD);
    const m = TPELM.glowMat(K, (u, y, v, c) => y > 5.7 && y < 7.4 ? .6 : y > 1 && y < 5.7 ? .18 : 0, 0xffd090); m.material.side = T.DoubleSide; m.castShadow = m.receiveShadow = true;
    /* 東面，北在右：畫面左到右＝南到北，讀法由右往左 */
    for (const s of [1, -1]) { text('宮山青舺艋', xz(K, -2.4 * s, .27 * s), xz(K, 2.4 * s, .27 * s), 6.5, 7.2, '#6e1f1c', '#dcb545', .8); text('街一第北台', xz(K, -1.5 * s, .265 * s), xz(K, 1.5 * s, .265 * s), 5.78, 6.14, '#b9b8b3', '#2c2c2c', .86) }
    /* 橫梁下五顆大燈籠、街上一排排彩色燈籠 */
    const L = [], CO = ['#f0c93a', '#d8372f', '#f2f0e8', '#8c7fd0', '#8fc3e6', '#c5dc4a', '#f0954a', '#e9a9c0'].map(C); for (let i = 0; i < 5; i++) L.push([...w(-10.1, -.3 + (i - 2) * 1.2), 5.42, .34, 0]); for (let x = -15, r = 0; x > -66; x -= 1.5, r++) for (let k = 0; k < 7; k++) { const h = Math.abs(Math.sin(r * 12.9 + k * 78.2) * 43758.5) % 1, t = (k + .5) / 7 * 2 - 1; L.push([...w(x + (h - .5) * .7, zc(x) + t * 3.6), 5.1 + t * t * .75 + (h - .5) * .35 + (r % 4 ? 0 : .3), .19 + h * .04, 1 + (h * 7919 | 0) % 7]) }
    const g = new T.SphereGeometry(1, 8, 6), mt = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .7 }), im = new T.InstancedMesh(g, mt, L.length), o = new T.Object3D(); dimN(mt, .9); L.forEach(([x, z, y, r, c], i) => { o.position.set(x, y, z); o.scale.set(r, r * .92, r); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, CO[c]) }); im.frustumCulled = false; S.add(im);
    text('宮山青舺艋', w(-9.74, 2.7), w(-9.74, -3.3), 5.18, 5.66, '', '#c3281f', .86)
  }

  /* ---- 龍山寺山門：四柱三間、重簷，正面朝南；兩側圍牆 ---- */
  function ls() {
    const C = TPELM.C, K = TPELM.kit(...LL(1.6, 372.1), 89), ST = C('#c6c3bb'), S2 = C('#aaa79f'), GO = C('#c79b2e'), DR = C('#5c1f1c'), RB = C('#a8372c'), GR = C('#4c7a62'), G2 = C('#3a5f52'), OR = C('#a8603f'), BL = C('#3a6a96'), GY1 = C('#4b5450'), W1 = C('#d8d2c4'), Q = .3;
    for (const u of [-4.9, -2.55, 2.55, 4.9]) { K.box(u, 0, Q, .95, 1.6, .9, S2); K.box(u, 0, Q + .9, .82, .82, 4.35, ST); K.box(u, 0, Q + 5.25, .86, .86, .6, C('#c98f80')); for (let k = 0; k < 8; k++) K.box(u, .415, Q + 1.5 + k * .42, .16, .02, .24, S2) }
    for (const [u, l] of [[0, 4.3], [-3.73, 1.55], [3.73, 1.55]]) { K.box(u, 0, 5.62, l, .4, .5, GO); K.box(u, 0, 5.54, l, .5, .08, DR) }
    for (let k = 0; k < 4; k++) { const e = k * .28; K.box(0, 0, 6.15 + k * .17, 10.9 + e * 2, 1.3 + e * 2, .1, k & 1 ? DR : RB); for (let i = 0; i <= 26; i++) for (const s of [-1, 1]) K.box(-5.3 - e + i * (10.6 + e * 2) / 26, s * (.62 + e), 6.22 + k * .17, .14, .16, .12, k & 1 ? GO : C('#7d6a4c')) }
    /* 下簷四面坡、中間升起一層 */
    K.roof(0, 0, 6.9, 6.9, 2.35, 3.6, .75, 1.05, .55, OR); K.box(0, 0, 6.8, 13.2, 4.3, .1, G2); for (let i = 0; i <= 34; i++) for (const s of [-1, 1]) { const u = -6.6 + i * 13.2 / 34, l = Math.pow(Math.abs(u) / 6.9, 4) * .55; K.box(u, s * 2.32, 6.84 + l, .24, .16, .2, GR) }
    K.box(0, 0, 7.75, 6.7, 1.3, .95, DR); for (let k = 0; k < 2; k++) for (let i = 0; i <= 18; i++) for (const s of [-1, 1]) K.box(-3.2 + i * 6.4 / 18, s * (.7 + k * .2), 8.1 + k * .28, .15, .16, .15, k ? GO : RB); K.box(0, .72, 7.95, .5, .08, .75, GO);
    ZUSHI.gable(C('#5f8a86'), K, 0, 0, 8.72, 3.75, 1.45, .95, OR, C('#8e4f36'), GR, true, .8); tiles(K, 0, 3.6, 1.45, 8.72, .95, OR, GR);
    const MX = [BL, GR, RB, GO, W1]; for (let i = 0; i < 24; i++) { const u = -3.1 + i * 6.2 / 23; K.box(u, 0, 9.72 + Math.pow(Math.abs(u) / 3.75, 3) * .4, .27, .42, .4, MX[i * 7 % 5]) }
    for (const s of [-1, 1]) { dragon(K, s, 1.5, 2.7, 10.25, 0, .85, [C('#6f9aa0'), GR, RB]); dragon(K, s, 4.2, 5.2, 7.95, 0, .85, [C('#6f9aa0'), GR, RB]); for (let k = 0; k < 9; k++) { K.box(s * (3.9 + k * .17), 0, 7.75 + k * .02 + k * k * .022, .2, .26, .3, MX[k % 5]); K.box(s * (5.4 + k * .16), 1.5 + k * .05, 7.1 + k * .11, .16, .16, .24, MX[(k + 2) % 5]) } }
    K.box(0, 0, 10.05, .6, .3, .5, GR); K.box(0, 0, 10.5, .36, .28, .36, RB); for (let k = -3; k <= 3; k++) K.box(k * .13, 0, 10.8, .05, .06, .42 - Math.abs(k) * .07, GO);
    /* 鏤空鐵門 */
    for (const [a, b] of [[-2.1, 2.1], [-4.45, -3], [3, 4.45]]) { const n = Math.round((b - a) / .24); for (let i = 0; i <= n; i++) K.box(a + (b - a) * i / n, -.1, Q, .06, .06, 2.9, GY1); for (const y of [.35, 1.2, 1.9, 2.7]) K.box((a + b) / 2, -.1, Q + y, b - a, .07, .1, GY1) }
    /* 圍牆：灰石牆、彩色花磚帶、紅柱、綠瓦 */
    for (const [a, b] of [[-29, -5.5], [5.5, 26.5]]) { const L = b - a, c = (a + b) / 2; K.box(c, 0, Q, L, .4, 1.75, C('#a9a8a3')); K.box(c, 0, Q + 1.75, L, .24, .85, C('#7f929c')); K.box(c, 0, Q + 2.6, L, .5, .14, RB); K.box(c, 0, Q + 2.74, L, 1.3, .1, C('#3f8a78')); K.box(c, 0, Q + 2.84, L, .8, .16, C('#357a6a')); K.box(c, 0, Q + 3, L, .3, .16, C('#4a9a86')); const n = Math.round(L / 2.4); for (let i = 0; i <= n; i++) K.box(a + L * i / n, 0, Q + 1.75, .2, .46, .85, RB); for (let i = 0; i < L / .6; i++) K.box(a + .3 + i * .6, .13, Q + 1.95, .34, .03, .42, i % 2 ? W1 : BL) }
    K.box(6.9, 1.3, Q, .9, .6, 2.3, C('#4a4742')); K.box(6.9, 1.4, Q, 1.6, 1, .5, C('#6b675f'));
    const m = TPELM.glowMat(K, (u, y, v, c) => Math.abs(u) < 7 && y > 5.3 && y < 9 ? .55 : Math.abs(u) < 5.5 && y < 5.3 ? .2 : 0, 0xffc880); m.material.side = T.DoubleSide; m.castShadow = m.receiveShadow = true;
    { const a = xz(K, 6.65, 1.62), b = xz(K, 7.15, 1.62); ['龍', '山', '寺'].forEach((t, i) => text(t, a, b, 1.95 - i * .45, 2.4 - i * .45, '', '#c9a64a', .9)) }
  }

  /* ---- 西昌街口：合義成（切角三層樓）與對面的紅磚老屋 ---- */
  function corner() {
    const C = TPELM.C, K = TPELM.kit(...LL(0, 0), 0), W1 = C('#b7b3aa'), W2 = C('#9a968d'), DK = C('#2f3437'), GL = C('#56636a'), FR = C('#3f4346'), RF = C('#5c5e5c'), BLU = C('#2f5fae'), PL = C('#c0a060'), BK = C('#8d4a37'), B2 = C('#a65a42'), PT = C('#8b8680');
    const ed = f => JNF.edges(f.map((v, i) => v + (i & 1 ? Z0 : X0))), on = (e, t, y, l, h, d, c, o = 0) => JNF.obox(K.o, e.x0 + e.ux * t + e.nx * (d / 2 + o), y + h / 2, e.z0 + e.uz * t + e.nz * (d / 2 + o), e.ux, e.uz, l, h, d, c);
    const E = ed(HY).filter(e => e.mx < X0 + 97 && e.nz < .3); let main = null;
    for (const e of E) { const L = e.L, n = L > 9 ? 4 : 1; if (Math.abs(e.nx) > .5 && Math.abs(e.nz) > .5) main = e;
      on(e, L / 2, 3.3, L + .2, 7, .14, W1); on(e, L / 2, 10.3, L + .1, 2.9, .1, RF); on(e, L / 2, .3, L, 3, .08, DK); for (const y of [3.3, 6.7, 9.9]) on(e, L / 2, y, L + .5, .22, .42, W2); on(e, L / 2, 10.1, L + .3, .75, .24, W2);
      for (const t of [.35, L - .35]) on(e, t, .3, .6, 3, .4, W1); if (L > 4.5) for (const t of L > 9 ? [L * .25, L * .5, L * .75] : [L * .3, L * .7]) on(e, t, .3, .34, 3, .34, PL);
      for (const y of [4.55, 7.8]) for (let k = 0; k < n; k++) { const c = L * (k + .5) / n, s = L / n; for (const [d, wd] of s < 3.4 ? [[-.75, .95], [.75, .95]] : s < 4.3 ? [[-1.25, .8], [0, 1.4], [1.25, .8]] : [[-1.7, .8], [0, 1.9], [1.7, .8]]) { on(e, c + d, y, wd, 1.6, .03, GL, .15); on(e, c + d, y + 1.05, wd, .06, .05, FR, .15); for (let q = 0; q <= Math.round(wd / .48); q++) on(e, c + d - wd / 2 + q * wd / Math.round(wd / .48), y, .06, 1.6, .05, FR, .15) } }
      on(e, L / 2, 3.02, L + .3, .1, 1.3, BLU); on(e, L / 2, 2.8, L + .3, .25, .05, BLU, 1.26) }
    /* 屋頂鐵架棚 */
    for (const e of E) for (let t = .3; t < e.L; t += 2.2) on(e, t, 10.8, .1, 2.4, .1, C('#4a4c4b'), .12);
    /* 紅磚老屋：磚牆露出、灰泥剝落；一樓攤位 */
    const F = ed(BR).filter(e => e.nx < -.7 || e.nz > .7); F.forEach((e, j) => { const L = e.L; on(e, L / 2, 3, L, 5.9, .12, BK); for (let y = 3.2; y < 8.7; y += .36) for (let t = .3; t < L - .2; t += .62) { const h = Math.abs(Math.sin(y * 91.7 + t * 47.3 + j) * 4375.85) % 1; if (h > .45) on(e, t + (Math.round(y / .36) & 1) * .3, y, .5, .26, .03, h > .8 ? B2 : BK, .12) } for (const [t, y, l, h] of [[.3, 6.6, .42, 1.3], [.52, 4, .5, 1.5], [.78, 5.7, .3, 1], [.18, 3.6, .24, 1.1]]) on(e, L * t, y, L * l, h, .05, PT, .12); on(e, L / 2, 5.95, L, .2, .1, W2, .1); on(e, L / 2, .3, L, 2.6, .1, DK); on(e, L / 2, 2.85, L + .2, .12, 1.5, C('#7d7f7a')); on(e, L / 2, 2.35, L * .8, .5, .06, C('#c02f45'), 1.3); for (const t of [.2, L - .2]) on(e, t, .3, .3, 2.6, .3, W2) });
    const m = TPELM.glowMat(K, (u, y, v, c) => c[2] > c[0] * 1.05 && y > 4 ? .35 : y < 2.8 && y > .2 ? .12 : 0, 0xffd9a0); m.material.side = T.DoubleSide; m.castShadow = m.receiveShadow = true;
    if (main) { const e = main, d = .45, p = t => [e.x0 + e.ux * t + e.nx * d, e.z0 + e.uz * t + e.nz * d], a = p(e.L / 2 - 1.7), b = p(e.L / 2 + 1.7), flip = e.nx * (b[1] - a[1]) - e.nz * (b[0] - a[0]) > 0; text('成義合', flip ? b : a, flip ? a : b, 3.42, 4.1, '', '#3a3c3c', .86) }
  }

  /* ---- 西園路以東的紅磚路面 ---- */
  function road() {
    const P = []; const seg = (x0, x1) => { for (let x = x0; x < x1; x += 4) { const a = x, b = Math.min(x1, x + 4), za = zc(a), zb = zc(b), h = 2.9; for (const [x, z] of [[a, za - h], [b, zb + h], [b, zb - h], [a, za - h], [a, za + h], [b, zb + h]]) P.push(X0 + x, .47, Z0 + z) } }; seg(13, 70); seg(90, 196);
    const g = new T.BufferGeometry(), N = new Float32Array(P.length); for (let i = 1; i < N.length; i += 3) N[i] = 1; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); const m = new T.MeshStandardMaterial({ color: 0x96605a, roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); dimN(m, .42); const o = new T.Mesh(g, m); o.receiveShadow = true; S.add(o)
  }
  return { old, own, build() {
    qs(); ls(); corner(); road();
    LMK.push({ name: '青山宮牌樓', x: X0 - 10.6, z: Z0 - .3, top: 11, y0: .01, r: 6, a: '台北第一街 貴陽街二段 西園路一段 艋舺青山宮 燈籠 萬華', va: 1.5, vd: 19, ch: 2.2 }, { name: '龍山寺山門', x: GATE[0], z: GATE[1], top: 11, y0: .01, r: 30, a: '艋舺龍山寺 廣州街 萬華', va: 3.12, vd: 27, ch: 5 })
  } }
})();
