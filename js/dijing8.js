// 帝景 8 號都更案（江子翠段第三崁小段 148-12 地號等 17 筆）完工模擬：依 2024/9 都更計畫書
// 量體與高度＝圖 11-10、11-21、表 11-2；外牆＝圖 12-2、12-3、11-26；樹木與綠地＝圖 12-10、12-11（34 株）。尚在審議，細部比例為目測
{
  const G = new T.Group(); G.position.set(8.2, 0, 6.3);   /* 位置照都更計畫書圖 5-4、11-10 換算，不跟著雄鋒走 */
  G.rotation.copy(tower.rotation); G.scale.copy(tower.scale); JN.d8.solid.add(G);
  /* 座標沿用本案大樓：x＝＋548 巷側、K＝大樓背後的距離（26 巷方向），畫的時候 z＝−K */
  const X0 = -24.5, X1 = 12.7, K0 = 66, K1 = 84.7, W = X1 - X0, DP = K1 - K0, cx = (X0 + X1) / 2, ck = (K0 + K1) / 2, FH8 = 3.2, H8 = 81.4;
  const FL = n => 4.6 + FH8 * (n - 2);                                              // 圖 12-1 各層樓板：2F＝4.6、25F＝78.2、屋頂 81.4
  const o = { pos: [], nor: [], col: [] }, C = h => JNF.col(h), box = (x, y, k, w, h, d, c) => JNF.obox(o, x, y, -k, 1, 0, w, h, d, C(c));
  /* 圖 12-2 材質：淺色二丁掛、深色二丁掛、褐色鋁包板、深藍玻璃（日照會提亮，這裡取較深的值） */
  const CR = '#cbbfa5', JT = '#9a8f77', BR = '#664631', GY = '#52575f', GL = '#4e6784', DK = '#403d3f', FR = '#77797c';
  /* 內縮的牆體：深色牆、深藍窗，樓層線對齊實際樓板；夜裡窗會亮 */
  {
    const p = [[], [], []], q = [[X0 + 1.4, K0 + 1.4], [X1 - 1.4, K0 + 1.4], [X1 - 1.4, K1 - 1.4], [X0 + 1.4, K1 - 1.4]].flatMap(([x, k]) => [x, -k]); JN.prism(q, H8 + 1.8, FH8, p[0], p[1], p[2]);
    const [t, te] = JN.facTex('#2c2b2e', '#353336', '#16233f'), m = new T.MeshStandardMaterial({ map: t, emissiveMap: te, emissive: 0xffffff, emissiveIntensity: 0, roughness: .5 }); nightMats.push(m);
    const b = new T.Mesh(JN.mk(p[0], p[1], p[2]), m); b.position.y = -1.8; b.castShadow = b.receiveShadow = true; G.add(b)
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
        const y = FL(n) - .65, g = FL(n) + .4, base = n < 4;
        if (ty === 'win') { put(t, y, .5, w, .95, 1, n === 2 ? BR : base ? GY : CR); put(t, g, 1.15, w, 1.1, .1, GY); put(t, FL(n) + 1.35, 1.25, .07, 1.9, .08, FR); continue }
        if (ty === 'win2') put(t, y, .5, w, .95, 1, n === 2 ? BR : n % 2 ? GY : CR);
        else if (ty === 'core') put(t, y, n % 4 === 2 && n > 2 ? .5 : .9, w, .95, 1, n % 4 === 2 && n > 2 ? CR : DK);
        else put(t, y, .5, w, .95, 1, ty === 'mid' && (n % 4 === 2 && n > 2 || n === 3) ? CR : base && n === 3 ? GY : BR);
        if (n === 25 && ty === 'mid') continue;
        if (ty === 'wall') { put(t, FL(n) + .95, 1.15, w, 2.3, .12, GY); put(t - w * .32, FL(n) + 1.3, 1.07, 1.1, 1.3, .06, '#1b2946'); for (const e of [.02, .3]) put(t + w * e, FL(n) + 1.5, 1.07, .42, .8, .06, '#1b2946') }
        else if (ty === 'balc') { put(t - w * .33, FL(n) + .95, 1.05, w * .34, 2.3, .1, GY); put(t - w * .33, FL(n) + 1.25, .98, w * .26, 1.4, .06, '#1b2946'); put(t + w * .17, g, .1, w * .66, 1.15, .06, GL) }
        else if (ty !== 'core') put(t, g, .1, w, 1.15, .06, GL);
        else put(t - w * .2, FL(n) + 1.3, 1.36, 1.3, 1.2, .1, '#1b2946')
      }
    }
  };
  /* 女兒牆 82.7、兩側段 84.2、中央頂冠 86.1：由圖 12-3 立面量得 */
  const PT = 82.7, ST = 84.2, CT8 = 86.1, along = (kf, s, from, d) => (t, y, dp, w, h, th, c) => box(from + d * t, y, kf + s * dp, w, h, th, c), side = (xf, s) => (t, y, dp, w, h, th, c) => box(xf + s * dp, y, K0 + t, th, h, w, c);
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
  const site = (x0, x1, k0, k1, y, c, h = .06) => box((x0 + x1) / 2, y, (k0 + k1) / 2, Math.abs(x1 - x0), h, k1 - k0, c), PV = '#c3beb4', PV2 = '#aaa3a0';
  site(-22.6, 1, 41, 62.5, .09, PV); site(-34.8, 20.5, 62.5, 88.6, .09, PV); site(-38.3, -34.8, 62.5, 88.6, .08, '#77777a');   // 4 m 通路
  site(-11.6, -8.2, 41, 66, .13, PV2); site(-24, -13.6, 80, 88.6, .13, '#8b888a');                                               // 入口步道、車道
  const bed = (x0, x1, k0, k1, c = '#5f8040') => { site(x0, x1, k0, k1, .3, '#8f8a80', .42); site(x0 - Math.sign(x0 - x1) * .18, x1 + Math.sign(x0 - x1) * .18, k0 + .18, k1 - .18, .62, c, .5) };
  bed(-.6, -7.6, 41.2, 42.8); bed(-11.8, -21.4, 41.2, 42.8);                                                                        // 8 巷側第一排
  bed(-.6, -7.4, 45.2, 51.8); bed(-11, -21.4, 45.2, 51.8); bed(-.6, -1.9, 51.8, 60.4); bed(-19.6, -21.4, 51.8, 57);              // 花園
  site(-3.6, -5.4, 46, 51.4, .9, '#a7a044', .12); site(-14, -15.8, 46, 51.4, .9, '#a7a044', .12); site(-17.4, -19, 47, 51.4, .9, '#b2607c', .12);
  bed(12.6, 2, 62.9, 65.6); bed(20.6, 19, 69.6, 84.4); bed(16.8, 15.4, 69.6, 84.4); bed(14.2, 6.6, 86.9, 88.5); bed(3.8, -13, 86.9, 88.5);
  const mesh = new T.Mesh(JN.mk(o.pos, o.nor, null, o.col), new T.MeshStandardMaterial({ vertexColors: true, roughness: .78 })); mesh.castShadow = mesh.receiveShadow = true; G.add(mesh);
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
