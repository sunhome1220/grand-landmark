/* ---------- 大稻埕碼頭與延平河濱公園。Sean 2026/12/27：「西寧國宅和大稻埕河濱的改進」 ----------
   現況：浮動碼頭、棧橋、停靠船位、貨櫃市集、紅色拱橋、停車格、球場、跑道、樹林、防洪牆的位置照國土測繪中心 2024 空拍圖。貨櫃外牆與帳篷細節、樹高、防洪牆高是示意。
   完工後：水利處「淡水河水岸空間環境營造計畫」的規劃圖（對圖換算，誤差約 5 m）：碼頭廣場往河面外推 18 m、條紋鋪面與橘黃圓形、水岸廊道、草坪、慢跑道；玉泉公園跨堤通廊照鳥瞰圖，位置與高度是推估。
   工期（水利處 2026/12/24 頁面、工商時報 2025/8/27）：玉泉公園段 2026/11/12 開工；碼頭段預定 2027 年春開工、2028 年 10 月完工 */
const DDC = (() => {
  const X = 3090, Z = -2400, now = new T.Group(), fut = new T.Group(); let mode = 0; fut.visible = false;
  const alt = { names: ['現況', '完工後（模擬）'], get: () => mode, set(v) { mode = v ? 1 : 0; now.visible = !mode; fut.visible = !!mode; markShadow(true, false) }, note: () => mode ? '模擬：碼頭廣場往河面外推 18 公尺，預計 2028 年 10 月完工。照市府規劃圖畫，細部是示意' : '碼頭段預定 2027 年春動工；玉泉公園的跨堤橋段 2026 年 11 月已開工' };
  /* 空拍圖像素 → 頁面座標 */
  const e1 = (x, y) => [2688.12 + .5412 * x, -2942.62 + .5412 * y], e2 = (x, y) => [2549.57 + .5412 * x, -2527.16 + .5412 * y], ec = (x, y) => [2969.5 + .1804 * x, -2628.7 + .1804 * y];
  const pl = (x, y) => [PL[2] + PL[0] * x - PL[1] * y, PL[3] + PL[1] * x + PL[0] * y], PL = [-0.01742, 0.38473, 3308.4, -2663.2];   /* 規劃圖（左北右南）→ 頁面座標 */
  const BANK = [[2980, -2196], [3005, -2246], [3028, -2300], [3047, -2347], [3066.9, -2396], [3110.2, -2488], [3134.6, -2552.9]];
  const WALL = [[e1(925, 0), e1(926, 300), e1(925, 600), e1(906, 745)], [e1(893, 800), e1(870, 930), e1(820, 1090), e1(760, 1370), e1(725, 1560), e1(692, 1760)]];
  const rn = k => Math.abs(Math.sin(k * 12.9898 + 2.3) * 43758.5453) % 1, at = (P, x) => { let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * Math.max(0, Math.min(1, (x - a) / (c - a))) };
  /* 一組模型常用的畫法：折線帶、圓盤、欄杆、車、船 */
  function tools(G) {
    const g = ZHONGHE.group(X, Z, G), lp = g.lamp, { K, prism, C } = g, bar = (a, b, w, h, y, c) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); JNF.obox(K.o, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, dx / L, dz / L, L, h, w, c) };
    const line = (P, w, h, y, c) => { for (let i = 1; i < P.length; i++) { bar(P[i - 1], P[i], w, h, y, c); if (w > 1.5 && i > 1) disc(P[i - 1][0], P[i - 1][1], w / 2, y - h / 2, h, c, 10) } };
    const disc = (x, z, r, y, h, c, n = 20) => { const f = []; for (let i = 0; i < n; i++) f.push(x + Math.cos(i / n * 6.2832) * r, z + Math.sin(i / n * 6.2832) * r); prism(f, y, y + h, c) };
    const rail = (P, y, c) => { for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2.5)); bar(a, b, .08, .08, y + 1.05, c); bar(a, b, .06, .06, y + .55, c); for (let k = 0; k <= n; k++) JNF.obox(K.o, a[0] + (b[0] - a[0]) * k / n, y + .5, a[1] + (b[1] - a[1]) * k / n, 1, 0, .09, 1.1, .09, c) } };
    const CR = ['#eceded', '#d5d8da', '#3c4046', '#7d2a26', '#8f959b', '#2f4a66'].map(C), car = (x, z, ux, uz, k) => { const c = CR[k % 6]; JNF.obox(K.o, x, .75, z, ux, uz, 4.4, .75, 1.8, c); JNF.obox(K.o, x - ux * .2, 1.35, z - uz * .2, ux, uz, 2.4, .6, 1.6, C('#23282d')) };
    const boat = (x, z, ux, uz, l, w, c, cb) => { const p = (s, t, k = 1) => [x + ux * s * k - uz * t * k, z + uz * s * k + ux * t * k], h = k => [p(-l / 2, -w / 2, k), p(l * .25, -w / 2, k), p(l / 2, 0, k), p(l * .25, w / 2, k), p(-l / 2, w / 2, k)].flat(); prism(h(.9), -.2, .6, C('#dfe2e3')); prism(h(1), .6, 1.4, C('#f2f3f2')); JNF.obox(K.o, x - ux, 2.3, z - uz, ux, uz, l * .6, 1.8, w * .75, C(cb)); JNF.obox(K.o, x - ux, 3.35, z - uz, ux, uz, l * .66, .25, w * .9, C(c)) };
    const poly = (f, y0, y1, c) => prism(f.flat(), y0, y1, c), lamp = (x, y, z, r = 1) => lp({ x0: x, z0: z, ux: 0, uz: 0, nx: 0, nz: 0 }, 0, y, r);
    return Object.assign(g, { bar, line, disc, rail, car, boat, poly, lamp })
  }
  /* 跑道：現況紅色跑道，完工後同位置改成黃色 200 m 慢跑道 */
  const track = ({ C, line, poly }, c, w, r) => { const [cx, cz] = e2(815, 806), a = -.2, S1 = [], N = 28; for (let i = 0; i <= N; i++) { const t = i / N * 6.2832, x = Math.cos(t) * r, y = Math.sin(t), v = Math.sign(y) * Math.pow(Math.abs(y), .8) * r * 1.9; S1.push([cx + x * Math.cos(a) + v * Math.sin(a), cz - x * Math.sin(a) + v * Math.cos(a)]) } poly(S1.slice(0, N), .05, .14, C('#87a35a')); line(S1, w, .1, .2, C(c)) };
  /* 兩種狀態都有的：浮動碼頭、拱橋、廟、防洪牆 */
  function common() {
    const g = tools(S), { C, K, bar, line, disc, rail, boat, poly, done, prism, lamp } = g, DK = C('#5c5047'), SV = C('#cfd4d7'), RD = C('#a3423c'), WL = C('#a9a8a2'), W2 = C('#c3c1b9'), PV = C('#b3aa9d');
    /* 浮動碼頭：深色木棧板、白色鋼桁架頂 */
    const P0 = ec(664, 300), P1 = ec(520, 622), L = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]), ux = (P1[0] - P0[0]) / L, uz = (P1[1] - P0[1]) / L, q = (s, t) => [P0[0] + ux * s - uz * t, P0[1] + uz * s + ux * t];
    bar(q(-8, 0), q(L, 0), 5, .9, .5, DK); for (const t of [-2.3, 2.3]) for (const y of [4.2, 5]) bar(q(-8, t), q(L, t), .14, .14, y, SV); for (let s = -8; s <= L; s += 4.7) { for (const t of [-2.3, 2.3]) { const [x, z] = q(s, t); JNF.obox(K.o, x, 3, z, 1, 0, .22, 4.2, .22, SV) } bar(q(s, -2.3), q(s, 2.3), .12, .12, 5, SV); lamp(...[q(s, 0)].map(([x, z]) => [x, 4.3, z])[0]) }
    line([ec(520, 625), ec(628, 662)], 2.2, .3, 1.1, SV); rail([ec(520, 625), ec(628, 662)], 1.2, SV); const JT = [ec(628, 662), ec(735, 700), ec(702, 748), ec(790, 786)]; line(JT, 5, .5, .75, PV); rail(JT, 1, C('#5b5f63')); line([ec(655, 742), ec(702, 756)], 4, .4, .7, PV);
    /* 停靠的船（空拍當天的船位，船型示意） */
    for (const [x, y, l, w, c, b] of [[655, 268, 15, 5, '#e6e8e8', '#4b555c'], [706, 285, 15, 5, '#dfe6ea', '#5a7f93'], [618, 486, 20, 7.5, '#c5452f', '#7a2c22'], [657, 492, 17, 4.6, '#3f8f5a', '#e4e6e2']]) boat(...ec(x, y), -ux, -uz, l, w, c, b);
    /* 內灣與紅色拱橋 */
    poly([ec(1012, 82), ec(1165, 110), ec(1085, 290), ec(985, 268), ec(985, 180)], .02, .1, C('#4d7690'));
    { const A = [ec(1002, 62), ec(976, 130), ec(966, 190), ec(966, 250), ec(976, 302)]; for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) { const f = (i + k / 5) / 4, h = .5 + Math.sin(Math.PI * f) * 3.4, m = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], a = m(A[i], A[i + 1], k / 5), b = m(A[i], A[i + 1], (k + 1) / 5), d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d, nz = (b[0] - a[0]) / d; bar(a, b, 3.4, .45, h, RD); for (const s of [-1.6, 1.6]) { const o = p => [p[0] + nx * s, p[1] + nz * s]; bar(o(a), o(b), .12, .12, h + 1.3, W2); JNF.obox(K.o, ...[o(a)].map(p => [p[0], h + .7, p[1]])[0], 1, 0, .14, 1.3, .14, W2) } } }
    poly([ec(995, 290), ec(1085, 290), ec(1078, 430), ec(985, 400)], .1, .38, C('#6f8f48'));
    /* 廟：天水宮、延平宮（紅瓦頂，造型示意） */
    for (const [[x, z], a, b, h] of [[ec(1180, 48), 9, 9, 4], [e2(962, 690), 13, 23, 6]]) { const u = [.98, .2]; JNF.obox(K.o, x, h / 2, z, ...u, a, h, b, C('#c9b8a0')); JNF.obox(K.o, x, h + .3, z, ...u, a + 1.6, .6, b + 1.6, C('#a8432e')); JNF.obox(K.o, x, h + 1.3, z, ...u, a * .5, 1.5, b + .8, C('#b5523a')) }
    /* 防洪牆：淡 5 疏散門留開口 */
    for (const P of WALL) { line(P, .8, 6, 3, WL); line(P, 1.3, .35, 6.1, W2); for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12); for (let k = 0; k < n; k++) JNF.obox(K.o, a[0] + (b[0] - a[0]) * k / n, 3, a[1] + (b[1] - a[1]) * k / n, 1, 0, 1.2, 6, 1.2, W2) } }
    for (const p of [e1(906, 745), e1(893, 800)]) JNF.obox(K.o, p[0], 3.6, p[1], 1, 0, 2, 7.2, 2, W2);
    done()
  }
  function before() {
    const g = tools(now), { C, K, bar, line, disc, rail, car, poly, done, lamp } = g, PV = C('#b8afa2'), P2 = C('#9d958a'), AS = C('#6f7276'), GR = C('#6f8f48'), WH = C('#ecebe6'), CT = ['#2f7f86', '#c9682f', '#d3a53a'].map(C), DK = C('#3b3f43');
    /* 廣場、貨櫃市集鋪面、停車格、車道 */
    poly([ec(918, 418), ec(1095, 490), ec(1062, 600), ec(1045, 850), ec(930, 1290), ec(740, 1270), ec(560, 1280), ec(640, 1100), ec(780, 790), ec(850, 600)], .05, .2, PV); for (let i = 0; i < 11; i++) { const t = i / 10; bar(ec(905 - 95 * t, 470 + 270 * t), ec(1060 - 90 * t, 530 + 230 * t), .5, .04, .23, P2) }
    poly([ec(920, 860), ec(1045, 860), ec(945, 1240), ec(850, 1210)], .2, .27, AS); for (let i = 0; i < 17; i++) { const t = i / 16; if (rn(i) < .85) car(...ec(935 - 65 * t, 885 + 320 * t), .97, .24, i * 5 + 1); if (rn(i + 40) < .8) car(...ec(1000 - 62 * t, 885 + 320 * t), .97, .24, i * 3) }
    const u = [-.426, .905];
    for (const [x, y, k] of [[842, 915, 0], [822, 995, 1], [787, 1075, 2]]) { const [a, b] = ec(x, y); JNF.obox(K.o, a, 1.6, b, u[0], u[1], 9.6, 2.8, 4.4, CT[k]); JNF.obox(K.o, a, 3.1, b, u[0], u[1], 9.9, .22, 4.7, WH); JNF.obox(K.o, a - 2.3 * .905, 1.7, b - 2.3 * .426, u[0], u[1], 7.6, 1.5, .3, C('#ffe2a8')); JNF.obox(K.o, a - 3.1 * .905, 2.8, b - 3.1 * .426, u[0], u[1], 8.6, .12, 1.8, DK); for (const s of [-3, 0, 3]) lamp(a + u[0] * s - 3, 2.4, b + u[1] * s - 1.4) }
    for (const [x, y, w] of [[705, 970, 6.6], [673, 1040, 8.6], [640, 1113, 8.6]]) { const [a, b] = ec(x, y), h = w / 2, r = y => [[-h, -h], [h, -h], [h, h], [-h, h]].map(([s, t]) => [Z - (b + u[1] * s + u[0] * t), y, a + u[0] * s - u[1] * t - X]), q = r(3), t = [Z - b, 5.6, a - X]; for (let i = 0; i < 4; i++) { K.tri(q[i], q[(i + 1) % 4], t, WH, [0, 1, 0]); JNF.obox(K.o, q[i][2] + X, 1.6, Z - q[i][0], 1, 0, .14, 2.9, .14, DK) } lamp(a, 2.7, b) }
    for (let i = 0; i < 22; i++) { const [a, b] = ec(745 + rn(i) * 60 - i * 3, 900 + i * 10); disc(a, b, .55, .9, .08, i % 3 ? C('#d9d2c4') : CT[i % 2], 8); JNF.obox(K.o, a, .55, b, 1, 0, .1, .7, .1, DK) }   /* 戶外桌 */
    for (let i = 0; i < 9; i++) { const t = i / 8, [a, b] = ec(800 - 190 * t, 800 + 420 * t); JNF.obox(K.o, a, 2.6, b, 1, 0, .16, 5, .16, DK); lamp(a, 5.1, b); lamp(a, 4.7, b) }
    for (const f of [[[862, 875], [880, 880], [866, 940], [852, 940]], [[840, 965], [860, 965], [845, 1025], [832, 1020]], [[815, 1045], [838, 1045], [826, 1100], [795, 1098]], [[765, 1120], [808, 1122], [745, 1160], [728, 1155]]]) poly(f.map(p => ec(...p)), .1, .38, GR);
    rail(BANK.slice(0, 5), .1, C('#6b6f72')); rail([ec(560, 1275), ec(780, 790)], .2, C('#6b6f72')); rail([ec(790, 760), ec(915, 420)], .2, C('#6b6f72'));
    track(g, '#b5603f', 4.4, 21);
    /* 球場 */
    const ct = (x, y, a, l, w, c, c2, y1 = 0) => { const [p, q] = e2(x, y), k = [Math.cos(a), Math.sin(a)]; JNF.obox(K.o, p, .1 + y1, q, ...k, l, .14, w, c2); JNF.obox(K.o, p, .18 + y1, q, ...k, l * .8, .06, w * .7, c); for (const s of [-.4, 0, .4]) JNF.obox(K.o, p + k[0] * l * s, .22 + y1, q + k[1] * l * s, ...k, .1, .04, w * .7, WH); for (const s of [-.35, .35]) JNF.obox(K.o, p - k[1] * w * s, .22 + y1, q + k[0] * w * s, ...k, l * .8, .04, .1, WH) }, A = 1.75;
    ct(906, 455, A, 33, 21, C('#5f8f84'), C('#7f9f72')); ct(890, 514, A, 26, 24, C('#7d8583'), C('#8f9690')); ct(829, 640, A, 28, 15, C('#2f6fb0'), C('#3c7a8f')); ct(870, 650, A, 28, 15, C('#2f6fb0'), C('#3c7a8f'));
    /* 停車場與垃圾車、遊覽車 */
    poly([[758, 945], [895, 985], [868, 1090], [818, 1200], [700, 1190]].map(p => e2(...p)), .05, .16, AS); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) if (rn(r * 20 + i) < .7) car(...e2(815 - r * 13 + i * 8.5, 975 + r * 34 + i * 2.6), .2, .98, r * 7 + i);
    for (const [x, y, n] of [[741, 1112, 9], [700, 1150, 6], [728, 1182, 7]]) for (let i = 0; i < n; i++) { const [a, b] = e2(x + i * 5.6, y + i * 1.6); JNF.obox(K.o, a, 1.7, b, .25, .97, 10, 2.8, 2.4, WH) }
    /* 沿岸步道 */
    line([[770, 690], [748, 760], [724, 830], [690, 930], [655, 1000], [625, 1080], [595, 1165], [562, 1280], [540, 1390]].map(p => e2(...p)), 3.4, .1, .12, C('#b9ab98')); line([[596, 1165], [665, 1195], [690, 1190]].map(p => e2(...p)), 2.6, .1, .12, C('#b9ab98')); line([[815, 525], [790, 600], [772, 690]].map(p => e2(...p)), 5, .1, .12, C('#b09d8c')); line([ec(560, 1280), e2(925, 330), e2(870, 440), e2(815, 525)], 6, .1, .12, PV);
    done()
  }
  function after() {
    const g = tools(fut), { C, K, bar, line, disc, rail, poly, done, lamp, car } = g, W1 = C('#e6e4df'), W2 = C('#bdb9b3'), OR = C('#dd5a2b'), YL = C('#e6c63f'), AS = C('#8a8c8e'), GR = C('#7fa04e'), G2 = C('#6b8d45'), TL = C('#2f8f88'), DK = C('#3b3f43'), ST = C('#d9d8d4');
    const OUT = [[0, 345], [250, 450], [470, 535], [780, 650], [955, 712], [1130, 768], [1520, 915]], INN = [[150, 362], [320, 384], [326, 308], [430, 322], [490, 395], [600, 420], [720, 440], [770, 560], [880, 605], [1180, 745], [1380, 835], [1520, 870]], q = (x, s) => pl(x, s ? at(INN, x) : at(OUT, x));
    /* 外推的廣場與水岸廊道：垂直河岸的條紋鋪面 */
    for (let x = 150, i = 0; x < 1520; x += 9, i++) { const a = x, b = Math.min(1520, x + 9), c = rn(i * 3) < .36 ? W2 : W1; poly([q(a, 0), q(b, 0), q(b, 1), q(a, 1)], -1.4, .62, c) }
    poly([pl(955, 700), pl(990, 772), pl(1055, 755), pl(1130, 760), pl(1130, 720)], -1.4, .62, W1);
    const E = []; for (let x = 150; x <= 1520; x += 34) E.push(q(x, 0)); E.push(q(1520, 0)); rail(E.filter((_, i) => i < 9), .62, C('#8a6a4a')); rail(E.filter((_, i) => i > 10), .62, C('#8a6a4a'));
    for (const [x, y, r] of [[357, 365, 4], [593, 466, 4], [660, 483, 5], [669, 539, 2.6], [865, 640, 2.4], [936, 668, 3.4], [1013, 716, 3.4], [1131, 729, 4], [1275, 693, 11], [1575, 632, 8]]) disc(...pl(x, y), r, .5, .18, OR); for (const [x, y, r] of [[330, 370, 3], [826, 616, 3.2], [1076, 734, 2.6], [1008, 758, 5], [1330, 712, 5], [1713, 760, 4]]) disc(...pl(x, y), r, .5, .17, YL);
    line([[352, 318], [430, 330], [490, 396], [720, 438], [782, 562], [900, 610], [1180, 745], [1400, 835], [1520, 872], [1790, 920]].map(p => pl(...p)), 4, .12, .66, AS);   /* 自行車道 */
    for (const x of [551, 591, 630]) { const [a, b] = pl(x, 424 + (x - 551) * .2); for (const [s, t] of [[-3.4, -2], [3.4, -2], [3.4, 2], [-3.4, 2]]) JNF.obox(K.o, a + t, 2.1, b + s, 1, 0, .18, 3, .18, DK); JNF.obox(K.o, a, 3.7, b, .2, .98, 9, .3, 5.4, TL); JNF.obox(K.o, a, 1.9, b, .2, .98, 7, 2.6, 2.6, W1); lamp(a - 2, 2.8, b) }   /* 棚架下的市集 */
    poly([[500, 330], [700, 378], [690, 425], [500, 385]].map(p => pl(...p)), .05, .22, C('#6f7276')); for (let i = 0; i < 16; i++) car(...pl(528 + i * 9.6, 378 + i * 2.4), .99, .1, i * 5);
    /* 廟埕廣場、線性廣場、草坪 */
    poly([[720, 395], [945, 440], [905, 600], [790, 545], [735, 450]].map(p => pl(...p)), .05, .3, W1); for (let i = 0; i < 16; i++) { const x = 950 + i * 21; poly([[x, 452 + i * 3], [x + 21, 455 + i * 3], [x + 15, 586 + i], [x - 6, 584 + i]].map(p => pl(...p)), .05, .3, i & 1 ? W2 : W1) }
    poly([[925, 615], [1010, 580], [1150, 610], [1190, 725], [1080, 690]].map(p => pl(...p)), .05, .42, GR); poly([[1255, 745], [1330, 680], [1440, 675], [1400, 800], [1320, 780]].map(p => pl(...p)), .05, .42, GR);
    const cT = (x, y, a, l, w, c) => { const [p, r] = pl(x, y), k = [Math.cos(a), Math.sin(a)]; JNF.obox(K.o, p, .3, r, ...k, l, .3, w, C('#8d5c58')); JNF.obox(K.o, p, .47, r, ...k, l * .84, .08, w * .8, c); for (const s of [-.42, 0, .42]) JNF.obox(K.o, p + k[0] * l * s, .53, r + k[1] * l * s, ...k, .1, .04, w * .8, W1) }; cT(1225, 665, .1, 24, 18, C('#3f8f56'));
    track(g, '#e6c63f', 2.4, 19);
    for (const [x, y, w] of [[1170, 560, 8], [1200, 562, 6], [1060, 572, 6], [1485, 610, 8]]) { const [a, b] = pl(x, y); JNF.obox(K.o, a, 3.4, b, .2, .98, w, .3, w, TL); for (const s of [-1, 1]) for (const t of [-1, 1]) JNF.obox(K.o, a + s * w * .4, 1.7, b + t * w * .4, 1, 0, .2, 3.2, .2, DK) }
    /* 運動場：網球、籃球集中到原停車場 */
    poly([[758, 945], [895, 985], [868, 1090], [818, 1200], [700, 1190]].map(p => e2(...p)), .05, .16, W1); for (const [x, y, c] of [[785, 985, '#b0573f'], [820, 995, '#b0573f'], [855, 1005, '#b0573f'], [760, 1050, '#5f9fc4'], [800, 1062, '#5f9fc4']]) { const [a, b] = e2(x, y), k = [-.2, .98]; JNF.obox(K.o, a, .25, b, ...k, 28, .16, 15.5, C(c)); JNF.obox(K.o, a, .35, b, ...k, .12, .05, 15, W1); for (const s of [-1, 1]) for (const t of [-1, 1]) t === 1 ? JNF.obox(K.o, a + k[0] * 12.6 * s, .35, b + k[1] * 12.6 * s, ...k, .12, .05, 12, W1) : JNF.obox(K.o, a - k[1] * 6 * s, .35, b + k[0] * 6 * s, ...k, 25, .05, .12, W1) }
    /* 玉泉公園跨堤通廊：堤內電梯、跨過環河北路，接堤外平台與階梯 */
    { const A = e2(905, 1482), B = e2(845, 1425), D = e2(700, 1295), F = e2(655, 1262), y = 6.9; for (const [a, b] of [[A, B], [B, D]]) { bar(a, b, 4.6, .6, y, ST); const d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d * 2.2, nz = (b[0] - a[0]) / d * 2.2; for (const s of [-1, 1]) rail([[a[0] + nx * s, a[1] + nz * s], [b[0] + nx * s, b[1] + nz * s]], y + .3, C('#7d8489')); for (let t = .1; t < 1; t += .27) JNF.obox(K.o, a[0] + (b[0] - a[0]) * t, y / 2, a[1] + (b[1] - a[1]) * t, 1, 0, .7, y, .7, ST) }
      for (const p of [A, D]) { JNF.obox(K.o, p[0] + 3.6, 5.2, p[1] - 3.4, .8, .6, 3, 10.4, 3, C('#9fb4be')); JNF.obox(K.o, p[0] + 3.6, 10.6, p[1] - 3.4, .8, .6, 3.6, .4, 3.6, W1) }
      const dx = F[0] - D[0], dz = F[1] - D[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L; JNF.obox(K.o, D[0] + ux * 9, y, D[1] + uz * 9, ux, uz, 20, .6, 14, ST); for (const s of [-1, 1]) for (const t of [2, 16]) JNF.obox(K.o, D[0] + ux * t - uz * 5 * s, y / 2, D[1] + uz * t + ux * 5 * s, ux, uz, .8, y, .8, ST); for (let i = 0; i < 20; i++) JNF.obox(K.o, D[0] + ux * (19.5 + i * .75), y - .1 - i * .34, D[1] + uz * (19.5 + i * .75), ux, uz, .8, .4, 9, W2);
      rail([[D[0] - uz * 7, D[1] + ux * 7], [D[0] + ux * 19 - uz * 7, D[1] + uz * 19 + ux * 7]], y + .3, C('#7d8489')); rail([[D[0] + uz * 7, D[1] - ux * 7], [D[0] + ux * 19 + uz * 7, D[1] + uz * 19 - ux * 7]], y + .3, C('#7d8489'))
      line([[650, 1258], [636, 1238], [600, 1190], [585, 1150]].map(p => e2(...p)), 6, .1, .14, W1) }
    line([[815, 525], [772, 690], [748, 760], [724, 830], [690, 930], [655, 1000], [625, 1080], [595, 1165], [562, 1280], [540, 1390]].map(p => e2(...p)), 6, .1, .13, W1);
    done()
  }
  /* 樹：空拍圖上的樹林範圍，株數與樹高是示意 */
  function trees() {
    const Q = [], inP = (f, x, z) => JNF.within(f.flat(), x, z), fill = (f, n, k, m = 4.4) => { const xs = f.map(p => p[0]), zs = f.map(p => p[1]), a = Math.min(...xs), b = Math.min(...zs), w = Math.max(...xs) - a, h = Math.max(...zs) - b; for (let i = 0, c = 0; i < n * 14 && c < n; i++) { const x = a + rn(k + i * 2.17) * w, z = b + rn(k + i * 3.31 + 7) * h; if (inP(f, x, z) && !Q.some(q => Math.hypot(q[0] - x, q[1] - z) < m)) { Q.push([x, z]); c++ } } };
    fill([[715, 1010], [825, 1000], [832, 1060], [800, 1190], [765, 1330], [722, 1400], [655, 1420], [650, 1320], [705, 1240], [655, 1165], [650, 1130]].map(p => e1(...p)), 150, 11, 3.8);
    fill([[888, 715], [985, 745], [962, 830], [945, 930], [905, 950], [850, 905], [870, 830]].map(p => e2(...p)), 52, 400, 4.2);
    for (const [x, y] of [[770, 725], [745, 785], [718, 950], [706, 975], [692, 1030], [700, 1055], [680, 1075], [640, 1130], [655, 1150], [668, 1168], [612, 1115], [586, 1178], [606, 1275], [628, 1292], [600, 1300], [740, 905], [768, 912], [798, 920], [826, 912], [842, 560], [852, 598], [800, 628], [574, 1370], [570, 1395], [585, 1410]]) Q.push(e2(x, y));
    for (const [x, y] of [[872, 485], [890, 500], [866, 520], [885, 530], [905, 520], [858, 545], [880, 552], [900, 548], [855, 575], [828, 672], [832, 692], [842, 845]]) Q.push(e1(x, y));
    const n = Q.length, G = [crownGeo('round'), crownGeo('far')], cr = G.map((g, k) => new T.InstancedMesh(g, LEAFV, Math.ceil(n / 2) + (k ? 0 : 0))), tk = new T.InstancedMesh(new T.CylinderGeometry(.16, .28, 1, 5), M.trunk, n), o = new T.Object3D(), c = new T.Color(), cnt = [0, 0];
    Q.forEach(([x, z], i) => { const s = 3.1 + rn(i + 900) * 2.3, h = 3.4 + rn(i + 300) * 2.6, k = i & 1; o.position.set(x, h / 2, z); o.rotation.set(0, 0, 0); o.scale.set(1.2, h + 1, 1.2); o.updateMatrix(); tk.setMatrixAt(i, o.matrix); o.position.y = h + s * .55; o.rotation.y = rn(i) * 6; o.scale.set(s, s * .95, s); o.updateMatrix(); cr[k].setMatrixAt(cnt[k], o.matrix); c.setHSL(.25 + rn(i + 50) * .07, .3 + rn(i + 60) * .15, .22 + rn(i + 80) * .1).convertSRGBToLinear(); cr[k].setColorAt(cnt[k]++, c) });
    cr.forEach((m, k) => { m.count = cnt[k]; m.castShadow = true; S.add(m) }); S.add(tk)
  }
  const old = (x, z) => Math.hypot(x - 3070, z + 2154) < 18 || Math.hypot(x - 3185, z + 2577) < 28;   /* 單獨畫的廟、卡在防洪牆上的方塊 */
  function build() {
    common(); before(); after(); trees(); S.add(now, fut);
    LMK.push({ name: '大稻埕碼頭', x: 3100, z: -2470, top: 12, y0: .01, r: 70, a: '大稻埕河濱 延平河濱公園 貨櫃市集 PIER5 五號水門 淡5 玉泉公園 跨堤橋 民生西路 大同區', va: -1.95, vd: 230, ch: 150, alt })
  }
  return { old, build, alt }
})();
