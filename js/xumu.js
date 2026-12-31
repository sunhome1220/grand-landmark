/* ---------- 三輝序慕（和平西路三段、昆明街口西北角，18F／B5，三雋建設，黃翔龍、馬克．巴特勒建築師）。Sean 2026/12/30 傳實景照 ----------
   位置、基地邊線、輪廓：國土測繪中心電子地圖（2026/12）；配置（南北各三戶、東西兩端石材牆夾梯間）：591 新建案頁。查核日 2026/12/30。
   外觀：南面、東面照 Sean 的實景照；西面與西側兩層裙樓照建商 3D 示意圖。樓層、柱距、樓高由實景照反推（誤差約 ±3 m）。
   推估：北面照南面畫（沒有照片）；屋頂機房、裙樓後段、人行道鋪面與樹位是示意。店招只寫行業。
   工程：591 寫 2026/11 使用執照申請中、預計 2027 第一季完工；外觀已完成，所以「今天」直接畫完工的樣子。
   先於 surroundings.js 載入：基地上的舊房子（data/cityfar.js 的方塊）在這裡拿掉；southwest.js 呼叫 build()。 */
const XUMU = (() => {
  const X = 2659.5, Z = -130.2, A = [.9994, .0349], W = 29, D = 22, L4 = 10.6, FH = 3.4, RF = L4 + 15 * FH, H = 67.6, HL = 68.5;
  /* 區域座標：u＝往東、v＝往北，原點在大樓中心 */
  const at = (u, v) => [X + A[0] * u + A[1] * v, Z + A[1] * u - A[0] * v], rc = (u0, v0, u1, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)].flat().map(q => +q.toFixed(2));
  const F = rc(-W / 2, -D / 2, W / 2, D / 2), SITE = [2633.2, -145.1, 2682, -143, 2685.7, -137.1, 2685.5, -133, 2681.6, -114.5, 2677.5, -110.4, 2628.5, -111.5, 2625.8, -114.8, 2626.6, -135.4];
  const inP = (f, x, z) => { let c = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if (f[i + 1] > z !== f[j + 1] > z && x < (f[j] - f[i]) * (z - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) c = !c; return c };
  { const b = atob(CITYFAR.B), v = new DataView(Uint8Array.from(b, c => c.charCodeAt(0)).buffer); let q = ''; for (let i = 0; i < b.length; i += 8) if (!inP(SITE, v.getInt16(i, true), v.getInt16(i + 2, true))) q += b.substr(i, 8); CITYFAR.B = btoa(q) }

  function build() {
    const { C, K, prism, on, lamp, done } = ZHONGHE.group(X, Z);
    const WH = C('#eceae5'), W2 = C('#cfccc5'), BD = C('#afada8'), SF = C('#77736d'), ST = C('#878b8b'), S2 = C('#85898c'), MT = C('#6b7075'), DK = C('#25272b'), BR = C('#4d4541'), GL = C('#3a4650'), G2 = C('#2b343c'), GN = C('#6f8d90'), TL = C('#5f5449'), RL = C('#a9c2c4'), FN = C('#3a2f2a'), PV = C('#b5aca0'), RB = C('#6b625c'), MB = C('#dfe0df');
    const Y = i => L4 + (i - 4) * FH;
    /* 四個面：t＝南北面從東端往西、東西面從南端往北量（每面都從轉角 0 開始） */
    const face = (o, du, dv, nu, nv, L) => { const [x0, z0] = at(...o), [x1, z1] = at(o[0] + du, o[1] + dv), [x2, z2] = at(o[0] + nu, o[1] + nv); return { x0, z0, ux: x1 - x0, uz: z1 - z0, nx: x2 - x0, nz: z2 - z0, L } };
    const w = W / 2, d = D / 2, FS = face([w, -d], -1, 0, 0, -1, W), FN_ = face([w, d], -1, 0, 0, 1, W), FE = face([w, -d], 0, 1, 1, 0, D), FW = face([-w, -d], 0, 1, -1, 0, D);
    /* 以牆面為準，out＝外緣凸出多少（負的＝往內退）、th＝厚 */
    const put = (e, t0, t1, y0, y1, out, th, c) => on(e, (t0 + t1) / 2, (y0 + y1) / 2, t1 - t0, y1 - y0, th, c, out - th + .05);

    /* 主量體：南北面窗牆退 1.3 m，東西兩端梯間凹進去 */
    prism(rc(-w + 3, -d + 1.3, w - 3, d - 1.3), 0, RF, DK);
    for (const s of [-1, 1]) { const q = (v0, v1, a, b, c, i = .4) => prism(s > 0 ? rc(w - 3.2, v0, w - i, v1) : rc(-w + i, v0, -w + 3.2, v1), a, b, c); q(-d + 1.3, -d + 7.1, 0, RF, DK); q(-d + 13.8, d - 1.3, 0, RF, DK, .9) }

    /* ---- 南、北面：四根白色立柱分三跨，每層一道淺灰樓板帶，窗在後面 ---- */
    const P = [[0, 1.35], [10.4, 11.5], [18.8, 19.9], [27.65, 29]];
    for (const e of [FS, FN_]) {
      const S = e === FS;
      for (const [a, b] of P) { put(e, a, b, 0, H, 0, 1.5, WH); if (a && b < W) put(e, a - .28, a - .06, L4 - .6, RF + 1, .1, .5, MT) }
      put(e, 1.3, W - 1.3, H - 1.7, H - .02, -.06, 1.3, WH);
      for (let k = 0; k < 3; k++) {
        const a = P[k][1], b = P[k + 1][0], m = b - a, X_ = f => a + m * f;
        for (let i = 4; i <= 18; i++) {
          const y = Y(i); put(e, a, b, y - .5, y + .5, -.12, 1.4, BD); put(e, a, b, y + .5, y + .66, -.04, 1.4, W2); put(e, a, b, y - .64, y - .5, -.3, 1.1, SF);
          /* 窗帶：玻璃與深褐板相間 */
          const seq = k === 1 ? [[.3, .44, 0], [.44, .6, 1], [.6, .74, 0], [.74, 1, 1]] : [[0, .17, 1], [.17, .23, 2], [.23, .42, 1], [.42, .56, 0], [.56, .7, 1], [.7, .84, 0], [.84, 1, 1]];
          for (const [p, q, g] of seq) { put(e, X_(p) + .04, X_(q) - .04, y + .6, y + 2.86, g === 0 ? -1.12 : -1.18, .2, g === 0 ? BR : g === 2 ? G2 : (i + k) % 3 ? GL : G2); if (g === 1) lamp(e, X_((p + q) / 2), y + 1.8, .4) }
          if (k === 1) { put(e, X_(0), X_(.28), y + .66, y + 1.5, -.35, .12, G2); put(e, X_(.27), X_(.3), y + .6, y + 2.86, -.4, .9, MT) }   /* 中跨西側的陽台 */
        }
        put(e, a, b, RF - .5, RF + .7, -.12, 1.4, BD); put(e, a, b, RF + .7, RF + .86, -.04, 1.4, W2); put(e, a, b, RF - .64, RF - .5, -.3, 1.1, SF); put(e, a, b, RF + .86, RF + 1.7, -.3, .08, RL);
        /* 三樓以下：店面、招牌、二三樓窗；中跨是整片深色直格柵與大門 */
        put(e, a, b, .02, 9.9, -1.1, .3, DK);
        if (k === 1) { put(e, a, b, 3.9, 4.3, -.2, 1, FN); for (let t = a + .25; t < b; t += .46) put(e, t, t + .14, 4.3, 9.95, -.25, .5, FN); lamp(e, (a + b) / 2, 2.4, 1) }
        else {
          put(e, a, b, 6.35, 7.25, -.12, 1.3, BD); put(e, a, b, 7.25, 7.4, -.04, 1.3, W2); put(e, a, b, 2.85, 4, -.4, .4, S && !k ? C('#1f7f86') : C('#5b4a41'));
          for (let j = 0; j < 4; j++) { const p = X_(j / 4) + .12, q = X_((j + 1) / 4) - .12; put(e, p, q, .15, 2.75, -1, .2, G2); put(e, p, q, 4.1, 6.25, -1, .2, GL); put(e, p, q, 7.5, 9.8, -1, .2, GL); lamp(e, (p + q) / 2, 2, 1); lamp(e, (p + q) / 2, 5.2, .8); lamp(e, (p + q) / 2, 8.6, .5) }
        }
      }
    }

    /* ---- 東、西面：石材牆＋白框梯間（八角形灰色鋼框）＋深色玻璃縫 ---- */
    for (const e of [FE, FW]) {
      const stone = (a, b, y0, ch) => {
        put(e, a, b, y0, RF + 1, .35, .8, ST); put(e, a - .05, b + .05, y0 - .25, y0, .5, 1, MT);
        for (let i = y0 > 9 ? 5 : 4; i <= 18; i++) put(e, a, b, Y(i) - .06, Y(i) + .06, .42, .3, MT);
        for (const [q, g] of ch) { put(e, q - .12, q + .12, y0, RF + 1, .62, .4, MT); put(e, q + .16, q + .16 + g, y0 + .1, RF + .9, .41, .2, GN); for (let i = 4; i <= 18; i++) { put(e, q + .16, q + .16 + g, Y(i) - .12, Y(i) + .12, .46, .25, MT); lamp(e, q + .5, Y(i) + 1.6, .15) } }
        for (const t of [a, b]) put(e, t - .09, t + .09, y0, HL, .52, .5, MT);
        /* 屋頂兩側的灰色格柵 */
        const n = Math.round((b - a) / .68); for (let j = 1; j < n; j++) { const t = a + (b - a) * j / n; put(e, t - .05, t + .05, RF + 1, HL, .42, .16, MT) } for (let j = 0; j <= 8; j++) { const y = RF + 1.05 + (HL - RF - 1.15) * j / 8; put(e, a, b, y - .055, y + .055, .46, .24, MT) }
      };
      stone(.75, 6.35, L4 - .3, [[2.5, .95], [4.65, .5]]); stone(16.8, D - .1, 7.3, [[19.2, .95]]);
      /* 三樓：深色直板；一、二樓：玻璃與招牌 */
      put(e, 1.5, 6.4, 6.35, 7.25, -.12, 1.3, BD); put(e, 1.4, 6.4, .02, 10.2, -.34, .3, DK); for (let t = 1.75; t < 6.3; t += .62) put(e, t, t + .16, 7.25, 10.3, -.02, .4, MT); lamp(e, 3, 8.6, 1); lamp(e, 5, 8.6, 1);
      put(e, 1.4, 6.4, 2.85, 4, -.2, .5, e === FE ? C('#1f7f86') : C('#5b4a41')); for (const t of [2.5, 4, 5.5]) { put(e, t - .65, t + .65, .15, 2.75, -.26, .2, G2); put(e, t - .65, t + .65, 4.1, 6.25, -.26, .2, GL); lamp(e, t, 2, 1); lamp(e, t, 5.2, .7) }
      put(e, 14.6, D - .4, .02, 7, -.5, .3, DK); put(e, 16.9, D - 1.2, 2.85, 4, -.1, .5, e === FE ? C('#1f7f86') : C('#5b4a41')); put(e, D - 1.1, D - .1, 0, 7.05, .1, 1.2, WH); for (const t of [17.8, 19.4]) { put(e, t - .7, t + .7, .15, 2.75, -.4, .2, G2); lamp(e, t, 2, 1) }
      /* 兩根白柱 */
      put(e, 6.45, 7.75, 0, H, .3, 2.4, WH); put(e, 13.15, 14.35, 0, H, .3, 2.4, WH);
      /* 深色玻璃縫 */
      for (let i = 2; i <= 18; i++) { const y = i > 3 ? Y(i) : 4 + (i - 2) * 3.3; put(e, 14.4, 16.7, y + .5, y + 2.9, -.78, .2, i % 2 ? G2 : GL); put(e, 14.4, 16.7, y - .1, y + .1, -.7, .3, MT) }
      /* 梯間：白橫樑每兩層一道，後面是陽台、磚色欄板 */
      const V = [5.6, 9.9, 14.2, 21.4, 28.2, 35, 41.8, 48.6, 55.4, 64]; put(e, 7.7, 13.2, .02, RF, -2.7, .3, DK);
      for (let i = 2; i <= 18; i++) { const y = i > 3 ? Y(i) : 3.8 + (i - 2) * 3.4; put(e, 7.75, 13.15, y - .16, y + .16, -.9, 1.9, SF); put(e, 9.7, 13.15, y + .16, y + 1.25, -1.05, .25, TL); lamp(e, 10.4, y + 2.4, .5) } put(e, 7.75, 13.15, RF - .2, RF + .2, -.9, 1.9, SF); put(e, 9.7, 13.15, RF + .2, RF + 1.3, -1.05, .25, TL);
      for (let k = 0; k < V.length; k++) put(e, 7.7, 13.2, V[k] - .62, V[k] + .62, .16, 1, WH);
      /* 斜撐：沿 (t0,y0)–(t1,y1) 的方管 */
      const bar = (t0, y0, t1, y1) => { const q = (t, y, o) => { const p = [e.x0 + e.ux * t + e.nx * o, e.z0 + e.uz * t + e.nz * o]; return [Z - p[1], y, p[0] - X] }, L = Math.hypot(t1 - t0, y1 - y0), a = -(y1 - y0) / L * .24, b = (t1 - t0) / L * .24, c4 = [[t0 + a, y0 + b], [t1 + a, y1 + b], [t1 - a, y1 - b], [t0 - a, y0 - b]], o0 = -.85, o1 = -.05, n = [e.nx, e.nz], up = (du, dy, dn) => { const x = e.ux * du + n[0] * dn, z = e.uz * du + n[1] * dn; return [-z, dy, x] };
        const f = (i, j, u) => { const A1 = q(...c4[i], o0), B1 = q(...c4[j], o0), A2 = q(...c4[i], o1), B2 = q(...c4[j], o1); K.tri(A1, B1, B2, MT, u); K.tri(A1, B2, A2, MT, u) }; f(0, 1, up(a, b, 0)); f(3, 2, up(-a, -b, 0)); const g = c4.map(p => q(...p, o1)); K.tri(g[0], g[1], g[2], S2, up(0, 0, 1)); K.tri(g[0], g[2], g[3], S2, up(0, 0, 1)) };
      const oct = (y0, y1, lo, hi) => { const a = 7.9, b = 13, c = 1.75, y2 = lo ? y0 + 1.95 : y0, y3 = hi ? y1 - 1.95 : y1; for (const [t, s] of [[a, 1], [b, -1]]) { put(e, Math.min(t, t + s * .42), Math.max(t, t + s * .42), y2, y3, -.05, .8, MT); if (lo) bar(t + s * .2, y2, t + s * c, y0 + .2); if (hi) bar(t + s * .2, y3, t + s * c, y1 - .2) } if (lo) put(e, a + c - .1, b - c + .1, y0, y0 + .42, -.06, .78, MT); if (hi) put(e, a + c - .1, b - c + .1, y1 - .42, y1, -.06, .78, MT) };
      for (let k = 0; k < V.length - 1; k++) oct(V[k] + .62, V[k + 1] - .62, k !== 1, k !== 0);   /* 最下面兩格是一個八角形被樓板樑切成上下兩半 */
    }

    /* ---- 屋頂：橫樑、機房 ---- */
    prism(rc(-w + .5, -d + 1.2, w - .5, d - 1.2), RF - .3, RF + .12, C('#a7a49d'));
    for (const t of [w - .7, w - 10.95, w - 19.35, -w + .7]) for (const [a, b] of [[-d + 1.4, -d + 6.6], [d - 7.7, d - 1.4]]) prism(rc(t - .4, a, t + .4, b), H - 1.6, H - .5, WH);
    prism(rc(-7, -3.6, 7, 3.2), RF, RF + 5, RB); prism(rc(-7.3, -3.9, 7.3, 3.5), RF + 5, RF + 5.35, W2);
    for (const [a, b] of [[-w + 1.8, -9], [9, w - 1.8]]) for (const v of [-d + 2.6, d - 2.6]) { prism(rc(a, v - .6, b, v + .6), RF, RF + .6, W2); prism(rc(a + .15, v - .45, b - .15, v + .45), RF + .6, RF + 1.1, C('#5d8048')) }

    /* ---- 西側裙樓：兩層店面，上面是露台、白框 ---- */
    { const a = -w - 8.8, b = -w - .1, v0 = -d, v1 = d - 8, e = face([-w, v0], -1, 0, 0, -1, 8.8), g = face([a, v0], 0, 1, -1, 0, v1 - v0), L = g.L;
      prism(rc(a + 1, v0 + 1, b, v1), 0, 6.6, DK); prism(rc(a + .1, v0 + .1, b, v1), 6.35, 7.25, BD); prism(rc(a + 1.6, v0 + 1.6, b - 1, v0 + 3), 7.25, 8, W2); prism(rc(a + 1.8, v0 + 1.8, b - 1.2, v0 + 2.8), 8, 8.8, C('#5d8048'));
      put(e, 7.5, 8.8, 0, 11.2, 0, 1.3, WH); put(e, .02, 7.6, 10, 11.18, -.06, 1.1, WH); put(e, .1, 7.5, 7.25, 8.4, -.3, .08, RL); put(e, .1, 7.5, 2.85, 4, -.4, .4, C('#5b4a41'));
      for (let j = 0; j < 3; j++) { const p = .3 + j * 2.4; put(e, p, p + 2.2, .15, 2.75, -.9, .2, G2); put(e, p, p + 2.2, 4.1, 6.2, -.9, .2, GL); lamp(e, p + 1.1, 2, 1); lamp(e, p + 1.1, 5.2, .8) }
      put(g, 1.2, L, 10, 11.18, -.06, 1.1, WH); put(g, 1.3, L, 7.25, 8.4, -.3, .08, RL); for (const t of [L / 2, L - .6]) put(g, t - .6, t + .6, 0, 11.1, 0, 1.2, WH); for (let j = 0; j < 5; j++) { const p = 1.5 + j * 2.4; put(g, p, p + 2.1, .15, 2.75, -.9, .2, G2); put(g, p, p + 2.1, 4.1, 6.2, -.9, .2, GL); lamp(g, p + 1, 2, 1); lamp(g, p + 1, 5.2, .6) }
      for (let t = .9; t < 8.6; t += 1.2) { const [x, z] = at(-w - t, v1 - .3), [x2, z2] = at(-w - t, v0 + 1); JNF.obox(K.o, (x + x2) / 2, 10.7, (z + z2) / 2, (x2 - x) / Math.hypot(x2 - x, z2 - z), (z2 - z) / Math.hypot(x2 - x, z2 - z), v1 - v0 - 1.3, .5, .18, W2) } }

    /* ---- 街角：鋪面、花台、白色石雕 ---- */
    prism(SITE, 0, .58, PV);
    { const p = (u, v, q) => { const [x, z] = at(u, v); return [Z - z, q, x - X] }; for (const [du, h, k] of [[0, 3.7, 1], [.75, 2.7, -1]]) { const R = [[.18, 0], [.42, .25], [.5, .5], [.34, .78], [.05, 1]].map(([r, y], j) => Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.2832; return p(w + 2.2 + du + Math.cos(a) * r + k * Math.sin(y * 3) * .16, -d + .8 + Math.sin(a) * r * .55, .58 + y * h) })); K.loft(R, MB, true) } }
    for (const [u0, v0, u1, v1] of [[w + 1.6, -d + 7, w + 4, d - 1], [-w - 8, -d - 6.6, -w + 4, -d - 5.4], [-4, -d - 6.6, 10, -d - 5.4]]) { prism(rc(u0, v0, u1, v1), .5, .95, W2); prism(rc(u0 + .2, v0 + .2, u1 - .2, v1 - .2), .95, 1.35, C('#5d8048')) }
    /* 沿街新種的樹：照片裡是冬天落葉的細枝，枝條方向是示意 */
    const TK = C('#9a9080'), stick = (a, b, r0, r1) => { const g = (p, r) => [[r, 0], [0, r], [-r, 0], [0, -r]].map(([m, n]) => [p[0] + m, p[1], p[2] + n]); K.loft([g(a, r0), g(b, r1)], TK) }, rn = (i, j) => Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1;
    [[-20, -d - 6], [-13, -d - 6], [-2.5, -d - 6], [3, -d - 6], [8.5, -d - 6], [w + 2.8, -d + 4], [w + 2.8, -d + 8.4]].forEach(([u, v], i) => {
      const [x, z] = at(u, v), a = Z - z, c = x - X, h = 8.6 + rn(i, 1) * 1.6; stick([a, .6, c], [a, h, c], .15, .04);
      for (let j = 0; j < 13; j++) { const y = 2.8 + (h - 3.4) * j / 12, q = j * 2.4 + i, l = (1.1 + (h - y) * .28) * (.75 + rn(i, j) * .5), e = [a + Math.cos(q) * l, y + l * 1.05, c + Math.sin(q) * l]; stick([a, y, c], e, .055, .02); for (const k of [-.7, .7]) { const m = l * .5, o = [a + Math.cos(q) * m, y + m * 1.05, c + Math.sin(q) * m]; stick(o, [o[0] + Math.cos(q + k) * m * .9, o[1] + m * 1.1, o[2] + Math.sin(q + k) * m * .9], .035, .015) } }
    });
    done();
    ZHONGHE.trees([[w + 2.8, -d + 13], [w + 2.8, d - 4], [w + 2.6, d - .2]].map(q => at(...q)));

    /* 招牌：青綠底白字，只寫行業 */
    const sign = (e, t0, t1) => { const c = document.createElement('canvas'), h = 128; c.width = Math.round(h * (t1 - t0) / 1.05); c.height = h; const g = c.getContext('2d'); g.fillStyle = '#1f7f86'; g.fillRect(0, 0, c.width, h); g.fillStyle = '#eef6f5'; g.font = '700 74px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('銀 行', c.width / 2, 68); const x = new T.CanvasTexture(c); x.encoding = T.sRGBEncoding; const m = new T.MeshStandardMaterial({ map: x, roughness: .7 }), o = new T.Mesh(new T.PlaneGeometry(t1 - t0, 1.05), m), t = (t0 + t1) / 2, off = e === FS ? -.3 : t0 > 10 ? .02 : -.18; dimN(m, .8); o.position.set(e.x0 + e.ux * t + e.nx * off, 3.42, e.z0 + e.uz * t + e.nz * off); o.rotation.y = Math.atan2(e.nx, e.nz); S.add(o) };
    sign(FS, 1.5, 10.2); sign(FE, 1.5, 6.3); sign(FE, 17, D - 1.3);

    SWB.push({ n: '三輝序慕', a: '三輝建設 三雋建設 WEST ONE 和平西路三段 昆明街 龍山寺 剝皮寮 銀行', s: '外觀已完工，使照申請中', dt: '萬華', note: '南面、東面照實景照，西面照建商示意圖，北面為推估；樓高由照片反推，約 ±3 m', h: H, fl: 18, f: F, va: 2.36, bn: ['大樓'], B: [[F, H, 18]] });
    JN.labels.push(['三輝序慕', 'jnb', [X, H + 9, Z], 1300])
  }
  return { F, SITE, build }
})();
