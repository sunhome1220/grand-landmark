/* ---------- 康定路祖師廟山門旁的整排店面、對街 YouBike、貴陽街口第一銀行 ----------
   Sean 2026/12/30 傳對街夜景照：「連ubike都加入」。照片可見：七爺鹹酥雞（鐵皮二樓、鐵捲門）、阿波伯楊桃汁、紅磚街屋的臭豆腐店、第一銀行萬華分行、前景一排 YouBike。
   看板上的宣傳人物、電話、車牌不畫。店內擺設、車輛與腳踏車的數量是示意；YouBike 從 2021 年起出現（推估，設站日期沒查到）。 */
const KDROW = (() => {
  const FN = '"Noto Sans TC","PingFang TC",sans-serif', bikes = new T.Group();
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t };
  const edge = (p, q, ox, oz) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, s = -uz * ox + ux * oz < 0 ? -1 : 1; return { p, L, ux, uz, nx: -uz * s, nz: ux * s } };
  const at = (e, t, off) => [e.p[0] + e.ux * t + e.nx * off, e.p[1] + e.uz * t + e.nz * off];
  /* 一格材質：lit 0＝夜裡變暗；大於 0＝夜裡自己亮 */
  const mat = (map, lit) => { const m = new T.MeshStandardMaterial(lit ? { map, roughness: .7, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 } : { map, roughness: .85 }); if (lit) nightMats.push({ get emissiveIntensity() { return m.emissiveIntensity / lit }, set emissiveIntensity(v) { m.emissiveIntensity = v * lit } }); else dimN(m, .55); return m };
  const text = (g, s, x, y, f, c, al) => { g.fillStyle = c; g.font = f + ' ' + FN; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y) };
  const sign = (w, h, bg, f) => cv(w, h, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); f(g, W, H); g.strokeStyle = 'rgba(40,40,40,.6)'; g.lineWidth = 5; g.strokeRect(2, 2, W - 4, H - 4) });
  const vsign = (bg, fg, cols) => cv(cols.length * 96, 512, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); cols.forEach((s, c) => { const n = s.length, d = Math.min(92, (H - 40) / n); [...s].forEach((k, i) => text(g, k, W - 48 - c * 96, H / 2 + (i - (n - 1) / 2) * d, '800 ' + Math.round(d * .78) + 'px', fg)) }); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 5; g.strokeRect(4, 4, W - 8, H - 8) });
  /* 立面：S＝每公尺像素，y 往上 */
  const face = (w, h, f) => cv(Math.round(w * 72), Math.round(h * 72), (g, W, H) => f((x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x * 72, H - (y + b) * 72, a * 72, b * 72) }, g, H));
  let sd = 9; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const bricks = (R, x, y, w, h) => { R(x, y, w, h, '#8a4a34'); for (let j = 0; j * .13 < h - .05; j++) for (let i = 0; i * .3 < w; i++) { const X = x + i * .3 + (j % 2 ? .15 : 0); if (X + .27 < x + w) R(X, y + j * .13, .27, .11, ['#a5583c', '#96492f', '#b06546', '#84402c'][rn() * 4 | 0]) } };
  const win = (R, x, y, w, h) => { R(x - .1, y - .12, w + .2, h + .42, '#cbbfae'); R(x, y, w, h, '#2a2a2b'); R(x, y + h * .62, w, .06, '#8e7a63'); R(x + w / 2 - .03, y, .06, h, '#8e7a63') };
  const inside = (R, x, w, h, a, b) => { R(x, 0, w, h, a); for (let i = 0; i < w / .5 - 1; i++) R(x + .15 + i * .5, 1.55 + (i % 3) * .1, .38, .5, ['#f2ede0', '#e7c54a', '#d6473c', '#f7f7f2'][(i * 3 + 1) % 4]); R(x + .2, .1, w * .45, .95, b); R(x + .2, 1.05, w * .45, .06, '#dfe4e5'); R(x, h - .12, w, .12, '#ffffff') };

  function build() {
    const C = TPELM.C, K = TPELM.kit(25.0342874 + 660 / 111320, 121.4766518 + 2566 / 100890, 0), o = K.o, G = new T.Group(); S.add(G, bikes);
    const put = (e, t, off, y, w, h, d, c) => { const [x, z] = at(e, t, off); JNF.obox(o, x, y + h / 2, z, e.ux, e.uz, w, h, d, c) };
    const side = new T.MeshStandardMaterial({ color: 0x55585a, roughness: .8 }); dimN(side, .5);
    const board = (e, t, off, y, w, h, d, m) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), [side, side, side, side, m, side]), [x, z] = at(e, t, off + d / 2); q.position.set(x, y + h / 2, z); q.rotation.y = Math.atan2(e.nx, e.nz); q.castShadow = q.receiveShadow = true; G.add(q) };
    const flag = (e, t, y, w, h, m) => { const [x, z] = at(e, t, .15 + w / 2), q = new T.Mesh(new T.BoxGeometry(w, h, .22), [side, side, side, side, m, m]); q.position.set(x, y + h / 2, z); q.rotation.y = Math.atan2(e.ux, e.uz); q.castShadow = true; G.add(q) };   /* 垂直牆面的招牌 */
    const E1 = edge([2569.3, -671], [2568.5, -665.2], -1, 0), E2 = edge([2568.5, -665.2], [2566.6, -655.4], -1, 0), E3 = edge([2566.6, -655.4], [2570.5, -649.7], -1, .7), E4 = edge([2570.5, -649.7], [2577.2, -648.5], 0, 1);
    const GN = C('#3f7a55'), DK = C('#34373b'), ST = C('#8d9196'), RD = C('#b9332a'), TL = C('#d9d2c2'), BK = C('#9a4e36');

    /* 七爺鹹酥雞：鐵皮二樓 */
    const lit1 = face(5.8, 3, (R, g) => { R(0, 0, 5.8, 3, '#3c2f2b'); for (let y = 0; y < 3; y += .1) for (let x = 0; x < 5.8; x += .22) R(x, y, .2, .085, '#53382f'); R(.5, 0, 3.1, 2.75, '#33363a'); for (let y = .05; y < 2.7; y += .11) R(.5, y, 3.1, .05, '#45494e'); R(3.65, 1.1, .2, 1, '#cf4a3c'); inside(R, 4.45, 1.2, 2.7, '#d9efe6', '#8fa39b') });
    board(E1, 2.92, .02, 0, 5.8, 3, .06, mat(lit1, .32));
    board(E1, 2.92, .02, 3, 5.8, 5.2, .1, mat(face(5.8, 5.2, R => { R(0, 0, 5.8, 5.2, '#cfc6a8'); for (let x = 0; x < 5.8; x += .16) R(x, 0, .06, 5.2, '#b3aa8e'); R(.2, 1.75, 5.4, 2, '#7d6a45'); for (let i = 0; i < 5; i++) { R(.28 + i * 1.07, 1.83, .98, 1.25, '#1f2327'); R(.28 + i * 1.07, 3.15, .98, .5, '#2b3035') } R(0, 5, 5.8, .2, '#8c2f24') }), 0));
    board(E1, 3, .25, 3.15, 4.9, 1.35, .18, mat(sign(1024, 282, '#f3f1ec', (g, W, H) => { g.fillStyle = '#d4482f'; g.beginPath(); g.moveTo(0, 0); g.lineTo(170, 0); g.lineTo(0, 170); g.fill(); g.beginPath(); g.moveTo(W, H); g.lineTo(W - 170, H); g.lineTo(W, H - 170); g.fill(); g.strokeStyle = '#33302c'; g.lineWidth = 9; g.beginPath(); g.arc(200, 140, 78, .6, 5.6); g.stroke(); text(g, '七爺', 212, 142, '900 72px', '#33302c'); text(g, '炸出美味　吃出健康', 640, 104, '900 72px', '#d4482f'); text(g, '七爺鹹酥雞', 640, 204, '700 46px', '#33302c') }), .75));
    put(E1, 2.9, .6, 2.98, 5.8, .08, 1.1, ST);
    /* 阿波伯楊桃汁 */
    board(E2, 1.95, .02, 0, 3.8, 3.1, .06, mat(face(3.8, 3.1, R => { inside(R, 0, 3.8, 3.1, '#a9dcc0', '#e6d9a8'); R(2.4, 0, .5, 1.7, '#e9e2c4'); R(3, 0, .55, 1.2, '#efe9d2') }), .85));
    for (const t of [.12, 3.75]) put(E2, t, .3, 0, .32, 3.1, .5, GN);
    board(E2, 2.1, .3, 3.62, 3.3, 4.3, .16, mat(sign(660, 860, '#55794a', (g, W) => { g.strokeStyle = '#e8efdc'; g.lineWidth = 7; for (const [x, y, r] of [[140, 170, .5], [210, 210, -.3]]) { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.ellipse(0, 0, 44, 96, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(0, 0, 16, 92, 0, 0, 7); g.stroke(); g.restore() } text(g, '1960年代', 165, 350, '700 38px', '#e8efdc'); text(g, '大稻埕 阿波伯', 165, 400, '700 34px', '#e8efdc'); ['楊桃汁', '鳳桃汁', '蜜汁楊桃片', '古早味紅茶'].forEach((s, i) => text(g, s, 330, 110 + i * 100, '900 66px', '#fff', 'left')); g.fillStyle = '#486b3f'; g.fillRect(0, 520, W, 340) }), .4));
    board(E2, 2.1, .34, 3.14, 3.3, .46, .14, mat(sign(660, 92, '#5d2a22', (g, W) => text(g, '阿波伯楊桃汁', W / 2, 48, '900 66px', '#e2b7a0')), .4));
    flag(E2, .12, 4.1, .95, 3.7, mat(vsign('#f3f1ec', '#d4482f', ['吃出健康', '炸出美味']), .6)); board(E2, .75, 1, .05, .85, 1.85, .3, mat(vsign('#1f9a8c', '#fff', ['鳳桃冰']), 1.1)); put(E2, 1.95, .6, 3.02, 3.9, .07, 1.1, ST);

    /* 紅磚街屋：臭豆腐店與轉角 */
    const up = (w, n) => mat(face(w, 4.9, R => { bricks(R, 0, 0, w, 4.9); R(0, 4.6, w, .3, '#6e6a63'); for (let i = 0; i < n; i++) win(R, w * (i + .5) / n - .5, 1.55, 1, 1.95) }), 0);
    board(E2, 6.95, .02, 3.3, 6.1, 4.9, .14, up(6.1, 3)); board(E3, E3.L / 2, .02, 3.3, E3.L, 4.9, .14, up(E3.L, 3)); board(E4, E4.L / 2, .02, 3.3, E4.L, 4.9, .14, up(E4.L, 3));
    board(E2, 6.4, .02, 0, 5, 3.3, .06, mat(face(5, 3.3, R => { inside(R, 0, 4.1, 3, '#e9ece8', '#b9bfc2'); R(2.2, .1, 1.5, 1.35, '#c8d3d6'); R(4.1, 0, .9, 3.3, '#2a2c2e'); R(0, 3, 5, .3, '#5a4a40') }), .85));
    const tile = (w, g0) => mat(face(w, 3.3, R => { R(0, 0, w, 3.3, '#ddd7ca'); for (let y = 0; y < 3.3; y += .12) R(0, y, w, .015, '#b9b2a4'); for (let x = 0; x < w; x += .26) R(x, 0, .012, 3.3, '#c4bdae'); for (const [a, b] of g0) { R(a, 0, b, 2.75, '#26272a'); R(a, 2.75, b, .2, '#7b6a5a') } R(0, 3.05, w, .25, '#8f5540') }), .1);
    board(E2, 9.45, .02, 0, 1.1, 3.3, .1, tile(1.1, [])); board(E3, E3.L / 2, .02, 0, E3.L, 3.3, .1, tile(E3.L, [[1, 1.7], [3.9, 1.8]])); board(E4, E4.L / 2, .02, 0, E4.L, 3.3, .1, tile(E4.L, [[.9, 2], [3.8, 2]]));
    board(E2, 6.6, .28, 3.45, 4.1, 1.7, .2, mat(sign(900, 372, '#d3263f', (g, W) => { text(g, '脆皮臭豆腐・大腸麵線', W / 2, 112, '900 78px', '#fff'); text(g, '麻辣鴨血臭豆腐', W / 2, 256, '900 104px', '#fff') }), .95));
    flag(E2, 4.15, 3.5, 1, 3.2, mat(vsign('#d3263f', '#fff', ['麻辣鴨血臭豆腐', '大腸麵線']), .95)); put(E2, 6.5, .75, 3.18, 5, .08, 1.4, ST);
    for (const e of [E2, E3, E4]) put(e, e === E2 ? 6.95 : e.L / 2, .45, 8.2, e === E2 ? 6.1 : e.L + .5, .14, 1, C('#86888a'));
    for (const [e, t, n] of [[E1, 0, 0], [E2, 4, 6]]) for (let i = 0; i < n; i++) { const q = t + 1 + i * .7, f = 1 + (i % 2) * .5; put(e, q, f, 0, .3, .42, .3, RD); if (i % 3 === 1) { put(e, q, 1.55, .68, .75, .05, .75, TL); put(e, q, 1.55, 0, .07, .68, .07, DK) } }

    /* 機車：七爺門口五台 */
    [['#26282b', .9], ['#e8e8e4', 1.9], ['#e5ddcb', 3.5], ['#3a2326', 4.3], ['#1f2226', 5.1]].forEach(([c, t]) => { c = C(c); const p = (off, y, w, h, d, k) => put(E1, t, 1.6 + off, y, w, h, d, k); p(-.62, 0, .12, .5, .5, DK); p(.62, 0, .12, .5, .5, DK); p(-.3, .3, .32, .45, .95, c); p(-.35, .75, .3, .12, .8, DK); p(.42, .32, .36, .72, .16, c); p(.2, .28, .3, .1, .5, c); p(.5, 1, .62, .06, .07, DK); p(.52, .92, .16, .18, .16, C('#dfe6ea')); p(.4, 1.08, .03, .22, .03, DK) });

    /* 第一銀行萬華分行：貴陽街南側 */
    const B1 = edge([2571.2, -635.1], [2584.9, -633.2], 0, -1), B2 = edge([2567.8, -633.9], [2571.2, -635.1], -.3, -1), B3 = edge([2564.7, -628.9], [2563.1, -616.6], -1, 0), BU = edge([2575.6, -632.8], [2584.6, -631.2], 0, -1);
    const bank = (w, txt) => mat(sign(Math.round(w * 90), 108, '#35b3b0', (g, W) => { g.fillStyle = '#e7c93d'; g.fillRect(26, 0, 14, 108); if (txt) { text(g, '第一銀行', 70, 56, '900 64px', '#fff', 'left'); text(g, 'First Bank', 350, 58, '700 50px', '#fff', 'left'); if (W > 1000) text(g, '萬華分行', W - 40, 58, '700 40px', '#eaf7f6', 'right') } }), 1);
    const low = w => mat(face(w, 2.75, R => { R(0, 0, w, 2.75, '#b9a58a'); for (let y = 0; y < 2.75; y += .14) R(0, y, w, .02, '#9d8a71'); for (let x = .8; x < w - 1.2; x += 1.5) { R(x, .95, 1.05, 1.4, '#d7e4ea'); for (let k = 1; k < 5; k++) R(x + k * .21, .95, .03, 1.4, '#59646a'); for (let k = 1; k < 5; k++) R(x, .95 + k * .28, 1.05, .03, '#59646a') } }), .3);
    for (const [e, tx] of [[B1, 1], [B2, 0], [B3, 1]]) { board(e, e.L / 2, .05, 2.75, e.L, 1.1, .3, bank(e.L, tx)); board(e, e.L / 2, .02, 0, e.L, 2.75, .08, low(e.L)) }
    board(BU, BU.L / 2, .02, 3.9, BU.L, 13, .1, mat(face(BU.L, 13, R => { R(0, 0, BU.L, 13, '#8f5b42'); for (let x = 0; x < BU.L; x += .5) R(x, 0, .03, 13, '#7a4b36'); for (let f = 0; f < 4; f++) for (let i = 0; i < 5; i++) { R(.5 + i * 1.75, 1.1 + f * 3.1, 1.3, 1.7, '#c9c4b8'); R(.58 + i * 1.75, 1.18 + f * 3.1, .55, 1.54, '#2f3a42'); R(1.17 + i * 1.75, 1.18 + f * 3.1, .55, 1.54, '#3d4a53') } }), .12));

    const m = K.mesh(new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide })); dimN(m.material, .5); m.castShadow = m.receiveShadow = true; G.add(m);

    /* YouBike：康定路西側人行道一排，柱列與馬路平行 */
    const kit = () => ({ pos: [], nor: [], col: [], uv: [] }), geo = k => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(k.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(k.nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(k.col, 3)); return g };
    /* 車身在 x–y 平面，x 往車頭 */
    const bar = (k, x0, y0, x1, y1, w, d, c, z = 0) => { const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L * w / 2, ny = (x1 - x0) / L * w / 2, P = [[x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny], [x0 + nx, y0 + ny]], tri = (a, b, e, n) => { for (const p of [a, b, e]) { k.pos.push(...p); k.nor.push(...n); k.col.push(c.r, c.g, c.b) } }, q = (a, b, e, f, n) => { tri(a, b, e, n); tri(a, e, f, n) };
      const F = P.map(p => [...p, z + d / 2]), B = P.map(p => [...p, z - d / 2]); q(F[0], F[1], F[2], F[3], [0, 0, 1]); q(B[1], B[0], B[3], B[2], [0, 0, -1]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, ex = P[j][0] - P[i][0], ey = P[j][1] - P[i][1], l = Math.hypot(ex, ey) || 1; q(B[i], B[j], F[j], F[i], [ey / l, -ex / l, 0]) } };
    const bike = fc => { const k = kit(), W = C('#eceeec'), B = C('#22252a'), F = C(fc), GY = C('#9aa0a4');
      for (const x of [-.52, .52]) { const n = 14; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI; bar(k, x + Math.cos(a) * .3, .32 + Math.sin(a) * .3, x + Math.cos(b) * .3, .32 + Math.sin(b) * .3, .045, .045, B) } for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; bar(k, x - Math.cos(a) * .28, .32 - Math.sin(a) * .28, x + Math.cos(a) * .28, .32 + Math.sin(a) * .28, .01, .01, GY) } }
      for (let i = 0; i < 7; i++) { const a = .05 + i * .42, b = a + .42; bar(k, -.52 + Math.cos(a) * .36, .32 + Math.sin(a) * .36, -.52 + Math.cos(b) * .36, .32 + Math.sin(b) * .36, .16, .1, F) } for (let i = 0; i < 4; i++) { const a = .7 + i * .42, b = a + .42; bar(k, .52 + Math.cos(a) * .35, .32 + Math.sin(a) * .35, .52 + Math.cos(b) * .35, .32 + Math.sin(b) * .35, .03, .08, F) }
      bar(k, .52, .32, .36, .98, .06, .06, W); bar(k, .4, .8, .02, .3, .1, .08, W); bar(k, .02, .3, -.52, .32, .07, .06, W); bar(k, .02, .3, -.14, .86, .06, .06, W); bar(k, -.28, .9, .02, .92, .08, .18, B); bar(k, .34, 1, .3, 1.03, .05, .56, B); bar(k, .42, .92, .72, .92, .03, .34, GY); bar(k, .72, .92, .68, .68, .03, .32, GY); bar(k, .44, .68, .68, .68, .03, .3, GY); bar(k, .43, .68, .43, .92, .03, .32, GY); for (const z of [-.16, .16]) bar(k, .44, .8, .7, .8, .24, .015, GY, z); return geo(k) };
    const dock = () => { const k = kit(), W = C('#f0f1ef'), O = C('#ef8f2c'); bar(k, 0, 0, .06, .95, .2, .16, W); bar(k, .02, .06, .035, .42, .205, .165, O); bar(k, -.35, .03, .35, .03, .06, .34, W); return geo(k) };
    const bm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: T.DoubleSide }); dimN(bm, .62);
    const N = 18, D = new T.Object3D(), P0 = [2548.9, -690.5], dir = [-.159, .987], face0 = Math.atan2(-dir[0], -dir[1]);   /* 車頭朝馬路 */
    const spots = [...Array(N).keys()], has = spots.filter(i => ![4, 9, 10, 15].includes(i)), el = has.filter((_, j) => j % 5 === 1), ye = has.filter((_, j) => j % 5 !== 1);
    const row = (g, L, dx) => { const q = new T.InstancedMesh(g, bm, L.length); L.forEach((i, j) => { D.position.set(P0[0] + dir[0] * i * 1.02 + dx, .16, P0[1] + dir[1] * i * 1.02); D.rotation.set(0, face0 + Math.PI + .12 * ((i * 7 % 5) / 5 - .4) * (dx ? 1 : 0) - .16, 0); D.updateMatrix(); q.setMatrixAt(j, D.matrix) }); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; bikes.add(q) };
    row(bike('#f2b61f'), ye, -.0001); row(bike('#ee6f2a'), el, -.0001); row(dock(), spots, 0);
    bikes.children.forEach((q, j) => { if (j === 2) q.position.x = .95 });
  }
  const year = Y => { const v = Y === null || Y >= 2021, c = v !== bikes.visible; bikes.visible = v; return c };
  return { build, year };
})();
