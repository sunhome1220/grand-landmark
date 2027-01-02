/* ---------- 慈惠醫院（康定路 85 號，貴陽街口，祖師廟旁）與隔壁貴陽街二段 117、119 號 ----------
   有依據：醫師王式玉開設，建物約 1930 年代（文資審議資料）；1944 年被徵召，1945 年初神靖丸沉沒罹難，醫院同年關閉；戰後一樓出租給小吃與商店、二樓長期關閉；2023/10/30 登錄歷史建築，117、119 號一起列為附屬設施；2025 年 6 月報導修復計畫進行中，還沒查到動工。
   今天的樣子照 Sean 2026/12/30（康定路側夜景）、2026/12/31（轉角與貴陽街側）的照片：紅磚柱、直窗、窗上一條洗石子橫飾、紅色鐵皮四坡頂；轉角橫帶上還留著由右往左的「慈惠醫院」立體字；貴陽餃子館；117 號紅磚大拱窗、119 號灰色洗石子立面。路人、車牌、電話沒有畫。
   轉角的低三角山牆照審議會簡報裡的老照片。康定路側的招牌、店面在 js/kangding-row.js。
   示意：1930 年以前的街屋、開業年份（畫 1930）、當年一樓的木門窗、117 和 119 號的年份（畫成同時）、戰後各時期的看板與鐵皮頂的年份 */
OLDH.SITE.ci = {
  c: [2576, -656],
  lmk: { name: '慈惠醫院', x: 2572, z: -656, top: 9, y0: .01, r: 11, a: '歷史建築 王式玉 康定路 85 號 貴陽街二段 117 號 119 號 貴陽餃子館 臭豆腐 萬華', va: 2.4, vd: 26, ch: 5 },
  draw(D) {
    const { B, Q, era } = D, pts = a => { const p = []; for (let i = 0; i < a.length; i += 2) p.push([a[i], a[i + 1]]); return p }, p = pts(OLDH.CI), p2 = pts(OLDH.CI2), q = OLDH.hx({ br: '#94503d', lo: '#7a3a33', pl: '#b9b09c', rl: '#6f685c', al: '#8d8474', rf: '#86443a', r2: '#7a3b31', gu: '#7d8184', dk: '#211f1e', b7: '#8a5040', g9: '#98958c', g8: '#7f7c74', cl: '#c9bfa6', aw: '#2e6e5c', yk: '#cfc3a0' });
    const C = [2574, -658], K = D.wall(p[0], p[1], C), X = D.wall(p[1], p[2], C), G = D.wall(p[2], p[3], C), U = D.wall([2577.7, -648.4], [2586.5, -646.9], [2582, -655]), H = 7.9, UM = 4.35;
    era(1860, 1930, () => { const c = [[2568.7, -664.5], [2566.9, -655.6], [2576.8, -654], [2578.6, -662.6]], g = D.patch(...c); D.prism(c, 0, 3.1, Q.bo); D.gable(g, 3.1, 5.3, Q.ta, Q.tb, Q.bo, { k: 6 }); for (let i = 0; i < 4; i++) D.win(K, .9 + i * 2.6, .1, 1.5, 2.3, { gl: Q.w2, fw: .08, sill: 0 }) });
    /* 每一面：[牆, 左右磚柱寬, 二樓窗的位置, 一樓開口] */
    const W = [[K, .55, [1.2, 2.7, 4.95, 6.7, 8.45], [[.6, 3.75], [4.3, 9.1]]], [X, .9, [1.97, 3.47, 4.97], [[.95, X.L - .95]]], [G, .45, [1.1, 3.05, 4.4, 5.75], [[.55, 1.75], [2.35, 6.4]]]];
    era(1930, 0, () => {
      D.prism(p, 0, H, q.br, Q.s2);
      for (const [f, e, w, o] of W) {
        const L = f.L; for (const t of [e / 2, L - e / 2]) { B.box(f, t, .1, 0, e, .2, 3.35, q.lo); B.box(f, t, .1, 3.35, e, .2, H - 3.35, q.br) }
        B.box(f, L / 2, .05, 7.05, L - 2 * e, .12, .36, q.pl); for (const t of w) D.win(f, t, 5, .86, 2, { fw: 0, gl: q.dk, mu: q.al, fr: q.pl, nx: 1, ny: 1 });
        for (const [a, b] of o) { const m = (a + b) / 2, l = b - a; B.box(f, m, .06, 3.35, l, .14, .7, q.pl); B.box(f, m, .08, 4.12, l, .18, .74, q.pl); B.box(f, m, .12, 4.84, l + .06, .28, .1, q.pl) }
      }
      /* 轉角橫帶的立體字，由右往左 */
      D.sign('慈惠醫院', X, 1.75, 5.15, 4.16, 4.82, .19, '#b9b09c', '#4f493f', { rev: 1, kai: 1 })
    });
    const open = fn => { for (const [f, , , o] of W) for (const [a, b] of o) fn(f, a, b) };
    /* 1930 年代：醫院。窗裡有燈，一樓木門窗是示意 */
    era(1930, 1945, () => { for (const [f, , w] of W) w.forEach((t, i) => { if (i % 2) D.glow(.5, () => B.box(f, t, .09, 5.05, .76, .02, 1.9, Q.gl)) }); open((f, a, b) => { const n = Math.max(1, Math.round((b - a) / 1.6)), w = (b - a) / n; for (let i = 0; i < n; i++) D.win(f, a + w * (i + .5), .1, w - .1, 3.15, { fw: 0, gl: Q.gl, mu: Q.w2, nx: 1, ny: 3, g: (i + n) % 2 ? .5 : 0, sill: 0 }) }) });
    era(1930, 1968, () => { for (const [f] of W) { B.box(f, f.L / 2, .15, H, f.L + .3, .55, .22, q.pl); B.box(f, f.L / 2, 0, H + .22, f.L, .3, .55, q.br) } const m = X.L / 2; for (const v of [.2, -.2]) B.tri(X(m - 2.6, H + .22, v), X(m + 2.6, H + .22, v), X(m, H + 2, v), q.pl); for (const s of [-1, 1]) B.quad(X(m + s * 2.7, H + .2, .3), X(m, H + 2.1, .3), X(m, H + 2.1, -.3), X(m + s * 2.7, H + .2, -.3), Q.st); D.disc(X, m, H + .95, .24, .42, Q.st) });
    /* 1945：關門 */
    era(1945, 1955, () => open((f, a, b) => { B.box(f, (a + b) / 2, .05, .1, b - a, .1, 3.2, Q.w2); for (let t = a + .3; t < b; t += .45) B.box(f, t, .11, .1, .04, .04, 3.2, Q.dk) }));
    /* 戰後：一樓分租 */
    era(1955, 0, () => { D.glow(.45, () => { for (const [f, a, b] of [[X, .95, X.L - .95], [G, 2.35, 6.4]]) B.box(f, (a + b) / 2, .04, .1, b - a, .06, 3.2, q.dk) }); B.box(G, 1.15, .05, .1, 1.2, .08, 3.2, q.dk);
      B.box(X, 1.55, .09, .1, 1.1, .08, 3, q.rl); for (let y = .3; y < 3; y += .22) B.box(X, 1.55, .15, y, 1.05, .03, .04, q.al); B.quad(X(.95, 3.36, .1), X(X.L - .95, 3.36, .1), X(X.L - .95, 3.12, .75), X(.95, 3.12, .75), q.cl) });
    era(1955, 1995, () => { B.box(K, 5, .05, .1, 8.6, .1, 2.9, Q.w2); D.sign('冰果室', K, .7, 3.6, 3.4, 4.2, .3, '#f0eadb', '#b3312a', { lit: .5 }); D.sign('小吃・麵食', K, 4.6, 8.8, 3.4, 4.2, .3, '#b3312a', '#f6efdc', { lit: .5 }) });
    era(1995, 0, () => {
      B.box(K, 5, .02, .1, 8.6, .04, 2.9, Q.wh); D.sign('貴陽餃子館', G, 3.05, 6.35, 3.05, 3.95, .42, '#cfc3a0', '#a83a30', { lit: .3 }); B.box(G, 4.7, .3, 3, 3.4, .2, 1, q.yk); B.box(G, 2.35, .4, 3.1, 1, .5, .8, Q.wh); D.disc(G, 2.25, 3.5, .67, .3, q.g8);
      B.quad(G(2.4, 4.75, .1), G(G.L - .1, 4.75, .1), G(G.L - .1, 4.4, 1.2), G(2.4, 4.4, 1.2), q.g9); B.quad(G(2.6, 4.4, 1.15), G(6.3, 4.4, 1.15), G(6.2, 4.02, 1), G(2.7, 4.02, 1), q.aw);
      /* 排煙管、落水管 */
      for (const [a, b] of [[[.75, .5, .4], [1.55, 2.6, .4]], [[1.55, 2.6, .4], [1.15, 3, .4]], [[.62, .5, .35], [1.1, 3, .35]]]) D.bar(X(...a), X(...b), .11, q.gu)
    });
    /* 紅色鐵皮四坡頂、灰色天溝 */
    era(1968, 0, () => {
      const c = [2573.4, -657.2], g = p.map(v => { const d = Math.hypot(v[0] - c[0], v[1] - c[1]); return [v[0] + (v[0] - c[0]) / d * .75, v[1] + (v[1] - c[1]) / d * .75] }), top = D.P(c[0], 9.5, c[1]), y = 8.05;
      g.forEach((a, i) => { const b = g[(i + 1) % g.length], n = Math.max(2, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / .7)), at = (t, h) => D.P(a[0] + (b[0] - a[0]) * t, h, a[1] + (b[1] - a[1]) * t); for (let k = 0; k < n; k++) B.tri(at(k / n, y + .16), at((k + 1) / n, y + .16), top, k & 1 ? q.rf : q.r2); B.quad(at(0, y - .1), at(1, y - .1), at(1, y + .18), at(0, y + .18), q.gu) }); D.poly(g, y - .1, q.dk);
      for (const [f, t] of [[X, .12], [X, X.L - .75], [G, G.L - .1]]) D.bar(f(t, .1, .3), f(t, y, .3), .06, q.gu)
    });
    /* 隔壁 117 號（紅磚拱窗）、119 號（灰色洗石子） */
    era(1930, 0, () => {
      D.prism(p2, 0, 8.1, q.b7, Q.s2); const arc = (m, w, y0, ys, r, v, c) => { B.quad(U(m - w / 2, y0, v), U(m + w / 2, y0, v), U(m + w / 2, ys, v), U(m - w / 2, ys, v), c); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI, b = (i + 1) / 12 * Math.PI; B.tri(U(m, ys, v), U(m + Math.cos(a) * w / 2, ys + Math.sin(a) * r, v), U(m + Math.cos(b) * w / 2, ys + Math.sin(b) * r, v), c) } };
      { const m = 2.25; arc(m, 3.7, 4.75, 5.9, 1.45, .05, Q.b2); arc(m, 3.2, 4.8, 5.9, 1.15, .08, q.dk); for (const t of [-1.1, 0, 1.1]) B.box(U, m + t, .1, 4.8, .08, .06, t ? 1.8 : 2.2, q.al); B.box(U, m, .1, 5.95, 3.2, .06, .08, q.al); B.box(U, m, .06, 3.75, 3.9, .14, .9, q.pl); B.box(U, m, .12, 4.65, 3.9, .26, .1, q.pl); B.box(U, m, .05, .1, 3.5, .1, 3.5, q.dk); for (let y = .3; y < 3.5; y += .24) B.box(U, m, .11, y, 3.4, .03, .04, q.rl); for (const t of [.2, UM - .1]) B.box(U, t, .1, 0, .4, .22, 7.9, q.b7); B.box(U, m, .1, 7.6, 4.1, .2, .16, q.r2) }
      { const L = U.L, m = (UM + L) / 2, w = L - UM; B.box(U, m, .05, 0, w, .16, 8.1, q.g9); for (const t of [UM + .3, L - .3]) { B.box(U, t, .14, 0, .55, .28, 7.9, q.g9); B.box(U, t, .3, 4.1, .16, .02, 1, q.g8) } for (const [y, d, h] of [[3.75, .3, .14], [4.45, .36, .16], [6.95, .28, .12], [7.35, .5, .2]]) B.box(U, m, d / 2, y, w, d, h, q.g8); for (const t of [-.8, .8]) { B.box(U, m + t, .15, 7.62, 1.1, .06, .34, q.g8) } arc(m, w - 1.3, 4.7, 5.9, .95, .15, q.cl); for (const t of [-.82, .82]) D.win(U, m + t, 4.75, 1.5, 1.2, { v: .14, fw: .05, fr: q.cl, mu: q.cl, gl: Q.gl, nx: 1, ny: 0, sill: 0 }); arc(m, w - 1.4, .1, 2.3, .95, .14, q.dk) }
    });
    era(1968, 0, () => { B.quad(U(-.1, 8.65, -2.5), U(U.L + .2, 8.65, -2.5), U(U.L + .2, 8.1, .9), U(-.1, 8.1, .9), q.g8); B.box(U, U.L / 2, .88, 8, U.L + .3, .1, .16, q.gu); const f = (u, y, v) => U(.05 + v, y, u); B.box(f, .85, 0, 4.5, 1, .22, 3.2, q.cl) })
  }
};

