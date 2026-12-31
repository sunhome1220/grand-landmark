// 鄰近建案的真實外型：依各案外觀圖（建商示意圖、模型照、實景照）整理的立面樣式，與產生器 JNF.build()
/* 顏色為照片目測；柱距、層數比例為示意。src：外觀依據。沒查到圖的建案不放在這裡，用中性色。
   c 牆面底色、g 玻璃、pier 直柱 [色, 間距, 寬, 凸出, 超出屋頂]、band 水平線 [色, 高, 凸出, 每幾層]、balc 陽台 [色, 寬, 高, 凸出, 左右錯落]、
   bay 長邊中央深色內凹帶 [色, 佔邊長比例, 樓板線色]、base 基座 [色, 高]、crown 頂部 [型式, 色, 高] */
const JNF = (() => {
  const STY = {
    '儷堤珍寶': { src: '實景照（房屋刊登）', c: '#e9ebe9', g: '#e2e5e3', sp: '#dadddb', liti: 1 },
    '麗翠珍寶': { src: '示意（查不到外觀圖；同建商、同建築師，仿儷堤珍寶）', c: '#e6e2da', g: '#dedad2', sp: '#d6d2ca', liti: 2, guess: '外觀、棟數查不到，仿儷堤珍寶畫的示意' },
    '新濠一川': { src: '官方外觀圖（樂居）', c: '#3b3e44', g: '#2a2e34', sp: '#4b4e54', yichuan: 1 },
    '久泰宸品': { src: '建商模型照＋實景照', c: '#d9cfc2', g: '#3a4148', pier: ['#e6dfd3', 6.2, 1.5, .55, 0], band: ['#e6dfd3', .9, .6, 6], sp: '#3f3a37', bay: ['#5c544f', .3, '#7a6e64'], base: ['#d8cdbd', 8.5], crown: ['palazzo', '#efe9dd', 8] },
    '恆隆藴': { src: '實景照（樂居）', c: '#3b3d42', g: '#2b3036', band: ['#e4e4e2', .5, .5, 4], balc: [['#6b6a6c', '#6f97b0', '#6f97b0', '#e0a431', '#e0a431', '#97a955', '#6f97b0'], .34, .5, 1.5, 1], sp: '#55565b', base: ['#3c3d41', 9], corner: ['#e6e6e4', 1.4], crown: ['frame', '#e6e6e4', 5] },
    '九欣觀宸': { src: '外觀圖未取得；廣告寫崗石立面，暫比照同集團久泰宸品的石材色', c: '#cfc6b8', g: '#3a4148', pier: ['#ddd4c5', 5.4, 1.2, .45, 0], band: ['#ddd4c5', .5, .45, 3], sp: '#4a4440', base: ['#cabfae', 7], crown: ['house', '#cfc6b8', 5] },
    '帝景8號都更案': { src: '都更計畫書圖 12-2 建築物造型示意', c: '#4b4643', g: '#39434d', pier: ['#d9ccb4', 4.6, 1.05, .5, 0], band: ['#6f4a35', .55, .4, 1], sp: '#6f4a35', base: ['#dccfb8', 10], corner: ['#d9ccb4', 1.6], crown: ['house', '#d9ccb4', 9] },
    '新濠一滙': { src: '建商示意圖', c: '#4a3d3b', g: '#333b44', pier: ['#ecebe7', 5.2, .9, .5, 2.5], band: ['#ecebe7', .8, .5, 2], sp: '#5d4441', base: ['#d8d6d1', 9], crown: ['frame', '#ecebe7', 5] },
    '新濠一閱': { src: '實景照', c: '#3a5796', g: '#2c4068', pier: ['#cbc7c2', 6.5, 1.3, .6, 0], band: ['#cbc7c2', .7, .6, 3], sp: '#3f63b0', base: ['#c3beb9', 8], crown: ['house', '#cbc7c2', 4] },
    '甘霖環翠': { src: '建商示意圖', c: '#57524d', g: '#39332d', pier: ['#e3dfd7', 4.6, 1.2, .5, 0], sp: '#77716a', base: ['#dcd8d0', 6], crown: ['frame', '#e3dfd7', 6] },
    '甲山林帝景6號': { src: '接待中心模型照', c: '#4c4038', g: '#2c3034', pier: ['#ddd3bf', 5.6, 1.1, .5, 0], band: ['#ddd3bf', .4, .3, 1], sp: '#4a3d34', base: ['#d9cdb8', 7], crown: ['garden', '#ddd3bf', 5] },
    '甲山林帝景2號': { src: '空拍實景照', c: '#3b3b3d', g: '#2a2d31', balc: ['#ddd6cc', .42, 1.1, 1.3, 1], sp: '#4a4745', base: ['#8c847a', 8], crown: ['frame', '#d2cabf', 7] },
    '禾川琚': { src: '建商示意圖', c: '#4a453f', g: '#30353a', pier: ['#cfc6ac', 3.7, .95, .55, 5], sp: '#5a5249', base: ['#cfc6ac', 7], crown: ['house', '#5a544c', 6] },
    '德謙序': { src: '建商手繪示意圖', c: '#adaca8', g: '#4a4a4a', balc: ['#b98a5a', .5, 1.1, 1.2, 1], sp: '#9a9994', base: ['#a3a29e', 6], crown: ['frame', '#c2c1bd', 5] },
    '立信帝國花園廣場': { src: '建商示意圖', c: '#5b4638', g: '#33363a', pier: ['#cdb797', 4.6, .8, .45, 0], band: ['#cdb797', .45, .4, 1], sp: '#6b5140', base: ['#55524f', 12], crown: ['garden', '#7a614c', 5] },
    '立信帝國花園廣場/辦公': { src: '建商示意圖', c: '#5f6b75', g: '#6d7f8e', pier: ['#8b959d', 2.4, .22, .3, 4], band: ['#4c565f', .3, .15, 4], sp: '#66737e', base: ['#55524f', 12], crown: ['none', '#5f6b75', 0] },
    '潤泰文樺': { src: '建商示意圖', c: '#3a3c3f', g: '#2a2f34', band: ['#dfe0df', .35, .7, 1], sp: '#46484b', base: ['#8a8a88', 6], corner: ['#ecebe8', 1.3], crown: ['frame', '#ecebe8', 9] },
    '德鄰豊': { src: '建商示意圖', c: '#5d5952', g: '#3a3d40', pier: ['#8d877e', 4.2, .8, .45, 0], band: ['#c9c6bf', .28, .6, 1], sp: '#6e6960', base: ['#77726a', 7], corner: ['#d9d6cf', 1], crown: ['frame', '#e0ddd6', 7] },
    '德鄰織漾': { src: '建商示意圖', c: '#2f3338', g: '#39434d', band: ['#efefec', .75, .6, 1], sp: '#3a3e44', base: ['#6f6c68', 7], corner: ['#efefec', 1.1], crown: ['frame', '#efefec', 7] },
    '國美翠亨村': { src: '實景照', c: '#8f7764', g: '#3b3836', pier: ['#c6aa91', 3.8, 1, .45, 0], band: ['#b89b83', .5, .35, 1], sp: '#9c826e', base: ['#b0947d', 9], crown: ['eave', '#d8bf9f', 5] }
  };
  const C = {}, col = h => C[h] || (C[h] = new T.Color(h).convertSRGBToLinear());
  /* 有方向的方塊：中心 (x,y,z)、沿 (ux,uz) 長 L、高 H、厚 D（垂直方向） */
  const F6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  /* 全頁的細節幾乎都由這裡蓋出來，開頁時會呼叫幾萬次，所以全用純數字計算、不產生小陣列（結果和原本逐點計算完全相同） */
  const T4 = F6.map(([a, b, d]) => (a ? [[0, -1, -1], [0, 1, -1], [0, 1, 1], [0, -1, 1]] : b ? [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1]] : [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]]).map(([p, q, r]) => [a || p, b || q, d || r]).flat()), VT = new Float64Array(12);
  function obox(o, x, y, z, ux, uz, L, H, D, c) {
    const nx = -uz, nz = ux, V = VT, P = o.pos, Q = o.nor, K = o.col, r = c.r, g = c.g, b = c.b;
    for (let f = 0; f < 6; f++) {
      const A = F6[f], t = T4[f], n0 = A[0] * ux + A[2] * nx, n1 = A[1], n2 = A[0] * uz + A[2] * nz;
      for (let i = 0; i < 12; i += 3) { const l = t[i] * L / 2, h = t[i + 1] * H / 2, w = t[i + 2] * D / 2; V[i] = x + ux * l + nx * w; V[i + 1] = y + h; V[i + 2] = z + uz * l + nz * w }
      const a0 = V[0], a1 = V[1], a2 = V[2], e0 = V[3] - a0, e1 = V[4] - a1, e2 = V[5] - a2, k0 = V[6] - a0, k1 = V[7] - a1, k2 = V[8] - a2;
      const cr = (e1 * k2 - e2 * k1) * n0 + (e2 * k0 - e0 * k2) * n1 + (e0 * k1 - e1 * k0) * n2;
      if (cr > 0) P.push(a0, a1, a2, V[3], V[4], V[5], V[6], V[7], V[8], a0, a1, a2, V[6], V[7], V[8], V[9], V[10], V[11]);
      else P.push(a0, a1, a2, V[6], V[7], V[8], V[3], V[4], V[5], a0, a1, a2, V[9], V[10], V[11], V[6], V[7], V[8]);
      Q.push(n0, n1, n2, n0, n1, n2, n0, n1, n2, n0, n1, n2, n0, n1, n2, n0, n1, n2); K.push(r, g, b, r, g, b, r, g, b, r, g, b, r, g, b, r, g, b)
    }
  }
  const cent = f => { let x = 0, z = 0; const n = f.length / 2; for (let i = 0; i < n; i++) { x += f[2 * i]; z += f[2 * i + 1] } return [x / n, z / n] };
  const scale = (f, k) => { const [cx, cz] = cent(f); return f.map((v, i) => i % 2 ? cz + (v - cz) * k : cx + (v - cx) * k) };
  /* 輪廓的繞行方向（有號面積）：1 或 −1。牆的外側要用這個判斷；用「離中心較遠的一側」在凹字形、L 形的內凹牆會判反，整面牆就看不見（Sean 2026/12/23：「有幾棟是空心的」） */
  const wind = f => { let a = 0; for (let i = 0; i < f.length; i += 2) { const j = (i + 2) % f.length; a += f[i] * f[j + 1] - f[j] * f[i + 1] } return a < 0 ? -1 : 1 };
  const within = (f, x, z) => { let c = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if ((f[i + 1] > z) !== (f[j + 1] > z) && x < (f[j] - f[i]) * (z - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) c = !c; return c };
  function edges(f) {
    const n = f.length / 2, w = wind(f), E = [];
    for (let i = 0; i < n; i++) {
      const x0 = f[2 * i], z0 = f[2 * i + 1], x1 = f[(2 * i + 2) % (2 * n)], z1 = f[(2 * i + 3) % (2 * n)], L = Math.hypot(x1 - x0, z1 - z0); if (L < 1) continue;
      const ux = (x1 - x0) / L, uz = (z1 - z0) / L, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; const nx = uz * w, nz = -ux * w;
      E.push({ x0, z0, L, ux, uz, mx, mz, nx, nz })
    } return E
  }
  /* 在牆外側放一塊：沿邊 t（中心距起點）、寬 w、從牆面往外凸 d */
  const on = (o, e, t, y, w, h, d, c) => obox(o, e.x0 + e.ux * t + e.nx * (d / 2 - .05), y, e.z0 + e.uz * t + e.nz * (d / 2 - .05), e.ux, e.uz, w, h, d, c);
  const ringBeam = (o, f, y, h, t, c) => edges(f).forEach(e => obox(o, e.mx - e.nx * t / 2, y + h / 2, e.mz - e.nz * t / 2, e.ux, e.uz, e.L, h, t, c));
  /* 新濠一川：深灰底、每面中央內凹＋兩條白色直框，左右兩翼每層白色細樓板線、藍綠色窗間牆逐層變化，
     不規則的白色大門框跨好幾層，頂部兩翼白框夾藍色格柵 */
  function yichuan(o, f, h) {
    const E = edges(f), W = col('#eceeee'), K = col('#2b2d32'), G = col('#8d9196'), LV = col('#2f6fa8'), CP = ['#2c4f8c', '#2f6a96', '#2f7f8c', '#3f8f86', '#357a9c'].map(col), bh = 9, nF = 25, st = (h - bh) / nF;
    E.forEach((e, ei) => {
      if (e.L < 10) return; const L = e.L, rc = L * .19, a = (L - rc) / 2, Y = k => bh + k * st;
      on(o, e, L / 2, bh / 2, L + .6, bh, .5, K); on(o, e, L / 2, bh - .6, L + 1.4, 1.3, 1, W); on(o, e, L / 2, bh * .55, L * .5, .5, 1.6, LV);
      on(o, e, L / 2, bh + (h - bh) / 2, rc, h - bh, .2, K);
      for (let k = 1; k <= nF; k++) on(o, e, L / 2, Y(k) - .5, rc * (k > 13 ? .96 : .55), k > 13 ? 1.1 : .35, k > 13 ? .7 : .35, k > 13 ? G : col('#5a5d63'));
      for (const t of [a - .7, L - a + .7]) on(o, e, t, bh + (h + 5 - bh) / 2, 1.5, h + 5 - bh, 1.2, W);
      for (const sd of [0, 1]) {
        const T0 = u => sd ? L - u : u, w = a - 1.4, big = sd ? [25, 17, 6] : [25, 20, 9], o2 = (ei + sd) % 2 ? 1 : 0;
        for (let k = 0; k < nF; k++) { on(o, e, T0(w / 2), Y(k) + .15, w, .34, 1.35, W); on(o, e, T0(w * .17), Y(k) + st / 2, w * .3, st - .4, .55, CP[(k * 3 + (k >> 2) + ei * 2 + sd) % 5]); on(o, e, T0(w * .7), Y(k) + .75, w * .52, 1, 1.15, col('#4a4d53')) }
        for (const k0 of big) { const k = k0 === 25 ? 25 : k0 - o2; if (k < 25) { on(o, e, T0(w / 2), Y(k), w + .4, 1.5, 1.7, W); on(o, e, T0(.7), Y(k) - st * 1.4, 1.4, st * 2.8, 1.7, W) } }
        on(o, e, T0(w / 2), h + 4.3, w + .8, 1.5, 1.7, W); on(o, e, T0(.7), h + 1.4, 1.4, 5, 1.7, W); on(o, e, T0(w / 2), h + 1.6, w, 3.6, .2, K); for (let q = 1.8; q < w - .3; q += 1) on(o, e, T0(q), h + 1.6, .28, 3.8, .9, LV)
      }
    });
    const g = scale(f, .55), e = edges(g).sort((p, q) => q.L - p.L)[0], [cx, cz] = cent(f); obox(o, cx, h + 2, cz, e.ux, e.uz, e.L, 4, e.L * .9, K)
  }
  /* 儷堤珍寶（18F，依南面實景照）：白色二丁掛；正面中央每層陽台一道弧形樑、後牆綠色磁磚，左翼陽台綠牆、右側白牆小窗，
     兩側白色小陽台，屋頂中央大弧、兩側小弧，底部兩層灰色石材、入口深色 */
  function liti(o, f, h, v) {
    const big = v === 2, W = col(big ? '#e9e5dd' : '#eceeec'), W2 = col(big ? '#d9d4ca' : '#dfe2e0'), GN = col(big ? '#8fa39a' : '#7fae96'), K = col('#34393d'), GL = col('#5b6a72'), GR = col('#b9bab6'), RL = col('#aeb9ba'), bh = big ? 9.4 : 7.4, nF = big ? 26 : 16, st = (h - bh) / nF, Y = k => bh + k * st;
    /* 弧形樑：每段上下緣是斜的，連起來才平滑；dp>0 時弧下方補滿牆面（屋頂的弧牆） */
    const quad = (v, N, c) => { const a = v[1].map((k, i) => k - v[0][i]), b = v[2].map((k, i) => k - v[0][i]), cr = (a[1] * b[2] - a[2] * b[1]) * N[0] + (a[2] * b[0] - a[0] * b[2]) * N[1] + (a[0] * b[1] - a[1] * b[0]) * N[2]; for (const i of cr > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { o.pos.push(...v[i]); o.nor.push(...N); o.col.push(c.r, c.g, c.b) } };
    const arc = (e, t0, w, y, rise, th, d, c, dp) => { const n = dp ? 14 : 8, pt = (t, Y, q) => [e.x0 + e.ux * t + e.nx * q, Y, e.z0 + e.uz * t + e.nz * q], yy = q => y + rise * (1 - q * q); for (let k = 0; k < n; k++) { const q0 = k / n * 2 - 1, q1 = (k + 1) / n * 2 - 1, a = t0 + q0 * w / 2, b = t0 + q1 * w / 2, A = yy(q0), B = yy(q1), A0 = dp ? y - dp : A - th, B0 = dp ? y - dp : B - th, m = (A - B) / Math.hypot(b - a, B - A), g = Math.hypot(1, m) || 1, up = [e.ux * m / g, 1 / g, e.uz * m / g];
      quad([pt(a, A0, d), pt(b, B0, d), pt(b, B, d), pt(a, A, d)], [e.nx, 0, e.nz], c); if (dp) quad([pt(a, A0, -.35), pt(b, B0, -.35), pt(b, B, -.35), pt(a, A, -.35)], [-e.nx, 0, -e.nz], c);
      quad([pt(a, A, dp ? -.35 : -.05), pt(b, B, dp ? -.35 : -.05), pt(b, B, d), pt(a, A, d)], up, c); if (!dp) quad([pt(a, A0, -.05), pt(b, B0, -.05), pt(b, B0, d), pt(a, A0, d)], up.map(v => -v), c) } };
    const E = edges(f); E.forEach(e => {
      const L = e.L, front = big ? e.nx > -.7 : e.nz > .7, back = !big && e.nz < -.7; on(o, e, L / 2, bh / 2, L + .8, bh, .6, GR); on(o, e, L / 2, bh, L + 1.2, .5, .9, W2);
      if (front) {   /* 南面：從左（西）量，T(0)=西端 */
        const T0 = e.ux > 0 ? t => t : t => L - t, c = L * .5, cw = L * .25, sw = L * .1;
        on(o, e, T0(c), 3.1, L * .3, 6, .8, K); on(o, e, T0(c), 6.3, L * .34, .7, 1.8, K); for (const q of [-.09, -.03, .03, .09]) on(o, e, T0(c + L * q), 2.6, L * .045, 4.4, .95, col('#c9b48c'));
        on(o, e, T0(L * .1), 2.2, L * .14, 4.2, .75, K); on(o, e, T0(L * .87), 2.4, L * .16, 4, .75, K);
        on(o, e, T0(c), (bh + h) / 2, cw, h - bh, .15, K); on(o, e, T0(L * .13), (bh + h) / 2, L * .22, h - bh, .15, K);
        for (const s of [-1, 1]) on(o, e, T0(c + s * (cw / 2 + .5)), (bh + h) / 2, 1, h - bh, 1.5, W);
        for (let k = 0; k < nF; k++) { const y = Y(k);
          on(o, e, T0(c - cw * .08), y + st * .45, cw * .56, st * .8, .3, GN); on(o, e, T0(c + cw * .02), y + st * .55, cw * .2, st * .42, .4, K);   /* 中央綠牆＋窗 */
          on(o, e, T0(c), y + .55, cw, 1, 1.25, k ? RL : W2); on(o, e, T0(c), y + .1, cw + .4, .3, 1.5, W); arc(e, T0(c), cw + .6, y + st - .75, .55, .62, 1.55, W);
          for (const s of [-1, 1]) { const t = c + s * (cw / 2 + 1 + sw / 2); on(o, e, T0(t), y + st * .55, sw * .7, st * .72, .2, K); on(o, e, T0(t), y + .1, sw + .2, .3, 1.35, W); on(o, e, T0(t), y + .65, sw, .95, 1.3, s < 0 ? W : RL) }
          on(o, e, T0(L * .1), y + st * .45, L * .12, st * .8, .3, GN); on(o, e, T0(L * .12), y + st * .55, L * .05, st * .5, .4, K); on(o, e, T0(L * .13), y + .45, L * .23, .85, 1.3, W);   /* 左翼綠牆陽台 */
          on(o, e, T0(L * .8), y + st * .55, L * .035, st * .42, .12, K); on(o, e, T0(L * .91), y + st * .52, L * .075, st * .5, .12, GL) }   /* 右側白牆小窗 */
      } else if (back) { const n = 6; for (let k = 0; k < nF; k++) for (let q = 0; q < n; q++) { const t = L * (q + .5) / n; if (q === 1 || q === 4) { on(o, e, t, Y(k) + st * .5, L / n * .78, st * .8, .2, q === 1 ? GN : K); on(o, e, t, Y(k) + .5, L / n * .9, .95, 1.3, W) } else on(o, e, t, Y(k) + st * .55, L / n * .42, st * .42, .12, K) } }
      else for (let k = 0; k < nF; k++) for (const q of [.16, .4, .62, .84]) on(o, e, L * q, Y(k) + st * .55, q === .4 ? 1 : 2.1, st * .42, .12, K);
      if (!front && !back) for (let k = 1; k < nF; k++) on(o, e, L / 2, Y(k), L, .12, .1, W2);
      if (front || back) { const c = L * .5; arc(e, c, L * .3, h + 1.6, 2.6, .9, 1.2, W, 2.2); for (const q of [.14, .86]) arc(e, L * q, L * .2, h + .9, 1.4, .6, .9, W, 1.5) }
    });
    ringBeam(o, f, h, 1.2, .35, W); const g = scale(f, .4), e = edges(g).sort((p, q) => q.L - p.L)[0], [cx, cz] = cent(f); obox(o, cx, h + 2.4, cz, e.ux, e.uz, e.L, 4.8, e.L * .5, W); obox(o, cx, h + 4.9, cz, e.ux, e.uz, e.L + .8, .4, e.L * .5 + .8, W2)
  }
  function build(o, f, h, fh, s) {
    if (s.liti) return liti(o, f, h, s.liti);
    if (s.yichuan) return yichuan(o, f, h);
    if (s.fn) return JNF.FX[s.fn](o, f, h, fh);   /* js/facades-park.js */
    const E = edges(f), Lm = Math.max(...E.map(e => e.L)), bh = s.base ? s.base[1] : 0, nF = Math.max(1, Math.round((h - bh) / fh)), step = (h - bh) / nF;
    if (s.base) E.forEach(e => { on(o, e, e.L / 2, bh / 2, e.L + .9, bh, .5, col(s.base[0])); on(o, e, e.L / 2, bh, e.L + 1.6, .7, .9, col(s.base[0])) });
    E.forEach(e => {
      if (s.pier) { const [c, sp, w, d, up] = s.pier, n = Math.max(1, Math.round(e.L / sp)); for (let i = 0; i <= n; i++) { const u = up ? up * (i % 2 ? .55 : 1) : 0; on(o, e, Math.min(Math.max(e.L * i / n, w / 2), e.L - w / 2), bh + (h + u - bh) / 2, w, h + u - bh, d, col(c)) } }
      if (s.corner) for (const t of [s.corner[1] / 2, e.L - s.corner[1] / 2]) on(o, e, t, bh + (h - bh) / 2, s.corner[1], h - bh, .75, col(s.corner[0]));
      if (s.band) { const [c, bhh, d, ev] = s.band; for (let k = ev; k <= nF; k += ev) on(o, e, e.L / 2, bh + k * step, e.L + d, bhh, d, col(c)) }
      if (s.balc && e.L > Lm * .55) { const [c, w, bhh, d, st] = s.balc; for (let k = 0; k < nF; k++) for (const q of [.27, .73]) on(o, e, e.L * q + (st ? (k % 2 ? 1 : -1) * e.L * .05 : 0), bh + k * step + bhh / 2, e.L * w, bhh, d, col(Array.isArray(c) ? c[Math.min(c.length - 1, Math.floor(k / nF * c.length))] : c)) }
      if (s.bay && e.L > Lm * .9) { const [c, fr, sl] = s.bay; on(o, e, e.L / 2, bh + (h - bh) / 2, e.L * fr, h - bh, .62, col(c)); for (let k = 0; k <= nF; k++) on(o, e, e.L / 2, bh + k * step, e.L * fr, .8, 1, col(sl)) }
    });
    const [ty, cc, ch] = s.crown || ['none', s.c, 0], cl = col(cc);
    const house = (k, H, c) => { const g = scale(f, k); E.length && edges(g).forEach(e => obox(o, e.mx - e.nx * .15, h + H / 2, e.mz - e.nz * .15, e.ux, e.uz, e.L, H, .3, c)); const e = edges(g).sort((a, b) => b.L - a.L)[0], [cx, cz] = cent(g), W = edges(g).reduce((q, k2) => Math.abs(k2.ux * e.ux + k2.uz * e.uz) < .3 ? Math.max(q, k2.L) : q, 4); obox(o, cx, h + H - .2, cz, e.ux, e.uz, e.L + .8, .4, W + .8, c) };
    if (ty === 'frame') { ringBeam(o, f, h + ch - 1.1, 1.1, 1.3, cl); E.forEach(e => { for (const t of [.65, e.L - .65]) obox(o, e.x0 + e.ux * t - e.nx * .65, h + ch / 2, e.z0 + e.uz * t - e.nz * .65, e.ux, e.uz, 1.3, ch, 1.3, cl) }); house(.5, ch * .55, col(s.c)) }
    else if (ty === 'house') { ringBeam(o, f, h, 1.2, .4, cl); house(.45, ch, cl) }
    else if (ty === 'garden') { ringBeam(o, f, h, 1.1, .4, cl); house(.36, ch, cl); const G = col('#4f7a3a'), g = scale(f, .82); edges(g).forEach(e => { for (let t = 2; t < e.L - 1; t += 4.2) obox(o, e.x0 + e.ux * t, h + 1.1, e.z0 + e.uz * t, e.ux, e.uz, 3, 2.2, 2.4, G) }) }
    else if (ty === 'eave') { ringBeam(o, scale(f, 1.05), h, .8, 2.4, cl); ringBeam(o, scale(f, 1.11), h + 2.9, .7, 3, cl); house(.6, ch, cl) }
    else if (ty === 'palazzo') {   /* 久泰宸品：頂兩層角落深色、內縮一圈的白色弧頂框架（弧線以兩段收邊示意） */
      E.forEach(e => { for (const t of [e.L * .1, e.L * .9]) on(o, e, t, h - 3.2, e.L * .2, 6.4, .7, col('#5f5751')) }); ringBeam(o, scale(f, 1.03), h, .9, 1.4, cl);
      const g = scale(f, .74), Eg = edges(g); ringBeam(o, g, h + ch - 1.3, 1.3, 1.5, cl); ringBeam(o, scale(f, .8), h + ch - .4, .5, 1.8, cl); ringBeam(o, scale(f, .86), h + .9, 1.4, 1.2, cl);
      Eg.forEach(e => { const n = Math.max(2, Math.round(e.L / 4.5)); for (let i = 0; i <= n; i++) obox(o, e.x0 + e.ux * Math.min(Math.max(e.L * i / n, .6), e.L - .6) - e.nx * .6, h + ch / 2, e.z0 + e.uz * Math.min(Math.max(e.L * i / n, .6), e.L - .6) - e.nz * .6, e.ux, e.uz, 1.2, ch, 1.2, cl) }); house(.42, ch * .6, col(s.c))
    }
  }
  const get = (name, k) => STY[name === '立信帝國花園廣場' && k === 0 ? name + '/辦公' : name] || null;
  return { STY, get, build, edges, scale, cent, wind, within, obox, col, on, ringBeam }
})();
