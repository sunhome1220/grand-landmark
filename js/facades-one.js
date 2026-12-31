/* ---------- 樣式表畫不出來的建案造型（由 js/facades-nb.js 呼叫）----------
   上城捷座（合宏建設，11F，老屋整修）：照建商外觀示意圖（Sean 2026/12/31 提供，與樂居看屋筆記同一張）。
   淺灰藍牆、小方窗、深藍兩層裙樓、轉角凸陽台、正面深藍線條、上三層斜屋頂。
   正面朝西（梧州街）依「大樓座向朝西」；背面與東、南面圖上看不到，是推估 */
const FACONE = {
  '上城捷座': {
    eave: .73,   /* 直牆占樓高的比例，以上是斜屋頂 */
    roof(o, f, h, hE, col) {
      const P = i => [f[2 * i], f[2 * i + 1]], [nw, sw, se, ne] = [0, 1, 2, 3].map(P), mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], W = col('#aeb4c2'), R = col('#9298a6'), GL = col('#44606f');
      const wA = mix(nw, ne, .42), wB = mix(sw, se, .42), tA = wA, tB = mix(wA, wB, .62), tC = mix(ne, se, .62), tD = ne, v = (p, y) => new T.Vector3(p[0], y, p[1]), c = v(mix(nw, se, .5), (h + hE) / 2);
      const quad = (q, k, dy = 0) => { const n = q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).normalize(), out = n.dot(q[0].clone().add(q[2]).multiplyScalar(.5).sub(c)) > 0; if (!out) n.negate(); for (const i of out ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { o.pos.push(q[i].x + n.x * dy, q[i].y + n.y * dy, q[i].z + n.z * dy); o.nor.push(n.x, n.y, n.z); o.col.push(k.r, k.g, k.b) } };
      const S = [[v(nw, hE), v(sw, hE), v(tB, h), v(tA, h)], [v(sw, hE), v(se, hE), v(tC, h), v(tB, h)], [v(se, hE), v(ne, hE), v(tD, h), v(tC, h)], [v(ne, hE), v(nw, hE), v(tA, h), v(tD, h)]];
      S.forEach(q => quad(q, W)); quad([v(tA, h), v(tB, h), v(tC, h), v(tD, h)], R);
      /* 斜面與山牆上的橫窗：三排 */
      const at = (q, a, b) => q[0].clone().lerp(q[1], a).lerp(q[3].clone().lerp(q[2], a), b);
      S.forEach((q, s) => { for (let r = 0; r < 3; r++) for (let j = 0; j < 5; j++) { const b = .16 + r * .28, a = (j + .5) / 5; if (s === 3 && a > .55 + (1 - b) * .4) continue; quad([at(q, a - .055, b), at(q, a + .055, b), at(q, a + .055, b + .1), at(q, a - .055, b + .1)], GL, .12) } })
    },
    more(o, f, hE, bh, st, nF, col) {
      const E = JNF.edges(f), w = E.reduce((a, e) => e.nx < a.nx ? e : a), n = E.reduce((a, e) => e.nz < a.nz ? e : a), NV = col('#2f3850'), BZ = col('#a98a72'), CN = col('#8d919a'), GL = col('#4a7288'), nwx = f[0], nwz = f[1];
      const T0 = e => Math.hypot(e.x0 - nwx, e.z0 - nwz) < 1 ? t => t : t => e.L - t, a = T0(w), b = T0(n);
      for (let i = 0; i < nF; i++) { const y = bh + i * st; for (const [e, t] of [[w, a], [n, b]]) { JNF.on(o, e, t(1.7), y + .7, 3.4, 1.2, 1.3, CN); JNF.on(o, e, t(1.7), y + .05, 3.2, .3, 1.1, BZ); JNF.on(o, e, t(1.7), y + st * .7, 3.2, st * .5, .5, GL) } }
      const H = hE - bh; for (const [t, y, l] of [[8.5, .32, .5], [9.1, .32, .5], [14.6, .5, .95], [15.2, .5, .95], [19.6, .5, .7], [20.2, .5, .7], [20.8, .5, .7], [4.4, .52, .92], [4.9, .52, .92]]) JNF.on(o, w, a(t), bh + H * y, .22, H * l, .16, NV);
      for (const [t, l, y] of [[13, 17, .72], [14, 19, .5], [12, 14, .3], [17, 13, .88]]) JNF.on(o, w, a(t), bh + H * y, l, .25, .2, NV);
      for (const e of E) JNF.on(o, e, e.L / 2, bh, e.L + .3, .5, .4, NV)
    }
  }
};