/* ---------- 剝皮寮（康定路、廣州街、昆明街之間；康定路 173 巷是清代留下來的老街） ----------
   有依據：1799 年的地契已有街名；巷子約 3 m 寬，多為一層單開間的店屋；1908 年前後市區改正，廣州街側改成有騎樓的牌樓厝；1941 年劃為老松公學校用地而限建，反而整片留下；1988 年決定徵收；1997 年底居民收到隔年 5 月 1 日拆除的通知，組自救會爭取「歷史風貌特定區」；1999 年 6 月強制遷離、圍籬；2004–2006 年整修東側，2009 年 11 月全區驗收開放；2010/3/29 登錄歷史建築群（監察院調查報告、故事 StoryStudio、獨立媒體）。
   每排房子的位置、屋脊走向、間數照國土測繪中心空拍圖描；原始像素座標換算成主頁座標。
   示意：各間的立面與顏色、改成牌樓厝的先後（1908–1912）、戰後招牌與鐵皮、布條、圍籬、西側鷹架的年份 */
OLDH.SITE.bp = (() => {
  const px = (x, y) => [2505 + x / 11.25, -325 + y / 11.25];
  /* [前左, 前右, 後右, 後左（空拍圖像素）, 間數, 簷高, 樣式：L 巷內一層、U 巷內兩層、A 街面牌樓厝, 東側先修] */
  const R = [
    [210, 245, 275, 262, 312, 168, 243, 150, 1, 5.6, 'U', 0], [283, 302, 390, 322, 412, 250, 302, 222, 2, 3.2, 'L', 0], [392, 325, 478, 342, 500, 285, 410, 262, 2, 3.2, 'L', 0], [502, 360, 770, 425, 800, 315, 545, 262, 5, 3.4, 'L', 0], [668, 290, 785, 318, 795, 268, 690, 243, 2, 3.4, 'B', 0],
    [965, 452, 1062, 520, 1100, 375, 990, 332, 3, 5.6, 'U', 1], [1065, 520, 1185, 558, 1212, 490, 1095, 440, 3, 3.3, 'L', 1], [1100, 432, 1138, 445, 1150, 398, 1110, 385, 1, 3.3, 'B', 1], [1240, 575, 1400, 648, 1432, 575, 1270, 505, 3, 3.5, 'L', 1], [1432, 575, 1270, 505, 1305, 430, 1465, 500, 3, 3.5, 'B', 1], [1232, 372, 1375, 420, 1405, 330, 1280, 300, 3, 4.4, 'B', 1], [1378, 400, 1432, 420, 1458, 335, 1405, 325, 1, 3.6, 'B', 1],
    [1492, 712, 1560, 724, 1600, 590, 1532, 555, 2, 5.8, 'A', 1],
    [465, 385, 300, 350, 270, 462, 445, 505, 3, 5.4, 'U', 0], [955, 540, 870, 515, 850, 560, 940, 580, 2, 3.4, 'L', 1],
    [145, 500, 163, 362, 275, 372, 240, 515, 3, 6.1, 'A', 0], [125, 625, 145, 500, 240, 515, 212, 640, 3, 6.1, 'A', 0],
    [215, 672, 565, 690, 580, 565, 240, 555, 7, 6.1, 'A', 0], [565, 690, 780, 700, 790, 590, 590, 565, 4, 6.1, 'A', 1], [780, 700, 1000, 710, 1040, 600, 800, 575, 4, 6.1, 'A', 1], [1000, 710, 1135, 715, 1170, 605, 1050, 562, 2, 6.1, 'A', 1]
  ];
  const LANE = [[140, 312], [300, 305], [520, 368], [830, 440], [960, 470], [1070, 525], [1240, 580], [1400, 655], [1385, 705], [1170, 600], [1040, 558], [930, 512], [770, 466], [610, 422], [460, 380], [300, 342], [140, 333]].map(p => px(...p));
  const FLAT = [[[768, 425], [818, 437], [860, 275], [797, 262], 3.8], [[615, 432], [720, 460], [700, 550], [600, 535], 5.2], [[1425, 440], [1478, 462], [1525, 345], [1460, 330], 4.8], [[1515, 530], [1575, 555], [1620, 440], [1565, 430], 5.4], [[1195, 512], [1260, 535], [1245, 572], [1190, 556], 3]];
  return {
    c: [2580, -288],
    lmk: { name: '剝皮寮歷史街區', x: 2580, z: -280, top: 9, y0: .01, r: 38, a: '北皮寮 福地寮街 歷史建築群 鄉土教育中心 康定路 173 巷 廣州街 101 號 昆明街 老松國小 萬華', va: 2.9, vd: 85, ch: 5 },
    draw(D) {
      const { B, Q, era, hash } = D, mul = (c, k) => c.clone().multiplyScalar(k);
      /* 剝皮寮特色：每棟（每開間）風格、材質、色調與山牆皆略有不同 */
      const WX = OLDH.hx({
        br1: '#9f4a36', br2: '#b35c44', br3: '#7e4335', br4: '#a96248',
        ws1: '#9d9d97', ws2: '#b2afa6', pl1: '#dcd3c1', pl2: '#cbb997', pl3: '#d8c7a3',
        wd1: '#5d3e2c', wd2: '#465446', wd3: '#6f4b34', wd4: '#3b4a52',
        rf1: '#b85337', rf2: '#8e402f', rf3: '#685952', rf4: '#524b47',
        lt: '#d93829', lt2: '#f2b84b'
      });
      const BR = [WX.br1, WX.br2, WX.br3, WX.br4, Q.bk, Q.b2, Q.bo, Q.rd];
      const PL = [WX.pl1, WX.pl2, WX.pl3, WX.ws1, WX.ws2, Q.cr, Q.wh, Q.co];
      const WD = [WX.wd1, WX.wd2, WX.wd3, WX.wd4, Q.w2, Q.wd, Q.gn];
      const RFS = [[WX.rf1, Q.tp], [WX.rf2, Q.ta], [WX.rf3, WX.rf4], [Q.to, Q.tp]];
      /* 一排房子：mode low＝1908 年以前的平房、old＝整修前、new＝整修後 */
      const row = (r, ri, mode) => {
        const P = [0, 1, 2, 3].map(i => px(r[i * 2], r[i * 2 + 1])), g = D.patch(...P), n = r[8], low = mode === 'low', A = r[10] === 'A' && !low, U = r[10] === 'U', back = r[10] === 'B', ye0 = low ? 3 : r[9], nw = mode === 'new', dep = Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1]), k = nw ? 1 : .8;
        for (let i = 0; i < n; i++) {
          const h = hash(ri + 1, i + 1), h2 = hash(ri + 7, i + 3), h3 = hash(ri + 13, i + 5), s0 = i / n, s1 = (i + 1) / n, u = (s, t) => g(s0 + (s1 - s0) * s, t), cn = [u(0, 0), u(1, 0), u(1, 1), u(0, 1)], C = u(.5, .5);
          /* 即使是廣州街牌樓厝，也保留些微高度錯落，避免一整條變成單調平板 */
          const ye = ye0 + (A ? (h - .5) * .9 : (h - .5) * .65), rise = Math.min(2.2, dep * (.18 + h3 * .06)), W = D.wall(cn[0], cn[1], C), L = W.L, m = L / 2;
          /* 毎開間獨立決定主牆材質（清水紅磚／洗石子／灰泥白牆／土黃粉刷）與飾條 */
          const matPick = h3 < .44 ? BR[(h * 8) | 0] : h3 < .68 ? PL[(h2 * 5) | 0] : h3 < .86 ? (h > .5 ? WX.ws1 : WX.ws2) : WX.pl2;
          const wall = mul(matPick, k * (.92 + h2 * .16)), pl = mul(PL[((h2 * 7) + i) % PL.length | 0], k), trim = mul(h3 < .5 ? Q.cr : WX.ws1, k), wd = WD[((h2 * 6) + i) % WD.length | 0];
          const rfPair = nw ? RFS[((ri * 3 + i) + (h3 * 4 | 0)) % RFS.length] : [mul(Q.ta, .85 + h * .28), Q.tb];
          const arcType = (ri * 5 + i + (h * 4 | 0)) % 4;      /* 0 圓拱、1 平弧拱＋拱心石、2 平梁＋木託座、3 雙窄拱 */
          const gabType = (ri * 3 + i + (h2 * 5 | 0)) % 5;     /* 0 巴洛克圓弧、1 階梯馬背、2 三角山牆、3 平頂匾額、4 雙層弧頂 */
          if (A) { const t = 2.7 / dep; D.prism([u(0, t), u(1, t), cn[2], cn[3]], 0, 3.3, mul(h3 > .5 ? pl : wall, .95)); D.prism(cn, 3.3, ye, wall) } else D.prism(cn, 0, ye, wall);
          D.gable(u, ye, ye + rise, rfPair[0], rfPair[1], wall, { ov: A ? .02 : .06, k: Math.max(2, Math.round(L / 1.25)) });
          { const q = [[0, ye], [.5, ye + rise], [1, ye]].map(([t, y]) => { const p = u(0, t); return D.P(p[0], y + .16, p[1]) }); for (const j of [0, 1]) D.bar(q[j], q[j + 1], .13, trim) }   /* 隔火牆的壓頂 */
          if (back) { if (i % 2 === 0) D.win(W, m, .9, 1.1, 1.3, { fr: trim, mu: wd, fw: .08 }); continue }
          if (A) {
            const I = D.wall(u(0, 2.7 / dep), u(1, 2.7 / dep), C), lit = i % 3 ? .55 : 0;
            /* 騎樓內店面木門窗：依開間變換格數與色系 */
            D.win(I, I.L / 2, .1, L - 1, 2.65, { gl: lit ? Q.gl : Q.w2, mu: wd, fr: wd, nx: 2 + (i % 2), ny: 2 + ((i + ri) % 2), g: lit, sill: 0, fw: .06 });
            for (const t of [.28, L - .28]) {
              B.box(W, t, -.26, 0, .52, .54, 3.3, h2 > .4 ? wall : trim);
              B.box(W, t, -.26, 0, .64, .64, .62, h3 > .5 ? Q.st : WX.ws1);
              B.box(W, t, -.26, 2.85, .6, .6, .16, trim);
            }
            /* 四種騎樓拱形變化 */
            if (arcType === 0) {
              const w = L - 1.05, a = 8; for (let j = 0; j < a; j++) { const x0 = -w / 2 + w * j / a, x1 = x0 + w / a, y = x => 2.48 + .76 * Math.sqrt(Math.max(0, 1 - (x / (w / 2)) ** 2)); B.quad(W(m + x0, y(x0), .02), W(m + x1, y(x1), .02), W(m + x1, 3.35, .02), W(m + x0, 3.35, .02), wall) }
              B.box(W, m, .05, 3.12, .22, .18, .28, trim);   /* 拱心石 */
            } else if (arcType === 1) {
              const w = L - 1.05, a = 8; for (let j = 0; j < a; j++) { const x0 = -w / 2 + w * j / a, x1 = x0 + w / a, y = x => 2.78 + .42 * Math.sqrt(Math.max(0, 1 - (x / (w / 2)) ** 2)); B.quad(W(m + x0, y(x0), .02), W(m + x1, y(x1), .02), W(m + x1, 3.35, .02), W(m + x0, 3.35, .02), trim) }
              B.box(W, m, .08, 3.08, .28, .2, .3, Q.st);
            } else if (arcType === 2) {
              B.box(W, m, -.08, 2.94, L - .9, .32, .42, pl);
              for (const t of [.72, L - .72]) B.box(W, t, -.12, 2.68, .26, .24, .32, wd);
            } else {
              B.box(W, m, -.26, 0, .38, .48, 3.3, wall); B.box(W, m, -.26, 0, .48, .54, .55, Q.st);
              const hw = (L - 1.45) / 2;
              for (const s of [-1, 1]) { const cx = m + s * (hw / 2 + .22); for (let j = 0; j < 6; j++) { const x0 = -hw / 2 + hw * j / 6, x1 = x0 + hw / 6, y = x => 2.55 + .62 * Math.sqrt(Math.max(0, 1 - (x / (hw / 2)) ** 2)); B.quad(W(cx + x0, y(x0), .02), W(cx + x1, y(x1), .02), W(cx + x1, 3.35, .02), W(cx + x0, 3.35, .02), wall) } }
            }
            /* 二樓腰帶、窗戶（混搭圓拱窗與木格直窗＋窗台） */
            B.box(W, m, .08, 3.3, L, .24, .28, trim);
            if (h > .45) B.box(W, m, .1, 3.62, L - .18, .12, .12, h2 > .5 ? pl : Q.b2);
            const nw2 = L > 4.3 ? 3 : 2;
            for (let j = 0; j < nw2; j++) {
              const wx = L * (j + .5) / nw2;
              D.win(W, wx, 4.02, Math.max(.85, L / nw2 - .62), 1.48 + (gabType % 2) * .12, { arch: (h2 > .48 && gabType !== 1) || (gabType === 0 && j === (nw2 >> 1)), fr: trim, mu: wd, nx: 1, ny: (i + j) % 2 + 1, g: (i + j) % 4 === 1 ? .5 : 0, fw: .1, hood: h3 > .55 ? 1 : 0 });
            }
            /* 五種牌樓山頭變化 */
            B.box(W, m, .1, ye - .1, L, .36, .22, trim);
            B.box(W, m, .02, ye + .12, L, .26, .68, wall);
            B.box(W, m, .06, ye + .8, L + .08, .38, .14, trim);
            for (const t of [.22, L - .22]) { B.box(W, t, .04, ye + .12, .38, .36, 1.05, trim); if (gabType === 0 || gabType === 4) D.ball(W, t, .06, ye + 1.18, .13, trim) }
            if (gabType === 0) {
              /* 巴洛克圓弧山頭 */
              B.box(W, m, .02, ye + .94, L * .5, .28, .42, wall);
              D.disc(W, m, ye + 1.36, .16, L * .22, trim, 0, Math.PI, 12);
              D.disc(W, m, ye + 1.36, -.12, L * .22, trim, 0, Math.PI, 12);
              D.disc(W, m, ye + 1.36, .18, L * .1, wall, 0, Math.PI, 10);
              B.box(W, m, .15, ye + .24, L * .48, .08, .44, trim);
            } else if (gabType === 1) {
              /* 階梯狀山牆 */
              B.box(W, m, .02, ye + .94, L * .64, .26, .34, wall);
              B.box(W, m, .04, ye + 1.28, L * .4, .28, .32, wall);
              B.box(W, m, .06, ye + 1.6, L * .22, .3, .2, trim);
            } else if (gabType === 2) {
              /* 三角山牆＋圓窗 */
              for (const v of [.16, -.12]) B.tri(W(m - L * .28, ye + .94, v), W(m + L * .28, ye + .94, v), W(m, ye + 1.68, v), wall);
              D.bar(W(m - L * .3, ye + .94, .18), W(m, ye + 1.72, .18), .08, trim);
              D.bar(W(m + L * .3, ye + .94, .18), W(m, ye + 1.72, .18), .08, trim);
              D.disc(W, m, ye + 1.22, .19, .18, Q.dk, 0, Math.PI * 2, 10);
            } else if (gabType === 3) {
              /* 平頂女兒牆＋匾額框＋齒飾 */
              B.box(W, m, .14, ye + .24, L * .6, .08, .46, trim);
              for (let dx = -L * .35; dx <= L * .35; dx += .45) B.box(W, m + dx, .2, ye - .18, .16, .12, .14, trim);
            } else {
              /* 雙層弧頂牌樓 */
              B.box(W, m, .02, ye + .94, L * .58, .26, .38, pl);
              B.box(W, m, .06, ye + 1.32, L * .62, .34, .1, trim);
              D.disc(W, m, ye + 1.42, .14, L * .18, pl, 0, Math.PI, 10);
              D.disc(W, m, ye + 1.42, -.12, L * .18, pl, 0, Math.PI, 10);
            }
            /* 整修後（2009+）騎樓下懸掛紅／金暖燈籠 */
            if (nw && (ri + i) % 2 === 0) {
              D.bar(W(m, 2.75, -.18), W(m, 2.48, -.18), .02, Q.dk);
              D.ball(W, m, -.18, 2.22, .16, i % 3 ? WX.lt : WX.lt2);
            }
          } else {
            const o = h2 > .5 ? 1 : -1;
            B.box(W, m, .03, 0, L, .1, .55 + h3 * .2, h3 > .4 ? Q.st : WX.ws1);
            D.win(W, m + o * L * .2, .1, 1.35, 2.35, { gl: wd, mu: Q.dk, fr: trim, nx: 1, ny: 0, sill: 0, fw: .09 });
            D.win(W, m - o * L * .24, .95, Math.min(1.5, L * .32), 1.25, { fr: trim, mu: wd, nx: 2, ny: 1, g: i % 3 === 1 ? .6 : 0, fw: .08, arch: h3 > .72 });
            if (U && !low) { B.box(W, m, .06, 2.85, L, .16, .16, trim); for (const t of [.28, .72]) D.win(W, L * t, 3.55, 1, 1.35, { fr: trim, mu: wd, nx: 1, ny: 1, g: h > .6 ? .4 : 0, fw: .08 }) }
          }
        }
      };
      R.forEach((r, i) => {
        const done = r[11] ? 2006 : 2009, A = r[10] === 'A';
        if (A) { era(1800 + (i * 7) % 40, 1908 + i % 5, () => row(r, i, 'low')); era(1908 + i % 5, done, () => row(r, i, 'old')) } else era(1799 + (i * 11) % 50, done, () => row(r, i, 'old')); era(done, 0, () => row(r, i, 'new'));
        /* 整修鷹架：東側 2004–2006、西側 2006–2009 */
        if (r[10] !== 'B') era(r[11] ? 2004 : 2006, done, () => D.scaffold(D.wall(px(r[0], r[1]), px(r[2], r[3]), px((r[0] + r[4]) / 2, (r[1] + r[5]) / 2)), r[9], { skip: 4 }))
      });
      /* 轉角、平頂的後來加建與玻璃頂 */
      { const p = [px(125, 628), px(150, 668), px(215, 672), px(212, 640)], w = D.wall(p[0], p[1], px(190, 650)); era(1908, 0, () => { D.prism(p, 0, 6.9, Q.bk, Q.tp); D.win(w, w.L / 2, 4, 1.4, 1.6, { fr: Q.cr, nx: 1 }); D.win(w, w.L / 2, .1, 1.6, 2.6, { fr: Q.cr, gl: Q.w2, sill: 0 }); B.box(w, w.L / 2, .1, 6.8, w.L, .4, .3, Q.cr) }) }
      FLAT.forEach((f, i) => era(i === 1 || i === 4 ? 2007 : 1955, 0, () => { const p = f.slice(0, 4).map(v => px(...v)); D.prism(p, 0, f[4], i === 1 || i === 4 ? Q.g2 : Q.wh, i === 1 || i === 4 ? Q.ir : Q.i2); const w = D.wall(p[0], p[1], px((f[0][0] + f[2][0]) / 2, (f[0][1] + f[2][1]) / 2)); D.win(w, w.L / 2, .9, w.L * .5, 1.5, { fr: Q.st, nx: 2 }) }));
      /* 巷弄鋪面：清代土石路 → 整修後紅磚 */
      era(1799, 2009, () => D.poly(LANE, .12, Q.pv)); era(2009, 0, () => { D.poly(LANE, .12, Q.bo) });
      /* 街面共用的線：廣州街、康定路 */
      const GZ = D.wall(px(215, 672), px(1135, 715), px(600, 600)), KD = D.wall(px(125, 625), px(163, 362), px(220, 500)), LN = D.wall(px(502, 360), px(770, 425), px(680, 300));
      /* 戰後：招牌、鐵皮雨棚、屋頂加蓋 */
      era(1955, 1999.4, () => { const T1 = ['中藥行', '太陽製本所', '秀英茶室', '長壽號', '洗衣店', '五金行', '日祥旅社', '米店', '理髮', '印刷所', '照相館', '佛具店'], CO = [['#f0eadb', '#a32d22'], ['#28527a', '#f3ecd8'], ['#2f6b4d', '#f3ecd8'], ['#a32d22', '#f6e7b8']]; T1.forEach((s, i) => { const t = 3 + i * 6.6, c = CO[i % 4]; if (i % 2) D.sign(s, GZ, t, t + Math.min(4, s.length * .95), 3.35, 4.05, .34, c[0], c[1], { lit: .4 }); else { const f = (u, y, v) => GZ(t + v, y, u), H = Math.min(3.2, s.length * .8); B.box(f, .75, 0, 3.6, .75, .12, H + .1, Q.wh); D.sign(s, f, .42, 1.08, 3.65, 3.65 + H, .08, c[0], c[1], { vert: 1, two: .16, lit: .4 }) } if (i % 3 !== 1) B.quad(GZ(t - 1, 3.3, .1), GZ(t + 3.6, 3.3, .1), GZ(t + 3.6, 2.8, 1.5), GZ(t - 1, 2.8, 1.5), i % 2 ? Q.ir : Q.ng) }); for (const t of [3, 9, 15]) B.quad(KD(t, 3.3, .1), KD(t + 4.5, 3.3, .1), KD(t + 4.5, 2.8, 1.4), KD(t, 2.8, 1.4), Q.ir); D.sign('土炭市', KD, 9, 12, 3.4, 4.1, .34, '#f0eadb', '#3a2a20'); for (const [x, y] of [[330, 610], [640, 620], [860, 640], [210, 440]]) { const p = [px(x, y), px(x + 45, y + 3), px(x + 48, y - 36), px(x + 3, y - 39)]; D.prism(p, 6.4, 9.2, Q.i2, Q.ir) } });
      /* 1997 年底–1999：自救會的布條。訴求照文獻，字句樣式示意 */
      era(1997.9, 1999.4, () => { [['爭取歷史風貌特定區', 6, 15], ['反對強制拆除', 24, 31], ['保存老街', 41, 46], ['爭取歷史風貌特定區', 55, 64]].forEach(([s, a, b], i) => D.sign(s, GZ, a, b, 4.5, 5.6, 1, i % 2 ? '#f2ede0' : '#b3231d', i % 2 ? '#b3231d' : '#ffffff')); D.sign('反對強制拆除', KD, 6, 14, 4.5, 5.6, 1, '#b3231d', '#ffffff') });
      /* 1999/6 起：人遷走、圍籬圍起來 */
      const fence = (f, a, b, v = 1.7) => { const n = Math.round((b - a) / 1.2); for (let i = 0; i < n; i++) { const t = a + (b - a) * i / n; B.quad(f(t, 0, v), f(t + (b - a) / n, 0, v), f(t + (b - a) / n, 2.5, v), f(t, 2.5, v), i & 1 ? Q.ng : mul(Q.ng, .85)) } B.box(f, (a + b) / 2, v, 2.45, b - a, .12, .1, Q.ir) };
      era(1999.45, 2006, () => fence(GZ, 32, GZ.L)); era(1999.45, 2009, () => { fence(GZ, -5, 32); fence(KD, -4, KD.L) }); era(1999.45, 2009, () => D.sign('施工圍籬 請勿進入', GZ, 12, 20, 1, 1.8, 1.75, '#f2ede0', '#8c2f22'));
      /* 2009 起：街區開放 */
      era(2009.85, 0, () => { D.sign('剝皮寮歷史街區', GZ, 57, 64, 3.36, 4.1, .4, '#3a2a20', '#e6cf9a', { lit: .6 }); D.sign('鄉土教育中心', KD, 8, 13.5, 3.36, 4, .4, '#3a2a20', '#e6cf9a', { lit: .6 }); for (let i = 0; i < 7; i++) { const t = 5 + i * 11, f = (u, y, v) => GZ(t + v, y, u); D.bar(GZ(t, 6.1, .1), GZ(t, 6.1, 1.2), .03, Q.dk); D.sign(['藝文', '老街', '剝皮寮'][i % 3], f, .3, 1.05, 4.2, 6, .02, ['#b3231d', '#1f5f6b', '#c98a2b'][i % 3], '#fff7e6', { vert: 1, two: .04 }) } for (let i = 0; i < 12; i++) { const t = 1.5 + i * 1.95; B.box(LN, t, .55, 0, .42, .42, .42, Q.bo); D.ball(LN, t, .55, .38, .32, Q.gr) } })
    }
  }
})();

