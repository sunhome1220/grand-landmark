/* ---------- 桂林路量販店、小南門周邊（Sean 2027/1/1 傳實景照） ----------
   位置、輪廓、樓高：臺北市都發局 114 年 LoD1 建物模型；延平南路東側的紅褐大樓用 OpenStreetMap 輪廓，高度由照片反推（約 ±3 m）。
   外觀：照片拍到的面（量販店東面、兩棟大樓的南面與東面）照實景；拍不到的面照看得到的面推估。看板只寫行業，不放店名和建案名。
   施工中的大樓：外層鷹架、藍色帆布到 8 樓、以上是深色網；舊屋原本是 1 至 7 樓的房子，案名沒有查到，完工外觀沒有資料，所以完工後只畫素色輪廓。 */
const STKIT = (() => {
  /* 一面牆：從 (ax,az) 往 (bx,bz)，s＝外側在行進方向的右手邊(1)或左手邊(-1) */
  const face = (ax, az, bx, bz, s = 1) => { const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L; return { x0: ax, z0: az, ux, uz, nx: -uz * s, nz: ux * s, L } };
  function kit(X, Z, dest) {
    const g = ZHONGHE.group(X, Z, dest), { on, prism, lamp, C } = g;
    const put = (e, t0, t1, y0, y1, out, th, c) => on(e, (t0 + t1) / 2, (y0 + y1) / 2, t1 - t0, y1 - y0, th, c, out - th + .05);
    /* 一般住宅、辦公大樓：每層一道樓板線、固定間隔的窗 */
    const rows = (f, { y0 = 4.5, y1, n, w = 3.4, win = .62, wh = 1.6, glass = '#4a5660', slab, bay = 0, min = 3.4, at = 0, skip, p = .35, out = .1 }) => {
      const fh = (y1 - y0) / n, G = C(glass), S = slab && C(slab);
      for (const e of JNF.edges(f)) { if (e.L < min || skip && skip(e)) continue; const m = Math.max(1, Math.round(e.L / w)), q = e.L / m; for (let k = 0; k < n; k++) { const y = y0 + k * fh; if (S) put(e, 0, e.L, y - .18, y + .18, .16, .3, S); for (let i = 0; i < m; i++) { const b = bay && i % 2 === at ? bay : 0, a = q * i + q * (1 - win) / 2, z = a + q * win; if (b) put(e, a - .25, z + .25, y + .2, y + fh - .1, b, b + .1, S || G); put(e, a, z, y + .85, y + .85 + wh, b + out, .2, G); lamp(e, (a + z) / 2, y + 1.6, p) } } }
    };
    const flat = (f, y, h, c) => prism(f, y, y + h, c);
    /* 貼在牆上的看板 */
    const sign = (e, t0, t1, y0, y1, out, bg, fg, t, o = {}) => {
      const k = 2048, w = t1 - t0, h = y1 - y0, c = document.createElement('canvas'), q = Math.min(1, 512 / Math.max(w, h) / 24) * 24; c.width = Math.max(8, Math.round(w * q)); c.height = Math.max(8, Math.round(h * q)); const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
      if (o.bg2) { const r = x.createLinearGradient(0, 0, 0, c.height); r.addColorStop(0, bg); r.addColorStop(1, o.bg2); x.fillStyle = r; x.fillRect(0, 0, c.width, c.height) }
      x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; const V = o.v ? [...t] : [t], s = o.v ? Math.min(c.width * .7, c.height / V.length * .8) : Math.min(c.height * .62, c.width / t.length * .86); x.font = `700 ${s}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`; V.forEach((a, i) => x.fillText(a, c.width / 2, o.v ? c.height * (i + .5) / V.length : c.height * (o.y || .52)));
      const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4; const m = new T.MeshStandardMaterial({ map: tx, roughness: .6 }), u = new T.Mesh(new T.PlaneGeometry(w, h), m), d = (t0 + t1) / 2; dimN(m, .75); u.position.set(e.x0 + e.ux * d + e.nx * (out + .06), (y0 + y1) / 2, e.z0 + e.uz * d + e.nz * (out + .06)); u.rotation.y = Math.atan2(e.nx, e.nz); (dest || S).add(u); return u
    };
    /* 兩點之間的方管 */
    const bar = (a, b, r, c) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), h = Math.hypot(d[0], d[2]), n = h < .01 ? [1, 0, 0] : [d[2] / h, 0, -d[0] / h], m = [(d[1] * n[2] - d[2] * n[1]) / l, (d[2] * n[0] - d[0] * n[2]) / l, (d[0] * n[1] - d[1] * n[0]) / l], P = (p, i, j) => [p[0] + (n[0] * i + m[0] * j) * r, p[1] + (n[1] * i + m[1] * j) * r, p[2] + (n[2] * i + m[2] * j) * r], W = p => [Z - p[2], p[1], p[0] - X];
      for (const [i, j, k, o] of [[1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1], [-1, 1, 1, 1]]) { const A = W(P(a, i, j)), B = W(P(a, k, o)), D = W(P(b, i, j)), E = W(P(b, k, o)), v = [n[0] * (i + k) + m[0] * (j + o), n[1] * (i + k) + m[1] * (j + o), n[2] * (i + k) + m[2] * (j + o)], up = [-v[2], v[1], v[0]]; g.K.tri(A, B, D, c, up); g.K.tri(B, E, D, c, up) } };
    return { ...g, put, rows, flat, sign, bar, face }
  }
  /* 依年份換樣子：list＝[[群組, 開始, 結束]…]，null（全部完工）當作很久以後 */
  const show = list => { const f = () => { if (typeof YRS === 'undefined') return; const y = YRS.st.Y == null ? 9999 : YRS.st.Y; for (const [g, a, b] of list) g.visible = y >= a && y < b }; setInterval(f, 300); f() };
  /* 外面多包一層：時間軸模式會整批隱藏外層，裡面這層只管年份 */
  const grp = () => { const a = new T.Group(), b = new T.Group(); a.add(b); S.add(a); return b };
  /* 網狀帆布：半透明 */
  const net = (c, o) => { const m = new T.MeshStandardMaterial({ color: c, roughness: 1, transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false }); dimN(m, .4); return m };
  const drop = P => { const b = atob(CITYFAR.B), v = new DataView(Uint8Array.from(b, c => c.charCodeAt(0)).buffer); let q = ''; for (let i = 0; i < b.length; i += 8) { const x = v.getInt16(i, true), z = v.getInt16(i + 2, true); if (!P.some(p => p[0] === x && p[1] === z)) q += b.substr(i, 8) } CITYFAR.B = btoa(q) };
  return { face, kit, show, net, drop, grp }
})();
const XNMST = (() => {
  /* 遠處城市輪廓裡同一棟的方塊拿掉（方塊中心座標） */
  STKIT.drop([[2936, -407], [2935, -388], [2976, -399], [2982, -400], [2985, -387], [2922, -360], [2922, -351], [2920, -338], [2933, -363], [2931, -352], [2943, -356], [2939, -348], [2931, -341], [3122, -356], [3131, -358], [3156, -343], [3252, -291], [3250, -312], [3168, -376], [3393, -109]]);
  const { face, kit, show } = STKIT, reg = (n, a, s, note, h, fl, f, va, lab) => { SWB.push({ n, a, s, dt: n === '桂林苑' || /桂林/.test(n) ? '萬華' : '中正', note, h, fl, f, va, bn: [n], B: [[f, h, fl]] }); if (lab) { const c = JNF.cent(f); JN.labels.push([n, 'jnb', [c[0], h + 6, c[1]], lab]) } };

  /* 量販店：東面（西寧南路側）40 m，t 從桂林路口往北量 */
  function mart() {
    const K = kit(2945, -400), { C, put, prism, on, sign, lamp } = K, WL = C('#d9dad8'), GY = C('#9a9da0'), DK = C('#3c4044'), LV = C('#54585c'), LV2 = C('#8b8f93'), RD = C('#c3262b'), GL = C('#8fa3a1'), G2 = C('#5d6f70'), FR = C('#b9bec0'), WH = C('#eceeee');
    const M = [2905.3, -396.1, 2965.5, -383.3, 2972.3, -416.6, 2905.6, -430.4, 2897, -424.8, 2891.2, -416, 2892.4, -407, 2899, -401], E = [2964.7, -380.6, 2978.8, -377.7, 2987, -417.1, 2972.3, -419.9], S0 = [2904.7, -393.2, 2964.7, -380.6, 2965.5, -383.3, 2905.3, -396.1];
    prism(M, 0, 25.7, GY); prism(S0, 0, 19.7, WL); prism(E, 0, 30, DK); prism([2966, -381.5, 2978, -379, 2981.5, -396, 2969.5, -398.5], 30, 33.2, LV2);
    const e = face(2978.9, -377.6, 2987, -417.1), s = face(2904.7, -393.2, 2964.7, -380.6, -1), s2 = face(2964.7, -380.6, 2978.9, -377.6, -1);
    /* 南側：淺灰金屬板分格、直立招牌、紅色門柱與雨庇 */
    for (const [q, h] of [[s, 19.6], [s2, 30]]) { const n = Math.round(q.L / 2.4); for (let i = 0; i < n; i++) for (let y = 5.2; y < h - 1; y += 2.9) put(q, q.L * i / n + .05, q.L * (i + 1) / n - .05, y, Math.min(h, y + 2.82), .12, .2, (i * 7 + y * 3 | 0) % 5 ? WL : C('#cfd1cf')) }
    for (let i = 0; i < 10; i++) { put(s, 2 + i * 5.8, 6.6 + i * 5.8, .4, 3.7, .1, .2, G2); lamp(s, 4.4 + i * 5.8, 2.4, .9) }
    for (const [q, a, b] of [[s, 40, 60], [s2, 0, s2.L]]) { put(q, a, b, 4.1, 5.1, 2.4, 2.6, RD); for (let t = a + .5; t < b; t += 4.6) put(q, t, t + .55, 0, 4.1, 2.2, .55, RD) }
    /* 東面：左起直立小招牌、招牌塔、露天樓梯、紅色直板、玻璃帷幕、白色側板 */
    put(e, 0, 3.7, 4.9, 29.9, .1, .2, WL); for (let y = 24.5; y < 29.8; y += .5) put(e, 0, 3.7, y, y + .28, .3, .3, LV);
    [['#1f5f9e', '#fff', '運動'], ['#c9962f', '#3a1c10', '牛排'], ['#b1282c', '#fff', '燒肉'], ['#e9e4da', '#a33', '洋菓子']].forEach(([b, f, t], i) => sign(e, .25, 3.5, 20.6 - i * 4.5, 24.2 - i * 4.5, .32, b, f, t));
    put(e, 3.7, 14.5, 5, 38.4, .9, 1.5, WL); put(e, 3.7, 22.6, 30.4, 38.9, .9, 1.4, WL); for (let y = 31; y < 38.6; y += 1.5) put(e, 3.7, 22.6, y, y + .05, .95, .2, LV2); for (let t = 5.2; t < 22.5; t += 1.9) put(e, t, t + .05, 30.4, 38.9, .95, .2, LV2); for (let t = 5; t < 22.6; t += 4.2) put(e, t, t + .1, 38.9, 40, .9, .1, LV);
    sign(e, 5.4, 21, 34.4, 37.6, .98, '#e6e8e7', '#1c4f9c', '量 販 店'); sign(e, 6.2, 20.2, 31.4, 33.3, .98, '#1c4f9c', '#fff', '購物・餐飲・停車');
    sign(e, 4, 14.3, 22.8, 29.9, .96, '#d5232a', '#fff', '火 鍋'); sign(e, 4, 14.3, 11.8, 22.5, .96, '#2c2a5c', '#fff', '建案廣告', { bg2: '#5a4d8e' }); sign(e, 4, 14.3, 7.4, 11.6, .96, '#f0e7ee', '#b8452e', '電子看板');
    /* 露天樓梯：樓板、斜梯、欄杆 */
    put(e, 14.6, 21.5, 4.9, 30, -1.6, .3, C('#6e7174')); for (let k = 0; k < 7; k++) { const y = 5.4 + k * 3.5; put(e, 14.6, 21.5, y, y + .22, .3, 2, GY); const p = (t, h, o) => [e.x0 + e.ux * t + e.nx * o, h, e.z0 + e.uz * t + e.nz * o]; if (k < 6) for (const o of [.25, -.9]) K.bar(p(k % 2 ? 20.8 : 15.4, y + .2, o), p(k % 2 ? 15.4 : 20.8, y + 3.6, o), .16, LV2); for (const h of [.6, 1.1]) put(e, 14.6, 21.5, y + h, y + h + .05, .3, .05, FR); for (let t = 14.8; t < 21.5; t += 1.1) put(e, t, t + .05, y, y + 1.1, .3, .05, FR); lamp(e, 18, y + 2.6, .8) }
    put(e, 21.5, 22.5, 3, 31, .7, 1.2, C('#a8383c'));
    put(e, 22.5, 36.8, 1, 24.3, .1, .3, GL); for (let t = 22.5; t <= 36.9; t += 2.05) put(e, t - .05, t + .05, 1, 24.3, .2, .15, FR); for (let y = 1; y < 24.4; y += 1.95) put(e, 22.5, 36.8, y - .05, y + .05, .2, .15, FR); for (let k = 0; k < 6; k++) for (let i = 0; i < 4; i++) lamp(e, 24 + i * 3.4, 3 + k * 3.8, .7);
    sign(e, 21.8, 34.6, 10.7, 20.7, .5, '#1767b4', '#fff', '建案廣告', { bg2: '#0b2d63', y: .3 });
    put(e, 22.5, e.L, 24.3, 31.2, 0, .3, DK); for (let y = 24.6; y < 31; y += .55) put(e, 22.5, e.L, y, y + .3, .3, .32, LV); sign(e, 27.6, 39.6, 28.6, 31.6, .45, '#1566ae', '#fff', '運動用品');
    put(e, 36.8, e.L, 0, 24.3, .35, .6, WH); for (let y = 2; y < 24; y += 2.4) put(e, 36.8, e.L, y, y + .05, .4, .1, LV2);
    /* 一樓：騎樓、紅色雨庇、店面 */
    put(e, .3, 22, .1, 4.1, .2, .3, DK); put(e, -.6, 22.5, 4.1, 5, 2.2, 2.6, RD); for (const t of [-.3, 6.4, 13.2, 20.6]) put(e, t, t + .6, 0, 4.1, 2, .6, RD); for (let i = 0; i < 7; i++) { put(e, .8 + i * 3.1, 3.5 + i * 3.1, .2, 2.8, .3, .1, C('#d9c9a0')); lamp(e, 2 + i * 3.1, 2, 1) } sign(e, 1, 6.6, 2.9, 3.9, .32, '#1f6b46', '#fff', '速食　咖啡'); sign(e, 8, 20, 2.9, 3.9, .32, '#1c4f9c', '#fff', '24 小時營業');
    /* 西端圓弧車道 */
    for (let k = 0; k < 6; k++) { const r = (a, q, y) => [-(-414 + Math.sin(a) * q + 400), y, 2899 + Math.cos(a) * q - 2945]; const R = y => Array.from({ length: 20 }, (_, i) => r(i / 20 * 6.2832, 9.4, y)).reverse(); K.K.loft([R(3.4 + k * 4.1), R(4.9 + k * 4.1)], k % 2 ? WL : C('#cdcfcd'), true) }
    K.done(); reg('家樂福桂林店', '量販店 桂林路1號 西寧南路 大賣場', '已完工', '東面照實景照，其他面推估；看板只寫行業', 30, 6, [2904.7, -393.2, 2978.8, -377.7, 2987, -417.1, 2905.6, -430.4, 2891.2, -416], 1.37, 1500)
  }
  /* 桂林苑：15 層，褐色磁磚、凸窗、屋頂深色鋼架 */
  function gui() {
    const K = kit(2932, -351), { C, prism, rows, put } = K, W = '#b5a48d', CP = C('#3d3a38'), F = [[2914.9, -368.4, 2912.5, -356.2, 2928.8, -359.1, 2931.3, -365], [2935.9, -364.1, 2934.9, -351.8, 2949.7, -348.8, 2952.2, -360.8], [2915.8, -349.3, 2913.4, -337.6, 2946.8, -333.2, 2948.6, -342.4, 2933.4, -344.1, 2926.1, -345.5]];
    prism([2928, -365.5, 2926.1, -344, 2934, -343, 2936.5, -363.5], 0, 53, C('#a39380')); prism([2926.5, -363, 2925.4, -352, 2936, -351, 2937, -361.5], 53, 58.5, CP);
    for (const f of F) { prism(f, 0, 48.6, C(W)); rows(f, { y0: 4.6, y1: 48.4, n: 14, w: 3.3, win: .6, wh: 1.55, slab: '#a5947e', bay: .55, p: .45 }); const b = JNF.scale(f, 1.06); prism(b, 48.4, 49.2, CP); prism(b, 50.9, 51.3, CP); prism(f, 48.6, 50.9, C('#8a7d6c')); for (const e of JNF.edges(f)) if (e.L > 4) { const n = Math.round(e.L / 2.6); for (let i = 0; i <= n; i++) put(e, Math.max(0, e.L * i / n - .1), e.L * i / n + .1, 48.8, 51.2, .5, .2, CP); for (let i = 0; i < Math.round(e.L / 4); i++) put(e, i * 4 + .4, i * 4 + 3.5, .3, 3.6, .08, .15, C('#4b4a48')) } }
    K.done(); reg('桂林苑', '桂林路 西寧南路', '已完工', '東北面照實景照，其他面推估', 49.4, 15, [2914.9, -368.4, 2952.2, -360.8, 2946.8, -333.2, 2909, -338], .8); SWB[SWB.length - 1].B = F.map(q => [q, 49.4, 15])
  }
  /* 愛國西路口：磚紅色住宅、黑玻璃辦公樓 */
  function west() {
    const K = kit(3130, -350), { C, prism, rows, put, lamp, sign } = K, A = [3112.7, -372.7, 3110.5, -363.9, 3111.2, -363.7, 3112.6, -349.7, 3114.6, -341.5, 3128, -335.5, 3130.6, -348.5, 3127, -349.5, 3126.2, -355.3, 3126, -369.6], BK = '#a5684c', BG = '#dccfb9';
    prism(A, 0, 43.5, C(BK)); prism(A, 43.5, 50.6, C(BG)); rows(A, { y0: 4.6, y1: 50.2, n: 14, w: 3, win: .52, wh: 1.5, glass: '#46505a', slab: '#b97a58', p: .45 });
    for (const e of JNF.edges(A)) if (e.nx > .7 && e.L > 3) { const c = C(BG); for (let k = 0; k < 14; k++) put(e, 0, e.L, 4.6 + k * 3.26, 5.7 + k * 3.26, .75, .9, c); put(e, 0, .5, 4, 50.6, .8, 1, c); put(e, e.L - .5, e.L, 4, 50.6, .8, 1, c) }
    prism([3119.5, -362, 3118.4, -353, 3126, -352.5, 3126.4, -361], 50.6, 57.8, C(BK)); prism(JNF.scale(A, 1.03), 50.4, 51, C(BG)); prism([3119, -343.5, 3118.4, -340, 3128, -337.5, 3129, -342.5], 51, 57.6, C(BG));
    /* 奇美大樓：銀白外框、黑色玻璃、右側窄框 */
    const B = [3137.1, -359.1, 3131.9, -334, 3147.9, -326.7, 3150.2, -335.9, 3152.3, -343, 3156, -356], WT = C('#d7dadb'), BL = C('#23292e'), B2 = C('#323a40'); prism(B, 0, 24.3, BL); prism(JNF.scale(B, 1.02), 23, 25, WT);
    for (const e of JNF.edges(B)) { if (e.L < 5) continue; put(e, 0, .9, 0, 24.5, .5, .8, WT); put(e, e.L - .9, e.L, 0, 24.5, .5, .8, WT); const n = Math.max(2, Math.round((e.L - 1.8) / 1.9)); for (let k = 0; k < 7; k++) { const y = 4.2 + k * 2.75; put(e, .9, e.L - .9, y - .1, y + .1, .25, .3, C('#5a6268')); for (let i = 0; i < n; i++) { const w = (e.L - 1.8) / n; if ((i * 5 + k * 3) % 4 === 0) put(e, .9 + w * i + .1, .9 + w * (i + 1) - .1, y + .2, y + 2.5, .14, .1, B2); lamp(e, .9 + w * (i + .5), y + 1.3, .35) } } for (let i = 1; i < n; i++) { const t = .9 + (e.L - 1.8) * i / n; put(e, t - .05, t + .05, 4, 23, .25, .2, C('#5a6268')) } }
    /* 延平南路東側：紅褐色大樓（分段退縮、屋頂鐵塔）、白色側棟 */
    const R = [3229, -302, 3236, -322, 3272, -322, 3272, -304], WG = [3229, -303, 3274, -307, 3281, -290, 3276, -272, 3236, -284], RB = '#8f5f59', wc = { glass: '#3f3836', p: .3 };
    prism(R, 0, 26, C(RB)); rows(R, { y0: 4, y1: 26, n: 6, w: 4.2, win: .5, wh: 1.3, slab: '#87504a', ...wc }); const R2 = [3238, -321.5, 3233.5, -306, 3262, -305, 3262, -321.5]; prism(R2, 26, 35, C(RB)); rows(R2, { y0: 26.3, y1: 34.6, n: 2, w: 4.6, win: .45, wh: 1.3, ...wc }); prism([3241, -320, 3239, -311, 3250, -310, 3251, -320], 35, 38.5, C('#87504a'));
    prism(WG, 0, 29, C('#dcd8ce')); rows(WG, { y0: 4, y1: 28, n: 7, w: 5.2, win: .55, wh: 1.2, glass: '#68706f', slab: '#cbc6ba', p: .3 }); prism(JNF.scale(WG, .5), 29, 32, C('#c9c4b8'));
    { const P = (i, j, y, r) => [3245 + i * r, y, -315 + j * r], ST = C('#8c4a44'); for (let k = 0; k < 4; k++) { const y = 38.5 + k * 2.5, a = 1.9 - k * .32, b = a - .32; for (const [i, j, m, n] of [[1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1], [-1, 1, 1, 1]]) { K.bar(P(i, j, y, a), P(i, j, y + 2.5, b), .09, ST); K.bar(P(i, j, y, a), P(m, n, y + 2.5, b), .06, ST); K.bar(P(i, j, y + 2.5, b), P(m, n, y + 2.5, b), .07, ST) } } K.bar([3245, 48.5, -315], [3245, 53, -315], .07, ST) }
    K.done(); reg('御景天廈', '愛國西路17號 小南門', '已完工', '南面、東面照實景照，其他面推估', 50.6, 15, A, 2.6); reg('奇美大樓', '愛國西路 延平南路 小南門', '已完工', '南面照實景照，其他面推估', 24.3, 8, B, 2.9)
  }
  /* 皇翔博美館（米白石材、兩段退縮）與一品苑（石材壁柱、轉角圓弧陽台、街角警衛亭） */
  function stone() {
    const K = kit(3280, -250), { C, prism, put, lamp, rows } = K, BG = C('#cfc2a9'), B2 = C('#bfb198'), DK = C('#4a4440'), GL = C('#3c4448');
    const L = [3154.9, -375.7, 3158.4, -369.8, 3182.9, -364.2, 3188.2, -382.1, 3162.9, -388.3], M = [3156, -375.6, 3158.9, -370.2, 3179, -365.4, 3182.8, -383.2, 3162.9, -388.1], U = [3157, -375.6, 3159.3, -371, 3173.3, -367.6, 3177.5, -384.3, 3163, -387.8];
    for (const [f, a, b, n] of [[L, 0, 44.2, 12], [M, 44.2, 72.5, 8], [U, 72.5, 86.4, 4]]) {
      prism(f, a, b, BG); prism(JNF.scale(f, 1.02), b - 1.1, b + .4, BG); const fh = (b - a - 1.4) / n;
      for (const e of JNF.edges(f)) { if (e.L < 5) continue; const wide = Math.abs(e.nx) > .7, m = wide ? 2 : Math.round(e.L / 1.9), q = e.L / m; for (let i = 0; i < m; i++) { const t = q * i + (wide ? 1.1 : .55), z = q * (i + 1) - (wide ? 1.1 : .55); put(e, t, z, a + (a ? .8 : 4.6), b - 1.6, .05, .12, wide ? DK : GL); for (let k = a ? 0 : 1; k < n; k++) { const y = a + .8 + k * fh; if (wide) { put(e, t, z, y, y + fh * .52, .35, .4, B2); put(e, (t + z) / 2 - .25, (t + z) / 2 + .25, y, y + fh, .2, .25, DK) } else if (k % 3 === 0) put(e, t, z, y, y + .5, .12, .15, BG); lamp(e, (t + z) / 2, y + fh * .75, .4) } } }
    }
    prism(JNF.scale(U, .78), 86.4, 89.5, B2); prism(JNF.scale(U, .5), 89.5, 92, BG);
    const A = [3374.9, -113, 3382.8, -127, 3390.6, -130.3, 3400.4, -127.4, 3408.3, -122.2, 3413.9, -119.4, 3411.6, -113.6, 3403.7, -96.2, 3395.6, -93.5, 3386.7, -95.8, 3372.4, -104.2], ST = C('#cdc3b3'), S2 = C('#b7ac9b'), BR = C('#4b423a'), JT = C('#9b9184');
    prism(A, 0, 79, ST); prism(JNF.scale(A, 1.03), 76.8, 78, S2); prism(JNF.scale(A, .72), 79, 84, ST); prism(JNF.scale(A, .4), 84, 88, S2);
    for (const e of JNF.edges(A)) {
      if (e.L < 4) continue; const n = Math.max(1, Math.round(e.L / 3.6)), q = e.L / n; for (let i = 0; i <= n; i++) { const t = Math.min(e.L - 1, Math.max(0, q * i - .5)); put(e, t, t + 1, 0, 78.6, .75, .9, ST) }
      for (let i = 0; i < n; i++) { const a = q * i + .6, b = q * (i + 1) - .6, bow = n > 1 && i % 3 === 1; for (let k = 0; k < 22; k++) { const y = 6.2 + k * 3.25; put(e, a + .2, b - .2, y + .9, y + 2.8, .1, .15, GL); lamp(e, (a + b) / 2, y + 1.8, .35); if (bow) { put(e, a, b, y - .15, y + .15, 1.25, 1.3, S2); put(e, a + .1, b - .1, y + .15, y + 1.05, 1.15, .1, BR) } else put(e, a + .2, b - .2, y + .1, y + .8, .3, .3, BR) } if (bow) for (const y of [26, 52, 76]) put(e, a - .3, b + .3, y, y + 1.3, 1.5, 1.6, ST) }
      for (let y = 5; y < 76; y += 3.25) put(e, 0, e.L, y, y + .06, .78, .06, JT)
    }
    /* 街角警衛亭：深褐色曲面雨庇、成對石柱；沿街石座圍籬與綠籬 */
    const P = [3390, -131, 3394, -139.7, 3403.9, -138.4, 3409.5, -133.5, 3413.2, -130.7, 3409.2, -122.2, 3399, -128.3]; for (let i = 0; i < 4; i++) prism(JNF.scale(P, 1 - i * .035), 4.9 + i * .34, 5.24 + i * .34, i % 2 ? C('#5a4f45') : BR); prism(JNF.scale(P, .45), 0, 4.9, BR); for (const e of JNF.edges(JNF.scale(P, .9))) if (e.L > 6) for (const t of [.06, .24, .7, .88]) put(e, e.L * t, e.L * t + 1, 0, 4.9, 0, 1, ST);
    for (const e of [face(3359, -124, 3369.5, -146.5), face(3369.5, -146.5, 3391, -137.2), face(3414.5, -129, 3423, -113), face(3423, -113, 3412, -90)]) { put(e, 0, e.L, 0, 1, 0, .6, ST); for (let t = .7; t < e.L - .5; t += 1.3) for (const o of [.03, -.57]) put(e, t, t + .4, .3, .72, o, .06, BR); for (let t = 0; t < e.L; t += 4) put(e, t, Math.min(e.L, t + .7), 1, 2.4, 0, .6, S2); put(e, 0, e.L, 1, 2.2, -.15, .3, C('#3f5a34')) }
    K.done(); reg('皇翔博美館', '延平南路162號 中華路一段 小南門', '已完工', '東面、南面照實景照，其他面推估；名稱依地圖標示', 86.4, 24, M, 1.6, 1200); reg('一品苑', '愛國西路30號 元大 植物園', '已完工', '北面、東面照實景照，其他面推估', 79, 22, A, .5, 1200)
  }
  /* 延平南路、愛國西路口施工中的大樓 */
  const TW = [3158.2, -355.2, 3155.8, -340.6, 3175.6, -336.2, 3180, -353.8], TC = JNF.cent(TW);
  function tower() {
    const G = STKIT.grp(), D = STKIT.grp(); const K = kit(...TC, G), { C, prism, put, bar, sign, flat } = K, CN = C('#9b9a95'), TB = C('#7f858a'), BU = ['#2a63ad', '#3069b5', '#2459a0', '#3871bb'].map(h => C(h)), NV = ['#2f3b4a', '#364454', '#2a3542'].map(h => C(h)), WD = C('#8d7c60'), Y8 = 29.6, TP = 56.4;
    prism(JNF.scale(TW, .86), 5.6, TP - 2, CN); prism(JNF.scale(TW, 1), 4.9, 5.6, CN); for (const k of [.9, .45]) for (const e of JNF.edges(JNF.scale(TW, k))) for (const t of k > .5 ? [.02, .5] : [.02]) put(e, e.L * t, e.L * t + 1.3, 0, 5, 0, 1.1, CN);
    const O = JNF.scale(TW, 1.12), ES = JNF.edges(O);
    for (const [q, e] of ES.entries()) {
      const top = TP - (e.nx > .7 ? 3.6 : 0), n = Math.round(e.L / 1.8), w = e.L / n;
      for (let i = 0; i < n; i++) { for (let k = 0, y = 6.2; y < Y8; k++, y += 1.95) put(e, w * i + .03, w * (i + 1) - .03, y, Math.min(Y8, y + 1.9), 0, .1, BU[(i * 5 + k * 3 + (i * k) % 3 + q) % 4]); for (let k = 0, y = Y8; y < top - 1; k++, y += 1.95) put(e, w * i + .03, w * (i + 1) - .03, y, y + 1.9, -.05, .08, NV[(i * 3 + k * 7 + q) % 3]) }
      /* 外側鷹架鋼管，最上面三層沒有網 */
      for (let i = 0; i <= n; i++) put(e, Math.max(0, w * i - .04), w * i + .04, 5, top + 3.6, .5, .08, TB); for (let y = 6.2; y < top + 3.6; y += 1.95) put(e, 0, e.L, y, y + .07, .5, .08, TB); for (let i = 0; i < n; i += 2) for (let y = Y8; y < top + 1; y += 3.9) { const p = (t, h) => [e.x0 + e.ux * t + e.nx * .5, h, e.z0 + e.uz * t + e.nz * .5]; bar(p(w * i, y), p(Math.min(e.L, w * (i + 2)), y + 3.9), .03, TB) }
      /* 斜撐出去的防護平台 */
      for (const [y, c] of [[5.4, WD], [Y8, NV[0]], [43, NV[0]]]) { const a = [e.x0, e.z0], b = [e.x0 + e.ux * e.L, e.z0 + e.uz * e.L], p = (r, h, o, x) => [r[0] + e.nx * o + e.ux * x, h, r[1] + e.nz * o + e.uz * x]; for (let i = 0; i <= n; i += 2) { const t = w * i, m = (h, o) => [e.x0 + e.ux * t + e.nx * o, h, e.z0 + e.uz * t + e.nz * o]; bar(m(y, .1), m(y + 1.1, 2), .05, TB) } const Q = [p(a, y, .2, 0), p(a, y + 1.1, 2.1, -1.6), p(b, y + 1.1, 2.1, 1.6), p(b, y, .2, 0)].map(r => [TC[1] - r[2], r[1], r[0] - TC[0]]); for (const u of [[0, 1, 0], [0, -1, 0]]) { K.K.tri(Q[0], Q[1], Q[2], c, u); K.K.tri(Q[0], Q[2], Q[3], c, u) } }
      /* 樓層牌 */
      if (e.nz > .7 || e.nx > .7) for (let f = 3; f < 15; f += 2) { const y = 5.6 + (f - 2) * 3.6, t = e.nz > .7 === e.ux > 0 ? e.L - 2.6 : .9; if (y < top) sign(e, t, t + 1.7, y, y + 1.8, .62, '#f2f2ee', '#26324a', String(f)) }
    }
    { const q = JNF.scale(TW, .42); prism(q, TP - 2, TP + 4.5, CN); for (const e of JNF.edges(JNF.scale(TW, .5))) { const n = Math.round(e.L / 1.8); for (let i = 0; i <= n; i++) put(e, Math.max(0, e.L * i / n - .04), e.L * i / n + .04, TP - 2, TP + 7, .3, .08, TB); for (let y = TP; y < TP + 7; y += 1.95) put(e, 0, e.L, y, y + .07, .3, .08, TB) } }   /* 屋頂的梯間 */
    prism(JNF.scale(TW, 1.16), 0, 1, C('#c9c5bb')); K.done();
    /* 完工後：外觀沒有公開資料，只畫素色輪廓與樓板線 */
    const P = kit(...TC, D); P.prism(TW, 0, 53, P.C('#d5d0c6')); P.rows(TW, { y0: 4.5, y1: 52.6, n: 14, w: 3.6, win: .5, wh: 1.5, slab: '#bfb9ad', p: .3 }); P.done(); D.visible = false; show([[G, 2025.6, 2028.5], [D, 2028.5, 1e5]]);
    LMK.push({ name: '延平南路口興建中大樓', x: TC[0], z: TC[1], top: 60, r: 14, a: '小南門 愛國西路 延平南路 施工 鷹架', mx: 900 })
  }
  return { build() { mart(); gui(); west(); stone(); tower() } }
})();
