/* ---------- 萬華興建中、預售四案的外觀（Sean 2026/12/30「完工建案不要是素色的，找一下完工的樣子」），由 js/wanhua-renew.js 呼叫 ----------
   aj 安家秀、hj 貴暘御景豪景樓、as ASTER ONE、ok 橡樹貴麗：照 591 社區頁的建商外觀示意圖，圖上只看得到一兩面，其他面用同一種做法。
   gz：外觀還沒公布的規劃案（京旺、仁化街 64 巷、江寧路三段），畫常見樣子並註明示意 */
const WHS = (() => {
  const rail = (f, k) => JNF.scale(f, k);
  return {
    /* 白色格框、深灰窗與陽台，右側下段一排深褐直格柵，頂部圓拱，磚紅裙樓開三個拱門 */
    aj({ C, prism, on, lamp }, f, h, fl, L1, fh, Y) {
      const WH = C('#e9e8e4'), DK = C('#4b4e54'), GL = C('#313b46'), RB = C('#8f9498'), BR = C('#6b4436'), BK = C('#7a4334'), B2 = C('#94594a'), IN = C('#2b2422'), b = Y(3), t0 = Y(fl - 2); prism(f, 0, h, DK);
      for (const e of JNF.edges(f)) {
        const L = e.L, m = Math.max(3, Math.round(L / 7)), w = L / m; on(e, L / 2, b / 2, L + .8, b, .5, BK); on(e, L / 2, b, L + 1.4, .7, 1, B2); on(e, L / 2, h + 1, L + .6, 1.6, .9, WH);
        for (let j = 0; j < m; j++) { const t = w * (j + .5), r = w * .32; on(e, t, b * .32, r * 2, b * .64, .62, IN); for (let k = 0; k < 6; k++) { const y = (k + .5) / 6; on(e, t, b * .64 + r * y, r * 2 * Math.sqrt(1 - y * y), r / 6 + .02, .62, IN) } lamp(e, t, 3, .8) }
        for (let j = 0; j <= m; j++) on(e, Math.max(.55, Math.min(L - .55, w * j)), (b + h + 1.8) / 2, 1.1, h + 1.8 - b, 1, WH);
        for (let i = 3; i < fl; i++) { const y = Y(i); on(e, L / 2, y + .1, L, .4, .75, WH);
          for (let j = 0; j < m; j++) { const t = w * (j + .5); if (i >= fl - 2) { if (i === fl - 2) { on(e, t, y + fh, w - 1.2, fh * 2 - .4, .1, IN); for (let k = 0; k < 5; k++) { const v = (k + .5) / 5, a = (w - 1.1) / 2, c = a * (1 - Math.sqrt(1 - v * v)); for (const s of [-1, 1]) on(e, t + s * (a - c / 2), h - 2.6 + v * 2.6, c + .06, .54, .7, BR) } } continue }
            on(e, t, y + 2, w * .66, 1.75, .12, GL); if (j === m - 1 && y < h * .66) for (let k = 0; k < 4; k++) on(e, t - w * .3 + k * w * .2, y + fh / 2, .3, fh, .55, BR); else on(e, t, y + .75, w * .8, 1, .6, j % 2 ? RB : DK); lamp(e, t, y + 2, .3) } }
      }
      prism(rail(f, .45), h, h + 6, WH)
    },
    /* 米白石材牆、方形深色窗，每層細橫線，屋頂一排深色立柱，一樓深色開口 */
    hj({ C, prism, on, lamp }, f, h, fl, L1, fh, Y) {
      const IV = C('#ddd3c4'), I2 = C('#c6bba9'), GL = C('#2f3336'), FR = C('#8d8478'), FN = C('#4a4541'); prism(f, 0, h, IV);
      for (const e of JNF.edges(f)) {
        const L = e.L, m = Math.max(3, Math.round(L / 3.8)), w = L / m; on(e, L / 2, L1 * .45, L * .8, L1 * .72, .15, GL); for (let j = 1; j < 4; j++) on(e, L * (.1 + .8 * j / 4), L1 * .45, .5, L1 * .75, .3, IV); on(e, L / 2, L1, L + .4, .5, .5, I2);
        for (let i = 1; i < fl; i++) { const y = Y(i); on(e, L / 2, y + .05, L + .1, i % 4 === 1 ? .32 : .16, .2, I2); for (let j = 0; j < m; j++) { const t = w * (j + .5); on(e, t, y + 1.75, w * .52, 1.75, .1, GL); on(e, t, y + .82, w * .58, .22, .3, FR); lamp(e, t, y + 1.8, .3) } }
        on(e, L / 2, h + .55, L + .3, 1.1, .5, IV); for (let j = 0; j <= m; j++) on(e, Math.max(.25, Math.min(L - .25, w * j)), h + 1.4, .4, 2.4, .7, FN)
      }
      prism(rail(f, .42), h, h + 4.5, I2)
    },
    /* 深色玻璃配淺色連續樓板線，轉角石材直框，中段一道 L 形白框，頂層退縮種樹 */
    as({ C, prism, on, lamp }, f, h, fl, L1, fh, Y) {
      const ST = C('#c3b5a2'), LB = C('#dcd6cb'), DK = C('#4a4541'), GL = C('#37414a'), WD = C('#8c7560'), GR = C('#56743f'), q = rail(f, .93), hb = Y(fl - 1); prism(f, 0, hb, DK); prism(q, hb, h, DK); prism(rail(f, .45), h, h + 5, WD);
      for (const e of JNF.edges(f)) {
        const L = e.L, m = Math.max(2, Math.round(L / 5)), w = L / m; on(e, L / 2, L1 / 2, L, L1 - .8, .2, GL); on(e, L / 2, L1, L + .8, .8, 1, ST);
        for (const t of [.8, L - .8]) on(e, t, hb / 2, 1.6, hb, .8, ST);
        for (let i = 1; i < fl - 1; i++) { const y = Y(i); on(e, L / 2, y + .55, L, 1.05, .95, LB); on(e, L / 2, y + 2.1, L - 3, 1.8, .12, GL); for (let j = 1; j < m; j++) on(e, w * j, y + 2, .5, 2.2, .5, WD); for (let j = 0; j < m; j++) lamp(e, w * (j + .5), y + 2, .4) }
        if (L > 18) { on(e, L * .62, hb * .62, .9, hb * .62, 1.5, LB); on(e, L * .8, hb * .93, L * .36, .9, 1.5, LB) }
        on(e, L / 2, hb + .5, L, 1.1, .6, ST); for (let t = 2; t < L - 1; t += 3.4) on(e, t, hb + 1.4, 2.2, 1.3, .1, GR)
      }
      for (const e of JNF.edges(q)) { on(e, e.L / 2, (hb + h) / 2, e.L - 1.5, h - hb - 1, .12, GL); on(e, e.L / 2, h + .2, e.L + 1.2, .6, 1, ST); for (let t = 2; t < e.L; t += 4) lamp(e, t, hb + 2, .5) }
    },
    /* 淺灰米色牆分三段，窗兩層一組、每段左右錯開；上段直柱高出屋頂，一側是深色種植陽台 */
    ok({ C, prism, on, lamp }, f, h, fl, L1, fh, Y) {
      const WA = C('#b9b1a5'), W2 = C('#cdc6ba'), GL = C('#2d3236'), DK = C('#3d3a38'), LF = C('#5f8a4c'); prism(f, 0, h, WA); prism(rail(f, .5), h, h + 4.5, DK);
      const T3 = [[1, 6], [6, 10], [10, fl]];
      JNF.edges(f).forEach((e, q) => {
        const L = e.L, m = Math.max(4, Math.round(L / 3)), w = L / m, bal = q % 2 === 0; on(e, L / 2, L1 / 2, L - 1, L1 - .8, .15, GL);
        T3.forEach(([a, b], s) => {
          on(e, L / 2, Y(a), L + .5, .6, .6, W2);
          for (let i = a; i < b; i += 2) { const n = Math.min(2, b - i), y = Y(i), H = fh * n; for (let j = 0; j < m; j++) { const t = w * (j + .5) + ((s + (i >> 1)) % 2 ? .35 : -.35); if (s === 2 && bal && j < 2) { for (let k = 0; k < n; k++) { on(e, w * (j + .5), y + k * fh + fh / 2, w, fh, .1, DK); on(e, w * (j + .5), y + k * fh + .55, w + .1, 1, 1.4, DK); if (k) on(e, w * (j + .5), y + k * fh + 1.25, w * .7, .4, 1.2, LF) } continue } on(e, t, y + H / 2, w * .5, H - .9, .12, GL); if (n > 1) on(e, t, y + fh, w * .5, .35, .2, WA); on(e, t + w * .32, y + H / 2, .3, H - .4, .45, W2); lamp(e, t, y + 1.8, .3) } }
        });
        for (let j = 0; j <= m; j++) if (j % 2 === 0) on(e, Math.max(.3, Math.min(L - .3, w * j)), (Y(10) + h + 2.6) / 2, .55, h + 2.6 - Y(10), .9, W2)
      })
    },
    /* 外觀還沒公布：淺灰直柱、深色窗帶、裙樓（示意） */
    gz({ C, prism, on, lamp }, f, h, fl, L1, fh, Y) {
      const WA = C('#6b6a68'), P = C('#cfcac0'), GL = C('#333c45'), BS = C('#b5aea2'), b = Y(2); prism(f, 0, h, WA);
      for (const e of JNF.edges(f)) { const L = e.L, m = Math.max(3, Math.round(L / 5)), w = L / m; on(e, L / 2, b / 2, L + .6, b, .4, BS); on(e, L / 2, b, L + 1.2, .6, .8, P); for (let j = 0; j < m; j++) { on(e, w * (j + .5), L1 / 2, w * .66, L1 - 1.2, .5, GL); lamp(e, w * (j + .5), L1 / 2, .5) }
        for (let j = 0; j <= m; j++) on(e, Math.max(.5, Math.min(L - .5, w * j)), (b + h) / 2, 1, h - b, .7, P);
        for (let i = 2; i < fl; i++) { const y = Y(i); on(e, L / 2, y + .15, L, .5, .5, P); for (let j = 0; j < m; j++) { on(e, w * (j + .5), y + 1.95, w * .6, 1.7, .12, GL); lamp(e, w * (j + .5), y + 2, .28) } }
        on(e, L / 2, h + .6, L + .4, 1.2, .7, P) }
      prism(rail(f, .45), h, h + 6, P)
    }
  }
})();