/* ---------- 老松國小（桂林路 64 號，臺北市定古蹟） ----------
   依據：1896 年創校、1920 年代興建 RC 三翼 U 型校舍；輪廓取自 data/citywh.js 真實 22 點 U 型多邊形。
   Sean 2027/1/2 特別提醒：中央是大片草地操場、裡面沒有樹；本身是古蹟，加強由南往北（剝皮寮 → 老松國小）視角的立面與屋頂細節。 */
OLDH.SITE.ls = {
  c: [2620, -370],
  lmk: { name: '老松國小', x: 2620, z: -368, top: 14, y0: .01, r: 78, a: '臺北市老松國民小學 老松公學校 市定古蹟 桂林路 64 號 剝皮寮 萬華 操場', va: 2.8, vd: 135, ch: 5 },
  draw(D) {
    const { B, Q, era } = D, q = OLDH.hx({
      tan: '#cbb38a', tan2: '#b89e76', cream: '#dfd3b9', dado: '#8f4c3a', trim: '#d5cbb6',
      roof: '#4d4843', roof2: '#5f5750', ridge: '#38332f', win: '#2d353a', frame: '#614632',
      grass: '#5d8a47', grass2: '#6b9852', track: '#a85d4b', line: '#e8e5dc', pav: '#b9b4a8',
      brick: '#944a38', pillar: '#bfb4a0', gate: '#2c3135'
    });
    /* 真實 U 型三翼座標（由 data/citywh.js 22 點輪廓整理） */
    const W_WING = [[2533.3, -323.1], [2547.3, -320.2], [2563.9, -403.6], [2550.4, -408.3]];
    const N_WING = [[2548.2, -408.7], [2711.3, -375.7], [2714.1, -389.5], [2551.5, -422.5]];
    const E_WING = [[2679.2, -316.7], [2693.1, -313.9], [2705.7, -376.8], [2691.6, -378.5]];
    const FIELD = [[2550, -324], [2676, -320], [2689, -378], [2566, -402]];
    const FIELD_C = [2620, -356];

    /* 畫一翼兩層樓 1920 年代古蹟校舍：拱形迴廊、腰帶、實心瓦頂 */
    const drawWing = (pts, innerEdgeIdx, outerEdgeIdx, { hasClock = false, southEnd = false } = {}) => {
      const H = 9.0, RISE = 3.2;
      /* 樓體主量體＋紅磚基座裙牆 */
      D.prism(pts, 0, 1.4, q.dado, q.tan);
      D.prism(pts, 1.4, H, q.tan, q.roof);
      /* 屋頂：沿長軸方向兩坡深瓦斜頂（兩端封三角山牆，防空心） */
      const g = D.patch(pts[0], pts[1], pts[2], pts[3]);
      if (Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) > Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1])) {
        D.gable(g, H, H + RISE, q.roof, q.roof2, q.tan2, { ov: .25, os: .02, k: 18 });
      } else {
        const gR = D.patch(pts[1], pts[2], pts[3], pts[0]);
        D.gable(gR, H, H + RISE, q.roof, q.roof2, q.tan2, { ov: .25, os: .02, k: 12 });
      }
      /* 內側（面對操場）半圓拱形迴廊＋二樓拱窗；外側（面向街道）立面窗列 */
      const buildArcade = (edgePts, isInner) => {
        const w = D.wall(edgePts[0], edgePts[1], FIELD_C);
        const L = w.L, m = L / 2;
        const flip = isInner ? 1 : -1;
        /* 水平腰帶與簷口線 */
        B.box(w, m, flip * .08, 4.35, L + .2, .26, .28, q.trim);
        B.box(w, m, flip * .1, 8.72, L + .3, .36, .32, q.trim);
        B.box(w, m, flip * .06, 0, L + .1, .2, 1.25, q.dado);
        /* 一二樓拱廊柱列與深色教室窗 */
        const bayW = 5.4, n = Math.max(4, Math.floor((L - 3) / bayW)), step = (L - 2) / n;
        for (let i = 0; i <= n; i++) {
          const t = 1 + i * step;
          B.box(w, t, flip * .12, 0, .58, .3, H - .25, q.cream);
          B.box(w, t, flip * .14, 0, .68, .34, 1.0, q.dado);
          B.box(w, t, flip * .16, 4.2, .68, .36, .24, q.trim);
        }
        for (let i = 0; i < n; i++) {
          const cx = 1 + (i + .5) * step, wOpen = Math.min(3.5, step - 1.1);
          /* 一樓半圓拱形陰影開口 */
          B.box(w, cx, flip * .05, .2, wOpen, .12, 2.7, q.win);
          D.disc(w, cx, 2.9, flip * .09, wOpen * .5, q.win, 0, Math.PI, 8);
          /* 拱券外框 */
          D.disc(w, cx, 2.9, flip * .07, wOpen * .5 + .18, q.cream, 0, Math.PI, 8);
          /* 二樓雙併高窗（略帶暖光） */
          D.win(w, cx, 5.05, wOpen * .85, 2.6, { v: flip * .04, arch: 1, fr: q.cream, mu: q.frame, gl: q.win, nx: 2, ny: 2, g: (i % 5 === 1 ? .35 : 0), fw: .12, hood: 1 });
        }
      };
      const E = [
        [pts[0], pts[1]], [pts[1], pts[2]], [pts[2], pts[3]], [pts[3], pts[0]]
      ];
      buildArcade(E[innerEdgeIdx], true);
      buildArcade(E[outerEdgeIdx], false);

      /* 南面端牆（剝皮寮往北看第一眼會看到的山牆與窗） */
      if (southEnd) {
        const sw = D.wall(pts[0], pts[1], [pts[0][0], pts[0][1] - 10]);
        const sm = sw.L / 2;
        B.box(sw, sm, .08, 4.35, sw.L + .2, .26, .28, q.trim);
        B.box(sw, sm, .1, 8.72, sw.L + .3, .36, .32, q.trim);
        B.box(sw, sm, .06, 0, sw.L + .1, .2, 1.3, q.dado);
        for (const t of [sm - 2.6, sm + 2.6]) {
          D.win(sw, t, 1.5, 1.7, 2.3, { arch: 1, fr: q.cream, mu: q.frame, nx: 1, ny: 2, fw: .12 });
          D.win(sw, t, 5.1, 1.7, 2.5, { arch: 1, fr: q.cream, mu: q.frame, nx: 1, ny: 2, fw: .12, hood: 1 });
        }
        /* 端牆圓形氣窗 */
        D.disc(sw, sm, H + 1.35, .12, .72, q.cream, 0, Math.PI * 2, 12);
        D.disc(sw, sm, H + 1.35, .16, .48, q.win, 0, Math.PI * 2, 12);
      }

      /* 北翼中央凸出玄關與古典山牆（含時鐘，往南多推出避免與斜瓦屋頂穿插） */
      if (hasClock) {
        const nw = D.wall(pts[0], pts[1], FIELD_C);
        const nm = nw.L / 2;
        B.box(nw, nm, 2.2, 0, 14, 4.6, H + 1.2, q.cream);
        B.box(nw, nm, 2.2, 0, 14.3, 4.8, 1.35, q.dado);
        B.box(nw, nm, 2.3, 4.35, 14.4, 4.9, .3, q.trim);
        B.box(nw, nm, 2.3, H + 1.1, 14.8, 5.2, .35, q.trim);
        /* 頂部三角山牆＋時鐘 */
        for (const v of [4.55, 0.2]) B.tri(nw(nm - 7.1, H + 1.4, v), nw(nm + 7.1, H + 1.4, v), nw(nm, H + 4.4, v), q.cream);
        B.quad(nw(nm - 7.1, H + 1.4, 4.55), nw(nm, H + 4.4, 4.55), nw(nm, H + 4.4, 0.2), nw(nm - 7.1, H + 1.4, 0.2), q.roof);
        B.quad(nw(nm + 7.1, H + 1.4, 4.55), nw(nm, H + 4.4, 4.55), nw(nm, H + 4.4, 0.2), nw(nm + 7.1, H + 1.4, 0.2), q.roof2);
        D.disc(nw, nm, H + 2.35, 4.62, .95, q.trim, 0, Math.PI * 2, 16);
        D.disc(nw, nm, H + 2.35, 4.66, .76, q.line, 0, Math.PI * 2, 16);
        /* 中央拱門與門廳 */
        for (const dx of [-3.6, 0, 3.6]) {
          D.win(nw, nm + dx, 5.1, 1.9, 2.7, { v: 4.35, arch: 1, fr: q.trim, mu: q.frame, nx: 1, ny: 2, fw: .12, hood: 1 });
        }
        B.box(nw, nm, 4.3, .15, 4.2, .3, 3.3, q.win);
        D.disc(nw, nm, 3.45, 4.48, 2.1, q.win, 0, Math.PI, 10);
      }
    };

    /* 1896–1920 早期校舍示意 */
    era(1896, 1920, () => {
      D.poly(FIELD, .04, q.grass);
      for (const pts of [N_WING, W_WING]) {
        D.prism(pts, 0, 4.2, q.brick, q.roof);
        const g = D.patch(pts[0], pts[1], pts[2], pts[3]);
        if (Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) > Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1]))
          D.gable(g, 4.2, 6.2, q.roof, q.roof2, q.brick, { ov: .2, k: 12 });
        else { const gR = D.patch(pts[1], pts[2], pts[3], pts[0]); D.gable(gR, 4.2, 6.2, q.roof, q.roof2, q.brick, { ov: .2, k: 8 }); }
      }
    });

    /* 1920 年至今：市定古蹟 U 型 RC 校舍 ＋ 中央大片無樹草地操場 */
    era(1920, 0, () => {
      /* 中央大片草地操場（完全不放樹，y 抬高到地面與白框之上避免 z-fighting 或被蓋住） */
      const polyUp = (pts, y, col) => {
        for (const t of T.ShapeUtils.triangulateShape(pts.map(v => new T.Vector2(...v)), [])) {
          const a = D.P(pts[t[0]][0], y, pts[t[0]][1]), b = D.P(pts[t[1]][0], y, pts[t[1]][1]), c = D.P(pts[t[2]][0], y, pts[t[2]][1]);
          const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
          if (ny >= 0) B.tri(a, b, c, col); else B.tri(a, c, b, col);
        }
      };
      polyUp(FIELD, .24, q.grass);
      const fc = D.wall([2556, -327], [2670, -324], FIELD_C);
      /* 操場內縮紅土跑道外框與白色邊線 */
      const inset = (k) => FIELD.map(p => [FIELD_C[0] + (p[0] - FIELD_C[0]) * k, FIELD_C[1] + (p[1] - FIELD_C[1]) * k]);
      const trkOut = inset(.92), trkIn = inset(.77), grassIn = inset(.74);
      polyUp(trkOut, .27, q.track);
      polyUp(trkIn, .30, q.grass2);
      polyUp(grassIn, .32, q.grass);
      /* 跑道白色分道線與操場中線 */
      for (let i = 0; i < trkIn.length; i++) {
        const a = trkIn[i], b = trkIn[(i + 1) % trkIn.length];
        D.bar(D.P(a[0], .34, a[1]), D.P(b[0], .34, b[1]), .16, q.line);
      }
      D.bar(D.P(FIELD_C[0], .35, -334), D.P(FIELD_C[0], .35, -378), .16, q.line);
      /* 操場北側升旗台 */
      B.box(fc, fc.L / 2, -62, 0, 10, 4.2, .75, q.pav);
      D.bar(D.P(FIELD_C[0], .75, -386), D.P(FIELD_C[0], 11.5, -386), .07, q.line);

      /* U 型三翼古蹟校舍 */
      drawWing(N_WING, 0, 2, { hasClock: true });
      drawWing(W_WING, 1, 3, { southEnd: true });
      drawWing(E_WING, 3, 1, { southEnd: true });

      /* 南側面向剝皮寮：矮紅磚圍牆＋校門柱＋「臺北市老松國民小學」牌匾 */
      const SG = D.wall([2548, -319.5], [2678, -316.5], [2620, -340]);
      const gateL = SG.L * .42, gateR = SG.L * .58;
      /* 左右矮牆 */
      for (const [a, b] of [[0, gateL], [gateR, SG.L]]) {
        const m = (a + b) / 2, len = b - a;
        B.box(SG, m, 0, 0, len, .45, 1.35, q.dado);
        B.box(SG, m, 0, 1.35, len + .08, .55, .14, q.trim);
      }
      /* 校門四柱與校名牌 */
      for (const t of [gateL, gateR]) {
        B.box(SG, t, 0, 0, 1.25, 1.25, 3.3, q.pillar);
        B.box(SG, t, 0, 0, 1.4, 1.4, .75, q.dado);
        B.box(SG, t, 0, 3.3, 1.45, 1.45, .28, q.trim);
      }
      D.sign('臺北市老松國民小學', SG, gateL - 10, gateL - .8, 1.6, 2.55, .36, '#dfd3b9', '#5a3a28', { lit: .25, kai: 1 });
      D.sign('老松國小', SG, gateR + .8, gateR + 6.8, 1.6, 2.55, .36, '#5a3a28', '#e9d6a3', { lit: .25, kai: 1 });
    });
  }
};

