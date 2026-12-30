/* 舊西門（寶慶路、衡陽路與中華路口）的今天（Sean 2026/12/30：「舊西門附近的現況更新一下」，附現場照片）。
   一般模式（js/fc-north.js FC.home）和時間軸共用這一份；歷史年代不動，換裝以前的大樓仍是原本的素色樓體。
   依據：Sean 2026/12/30 的照片（外牆、招牌、出口、鋪面、矮柱）；輪廓與樓高＝都發局 LoD1（data/cityfc.js）；
   德立莊＝原力霸百貨，1981 年（實價登錄，data/cityyr.js），2015 年整修完成；oaní＝寶慶路 69 號，1971 年的大樓，2025/12/8 開幕。
   示意：弧形玻璃大樓的完工年（畫 1995）、窗與格柵的數量、廣告畫面（只畫色塊和招牌字，不照抄廣告）、出口與紅色鋼架的尺寸、照片沒拍到的背面、矮柱數量 */
FC.XM = {
  tower: [[-428.5, -167.5], [-437.5, -148], [-439, -132], [-438.5, -126.5], [-436, -113.4], [-431.5, -108], [-427, -104], [-425, -112], [-421, -111], [-418, -121.5], [-422, -122.5], [-414, -154], [-415.5, -164]],
  mid: [[-398, -154.5], [-414, -107.5], [-420, -107], [-419.5, -96], [-415, -93.5], [-376, -95.5], [-371, -95.5], [-364, -103], [-353, -143.5], [-356.5, -148]],
  south: [[[[-437.5, -43.5], [-456, -43], [-464.5, -40], [-474, -5.5], [-454, -.5], [-452, -8.5], [-449, -7.5], [-446.5, -17], [-449.5, -18], [-445.5, -33], [-440.5, -31.5]], 48, '#c4baac']],
  oani: [[-372.5, -78], [-414.5, -76], [-419, -71.5], [-421.5, -63.5], [-419, -58], [-381, -43.5], [-377, -46], [-369.5, -74]]
};
/* 牆面座標：a 是從外面看的左端、b 是右端；u 往右、v 往外 */
FC.xmWall = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, f = (u, y, v) => [a[0] + dx * u - dz * v, y, a[1] + dz * u + dx * v]; f.L = L; return f };
FC.ximen = Q => {
  const B = Q || new FC.Batch(), C = GY.col, F = FC.F, X = FC.XM, W = FC.xmWall;
  const cen = p => p.reduce((s, a) => [s[0] + a[0] / p.length, s[1] + a[1] / p.length], [0, 0]), inset = (p, k) => { const c = cen(p); return p.map(v => [c[0] + (v[0] - c[0]) * k, c[1] + (v[1] - c[1]) * k]) };
  /* 逐面走一圈，左右順序固定成「從外面看」 */
  const walls = (p, fn) => { const c = cen(p); let s = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1] }); p.forEach((a, i) => { const b = p[(i + 1) % p.length]; fn(s > 0 ? W(b, a) : W(a, b), i) }) };
  const old = (p, h, col, y0, y1) => { B.E = F(y0, y1); B.prism(p, 0, h, C(col)); B.g = .28; walls(p, f => { if (f.L > 6) for (let y = 1.6; y < h - 1.8; y += 3.6) B.box(f, f.L / 2, .08, y, f.L * .88, .1, 1.6, C('#546670')) }); B.g = 0 };

  /* ---------- 弧形玻璃＋白色方格牆的大樓 ---------- */
  {
    const WT = C('#e3e5e4'), W2 = C('#c3c8c8'), GL = C('#48676a'), GL2 = C('#35504f'), RL = C('#aebbbb'), G2 = C('#b6babb'); B.E = F(1995);
    B.prism(X.tower, 9, 56, WT, G2); B.prism(inset(X.tower, .9), 0, 9, C('#59686b')); B.prism(inset(X.tower, .5), 65, 5, G2);
    walls(X.tower, f => { if (f.L < 4) return; for (let y = 12; y < 64; y += 3.5) B.box(f, f.L / 2, .05, y, f.L - .1, .1, .12, W2); for (let u = 1.6; u < f.L - .6; u += 2.4) B.box(f, u, .05, 9.2, .1, .1, 55.6, W2) });
    /* 朝中山堂的北面、東面：每層一扇小窗，中間一道內凹的窗（2023 年中山堂正面照片左後方看得到；每層高度與位置是示意） */
    walls(X.tower, f => { const a = f(0, 0, 0), b = f(0, 0, 1); if (f.L < 9 || b[0] - a[0] < .3 && b[2] - a[2] > -.3) return; B.g = .3; for (let y = 12.4; y < 62; y += 3.5) { for (const u of f.L > 20 ? [1.9, f.L - 1.9] : [1.9]) B.box(f, u, .16, y, 1.5, .3, 1.1, C('#4b5b62')); for (const k of f.L > 20 ? [.36, .66] : [.62]) { B.box(f, f.L * k, .16, y - .5, 2.6, .3, 2.2, C('#39464b')); B.box(f, f.L * k, .24, y - .75, 2.8, .46, .3, C('#cfd2d1')) } } B.g = 0 });
    /* 圓筒玻璃：每層一圈淺色樓板與欄杆 */
    const o = GY.world, cy = (y, r, h, c) => B.cyl((u, yy, v) => o(-438.4 + u, yy, -119.6 + v), 0, 0, y, r, r, h, c, 24); B.g = .35; cy(9, 7, 61, GL); B.g = 0; for (let y = 9; y < 71; y += 4.1) { cy(y, 7.35, .55, RL); cy(y + 1.35, 7.2, .1, RL) } cy(70, 7.4, 1.6, W2);
    for (let i = 0; i < 12; i++) { const A = i / 12 * 6.283; B.box(o, -438.4 + Math.cos(A) * 7.1, -119.6 + Math.sin(A) * 7.1, 9.2, .22, .22, 61, GL2) }
    cy(0, 6.2, 9, C('#4b5d60')); for (const [x, z] of [[-436.4, -112.2], [-431.8, -107.3], [-427.4, -104.2], [-443.6, -115.4], [-445, -121]]) B.cyl(o, x, z, 0, .75, .75, 9.1, WT, 12);
  }

  /* ---------- 德立莊、海霸王（原力霸百貨） ---------- */
  old(X.mid, 50, '#b3b1ab', 1981, 2015);
  {
    const BK = C('#1b1d20'), B2 = C('#2b2e32'), FN = C('#3d4146'), WN = [C('#6b5a3f'), C('#4a4f54'), C('#33383d'), C('#8a7550')], r = GY.rand(69); B.E = F(2015);
    B.prism(X.mid, 0, 52, BK, C('#5a5d60')); B.prism(inset(X.mid, .62), 52, 5, B2, C('#6a6d70')); for (const [x, z, a, b] of [[-392, -122, 9, 6], [-378, -112, 7, 7]]) B.box(GY.world, x, z, 57, a, b, 2.6, C('#83878a'));
    walls(X.mid, (f, i) => {
      const L = f.L; if (L < 8) { B.box(f, L / 2, .06, 47.6, L, .12, 4.2, B2); return }
      /* 直條格柵與琥珀色窗；頂上一圈較深的金屬格柵 */
      for (let y = 9; y < 46; y += 3.35) for (let u = 1; u < L - 1; u += 1.5) if (r() < .72) { B.g = r() < .4 ? .55 : 0; B.box(f, u, .06, y + .3, .62, .12, 2.5, WN[Math.floor(r() * 4)]) } B.g = 0;
      for (let u = .3; u < L; u += 1.5) B.box(f, u, .22, 8.6, .16, .44, 38.4, FN);
      for (let u = .3; u < L; u += .75) B.box(f, u, .2, 47.4, .12, .4, 5.2, FN);
      B.box(f, L / 2, .3, 46.9, L, .6, .4, C('#50555a')); B.box(f, L / 2, .5, 7.6, L, 1, .7, C('#34373a'));
      if (i === 4 || i === 5) { B.g = .7; for (let u = 2; u < L - 1; u += 4) B.box(f, u, .1, .4, 3, .16, 3.6, C('#8c8372')); B.g = 0 }
    });
  }

  /* ---------- oaní（寶慶路 69 號） ---------- */
  old(X.oani, 27, '#c4baac', 1971, 2025.4);
  {
    const BK = C('#20252b'), GL = C('#2c343d'), G2 = C('#3a4550'), MU = C('#11151a'), ST = C('#4a4641'), GN = C('#2f5a45'), WH = C('#e8e6de'), LV = C('#2a2c2f'), r = GY.rand(8); B.E = F(2025.4);
    B.prism(X.oani, 0, 27.4, BK, C('#55585b')); B.prism(inset(X.oani, .55), 27.4, 2.4, C('#4b4e51'), C('#6b6e70'));
    walls(X.oani, f => {
      const L = f.L, n = Math.max(1, Math.round(L / 2.1)), w = L / n;
      for (let y = 6.2; y < 22; y += 2.68) for (let k = 0; k < n; k++) { B.g = r() < .3 ? .5 : 0; B.box(f, (k + .5) * w, .05, y + .12, w - .16, .1, 2.42, r() < .5 ? GL : G2) } B.g = 0;
      for (let y = 6.1; y < 23; y += 2.68) B.box(f, L / 2, .12, y, L, .24, .14, MU);
      /* 頂上的橫條百葉 */ for (let y = 22.8; y < 27.4; y += .46) B.box(f, L / 2, .2, y, L + .1, .4, .2, LV);
      /* 一樓：石柱、玻璃店面、綠色招牌帶與白色斜紋 */
      B.g = .8; for (let k = 0; k < n; k++) B.box(f, (k + .5) * w, .06, .5, w * .8, .12, 3.3, C('#7d7564')); B.g = 0; for (let k = 0; k <= n; k += 2) B.box(f, Math.min(L - .3, Math.max(.3, k * w)), .2, 0, .75, .4, 4.2, ST);
      B.box(f, L / 2, .45, 4.1, L + .2, .9, 1.35, GN); if (L > 5) for (let k = 0; k < 6; k++) { const u = .5 + k * .32; B.quad(f(u, 4.45, .96), f(u + .14, 4.45, .96), f(u + .34, 5, .96), f(u + .2, 5, .96), WH) }
    });
  }

  /* ---------- 捷運西門站 4 號出口：米黃色牆、圓角屋簷、綠玻璃 ---------- */
  {
    B.E = F(1999.9); const f = W([-449, -96.2], [-424.5, -90.2]), L = f.L, CR = C('#e6dcb4'), C2 = C('#cfc59d'), GL = C('#5f7a6c'), P = [[0, 0], [0, 3.1], [-.25, 3.7], [-.9, 4.15], [-1.8, 4.3], [-5.6, 4.3], [-6, 3.6], [-6, 0]];
    for (let i = 0; i < P.length - 1; i++) B.quad(f(0, P[i][1], P[i][0]), f(L, P[i][1], P[i][0]), f(L, P[i + 1][1], P[i + 1][0]), f(0, P[i + 1][1], P[i + 1][0]), i > 4 ? C2 : CR);
    for (const u of [0, L]) for (let i = 1; i < P.length - 1; i++) B.tri(f(u, P[0][1], P[0][0]), f(u, P[i][1], P[i][0]), f(u, P[i + 1][1], P[i + 1][0]), CR);
    B.g = .6; for (let u = 9; u < L - 1; u += 2.1) B.box(f, u, .05, .9, 1.9, .1, 2, GL); B.g = 0; for (let u = 1.2; u < L; u += 2.1) { B.box(f, u, .07, 0, .12, .14, 3.1, C2); B.box(f, u, -2.6, 4.3, .12, 5, .06, C2) }
    B.box(f, 4.4, .06, .1, 2.6, .12, 2.6, C('#8b8d88'));
    /* 紅色與灰色斜立的鋼架 */ B.E = F(1999.9); const r = GY.rand(4); for (let i = 0; i < 11; i++) { const x = -455 + i * .95, z = -101 - (i % 3) * 1.3, h = 5 + r() * 4.5, t = (r() - .5) * 1.6, c = C(i % 3 === 1 ? '#8b8f90' : '#a5482f'), p = (q, y, w) => [x + t * y / h + q * .17, y, z + w * .17]; for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) B.quad(p(a[0], 0, a[1]), p(b[0], 0, b[1]), p(b[0], h, b[1]), p(a[0], h, a[1]), c); if (i < 10 && i % 2 === 0) B.box(GY.world, x + 1, z, h * .62, 2.6, .24, .24, C('#a5482f')) }
  }

  /* ---------- 寶慶路南側的人行廣場：石板鋪面、導盲磚、黑黃頂矮柱 ---------- */
  {
    B.E = F(2002); const R = [[-471, -61.8], [-455.5, -58.2], [-446.5, -56], [-434, -48.6], [-423.5, -42.4]], S = [[-437.5, -42.2], [-456, -42.7], [-464.5, -39.7], [-467.6, -29]], PV = C('#a99a8a');
    B.poly([...R, ...S], .74, PV); const edge = R;
    for (let i = 0; i < edge.length - 1; i++) { const f = W(edge[i], edge[i + 1]); B.box(f, f.L / 2, -.2, .2, f.L, .4, .6, C('#c4c0b6')); B.box(f, f.L / 2, -1.9, .72, f.L, .6, .06, C('#d8d5ca')); for (let u = .6; u < f.L; u += 2.3) { B.cyl(f, u, -.95, .5, .23, .17, .62, C('#6f6a62'), 8); B.cyl(f, u, -.95, 1.12, .18, .18, .1, C('#d9a52a'), 8); B.cyl(f, u, -.95, 1.22, .18, .16, .1, C('#24262a'), 8) } }
    /* 路名牌與號誌桿（照片中央） */
    const f = W([-456, -56.6], [-446, -54.2]), GR = C('#7e8486'); B.cyl(f, 0, 0, .5, .16, .13, 8.4, GR, 8); B.box(f, -3, 0, 7.3, 6, .14, .16, GR); B.box(f, -6, 0, 6.8, 1.5, .4, .5, C('#1f6b4c')); for (let k = 0; k < 4; k++) B.box(f, 0, 0, 1.7 + k * .5, .36, .36, .25, C(k % 2 ? '#d9a52a' : '#24262a')); B.box(f, .25, .2, 5.3, .55, .06, 2.4, C('#1f7a55'));
    /* 雙臂路燈 */ for (const [x, z] of [[-441, -51.4], [-429, -44.6], [-463, -45]]) { const g = GY.frame(x, z, .5); B.cyl(g, 0, 0, .5, .11, .08, 8, C('#c9cdcf'), 8); for (const s of [-1, 1]) { B.box(g, s * .9, 0, 8.3, 1.8, .1, .1, C('#c9cdcf')); B.g = 1; B.box(g, s * 1.9, 0, 8.24, .7, .26, .12, C('#f0ead8')); B.g = 0 } }
  }
  /* 廣場上的樓梯口：官方資料是 4 m 高的一塊，照片裡看過去是空的，只有右緣一段深色矮欄杆，所以只畫欄杆 */
  B.E = F(1999.9); { const q = [[-452, -48.6], [-438, -45.4], [-437, -49.6], [-451, -53]]; B.poly(q, .82, C('#4a4c4e')); q.forEach((a, i) => { if (i === 1) return; const f = W(a, q[(i + 1) % 4]); B.box(f, f.L / 2, 0, .5, f.L, .25, 1.15, C('#3b3e42')); B.box(f, f.L / 2, 0, 1.65, f.L, .4, .1, C('#8b8f92')) }) }
  /* 一般模式的粗略方塊會蓋到廣場：路口南側那棟大樓改用實測輪廓（時間軸本來就是） */
  if (Q) for (const [p, h, c] of FC.XM.south) old(p, h, c, 1975, 2099);
  if (!Q) B.done([FC.root, FC.today]);
};

