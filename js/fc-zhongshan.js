/* 台北城時間軸：中山堂與周邊的歷史變化（Sean 2026/12/30：「中山堂及周邊也補充一下歷史變化」）。
   清代布政使司衙門、欽差行臺 → 日治初期總督府辦公廳 → 1932 拆遷 → 公會堂施工 → 1936 落成 → 1945 改名中山堂 → 1949 銅像 → 1999 紀念碑與廣場 → 今天。
   史實（年份）：中山堂管理所大事記（布政使司衙門 1889 興建、欽差行臺 1892 興建 1894 完工、1919 總督府遷出、1932/11/23 動工、1936/12/26 落成、1939 南側 4 樓赤道儀室、1949 銅像、1999/10/25 紀念碑）；
     潘宗億〈再見南國：臺北公會堂的興建及其空間意義之建構與變遷〉，《師大臺灣史學報》14（2021）：舊廳舍 1932/10/3 起遷建（大事記寫 1931 年，這裡照論文引的當年報紙）、1935 年當臺灣博覽會第一會場、巡撫衙門 1895 年已大部分燒毀、
     兩座衙門的左右關係（1895 年《臺北及大稻埕、艋舺略圖》：總督府＝行臺在西、舊布政使司衙門在東，南側有一條巷子）。
   史實（外觀）：一樓淺黃色石板、二樓以上淺綠褐色面磚、橘紅色丸瓦收邊、正面大門廊與露臺；寬 60.5 m、深 113 m、銅像連基座約 5 m（維基百科「中山堂 (臺北市)」）。
   位置與形狀：輪廓＝都發局 LoD1（data/cityfc.js），廣場、紀念碑＝國土測繪中心 2024 正射影像，正面各部高度＝Wikimedia Commons 2023 正面照片換算。
   示意：1895 年的圖沒有經過精密對位，衙門邊界可能差二、三十公尺；衙門的進數與外形、工地鷹架、1936–1999 年廣場的鋪面與椰子樹、延平南路東側 1930 年代街屋、西側加高的年份（畫 1970）、赤道儀室拆除年（畫 1964）、銅像的確切位置與朝向 */
