/* ---------- 新碩鼎和（萬華長沙街二段，18F，2019 完工，李文勝建築師事務所）。Sean 2026/12/25：「查一下新碩鼎和的詳細資料弄出外觀和頂樓，夜晚燈光也確認一下」 ----------
   位置、總高 64.8 m：臺北市都發局 114 年 LoD1 模型。平面深度、三段門形框、屋頂格柵、中央機房與太陽能板：國土測繪中心空拍圖。
   外觀：營造廠完工前實景照（2018/11）、591 與信義房屋街景照。頂樓：信義房屋的露台照（花崗石花台、草皮、藤椅、格柵）。
   夜間燈光：建商的夜景模擬圖（門形框內側打燈、內折中線逐層亮燈、裙樓店面），頂樓植栽的暖黃投射燈照住戶視角夜拍；沒找到完工後的外觀夜拍。
   推估：各層層高、頂樓花台與草皮的確切位置、背面（西面）窗位、機房高度 */
const DINGHE = (() => {
  const X = 2521.2, Z = -679.4, L = 10.7, D = 37, DM = 28, y0 = 8.4, y1 = 11.8, fh = 3.2, NF = 15, H = y1 + NF * fh, TOP = 64, H3 = y1 + 11 * fh, TOP3 = H3 + 4.2;
  function build(pts, pc) {
    const C = TPELM.C, kit = az => TPELM.kit(25.0342874 - Z / 111320, 121.4766518 + X / 100890, az), K0 = kit(90), K1 = kit(115.8);
    const fin = C('#cfcdc8'), fin2 = C('#bab8b3'), drk = C('#1e2124'), slab = C('#5a5752'), sl2 = C('#3f3e3d'), gl = C('#1f3350'), gl2 = C('#294262'), rail = C('#6b8296'), stn = C('#4d4843'), st2 = C('#5f5953'), tile = C('#b7ae9f'), gran = C('#9c9a95'), grass = C('#56803f'), leaf = C('#3f6a34'), brk = C('#5b4a42'), sof = C('#2f3033'), sol = C('#1d2a3e'), wrm = C('#e8c48c'), lampC = C('#f1e6cf');
    const FP = [[2482.9, -665.7], [2512.4, -667.3], [2519, -667.7], [2524, -673.6], [2525.8, -682.3], [2528.2, -687.6], [2526.2, -693.7], [2498.6, -706.4], [2489.4, -707.6], [2482.9, -692.5]];   /* 裙樓：官方輪廓 */
    const wp = (K, u, v) => { const q = K.W(u, 0, v); return [q[0], q[2]] }, ring = (P, y) => P.map(([x, z]) => [x - X, y, z - Z]), scl = (P, k) => { const c = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]); return P.map(p => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]) };
    /* 兩翼：K0＝南翼（面東，貼長沙街）、K1＝北翼（面東偏南 26°）；f＝正面退縮、s＝側面退縮、d＝深度 */
    const plan = (f, s, d) => { const a = wp(K0, -d, .1), b = wp(K1, -d, -.1); return [wp(K0, -d, L - s), wp(K0, -f, L - s), wp(K0, -f, .3), wp(K1, -f, -.3), wp(K1, -f, s - L), wp(K1, -d, s - L), b, a] };
    /* 每次加形體後，記下這些頂點夜裡多亮：g＝數字或 (y)=>數字 */
    const G = new Map([[K0, []], [K1, []]]), lit = (K, g) => { const n = K.o.pos.length / 3, a = G.get(K); for (let i = a.length; i < n; i++) a.push(typeof g === 'function' ? g(K.o.pos[i * 3 + 1]) : g || 0) };
    const loft = (r, c, cap, g) => { K0.loft(r, c, cap); lit(K0, g) }, rnd = (a, b, c) => Math.abs(Math.sin(a * 12.9 + b * 78.2 + c * 37.7) * 43758.5) % 1;
    const lamp = (K, u, y, v, r) => { const h = rnd(u, y, v); if (h > r) return; pts.push(...K.W(u, y, v)); const b = .5 + h, k = h * 50 % 1 < .7; pc.push(b, b * (k ? .84 : .92), b * (k ? .58 : .95)) };
    const bush = (K, u, v, y, r, h, c, g) => { const n = 7, o = [[.55, 0], [1, .35], [.85, .7], [.3, 1]].map(([k, t], j) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832 + j * .3, q = r * k * (.85 + .3 * rnd(i, j, u)); return [u + Math.cos(a) * q, y + t * h, v + Math.sin(a) * q] })); K.loft(o, c, true); lit(K, g) };
    SWB[0].f = plan(0, 0, DM).flat(); SWB[0].B = [[SWB[0].f, TOP, 18]];

    /* ---- 裙樓：深灰褐石材柱、二樓窗、招牌帶、柱頭壁燈；屋頂露台玻璃欄杆與小樹；三樓退縮 ---- */
    loft([ring(scl(FP, .95), 0), ring(scl(FP, .95), 6.6)], drk); loft([ring(FP, 6.5), ring(FP, y0)], st2, true); loft([ring(scl(FP, .985), y0), ring(scl(FP, .985), y0 + 1.1)], rail); loft([ring(scl(FP, .985), 3.3), ring(scl(FP, .985), 4.1)], sl2);
    FP.forEach((a, i) => { const b = FP[(i + 1) % FP.length], q = Math.hypot(b[0] - a[0], b[1] - a[1]); if (q < 3) return; const ux = (b[0] - a[0]) / q, uz = (b[1] - a[1]) / q, nx = uz, nz = -ux, sg = (a[0] - 2505) * nx + (a[1] + 686) * nz > 0 ? 1 : -1, gate = i === 6, n = gate ? 5 : Math.max(1, Math.round(q / 5)), bx = (t, off, y, w, h, d, c, g) => { JNF.obox(K0.o, a[0] + ux * t + nx * sg * off, y, a[1] + uz * t + nz * sg * off, ux, uz, w, h, d, c); lit(K0, g) };
      for (let k = 0; k <= n; k++) { bx(q * k / n, -.3, 3.25, 1.1, 6.5, 1.2, stn); bx(q * k / n, .4, 5.7, .35, .8, .3, lampC, 1.3) }
      if (gate) for (const k of [0, 1]) { const t = q * (k + .5) / n, w = q / n - 1.1, top = k ? 2.95 : 3.05;   /* 長沙街面靠東：大門與停車場入口（在這一面的位置是推估）。會開的門在 js/dinghe-gate.js */
        bx(t, -.3, (top + 6.5) / 2, w, 6.5 - top, .5, k ? stn : sl2); bx(t, .02, top + .3, w, .55, .16, k ? drk : fin2, k ? 0 : .5); for (const e of [-1, 1]) bx(t + e * (w / 2 - .06), -.15, top / 2, .14, top, .5, k ? fin2 : wrm, k ? 0 : .3); if (!k) { bx(t, .75, top + .72, w + .5, .16, 1.7, drk); bx(t, .75, top + .62, w - .4, .04, 1.2, lampC, 1.2) }
        if (typeof APP_ENTRY !== 'undefined') { if (k) for (let y = .15; y < top; y += .3) bx(t, -.2, y, w - .2, .27, .08, fin2); else for (const e of [-1, 1]) bx(t + e * w / 4, -.2, top / 2, w / 2 - .16, top - .1, .08, gl2, .5) }   /* 歷史頁沒有會開的門，畫成關著的 */
      }
      for (let k = gate ? 2 : 0; k < n; k++) { const t = q * (k + .5) / n, w = q / n - 1.2; if (q > 6) { bx(t, -.55, 3.7, w, .85, .3, C(['#a8522c', '#8d8a82', '#7a2a2f', '#4a4d50', '#5d7a78'][(i * 3 + k) % 5]), .7); bx(t, -1, 1.5, w * .9, 2.7, .2, wrm, .55) } bx(t, -.9, 5.3, w * .92, 1.7, .2, k % 2 ? gl : gl2, (i + k) % 3 ? 0 : .8); pts.push(a[0] + ux * t + nx * sg, 2.4, a[1] + uz * t + nz * sg); pc.push(1, .82, .55) } });
    loft([ring(plan(-1.2, -.9, D), y0), ring(plan(-1.2, -.9, D), y1)], st2, true);
    /* ---- 塔樓：前段 18 層，最西一段矮約 4 層（空拍圖與夜景圖都看得到階梯狀） ---- */
    loft([ring(plan(2, 1.3, DM), y1), ring(plan(2, 1.3, DM), H)], drk, true); loft([ring(plan(DM - 1, 1.3, D), y1), ring(plan(DM - 1, 1.3, D), H3)], sl2, true);
    for (const [K, s] of [[K0, 1], [K1, -1]]) {
      const V = v => s * v, b = (u, v, y, lu, lv, h, c, g) => { K.box(u, V(v), y, lu, lv, h, c); lit(K, g) };
      for (const v of [2.6, 6]) b(-.02, v, y0 + 1, 2.5, 2.6, 1.9, drk);
      /* 正面：外側 2.8 m 寬淺色花崗石立牆（夜裡由裙樓露台往上打燈），頂部橫樑 */
      b(-1, L - 1.4, y1, 2, 2.8, 16, fin, y => y < y1 + 1 ? .75 : 0); b(-1, L - 1.4, y1 + 16, 2, 2.8, TOP - y1 - 16, fin); b(-.5, (L - 2) / 2, TOP - 1.3, 1, L - 1.6, 1.3, fin, .25); b(-1.2, L / 2 - 1.2, TOP - 1.36, 1.6, L - 3, .08, fin, 1.1);
      for (let f = 0; f < NF; f++) {
        const y = y1 + f * fh, on = rnd(f, s, 3) < .5;
        if (f % 2 === 0) {   /* 玻璃層：深藍玻璃盒、上下黑框，靠中線留一道凹縫 */
          for (let k = 0; k < 5; k++) { b(-.1, 1.7 + k * 1.22 + .61, y + .25, .16, 1.17, 2.55, (k + f) % 3 ? gl : gl2, rnd(f, k, s) < .3 ? 1.1 : 0); lamp(K, .1, y + 1.5, V(2.3 + k * 1.22), .2) }
          b(-.5, (L + .1) / 2 - .6, y + .02, 1.3, 6.5, .22, drk); b(-.5, (L + .1) / 2 - .6, y + 2.8, 1.3, 6.5, .22, drk)
        } else {             /* 陽台層：深灰樓板厚緣＋玻璃欄杆，內側中線有燈 */
          b(-.7, (L - 2.8) / 2, y - .1, 1.7, L - 2.7, .8, slab); b(.08, (L - 2.8) / 2, y + .7, .1, L - 2.8, .85, rail); b(-1.96, L / 2 - 1.2, y + .7, .1, L - 4.4, 2, gl2, on ? .7 : 0)
        }
        b(-1.9, .55, y + .8, .3, 1, 1.9, lampC, .95); pts.push(...K.W(-1.6, y + 1.7, V(.6))); pc.push(1, .93, .78)   /* 內折中線：逐層亮燈 */
      }
      /* 側面：三組淺色門形框；第一、二組與正面等高，最後一組較低 */
      for (const [a, e, h, top] of [[0, 10.1, H, TOP], [17.6, DM, H, TOP], [DM + 1.2, D, H3, TOP3]]) {
        const n = Math.round((h - y1) / fh); if (a) b(-a - .7, L - .8, y0, 1.4, 1.8, top - y0, fin); b(-e + .6, L - .8, y0, 1.2, 1.8, top - y0, fin); b(-(a + e) / 2, L - .5, top - 1.3, e - a, 1, 1.3, fin, .2); b(-(a + e) / 2, L - 1.9, top - 1.36, e - a - 2, 1.6, .08, fin, 1);
        const sp = 3.6; b(-(a + e) / 2, L - 1.4 - sp, top - .9, e - a, .5, .7, fin); for (let u = a + .8; u < e; u += .8) b(-u, L - 1.4 - sp / 2, top - .75, .16, sp, .45, fin2, .15);   /* 頂冠格柵 */
        for (let f = 0; f < n; f++) { const y = y1 + f * fh, m = (a + e) / 2; b(-m, L - .75, y - .2, e - a - 1, 1.5, .3, slab); b(-m + (f % 2 ? 1 : -1), L - .15, y + .1, (e - a) * .66, .3, .85, f % 2 ? fin2 : gran); b(-m + (f % 2 ? -1 : 1) * (e - a) * .3, L - .3, y + .1, (e - a) * .26, .6, 2.9, sl2); for (const q of [.3, .7]) { const l = rnd(f, q, a + s) < .3; b(-a - (e - a) * q, L - 1.28, y + .7, 2.2, .12, 2, gl, l ? 1.1 : 0); lamp(K, -a - (e - a) * q, y + 1.7, V(L - 1), .2) } }
      }
      /* 第一、二組之間內凹：深色牆、小陽台、窗 */
      for (let f = 0; f < NF; f++) { const y = y1 + f * fh; b(-13.8, L - 1.25, y + .1, 6.6, .4, 1, f % 2 ? sl2 : slab); b(-13.8, L - 1.28, y + 1.3, 3.4, .12, 1.4, gl2, rnd(f, 5, s) < .25 ? 1 : 0) } b(-13.8, L - .9, y0, 1, 1.2, H + 1.1 - y0, fin2); b(-13.8, L - 1.3, H, 7.4, .5, 1.1, gran);
      /* 西面：四道淺色直牆夾深色窗帶 */
      for (let k = 0; k < 3; k++) { const w = L + 6; b(-D, .9 + k * 4.4, y0, 1.2, 1.5, TOP3 - y0, k % 2 ? fin2 : fin) } for (let f = 0; f < 11; f++) { b(-D - .1, L / 2, y1 + f * fh + .1, .5, L - 1, .9, slab); for (const v of [3.1, 7.6]) { b(-D + .12, v, y1 + f * fh + 1.1, .2, 2.4, 1.6, gl, rnd(f, v, s) < .25 ? 1 : 0); lamp(K, -D - .5, y1 + f * fh + 1.8, V(v), .2) } }

      /* ---- 頂樓花園：米灰地磚、花崗石花台、草皮、藤椅、圓柱；沿邊留走道 ---- */
      for (const [u, v, lu, lv] of [[-4.4, 5.6, 1.6, 4.4], [-13.8, L - 3.4, 6, 1.6]]) { b(u, v, H, lu, lv, .85, gran); b(u, v, H + .85, lu - .3, lv - .3, .08, grass, .5); for (let i = 0; i < 5; i++) { const q = i / 4 - .5, w = lu > lv; bush(K, u + (w ? q * (lu - 1) : 0), V(v + (w ? 0 : q * (lv - 1))), H + .9, .45 + rnd(i, u, s) * .2, .6 + rnd(i, v, s) * .9, i % 2 ? leaf : grass, i % 2 ? .5 : .22) } }
      for (const [u, v] of [[-2.7, 8.4], [-9, L - 3.2]]) { const n = 10, r = .33, c = y => Array.from({ length: n }, (_, i) => [u + Math.cos(i / n * 6.2832) * r, y, V(v) + Math.sin(i / n * 6.2832) * r]); K.loft([c(H), c(TOP - 1.3)], gran); lit(K, .1) }
      for (const [u, v, a] of [[-7, 8.6, 0], [-21.5, L - 4.6, 1]]) { b(u, v, H + .55, 1.1, 1.1, .08, rail); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { b(u + i * 1.25, v + j * 1.25, H + .05, .75, .75, .4, sof); b(u + i * 1.6, v + j * 1.6, H + .05, i ? .14 : .75, j ? .14 : .75, .8, sof) } }
      b(-22.5, L - 7, H, 7, 1.8, .7, gran); b(-22.5, L - 7, H + .7, 6.7, 1.5, .08, grass, .35);
      b(-.3, (L - 2.8) / 2, H + .1, .1, L - 2.8, 1.15, rail);
      /* 較低的西段屋頂：草皮 */
      b(-(DM + D) / 2 - .4, L / 2 + .3, H3, D - DM - 3, L - 3.4, .45, gran); b(-(DM + D) / 2 - .4, L / 2 + .3, H3 + .45, D - DM - 3.4, L - 3.8, .1, grass, .15)
    }
    loft([ring(plan(2.05, 1.35, DM - .1), H), ring(plan(2.05, 1.35, DM - .1), H + .06)], tile, true);
    /* 中央機房與梯廳：深色磚牆、朝露台的落地玻璃；屋頂三排太陽能板 */
    const core = (f, s, d) => [wp(K0, -d, L - s), wp(K0, -f, L - s), wp(K0, -f, .2), wp(K1, -f, -.2), wp(K1, -f, s - L), wp(K1, -d, s - L)], PH = H + 5.4; loft([ring(core(6.2, 5.2, 25), H), ring(core(6.2, 5.2, 25), PH)], brk, true); loft([ring(core(6.05, 5.05, 12), H + .1), ring(core(6.05, 5.05, 12), H + 2.7)], gl2, false, .75); loft([ring(core(5.9, 4.9, 25.2), PH - .5), ring(core(5.9, 4.9, 25.2), PH)], C('#a8988a'), true); loft([ring(core(12, 7, 21), PH), ring(core(12, 7, 21), 67.4)], sl2, true);
    for (const u of [8.2, 10.2, 23]) { K0.box(-u, -.5, PH + .3, 1.3, 9, .12, sol); lit(K0, 0) }
    for (const K of [K0, K1]) { const g = G.get(K); let i = 0; TPELM.glowMat(K, () => g[i++] || 0, 0xffe2b4).castShadow = true }
  }
  return { build }
})();