/* ---------- 康定路／廣州街知名老店招牌與騎樓店面 ----------
   位置依 data/citywh.js 實際街廓：
   1. 好味老店珍珠餛飩（康定路 302-1 號，近廣州街口）
   2. 一甲子餐飲（康定路 79 號，祖師廟牌樓旁）
   3. 周記肉粥店（廣州街 104 號，剝皮寮正對面）
   4. 金好吃純正花枝焿（廣州街 116 號，剝皮寮對面） */
OLDH.SITE.kdshop = {
  c: [2555, -252],
  lmk: { name: '康定路老店群', x: 2555, z: -252, top: 8, y0: .01, r: 42, a: '好味老店珍珠餛飩 一甲子餐飲 周記肉粥店 金好吃純正花枝焿 康定路 廣州街 萬華美食', va: 1.5, vd: 50, ch: 5 },
  draw(D) {
    const { B, Q, era } = D, q = OLDH.hx({ aw1: '#8f3028', aw2: '#2f5d7a', aw3: '#9c7830', dark: '#2c2926' });
    const shopFront = (w, a, b, label, bg, fg, awCol) => {
      const m = (a + b) / 2, len = b - a;
      /* 騎樓橫向招牌＋雨棚 */
      D.sign(label, w, a, b, 3.25, 4.15, .42, bg, fg, { lit: .65 });
      B.quad(w(a - .2, 3.2, .12), w(b + .2, 3.2, .12), w(b + .2, 2.75, 1.35), w(a - .2, 2.75, 1.35), awCol);
      /* 暖色店內櫥窗 */
      D.glow(.5, () => B.box(w, m, .06, .1, len * .88, .12, 2.65, q.dark));
    };
    era(1975, 0, () => {
      /* 周記肉粥店（廣州街 104 號，面向北側剝皮寮） */
      const gz1 = D.wall([2560, -251.4], [2571.2, -251.4], [2565.6, -246]);
      shopFront(gz1, 1.2, 7.6, '周記肉粥店', '#b82a22', '#fff4d6', q.aw1);
      /* 金好吃純正花枝焿（廣州街 116 號，面向北側剝皮寮） */
      const gz2 = D.wall([2538.3, -252.1], [2549.2, -252.1], [2543.7, -247]);
      shopFront(gz2, 1.0, 8.2, '金好吃純正花枝焿', '#1d4f7a', '#ffea70', q.aw2);
      /* 好味老店珍珠餛飩（康定路 302-1 號，面向西側康定路） */
      const kd1 = D.wall([2509.1, -242.5], [2509.1, -252.8], [2515, -247]);
      shopFront(kd1, 1.0, 8.2, '好味老店珍珠餛飩', '#e8c43d', '#8f1f18', q.aw3);
      /* 一甲子餐飲（康定路 79 號，祖師廟旁） */
      const kd2 = D.wall([2570.1, -677.2], [2569.3, -671.2], [2575, -674]);
      shopFront(kd2, .4, 5.6, '一甲子餐飲 焢肉飯', '#a8261e', '#ffefb0', q.aw1);
    });
  }
};

