/* ---------- 艋舺清水巖祖師廟（康定路 81 號）與廟口。Sean 2026/12/25：「祖師廟周邊整修，現況及未來完工後樣子」 ----------
   廟：座東朝西，三川殿、中庭、正殿與左右護龍，硬山屋頂、燕尾脊；後殿 1940 年燒毀未重建（維基百科、文化資產局）。位置與屋頂配置照國土測繪中心空拍圖，樓高用臺北市都發局 114 年模型。
   現況：廟口被店家圍住，只留康定路一條窄巷（同一份空拍圖與模型）。
   完工後：2026/10–12 月報導，廟方正收回周邊店面土地、重新規劃廟埕，沒有公布設計圖。2026/12/25 Sean：「這兩天已開拆了，牛肉麵店已拆，原店換到對面的新址了也開始營業」。
   完工後這裡只模擬「店面拆除、廟埕打開」，拆除範圍、鋪面、樹、燈都是推估 */
const ZUSHI = (() => {
  const X = 2638.2, Z = -663.1, AZ = 9.5, GX = [[2643, -676], [2634, -651], [2636, -664], [2582, -682], [2599, -680], [2618, -676], [2600.5, -657.2]];
  const alt = { names: ['現況（拆除中）', '完工後（模擬）'], get: () => mode, set(v) { mode = v ? 1 : 0; now.visible = !mode; fut.visible = !!mode }, note: () => mode ? '模擬：廟口店面拆除、廟埕打開。廟方在重新規劃，還沒公布設計圖；範圍、鋪面、樹都是推估' : '2026 年 12 月下旬開拆，牛肉麵店已拆、搬到對面營業。其他店家陸續搬離；工地範圍為示意' };
  const old = (x, z) => GX.some(p => Math.hypot(x - p[0], z - p[1]) < 3.6);
  /* 廟口店家 [高, 屋頂色, 輪廓 x,z…] */
  const SHOP = [[5.1, '#6d5148', 2578.5, -686.9, 2590.6, -686, 2588.8, -675.7, 2573.5, -678.3, 2574.1, -683.4], [5.45, '#a9b08e', 2590.4, -685.9, 2609.1, -684.5, 2607.2, -673, 2597.7, -673.8, 2588.7, -675.6],
    [3.18, '#8b8a80', 2582.5, -669.8, 2605.3, -665.6, 2603.8, -656.9, 2580.8, -661.2], [3.18, '#8f8d84', 2601.4, -644.7, 2605, -664.1, 2608.6, -663.4, 2605, -644.1], [3.18, '#7f8d86', 2611.5, -643, 2615.1, -662.1, 2619, -661.2, 2615.1, -642.3]];
  /* 牛肉麵店已拆（Sean 2026/12/25 現場）。原店面在貴陽街側（Sean 確認），是哪一格沒有確認 */
  const GONE = [2605.2, -644.1, 2608.8, -663.3, 2615, -662, 2611.4, -643.1];
  const SQ = [2574.6, -684, 2578.5, -687, 2616, -684.6, 2620.6, -661.6, 2616.4, -642.4, 2601.6, -644.9, 2603.8, -657.2, 2582.8, -660.9, 2582.4, -670.2, 2572.8, -671.6];
  const now = new T.Group(), fut = new T.Group(); let mode = 0; fut.visible = false;
  function gable(K, cu, cv, y, a, b, H, c, cd, wall, along) {   /* 硬山：屋脊沿 u（along）或沿 v；a＝脊向半長、b＝坡向半寬 */
    const P = (s, y1, t) => along ? [cu + s, y1, cv + t] : [cu + t, y1, cv + s], N = Math.max(4, Math.round(a * 2 / .9)), lift = s => H * .16 * Math.pow(Math.abs(s) / a, 3), hy = t => { const k = Math.abs(t) / b; return y + H * (1 - k) * (1 - .22 * k) };
    for (let i = 0; i < N; i++) { const s0 = -a + 2 * a * i / N, s1 = -a + 2 * a * (i + 1) / N; for (const g of [-1, 1]) for (const [p, q] of [[1, .5], [.5, 0]]) { const A = P(s0, hy(p * b) + lift(s0) * (1 - p * .5), g * p * b), B = P(s1, hy(p * b) + lift(s1) * (1 - p * .5), g * p * b), D = P(s1, hy(q * b) + lift(s1) * (1 - q * .5), g * q * b), E = P(s0, hy(q * b) + lift(s0) * (1 - q * .5), g * q * b), up = P(0, 0, 0), n = along ? [0, 1, g * .5] : [g * .5, 1, 0], w = i % 2 ? c : cd; K.tri(A, B, D, w, n); K.tri(A, D, E, w, n) } }
    for (const s of [-1, 1]) { const w = s * (a - .5), n = along ? [s, 0, 0] : [0, 0, s]; K.tri(P(w, y - .05, -b * .96), P(w, y - .05, b * .96), P(w, y + H * .98, 0), wall, n) }
    /* 燕尾脊：兩端往上翹、分岔 */
    const M = 14; for (let i = 0; i < M; i++) { const s = -a + 2 * a * (i + .5) / M, L = 2 * a / M + .05; along ? K.box(cu + s, cv, y + H + lift(s) - .1, L, .42, .75, RD) : K.box(cu, cv + s, y + H + lift(s) - .1, .42, L, .75, RD) }
    for (const s of [-1, 1]) { const p = P(s * a, y + H * 1.16 + .1, 0), q = P(s * a, y + H * 1.16 + .75, 0); for (const d of [-.35, .35]) { const r = P(s * (a + 1.7), y + H * 1.16 + 1.7, d), m = along ? [0, 0, Math.sign(d)] : [Math.sign(d), 0, 0]; K.tri(p, q, r, RD, m); K.tri(p, q, r, RD, m.map(v => -v)) } }
  }
  let RD;
  function build() {
    const C = TPELM.C, ll = [25.0342874 - Z / 111320, 121.4766518 + X / 100890], K = TPELM.kit(...ll, AZ), R1 = C('#b5563a'), R2 = C('#9a452f'), BR = C('#8d4a37'), ST = C('#b9b3a6'), WD = C('#5a2f22'), DR = C('#7d1f1a'), GO = C('#c79a4a'), FL = C('#a7a297'), WL = C('#d6cdbd'); RD = C('#a8412c');
    /* u＝北、v＝東；廟門朝 −v */
    K.box(0, -.5, 0, 34, 41, .3, FL);
    for (const [u, v0, v1, w] of [[13, -16, 24, 8.6], [-11.6, -18, 15, 8]]) { K.box(u, (v0 + v1) / 2, .3, w - 1, v1 - v0 - 1, 3.3, BR); gable(K, u, (v0 + v1) / 2, 3.4, (v1 - v0) / 2, w / 2, 2.2, R1, R2, WL, false) }   /* 左右護龍 */
    /* 三川殿：石牆、三門、龍柱 */
    K.box(0, -12, .3, 15.4, 5.6, 4, WD); K.box(0, -14.85, .3, 15.4, .25, 1.4, ST); for (const u of [-5.2, 0, 5.2]) { K.box(u, -14.95, .3, 2.2, .3, 3, DR); for (const d of [-.95, .95]) K.box(u + d, -15.1, 1.6, .5, .1, .5, GO) } for (const u of [-7.4, -2.6, 2.6, 7.4]) K.box(u, -16.6, .3, .55, .55, 4.1, ST); K.box(0, -15.7, 3.7, 15.6, 2.2, .5, GO); K.box(0, -16.6, 4, 15.6, .3, .5, DR);
    gable(K, 0, -13, 4.5, 8.3, 4.9, 2.8, R1, R2, WL, true);
    for (const s of [-1, 1]) { K.box(s * 6.4, -4.6, .3, 2.4, 7.4, 3, WD); K.box(s * 6.3, -4.6, 3.3, 3.2, 7.6, .35, R2) }   /* 中庭兩廊 */
    K.box(0, 7.6, .3, 15.4, 13.6, 4.6, BR); for (const u of [-5.6, -1.9, 1.9, 5.6]) K.box(u, -.2, .3, .6, .6, 4.6, ST); K.box(0, .7, .3, 13, .2, 3.8, DR); K.box(0, .1, 4.3, 15.4, .3, .6, GO); gable(K, 0, 7.4, 4.9, 8.6, 8.8, 4.2, R1, R2, WL, true);   /* 正殿 */
    const g = TPELM.glowMat(K, (u, y, v, c) => v < -14 && v > -17.5 && Math.abs(u) < 8.5 && y < 4.6 ? .75 : v > -9 && v < 1.2 && Math.abs(u) < 8 && y < 4.9 ? .5 : 0, 0xffb060); g.material.side = T.DoubleSide; g.castShadow = g.receiveShadow = true;
    /* 廟口：以世界方位畫 */
    const pr = (Q, f, a, b, c) => { const r = y => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([Z - f[i + 1], y, f[i] - X]); return o }; Q.loft([r(a), r(b)], c, true) }, at = (Q, x, z, y, w, d, h, c) => Q.box(Z - z, x - X, y, d, w, h, c);
    const A = TPELM.kit(...ll, 0), WS = [C('#cfc6b6'), C('#c2bdb2'), C('#b7b3a9')], GD = C('#4b5057'), SG = [C('#b8332b'), C('#d9b23c'), C('#2f6f8f'), C('#e3e0d8')];
    SHOP.forEach(([h, c, ...f], i) => { pr(A, f, 0, h, WS[i % 3]); pr(A, JNF.scale(f, 1.03), h, h + .22, C(c)); for (const e of JNF.edges(f)) for (let t = 2.2, k = i; t < e.L - 1.5; t += 4, k++) { const on = (y, w, hh, d, cc) => JNF.obox(A.o, e.x0 + e.ux * t + e.nx * d / 2, y, e.z0 + e.uz * t + e.nz * d / 2, e.ux, e.uz, w, hh, d, cc); on(1.45, 3.1, 2.5, .12, GD); on(3, 3.7, .75, .35, SG[k % 4]) } });
    for (const z of [-677.2, -672]) at(A, 2573.6, z, 0, .5, .5, 4.2, DR); at(A, 2573.6, -674.6, 4.2, .6, 6, .9, DR); at(A, 2573.6, -674.6, 5.1, 1.4, 6.6, .3, R1);   /* 康定路口的窄巷入口（示意） */
    const F = TPELM.kit(...ll, 0), PV = C('#c4beb2'), P2 = C('#b1aa9d'), P3 = C('#8f887d'), GN = [C('#5d7f46'), C('#6f9152'), C('#547440')], TK = C('#6a5644'), LP = C('#e9dcc0'); pr(F, SQ, 0, .56, PV);
    const inP = (x, z) => { let r = false; for (let i = 0, n = SQ.length / 2, j = n - 1; i < n; j = i++) { const a = SQ[2 * i], b = SQ[2 * i + 1], c = SQ[2 * j], d = SQ[2 * j + 1]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) r = !r } return r };
    const cs = Math.cos(AZ * Math.PI / 180), sn = Math.sin(AZ * Math.PI / 180), w = (u, v) => [X + sn * u + cs * v, Z - cs * u + sn * v];
    for (let v = -66; v < -18; v += 3) for (let u = -25; u < 22; u += 3) { const [x, z] = w(u, v); if ([[1.5, 1.5], [-1.5, 1.5], [1.5, -1.5], [-1.5, -1.5]].every(([a, b]) => inP(x + a, z + b))) { JNF.obox(F.o, x, .57, z, cs, sn, 2.86, .06, 2.86, Math.abs(u) < 2.5 ? P3 : (u + v) / 3 & 1 ? P2 : PV) } }   /* 鋪面，廟門中軸用深色石 */
    const blob = (x, y, z, r, c) => { const n = 9, q = [[-.75, .55], [-.2, 1], [.35, .9], [.8, .5], [1, .05]].map(([h, k]) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, d = r * k * (1 + .13 * Math.sin(i * 2.7 + h * 9 + x)); return [Z - z + Math.sin(a) * d, y + h * r * .8, x - X + Math.cos(a) * d] })); F.loft(q, c, true) };
    for (const [x, z, r] of [[2580.5, -682.6, 2.5], [2589.5, -682, 2.7], [2598.5, -681.4, 2.6], [2607.5, -680.8, 2.4], [2587.5, -663.6, 2.4], [2597, -662, 2.4], [2609, -652.5, 2.6], [2612.5, -657, 2.3]]) { at(F, x, z, .56, 2.4, 2.4, .42, ST); at(F, x, z, .9, .3, .3, 3.2, TK); [[0, 0, 0, 1], [.8, .7, .5, .72], [-.9, .5, -.5, .7]].forEach(([a, b, c, k], i) => blob(x + a * r * .6, 4.6 + b, z + c * r * .6, r * k, GN[i])) }   /* 樹與樹座 */
    for (const [x, z] of [[2576.5, -674.3], [2585.5, -675.4], [2594.5, -678.6], [2603.5, -677.4], [2603, -667.4], [2612.5, -679.6]]) { at(F, x, z, .56, .22, .22, 3, GD); at(F, x, z, 3.5, .5, .5, .6, LP) }
    /* 拆除中的工地：碎磚堆、殘牆、綠色圍籬 */
    pr(A, GONE, 0, .3, C('#9b8a78')); { const RB = [C('#a4553f'), C('#8f8377'), C('#b8ab9a'), C('#6f655c')], rn = k => Math.abs(Math.sin(k * 12.9898) * 43758.5) % 1, g = (a, b) => [GONE[0] + (GONE[6] - GONE[0]) * a + (GONE[2] - GONE[0]) * b, GONE[1] + (GONE[7] - GONE[1]) * a + (GONE[3] - GONE[1]) * b];
      for (let k = 0; k < 110; k++) { const a = .12 + rn(k) * .76, b = .12 + rn(k + 300) * .76, [x, z] = g(a, b), t = rn(k + 600) * 3, e = Math.max(0, 1 - Math.hypot(a - .5, (b - .55) * 1.4) * 2) * 1.3; JNF.obox(A.o, x, .3 + e * rn(k + 50) + .15, z, Math.cos(t), Math.sin(t), .3 + rn(k + 900) * 1.3, .2 + rn(k + 1200) * .5, .3 + rn(k + 1500) * .7, RB[k % 4]) }
      const [bx, bz] = g(.5, .97); JNF.obox(A.o, bx, 1.2, bz, .98, .19, 5.4, 1.9, .25, RB[2]);
      for (const [a0, b0, a1, b1] of [[-.02, 0, 1.02, 0], [0, 1, 1, 1]]) { const [x0, z0] = g(a0, b0), [x1, z1] = g(a1, b1), L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, off = b0 ? .5 : -.5; for (let i = 0; i < 5; i++) { const t = (i + .5) / 5; JNF.obox(A.o, x0 + (x1 - x0) * t, 1.35, z0 + (z1 - z0) * t - off, ux, uz, L / 5 - .08, 2.3, .1, C('#2f7d57')) } } }
    const mk = (Q, G) => { const o = TPELM.glowMat(Q, (u, y, v, c) => c[0] > .7 && y > 3.3 && y < 4.3 && Q === F ? 1.4 : Q === A && y > 2.55 && y < 3.45 && Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]) > .22 ? .5 : 0, 0xffd9a0); o.material.side = T.DoubleSide; o.castShadow = o.receiveShadow = true; G.add(o) }; mk(A, now); mk(F, fut);
    S.add(now, fut);
    LMK.push({ name: '艋舺清水巖祖師廟', x: 2622, z: -668, top: 11, y0: .01, r: 26, a: '祖師廟 清水祖師 康定路81號 一甲子 廟埕 廟口 萬華', va: -1.42, vd: 82, ch: 62, alt })
  }
  return { old, build, alt }
})();
