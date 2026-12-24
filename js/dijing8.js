// 帝景 8 號都更案（江子翠段第三崁小段 148-12 地號等 17 筆）完工模擬：依 2024/9 都更計畫書
// 量體與高度＝圖 11-10、11-21、表 11-2；外牆＝圖 12-2、12-3、11-26；樹木與綠地＝圖 12-10、12-11（34 株）。尚在審議，細部比例為目測
{
  const G = new T.Group(); G.position.set(8.2, 0, 6.3);   /* 位置照都更計畫書圖 5-4、11-10 換算，不跟著雄鋒走 */
  G.rotation.copy(tower.rotation); G.scale.copy(tower.scale); JN.d8.solid.add(G);
  /* 座標沿用本案大樓：x＝＋548 巷側、K＝大樓背後的距離（26 巷方向），畫的時候 z＝−K */
  const X0 = -24.5, X1 = 12.7, K0 = 66, K1 = 84.7, W = X1 - X0, DP = K1 - K0, cx = (X0 + X1) / 2, ck = (K0 + K1) / 2, FH8 = 3.2, H8 = 81.4;
  const FL = n => 4.6 + FH8 * (n - 2);                                              // 圖 12-1 各層樓板：2F＝4.6、25F＝78.2、屋頂 81.4
  /* 依材質分開收：tile 二丁掛、alu 鋁板、rail 玻璃欄杆、win 窗（lit＝夜裡亮的）、flat 地面 */
  const B8 = {}, buk = n => B8[n] || (B8[n] = { pos: [], nor: [], col: [], uv: [] }), C = h => JNF.col(h); let wall = true, sd = 9; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const box = (x, y, k, w, h, d, c, fc) => {
    const n = c === BR || c === FR ? 'alu' : c === GL ? 'rail' : c === WN ? (rn() < .42 ? 'lit' : 'win') : wall ? 'tile' : 'flat', o = buk(n), i0 = o.pos.length; JNF.obox(o, x, y, -k, 1, 0, w, h, d, C(c));
    for (let i = i0; i < o.pos.length; i += 3) {
      const X = o.pos[i], Y = o.pos[i + 1], Z = o.pos[i + 2], nx = Math.abs(o.nor[i]) > .5, ny = o.nor[i + 1];
      if (c === WN) o.uv.push(((w > d ? (X - x) / w : (Z + k) / d) + .5) * .5 + (fc ? .5 : 0), (Y - y) / h + .5); else ny ? o.uv.push(X / 2.35, Z / 3.2) : o.uv.push((nx ? Z : X) / 2.35, (Y - 1.4) / 3.2);
      if (wall) { const q = Math.min(-Z - K0, K1 + Z, X - X0, X1 - X), a = Math.max(0, Math.min(1, (q - .15) / 1.2)), v = Y > H8 + .3 ? 1 : 1 - .5 * a * a * (3 - 2 * a), g = ny < -.5 ? v * .55 : v; o.col[i] *= g; o.col[i + 1] *= g; o.col[i + 2] *= g }   /* 越往陽台裡面、板底越暗 */
    }
  };
  /* 圖 12-2 材質：淺色二丁掛、深色二丁掛、褐色鋁包板、深藍玻璃（日照會提亮，這裡取較深的值） */
  const CR = '#d0c7b6', JT = '#9d9484', BR = '#775a43', GY = '#52575f', GL = '#4e6784', DK = '#403d3f', FR = '#8d8f92', WN = '#ffffff';
  /* 貼圖（一張 2.35 m × 一層樓 3.2 m）：二丁掛 227×60 mm 交丁排列，每塊深淺略有不同 */
  const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c }, texOf = (c, rep) => { const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t };
  const brick = (g, w, h, shade) => { g.fillStyle = '#b3aea4'; g.fillRect(0, 0, w, h); const R0 = 48, bh = h / R0, bw = w / 10; for (let r = 0; r < R0; r++) for (let i = -1; i < 10; i++) { const v = 232 + (i === 9 ? 0 : rn() * 23) | 0, e = rn() * 8 | 0; g.fillStyle = `rgb(${v},${v - e / 2 | 0},${v - e})`; g.fillRect(i * bw + (r % 2 ? bw / 2 : 0) + 1.5, r * bh + 1.2, bw - 3, bh - 2.4) } if (shade) { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(8,8,12,.86)'); q.addColorStop(.3, 'rgba(8,8,12,.6)'); q.addColorStop(1, 'rgba(8,8,12,.28)'); g.fillStyle = q; g.fillRect(0, 0, w, h) } };
  const tileT = texOf(cvs(512, 1024, (g, w, h) => brick(g, w, h)), true), aluT = texOf(cvs(256, 64, (g, w, h) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${rn() < .5 ? '0,0,0' : '255,255,255'},.05)`; g.fillRect(0, rn() * h, w, 1) } g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, 3, h); g.fillRect(w / 2, 0, 3, h) }), true);
  /* 窗：左半落地拉門、右半一般窗。glow＝夜裡室內的燈光 */
  const pane = glow => texOf(cvs(256, 256, (g, w, h) => {
    for (const [x0, door] of [[0, 1], [w / 2, 0]]) {
      const W2 = w / 2, q = g.createLinearGradient(0, 0, 0, h); if (glow) { q.addColorStop(0, '#fff0d2'); q.addColorStop(.35, '#ffd79a'); q.addColorStop(1, '#a8703a') } else { q.addColorStop(0, '#0e1622'); q.addColorStop(.5, '#1d2c42'); q.addColorStop(1, '#2c3d52') } g.fillStyle = q; g.fillRect(x0, 0, W2, h);
      g.fillStyle = glow ? 'rgba(255,246,228,.5)' : 'rgba(205,200,188,.2)'; for (let i = 0; i < 5; i++) { g.fillRect(x0 + 6 + i * 5, 8, 3, h - 16); g.fillRect(x0 + W2 - 9 - i * 5, 8, 3, h - 16) }                                   // 窗簾
      g.fillStyle = glow ? '#000' : '#8c8f93'; g.fillRect(x0, 0, W2, 7); g.fillRect(x0, h - 8, W2, 8); g.fillRect(x0, 0, 5, h); g.fillRect(x0 + W2 - 5, 0, 5, h); g.fillRect(x0 + W2 / 2 - 3, 0, 6, h); if (!door) g.fillRect(x0, h * .68, W2, 5)
    }
  }));
  /* 內縮的牆體：深色二丁掛，每層上方（樓板下）最暗 */
  {
    const p = [], n = [], u = [], x0 = X0 + 1.4, x1 = X1 - 1.4, k0 = K0 + 1.4, k1 = K1 - 1.4, v = y => (y - 1.4) / FH8;
    for (const [a, b, c, d, N] of [[x0, k0, x1, k0, [0, 0, 1]], [x1, k1, x0, k1, [0, 0, -1]], [x1, k0, x1, k1, [1, 0, 0]], [x0, k1, x0, k0, [-1, 0, 0]]]) { const L = Math.hypot(c - a, d - b) / 2.35, A = [a, 0, -b], B = [c, 0, -d], D = [c, H8, -d], E = [a, H8, -b]; for (const [q, s, t] of [[A, 0, 0], [B, L, 0], [D, L, H8], [A, 0, 0], [D, L, H8], [E, 0, H8]]) { p.push(...q); n.push(...N); u.push(s, v(t)) } }
    const b = new T.Mesh(JN.mk(p, n, u), new T.MeshStandardMaterial({ map: texOf(cvs(512, 1024, (g, w, h) => brick(g, w, h, true)), true), color: 0x8d9096, roughness: .85 })); b.castShadow = b.receiveShadow = true; G.add(b)
  }
  /* 一個立面＝由一端排到另一端的開間 [種類, 寬]。put(t, y, 深, 寬, 高, 厚, 色)：t 沿牆、深＝外緣到構件中心 */
  const face = (put, bays, top) => {
    let a = 0; for (const [ty, w, u] of bays) {
      const t = a + w / 2; a += w;
      if (ty === 'pier' || ty === 'dark') {
        const c = ty === 'pier' ? CR : DK, h = u || top; put(t, h / 2, .75, w, h, 1.5, c);
        if (ty === 'pier') { for (let n = 2; n < 26; n++) put(t, FL(n) - .2, .74, w + .02, .06, 1.52, JT); if (w > .95) for (const e of [-.16, .16]) put(t + e, 3.9, -.03, .1, 2.2, .1, '#d9dadb') }
        continue
      }
      if (ty === 'slot') { for (let n = 2; n < 26; n++) put(t, FL(n) - .65, 1.2, w, .95, .3, GY); continue }
      for (let n = 2; n < 26; n++) {
        const y = FL(n) - .65, g = FL(n) + .4, base = n < 4, door = (x, w1) => put(x, FL(n) + .98, 1.33, w1, 2.3, .08, WN), pn = (x, w1, h1, dp = 1.33) => put(x, FL(n) + 1.45, dp, w1, h1, .08, WN, 1), rail = (x, w1) => { put(x, g, .1, w1, 1.1, .04, GL); put(x, g + .57, .1, w1, .05, .08, FR) };
        if (ty === 'win') { put(t, y, .7, w, .95, 1.4, n === 2 ? BR : base ? GY : CR); put(t, g - .1, 1.15, w, .9, .1, GY); pn(t, Math.min(w - .1, 1.8), 1.5, 1.2); continue }
        if (ty === 'win2') put(t, y, .7, w, .95, 1.4, n === 2 ? BR : n % 2 ? GY : CR);
        else if (ty === 'core') put(t, y, n % 4 === 2 && n > 2 ? .7 : .95, w, .95, n % 4 === 2 && n > 2 ? 1.4 : .9, n % 4 === 2 && n > 2 ? CR : DK);
        else put(t, y, .7, w, .95, 1.4, ty === 'mid' && (n % 4 === 2 && n > 2 || n === 3) ? CR : base && n === 3 ? GY : BR);
        if (ty === 'mid') w > 4 ? (door(t - w * .33, 1.9), pn(t, 1.3, 1.2), door(t + w * .33, 1.7)) : door(t, 2.4); else if (ty === 'win2') door(t, w - .3);
        if (n === 25 && ty === 'mid') continue;
        if (ty === 'wall') { put(t, FL(n) + .95, 1.15, w, 2.3, .12, GY); pn(t - w * .32, 1.2, 1.4, 1.07); for (const e of [.02, .3]) put(t + w * e, FL(n) + 1.5, 1.07, .45, .85, .08, WN, 1) }
        else if (ty === 'balc') { put(t - w * .33, FL(n) + .95, 1.05, w * .34, 2.3, .1, GY); pn(t - w * .33, w * .28, 1.4, .98); door(t + w * .17, w * .5); rail(t + w * .17, w * .66) }
        else if (ty !== 'core') rail(t, w);
        else pn(t - w * .2, 1.3, 1.2)
      }
    }
  };
  /* 女兒牆 82.7、兩側段 84.2、中央頂冠 86.1：由圖 12-3 立面量得 */
  const PT = 82.7, ST = 84.2, CT8 = 86.1, along = (kf, s, from, d) => (t, y, dp, w, h, th, c, f) => box(from + d * t, y, kf + s * dp, w, h, th, c, f), side = (xf, s) => (t, y, dp, w, h, th, c, f) => box(xf + s * dp, y, K0 + t, th, h, w, c, f);
  /* 8 巷側（朝雄鋒），由車道端往 548 巷 */
  const front = along(K0, 1, X0, 1);
  face(front, [['pier', 1.17], ['win', 1.86], ['pier', .85], ['balc', 4.36], ['pier', .85, ST], ['win2', 1.75], ['pier', 1.01, CT8], ['mid', 6.22], ['pier', 1.22, CT8], ['mid', 5.81], ['pier', 1.2, CT8], ['win2', 2.2], ['pier', .8, ST], ['wall', 4.4], ['pier', .8], ['win', 1.5], ['pier', 1.2]], PT);
  /* 26 巷側（圖 11-26）：中央是深色服務核，每四層一道淺色橫帶 */
  const back = along(K1, -1, X1, -1), HB = [['pier', 1.2], ['win', 1.9], ['pier', .8], ['balc', 4.4], ['pier', .9, ST], ['win2', 1.9], ['pier', 1, ST]];
  face(back, [...HB, ['core', 5.4], ['dark', 1.6, H8 + 6.1], ['core', 6], ...HB.slice().reverse()], PT);
  /* 短邊：車道端照圖 12-2；548 巷端只有平面圖，中央畫成陽台 */
  const E8 = [['pier', 1.4], ['win', 2.55], ['pier', 1], ['slot', 1.25], ['pier', 1.85]];
  face(side(X0, 1), [...E8, ['win2', 2.6], ...E8.slice().reverse()], PT);
  face(side(X1, -1), [['pier', 1.4], ['win', 3.1], ['pier', 1], ['mid', 3.3], ['pier', 1.1], ['mid', 3.3], ['pier', 1], ['win', 3.1], ['pier', 1.4]], PT);
  /* 橫向線腳：4F 樓板下、25F 樓板下；女兒牆壓頂 */
  const ring = (y, h, out, c) => { const t = 1.2; for (const k of [K0 - out + t / 2, K1 + out - t / 2]) box(cx, y, k, W + 2 * out, h, t, c); for (const x of [X0 - out + t / 2, X1 + out - t / 2]) box(x, y, ck, t, h, DP + 2 * out - 2 * t, c) };
  for (const y of [10.25, 77.4]) { ring(y, .9, .15, CR); ring(y + .1, .06, .17, JT); ring(y + .5, .22, .38, CR) }
  const cap = (put, t0, t1, y, hb) => { const w = t1 - t0, t = (t0 + t1) / 2; put(t, y - hb / 2, .7, w, hb, 1.4, CR); put(t, y - .42, .68, w + .06, .05, 1.46, JT); put(t, y + .1, .65, w + .5, .24, 1.9, CR) };
  cap(front, 0, 8.24, PT, .9); cap(front, 29.3, 37.2, PT, .9); cap(front, 7.9, 11.4, ST, 1.4); cap(front, 25.8, 29.5, ST, 1.4); cap(front, 10.6, 26.5, CT8, 1.9);
  cap(back, 0, 9.3, PT, .9); cap(back, 27.9, 37.2, PT, .9); cap(back, 9, 12.4, ST, 1.4); cap(back, 24.8, 28.2, ST, 1.4);
  for (const f of [side(X0, 1), side(X1, -1)]) cap(f, 0, DP, PT, .9);
  /* 頂冠：25F 到頂的細柱、屋頂線的深色欄板；中央一個倒梯形收頭 */
  for (const t of [13.95, 16, 21, 23.2]) front(t, (77.6 + CT8) / 2, .55, .5, CT8 - 77.6, 1, CR);
  front(18.6, 81.5, 1.1, 14, 1.1, .2, GY); for (const t of [9.95, 27.4]) front(t, 81.3, .5, 2.2, .9, 1, CR); front(18.68, CT8 - .9, -.06, .7, 1.5, .2, CR);
  for (const f of [front, back]) for (const t of [6, 31.5]) f(t, 81.2, 1, 4.4, 1.4, .3, GY);
  box(cx, H8 + .05, ck, W - 2.8, .2, DP - 2.8, '#a8a49b');
  /* 屋突三層共 9 m（梯間、水箱、電梯機房）：高度照圖 12-1、位置照圖 11-24、造型顏色照圖 11-26、12-3；圖 12-2 的彩色透視沒有畫它（Sean 2026/12/24 指出），由 548 巷端量 */
  const PW = '#66615f', PF = '#7d7774', ph = (t0, t1, k0, k1, y0, y1, c = PW) => box(X1 - (t0 + t1) / 2, (y0 + y1) / 2, K0 + (k0 + k1) / 2, t1 - t0, y1 - y0, k1 - k0, c);
  ph(11.2, 18.5, 3.6, 11.2, H8, H8 + 8.9); ph(13.2, 18.2, 11.2, 18.2, H8, H8 + 8.9); ph(18.2, 21.2, 11.2, 16.3, H8, H8 + 8.9); ph(18.2, 26.3, 11, 18.2, H8, H8 + 3.2);
  for (const [y, h] of [[3.2, .55], [6.1, .55], [9, .5]]) ph(11, 18.7, 3.4, 11.3, H8 + y - h, H8 + y, PF);                          // 各層外露的梁
  for (const t of [11, 18]) for (const k of [3.4, 10.6]) ph(t, t + .7, k, k + .7, H8, H8 + 9, PF);                                // 四角柱
  /* 地面：鋪面、車道、植栽槽 */
  wall = false;
  const site = (x0, x1, k0, k1, y, c, h = .06) => box((x0 + x1) / 2, y, (k0 + k1) / 2, Math.abs(x1 - x0), h, k1 - k0, c), PV = '#c3beb4', PV2 = '#aaa3a0';
  site(-22.6, 1, 41, 62.5, .09, PV); site(-34.8, 20.5, 62.5, 88.6, .09, PV); site(-38.3, -34.8, 62.5, 88.6, .08, '#77777a');   // 4 m 通路
  site(-11.6, -8.2, 41, 66, .13, PV2); site(-24, -13.6, 80, 88.6, .13, '#8b888a');                                               // 入口步道、車道
  const bed = (x0, x1, k0, k1, c = '#5f8040') => { site(x0, x1, k0, k1, .3, '#8f8a80', .42); site(x0 - Math.sign(x0 - x1) * .18, x1 + Math.sign(x0 - x1) * .18, k0 + .18, k1 - .18, .62, c, .5) };
  bed(-.6, -7.6, 41.2, 42.8); bed(-11.8, -21.4, 41.2, 42.8);                                                                        // 8 巷側第一排
  bed(-.6, -7.4, 45.2, 51.8); bed(-11, -21.4, 45.2, 51.8); bed(-.6, -1.9, 51.8, 60.4); bed(-19.6, -21.4, 51.8, 57);              // 花園
  site(-3.6, -5.4, 46, 51.4, .9, '#a7a044', .12); site(-14, -15.8, 46, 51.4, .9, '#a7a044', .12); site(-17.4, -19, 47, 51.4, .9, '#b2607c', .12);
  bed(12.6, 2, 62.9, 65.6); bed(20.6, 19, 69.6, 84.4); bed(16.8, 15.4, 69.6, 84.4); bed(14.2, 6.6, 86.9, 88.5); bed(3.8, -13, 86.9, 88.5);
  const lit = new T.MeshStandardMaterial({ map: pane(0), roughness: .2, metalness: .1, emissive: 0xffffff, emissiveMap: pane(1), emissiveIntensity: 0 }); nightMats.push(lit);
  const MT = {
    tile: new T.MeshStandardMaterial({ map: tileT, vertexColors: true, roughness: .88 }), flat: new T.MeshStandardMaterial({ vertexColors: true, roughness: .78 }),
    alu: fresnelGlass(new T.MeshStandardMaterial({ map: aluT, vertexColors: true, roughness: .42, metalness: .2 }), { refl: .22, edge: .15 }), win: fresnelGlass(new T.MeshStandardMaterial({ map: lit.map, roughness: .15, metalness: .1 }), { refl: .55, edge: .2 }), lit,
    rail: fresnelGlass(new T.MeshStandardMaterial({ color: new T.Color('#5b7f9f').convertSRGBToLinear(), transparent: true, opacity: .42, roughness: .1, metalness: .1, depthWrite: false }), { refl: .7, edge: .4 })
  };
  for (const n in B8) { const q = B8[n], c = n === 'tile' || n === 'alu' || n === 'flat', o = new T.Mesh(JN.mk(q.pos, q.nor, q.uv, c ? q.col : null), MT[n]); o.castShadow = n !== 'rail'; o.receiveShadow = true; if (n === 'lit') NP.boxes(o, 36); G.add(o) }
  /* 夜間照明：照計畫書圖 12-3，18–21 點全開。燈位由立面圖量得；圖上只有 8 巷側，其他三面沒有資料所以不加。
     21–24 點只留頂冠和入口、0–6 點只留入口 */
  {
    const WM = [1, .9, .7], CW = [.8, .9, 1], dot = [], wash = [], add = (L, t, y, dp, w, h, c, a) => L.push([X0 + t, y, K0 + dp, w, h, c.map(v => v * a)]);
    for (let n = 2; n < 26; n++) for (const [t, c] of [[6.9, WM], [9.77, WM], [12.87, WM], [17.3, WM], [21.25, CW], [27.4, WM]]) if (n > 2 || t > 7) add(dot, t, FL(n) + 2.05, -.1, 4.4, 4.4, c, .85);   // 陽台天花燈
    for (const t of [8.66, 11.3, 18.68, 25.7, 28.9]) for (let y = 7; y < 79; y += 3.2) add(wash, t, y, -.12, 2.8, 7.4, WM, .13);                                                          // 洗到柱面的光
    for (const t of [.6, 11.3, 18.68, 25.7, 36.6]) { add(dot, t, 3.1, -.16, 2.2, 5, WM, .9); add(wash, t, 3.1, -.17, 4.6, 6, WM, .45) }                                                     // 一樓柱上壁燈
    for (const [t, c] of [[12.4, WM], [15, WM], [17.2, CW], [20.2, CW], [22.2, CW], [24.2, CW]]) { add(wash, t, 84.2, -.14, 4.4, 3.6, c, .5); add(wash, t, 84, 3.3, 5, 5, c, .6) }        // 頂冠橫梁下的燈，也打在後面的屋突牆上
    for (const t of [9.95, 27.4]) add(wash, t, 82.9, -.14, 3.6, 3, WM, .7);
    const od = q => q[1] < 5 ? 0 : q[1] > 80 ? 1 : 2; dot.sort((a, b) => od(a) - od(b)); wash.sort((a, b) => od(a) - od(b));
    const im = [[dot, [[0, 1], [.07, .95], [.13, .42], [.32, .2], [.62, .06], [1, 0]]], [wash, [[0, .8], [.3, .55], [.6, .2], [.85, .04], [1, 0]]]].map(([Q, st]) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      for (const [t, a] of st) rg.addColorStop(t, `rgba(255,255,255,${a})`); g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
      const m = new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide }), o = new T.InstancedMesh(new T.PlaneGeometry(1, 1), m, Q.length), q = new T.Object3D(), k = new T.Color();
      Q.forEach(([x, y, kk, w, h, c], i) => { q.position.set(x, y, -kk); q.scale.set(w, h, 1); q.updateMatrix(); o.setMatrixAt(i, q.matrix); o.setColorAt(i, k.setRGB(...c)) });
      const N1 = [0, 1, 2].map(p => Q.filter(q => p === 0 || q[1] < 5 || p === 1 && q[1] > 80).length); NP.reg(p => { o.count = N1[p] }); o.visible = false; o.raycast = () => { }; G.add(o); return o
    });
    let e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(v) { e = v; for (const o of im) { o.visible = v > .03; o.material.opacity = Math.min(1, v * 1.3) } } })
  }
  /* 喬木 34 株：位置由圖 11 量（圖 12-11 px → 公尺） */
  const P = (x, y) => [1 - (x - 667) / 15.9, 41 + (y - 380) / 15.9], TR = [];
  for (const y of [388, 451]) for (const x of [714, 780, 874, 940, 1002]) TR.push([...P(x, y), 7.5, 0]);                          // 光蠟樹
  for (const x of [470, 550, 629, 708, 787, 866]) TR.push([...P(x, 1120), 7.5, 0]);
  for (const x of [714, 874, 1002]) TR.push([...P(x, 513), 6.2, 2]); for (const x of [780, 940]) TR.push([...P(x, 513), 6.2, 1]); TR.push([...P(1002, 578), 6, 3]);
  TR.push([...P(406, 750), 7.8, 1]); for (const y of [846, 910, 972, 1035]) for (const x of [342, 403]) TR.push([...P(x, y), 7.8, 1]);   // 樟樹
  for (const x of [504, 567, 631]) TR.push([...P(x, 747), 6.4, 1]);                                                                // 杜英
  const n = TR.length, cr = new T.InstancedMesh(crownGeo('round'), LEAFV, n), tk = new T.InstancedMesh(new T.CylinderGeometry(.1, .16, 1, 6), M.trunk, n), q = new T.Object3D(), HUE = ['#7f9a4e', '#4f7a3c', '#b98a4a', '#b57a80'];
  TR.forEach(([x, k, h, t], i) => {
    q.rotation.set(0, i * 1.7, 0); q.position.set(x, h * .66, -k); q.scale.set(2.05, h * .3, 2.05); q.updateMatrix(); cr.setMatrixAt(i, q.matrix); cr.setColorAt(i, C(HUE[t]));
    q.position.set(x, h * .24, -k); q.scale.set(1, h * .5, 1); q.updateMatrix(); tk.setMatrixAt(i, q.matrix)
  }); cr.castShadow = true; G.add(cr, tk)
}
