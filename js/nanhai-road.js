/* ---------- 南海路（國語實小、植物園站工地、和平西路口）（Sean 2027/1/1 傳實景照） ----------
   位置、輪廓、樓高：臺北市都發局 114 年 LoD1 建物模型；校門、圍籬、工地範圍照照片與路寬推估。
   外觀照照片：國語實小樂學樓與北棟、和平辦公大樓、林業技術服務大樓、森林研究大樓、林業試驗所、雍雋品鋼骨、欽差行臺整修圍籬、捷運植物園站工地。拍不到的面推估。
   雍雋品（南海路、三元街口，20F／B5）：今天是鋼骨，形狀與高度（約 70 m）照照片；完工後照 591 建案頁的模型照片，預計 2027 年第四季完工。
   欽差行臺：現場公告整修期間 2026/10/8–2027/12/1；屋頂與棚架的分布是示意。植物園站（萬大線 LG02）預計 2027 年通車，之後收起工地。
   國語實小其餘校舍、操場在 js/nanhai.js */
const NHROAD = (() => {
  STKIT.drop([[3296, 475], [3228, 431], [3230, 454], [3353, 501], [3379, 329], [3310, 375], [3328, 370], [3226, 246], [3202, 231]]);
  const { kit, show, net, grp } = STKIT, face = (a, b, c, d, s = 1) => STKIT.face(a, b, c, d, -s), reg = (n, a, s, note, h, fl, f, va, lab) => { SWB.push({ n, a, s, dt: '中正', note, h, fl, f, va, bn: [n], B: [[f, h, fl]] }); if (lab) { const c = JNF.cent(f); JN.labels.push([n, 'jnb', [c[0], h + 6, c[1]], lab]) } };
  /* 南海路座標：t＝從樂學樓西北角往東、o＝往北（路的對面） */
  const O = [3337.4, 410.5], U = [.9646, -.2636], P = (t, o) => [O[0] + U[0] * t + U[1] * o, O[1] + U[1] * t - U[0] * o], R = (t0, o0, t1, o1) => [...P(t0, o0), ...P(t1, o0), ...P(t1, o1), ...P(t0, o1)];
  const line = (t0, o0, t1, o1, s = 1) => face(...P(t0, o0), ...P(t1, o1), s);

  /* 國語實小樂學樓：西側綠色直條玻璃、上方外傾的灰色屋頂、灰色橫百葉、凸出的玻璃盒 */
  function lexue() {
    const K = kit(3362, 424), { C, prism, put, rows, lamp, bar } = K, TL = C('#b9aaa2'), T2 = C('#a8a19d'), DK = C('#4a4d50'), G1 = C('#6f9743'), G2 = C('#55803e'), GL = C('#4f6f5c'), BX = C('#8fa9ab'), B2 = C('#71898c'), FR = C('#8b9093'), RF = C('#a3a9ac'), LV = C('#85898b'), GN = C('#6aa83e'), CC = C('#aaa79f');
    const M = [3354.9, 405.5, 3337.4, 410.5, 3335.7, 424.4, 3377.8, 448.9, 3384.8, 436.3, 3380.5, 420.3], N2 = [3354.9, 405.5, 3374, 400.5, 3378.2, 417.6, 3380.5, 420.3, 3366, 420], E2 = [3383.9, 437.9, 3378.3, 447.9, 3385.3, 452, 3391, 442.1];
    prism(JNF.scale(M, .8), 0, 5.4, DK); prism(M, 5.2, 30.6, TL); prism(N2, 0, 25.4, TL); prism(E2, 0, 28, T2); prism([3383, 424, 3379, 410, 3376.5, 410.5, 3380, 425], 0, 26, T2);
    const n = face(3337.4, 410.5, 3374, 400.5, 1), w = face(3337.4, 410.5, 3335.7, 424.4, -1), sw = face(3335.7, 424.4, 3377.8, 448.9, -1);
    for (const [e, ts] of [[n, [0, 9.6, 18.8]], [w, [0, 6.4, w.L - 1]], [sw, [0, 12, 24, 36, 47.5]]]) for (const t of ts) put(e, t, t + 1, 0, 5.4, .05, 1, CC);
    /* 綠色玻璃角：西面整片，轉過來 1.4 m */
    for (const [e, a, b] of [[w, 0, w.L], [n, 0, 1.4], [sw, 0, 2.4]]) { put(e, a, b, 5.3, 30.4, .5, .6, GL); for (let y = 5.3; y < 30.5; y += 3.15) put(e, a, b, y - .12, y + .12, .62, .2, C('#a9b59c')); const m = Math.round((b - a) / .42); for (let i = 0; i < m; i++) { const t = a + (b - a) * (i + .5) / m, h = Math.abs(Math.sin(i * 12.9 + a) * 43758.5) % 1; put(e, t - .045, t + .045, 5.3 + (h > .7 ? 3 : 0), h < .2 ? 24 : 30.4, .9, .28, h < .4 ? C('#93b058') : h < .75 ? G1 : G2) } for (let k = 0; k < 8; k++) lamp(e, (a + b) / 2, 7 + k * 3, .9) }
    /* 北面 */
    put(n, 1.4, 19, 18.4, 30.5, .7, .9, LV); for (let y = 18.7; y < 30.3; y += .86) put(n, 1.5, 18.9, y, y + .42, .95, .4, C('#a4a9ab'));
    for (const t of [1.5, 9.1, 18.3, 27.4, 34.2]) put(n, t, t + .8, 0, t < 19 ? 18.4 : 24.4, .45, .6, T2);
    for (const [a, b] of [[2.6, 8.8], [10.1, 18], [19.3, 27], [28.4, 33.8]]) {
      put(n, a, b, 11.4, 17.3, 1, 1.2, BX); put(n, a - .15, b + .15, 17.2, 17.5, 1.15, 1.3, FR); put(n, a - .15, b + .15, 11.1, 11.4, 1.15, 1.3, FR); for (let i = 0; i <= 5; i++) put(n, a + (b - a) * i / 5 - .05, a + (b - a) * i / 5 + .05, 11.4, 17.3, 1.06, .1, FR); put(n, a, b, 14.9, 15, 1.06, .1, FR); put(n, a + (b - a) * .2, a + (b - a) * .6, 11.5, 14.8, 1.02, .05, B2); lamp(n, (a + b) / 2, 14, .9); lamp(n, a + 1, 13, .6);
      if (a > 19) { put(n, a, b, 17.9, 20, .1, .2, DK); for (let t = a + .2; t < b; t += .5) put(n, t, t + .12, 17.9, 20, .2, .15, LV); for (let i = 0; i < 4; i++) put(n, a + (b - a) * i / 4 + .1, a + (b - a) * (i + 1) / 4 - .1, 21.3, 23, .1, .15, C('#4c575c')) }
      if (a < 10) { put(n, a, b, 3.2, 9.4, .3, .4, LV); for (let t = a + .3; t < b; t += .45) put(n, t, t + .1, 3.3, 9.3, .36, .1, DK) } else { put(n, a - .7, b + .3, 7.2, 7.4, .5, .6, CC); for (let i = 0; i < 4; i++) { const q = a + (b - a) * i / 4; put(n, q, q + (b - a) * .14, 7.5, 9.9, .55, .15, GN); put(n, q + (b - a) * .14, q + (b - a) * .25, 7.5, 9.9, .1, .15, DK) } put(n, a, b, 2.6, 5, .15, .2, C('#8f8a86')); for (let y = 2.7; y < 5; y += .3) put(n, a, b, y, y + .1, .22, .1, LV) }
    }
    for (let k = 0; k < 11; k++) { put(n, 35.2, 37.4, 1.4 + k * 2.15, 3.3 + k * 2.15, .1, .2, k % 2 ? BX : B2); lamp(n, 36.3, 2.2 + k * 2.15, .5) }
    /* 其他面：規則的窗 */
    rows(M, { y0: 5.6, y1: 30, n: 7, w: 4.4, win: .6, wh: 1.7, glass: '#5b6b70', slab: '#a79b94', skip: e => e.nz < -.4 || e.nx < -.9 || Math.abs(e.L - w.L) < .1, p: .5 }); rows(E2, { y0: 4, y1: 27, n: 7, w: 3.4, glass: '#5b6b70', p: .3 });
    /* 外傾的屋頂板：西北角最高；兩道斜面加厚邊 */
    { const q = [[3337.4, 410.5], [3335.7, 424.4], [3377.8, 448.9], [3384.8, 436.3], [3380.5, 420.3], [3366, 417], [3355.6, 405.6]], c = JNF.cent(q.flat()), rg = (k, y) => q.map(([x, z], i) => { const r = i < 2 || i === 6 ? k : 1 + (k - 1) * .4, u = c[0] + (x - c[0]) * r, v = c[1] + (z - c[1]) * r; return [424 - v, y + (i === 0 ? 1.6 : i === 1 || i === 6 ? .9 : 0), u - 3362] }); K.K.loft([rg(1, 30.5), rg(1.11, 31.6), rg(1.115, 32.5)], RF, true) }
    /* 東段屋頂：鋼架與欄杆 */
    for (const t of [20, 24.5, 29, 33.5]) { const a = P(t, -.5), b = P(t + .2, -9); bar([a[0], 27.6, a[1]], [b[0], 28.4, b[1]], .12, FR); bar([a[0], 25.4, a[1]], [a[0], 27.6, a[1]], .12, FR) } put(n, 19.2, 34.4, 27.4, 27.8, -.3, .3, FR); for (const h of [26, 26.6]) put(n, 19.2, 36.9, h, h + .06, 0, .06, FR);
    K.done(); reg('國語實小樂學樓', '國語實驗國民小學 南海路 和平西路', '已完工', '北面、西面照實景照，其他面推估', 32.3, 7, M, 5.2, 900)
  }

  /* 國語實小北棟：灰粉色牆、綠白相間的窗下牆、深褐直條格柵 */
  function north() {
    const K = kit(3424, 395), { C, prism, put, lamp, sign, bar } = K, WL = C('#cfc2b9'), W2 = C('#bdb0a7'), GS = ['#86c07a', '#cdd64a', '#eceeea', '#86c07a', '#b7cf6a'].map(h => C(h)), BR = C('#4d433e'), FR = C('#ece9e2'), GL = C('#6f7c80'), DK = C('#57504b'), ST = C('#8f989c'), H = 15.4, FH = 3.7;
    const F = [3378.7, 402.3, 3382.6, 415.8, 3421.7, 404.4, 3458.5, 393.7, 3470.2, 390.3, 3466.2, 376.8]; prism(F, 0, H, WL); prism(JNF.scale(F, 1.004), H, H + .5, W2);
    for (const [e, road] of [[face(3378.7, 402.3, 3466.2, 376.8, 1), 1], [face(3382.6, 415.8, 3470.2, 390.3, -1), 0]]) {
      const L = e.L, a = 9, b = L - 9, n = 13, q = (b - a) / n;
      /* 兩端：綠、萊姆色直條 */
      for (const s of [0, 1]) for (const [t, k] of [[2, 0], [5.4, 1]]) { const x = s ? L - t - 1 : t; for (let y = 1.2; y < 14; y += 3.3) { put(e, x, x + 1, y, y + 1.9, .1, .15, GS[(k + (y > 7 ? 1 : 0)) % 2]); put(e, x, x + 1, y + 1.9, y + 3.1, .06, .15, GL) } }
      put(e, a - .9, a - .2, 0, 12.6, .4, .5, DK); put(e, b + .2, b + .9, 0, 12.6, .4, .5, DK);
      for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) {
        const t = a + q * i, y = k * FH + .2, top = k === 3 && i % 4 === 2; if (top) { put(e, t + .2, t + q - .2, y + .6, y + 3, .04, .1, GS[1]); continue }
        put(e, t + .1, t + q - .1, y + 1.3, y + 3, .08, .15, FR); for (let j = 0; j < 4; j++) put(e, t + .22 + (q - .4) * j / 4, t + .12 + (q - .4) * (j + 1) / 4, y + 1.4, y + 2.9, .12, .15, k ? GL : DK); lamp(e, t + q / 2, y + 2, .5);
        if (k === 1 || k === 2) for (let j = 0; j < 4; j++) put(e, t + q * j / 4, t + q * (j + 1) / 4, y - .15, y + 1.15, .22, .25, GS[(i * 4 + j + k * 2) % 5]); else if (k === 0) put(e, t, t + q, y, y + 1.2, .1, .15, W2);
        if (!k && i % 2 && road) for (const d of [1, 2.6]) put(e, t + d, t + d + .9, .5, 1.15, .6, .5, FR)   /* 冷氣室外機 */
      }
      /* 直條格柵：每組五片，跨兩層，往外斜 */
      if (road) for (let g = 0; g < 7; g++) { const t = a + 2 + g * (b - a - 6) / 6, y0 = g % 2 ? 4.2 : 7.6, y1 = y0 + 7.4; for (let j = 0; j < 5; j++) { const x = t + j * .42, p = (h, o) => [e.x0 + e.ux * x + e.nx * o, h, e.z0 + e.uz * x + e.nz * o]; bar(p(y0, .5), p(Math.min(y1, H + .3), 1.05), .09, BR) } put(e, t - .1, t + 1.8, y0 + 1.5, y0 + 1.7, .55, .5, FR); put(e, t - .1, t + 1.8, y0 + 5, y0 + 5.2, .8, .7, FR) }
    }
    /* 東端牆：橘紅色校名方牌、直條窗 */
    { const e = face(3466.2, 376.8, 3470.2, 390.3, 1); for (let k = 0; k < 4; k++) for (const [t, g] of [[7.2, 1], [9.4, 0]]) { put(e, t, t + 1.3, k * 3.6 + 1, k * 3.6 + 2.6, .1, .15, GS[(g + (k > 1 ? 1 : 0)) % 2]); put(e, t, t + 1.3, k * 3.6 + 2.6, k * 3.6 + 4, .06, .15, GL) } sign(e, 2.2, 5.2, 10.6, 13.7, .15, '#d9481f', '#2a1712', '國小') }
    /* 接樂學樓的樓梯間 */
    { const a = [...P(37.4, -3), ...P(42, -1.5), ...P(44, -9), ...P(39.4, -10.5)]; for (let k = 1; k < 5; k++) prism(a, k * FH - .2, k * FH, W2); prism(JNF.scale(a, .5), 0, H, DK) }
    /* 屋頂球場的網架 */
    { const r = JNF.edges(JNF.scale(F, .97)); for (const e of r) { const m = Math.max(1, Math.round(e.L / 4.5)); for (let i = 0; i <= m; i++) put(e, Math.max(0, e.L * i / m - .05), e.L * i / m + .05, H, H + 3.4, 0, .1, ST); for (const h of [1.1, 3.35]) put(e, 0, e.L, H + h, H + h + .06, 0, .06, ST) } }
    K.done()
  }

  /* 校門、沿路圍籬（東北角） */
  function gate() {
    const K = kit(...P(150, 0)), { C, prism, put, sign } = K, WH = C('#eceae4'), YL = C('#e3b93c'), e = line(135.5, .5, 190, .5);
    /* 弧形雨庇與警衛室 */
    for (let i = 0; i < 8; i++) { const a = R(135.4 + i * .95, 1.8 - Math.abs(i - 3.5) * .18, 136.4 + i * .95, -7); prism(a, 4.1 + Math.sin((i + .5) / 8 * 3.14) * .5, 4.35 + Math.sin((i + .5) / 8 * 3.14) * .5, WH) } prism(R(135.6, -1, 139, -5), 0, 3.6, WH); prism(R(135.9, -.9, 138.6, -1.1), 1.2, 2.6, C('#4c6a60')); for (const t of [140.6, 142.6]) prism(R(t, .9, t + .25, .6), 0, 4.2, C('#b6b3ab'));
    put(e, 7.4, 13.6, .2, 2, .1, .12, C('#9ccaa0')); for (let t = 7.5; t < 13.6; t += .3) put(e, t, t + .08, .1, 2.2, .18, .08, C('#5fa583')); ['#d9c94a', '#7fb5c9', '#e6e4da'].forEach((c, i) => put(e, 9 + i * 1.1, 10.3 + i * 1.1, .7 + i * .25, 1.4 + i * .25, .24, .1, C(c)));
    prism(R(149.4, .6, 158.6, .1), 0, 2.3, C('#4b443e')); prism(R(150.6, .6, 156.4, .1), 2.3, 2.9, C('#4b443e')); { const o = line(149.4, .6, 158.6, .6); sign(o, .8, 8.4, 1.3, 2.1, .08, '#4b443e', '#c9a86a', '臺北市國語實驗國民小學') }
    /* 淺綠、白色直桿圍籬，底部山形起伏 */
    for (let i = 0; i < 118; i++) { const t = 23.6 + i * .26; put(e, t, t + .12, .15, 2.7 + Math.sin(i * .21) * .12, .12, .1, C(i % 9 < 2 ? '#d7e8e4' : i % 9 < 6 ? '#9fcbb6' : '#86b9a4')); put(e, t, t + .26, .15, .9 + Math.abs(Math.sin(i * .09)) * 1, -.02, .06, C('#6fae8c')) }
    for (let i = 0; i < 9; i++) { const a = 152 + i * 2.2; prism(R(a, 3.2, a + 2, 2.6), 0, .5, YL); prism(R(a + .1, 3.05, a + 1.9, 2.75), .5, 1, YL) }
    K.done()
  }

  /* 和平西路口的三棟 */
  function offices() {
    const K = kit(3300, 470), { C, prism, put, rows, lamp, sign } = K, WT = C('#e6e9ea'), TE = C('#4f9a9a'), T2 = C('#7dbcb8'), BN = C('#a79f97'), DK = C('#4b5357');
    /* 和平辦公大樓：西段藍綠玻璃橫帶、東段白板方窗、南側灰褐牆 */
    const H = [3332.6, 476.5, 3320.7, 497.2, 3342.3, 509.6, 3346, 515, 3354.5, 520.3, 3352.1, 524.5, 3359.1, 528.6, 3363, 521.8, 3377.2, 530.2, 3385.8, 519.8, 3392.2, 511.1, 3386, 500.7]; prism(H, 0, 51.3, BN); prism([3331.8, 474.4, 3320.9, 482.4, 3318, 491, 3322.7, 493.8, 3383.3, 505.6], 0, 8, DK); prism([3342, 505, 3346.8, 498, 3361, 508, 3357, 517], 51.3, 55, WT);
    const nf = face(3332.6, 476.5, 3386, 507.8, 1), wf = face(3332.6, 476.5, 3320.7, 497.2, -1); rows(H, { y0: 8, y1: 50, n: 11, w: 5, win: .42, wh: 1.5, glass: '#4d5458', p: .3, skip: e => e.nz < -.3 || e.nx < -.7 });
    for (const [e, a, b] of [[nf, 0, 34], [wf, 0, wf.L]]) { put(e, a, b, 8, 51.3, .3, .5, WT); for (let k = 0; k < 10; k++) { const y = 8.6 + k * 4.1; put(e, a, b, y, y + 1.5, .55, .5, T2); put(e, a, b, y + 1.5, y + 3.1, .4, .4, TE); for (let t = a; t < b; t += 2.4) put(e, t, t + .07, y, y + 3.1, .62, .1, WT); for (let t = a + 2; t < b; t += 4.8) lamp(e, t, y + 2.2, .45) } for (let i = 0; i < Math.floor((b - a) / 5); i++) put(e, a + 1.4 + i * 5, a + 3.2 + i * 5, 48.6, 50, .4, .2, DK) }
    put(nf, 34, nf.L - 1, 8, 51.3, .3, .5, WT); for (let k = 0; k < 10; k++) for (let i = 0; i < 9; i++) { const t = 35.5 + i * 2.9; if (t + 1.6 > nf.L - 1) break; put(nf, t, t + 1.5, 9.6 + k * 4.1, 11.2 + k * 4.1, .36, .2, DK); lamp(nf, t + .7, 10.5 + k * 4.1, .4) }
    /* 林業技術服務大樓：米色、北端直條窗、西側橫長窗 */
    const A = [3303.2, 451.2, 3281.4, 489.1, 3292.4, 495.3, 3312.7, 460, 3311.7, 456.2], CR = '#dccfc0'; prism(A, 0, 19.2, C(CR)); prism([3303.2, 451.2, 3297.3, 461.5, 3306, 466.5, 3312.7, 460, 3311.7, 456.2], 19.2, 22.7, C(CR)); rows(A, { y0: 3.8, y1: 18.6, n: 4, w: 3.1, win: .72, wh: 1.5, glass: '#59686c', slab: '#cdbfb0', p: .4, skip: e => e.nz < -.5 && e.L < 14 }); { const e = face(3303.2, 451.2, 3311.7, 456.2, 1); for (let k = 0; k < 5; k++) for (let i = 0; i < 3; i++) put(e, 2.2 + i * 1, 3.1 + i * 1, 5 + k * 2.3, 7 + k * 2.3, .1, .15, C('#7f9a98')) } for (const t of [0, 10, 20]) { const e = JNF.edges(A).find(q => q.nx < -.7); put(e, Math.min(e.L - .3, t + .2), Math.min(e.L, t + .35), 19.2, 21, 0, .1, WT) }
    /* 森林研究大樓：上三層白牆小方窗，下面白與粉紅相間、綠色窗 */
    const B = [3216.1, 424.8, 3206.1, 439.8, 3203, 447.1, 3209.4, 451, 3216.5, 455.1, 3215.5, 457.3, 3218.7, 465.1, 3240.3, 478, 3244, 480.1, 3251.3, 460.4, 3230.4, 447.9, 3236.8, 437], PK = C('#d3a29a'), PW = C('#e9e2dc'), GN = C('#4f8577'); prism(B, 0, 50.2, PW); prism([3226.8, 437.1, 3220.7, 447.9, 3228, 452.3, 3234.2, 441.4], 50.2, 55.8, PW);
    for (const e of JNF.edges(B)) { if (e.L < 6) continue; const n = Math.max(2, Math.round((e.L - 2.4) / 3.2)), q = (e.L - 2.4) / n; put(e, 0, e.L, 39.2, 39.7, .2, .3, PK); for (let k = 0; k < 9; k++) { const y = 6.4 + k * 3.6; put(e, 1.2, e.L - 1.2, y - .15, y + .15, .3, .4, PW); for (let i = 0; i < n; i++) { const t = 1.2 + q * i; put(e, t, t + q, y + .15, y + 1.35, .14, .2, (i + k) % 2 ? PK : PW); put(e, t + .2, t + q - .2, y + 1.4, y + 3, .08, .2, i % 2 ? GN : C('#6ea898')); lamp(e, t + q / 2, y + 2.2, .35) } } for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) put(e, 1.2 + q * (i + .32), 1.2 + q * (i + .68), 40.8 + k * 3, 42 + k * 3, .06, .15, GN) }
    sign(face(3236.8, 437, 3230.4, 447.9, 1), .5, 2, 24, 38, .32, '#e9e2dc', '#8b5f58', '森林研究大樓', { v: 1 });
    /* 林業試驗所：白色直板 */
    const Lf = [3400.9, 313.3, 3348.4, 328.2, 3348.4, 333.6, 3353.8, 346.2, 3406, 331.5, 3406.2, 326.2]; prism(Lf, 0, 16, C('#b3b5b0')); prism(JNF.scale(Lf, 1.02), 15.7, 16.5, C('#dedcd5')); for (const e of JNF.edges(Lf)) { if (e.L < 6) continue; for (let k = 0; k < 4; k++) { put(e, .4, e.L - .4, k * 3.9 + 1.2, k * 3.9 + 3.3, .06, .15, C('#58656a')); for (let t = 2; t < e.L; t += 4.5) lamp(e, t, k * 3.9 + 2, .3) } for (let t = .3; t < e.L; t += 1.5) put(e, t, t + .25, 3.6, 15.7, .5, .6, C('#e4e3dd')) }
    /* 林業試驗所前的南洋杉：樹形是示意 */
    for (const [x, z, h] of [[3362, 351, 24], [3369, 349.5, 21], [3375.5, 348, 23], [3410, 340, 19]]) { const r = (q, y) => Array.from({ length: 7 }, (_, i) => [470 - z + Math.sin(i * .8976) * q, y, x - 3300 + Math.cos(i * .8976) * q]); K.K.loft([r(.3, 0), r(.22, h)], C('#5f4c3c')); for (let k = 0; k < 6; k++) { const y = 2.5 + k * (h - 3) / 6, w = 3.3 * (1 - k / 7.5); K.K.loft([r(w, y), r(w * .35, y + h / 5)], C(k % 2 ? '#2f4a33' : '#38543a'), true) } }
    K.done();
    reg('和平辦公大樓', '和平西路二段100號', '已完工', '北面、西面照實景照，其他面推估', 51.3, 12, H, 5.4, 800); reg('森林研究大樓', '林業試驗所 南海路', '已完工', '東北面照實景照，其他面推估', 50.2, 13, B, .7, 800); reg('林業技術服務大樓', '林業試驗所 和平西路', '已完工', '北面照實景照，其他面推估', 19.2, 5, A, .5)
  }

  /* 雍雋品：今天的鋼骨／完工後 */
  const YC = [3247.8, 600.3], YD = [.588, .809], YF = (a, b) => { const q = (u, v) => [YC[0] + YD[0] * u - YD[1] * v, YC[1] + YD[1] * u + YD[0] * v]; return [...q(-a, -b), ...q(a, -b), ...q(a, b), ...q(-a, b)] };
  function yong() {
    const G = grp(), D = grp(); const K = kit(...YC, G), { C, prism, bar, put } = K, OC = C('#b0762c'), O2 = C('#946024'), GY = C('#8d959a'), BL = C('#2f62a8'), YL = C('#d9a520'), q = (u, v, y) => [YC[0] + YD[0] * u - YD[1] * v, y, YC[1] + YD[1] * u + YD[0] * v];
    const us = [-9, -3, 3, 9], vs = [-7.5, 0, 7.5], N = 20, fh = 3.5;
    for (const u of us) for (const v of vs) { bar(q(u, v, 0), q(u, v, 59.5), .42, OC); bar(q(u, v, 59.5), q(u, v, 70), .36, GY) }
    for (let k = 1; k <= N; k++) { const y = k * fh, c = k > 17 ? GY : k % 2 ? OC : O2; for (const u of us) bar(q(u, -7.5, y), q(u, 7.5, y), .22, c); for (const v of vs) bar(q(-9, v, y), q(9, v, y), .22, c); if (k < 12) prism(YF(8.9, 7.4), y - .05, y + .12, C('#8c8f8e')) }
    for (let k = 0; k < 18; k++) { const y = k * fh; prism(YF(2.6, 2.4), y, y + fh - .25, k % 3 ? BL : C('#3c70b6')); bar(q(-3, -7.5, y), q(3, -7.5, y + fh), .12, O2) }
    for (const y of [54, 61]) for (const [u, v] of [[-9, -7.5], [9, -7.5], [-9, 7.5], [9, 7.5], [-9, 0], [9, 0]]) { const c = q(u, v, 0); prism([c[0] - .9, c[2] - .9, c[0] + .9, c[2] - .9, c[0] + .9, c[2] + .9, c[0] - .9, c[2] + .9], y, y + 1, YL) }
    const W = [3231, 593, 3232.6, 599.6, 3246.5, 618.5, 3265.5, 608.5, 3268.2, 606.9, 3261.8, 600, 3249.4, 592, 3239.6, 580.6]; for (const e of JNF.edges(W)) put(e, 0, e.L, 0, 3, 0, .15, C('#e6e7e5')); K.done();
    /* 完工後：深灰牆、白色直框、一側白色陽台板、屋頂白色框架 */
    const E = kit(...YC, D), A = YF(9.5, 8), DG = E.C('#3a3c3f'), WH = E.C('#e6e5e0'), GL = '#1f2326'; E.prism(A, 0, 68, DG); E.rows(A, { y0: 5, y1: 67.5, n: 19, w: 3.1, win: .62, wh: 1.7, glass: GL, slab: '#55575a', p: .5 }); E.prism(YF(5, 4), 68, 74, E.C('#55575a'));
    JNF.edges(A).forEach((e, i) => { for (const t of [0, e.L * .36, e.L * .64, e.L - .9]) E.put(e, t, t + .9, i % 2 ? 9 : 5, 73.5, .6, .8, WH); E.put(e, 0, e.L, 72.6, 73.6, .6, .8, WH); if (i % 2) for (let k = 0; k < 19; k++) E.put(e, 0, e.L * .36, 5 + k * 3.29, 6.1 + k * 3.29, 1.3, 1.4, WH); E.put(e, .5, e.L - .5, .2, 4.4, .1, .2, E.C('#6b5a48')) }); E.done(); D.visible = false;
    show([[G, 2026, 2027.85], [D, 2027.85, 1e5]]); LMK.push({ name: '雍雋品（興建中）', x: YC[0], z: YC[1], top: 72, r: 14, a: '雋品建設 南海路 三元街 鋼骨 20層 預計2027完工', mx: 900 })
  }

  /* 植物園站工地、馬路兩側的施工圍籬 */
  function works() {
    const G = grp(); const K = kit(...P(45, 30), G), { C, prism, put, bar } = K, DT = C('#8f8171'), D2 = C('#7c7064'), CN = C('#a9aaa7'), YL = C('#e0b23a'), WH = C('#e9e8e4'), RD = C('#b8392c'), BL = C('#2b5cae'), TQ = C('#2f9d94'), BR = C('#8a4a3c'), ST = C('#8d9296');
    prism(R(-22, 17.5, 112, 42), 0, .22, DT); prism(R(-10, 22, 30, 38), .22, .4, D2); prism(R(62, 20, 104, 36), .22, .4, C('#9a958d')); prism(R(38, 22, 58, 34), .22, .7, CN); for (let t = 39; t < 58; t += 1.1) { const a = P(t, 22.3), b = P(t, 33.7); bar([a[0], .95, a[1]], [b[0], .95, b[1]], .03, C('#7c5a48')) }
    /* 出入口混凝土牆、鷹架與藍帆布 */
    prism(R(60, 21, 74, 21.5), 0, 2.6, CN); prism(R(60, 21, 66, 21.5), 2.6, 6.4, CN); prism(R(60, 21, 60.5, 33), 0, 6.4, CN); prism(R(60, 32.5, 74, 33), 0, 4.4, CN); prism(R(67, 24, 69.5, 31), 0, 6.6, BL); for (let k = 0; k < 4; k++) for (const o of [23, 27, 31]) { const a = P(67, o), b = P(72, o); bar([a[0], 1 + k * 1.8, a[1]], [b[0], 1 + k * 1.8, b[1]], .04, ST) }
    prism(R(-17, 25, -7, 30), 0, 3.4, BL); prism(R(-16, 24.5, -8, 30.5), 3.4, 3.6, C('#5f6a72'));
    /* 碎石堆 */
    for (let i = 0; i < 70; i++) { const h = k => Math.abs(Math.sin(i * 12.9 + k * 78.2) * 43758.5) % 1, t = 74 + h(1) * 12, o = 21 + h(2) * 7, s = .35 + h(3) * .7, y = Math.max(0, 1.6 - Math.hypot(t - 80, o - 24.5) * .3); prism(R(t, o, t + s, o + s * .8), y, y + s * .7, [CN, C('#8e9294'), C('#b6b7b4')][i % 3]) }
    /* 挖土機 */
    { const c = (a, b) => P(14 + a, 27 + b); prism(R(11.8, 25.6, 16.4, 26.3), .4, 1.2, C('#33373a')); prism(R(11.8, 27.9, 16.4, 28.6), .4, 1.2, C('#33373a')); prism(R(12, 25.7, 16, 28.5), 1.2, 2.5, TQ); prism(R(14.4, 25.8, 16, 27), 2.5, 3.9, C('#3b5257')); prism(R(14.3, 25.7, 16.1, 27.1), 3.9, 4.05, TQ); const J = [[16, 2.4], [19, 5.4], [21.6, 3.6], [21.2, 1]].map(([t, y]) => { const p = P(t, 27.6); return [p[0], y, p[1]] }); bar(J[0], J[1], .26, TQ); bar(J[1], J[2], .22, TQ); bar(J[2], J[3], .2, C('#4a4f52')) }
    /* 北側紅褐色鐵板圍籬、路邊護欄：黃色紐澤西護欄（有塗鴉色塊）、白色護欄與紅燈 */
    { const e = line(-22, 42, 112, 42, -1); put(e, 0, e.L, 0, 2.4, .1, .1, BR); for (let t = 0; t < e.L; t += 2.4) put(e, t, t + .08, 0, 2.5, .2, .1, C('#6f3a30')) }
    for (let i = 0; i < 52; i++) { const t = -24 + i * 2.6, y = i < 26 ? YL : WH, o = 16.6; prism(R(t, o, t + 2.5, o + .6), 0, .45, y); prism(R(t, o + .15, t + 2.5, o + .45), .45, 1, y); if (i < 26) { const e = line(t, o + .14, t + 2.5, o + .14, -1); put(e, .3, 1.9, .5, .92, .05, .05, C(['#4a7fb0', '#c7664a', '#6a9a5a', '#7d5a94', '#d8d2c0'][i % 5])) } if (i % 2) { const p = P(t, o + .3); prism([p[0] - .1, p[1] - .1, p[0] + .1, p[1] - .1, p[0] + .1, p[1] + .1, p[0] - .1, p[1] + .1], 1, 1.35, RD) } }
    /* 南側藍色網籬，下半是藍白斜紋板 */
    const L = [[[-16, 4.2], [-2, 8.5]], [[-2, 8.5], [6, 5]], [[6, 5], [34, 3.4]], [[34, 3.4], [130, 3.4]]], m = net(0x2b5cae, .22), c = document.createElement('canvas'); c.width = c.height = 64; { const x = c.getContext('2d'); x.fillStyle = '#2b55a5'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#eef0f2'; for (let i = -1; i < 2; i++) { x.beginPath(); x.moveTo(i * 64, 64); x.lineTo(i * 64 + 32, 64); x.lineTo(i * 64 + 96, 0); x.lineTo(i * 64 + 64, 0); x.fill() } }
    const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; tx.wrapS = tx.wrapT = T.RepeatWrapping; const ms = new T.MeshStandardMaterial({ map: tx, roughness: .8, side: T.DoubleSide }); dimN(ms, .5);
    for (const [a, b] of L) { const e = face(...P(...a), ...P(...b), 1), ry = Math.atan2(e.nx, e.nz), add = (y0, y1, mt, k) => { const g = new T.PlaneGeometry(e.L, y1 - y0); if (k) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * e.L / k) } const o = new T.Mesh(g, mt); o.position.set(e.x0 + e.ux * e.L / 2, (y0 + y1) / 2, e.z0 + e.uz * e.L / 2); o.rotation.y = ry; G.add(o) }; add(.1, .95, ms, .85); add(.95, 2.5, m); const n = Math.round(e.L / 2.4); for (let i = 0; i <= n; i++) put(e, Math.max(0, e.L * i / n - .04), e.L * i / n + .04, 0, 2.6, .04, .08, BL); for (const y of [.95, 2.52]) put(e, 0, e.L, y, y + .07, .04, .08, BL) }
    K.done(); show([[G, 2019, 2027.9]])
  }

  /* 欽差行臺：紅瓦燕尾脊，外面搭棚架、白色浪板圍籬 */
  function yamen() {
    const G = grp(); const B = [[3213.2, 236.4, 3194.8, 240.3, 3199.7, 263.2, 3218.1, 259.4], [3232.5, 232.6, 3224.1, 234.3, 3228.9, 257.2, 3237.2, 255.6], [3250.3, 225.3, 3212.6, 233.5, 3214.2, 241, 3251.9, 233.1], [3254.9, 247.3, 3217.2, 254.9, 3218, 261, 3256.4, 255], [3212.7, 223.7, 3189.3, 228.3, 3190.9, 238.1, 3214.5, 233], [3252.1, 233.1, 3244.2, 234.7, 3247.3, 248.8, 3255, 247.2]];
    const K = kit(3224, 244), { C, prism, put } = K, TL = C('#6a4638'), T2 = C('#573b32'), WL = C('#cfc4b2'), WD = C('#5f3a2a'), tri = (a, b, c, k, up) => { const q = p => [244 - p[2], p[1], p[0] - 3224]; K.K.tri(q(a), q(b), q(c), k, [-up[2], up[1], up[0]]) };
    for (const f of B) {
      prism(JNF.scale(f, .93), 0, 3.3, WL); const E = JNF.edges(f); for (const e of E) { const n = Math.max(1, Math.round(e.L / 3)); for (let i = 0; i <= n; i++) put(e, Math.max(0, e.L * i / n - .15), Math.min(e.L, e.L * i / n + .15), 0, 3.3, -.35, .3, WD) }
      /* 屋頂：屋脊沿長邊，兩端翹起 */
      const v = [0, 1, 2, 3].map(i => [f[2 * i], f[2 * i + 1]]), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), lo = d(v[0], v[1]) > d(v[1], v[2]) ? 0 : 1, a = v[lo], b = v[lo + 1], c = v[(lo + 2) % 4], e = v[(lo + 3) % 4], md = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], r0 = md(a, e), r1 = md(b, c), w = Math.min(d(a, b), d(b, c)), H = 3.4 + Math.min(2.6, w * .2), mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], n = Math.round(d(a, b) / .8);
      for (let i = 0; i < n; i++) { const s = i / n, t = (i + 1) / n, h = x => H + Math.pow(Math.abs(2 * x - 1), 6) * .7, y = x => 3.2 + Math.pow(Math.abs(2 * x - 1), 6) * .25, k = i % 2 ? TL : T2; for (const [p, q] of [[a, b], [e, c]]) { const A = mix(p, q, s), D = mix(p, q, t), M = mix(r0, r1, s), N = mix(r0, r1, t), up = [A[0] - M[0], 6, A[1] - M[1]]; tri([A[0], y(s), A[1]], [D[0], y(t), D[1]], [N[0], h(t), N[1]], k, up); tri([A[0], y(s), A[1]], [N[0], h(t), N[1]], [M[0], h(s), M[1]], k, up) } }
      for (const [p, q, r] of [[a, e, r0], [b, c, r1]]) { const o = [r[0] - (r0[0] + r1[0]) / 2, 0, r[1] - (r0[1] + r1[1]) / 2]; tri([p[0], 3.2, p[1]], [q[0], 3.2, q[1]], [r[0], H, r[1]], WL, o) } K.bar([r0[0], H + .9, r0[1]], [mix(r0, r1, .12)[0], H + .25, mix(r0, r1, .12)[1]], .16, T2); K.bar([r1[0], H + .9, r1[1]], [mix(r0, r1, .88)[0], H + .25, mix(r0, r1, .88)[1]], .16, T2); K.bar([mix(r0, r1, .12)[0], H + .2, mix(r0, r1, .12)[1]], [mix(r0, r1, .88)[0], H + .2, mix(r0, r1, .88)[1]], .18, T2)
    }
    K.done();
    const J = kit(3224, 244, G), WH = J.C('#e7e8e6'), W2 = J.C('#cfd2d1'), ST = J.C('#8d9296'), m = net(0x7a6455, .72), F = [3186, 222.5, 3254, 219.5, 3260.5, 258, 3196, 269]; for (const e of JNF.edges(F)) { J.put(e, 0, e.L, 0, 2.7, 0, .06, WH); for (let t = 0; t < e.L; t += .5) J.put(e, t, t + .14, .05, 2.7, .05, .06, W2); for (let t = 3; t < e.L; t += 7) J.put(e, t, t + .2, 2.7, 3, .05, .2, J.C('#b8392c')); J.put(e, 0, e.L, 0, .12, .1, .2, J.C('#a8442f')) }
    { const e = JNF.edges(F).reduce((a, q) => q.nz > a.nz ? q : a), s = J.sign(e, e.L * .45, e.L * .45 + 2, .9, 2.3, .12, '#1f6b46', '#eef4ee', '整修公告'); void s; J.sign(e, e.L * .45 - 2.2, e.L * .45 - .9, .8, 2.4, .12, '#f2f0ea', '#b8392c', '注意') }
    for (const f of [[3193, 226, 3213, 222, 3219, 262, 3200, 266], [3240, 223.5, 3252.5, 222, 3257.5, 255, 3246, 257.5]]) { for (const e of JNF.edges(f)) { const g = new T.PlaneGeometry(e.L, 5), o = new T.Mesh(g, m); o.position.set(e.x0 + e.ux * e.L / 2, 4.9, e.z0 + e.uz * e.L / 2); o.rotation.y = Math.atan2(e.nx, e.nz); G.add(o); const n = Math.round(e.L / 3); for (let i = 0; i <= n; i++) J.put(e, Math.max(0, e.L * i / n - .05), e.L * i / n + .05, 0, 7.6, .08, .1, ST); for (const y of [2.4, 5, 7.4]) J.put(e, 0, e.L, y, y + .07, .08, .1, ST) } }
    J.done(); show([[G, 2026.77, 2027.92]]); LMK.push({ name: '欽差行臺（布政使司文物館）', x: 3222, z: 244, top: 8, r: 26, a: '植物園 古蹟 整修', mx: 600 })
  }
  return { build() { lexue(); north(); gate(); offices(); yong(); works(); yamen() } }
})();
