/* ---------- 萬華林宅（西園路一段 306 巷 24、26 號，現在是星巴克艋舺門市） ----------
   有依據：林家 1931 年買地；落成 1935 年（另有 1932 年的說法）；2000/7/11 指定市定古蹟；2009 年頂樓雨遮掉落砸到車，開始談修復，產權人 62 位；2013 年 10 月修復完成；2016/4/27 星巴克開幕（nicecasio.pixnet.net、自由時報 2015/9/21）。
   外觀照公開照片：正面淺色面磚兩大開間、每間三扇木格窗，三樓圓拱、二樓平頂；花瓶形與菱形鏤空欄杆；兩側清水紅磚；四樓公媽廳是日式黑瓦歇山頂。
   示意：1935 年以前的矮房、施工中的樣子、戰後頂樓雨遮的形狀與年份、修復鷹架、各層確切高度 */
OLDH.SITE.lin = {
  c: [2201, 84],
  lmk: { name: '萬華林宅（星巴克）', x: 2200, z: 85, top: 16.5, y0: .01, r: 15, a: '市定古蹟 林細保 星巴克 艋舺門市 西園路一段 306 巷 萬華', va: 2.1, vd: 34, ch: 6 },
  draw(D) {
    const { B, Q, era } = D, C = [2201, 85], a = [2211.4, 75.9], b = [2194.1, 80.3], c = [2187.9, 91.1], d = [2188.9, 91.9], e = [2212, 90.1], BODY = [a, b, c, d, e, [2212, 86.4], [2208.9, 86], [2208.7, 81.1], [2211.6, 80.3]], b1 = [2198.4, 79.2], d1 = [2191.2, 91.7], GF = [a, b1, d1, ...BODY.slice(4)];
    const F = D.wall(b, c, C), N = D.wall(b, a, C), S = D.wall(d, e, C), I = D.wall(b1, d1, C), H1 = 4.1, H2 = 7.75, H3 = 11.2;
    /* 1935 年以前：三合院式矮房（示意） */
    era(1870, 1931, () => { for (const [q, n] of [[[[2190, 80], [2210, 78], [2210.6, 84], [2190.6, 86]], 3], [[[2191, 89], [2205, 88], [2205.4, 92.4], [2191.4, 93.4]], 2]]) { const g = D.patch(...q); D.prism(q, 0, 2.9, Q.bo); D.gable(g, 2.9, 4.5, Q.ta, Q.tb, Q.bo, { k: 8 }); const w = D.wall(q[3], q[2], q[0]); for (let i = 0; i < n * 2; i++) D.win(w, w.L * (i + .5) / n / 2, i % 2 ? .1 : 1, .95, i % 2 ? 2.1 : 1.1, { gl: Q.w2, fw: .08 }) } });
    /* 1933：施工中（示意） */
    era(1933, 1935, () => { D.prism(GF, 0, H1, Q.b2, Q.st); for (const t of [.55, 6.2, 11.8]) B.box(F, t, -.4, 0, 1, .8, H1 + 1.6, Q.s2); D.scaffold(F, 8, { net: Q.w2, col: Q.w2, skip: 1 }); D.scaffold(S, 6, { net: Q.w2, col: Q.w2, skip: 1 }) });
    const body = (p, lit) => {
      D.prism(BODY, H1, H3, p.bk, Q.s2); D.prism(GF, 0, H1, p.bk);
      /* 騎樓：三根寬柱、內側深紅木門 */
      for (const [t, w] of [[.6, 1.2], [6.2, 1.15], [F.L - .6, 1.2]]) { B.box(F, t, -.42, 0, w, .95, H1, p.cr); B.box(F, t, -.4, 0, w + .1, 1.05, .75, p.st) } B.box(F, F.L / 2, -.4, H1 - .55, F.L, .9, .55, p.cr);
      for (const [w, t] of [[N, 4.1], [S, 1.9]]) B.box(w, t / 2, -.25, H1 - .7, t, .5, .7, p.cr), B.box(w, t + .25, -.2, 0, .5, .5, H1, p.cr);
      for (let i = 0; i < 7; i++) D.win(I, I.L * (i + .5) / 7, .1, I.L / 7 - .35, 3.1, { gl: lit ? Q.gl : Q.dk, mu: p.wd, fr: p.wd, nx: 2, ny: 4, g: lit, sill: 0 });
      /* 正面：面磚、窗、陽台欄杆 */
      B.box(F, F.L / 2, .02, H1, F.L + .05, .14, H3 - H1, p.cr); for (const t of [.6, 6.2, F.L - .6]) { B.box(F, t, .12, H1, 1.05, .2, H3 - H1, p.cr); B.box(F, t, .24, H3 - 1.1, .5, .12, .75, p.bm) }
      for (const m of [3.4, 9]) { for (const [k, w] of [[-1.55, 1], [0, 1.3], [1.55, 1]]) { D.win(F, m + k, H1 + .5, w, 2.6, { v: .09, mu: p.wd, fr: p.st, fw: .1, nx: k ? 1 : 2, ny: 3, g: lit, sill: 0 }); D.win(F, m + k, H2 + .35, w, 2.65, { v: .09, arch: 1, mu: p.wd, fr: p.st, fw: .1, nx: k ? 1 : 2, ny: 3, g: (k ? 0 : lit), sill: 0 }) } D.rail(F, m - 2.55, m + 2.55, .42, H1 + .1, .95, p.st, { dia: 1, n: 15, d: .3 }); D.rail(F, m - 2.55, m + 2.55, .42, H2 + .1, .95, p.st, { dia: 2, n: 15, d: .3 }); for (const y of [H1, H2]) B.box(F, m, .3, y - .08, 5.2, .75, .2, p.st) }
      /* 兩側：最前面一段淺色面磚，後面紅磚；三樓圓拱窗、二樓平窗 */
      for (const [w, t0] of [[N, 1.5], [S, 1.6]]) { B.box(w, t0 / 2, .03, H1 - .7, t0, .12, H3 - H1 + .7, p.cr); const L = w.L, n = 3, s = (L - t0 - 2.6) / n; for (let i = 0; i < n; i++) { const t = t0 + 1 + s * (i + .5); D.win(w, t, H2 + .75, 1, 2.1, { arch: 1, mu: p.wd, fr: p.st, hood: 0, g: i ? 0 : lit }); D.win(w, t, H1 + .85, .95, 1.9, { mu: p.wd, fr: p.st, hood: 1, g: i === 1 ? lit : 0 }); if (t > 5) D.win(w, t, .9, .95, 2, { mu: p.wd, fr: p.st, hood: 1, g: lit }) } B.box(w, L - 5.4, .1, .2, .12, .14, H3 - .3, p.wd) }
      /* 出簷與女兒牆 */
      for (const w of [N, F, S]) { B.box(w, w.L / 2, .2, H3 - .05, w.L + .7, .85, .38, p.co); D.rail(w, -.1, w.L + .1, .25, H3 + .33, .9, p.co, { n: Math.round(w.L / .42), d: .26 }) }
      /* 四樓公媽廳 */
      const T4 = [[2207.9, 79.7], [2195.2, 80], [2195.5, 87], [2208.1, 86.6]]; D.prism([...T4.slice(0, 3), [2199, 86.9], [2199, 88.8], [2204.7, 88.7], [2204.5, 86.8], T4[3]], H3, 14.3, p.wh, p.co); D.irimoya(D.patch(T4[1], T4[0], T4[3], T4[2]), 14.25, 16.9, p.tk, p.wh, .09); const w4 = D.wall(T4[1], T4[2], C); for (const t of [1.6, 3.5, 5.4]) D.win(w4, t, 12, 1, 1.7, { mu: p.wd, g: 0 })
    };
    const base = { ...Q, bk: Q.bk, cr: Q.cr, st: Q.st, co: Q.s2, wh: Q.wh, wd: Q.wd, tk: Q.tk, bm: Q.bm }, m = (o, k) => Object.fromEntries(Object.entries(o).map(([n, v]) => [n, v.clone().multiplyScalar(k)]));
    era(1935, 1965, () => body(base, .5)); era(1965, 2013, () => body({ ...m(base, .72), wd: Q.w2 }, 0)); era(2013, 0, () => body(base, .8));
    /* 戰後的頂樓雨遮（示意） */
    era(1965, 2010, () => { for (const [w, x] of [[F, F.L], [S, 12]]) { for (let i = 0; i < 8; i++) { const t0 = x * i / 8, t1 = x * (i + 1) / 8; B.quad(w(t0, 13.5, -2.6), w(t1, 13.5, -2.6), w(t1, 12.7, .75), w(t0, 12.7, .75), i & 1 ? Q.ir : Q.i2) } for (const t of [.3, x / 2, x - .3]) D.bar(w(t, 11.3, .4), w(t, 12.75, .4), .05, Q.i2) } B.box(F, 3.4, .75, H2 - .2, 4.6, 1.3, .08, Q.ir); B.box(S, 9, .55, H1 - .3, 6, 1, .08, Q.ir) });
    era(2010.5, 2013, () => { for (const w of [F, N, S]) D.scaffold(w, 12, { skip: 4 }) });
    /* 2016：星巴克。圓盤只寫字，不畫商標 */
    era(2016, 0, () => { const t = 2.7, y = 9.9; D.disc(S, t, y, .16, .85, Q.dk); D.glow(.6, () => D.disc(S, t, y, .19, .76, Q.sg)); D.sign('星巴克', S, t - .6, t + .6, y - .2, y + .2, .21, '#0f6b4a', '#f3efe2', { lit: .6 }); for (const m of [2.2, 4.6, 7.8, 10.2]) { B.box(F, m, .9, 0, .5, .5, .45, Q.w2); D.ball(F, m, .9, .4, .38, Q.gr) } })
  }
};

