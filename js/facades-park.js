/* ---------- 資訊公園後方四個社區的外觀（2026/12/27 對照實景照），接在 js/facades.js 後面 ----------
   江滙Life：米褐色成對直柱、深褐窗帶、四角方框、中央一排弧頂直鰭；文化風華：炭黑牆、白色折彎飾帶、斜切白色頂框；
   村泉上上寀：深灰牆、白色直框與整片白牆、頂部格柵；甲山林帝景1號：灰白樓板線、深色窗帶。立川琚同一張照片裡是水平線條，也一起改。
   推估：照片沒拍到的面用同一種做法；屋頂造型的高度依照片比例，官方樓高含屋頂造型 */
(() => {
  const { on, edges, scale, cent, obox, col, ringBeam, STY } = JNF;
  Object.assign(STY, {
    '江滙Life': { src: '實景照', c: '#5f554c', g: '#2e3236', sp: '#4e463f', fn: 'jh', cut: 6 },
    '文化風華': { src: '實景照', c: '#34353a', g: '#23262b', sp: '#3f4046', fn: 'wf', cut: 5 },
    '村泉上上寀（為家上彩）': { src: '實景照', c: '#4b4d52', g: '#2b2f35', sp: '#5a5c61', fn: 'cq', cut: 5 },
    '甲山林帝景1號': { src: '實景照', c: '#5c5e64', g: '#2c3037', band: ['#c3c5c8', .95, .6, 1], sp: '#6b6d73', base: ['#8f8c87', 8], corner: ['#d3d5d7', 1.3], crown: ['house', '#4d4f55', 7] },
    '立川琚': { src: '實景照（遠景）', c: '#4f4b47', g: '#2f3338', band: ['#8f867c', .5, .7, 1], sp: '#5b5650', base: ['#8a8178', 7], crown: ['house', '#5f574d', 6] }
  });
  /* 牆外側的斜飾帶：(t0,y0) 到 (t1,y1)，寬 w、凸 d */
  const seg = (o, e, t0, y0, t1, y1, w, d, c) => {
    const L = Math.hypot(t1 - t0, y1 - y0), a = -(y1 - y0) / L * w / 2, b = (t1 - t0) / L * w / 2, p = (t, y, q) => [e.x0 + e.ux * t + e.nx * q, y, e.z0 + e.uz * t + e.nz * q], c4 = [[t0 - a, y0 - b], [t1 - a, y1 - b], [t1 + a, y1 + b], [t0 + a, y0 + b]];
    const quad = (v, N) => { const m = v[1].map((k, i) => k - v[0][i]), n = v[2].map((k, i) => k - v[0][i]), cr = (m[1] * n[2] - m[2] * n[1]) * N[0] + (m[2] * n[0] - m[0] * n[2]) * N[1] + (m[0] * n[1] - m[1] * n[0]) * N[2]; for (const i of cr > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { o.pos.push(...v[i]); o.nor.push(...N); o.col.push(c.r, c.g, c.b) } };
    quad(c4.map(q => p(q[0], q[1], d)), [e.nx, 0, e.nz]);
    for (const [i, j, s] of [[0, 1, -1], [3, 2, 1]]) quad([p(...c4[i], -.05), p(...c4[j], -.05), p(...c4[j], d), p(...c4[i], d)], [e.ux * a / w * 2 * s, b / w * 2 * s, e.uz * a / w * 2 * s])
  };
  const path = (o, e, P, w, d, c) => { for (let i = 1; i < P.length; i++) seg(o, e, ...P[i - 1], ...P[i], w, d, c) };
  /* 屋突：縮小的輪廓往上長 */
  const pent = (o, f, h, k, H, c) => { const g = scale(f, k), e = edges(g).sort((a, b) => b.L - a.L)[0], [x, z] = cent(g), W = Math.max(4, ...edges(g).filter(q => Math.abs(q.ux * e.ux + q.uz * e.uz) < .3).map(q => q.L)); obox(o, x, h + H / 2, z, e.ux, e.uz, e.L, H, W, c) };
  const base = (o, f, bh, c, c2) => edges(f).forEach(e => { on(o, e, e.L / 2, bh / 2, e.L + .6, bh, .45, c); on(o, e, e.L / 2, bh, e.L + 1.4, .6, .9, c2); for (let t = 3; t < e.L - 2; t += 4.6) on(o, e, t, bh * .42, 3, bh * .7, .6, col('#2a2d31')) });

  JNF.FX = {
    jh(o, f, h) {
      const B = col('#b9aa96'), B2 = col('#9f917f'), D = col('#4a423b'), bh = 7, n = 13, st = (h - bh) / n; base(o, f, bh, B2, B);
      for (const e of edges(f)) {
        const L = e.L, w = L * .27, T0 = [w, L - w];
        for (const t of [.75, 2.1, w - .9, w + .5, L - w - .5, L - w + .9, L - 2.1, L - .75]) on(o, e, t, (bh + h + 1) / 2, .75, h + 1 - bh, 1, B);
        for (let k = 1; k <= n; k++) { const y = bh + k * st; on(o, e, L / 2, y, L, .28, .55, k % 4 ? D : B2); on(o, e, L / 2, y - st + .7, L - 2 * w - 1.6, 1, 1.1, D); for (const s of [-1, 1]) on(o, e, L / 2 + s * (L / 2 - w / 2), y - st + .45, w - 3.4, .55, .75, B2) }
        /* 柱頭與四角方框 */
        for (const t of T0) { on(o, e, t, h - 1.2, 2.6, .5, 1.5, B); on(o, e, t, h + 1.6, 2, 3.4, 1.3, B) }
        for (const s of [0, 1]) { const q = t => s ? L - t : t; on(o, e, q(w / 2 - .5), h + 5.4, w + 1.4, 1.3, 1.9, B); on(o, e, q(.6), h + 2.6, 1.3, 5.4, 1.5, B); on(o, e, q(w - .6), h + 2.6, 1.2, 5.4, 1.4, B); on(o, e, q(w / 2), h + .3, w, .7, .9, B) }
        /* 中央弧頂直鰭 */
        const cw = L - 2 * w - 2, m = Math.max(6, Math.round(cw / .95)); for (let i = 0; i <= m; i++) { const u = i / m * 2 - 1, y = h + 3.4 + 1.5 * (1 - u * u); on(o, e, L / 2 + u * cw / 2, (h - 1 + y) / 2, .42, y - h + 1, 1.1, B) }
        const A = []; for (let i = 0; i <= 8; i++) { const u = i / 4 - 1; A.push([L / 2 + u * (cw / 2 + .4), h + 3.7 + 1.5 * (1 - u * u)]) } path(o, e, A, .7, 1.4, B); path(o, e, A.map(([t, y]) => [t, y - 5]), .4, 1.3, B2)
      }
      pent(o, f, h, .42, 5, B2)
    },
    wf(o, f, h) {
      const W = col('#eceae5'), D = col('#2b2c30'), G = col('#4a4b50'), bh = 7.5, n = 13, st = (h - bh) / n, H = h - bh; base(o, f, bh, col('#6d6b69'), W);
      edges(f).forEach((e, i) => {
        const L = e.L, q = t => (i % 2 ? L * (1 - t) : L * t);
        for (let k = 1; k <= n; k++) { const y = bh + k * st; on(o, e, L / 2, y, L, .3, .5, D); on(o, e, q(.47), y - st + .6, L * .2, 1, 1.2, G); on(o, e, q(.8), y - st + .6, L * .17, .9, .95, G) }
        /* 白色折彎飾帶：由下往上，到頂轉向兩側，尾端微微下垂 */
        path(o, e, [[q(.13), bh], [q(.13), bh + H * .82], [q(.09), bh + H * .85], [q(0), bh + H * .84]], .95, 1.1, W);
        path(o, e, [[q(.31), bh], [q(.31), bh + H * .97], [q(.27), bh + H * 1.0], [q(.14), bh + H * .985], [q(0), bh + H * 1.0]], 1.15, 1.5, W);
        path(o, e, [[q(.63), bh], [q(.63), bh + H * .99], [q(.67), bh + H * 1.025], [q(.82), bh + H * 1.005], [q(1), bh + H * 1.03]], 1.15, 1.5, W);
        path(o, e, [[q(.9), bh], [q(.9), bh + H * .88], [q(.94), bh + H * .91], [q(1), bh + H * .9]], .95, 1.1, W);
        /* 頂框 */
        on(o, e, L / 2, h + 4.4, L + .8, 1.2, 1.5, W); for (const t of [.6, L - .6]) on(o, e, t, h + 2, 1.1, 4.8, 1.3, W); for (let t = L * .38; t < L * .62; t += .6) on(o, e, t, h + 1.7, .22, 3.6, .5, D)
      });
      pent(o, f, h, .5, 7, col('#3c3d42')); pent(o, f, h, .3, 9.5, D)
    },
    cq(o, f, h) {
      const W = col('#e9ebec'), W2 = col('#cdd1d3'), D = col('#35373c'), bh = 8, n = 22, st = (h - bh) / n; base(o, f, bh, col('#77777a'), W);
      edges(f).forEach((e, i) => {
        const L = e.L, q = t => (i % 2 ? L * (1 - t) : L * t), y = (bh + h) / 2;
        on(o, e, q(.13), y + 2, L * .24, h - bh + 5, .8, W); for (const t of [.07, .19]) on(o, e, q(t), y + 1, .22, h - bh, .9, W2);
        for (let k = 1; k <= n; k++) on(o, e, q(.13), bh + k * st, L * .24, .08, .84, W2);
        for (const [t, w] of [[.4, .5], [.52, 1], [.72, .5], [.84, 1], [.985, .8]]) on(o, e, q(t), y + (w > .6 ? 2.4 : 0), w, h - bh + (w > .6 ? 5 : 0), 1.3, W);
        for (let k = 1; k <= n; k++) { on(o, e, q(.63), bh + k * st, L * .74, .3, .7, D); on(o, e, q(.62), bh + (k - 1) * st + .65, L * .17, 1, 1.1, col('#7d8389')) }
        on(o, e, L / 2, h + 4.6, L, .9, 1.3, W)
      });
      /* 頂部格柵 */
      const e = edges(f).sort((a, b) => b.L - a.L)[0], [x, z] = cent(f), D2 = Math.min(...edges(f).map(q => q.L)); for (let t = -e.L / 2 + 1; t < e.L / 2; t += 1.8) obox(o, x + e.ux * t, h + 4.6, z + e.uz * t, e.ux, e.uz, .3, .4, D2, W); pent(o, f, h, .4, 4, D)
    }
  }
})();
