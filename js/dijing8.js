// 帝景 8 號都更案（江子翠段第三崁小段 148-12 地號等 17 筆）完工模擬：依 2024/9 都更計畫書
// 量體與高度＝圖 11-10、11-21、表 11-2；外牆＝圖 12-2；樹木與綠地＝圖 12-10、12-11（34 株）。尚在審議，細部比例為目測
{
  const G = new T.Group(); G.position.set(8.2, 0, 6.3);   /* 位置照都更計畫書圖 5-4、11-10 換算，不跟著雄鋒走 */
  G.rotation.copy(tower.rotation); G.scale.copy(tower.scale); JN.d8.solid.add(G);
  /* 座標沿用本案大樓：x＝＋548 巷側、K＝大樓背後的距離（26 巷方向），畫的時候 z＝−K */
  const X0 = -24.5, X1 = 12.7, K0 = 66, K1 = 84.7, W = X1 - X0, DP = K1 - K0, cx = (X0 + X1) / 2, ck = (K0 + K1) / 2, FH8 = 3.2, B0 = 10.6, H8 = 81.4, NF8 = 22;
  const o = { pos: [], nor: [], col: [] }, C = h => JNF.col(h), box = (x, y, k, w, h, d, c) => JNF.obox(o, x, y, -k, 1, 0, w, h, d, C(c));
  const CR = '#d8ccb6', CR2 = '#c9bca5', BR = '#7a4e33', GY = '#6d6a68', RL = '#8fb0cc', DK = '#45413f';
  /* 內縮的牆體：窗格貼圖，夜裡會亮 */
  {
    const p = [[], [], []], q = [[X0 + 1.4, K0 + 1.4], [X1 - 1.4, K0 + 1.4], [X1 - 1.4, K1 - 1.4], [X0 + 1.4, K1 - 1.4]].flatMap(([x, k]) => [x, -k]); JN.prism(q, H8, FH8, p[0], p[1], p[2]);
    const [t, te] = JN.facTex('#4d4946', '#5a5552', '#263645'), m = new T.MeshStandardMaterial({ map: t, emissiveMap: te, emissive: 0xffffff, emissiveIntensity: 0, roughness: .6 }); nightMats.push(m);
    const b = new T.Mesh(JN.mk(p[0], p[1], p[2]), m); b.castShadow = b.receiveShadow = true; G.add(b)
  }
  /* 長邊：由角落往中央的開間 [種類, 寬]；pier 直柱、win 窗、balc 陽台 */
  const HALF = [['pier', 1.5], ['win', 2], ['pier', 1], ['balc', 3.9], ['pier', 1.2], ['win2', 1.8], ['pier', 1.4], ['mid', 5.3], ['pier', .5]];
  for (const [kf, s] of [[K0, 1], [K1, -1]]) for (const side of [-1, 1]) {
    let a = W / 2; const at = d => kf + s * d;                                     // d＝從外緣往內的深度
    for (const [ty, w] of HALF) {
      const x = cx + side * (a - w / 2); a -= w;
      if (ty === 'pier') { const h = H8 + (w > .6 ? 1 : 0); box(x, h / 2, at(.8), w, h, 1.6, CR); continue }
      for (let f = 0; f <= NF8; f++) {
        const y = B0 + f * FH8; if (y > H8 - .1) break;
        if (ty === 'win') box(x, y + .45, at(.95), w, 1.05, .7, CR2);
        else if (ty === 'win2') box(x, y + .5, at(1), w, 1, .6, GY);
        else {
          const cream = ty === 'mid' && f % 4 === 3;                               // 中央陽台每四層一道淺色橫帶
          box(x, y, at(.55), w, cream ? .95 : .6, 1.1, cream ? CR : BR); box(x, y + .95, at(.12), w, .95, .07, RL);
        }
      }
      for (const y of [4.4, 7.4]) box(x, y, at(.6), w, .8, 1, ty === 'win2' ? GY : y < 5 ? BR : CR2);
    }
  }
  /* 短邊：直柱＋每層淺色窗台的格子 */
  for (const [xf, s] of [[X0, 1], [X1, -1]]) {
    for (const [k, w] of [[K0 + 1.6 + .5, 1], [K0 + 5.2, .9], [ck - 1.7, 1], [ck + 1.7, 1], [K1 - 5.2, .9], [K1 - 2.1, 1]]) box(xf + s * .7, (H8 + 1) / 2, k, 1.4, H8 + 1, w, CR);
    for (let f = 0; f <= NF8; f++) { const y = B0 + f * FH8; if (y > H8 - .1) break; box(xf + s * 1, y + .4, ck, .8, 1, DP - 3.2, f % 1 ? GY : CR2) }
    for (const y of [4.4, 7.4]) box(xf + s * 1, y, ck, .8, .8, DP - 3.2, CR2)
  }
  /* 橫向線腳：基座頂、24 樓、女兒牆 */
  const ring = (y, h, out, c) => { const t = 1.2; for (const k of [K0 - out + t / 2, K1 + out - t / 2]) box(cx, y, k, W + 2 * out, h, t, c); for (const x of [X0 - out + t / 2, X1 + out - t / 2]) box(x, y, ck, t, h, DP + 2 * out - 2 * t, c) };
  ring(B0 - .5, .9, .3, CR); ring(B0 + .1, .3, .5, CR); ring(H8 - 6.6, .8, .3, CR); ring(H8 - 6, .3, .55, CR); ring(H8 + 1, .8, .25, CR); ring(H8 + 1.5, .25, .5, CR);
  box(cx, H8 + .05, ck, W - 2.8, .2, DP - 2.8, '#a8a49b');
  /* 頂冠：中央兩段升高的鏤空框架，後面是屋突 */
  for (const k of [K0 + .8, K1 - .8]) for (const [hw, h] of [[10.2, 4.2], [7.6, 8.6]]) {
    box(cx, H8 + h, k, hw * 2, 1, 1.5, CR); box(cx, H8 + h + .6, k, hw * 2 + .7, .25, 2, CR); const n = hw > 8 ? 1 : 7;
    for (let i = 0; i <= n; i++) box(cx - hw + .5 + (2 * hw - 1) * i / n, H8 + h / 2, k, i === 0 || i === n ? 1 : .6, h, 1.3, CR)
  }
  for (const sx of [-1, 1]) { box(cx + sx * 7.1, H8 + 8.6, ck, 1, 1, DP - 3, CR); box(cx + sx * 9.7, H8 + 4.2, ck, 1, .9, DP - 3, CR) }
  box(cx, H8 + 4, ck, 11, 8, 8.5, DK); box(cx, H8 + 8.1, ck, 11.6, .3, 9.1, CR2);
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