/* 座標系：原點＝正面中央地面，u 往南（面向大門時的左手邊）、v 往裡面（西） */
FC.ZS = GY.frame(-317.5, -192.75, Math.atan2(.969, -.253));
FC.zsIn = (x, z) => { const X = x + 317.5, Z = z + 192.75, u = -.253 * X + .969 * Z, v = -.969 * X - .253 * Z; return Math.abs(u) < 36 && v > -16 && v < 112 };
FC.zhongshan = () => {
  const B = new FC.Batch(), H = new FC.Batch(), C = GY.col, F = FC.F, f = FC.ZS, r = GY.rand(1936), sh = (g, du, dv) => (u, y, v) => g(u + du, y, v + dv);   /* B 今天的場景也要，H 只在歷史場景 */
  const TL_ = C('#7f7561'), TD = C('#6f6553'), ST = C('#c4baa0'), SL = C('#a89f89'), RD = C('#b0583a'), GL = C('#46535a'), DK = C('#23211f'), RF = C('#7d8776'), OR = C('#b9ab8a');

  /* ---------- 清代：兩座衙門，1932 年拆遷 ---------- */
  { const PV = C('#b3aa98'), WL = C('#c9bda6'), GT = '#6f6a62', end = F(1887, 1932.85)[1];
    /* 一進一進蓋起來：y0 開工、y1 完工 */
    const gov = (g, w, d, n, y0, y1) => {
      const at = i => { H.E = [FC.e(y0 + (y1 - y0) * i / n), end] }; at(0); H.box(g, 0, d / 2, 0, w, d, .1, PV); at(n);
      const wall = (u, v, lu, lv) => { H.box(g, u, v, 0, lu, lv, 2.9, WL); H.box(g, u, v, 2.9, lu + .5, lv + .5, .35, C(GT)) }; for (const s of [-1, 1]) { wall(s * w / 2, d / 2, .6, d); wall(s * (w / 4 + 5), 0, w / 2 - 10, .6) } wall(0, d, w, .6);
      const p = Math.min(22, w * .42), m = (d - 20) / (n - 1);
      for (let i = 0; i < n; i++) { at(i + .5); const big = i === 2; GY.hall(H, sh(g, 0, 3 + m * i), { w: i ? big ? p * 1.15 : p : p * .8, d: big ? 13 : 9, eave: big ? 5 : 4, H: big ? 3.3 : 2.5, lift: .35, roof: GT, step: 0, stairs: big, body: '#8a5a44' }); if (i < n - 1) for (const s of [-1, 1]) { GY.wing(H, g, s * (p / 2 + 6), 3 + m * i + 11, 3 + m * (i + 1) - 1, 6, 3.2, GT); GY.wing(H, g, s * (w / 2 - 6), 9 + m * i, 1 + m * (i + 1), 7, 3.2, GT) } }
    };
    gov(GY.frame(-241, -140, 0, true), 84, 138, 5, 1888, 1889.6); gov(GY.frame(-327, -197, 0, true), 72, 80, 4, 1892.4, 1894);
    H.E = [FC.e(1889), end]; FC.strip(H, [-436, -190, -290, -190], 5, .15, C('#b39d78'), () => H.E) }

  /* ---------- 工地（1932/11–1935） ---------- */
  { const BM = C('#a58a52'), CN = C('#9d9a92'); H.E = F(1933.4, 1937); H.poly([[-404, -246], [-321, -246], [-300, -226], [-286, -200], [-300, -166], [-330, -168], [-420, -190]], .44, C('#9c8160'));
    H.E = F(1934.1, 1935.8); H.box(f, 0, 27, 0, 33.6, 54, 13, CN); H.E = F(1934.3, 1936); for (const s of [-1, 1]) { for (let v = -2; v < 60; v += 4.4) H.box(f, s * 19.6, v, 0, .16, .16, 19, BM); for (let y = 3; y < 19; y += 3.6) H.box(f, s * 19.6, 28, y, .14, 60, .14, BM) } for (let u = -18; u < 19; u += 4) H.box(f, u, -2.2, 0, .16, .16, 21, BM); for (let y = 3; y < 21; y += 3.6) H.box(f, 0, -2.2, y, 39, .14, .14, BM) }

  /* ---------- 公會堂／中山堂 ---------- */
  const E0 = F(1935.7); B.E = E0;
  const cen = p => p.reduce((s, a) => [s[0] + a[0] / p.length, s[1] + a[1] / p.length], [0, 0]);
  /* 各棟輪廓：一樓石板、上面面磚、紅瓦收邊、一排排窗 */
  const block = (p, h, y0 = 0, col = TL_) => {
    const c = cen(p), g = Math.min(4.2, h), out = k => p.map(a => { const L = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1; return [a[0] + (a[0] - c[0]) / L * k, a[1] + (a[1] - c[1]) / L * k] });
    if (!y0) { B.prism(out(.12), 0, g, ST); if (h > g) B.prism(p, g, h - g, col, SL) } else B.prism(p, y0, h - y0, col, SL); B.prism(out(.2), h, .4, RD, SL);
    const s = p.reduce((s, v, i) => { const w = p[(i + 1) % p.length]; return s + v[0] * w[1] - w[0] * v[1] }, 0) > 0 ? 1 : -1; B.g = .4;
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 5) return; const n = Math.max(1, Math.floor(L / 3.4)), P = (t, y) => [a[0] + dx * t + dz / L * s * .24, y, a[1] + dz * t - dx / L * s * .24]; for (let y = y0 + 1.3; y < h - 2.2; y += 3.7) for (let k = 0; k < n; k++) { const m = (k + .5) / n, w = .62 / L; B.quad(P(m - w, y), P(m + w, y), P(m + w, y + 1.9), P(m - w, y + 1.9), GL) } }); B.g = 0
  };
  const D = CITYFC.N, near = (x, z) => { let best = null, bd = 9; for (const q of D) { const p = []; for (let i = 1; i < q.length; i += 2) p.push([q[i] / 2, q[i + 1] / 2]); const c = cen(p), d = Math.hypot(c[0] - x, c[1] - z); if (d < bd) { bd = d; best = p } } return best };
  /* 後半部：宴會廳、北側附屬樓、西側（中華路側） */
  { for (const [x, z, h] of [[-394, -242, 11], [-403, -248, 14.6], [-384, -232, 14], [-351, -223, 13.4], [-323, -214, 12.6], [-361, -183, 13.4], [-375, -179, 3.2], [-333, -177, 13.4]]) { const p = near(x, z); if (p) block(p, h) }
    const ban = near(-384, -211), w = near(-411, -201); if (ban) { block(ban, 14); const g = sh(f, 1.5, 70); GY.gable(B, g, -17, 15, -8.5, 0, 8.5, 14.4, 16.4, RF, { rh: .2 }); for (const s of [-17, 15]) B.tri(g(s, 14.4, -8.5), g(s, 14.4, 8.5), g(s, 16.4, 0), TD) }
    if (w) { block(w, 14.6); B.E = F(1970); block(w.map(a => { const c = cen(w); return [c[0] + (a[0] - c[0]) * .985, c[1] + (a[1] - c[1]) * .985] }), 26.6, 15, C('#b5a888')); B.E = E0 } }
  /* 大集會堂 */
  const W = 17.4, I = 13.4, rec = (u, v, w, d) => [[u - w / 2, v - d / 2], [u + w / 2, v - d / 2], [u + w / 2, v + d / 2], [u - w / 2, v + d / 2]].map(q => { const p = f(q[0], 0, q[1]); return [p[0], p[2]] });
  B.box(f, 0, 28.4, 0, W * 2 + .24, 55.4, 4.2, ST); B.box(f, 0, 28.4, 4.2, W * 2, 55.2, 12.6, TL_, SL); for (const s of [-1, 1]) B.box(f, s * W, 28.4, 16.8, .5, 55.6, .4, RD); B.box(f, 0, 56, 16.8, W * 2, .5, .4, RD);
  B.box(f, 0, 28.6, 16.8, I * 2, 54.4, 2, TL_, SL); GY.gable(B, (u, y, v) => f(v, y, u), 1, 56, -I - .3, 0, I + .3, 18.8, 21.8, RF, { rh: .22 }); B.tri(f(-I, 18.8, 55.9), f(I, 18.8, 55.9), f(0, 21.7, 55.9), TD);
  const win = (u, v, y, w, h, along) => { B.g = .45; along ? B.box(f, u, v, y, .14, w, h, GL) : B.box(f, u, v, y, w, .14, h, GL); B.g = 0 };
  for (const s of [-1, 1]) { for (let v = 4; v < 54; v += 3.6) { for (const y of [1.2, 5.4, 9]) win(s * (W + .14), v, y, 1.1, 2, 1); win(s * (W + .05), v, 13.4, .9, 1.7, 1) } for (let v = 5; v < 54; v += 5.4) win(s * (I + .05), v, 17.3, 1.4, .9, 1) }
  /* 正面高牆：兩側平、中間高起成山形 */
  { const PR = [[-13.4, 20.9], [-9, 21.4], [-9, 21.9], [0, 23.5], [9, 21.9], [9, 21.4], [13.4, 20.9]], v0 = -.35, v1 = .75;
    B.box(f, 0, .2, 0, 35.8, 1.1, 4.2, ST); B.box(f, 0, .2, 4.2, 35.6, 1.1, 13.9, TL_); for (const s of [-1, 1]) B.box(f, s * 15.6, .2, 18.1, 4.6, 1.5, .4, RD);
    for (let i = 0; i < PR.length - 1; i++) { const [a, ya] = PR[i], [b, yb] = PR[i + 1]; if (a === b) continue; for (const v of [v0, v1]) B.quad(f(a, 18.1, v), f(b, 18.1, v), f(b, yb, v), f(a, ya, v), TL_); for (const k of [0, .4]) B.quad(f(a, ya + k, v0 - .2), f(b, yb + k, v0 - .2), f(b, yb + k, v1 + .2), f(a, ya + k, v1 + .2), RD); for (const v of [v0 - .2, v1 + .2]) B.quad(f(a, ya, v), f(b, yb, v), f(b, yb + .4, v), f(a, ya + .4, v), RD) } for (const s of [-1, 1]) B.quad(f(s * 13.4, 18.1, v0), f(s * 13.4, 18.1, v1), f(s * 13.4, 20.9, v1), f(s * 13.4, 20.9, v0), TD);
    /* 六扇拱窗與六個圓窗 */
    const disc = (u, y, R, v, col, a0 = 0, a1 = 6.2832, n = 12) => { for (let i = 0; i < n; i++) { const A = a0 + (a1 - a0) * i / n, Z = a0 + (a1 - a0) * (i + 1) / n; B.tri(f(u, y, v), f(u + Math.cos(A) * R, y + Math.sin(A) * R, v), f(u + Math.cos(Z) * R, y + Math.sin(Z) * R, v), col) } };
    const arch = (u, y0, y1, w, v, col, g = 0) => { B.g = g; B.quad(f(u - w / 2, y0, v), f(u + w / 2, y0, v), f(u + w / 2, y1, v), f(u - w / 2, y1, v), col); disc(u, y1, w / 2, v, col, 0, Math.PI, 8); B.g = 0 };
    for (let i = 0; i < 6; i++) { const u = (i - 2.5) * 2.42; arch(u, 13.5, 16.8, 1.6, -.5, SL); arch(u, 13.8, 16.7, 1.15, -.6, C('#c0b698')); B.g = .7; B.quad(f(u - .52, 14, -.7), f(u + .52, 14, -.7), f(u + .52, 16.1, -.7), f(u - .52, 16.1, -.7), GL); B.g = 0; disc(u, 18.9, .72, -.5, SL); B.g = .6; disc(u, 18.9, .52, -.6, GL); B.g = 0 }
    for (const s of [-1, 1]) { B.quad(...[[0, -1.05], [.8, 0], [0, 1.05], [-.8, 0]].map(q => f(s * 9.7 + q[0], 15.4 + q[1], -.5)), C('#7a4032')); arch(s * 15.6, 10.2, 14.6, 1.3, -.5, SL); B.g = .6; B.quad(f(s * 15.6 - .45, 11.3, -.6), f(s * 15.6 + .45, 11.3, -.6), f(s * 15.6 + .45, 13.6, -.6), f(s * 15.6 - .45, 13.6, -.6), GL); B.g = 0 }
    /* 二、三樓往前退縮的一層，前面是露臺 */
    B.box(f, 0, -3.6, 0, 23.2, 7, 4.2, ST); B.box(f, 0, -3.6, 4.2, 23, 6.8, 5.1, TL_, SL); B.box(f, 0, -7, 9.3, 23.3, .5, .35, RD); B.box(f, 0, -4.6, 0, 14.6, 8.8, 5, ST); B.box(f, 0, -4.6, 5, 14.4, 8.6, 5.8, TL_, SL); B.box(f, 0, -8.9, 10.8, 14.8, .5, .4, RD); for (const s of [-1, 1]) B.box(f, s * 7.2, -4.6, 10.8, .5, 8.8, .4, RD); B.box(f, 0, -9.8, 8.7, 13.6, 2, .3, TD);
    for (const u of [-5.8, -3.3, -1, 1, 3.3, 5.8]) win(u, -8.95, 6.1, 1.1, 2.4); for (const s of [-1, 1]) for (const u of [8.7, 10.6]) win(s * u, -7.05, 5.6, .9, 1.7);
    /* 門廊：三個拱，兩側也能過車 */
    B.box(f, 0, -8.4, 0, 18.4, 18.6, .3, C('#8f8b82')); B.box(f, 0, -12.6, .3, 17.2, 7.4, 5.3, ST, SL); B.box(f, 0, -12.6, 5.6, 17.6, 7.8, .35, OR); for (const u of [-4.8, 0, 4.8]) { arch(u, .32, 2.35, 3.9, -16.35, OR); arch(u, .32, 2.3, 3.1, -16.45, DK, .55) } for (const s of [-1, 1]) for (const v of [-12.6]) { const g = (u, y, w) => f(s * (8.65 + .1 * w), y, v + u), col = [[3.9, OR, 0], [3.1, DK, 1]]; for (const [w, c, k] of col) { B.quad(g(-w / 2, .32, k), g(w / 2, .32, k), g(w / 2, 2.3, k), g(-w / 2, 2.3, k), c); for (let i = 0; i < 8; i++) { const P = q => g(Math.cos(q) * w / 2, 2.3 + Math.sin(q) * w / 2, k); B.tri(g(0, 2.3, k), P(Math.PI * i / 8), P(Math.PI * (i + 1) / 8), c) } } }
    B.box(f, 0, .3, 23.6, .12, .12, 4.6, C('#d8d8d4')) }
  /* 屋頂的赤道儀室（1939 年起，臺北天文臺前身） */
  { const W1 = C('#d9d6cc'); H.E = F(1939.5, 1964); H.cyl(f, 14.6, 46, 16.8, 2.3, 2.3, 2.4, W1, 12); let p = 2.4; for (let i = 1; i <= 4; i++) { const q = 2.4 * Math.cos(i * Math.PI / 8.4), y0 = 19.2 + 2.4 * Math.sin((i - 1) * Math.PI / 8.4), y1 = 19.2 + 2.4 * Math.sin(i * Math.PI / 8.4); H.cyl(f, 14.6, 46, y0, p, q, y1 - y0, W1, 12); p = q } }

  /* ---------- 廣場 ---------- */
  const OUT = [[-314, -274.5], [-301, -270], [-287, -258], [-276, -240], [-267, -220.5], [-264.5, -202.5], [-263, -190], [-271.5, -169], [-282.5, -143]], INN = [[-320, -241], [-313, -236], [-307.5, -230], [-298, -219], [-293, -205], [-293.6, -194], [-297, -183], [-300, -178], [-303, -173.4]];
  const mix = (i, t) => { const k = Math.min(7, Math.floor(i)), q = i - k, a = [0, 1].map(d => OUT[k][d] + (OUT[k + 1][d] - OUT[k][d]) * q), b = [0, 1].map(d => INN[k][d] + (INN[k + 1][d] - INN[k][d]) * q); return [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t] };
  const ring = (Q, y, col) => { for (let i = 0; i < 8; i++) { const a = INN[i], b = INN[i + 1], c = OUT[i + 1], d = OUT[i]; Q.quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], col) } };
  const G = new FC.Batch(), drive = [[-321, -243], ...INN, [-318, -168], [-318, -217]];
  G.E = F(1936.9); G.poly(drive, .5, C('#8a857c')); ring(G, .56, C('#b7ac96')); FC.strip(G, [-302, -300, -262, -299, -249, -290, -250.5, -235.5, -244, -229, -246.5, -140], 12, .47, C('#77787a'), () => F(1936.5)); G.E = F(1936.9); G.poly([[-302.7, -172.6], [-282.5, -141.5], [-325.5, -128], [-359, -150], [-325, -170]], .46, C('#a39a88'));
  G.E = F(1999.8); ring(G, .6, C('#a5a39d')); G.poly([[-314.5, -274.1], [-298, -265.3], [-310.9, -240.3], [-321, -241]], .66, C('#a98573'));
  { const JN = C('#85837e'), ln = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), nx = -dz / L * .16, nz = dx / L * .16; G.quad([a[0] - nx, .64, a[1] - nz], [b[0] - nx, .64, b[1] - nz], [b[0] + nx, .64, b[1] + nz], [a[0] + nx, .64, a[1] + nz], JN) }; for (let i = 0; i <= 8; i += .5) ln(mix(i, 0), mix(i, 1)); for (const t of [.2, .4, .6, .8]) for (let i = 0; i < 8; i++) ln(mix(i, t), mix(i + 1, t)) }
  /* 門廊兩側花圃 */
  B.E = F(1936.9); const GN = C('#6f8f4a'), HG = C('#55743a'); for (const p of [[[-309.5, -209.8], [-300, -207.8], [-293.6, -207.1], [-293, -197.7], [-300, -199], [-300, -203.7]], [[-306.8, -182.8], [-297.5, -183.4], [-298, -177.4], [-304.8, -173.3]]]) { B.prism(p, 0, .9, C('#b0a890'), GN); const c = cen(p), q = p.map(a => [c[0] + (a[0] - c[0]) * .9, c[1] + (a[1] - c[1]) * .9]); B.prism(q, .9, .7, HG) }
  B.prism([[-328, -236], [-318, -234], [-311, -222], [-311, -212], [-322, -215]], 0, .75, C('#b0a890'), GN); B.prism([[-352, -178], [-326, -171.5], [-312, -171.5], [-314, -164], [-332, -160], [-350, -168]], 0, .75, C('#b0a890'), GN);
  /* 1949/10/10 孫中山銅像：廣場東北角，連基座約 5 m */
  { const g = GY.frame(-289, -259, Math.PI * .3), S1 = C('#b8b2a4'), BZ = C('#4c4a3a'); B.E = F(1949.8); B.box(g, 0, 0, 0, 4.4, 4.4, .6, S1); B.box(g, 0, 0, .6, 2.4, 2.4, .5, S1); B.box(g, 0, 0, 1.1, 1.6, 1.6, 1.9, S1); B.box(g, 0, 0, 3, 1.9, 1.9, .2, S1); B.cyl(g, 0, 0, 3.2, .42, .3, 1.35, BZ, 8); B.cyl(g, 0, 0, 4.55, .13, .13, .1, BZ, 6); B.cyl(g, 0, 0, 4.62, .2, .15, .34, BZ, 8); for (const s of [-1, 1]) B.box(g, s * .4, 0, 3.75, .16, .2, .75, BZ) }
  /* 1999/10/25 抗日戰爭勝利暨臺灣光復紀念碑：石牆、圓形水池、石板平臺 */
  { const PK = C('#a98a7c'), PD = C('#94705f'), pl = [[-279.1, -193.3], [-262.2, -189.3], [-264.9, -175.7], [-282, -179.4]]; B.E = F(1999.8); B.prism(pl, 0, .95, PD, PK); const a = Math.atan2(13.6, -2.7), g = GY.frame(-264.9, -181.9, a); B.box(g, 0, 0, .95, 11, .9, 4.4, PD); for (let i = -5; i <= 5; i++) B.box(g, i, .5, 1.3, .1, .1, 3.8, C('#7c5a4b')); for (let i = -1; i < 2; i++) for (const t of [0, 1]) { const x = -273 + i * 4.6 + t * -1, z = -187.3 + i * 1.1 + t * 5; B.poly([[x - 1.7, z - 1.9], [x + 1.7, z - 1.2], [x + 1.1, z + 2], [x - 2.2, z + 1.3]], 1.02, C('#c0a897')) }
    const o = GY.frame(-268, -194.7, 0); B.cyl(o, 0, 0, 0, 6.5, 6.5, .7, PD, 20); B.cyl(o, 0, 0, .7, 5.7, 5.7, .5, HG, 20); B.cyl(o, 0, 0, 1.2, 4.2, 4.2, .1, C('#7f9aa0'), 20); for (let i = 0; i < 4; i++) B.cyl(o, 0, 0, 1.3 + i * .3, 3.2 - i * .75, 3.2 - i * .75, .3, C('#8c8780'), 16) }

  /* 樹：門廊前後的大王椰子、廣場邊的樹 */
  const palm = GY.geo((Q, k) => { Q.cyl(k, 0, 0, 0, .045, .03, .74, C('#9a9284'), 6); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, c = Math.cos(a), s = Math.sin(a), P = (R, y, w) => k(c * R - s * w, y, s * R + c * w), g = C(i & 1 ? '#5c7c3e' : '#6d8d49'); Q.quad(P(0, .74, -.02), P(0, .74, .02), P(.2, .93, .06), P(.2, .93, -.06), g); Q.tri(P(.2, .93, -.06), P(.2, .93, .06), P(.4, .72, 0), g) } });
  const pm = [[-302, -205], [-297, -203], [-303, -179], [-299, -180], [-314, -217], [-318, -227], [-318, -168], [-330, -166], [-343, -170]].map(([x, z]) => ({ x, z, s: 8 + r() * 3, a: r() * 6, E: F(1937.5) }));
  GY.inst(palm, pm, [FC.root, FC.today]);
  const gr = [[205, 165], [185, 220], [163, 270], [245, 180], [220, 232], [195, 290], [290, 185], [272, 218], [253, 250], [235, 283], [215, 317]].map(([a, b]) => ({ x: a * .1353 - 338.6, z: b * .1353 - 285.6, s: 3.6, a: r() * 6, E: F(2001) })), ed = [[-285, -266], [-279, -258], [-272, -247], [-267, -238], [-261, -228], [-258.5, -216], [-257.5, -204], [-262, -172], [-266, -164], [-270, -154], [-276, -147], [-309, -152], [-318, -146], [-327, -152]].map(([x, z], i) => ({ x, z, s: 6 + r() * 3, a: r() * 6, E: F(i % 2 ? 1938 + r() * 4 : 1960 + r() * 25) }));
  GY.inst(FC.TREE('#5b7b45'), [...gr, ...ed], [FC.root, FC.today]);

  /* 延平南路東側的兩、三層街屋（1930 年代，後來改建成大樓；示意） */
  { const CL = ['#a0533f', '#b9ad95', '#a89a80', '#93604a'].map(C); for (let z = -282; z < -146; z += 8.2) { const g = GY.frame(-237, z, -Math.PI / 2, true), h = r() < .4 ? 10.4 : 7.2, c = GY.pick(r, CL), y = 1934 + r() * 4; H.E = F(y, 1962 + r() * 10); H.box(g, 0, 6, 0, 8.2, 9, h, c, C('#8a857b')); H.box(g, 0, .7, 3.3, 8.2, 1.6, h - 3.3, c, C('#8a857b')); for (const u of [-3.7, 3.7]) H.box(g, u, .2, 0, .5, .5, 3.3, c); H.box(g, 0, -.2, h, 8, .3, .8, C('#cfc6b2')); H.g = .5; for (let q = 4.2; q < h - 1; q += 3.2) for (const u of [-2.4, 0, 2.4]) H.box(g, u, -.14, q, 1.3, .1, 1.7, DK); H.g = 0 } }
  B.done([FC.root, FC.today]); H.done([FC.root]); G.done([FC.root, FC.today], false);

  /* 山牆上的「中山堂」三個字（1945/12/19 改名），由右往左 */
  { const cv = document.createElement('canvas'); cv.width = 384; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#d9b964'; x.font = 'bold 112px "Noto Serif TC","DFKai-SB","BiauKai","PMingLiU",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; [...'堂山中'].forEach((c, i) => x.fillText(c, 64 + i * 128, 68)); const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4;
    const P = [], U = [], E = [], I = [], e = F(1945.97); for (let i = 0; i < 3; i++) { const c = (1 - i) * 3.7, a = 1.05; for (const [s, t] of [[1, 0], [-1, 0], [-1, 1], [1, 1]]) { P.push(...f(c + s * a, 19.85 + t * 2.1, -.62)); U.push((i + (s > 0 ? 0 : 1)) / 3, t); E.push(e[0], e[1], .8) } const k = i * 4; I.push(k, k + 1, k + 2, k, k + 2, k + 3) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('aE', new T.Float32BufferAttribute(E, 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(36).fill(1), 3)); g.setIndex(I); g.computeVertexNormals();
    const m = GY.patch(new T.MeshStandardMaterial({ map: tx, vertexColors: true, alphaTest: .5, roughness: .5, side: T.DoubleSide }), FC.uE); m.customProgramCacheKey = () => 'gyZsSign'; for (const s of [FC.root, FC.today]) { const q = new T.Mesh(g, m); q.name = 'fc-zhongshan-sign'; s.add(q) } }
};