/* ---------- 金義合行（康定路 279 號，萬華車站對面） ----------
   有依據：陳義塗 1884 年創立玻璃工場；1927 年蓋三開間三層洋樓；1936 年在一側增建；1958/2/15 登記股份有限公司；1984 年結束陶瓷工廠，改做進口經銷與辦公；2021/2/25 文資會全數通過列市定古蹟，放棄原本的 14 層商辦改建。修復何時動工沒查到。
   外觀照公開照片（liangcw 部落格等）：紅磚柱、黃褐面磚、花磚橫帶、中央圓形山頭、小石獅、欄杆女兒牆；二樓對聯「穎川風高墨聚德　鶴浦日暖錦添花」、三樓「極目堪千里　當頭更一盈」。
   示意：1927 年以前的矮房、戰後的直立招牌、綠色遮雨棚與屋頂鐵皮棚的年份、背面與中庭 */
OLDH.SITE.jin = {
  c: [2485, 6],
  lmk: { name: '金義合行', x: 2478, z: 5, top: 14, y0: .01, r: 15, a: '市定古蹟 陳義塗 玻璃 陶瓷 康定路 279 號 萬華車站', va: 1.55, vd: 32, ch: 6 },
  draw(D) {
    const { B, Q, era } = D, C = [2486, 5], a = [2473.5, -3.5], b = [2471.5, 9.8], c = [2470.8, 13.7], M = [a, b, [2479.5, 10.5], [2483.3, 10.7], [2484.2, -2.6]], A = [b, c, [2479.2, 14.3], [2479.5, 10.5]], sh = p => [p[0] + 3, p[1] + .3];
    const F = D.wall(a, b, C), G = D.wall(b, c, C), COL = [.45, 4.35, 9.15, F.L - .4], BAY = [[2.4, 2.75], [6.75, 3.7], [11.1, 2.8]], X = Object.assign((t, y, v) => F(t, y, v), { L: F.L });
    era(1880, 1927, () => { const q = [[2473, -3], [2471.5, 9], [2480, 9.8], [2481.5, -2.2]], g = D.patch(...q); D.prism(q, 0, 3, Q.bo); D.gable(g, 3, 4.9, Q.ta, Q.tb, Q.bo, { k: 6 }); const w = D.wall(q[0], q[1], C); for (let i = 0; i < 5; i++) D.win(w, w.L * (i + .5) / 5, i % 2 ? .1 : .9, 1.2, i % 2 ? 2.2 : 1.3, { gl: Q.w2, fw: .08 }) });
    const Hb = 3.75, H2 = 4.75, H3 = 8.1, HT = 11.2;
    const main = p => {
      D.prism(M, Hb, HT + .1, p.wh, Q.s2); D.prism([sh(a), sh(b), ...M.slice(2)], 0, Hb, p.wh);
      for (const [t, k] of COL.map((t, i) => [t, i])) { B.box(F, t, -.2, 0, .95, .95, HT, p.rd); B.box(F, t, -.2, 0, 1.05, 1.05, .55, p.st); /* 柱頂泥塑：盾形與花葉 */ B.box(F, t, .32, HT - .95, .42, .12, .62, p.st); D.disc(F, t, HT - .95, .37, .24, p.st, Math.PI, 6.2832, 8); for (const s of [-1, 1]) { D.disc(F, t + s * .3, HT - .5, .3, .12, p.st); D.disc(F, t + s * .27, HT - .95, .3, .1, p.st) } }
      /* 一樓內側的深色格窗與門 */
      { const i = D.wall(sh(a), sh(b), C); for (let k = 0; k < 8; k++) D.win(i, i.L * (k + .5) / 8, k === 4 ? .1 : .9, 1.25, k === 4 ? 2.6 : 1.8, { gl: Q.gl, mu: p.gn, fr: p.s2, nx: 2, ny: 3, g: k % 3 ? 0 : .4, sill: 0 }) }
      for (const [m, w] of BAY) {
        const mid = w > 3; B.box(F, m, -.05, Hb, w + .3, .4, .95, p.st); B.box(F, m, .17, Hb + .12, w - .1, .06, .68, p.bn); for (let k = 0; k < w / .34 - 1; k++) for (const y of [.2, .52]) B.box(F, m - w / 2 + .3 + k * .34, .2, Hb + y, .16, .02, .16, p.yl);
        B.box(F, m, .02, H2, w + .1, .12, HT - H2, p.yl);
        /* 二樓 */
        B.box(F, m, .1, H2, w, .16, .16, p.st); for (const k of [-1, 0, 1]) { const s = mid ? 1.18 : .9, ww = mid ? .86 : .62; D.win(F, m + k * s, H2 + .22, ww, mid ? 1.85 : 2.05, { v: .08, fr: p.st, mu: p.s2, nx: 0, ny: 1, fw: .07, g: k === 1 ? .5 : 0 }); if (!mid) B.box(F, m + k * .9, .12, H2 + 2.45, .52, .08, .5, k ? p.st : p.wh); if (!mid && !k) for (let i = 0; i < 9; i++) B.box(F, m - .15 + (i % 3) * .15, .17, H2 + 2.52 + (i / 3 | 0) * .13, .09, .03, .09, p.gn); if (mid) { D.disc(F, m + k * s, H2 + 2.55, .13, .3, p.st, 0, Math.PI, 8); D.disc(F, m + k * s - .22, H2 + 2.5, .14, .13, p.s2); D.disc(F, m + k * s + .22, H2 + 2.5, .14, .13, p.s2) } }
        /* 三樓：左右開間上緣弧形欄板，中央有小露台 */
        for (const k of [-1, 0, 1]) { const s = mid ? 1.18 : .9; D.win(F, m + k * s, H3 + .75, mid ? .86 : .62, 1.75, { v: .08, fr: p.st, mu: p.s2, nx: 0, ny: 1, fw: .07, sill: !mid }) }
        if (mid) { B.box(F, m, .42, H3 - .12, w + .5, .95, .2, p.st); D.rail(F, m - w / 2 - .15, m + w / 2 + .15, .8, H3 + .06, .68, p.st, { n: 13, d: .16 }); for (const s of [-.59, .59]) { B.box(F, m + s, .2, H2 + .1, .3, .22, 2.7, p.st); B.box(F, m + s, .2, H2, .42, .3, .3, p.st); B.box(F, m + s, .2, H2 + 2.75, .4, .3, .2, p.st); B.box(F, m + s, .18, H3 + .7, .28, .2, 2.05, p.st) } }
        else { B.box(F, m, .14, H3 - .1, w, .22, .16, p.st); B.box(F, m, .12, H3 + .06, w, .14, .5, p.st); D.disc(F, m, H3 + .56, .2, .32, p.st, 0, Math.PI, 8); for (const s of [-.75, .75]) D.disc(F, m + s, H3 + .34, .2, .13, p.gn) }
      }
      /* 出簷、女兒牆、瓶飾與球飾、中央山頭 */
      B.box(F, F.L / 2, .1, HT, F.L + .5, .9, .32, p.st); B.box(F, F.L / 2, .1, HT + .32, F.L + .2, .5, .14, p.st); for (const [m, w] of [BAY[0], BAY[2]]) D.rail(F, m - w / 2 - .4, m + w / 2 + .4, .1, HT + .44, .78, p.st, { n: 11, d: .24 });
      COL.forEach((t, i) => { B.box(F, t, .1, HT + .4, .72, .62, .9, p.st); B.box(F, t, .1, HT + 1.28, .9, .78, .14, p.st); if (i % 3) { D.cyl(F, t, .1, HT + 1.42, .2, .14, .12, p.st); D.ball(F, t, .1, HT + 1.5, .27, p.st) } else { D.cyl(F, t, .1, HT + 1.42, .24, .12, .2, p.st); D.cyl(F, t, .1, HT + 1.6, .12, .36, .5, p.st) } });
      { const m = 6.75, y = HT + .44; B.box(F, m, .1, y, 3.9, .4, .5, p.st); B.box(F, m, .1, y, 1.9, .5, 1.25, p.st); for (const v of [.36, -.16]) D.disc(F, m, y + 1.2, v, .95, p.st, 0, Math.PI, 14); for (let i = 0; i < 14; i++) { const q = i / 14 * Math.PI, r = (i + 1) / 14 * Math.PI, o = (t, v) => F(m + Math.cos(t) * .95, y + 1.2 + Math.sin(t) * .95, v); B.quad(o(q, .36), o(r, .36), o(r, -.16), o(q, -.16), p.st) } D.ball(F, m, .1, y + 2.1, .22, p.rb); for (const s of [-1, 1]) { B.box(F, m + s * .92, .12, y, .3, .6, 1.5, p.st); /* 石獅 */ B.box(F, m + s * .92, .12, y + 1.5, .24, .42, .3, p.s2); D.ball(F, m + s * .92, .26, y + 1.72, .15, p.s2); D.disc(F, m + s * 1.42, y + .62, .32, .36, p.st); D.disc(F, m + s * 1.42, y + .62, .34, .2, p.s2); D.disc(F, m + s * 1.42, y + .62, -.12, .36, p.st) } for (const [x, h, r] of [[-.35, .45, .55], [.35, .45, -.55]]) D.bar(F(m + x * 1.6, y + 1.02, .4), F(m, y + 1.62, .4), .05, p.rb); D.bar(F(m, y + .55, .4), F(m, y + 1.6, .4), .05, p.rb); D.bar(F(m - .4, y + .85, .4), F(m + .4, y + .85, .4), .04, p.rb) }
      /* 中段（中庭旁）與後棟：灰瓦四坡頂 */
      D.prism([[2484.2, -2.6], [2483.3, 10.7], [2485.3, 12.5], [2487.3, 6.4], [2489.6, 6.6], [2490.2, -2.2]], 0, 6.4, p.wh, Q.s2); D.gable(D.patch([2484.2, -2.6], [2490.2, -2.2], [2489.8, 3.6], [2483.8, 3.4]), 6.4, 8, Q.tk, Q.t2, p.wh); const R = [[2490.2, -2.2], [2501.4, -1.4], [2500.1, 16.3], [2485.6, 14.7], [2486, 6.4], [2489.6, 6.6]]; D.prism(R, 0, 8.8, p.wh, Q.s2); D.irimoya(D.patch([2490.6, -1.8], [2489.3, 14.6], [2499.7, 15.6], [2500.9, -1]), 8.8, 11.8, Q.t2, p.wh, .02); const w = D.wall([2485.6, 14.7], [2500.1, 16.3], C); for (let i = 0; i < 5; i++) for (const y of [1.2, 4.9]) D.win(w, w.L * (i + .5) / 5, y, 1.1, 1.6, { g: (i + y | 0) % 3 ? 0 : .4 })
    };
    const annex = p => {
      const i = D.wall(sh(b), sh(c), C), t = G.L - .5; D.prism(A, Hb, H3 + .1, p.wh, Q.s2); D.prism([sh(b), sh(c), ...A.slice(2)], 0, Hb, p.wh); B.box(G, t, -.2, 0, 1, .95, H3, p.rd); B.box(G, t, -.2, 0, 1.1, 1.05, .55, p.st);
      const m = 1.75, w = 2.6; B.box(G, m, -.05, Hb, w + .3, .4, .95, p.st); B.box(G, m, .17, Hb + .12, w - .1, .06, .68, p.bn); B.box(G, m, .02, H2, w + .1, .12, H3 - H2, p.yl); D.win(G, m, H2 + .3, 1.15, 2.3, { v: .08, fr: p.st, mu: p.s2, nx: 1, ny: 1 }); for (const s of [-1, 1]) D.win(G, m + s * .98, H2 + .9, .4, 1, { v: .06, arch: 1, gl: p.st, fr: p.wh, nx: -1, ny: 0, mu: p.st }); D.win(i, i.L / 2, .1, 1.8, 2.5, { gl: Q.dk, mu: p.gn, sill: 0 });
      B.box(G, G.L / 2, .1, H3, G.L + .3, .85, .28, p.st); const s = D.wall(c, [2479.2, 14.3], C); B.box(s, s.L / 2, .1, H3, s.L, .5, .28, p.st); D.rail(G, 0, G.L, .1, H3 + .28, .95, p.st, { n: 12, d: .16 }); D.rail(s, 0, s.L, .1, H3 + .28, .95, p.st, { n: 20, d: .16 }); for (let k = 0; k < 3; k++) D.win(s, 2 + k * 2.4, H2 + .5, 1.1, 1.8, { fr: p.st, mu: p.s2, g: k ? 0 : .4 });
      D.prism([[2475.4, 10.2], [2475, 14], [2479.2, 14.3], [2479.5, 10.5]], H3, HT, p.wh, Q.s2)
    };
    const base = { ...Q }, dim = k => Object.fromEntries(Object.entries(Q).map(([n, v]) => [n, v.clone().multiplyScalar(k)]));
    era(1927, 1965, () => main(base)); era(1965, 0, () => main(dim(.86))); era(1936, 1965, () => annex(base)); era(1965, 0, () => annex(dim(.86)));
    /* 字：招牌由右往左；對聯直寫 */
    era(1927, 0, () => { D.sign('金義合行', F, 5.35, 8.15, Hb + .2, Hb + .72, .24, '#8d9a78', '#8c2f22', { rev: 1 }); const v = (s, u, y0, y1, z, w = .24) => D.sign(s, F, u - w / 2, u + w / 2, y0, y1, z, '#a8a297', '#a8331f', { vert: 1 }); const r = F(1, 0, 0), l = F(0, 0, 0), k = 1; v('穎川風高墨聚德', 6.75 + .59 * k, H2 + .5, H2 + 2.6, .33); v('鶴浦日暖錦添花', 6.75 - .59 * k, H2 + .5, H2 + 2.6, .33); v('極目堪千里', 6.75 + .59 * k, H3 + .85, H3 + 2.5, .3, .22); v('當頭更一盈', 6.75 - .59 * k, H3 + .85, H3 + 2.5, .3, .22) });
    era(1958, 1984, () => { const f = (u, y, v) => F(.1 + v, y, u); B.box(f, 1.05, 0, 5.1, .9, .16, 4.7, Q.wh); D.sign('金義合行陶瓷', f, .62, 1.48, 5.15, 9.75, .1, '#f0eadb', '#a32d22', { vert: 1, two: .2, lit: .6 }) });
    era(1965, 0, () => { for (const [m, w] of BAY) B.quad(F(m - w / 2 - .1, 3.72, .25), F(m + w / 2 + .1, 3.72, .25), F(m + w / 2 + .1, 3.1, .75), F(m - w / 2 - .1, 3.1, .75), Q.gn); B.quad(G(.4, 3.72, .25), G(3.05, 3.72, .25), G(3.05, 3.1, .75), G(.4, 3.1, .75), Q.gn); /* 增建露台的鐵皮棚 */ B.quad(G(-.1, 10.9, -4.2), G(G.L + .3, 10.9, -4.2), G(G.L + .3, 10.4, .4), G(-.1, 10.4, .4), Q.ir); for (const t of [.2, G.L - .1]) D.bar(G(t, H3, .1), G(t, 10.45, .1), .04, Q.ir) });
    era(2021.15, 0, () => { B.box(F, 9.15, .3, 1.5, .55, .06, .8, Q.dk); D.sign('市定古蹟', F, 8.92, 9.38, 1.95, 2.2, .35, '#282522', '#d9c48a') })
  }
};