/* 招牌字：一張圖放全部招牌，每塊招牌取其中一格。timeline＝時間軸（跟著年代出現） */
FC.ximenSigns = (targets, timeline) => {
  const X = FC.XM, W = FC.xmWall, S = 1024, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = cv.height = S;
  const zh = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', se = 'Georgia,"Times New Roman",serif', tx = (t, x, y, f, c, w) => { g.font = f; g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y, w) }, bg = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h) };
  /* 大廣告：餐點色塊＋海霸王 */
  bg(0, 0, 400, 760, '#a8281f'); { const gr = g.createLinearGradient(0, 0, 0, 760); gr.addColorStop(0, '#b4261f'); gr.addColorStop(.62, '#8f1d1b'); gr.addColorStop(.66, '#e0b36a'); gr.addColorStop(1, '#cf9550'); g.fillStyle = gr; g.fillRect(0, 0, 400, 760) }
  for (const [x, y, r, c] of [[90, 90, 82, '#c65a2c'], [270, 130, 92, '#d98a3d'], [100, 270, 88, '#b8452c'], [290, 330, 105, '#d8b66a'], [110, 430, 70, '#d9a45a'], [385, 60, 60, '#c97a3a']]) { for (const [k, q] of [[1, '#f1ece2'], [.84, c], [.42, '#e9c98a']]) { g.fillStyle = q; g.beginPath(); g.arc(x, y, r * k, 0, 6.3); g.fill() } }
  tx('海霸王', 200, 585, 'bold 104px ' + zh, '#7d1512'); tx('年菜外帶', 200, 690, 'bold 74px ' + zh, '#7d1512');
  /* 德立莊直牌 */
  bg(420, 0, 400, 300, '#17191c'); tx('MIDTOWN', 620, 50, '58px ' + se, '#f3f1ea'); tx('RICHARDSON', 620, 96, '28px ' + se, '#f3f1ea'); tx('德立莊', 620, 168, '56px ' + zh, '#f3f1ea'); tx('海霸王', 620, 248, '56px ' + zh, '#f3f1ea');
  /* 德立莊頂樓橫字 */
  bg(420, 310, 600, 110, '#1c1e21'); tx('MIDTOWN', 580, 366, '62px ' + se, '#ffffff'); tx('RICHARDSON', 860, 370, '40px ' + se, '#ffffff');
  /* oaní */
  bg(420, 430, 400, 150, '#26282b'); tx('oaní', 620, 500, '132px ' + se, '#ffffff');
  /* LED 牆 */
  bg(420, 590, 400, 250, '#38434a'); { const gr = g.createLinearGradient(0, 590, 0, 840); gr.addColorStop(0, '#7a4fd0'); gr.addColorStop(.2, '#2f55d8'); gr.addColorStop(.45, '#59b9d8'); gr.addColorStop(.62, '#a4dc3a'); gr.addColorStop(.85, '#3b62d6'); gr.addColorStop(1, '#6b48c4'); g.fillStyle = gr; g.fillRect(650, 590, 170, 250); g.fillStyle = '#b6e62e'; g.beginPath(); g.ellipse(745, 730, 46, 80, .3, 0, 6.3); g.fill() } tx('oaní', 535, 720, '38px ' + se, '#e6ecee'); g.fillStyle = 'rgba(20,28,34,.35)'; for (let x = 420; x < 820; x += 20) g.fillRect(x, 590, 1.5, 250); for (let y = 590; y < 840; y += 20) g.fillRect(420, y, 400, 1.5);
  /* 4 號出口 */
  bg(840, 440, 160, 160, '#f0b81e'); tx('4', 920, 530, 'bold 130px ' + zh, '#22242a');
  /* 店面綠帶、路名 */
  bg(420, 850, 400, 60, '#2f5a45'); tx('BREAD, ESPRESSO &    oaní', 620, 882, '28px ' + se, '#f2f0e8'); bg(840, 620, 90, 390, '#1f7a55'); '寶慶路'.split('').forEach((c, i) => tx(c, 885, 690 + i * 96, 'bold 66px ' + zh, '#ffffff'));
  const map = new T.CanvasTexture(cv); map.encoding = T.sRGBEncoding; map.anisotropy = 16;
  const P = [], U = [], E = [], I = [];
  /* 牆 f 上從 u0 到 u1、y0 到 y1，取圖中 x,y,w,h；k＝離牆多遠；一片招牌可以跨轉角，分成幾段 */
  const put = (f, u0, u1, y0, y1, k, [x, y, w, h], e) => { const n = P.length / 3; for (const [u, yy, a, b] of [[u0, y0, 0, 1], [u1, y0, 1, 1], [u1, y1, 1, 0], [u0, y1, 0, 0]]) { P.push(...f(u, yy, k)); U.push((x + a * w) / S, 1 - (y + b * h) / S); E.push(e[0], e[1], .95) } I.push(n, n + 1, n + 2, n, n + 2, n + 3) };
  const m = X.mid, o = X.oani, eM = FC.F(2015), eO = FC.F(2025.6), eX = FC.F(1999.9), w1 = W(m[2], m[3]), w2 = W(m[3], m[4]), wS = W(m[4], m[5]), o1 = W(o[2], o[3]), o2 = W(o[3], o[4]), oS = W(o[4], o[5]), ex = W([-449, -96.2], [-424.5, -90.2]), pole = W([-456, -56.6], [-446, -54.2]);
  const a = w1.L, b = w2.L, t = a / (a + b); put(w1, 0, a + .3, 15.5, 44.5, .55, [0, 0, 400 * t, 760], eM); put(w2, -.3, b, 15.5, 44.5, .55, [400 * t, 0, 400 * (1 - t), 760], eM); put(w1, 1, a - .4, 8.4, 15, .6, [420, 0, 400, 300], eM);
  put(wS, 1.5, 23, 47.7, 51.6, .62, [420, 310, 600, 110], eM);
  put(o1, 1.2, 7.4, 23.4, 26, .62, [420, 430, 400, 150], eO); { const L = o1.L, q = 3, k = L / (L + q); put(o1, .3, L + .14, 8.8, 16.8, .4, [420, 590, 400 * k, 250], eO); put(o2, -.14, q, 8.8, 16.8, .4, [420 + 400 * k, 590, 400 * (1 - k), 250], eO) } put(oS, 6, 15, 4.15, 5.4, 1.0, [420, 850, 400, 60], eO); put(o1, .6, 7.6, 4.2, 5.35, 1.0, [420, 850, 400, 60], eO);
  put(ex, 6.4, 8.2, 2, 3.8, .3, [840, 440, 160, 160], eX); put(pole, -.03, .53, 5.3, 7.7, .27, [840, 620, 90, 390], FC.F(2002));
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeVertexNormals(); let mt;
  if (timeline) { geo.setAttribute('color', new T.BufferAttribute(new Float32Array(P.length).fill(1), 3)); geo.setAttribute('aE', new T.Float32BufferAttribute(E, 3)); mt = GY.patch(new T.MeshStandardMaterial({ map, vertexColors: true, roughness: .5, side: T.DoubleSide }), FC.uE); mt.customProgramCacheKey = () => 'gyXimen' }
  else { mt = new T.MeshStandardMaterial({ map, roughness: .5, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0, side: T.DoubleSide }); nightMats.push(mt); if (night) mt.emissiveIntensity = .85 }
  for (const d of targets) { const q = new T.Mesh(geo, mt); q.name = 'fc-ximen-signs'; d.add(q) }
};