/* ---------- 西門紅樓（原新起街市場八角堂＆十字樓，成都路 10 號，臺北市定古蹟） ----------
   依據：1908 年近藤十郎設計落成（八角紅磚洋樓＋後方十字形市場主體）；戰後轉型「紅樓劇場／戲院」（1997 熄燈並指定古蹟）；
   2000/7/22 大火燒毀後方十字樓；2002 紙風車接手再造；2015 十字樓修復為「16 工房」；2016–2018 八角堂大規模整修後全面重啟。 */
OLDH.SITE.rh = {
  c: [3030, -866],
  lmk: { name: '西門紅樓', x: 3040, z: -866, top: 17, y0: .01, r: 44, a: '新起街市場 八角堂 十字樓 16 工房 紅樓劇場 紅樓戲院 成都路 10 號 西門町 萬華 市定古蹟', va: 2.2, vd: 78, ch: 6 },
  draw(D) {
    const { B, Q, era } = D, q = OLDH.hx({
      red: '#a33c30', red2: '#8e3228', band: '#dfd5c3', plinth: '#7c7870',
      roof: '#3f4448', roof2: '#50565c', spire: '#6b7075', win: '#2a3238',
      wood: '#5e3c28', char: '#2f2b29', rubble: '#59504a', plaza: '#c9c2b5',
      plaza2: '#a65743', green: '#4e7844', lamp: '#ffe2a6'
    });
    const OX = 3040, OZ = -866;   /* 八角堂中心 */
    const octPts = (r, rot = Math.PI / 8) => Array.from({ length: 8 }, (_, i) => {
      const a = rot + i * Math.PI / 4;
      return [OX + Math.cos(a) * r, OZ + Math.sin(a) * r];
    });
    const oBase = octPts(11.4), oBody = octPts(10.8), oRoof = octPts(11.5);
    const crossEW = [[2990, -872], [3032, -872], [3032, -860], [2990, -860]];
    const crossNS = [[3006, -886], [3018, -886], [3018, -846], [3006, -846]];
    const plaza = [[3036, -890], [3058, -890], [3058, -842], [3036, -842]];

    /* 十字樓繪製函式（1908–2000 舊版與 2015+ 修復版共用） */
    const drawCross = (wallCol, roofCol, roofCol2, lit = 0) => {
      const H = 6.2, RISE = 2.8;
      for (const pts of [crossEW, crossNS]) {
        D.prism(pts, 0, .7, q.plinth, wallCol);
        D.prism(pts, .7, H, wallCol, roofCol);
        const g = D.patch(pts[0], pts[1], pts[2], pts[3]);
        if (Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) > Math.hypot(pts[3][0] - pts[0][0], pts[3][1] - pts[0][1]))
          D.gable(g, H, H + RISE, roofCol, roofCol2, wallCol, { ov: .2, os: .02, k: 10 });
        else { const gR = D.patch(pts[1], pts[2], pts[3], pts[0]); D.gable(gR, H, H + RISE, roofCol, roofCol2, wallCol, { ov: .2, os: .02, k: 8 }); }
      }
      /* 水平白洗石子腰帶與拱窗（東西翼、南北翼與外端山牆） */
      const ewN = D.wall([2990, -872], [3032, -872], [3010, -866]);
      const ewS = D.wall([3032, -860], [2990, -860], [3010, -866]);
      const nsW = D.wall([3006, -886], [3006, -846], [3012, -866]);
      const nsE = D.wall([3018, -846], [3018, -886], [3012, -866]);
      for (const w of [ewN, ewS, nsW, nsE]) {
        B.box(w, w.L / 2, .06, 3.3, w.L, .18, .22, q.band);
        B.box(w, w.L / 2, .08, 5.95, w.L + .1, .24, .22, q.band);
        for (let t = 3.5; t < w.L - 2; t += 4.5) {
          if (w === ewN && t > 15 && t < 29) continue;
          if (w === ewS && t > 13 && t < 27) continue;
          if ((w === nsW || w === nsE) && t > 13 && t < 27) continue;
          D.win(w, t, 1.35, 1.5, 2.1, { arch: 1, fr: q.band, mu: q.wood, gl: q.win, nx: 1, ny: 1, g: lit, fw: .1 });
        }
      }
      /* 三面外端山牆（北、南、西）腰帶與拱窗 */
      const ends = [
        D.wall([3006, -886], [3018, -886], [3012, -866]),
        D.wall([3018, -846], [3006, -846], [3012, -866]),
        D.wall([2990, -860], [2990, -872], [3012, -866])
      ];
      for (const w of ends) {
        const m = w.L / 2;
        B.box(w, m, .06, 3.3, w.L, .18, .22, q.band);
        B.box(w, m, .08, 5.95, w.L + .1, .24, .22, q.band);
        D.win(w, m - 2.6, 1.35, 1.4, 2.1, { arch: 1, fr: q.band, mu: q.wood, gl: q.win, nx: 1, ny: 1, g: lit, fw: .1 });
        D.win(w, m + 2.6, 1.35, 1.4, 2.1, { arch: 1, fr: q.band, mu: q.wood, gl: q.win, nx: 1, ny: 1, g: lit, fw: .1 });
        D.disc(w, m, 7.2, .12, .55, q.win, 0, Math.PI * 2, 10);
      }
    };

    /* 1908 年至今：八角堂紅磚主體（百年屹立） */
    era(1908, 0, () => {
      /* 花崗岩基座＋八角紅磚牆身＋辰野式白洗石子橫飾帶 */
      D.prism(oBase, 0, .8, q.plinth, q.band);
      D.prism(oBody, .8, 10.6, q.red, q.roof);
      for (const [y, h, r] of [[.8, .26, 10.95], [4.4, .32, 10.98], [5.8, .24, 10.95], [9.4, .34, 11.02], [10.35, .28, 11.15]]) {
        D.prism(octPts(r), y, y + h, q.band, q.band);
      }
      /* 八面拱窗與立面壁柱 */
      for (let i = 0; i < 8; i++) {
        const w = D.wall(oBody[i], oBody[(i + 1) % 8], [OX, OZ]);
        const m = w.L / 2;
        D.win(w, m, 1.6, 1.9, 2.35, { arch: 1, fr: q.band, mu: q.wood, gl: q.win, nx: 1, ny: 2, g: i % 2 ? .45 : 0, fw: .12 });
        D.win(w, m, 6.2, 1.8, 2.6, { arch: 1, fr: q.band, mu: q.wood, gl: q.win, nx: 1, ny: 2, g: .35, fw: .12, hood: 1 });
        B.box(w, .28, .08, .8, .56, .24, 9.6, q.red2);
      }
      /* 實心八角斜瓦屋頂＋中央採光氣窗小塔＋尖頂 */
      const topY = 14.9, peak = D.P(OX, topY, OZ);
      for (let i = 0; i < 8; i++) {
        const a = oRoof[i], b = oRoof[(i + 1) % 8];
        B.tri(D.P(a[0], 10.55, a[1]), D.P(b[0], 10.55, b[1]), peak, i & 1 ? q.roof : q.roof2);
      }
      D.poly(oRoof, 10.55, q.roof);
      const cup = D.wall([OX - 1.5, OZ], [OX + 1.5, OZ], [OX, OZ - 2]);
      D.cyl(cup, 1.5, 0, 14.1, 1.6, 1.45, 1.8, q.band, 8);
      D.cyl(cup, 1.5, 0, 15.9, 1.7, .12, 1.6, q.spire, 8);
      /* 朝東入口山牆門廊（面向成都路與西門圓環） */
      const ew = D.wall([OX + 10.0, OZ - 3.8], [OX + 10.0, OZ + 3.8], [OX, OZ]);
      const em = ew.L / 2;
      B.box(ew, em, .7, 0, 6.6, 1.8, 10.6, q.red);
      B.box(ew, em, .75, 4.4, 6.9, 2.0, .34, q.band);
      B.box(ew, em, .75, 9.4, 7.0, 2.0, .34, q.band);
      for (const v of [1.6, -.1]) B.tri(ew(em - 3.3, 10.6, v), ew(em + 3.3, 10.6, v), ew(em, 12.9, v), q.band);
      D.disc(ew, em, 11.45, 1.66, .62, q.win, 0, Math.PI * 2, 12);
      B.box(ew, em, 1.48, .1, 3.0, .28, 3.4, q.win);
      D.disc(ew, em, 3.5, 1.62, 1.5, q.win, 0, Math.PI, 10);
    });

    /* 1908–2000.56：初代十字樓市場主體 */
    era(1908, 2000.56, () => drawCross(q.red, q.roof, q.roof2, .25));

    /* 1945–1997：紅樓劇場／戲院時期看板與雨庇 */
    era(1945, 1997, () => {
      const ew = D.wall([OX + 11.7, OZ - 3.6], [OX + 11.7, OZ + 3.6], [OX, OZ]);
      D.sign('紅樓戲院', ew, 1.2, 6.0, 4.5, 5.65, .28, '#b82a22', '#ffe8a8', { lit: .75 });
      B.box(ew, 3.6, .65, 3.9, 6.6, 1.6, .22, q.roof2);
    });

    /* 2000.56–2015：2000/7/22 大火焚毀十字樓後的殘牆遺跡 */
    era(2000.56, 2015, () => {
      const crossOutline = [
        [2990, -872], [3006, -872], [3006, -886], [3018, -886],
        [3018, -872], [3032, -872], [3032, -860], [3018, -860],
        [3018, -846], [3006, -846], [3006, -860], [2990, -860]
      ];
      for (const pts of [crossEW, crossNS]) D.prism(pts, 0, .55, q.rubble, q.rubble);
      for (let i = 0; i < crossOutline.length; i++) {
        const a = crossOutline[i], b = crossOutline[(i + 1) % crossOutline.length];
        const w = D.wall(a, b, [3012, -866]);
        B.box(w, w.L / 2, 0, .55, w.L * .88, .48, 1.4 + (i % 3) * .55, q.char);
      }
    });

    /* 2015 至今：十字樓修復重啟（「16 工房」文創空間） */
    era(2015, 0, () => drawCross(q.red, q.roof, q.roof2, .55));

    /* 2016–2018：八角堂百年大整修鷹架 */
    era(2016.2, 2018.2, () => {
      for (let i = 0; i < 8; i++) {
        const w = D.wall(oBody[i], oBody[(i + 1) % 8], [OX, OZ]);
        D.scaffold(w, 10.2, { skip: 3 });
      }
    });

    /* 2018 至今：百年重啟「西門紅樓」前廣場（西區接待客廳）與招牌 */
    era(2018.2, 0, () => {
      D.poly(plaza, .08, q.plaza);
      D.poly([[3038, -876], [3056, -876], [3056, -856], [3038, -856]], .11, q.plaza2);
      const ew = D.wall([OX + 11.7, OZ - 3.6], [OX + 11.7, OZ + 3.6], [OX, OZ]);
      D.sign('西門紅樓', ew, 1.4, 5.8, 4.55, 5.6, .3, '#3a221c', '#f5dca8', { lit: .7, kai: 1 });
      /* 廣場兩側低矮綠植花圃與復古燈柱 */
      for (const pz of [-884, -848]) {
        const pf = D.wall([3040, pz], [3054, pz], [3047, -866]);
        B.box(pf, 7, 0, .08, 13, 3.2, .45, q.plinth);
        B.box(pf, 7, 0, .53, 12.2, 2.5, .28, q.green);
        D.glow(.85, () => { D.bar(D.P(3042, .08, pz + (pz < -866 ? 2.5 : -2.5)), D.P(3042, 3.6, pz + (pz < -866 ? 2.5 : -2.5)), .06, q.char); D.ball(pf, 2, (pz < -866 ? -2.5 : 2.5), 3.65, .2, q.lamp) });
      }
    });
  }
};
