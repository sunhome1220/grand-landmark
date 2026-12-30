/* ---------- 一甲子餐飲（康定路 79 號、長沙街口，祖師廟牌樓旁） ----------
   Sean 2026/12/30 傳夜景實景照：「一甲子餐飲也很經典」「即將搬家，也先建模，排隊人龍也加入」。
   照片可見：兩面白底藍字燈箱、上方兩面棕紅色看板（照片裡是當期宣傳廣告，這裡只留素面）、直式燈箱、棕黃色布條、開放式廚房與轉角座位。
   示意：排隊的人數與動線、室內深度、桌椅位置。跟著祖師廟廟口的年份一起消失（預計 2027 年夏天搬到長沙街二段 111 號）。
   2008 年起才出現（Sean 2026/12/30：「那就讓它2008年時出現」；年份依中時 2026/12/19 引述在地人說法，不是店家證實）。在那之前原址是什麼店沒查到，畫成沒有招牌的一般店面（示意）。 */
const YIJIAZI = (() => {
  /* A 長沙街東端、B 內側、C 牌樓旁、D 轉角、E 長沙街口：和 zushi.js 的 SHOP[0] 同一塊 */
  const A = [2590.6, -686], B = [2588.8, -675.7], CC = [2573.5, -678.3], D = [2574.1, -683.4], E = [2578.5, -686.9];
  const F = [...A, ...B, ...CC, ...D, ...E], BACK = [...A, ...B, 2577.7, -677.6, 2578.2, -681.5, 2581, -686.7];
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t };
  const FN = '"Noto Sans TC","PingFang TC",sans-serif';
  const logo = (g, x, y, s) => { g.fillStyle = '#c8322b'; g.beginPath(); g.moveTo(x - s, y - s * .25); g.lineTo(x, y - s); g.lineTo(x + s, y - s * .25); g.closePath(); g.fill(); for (const [a, b, w, h] of [[-.75, -.1, 1.5, .18], [-.6, .2, .22, .75], [.38, .2, .22, .75], [-.12, .2, .24, .5], [-.85, .85, 1.7, .18]]) g.fillRect(x + a * s, y + b * s, w * s, h * s) };
  const main = (w, small) => cv(w, 256, (g, W, H) => {
    g.fillStyle = '#eef4f7'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8f979c'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); logo(g, 100, 132, 58);
    g.fillStyle = '#1d2c56'; g.textBaseline = 'middle'; g.font = '700 108px "Noto Serif TC","Songti TC",serif'; g.fillText('一甲子餐飲', 184, 134);
    g.font = '600 48px ' + FN; g.textAlign = 'right'; if (small) ['焢肉飯', '刈包', '碗粿'].forEach((t, i) => g.fillText(t, W - 30, 64 + i * 64));
  });
  const vert = () => cv(128, 640, (g, W, H) => { g.fillStyle = '#eef4f7'; g.fillRect(0, 0, W, H); logo(g, 64, 64, 36); g.fillStyle = '#1f3f86'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 58px ' + FN; [['焢', 160], ['肉', 226], ['飯', 292], ['刈', 378], ['包', 444], ['碗', 530], ['粿', 596]].forEach(([t, y]) => g.fillText(t, 64, y)) });
  const cloth = () => cv(768, 144, (g, W, H) => { g.fillStyle = '#b07a35'; g.fillRect(0, 0, W, H); g.strokeStyle = '#5b3417'; g.lineWidth = 8; g.strokeRect(8, 8, W - 16, H - 16); g.fillStyle = '#3a1d10'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 82px ' + FN; g.fillText('焢碎肉　辣肉醬', W / 2, 76) });
  const menu = () => cv(512, 256, (g, W, H) => { g.fillStyle = '#d9dcd2'; g.fillRect(0, 0, W, H); const q = ['#f7f3e2', '#f4d548', '#fbfbf6', '#f0e6bd']; for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) { const x = 12 + c * 55, y = 12 + r * 78; g.fillStyle = q[(r * 2 + c) % 4]; g.fillRect(x, y, 48, 68); g.fillStyle = (r + c) % 3 ? '#55504a' : '#b8332b'; for (let k = 0; k < 4; k++) g.fillRect(x + 7, y + 10 + k * 14, 34 - (k * 7) % 15, 5) } });
  const plain = () => cv(512, 224, (g, W, H) => { g.fillStyle = '#93402b'; g.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? 'rgba(255,220,190,.05)' : 'rgba(40,10,0,.07)'; g.fillRect(i * 60, 0, 34, H) } g.strokeStyle = '#6a2c1d'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6) });

  const Y0 = 2008, shop = new T.Group(), old = new T.Group(); old.visible = false; let lb;
  /* Y＝年份（null＝全部完工）；there＝廟口店面還在。有變動才回傳 true */
  const year = (Y, there) => {
    const on = Y === null || Y >= Y0, ch = on !== shop.visible; shop.visible = on; old.visible = !on;
    if (lb === undefined && typeof L !== 'undefined') lb = L.find(l => l.d.textContent === '一甲子餐飲') || null; if (lb) lb.mx = on && there ? 400 : 0;
    return ch;
  };

  /* 2008 年以前：同一棟房子，一樓是拉下鐵門的一般店面 */
  function before(ll) {
    const C = TPELM.C, K = TPELM.kit(...ll, 0), pr = (f, a, b, c) => { const g = y => { const r = []; for (let i = 0; i < f.length; i += 2) r.push([K.Z - f[i + 1], y, f[i] - K.X]); return r }; K.loft([g(a), g(b)], c, true) };
    pr(F, 0, 5.1, C('#c7c4bc')); pr(JNF.scale(F, 1.03), 5.1, 5.35, C('#6d5148'));
    for (const [p, q, n] of [[CC, D, 2], [D, E, 2]]) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, nx = uz, nz = -ux, s = nx * (p[0] - 2582) + nz * (p[1] + 681) < 0 ? -1 : 1, put = (t, off, y, w, h, d, c) => JNF.obox(K.o, p[0] + ux * t + nx * s * off, y + h / 2, p[1] + uz * t + nz * s * off, ux, uz, w, h, d, c);
      for (let i = 0; i < n; i++) { const t = L * (i + .5) / n, w = L / n - .5; put(t, .04, .1, w, 2.7, .1, C('#8d959a')); for (let k = 0; k < 8; k++) put(t, .1, .28 + k * .32, w - .1, .04, .04, C('#747c81')); put(t, .04, 3.5, w * .6, .95, .1, C('#4b5057')) }
      put(L / 2, .5, 2.95, L, .1, 1, C('#5d6268')) }
    const m = K.mesh(new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: T.DoubleSide })); dimN(m.material, .5); m.castShadow = m.receiveShadow = true; old.add(m);
  }

  function build(parent) {
    const now = shop; parent.add(shop, old); before([25.0342874 + 682 / 111320, 121.4766518 + 2579 / 100890]);
    const C = TPELM.C, cx = 2579, cz = -682, K = TPELM.kit(25.0342874 - cz / 111320, 121.4766518 + cx / 100890, 0), o = K.o;
    const ring = (f, y) => { const r = []; for (let i = 0; i < f.length; i += 2) r.push([K.Z - f[i + 1], y, f[i] - K.X]); return r }, pr = (f, a, b, c) => K.loft([ring(f, a), ring(f, b)], c, true);
    const edge = (p, q, ox, oz) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, s = -uz * ox + ux * oz < 0 ? -1 : 1; return { p, L, ux, uz, nx: -uz * s, nz: ux * s } };
    const pt = (e, t, off) => [e.p[0] + e.ux * t + e.nx * off, e.p[1] + e.uz * t + e.nz * off];
    const put = (e, t, off, y, w, h, d, c) => { const [x, z] = pt(e, t, off); JNF.obox(o, x, y + h / 2, z, e.ux, e.uz, w, h, d, c) };
    const at = (x, z, y, w, d, h, c) => JNF.obox(o, x, y + h / 2, z, 1, 0, w, h, d, c);
    const eW = edge(CC, D, -1, 0), eN = edge(D, E, -.6, -.8), eA = edge(E, A, 0, -1);
    const side = new T.MeshStandardMaterial({ color: 0x5b5d5c, roughness: .8 }); dimN(side, .5);
    const board = (e, t, off, y, w, h, d, map, lit) => {
      const m = new T.MeshStandardMaterial(lit ? { map, roughness: .6, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 } : { map, roughness: .85 });
      if (lit) nightMats.push({ get emissiveIntensity() { return m.emissiveIntensity / lit }, set emissiveIntensity(v) { m.emissiveIntensity = v * lit } }); else dimN(m, .6);
      const q = new T.Mesh(new T.BoxGeometry(w, h, d), [side, side, side, side, m, side]), [x, z] = pt(e, t, off); q.position.set(x, y + h / 2, z); q.rotation.y = Math.atan2(e.nx, e.nz); q.castShadow = q.receiveShadow = true; now.add(q);
    };

    /* 房子：後段是實牆，轉角兩面一樓打開 */
    const TILE = C('#a9aeb0'), WALL = C('#d3d5cc'), DKS = C('#33363a'), STL = C('#b9bfc3'), STD = C('#8b9196'), WHT = C('#eceeea'), WOOD = C('#8a6a48');
    pr(F, 0, .16, TILE); pr(BACK, .16, 2.96, WALL); pr(F, 3, 5.1, C('#b9b4a8')); pr(JNF.scale(F, 1.03), 5.1, 5.35, C('#6d5148'));
    const W2 = p => [p[0], p[1]], a0 = pt(eW, .1, 1.15), a1 = pt(eW, eW.L + .5, 1.15), a2 = pt(eN, eN.L + .3, 1.15), a3 = pt(eA, 3.4, 1.15), a4 = pt(eA, 3.4, 0);
    pr([...W2(a0), ...W2(a1), ...W2(a2), ...W2(a3), ...W2(a4), ...E, ...D, ...CC], 2.98, 3.12, DKS);   /* 連續雨遮 */
    { const s = edge(CC, [2577.7, -677.6], 0, 1); put(s, s.L / 2, -.08, .16, s.L, 2.84, .16, WALL) }   /* 牌樓側的牆 */
    for (const [e, t] of [[eW, .12], [eN, .05], [eN, eN.L - .1]]) put(e, t, -.12, .16, .24, 2.84, .24, STD);
    for (const [e, t] of [[eW, 1.5], [eW, 3.6], [eN, 1.6], [eN, 3.9]]) put(e, t, -1.5, 2.84, 1.3, .07, .14, C('#ffffff'));   /* 日光燈 */

    /* 廚房：餐檯、玻璃菜櫃、湯鍋、牆上菜單 */
    put(eW, 2.55, -.55, .16, 4.3, .82, .7, STL); put(eW, 2.55, -.55, .98, 4.4, .06, .8, WHT);
    put(eW, 1.5, -.45, 1.04, 1.9, .5, .5, C('#c9dde0')); put(eW, 1.5, -.45, 1.54, 2, .05, .6, STD);
    for (const [t, c] of [[2.9, '#7a3f22'], [3.35, '#9a5a2c'], [3.8, '#c9c2ae'], [4.3, '#7a3f22']]) { put(eW, t, -.5, 1.04, .38, .24, .38, STD); put(eW, t, -.5, 1.27, .32, .03, .32, C(c)) }
    put(eW, 2.4, -3, .16, 3.2, .9, .7, STD); for (const t of [1.4, 2.3, 3.2]) put(eW, t, -3, 1.06, .55, .5, .5, STL);
    { const k = edge([2577.7, -677.6], [2578.2, -681.5], -1, 0), n = edge([2578.2, -681.5], [2581, -686.7], -1, -.4); board(k, k.L / 2, .05, 1.5, 3.4, 1.35, .06, menu(), .9); board(n, n.L * .5, .05, 1.55, 2.6, 1.2, .06, menu(), .75); put(n, n.L * .82, .3, .16, .8, 1.9, .6, STL) }

    /* 門口的騎樓地磚，夜裡接住店裡的光 */
    { const q = [[pt(eW, 0, 0), pt(eW, 0, 2.7)], [D, pt(eW, eW.L + 1.1, 2.7)], [E, pt(eN, eN.L + .9, 2.7)], [pt(eA, 4.6, 0), pt(eA, 4.6, 2.5)]], P = ([x, z]) => [K.Z - z, .05, x - K.X], G1 = C('#b9bcbc'); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { const m = (a, f) => [a[0][0] + (a[1][0] - a[0][0]) * f, a[0][1] + (a[1][1] - a[0][1]) * f], a = P(m(q[i], k / 4)), b = P(m(q[i], (k + 1) / 4)), c = P(m(q[i + 1], k / 4)), d = P(m(q[i + 1], (k + 1) / 4)); K.tri(a, b, c, G1, [0, 1, 0]); K.tri(b, d, c, G1, [0, 1, 0]) } }

    /* 招牌 */
    const m1 = main(1024, true), m2 = main(900, true), v1 = vert();
    board(eW, 2.62, 1.0, 3.14, 4.9, 1.12, .26, m1, 1.05); board(eN, 2.15, 1.0, 3.14, 3.7, 1.12, .26, m2, 1.05);
    board(eW, 2.62, .5, 4.35, 5, 2.15, .16, plain(), 0); board(eN, 2.95, .5, 4.35, 5.7, 2.15, .16, plain(), 0);
    for (const [e, L] of [[eW, 2.6], [eN, 2.95]]) for (const d of [-1.9, 0, 1.9]) put(e, L + d, .2, 5.1, .09, 1.3, .3, DKS);
    board(eW, 2.7, .95, 2.34, 3.5, .62, .08, cloth(), .28); board(eW, .32, .9, .2, .52, 2.5, .24, v1, 1); board(eN, .1, .95, .2, .52, 2.5, .24, v1, 1);

    /* 人：分段身體、頭髮、手腳；s＝坐著 */
    const SK = [C('#d8a985'), C('#c99873'), C('#e2b896')], HR = [C('#1f1b19'), C('#2e2521'), C('#6a645e')], JK = ['#2b3038', '#4b5a45', '#6b5a48', '#7c8894', '#8d3b34', '#c9b99c', '#3b4d6b', '#d8d9d5', '#525a63', '#a8794a', '#26282b', '#5f7480'].map(C), PT = ['#23262c', '#3a4557', '#5a5147', '#2c3038'].map(C);
    let id = 0;
    const man = (x, z, dx, dz, s) => {
      const k = id++, r = i => Math.abs(Math.sin(k * 12.9898 + i * 78.233) * 43758.5453) % 1, H = (s ? .97 : 1) * (.93 + r(1) * .13), a = (r(2) - .5) * .7, c = Math.cos(a), q = Math.sin(a), l = Math.hypot(dx, dz) || 1, fx = (dx * c - dz * q) / l, fz = (dx * q + dz * c) / l, sx = -fz, sz = fx, y0 = s ? -.36 : .02, jk = JK[(k * 5 + 3) % 12], pt = PT[(k * 3) % 4], sk = SK[k % 3], hr = HR[(r(5) * 3) | 0], lh = r(6) > .55;
      const b = (u, v, y, w, h, d, cc) => JNF.obox(o, x + sx * u + fx * v, (y + h / 2) * H + y0, z + sz * u + fz * v, sx, sz, w, h * H, d, cc);
      const tube = (R, cc) => K.loft(R.map(([y, w, d, v = 0]) => Array.from({ length: 8 }, (_, i) => { const t = i / 8 * 2 * Math.PI, U = Math.cos(t) * w, V = Math.sin(t) * d + v; return [K.Z - (z + sz * U + fz * V), y * H + y0, x + sx * U + fx * V - K.X] })), cc, true);
      if (s) for (const u of [-.1, .1]) { b(u, .22, .78, .15, .15, .5, pt); b(u, .44, .4, .12, .42, .13, pt); b(u, .5, .36, .1, .08, .25, DKS) }
      else for (const u of [-.1, .1]) { const w = u > 0 ? (r(3) - .5) * .16 : 0; b(u, w, .06, .14, .8, .16, pt); b(u, w + .05, 0, .11, .08, .27, r(7) > .5 ? WHT : DKS) }
      tube([[.8, .19, .13], [1.05, .2, .14], [1.3, .235, .145], [1.42, .2, .12], [1.47, .07, .07]], jk); tube([[1.44, .055, .055], [1.53, .06, .06], [1.58, .085, .1, .01], [1.67, .095, .11, .01], [1.75, .06, .07]], sk);
      tube(lh ? [[1.38, .11, .05, -.09], [1.6, .115, .08, -.05], [1.74, .108, .115, -.02], [1.8, .05, .05, -.01]] : [[1.6, .1, .06, -.055], [1.7, .108, .108, -.018], [1.78, .06, .07, -.01]], hr);
      const ph = !s && r(8) > .5; for (const u of [-1, 1]) { b(u * .255, 0, ph && u > 0 ? 1.08 : .88, .1, ph && u > 0 ? .34 : .54, .12, jk); if (ph && u > 0) { b(.2, .15, 1.07, .09, .09, .3, jk); b(.15, .31, 1.12, .08, .13, .03, C('#111418')) } else if (s) b(u * .2, .2, .9, .09, .09, .34, jk); else b(u * .255, .01, .8, .07, .09, .08, sk) }
      if (!s && r(9) > .66) b(0, -.2, .98, .3, .42, .17, JK[(k * 7 + 1) % 12]);
    };

    /* 轉角座位：折疊桌、圓凳、坐著的客人 */
    const stool = (x, z) => { at(x, z, .16, .3, .3, .06, C('#c0392f')); at(x, z, .22, .07, .07, .2, STD); at(x, z, .4, .32, .32, .05, C('#c0392f')) };
    for (const [t, off, n] of [[1.5, -1.2, 4], [3.6, -1.3, 3], [4.6, .15, 2]]) {
      const [x, z] = pt(eN, t, off); at(x, z, .16, .08, .08, .7, STD); JNF.obox(o, x, .88, z, eN.ux, eN.uz, .85, .05, .85, STL);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .8, X = x + Math.cos(a) * .78, Z = z + Math.sin(a) * .78; stool(X, Z); if (k < n) man(X, Z, -Math.cos(a), -Math.sin(a), true); if (k < 2) at(x + Math.cos(a) * .25, z + Math.sin(a) * .25, .905, .17, .17, .08, WHT) }
    }
    for (const [t, off] of [[1.4, -1.45], [2.8, -1.5], [3.9, -1.4]]) { const [x, z] = pt(eW, t, off); man(x, z, eW.nx, eW.nz) }   /* 店員 */

    /* 排隊：從餐檯前沿著騎樓外，繞過轉角排到長沙街 */
    const Q = [pt(eW, 1.5, .72), pt(eW, eW.L + .55, 1.75), pt(eN, eN.L + .35, 1.75), pt(eA, 4.1, 1.75)]; let nq = 0;
    for (let i = 0, rest = 0; i < Q.length - 1; i++) { const [x0, z0] = Q[i], [x1, z1] = Q[i + 1], L = Math.hypot(x1 - x0, z1 - z0); let t = rest; for (; t < L; t += .68 + (nq * 37 % 10) * .022) { const j = ((nq * 53 % 11) / 11 - .5) * .28, f = t / L, ux = (x1 - x0) / L, uz = (z1 - z0) / L; nq ? man(x0 + ux * t - uz * j, z0 + uz * t + ux * j, -ux, -uz) : man(x0, z0, -eW.nx, -eW.nz); nq++ } rest = t - L }
    { const [x, z] = pt(eW, 3, .75); man(x, z, -eW.nx, -eW.nz) }

    /* 陶盆 */
    { const [x, z] = pt(eN, 1.3, 2.9), rg = (r, y) => Array.from({ length: 10 }, (_, i) => { const a = i / 5 * Math.PI; return [K.Z - z + Math.sin(a) * r, y, x - K.X + Math.cos(a) * r] }); K.loft([rg(.24, 0), rg(.36, .5), rg(.42, .52), rg(.42, .6)], C('#b0603c'), true); K.loft([rg(.25, .6), rg(.5, .85), rg(.42, 1.15), rg(.1, 1.4)], C('#4d6f3a'), true) }

    /* 夜間：店裡是白色日光燈，門口的人和地面被照亮 */
    const inside = (x, z) => { let r = false; for (let i = 0, n = 5, j = 4; i < n; j = i++) { const [a, b] = [F[2 * i], F[2 * i + 1]], [c, d] = [F[2 * j], F[2 * j + 1]]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) r = !r } return r };
    const near = (x, z) => Math.min(...[eW, eN].map(e => { const dx = x - e.p[0], dz = z - e.p[1], t = Math.max(0, Math.min(e.L, dx * e.ux + dz * e.uz)); return Math.hypot(dx - e.ux * t, dz - e.uz * t) }));
    const g = TPELM.glowMat(K, (u, y, v, c) => { const x = K.X + v, z = K.Z - u, d = near(x, z); if (y > 2.965) return 0; if (Math.min(c[0], c[1], c[2]) > .98) return 1.6; return inside(x, z) ? (d < 5 ? .62 : 0) : Math.max(0, .36 - d * .12) }, 0xf4f8ff, [1, .8, .35]);
    g.material.side = T.DoubleSide; g.castShadow = g.receiveShadow = true; now.add(g);
    LMK.push({ name: '一甲子餐飲', x: 2574.6, z: -682.4, top: 6.5, y0: .01, r: 5, a: '焢肉飯 刈包 碗粿 祖師廟 康定路79號 長沙街二段 萬華小吃 排隊', va: -1.2, vd: 17, ch: 2.6, mx: 400 });
    return nq;
  }
  return { build, year };
})();
