/* ---------- 西寧國宅（西寧大樓，西寧南路 4 號）與改建後的福星社會住宅二區。Sean 2026/12/27：「西寧國宅和大稻埕河濱的改進」 ----------
   拆除前：輪廓、天井、屋頂高度＝臺北市都發局 114 年模型（主體 54.8 m、梯塔 60.6 m、裙樓約 18 m）；外牆照 2026 年 2 月新聞實景照：米色與深褐橫帶、鐵窗遮雨棚、街角「西寧」字樣。
   完工後：地上 27 層、地下 5 層、約 1,000 戶，最快 2032 年完工（都發局說明，NOWnews 2026/02）。外觀照都發局模擬圖與量體示意；各棟位置、尺寸、樓高為推估，二樓空橋還沒定案所以不畫。
   原訂 2026/9/30 市場搬遷、10 月起拆除；現場拆到哪裡沒有查到，所以預設顯示拆除前 */
const XINING = (() => {
  const NB = [3021.2, -1587.7, 3019.8, -1581.9, 3025.7, -1580.4, 3029.5, -1576.9, 3047.8, -1573.4, 3047.1, -1569.5, 3031.5, -1573.5, 3031, -1571.6, 3046.7, -1567.5, 3045.7, -1563.9, 3027.6, -1569.6, 3022.6, -1568.7, 3016.4, -1570.6, 3014.9, -1564.3, 3049.9, -1555.1, 3049.5, -1553.1, 3061.7, -1549.9, 3062.2, -1551.9, 3097.1, -1542.6, 3098.8, -1548.5, 3088.6, -1553.4, 3070.5, -1557, 3071.3, -1561.1, 3086.9, -1557, 3087.4, -1558.9, 3071.8, -1563, 3072.7, -1566.5, 3095.5, -1559.6, 3096.1, -1561.9, 3101.7, -1560.3, 3103.2, -1566.1, 3068.3, -1575.3, 3068.7, -1577.3, 3056.6, -1580.6, 3056, -1578.7];
  const NH = [[3061.4, -1569.9, 3071, -1567.3, 3070.4, -1563.4, 3060.2, -1566.1], [3059.7, -1564.1, 3070, -1561.4, 3069, -1557.9, 3059, -1560], [3049.8, -1572.9, 3059.3, -1570.4, 3058.7, -1566.4, 3048.6, -1569.1], [3048, -1567.2, 3058.2, -1564.5, 3057, -1560.6, 3047.4, -1563.1]];
  const SB = [3002.2, -1548.8, 3000.7, -1543, 3003, -1541.2, 3019.8, -1536.9, 3018.9, -1532.8, 3009.3, -1535.4, 3008.8, -1533.6, 3018.5, -1531.1, 3017.6, -1527.4, 3005.4, -1531.6, 3005.1, -1530.4, 3000.3, -1531.6, 2997.6, -1531.3, 2996.1, -1525.4, 3008.8, -1519.8, 3016.2, -1518, 3019.3, -1519.3, 3039.2, -1514, 3038.8, -1512.1, 3051.1, -1508.8, 3051.5, -1510.8, 3065.8, -1506.9, 3067.4, -1512.9, 3060.6, -1516.9, 3048, -1519.4, 3049, -1523, 3058.7, -1520.4, 3059.3, -1522.3, 3049.5, -1524.8, 3050.7, -1528.8, 3062.4, -1524.3, 3062.6, -1525.7, 3070.5, -1524.6, 3071.8, -1530.5, 3046.9, -1539.2, 3045.5, -1537.4, 3025.4, -1542.7, 3023.3, -1545.4, 3011.1, -1548.7, 3007.8, -1547.4];
  const SH = [[3039.2, -1531.7, 3048.7, -1529.3, 3048, -1525.3, 3037.9, -1528], [3037.3, -1526.1, 3047.6, -1523.4, 3046.7, -1519.8, 3036.7, -1522], [3021.8, -1536.3, 3037.1, -1532.3, 3036.4, -1528.2, 3020.4, -1532.6], [3019.9, -1530.7, 3035.9, -1526.5, 3034.9, -1522.8, 3019.2, -1526.6]];
  /* 裙樓：官方輪廓的四塊低層，加上大樓底下 */
  const LOW = [[3038.2, -1558.1, 3033.6, -1540.4, 3071.8, -1530.4, 3074.8, -1548.5], [3048, -1595, 3044, -1593, 3042.8, -1581.9, 3081.6, -1571.6, 3085.6, -1581.7, 3083.3, -1585.7], [3026, -1517.4, 3024.9, -1505.1, 3060.3, -1495.9, 3064.4, -1498.6, 3064.8, -1507], [3103.2, -1566, 3088.5, -1561, 3088.5, -1552.2, 3097.1, -1542.4, 3101.9, -1541.1, 3107.8, -1564.7]];
  const CORE = [[3004.6, -1536], [3026.3, -1573.6], [3091.5, -1557], [3063.2, -1520]], X = 3047, Z = -1540, U = [.967, .255], V = [-.255, .967];
  const w = (a, b) => [X + U[0] * a + V[0] * b, Z + U[1] * a + V[1] * b], rc = (a, b, l, d) => [w(a - l / 2, b - d / 2), w(a + l / 2, b - d / 2), w(a + l / 2, b + d / 2), w(a - l / 2, b + d / 2)].flat();
  /* 完工後的四棟：中心、長、寬 */
  const TWR4 = [[-20, -17, 27, 25], [21, -20, 25, 24], [-22, 18, 25, 24], [20, 17, 27, 25]], H27 = 90.3, now = new T.Group(), fut = new T.Group(); let mode = 0; fut.visible = false;
  const alt = { win: 1, names: ['拆除前', '完工後（模擬）'], get: () => mode, set(v) { mode = v ? 1 : 0; now.visible = !mode; fut.visible = !!mode; markShadow(true, false) }, note: () => mode ? '模擬：福星社會住宅二區，地上 27 層，約 1,000 戶，最快 2032 年完工。外觀照市府模擬圖，各棟位置與樓高為推估；跨忠孝西路的天橋市府還沒定案' : '1982 年落成，地上 16 層。原訂 2026 年 10 月起拆除，現場進度沒查到，這裡是拆除前的樣子（高約 55 m，上面寫的 90 m 是改建後）' };
  const old = (x, z) => { const a = (x - X) * U[0] + (z - Z) * U[1], b = (x - X) * V[0] + (z - Z) * V[1]; return a > -52 && a < 56 && Math.abs(b) < 47 };
  const rn = k => Math.abs(Math.sin(k * 12.9898 + 4.1) * 43758.5453) % 1;
  function before() {
    const { C, K, prism, on, lamp, done } = ZHONGHE.group(X, Z, now), BG = C('#c9b79c'), B2 = C('#bba88c'), BR = C('#5d3c33'), GL = C('#3d464b'), CN = C('#4a4540'), RF = C('#8f8a80'), DK = C('#2c2b2a'), CO = C('#a99a84'), SG = C('#8f8d88'), SHP = ['#2f7f8c', '#3f7d4d', '#b8452f', '#c9a13a', '#8a8f94'].map(C);
    /* 有天井的主體：外牆、天井內牆、挖洞的屋頂 */
    const hollow = (f, H, y0, y1) => {
      const P = r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(new T.Vector2(r[i], r[i + 1])); return o }, l = p => [Z - p.y, y1, p.x - X], a = P(f), hs = H.map(P), q = a.concat(...hs);
      for (const t of T.ShapeUtils.triangulateShape(a, hs)) K.tri(l(q[t[0]]), l(q[t[1]]), l(q[t[2]]), RF, [0, 1, 0]);
      for (const [r, s] of [[f, 1], ...H.map(h => [h, -1])]) for (const e of JNF.edges(r)) JNF.obox(K.o, e.mx - s * e.nx * .1, (y0 + y1) / 2, e.mz - s * e.nz * .1, e.ux, e.uz, e.L, y1 - y0, .2, s > 0 ? BG : B2)
    };
    const Y0 = 18.2, H = 54.8, N = 12, fh = (H - Y0) / N; let k = 0;
    for (const [f, h] of [[NB, NH], [SB, SH]]) {
      hollow(f, h, 0, H); for (const c of h) prism(c, 0, 2, DK);
      for (const e of JNF.edges(f)) {
        if (e.L < 2.5) continue; const n = Math.max(1, Math.round(e.L / 3.3)), W = e.L / n;
        for (let i = 0; i < N; i++) { const y = Y0 + fh * i; on(e, e.L / 2, y + 2.05, e.L, 1.35, .14, BR);
          for (let j = 0; j < n; j++) { const t = W * (j + .5), r = rn(++k); on(e, t, y + 2.05, W * .66, 1.2, .2, GL); if (r < .62) { on(e, t, y + 2.85, W * .72, .1, 1.05, CN); if (r < .4) on(e, t, y + 1.75, W * .66, .75, .7, CN) } else if (r > .86) on(e, t + W * .3, y + .7, .85, .6, .6, SG) }
        }
        on(e, e.L / 2, H + .5, e.L, 1.2, .3, BG)
        for (const y of [5.1, 9.9, 14.3]) on(e, e.L / 2, y, e.L, 1.15, .15, BR); for (let j = 0; j < n; j++) for (const y of [2.6, 7.6, 12.2]) on(e, W * (j + .5), y, W * .7, y < 3 ? 2.8 : 1.5, .2, GL);
      }
      for (const e of h.flatMap(JNF.edges)) for (let i = 0; i < 16; i++) { const y = 2.5 + i * 3.25; JNF.obox(K.o, e.mx - e.nx * .2, y, e.mz - e.nz * .2, e.ux, e.uz, e.L, .9, .25, CO) }
    }
    for (const [x, z] of CORE) { JNF.obox(K.o, x, 30.3, z, U[0], U[1], 8.4, 60.6, 8.2, BG); JNF.obox(K.o, x, 60.8, z, U[0], U[1], 8.9, .5, 8.7, BR) }
    /* 屋頂水塔、加蓋 */
    for (let i = 0; i < 26; i++) { const a = -30 + rn(i + 70) * 62, s = i % 2 ? -1 : 1, b = s < 0 ? -21 - rn(i + 9) * 3 + a * .02 : 14 + rn(i + 9) * 3; const [x, z] = w(a, b), [p, q] = w(a + 1.5, b); if (![...NH, ...SH].some(h => JNF.within ? JNF.within(x, z, h) : 0)) JNF.obox(K.o, (x + p) / 2, H + 1.2, (z + q) / 2, U[0], U[1], 2 + rn(i) * 2, 2 + rn(i + 5), 2.2, i % 3 ? SG : B2) }
    /* 裙樓：四層，米褐相間、底層騎樓與店面 */
    LOW.forEach(f => { prism(f, 4.4, Y0, BG); prism(JNF.scale(f, .86), 0, 4.4, DK); for (const e of JNF.edges(f)) { if (e.L < 3) continue; for (const y of [5.1, 9.9, 14.3]) on(e, e.L / 2, y, e.L, 1.15, .16, BR); const n = Math.max(1, Math.round(e.L / 4)), W = e.L / n; for (let j = 0; j < n; j++) { const t = W * (j + .5); for (const y of [7.6, 12.2]) on(e, t, y, W * .8, 1.5, .22, GL); on(e, W * j + .5, 2.2, .8, 4.4, .8, CO); on(e, t, 3.8, W * .8, .95, .5, SHP[++k % 5]); lamp(e, t, 3, .7) } on(e, e.L / 2, Y0 + .4, e.L, 1, .3, BG) } });
    /* 街角立面的店名：照實景照，寫「西寧」 */
    { const e = JNF.edges(LOW[1]).sort((a, b) => a.nz - b.nz)[0], c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#c9b79c'; g.fillRect(0, 0, 512, 160); g.fillStyle = '#5f5a53'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 118px "Noto Sans TC","PingFang TC",sans-serif'; g.fillText('西寧', 370, 82); g.font = '700 50px "Noto Sans TC","PingFang TC",sans-serif'; g.fillText('電子商場', 120, 48); g.fillText('傳統市場', 120, 112);
      const x = new T.CanvasTexture(c); x.anisotropy = 4; x.encoding = T.sRGBEncoding; const m = new T.MeshStandardMaterial({ map: x, roughness: .9 }); dimN(m, .5); const p = new T.Mesh(new T.PlaneGeometry(9.6, 3), m); p.position.set(e.mx + e.nx * .25, 16.4, e.mz + e.nz * .25); p.rotation.y = Math.atan2(e.nx, e.nz); now.add(p) }
    /* 西寧南路側的廣場 */
    prism([3078, -1537, 3103, -1540, 3093, -1492, 3067, -1494], 0, .5, C('#a89f93'));
    done()
  }
  function after() {
    const { C, K, prism, on, lamp, done } = ZHONGHE.group(X, Z, fut), WH = C('#eceeef'), W2 = C('#d4d8da'), DK = C('#44474c'), D2 = C('#33363b'), GL = C('#7f929e'), BK = C('#b06a52'), GR = [C('#5c8045'), C('#75984f'), C('#4c6f3c')], SH = C('#dfe3e2'); let k = 0;
    const tower4 = (f, h, n, y0, top) => {
      const fh = (h - y0) / n; prism(f, y0 - .5, h, DK); JNF.edges(f).forEach((e, q) => {
        const L = e.L, fr = Math.min(6, L * .24);
        on(e, q % 2 ? fr / 2 : L - fr / 2, (y0 + h + (top ? 7 : 1.5)) / 2, fr, h - y0 + (top ? 7 : 1.5), .9, WH);   /* 白色直框 */
        const s0 = q % 2 ? fr : 0, l = L - fr, nb = Math.max(2, Math.round(l / 5)), W = l / nb;
        for (let i = 0; i < n; i++) { const y = y0 + fh * i, belt = i % 9 === 0; on(e, (q % 2 ? fr / 2 : L - fr / 2), y + 1.8, 1, 1.2, 1, D2);
          if (belt) on(e, s0 + l / 2, y + .1, l, .9, 1.7, WH);
          for (let j = 0; j < nb; j++) { const t = s0 + W * (j + .5), r = rn(++k); on(e, t, y + 1.9, W * .62, 1.7, .12, GL); if (!belt && (j + (i >> 2) + q) % 3) { on(e, t, y + .55, W * .98, 1, 1.5, (i + j) % 5 ? WH : W2); if (r < .2) on(e, t + W * .15, y + 1.35, W * .5, .75, 1.3, GR[k % 3]) } lamp(e, t, y + 1.9, .34) } }
        on(e, L / 2, h + .5, L, 1.3, .9, WH); if (top) on(e, L / 2, h + 6.6, L, .8, .9, WH)
      });
      if (top) { prism(JNF.scale(f, .5), h, h + 7.5, W2); prism(JNF.scale(f, .8), h, h + .6, GR[0]) } else prism(JNF.scale(f, .86), h, h + .8, GR[1])
    };
    const Y0 = 14.7; TWR4.forEach(t => tower4(rc(...t), H27, 24, Y0, true));
    prism(rc(0, 0, 18, 18), Y0, H27 + 3, W2);                                                         /* 中間的電梯核心 */
    tower4(rc(0, -33, 24, 13), 46.7, 10, Y0); tower4(rc(39, -2, 13, 24), 46.7, 10, Y0);                  /* 沿街較低的量體 */
    /* 1–3F 市場、店鋪、長照 */
    const pd = rc(1, -1, 88, 78); prism(pd, 5, Y0, W2); prism(JNF.scale(pd, .95), 0, 5, BK); prism(JNF.scale(pd, .97), Y0, Y0 + .5, GR[1]);
    for (const e of JNF.edges(pd)) { const n = Math.round(e.L / 5.5), W = e.L / n; for (let j = 0; j < n; j++) { const t = W * (j + .5); on(e, t, 12.2, W * .8, 2.6, .2, GL); on(e, t, 8.6, W * .8, 2, .2, GL); on(e, W * j, 2.5, .9, 5, .9, WH); lamp(e, t, 3, .9); lamp(e, t, 12, .5) }
      const m = Math.round(e.L / 1.5); for (let j = 0; j < m; j++) { const t = e.L * (j + .5) / m; on(e, t, 6 + Math.sin(t * .16) * .9, e.L / m + .05, .5, 3.6 + Math.sin(t * .16 + 1) * 1.2, SH) } }   /* 波浪狀白色雨遮 */
    /* 二樓天橋：從東北角跨過忠孝西路，過了馬路分兩支，一支彎進玉泉公園慢慢下到地面，一支往東到路口對角。照官方模擬圖；市府說還沒定案，路線、寬度、高度都是推估 */
    const YD = 6.6, sm = p => new T.CatmullRomCurve3(p.map(([x, z, y = YD]) => new T.Vector3(x, y, z)), false, 'centripetal').getPoints(p.length * 9), sg = (a, b, off, y, h, d, c) => { const L = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L; JNF.obox(K.o, (a.x + b.x) / 2 - uz * off, (a.y + b.y) / 2 + y, (a.z + b.z) / 2 + ux * off, ux, uz, L + .25, h, d, c) };
    for (const [p, w] of [[[[3072, -1570], [3088, -1578], [3099, -1592], [3104, -1608], [3105, -1622]], 5], [[[3099, -1592], [3104, -1608], [3104, -1624], [3097, -1636, 6.2], [3082, -1640, 4.9], [3062, -1637, 2.8], [3040, -1631, .4]], 4], [[[3100, -1596], [3107, -1612], [3121, -1623], [3141, -1629]], 4]]) {
      const q = sm(p); for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i]; sg(a, b, 0, 0, .35, w, SH); if (a.y > 1.2) sg(a, b, 0, -.4, .5, w * .55, W2); for (const s of [-1, 1]) { const o = s * w / 2; if (![[3100, -1597], [3103, -1606], [3105, -1613]].some(r => Math.hypot(a.x - r[0], a.z - r[1]) < 7)) { sg(a, b, o, .15, .85, .22, WH); sg(a, b, o, 1.2, .08, .08, W2) } } }
    }
    for (const [x, z, y] of [[3089, -1579, YD], [3099.5, -1593, YD], [3105, -1621, YD], [3090, -1639.5, 5.4], [3074, -1639, 4], [3124, -1624.5, YD], [3140, -1628.8, YD]]) JNF.obox(K.o, x, y / 2, z, 1, 0, .7, y, .7, W2);
    for (let i = 0; i < 14; i++) JNF.obox(K.o, 3143 + i * .5, YD - .25 - i * .47, -1629.6 - i * .15, .96, -.29, .55, .47, 3, W2);   /* 東側下地面的樓梯 */
    done()
  }
  function build() {
    before(); after(); S.add(now, fut);
    SWB.push({ n: '西寧國宅', a: '西寧大樓 西寧市場 福星社會住宅二區 福星社宅2區 西寧南路4號 忠孝西路 洛陽街 猛鬼大樓', s: '改建中 預計 2032', dt: '萬華', h: H27, fl: 27, f: rc(...TWR4[0]), va: .5, bn: ['西北棟', '東北棟', '西南棟', '東南棟'], B: TWR4.map(t => [rc(...t), H27, 27]), alt });
    JN.labels.push(['西寧國宅（改建福星社宅二區）', 'jnb', [X, 68, Z], 1500])
  }
  return { old, build, alt }
})();
