/* ---------- 中和：映象太和（建康路 178 號）與對面的 OOOPEN CITY（Sean 2026/12/25：「中和的印象太和也加一下」「印象太和對面的大建案也模擬一下」） ----------
   先於 surroundings.js 載入（要先拿掉基地上的舊方塊），southwest.js 最後呼叫 build()。
   映象太和：4 棟輪廓與樓高＝國土測繪中心三維建物模型（106.9、106.7、92.4、92.1 m）；屋頂鋼構格架、白色直鰭、屋頂花園照空拍圖；
     立面照建商與社區實景照。推估：層高（一樓 5.4 m、其餘 3.25 m）、哪一段是 25 樓、窗的確切位置、東西兩面。
   OOOPEN CITY（規劃中，跟著「規劃中」開關）：華悅＝都市更新事業計畫書的配置與剖面（1F 5.25 m、每層 3.45 m、34F 屋頂 119.9 m、屋突到 128.9 m）與透視圖；
     大洋＝公開報導的量體配置，誤差較大，樓高用同樣層高估算，外觀沒有資料，只畫輪廓與樓板線；運動中心照公開示意圖 */
const ZHONGHE = (() => {
  const up = (n, l1 = 5.25, fh = 3.45) => +(l1 + (n - 1) * fh).toFixed(1);
  /* 映象太和：hi＝29 樓有格架的兩棟；lo＝27 樓主體＋西側 25 樓，fin＝白色直鰭在哪一面（-1 北、1 南） */
  const T1 = [1526.7, 3829, 1553.5, 3819, 1564.7, 3847.9, 1537.1, 3857.6], T2 = [1558.7, 3918.3, 1586.3, 3908.2, 1595.4, 3934.9, 1567.8, 3944.5];
  const W1 = [1505.3, 3854.9, 1523.2, 3848.3, 1534, 3876.9, 1527.3, 3879.2, 1530.5, 3888.8, 1518.5, 3893.2], S1 = [1496.8, 3858, 1505.3, 3854.9, 1518.5, 3893.2, 1510, 3896.3];
  const W2 = [1522.4, 3901.6, 1533.6, 3897.8, 1536.8, 3907.5, 1544.3, 3904.7, 1554.1, 3933.5, 1536.8, 3939.7, 1533.2, 3930.5], S2 = [1513, 3904.7, 1522.4, 3901.6, 1533.2, 3930.5, 1523.8, 3934];
  const R29 = up(29, 5.4, 3.25), R27 = up(27, 5.4, 3.25), R25 = up(25, 5.4, 3.25), H34 = up(34) + .8;
  /* OOOPEN CITY：[輪廓, 樓高, 樓層, 樣式, 屋突高] */
  const Z = [
    { n: 'OOOPEN CITY 華悅商業區', va: 5.2, s: '規劃中', note: '建照審核中；配置照都更計畫書，辦公棟樓高為推估', bn: ['東住宅棟', '西住宅棟', '辦公棟'],
      B: [[[1338.3, 3466.6, 1356.3, 3506.5, 1328.4, 3516.7, 1310.4, 3476.8], H34, 34, 'hy', 9], [[1316.6, 3502.4, 1329.3, 3530.4, 1286.3, 3546.1, 1273.7, 3518.2], H34, 34, 'hy', 9], [[1319.9, 3429.4, 1273.7, 3480.9, 1251.9, 3393], 120, 28, 'of', 7]] },
    { n: 'OOOPEN CITY 華悅住宅區', va: 1.2, s: '規劃中', note: '樓高照都更計畫書', bn: ['南棟', '北棟'],
      B: [[[1289.9, 3619.8, 1298, 3643.6, 1273.2, 3650, 1265.1, 3626.2], H34, 34, 'hy', 9], [[1279.2, 3588.5, 1287.2, 3611.9, 1262.4, 3618.3, 1254.4, 3594.9], H34, 34, 'hy', 9]],
      X: [[[1276.5, 3580.4, 1279.2, 3588.5, 1254.4, 3594.9, 1251.7, 3586.8], up(24), 24, 'hy', 0]] },
    { n: 'OOOPEN CITY 大洋 D 區', va: 2.9, s: '規劃中 已領建照', note: '配置、樓高為推估，外觀只有輪廓', bn: ['北棟', '西棟', '辦公棟'],
      B: [[[1381.8, 3628.6, 1414.7, 3623.3, 1437.8, 3674.7, 1406.1, 3688.2], up(30), 30, 'dy', 7], [[1336.6, 3723.6, 1369.1, 3716.2, 1348.8, 3648.7, 1317.6, 3654], up(30), 30, 'dy', 7],
        [[1399.9, 3769.9, 1416.4, 3767.9, 1417.8, 3744.2, 1423, 3735.5, 1435.5, 3730.1, 1451.9, 3731.7, 1455.2, 3725.5, 1451.2, 3695, 1443.2, 3685.3, 1433.8, 3683.4, 1403.1, 3703.3, 1392.9, 3731.5], 72, 17, 'of', 5]],
      X: [[[1347, 3774.5, 1382.9, 3771, 1388, 3757.2, 1376.5, 3715.7, 1370.8, 3715.2, 1335.4, 3725.1], 38, 8, 'sp', 0]] },
    { n: 'OOOPEN CITY 大洋 A・B 區', va: 1.6, s: '規劃中', note: '審核中；配置、樓高為推估，外觀只有輪廓', bn: ['B 區南棟', 'B 區北棟', 'A 區'],
      B: [[[1505, 3709.2, 1533.4, 3692.5, 1514, 3644.4, 1482.4, 3663], up(28), 28, 'dy', 7], [[1480.6, 3658.9, 1512.3, 3640.4, 1494.6, 3597.5, 1460.7, 3616.9], up(28), 28, 'dy', 7], [[1436.6, 3578.2, 1470.4, 3559.6, 1462.6, 3537.3, 1429, 3555.3], up(30), 30, 'dy', 7]] }
  ];
  /* 舊方塊：映象太和自己的四個、D 區西側已拆成停車場的兩個 */
  const OLD = [[1516, 3872], [1536, 3920], [1544, 3843], [1578, 3924], [1316, 3734], [1300, 3733]], old = (x, z) => OLD.some(p => Math.hypot(x - p[0], z - p[1]) < 4);

  function group(X0, Z0, dest) {
    const C = TPELM.C, K = TPELM.kit(25.0342874 - Z0 / 111320, 121.4766518 + X0 / 100890, 0), pts = [], pc = [];
    const prism = (f, a, b, c) => { const r = y => { const q = []; for (let i = 0; i < f.length; i += 2) q.push([Z0 - f[i + 1], y, f[i] - X0]); return q }; K.loft([r(a), r(b)], c, true) };
    /* 貼在牆面 e 上：t＝沿牆位置、y＝中心高、w 寬、h 高、d 厚 */
    const on = (e, t, y, w, h, d, c, off = 0) => JNF.obox(K.o, e.x0 + e.ux * t + e.nx * (d / 2 - .05 + off), y, e.z0 + e.uz * t + e.nz * (d / 2 - .05 + off), e.ux, e.uz, w, h, d, c);
    const lamp = (e, t, y, r) => { const h = Math.abs(Math.sin(t * 12.9 + y * 78.2 + e.x0 * 37.7) * 43758.5) % 1; if (h > r) return; pts.push(e.x0 + e.ux * t + e.nx * .9, y, e.z0 + e.uz * t + e.nz * .9); const b = .5 + h, k = h * 50 % 1 < .75; pc.push(b, b * (k ? .84 : .92), b * (k ? .56 : .95)) };
    const done = () => {
      const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: T.DoubleSide }); dimN(m, .45); const g = K.mesh(m); g.castShadow = true; if (dest) dest.add(g);
      const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); b.setAttribute('color', new T.Float32BufferAttribute(pc, 3)); const q = new T.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }), o = new T.Points(b, q); o.visible = false; NP.pts(o); (dest || S).add(o); let e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(v) { e = v; o.visible = v > .03; q.opacity = Math.min(1, v * 1.3) } })
    };
    return { C, K, prism, on, lamp, done }
  }
  /* 樹：位置在步道與草地邊，示意 */
  const trees = (list, dest) => { const n = list.length, I = new T.InstancedMesh(crownGeo('far'), LEAFV, n), o = new T.Object3D(), c = new T.Color(); list.forEach(([x, z], i) => { const s = 2 + (i * 37 % 10) / 10; o.position.set(x, 3 + s * .7, z); o.rotation.set(0, i, 0); o.scale.set(s, s * 1.2, s); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setHSL(.27 + (i * 7 % 5) / 100, .34, .27).convertSRGBToLinear()) }); I.frustumCulled = false; (dest || S).add(I) };

  function taihe() {
    const { C, K, prism, on, lamp, done } = group(1546, 3882), WH = C('#e8e7e2'), TL = C('#dcdbd5'), DK = C('#4b4541'), BR = C('#6f5a4d'), OR = C('#8f6244'), GL = C('#35434e'), ST = C('#6c7479'), PH = C('#cdb9a6'), GR = C('#6d8b52'), IR = C('#2f3a44'), RL = C('#8fa6b0'), FH = 3.25, L1 = 5.4;
    const lobby = e => { on(e, e.L / 2, L1 / 2, e.L, L1 - .8, .15, GL); on(e, e.L / 2, L1 - .4, e.L, .8, .8, WH); const n = Math.max(1, Math.round(e.L / 7)); for (let k = 0; k <= n; k++) on(e, e.L * k / n, L1 / 2, .9, L1, .7, TL) };
    /* 白磚牆＋直排小窗 */
    const white = (e, t0, t1, n, top) => { const w = t1 - t0; on(e, (t0 + t1) / 2, (L1 + top) / 2, w, top - L1, .5, WH); for (let k = 0; k < n; k++) { const t = t0 + w * (k + .5) / n; on(e, t, (L1 + top - 2.4) / 2, 1.5, top - L1 - 2.4, .56, GL); for (let y = L1; y < top - 1; y += FH) { on(e, t, y + .2, 1.6, 1.5, .6, TL); lamp(e, t, y + 1.9, .2) } } };
    /* 橫帶陽台：每層白色橫帶、後面深色內縮 */
    const bands = (e, t0, t1, nF, seg) => { const w = t1 - t0, m = (t0 + t1) / 2; for (let f = 0; f < nF; f++) { const y = L1 + f * FH; on(e, m, y + .55, w, 1.1, 1, WH); on(e, m, y + 1.3, w, .35, .8, RL); for (let k = 0; k < seg; k++) { const t = t0 + w * (k + .5) / seg; lamp(e, t, y + 2, .22) } } for (let k = 0; k < seg; k++) { const t = t0 + w * (k + .5) / seg; on(e, t, L1 + nF * FH / 2, w / seg * .62, nF * FH, .2, GL); on(e, t0 + w * (k + 1) / seg, L1 + nF * FH / 2, .5, nF * FH, .45, k % 2 ? DK : BR) } };
    const floor = (f, y) => prism(JNF.scale(f, .96), y, y + .3, C('#8f8b84'));
    /* 29 樓：北、南、西面橫帶陽台，東側白牆一路拉到格架頂；東立面兩片褐色磚牆夾一道深色凹槽 */
    for (const [f, top] of [[T1, 106.9], [T2, 106.7]]) {
      prism(f, 0, R29, DK); floor(f, R29); const E = JNF.edges(f);
      for (const e of E) {
        lobby(e); const L = e.L;
        if (Math.abs(e.nz) > .7) { const east = e.ux > 0, a = east ? 0 : L * .32, b = east ? L * .68 : L; bands(e, a, b, 28, 3); white(e, east ? b : 0, east ? L : a, 1, top);   /* 白牆在東側 */
          const c = east ? 2.6 : L - 2.6; for (let k = 1; k < 28; k += 4) { on(e, c, L1 + k * FH + .4, 7, 1.1, 2.4, IR); on(e, c, L1 + k * FH + 1.3, 7, .7, .1, RL, 2.3) } on(e, L / 2, R29 + .5, L, 1.1, .8, WH) }
        else if (e.nx > 0) { for (const s of [0, 1]) { const m = L * (s ? .81 : .19); on(e, m, (L1 + top) / 2, L * .36, top - L1, .5, BR); for (let j = -3; j <= 3; j++) on(e, m + j * .5, (L1 + R29) / 2, .16, R29 - L1 - 6, .7, DK); for (const t of [m - L * .185, m + L * .185]) on(e, t, top / 2, .8, top, 1, WH); on(e, m, top - .4, L * .38, .8, 1, WH) } for (let k = 0; k < 28; k++) { on(e, L / 2, L1 + k * FH + .4, L * .25, .8, .4, TL); lamp(e, L / 2, L1 + k * FH + 2, .3) } }
        else { bands(e, 0, L, 28, 4); on(e, L / 2, R29 + .5, L, 1.1, .8, WH) }
      }
      /* 屋頂鋼構格架＋中央機房 */
      const g = (s, t) => { const p = i => [f[i * 2], f[i * 2 + 1]], m = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; return m(m(p(0), p(1), s), m(p(3), p(2), s), t) }, beam = (a, b, y, c = ST, w = .6) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); JNF.obox(K.o, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, dx / L, dz / L, L, .7, w, c) }, post = (p, y0, y1, c = ST) => JNF.obox(K.o, p[0], (y0 + y1) / 2, p[1], 1, 0, .6, y1 - y0, .6, c);
      for (let i = 0; i <= 5; i++) { beam(g(i * .14, 0), g(i * .14, 1), top - .4); beam(g(0, i / 5), g(.7, i / 5), top - .4); post(g(i * .14, 0), R29, top); post(g(i * .14, 1), R29, top); post(g(0, i / 5), R29, top) } beam(g(0, 0), g(0, 1), R29 + 5); beam(g(0, 0), g(.7, 0), R29 + 5); beam(g(0, 1), g(.7, 1), R29 + 5);
      const c = [...g(.32, .34), ...g(.62, .34), ...g(.62, .7), ...g(.32, .7)]; prism(c, R29, top - 1.4, PH)
    }
    /* 27 樓主體＋25 樓西側：一面四道白色直鰭突出屋頂，其餘白磚牆；東半屋頂花園 */
    for (const [f, s, side, top] of [[W1, S1, -1, 92.4], [W2, S2, 1, 92.1]]) {
      prism(f, 0, R27, DK); prism(s, 0, R25, DK); floor(f, R27); floor(s, R25);
      for (const e of JNF.edges(f)) {
        const L = e.L; if (e.nx < -.7 && L > 20) { on(e, L / 2, (R25 + R27) / 2, L, R27 - R25, .3, WH); continue } lobby(e);
        if (e.nz * side > .7 && L > 15) {
          for (let k = 0; k < 26; k++) { const y = L1 + k * FH; on(e, L / 2, y + .1, L, .4, .5, TL); on(e, L / 2, y + .75, L, 1, .4, k % 2 ? RL : C('#7d8b92')) }
          for (let k = 0; k < 3; k++) { const m = L * (.02 + .32 * (k + .5)); on(e, m, (L1 + R27) / 2, L * .2, R27 - L1, .2, GL); on(e, m + L * .12, (L1 + R27) / 2, .9, R27 - L1, .55, k === 1 ? OR : BR); for (let y = L1; y < R27 - 1; y += FH) lamp(e, m, y + 2, .28) }
          for (let k = 0; k < 4; k++) { const t = L * (.02 + .32 * k); on(e, t, top / 2 + .9, .8, top + 1.8, 1.5, WH); JNF.obox(K.o, e.x0 + e.ux * t - e.nx * 4, (R27 + top + 1.8) / 2, e.z0 + e.uz * t - e.nz * 4, e.nx, e.nz, 8, top + 1.8 - R27, .8, WH) }
        } else white(e, 0, L, Math.max(1, Math.round(L / 7.5)), R27 + 1.1)
      }
      for (const e of JNF.edges(s)) { if (e.nx > .7) continue; lobby(e); white(e, 0, e.L, Math.max(1, Math.round(e.L / 6.5)), R25 + 1.1); if (e.nx < -.7) for (let k = 0; k < 5; k++) { const t = e.L * (.05 + .22 * k); JNF.obox(K.o, e.x0 + e.ux * t - e.nx * 4, R25 + 1.6, e.z0 + e.uz * t - e.nz * 4, e.nx, e.nz, 8, 3.2, .6, WH) } }
      const c = JNF.scale(f, .5); prism(c.map((v, i) => v + (i % 2 ? 0 : -3)), R27, top, PH); prism(JNF.scale(f, .82), R27 + .3, R27 + .6, GR)
    }
    /* 中庭草地 */
    prism([1541, 3861, 1566, 3852, 1583, 3900, 1556, 3910, 1549, 3902, 1541, 3880], 0, .25, GR); done();
    const t = []; for (let i = 0; i < 9; i++) t.push([1568 + i * 3.4 + (i % 2), 3851 + i * 7]); for (let i = 0; i < 9; i++) t.push([1489 + i * 2.4, 3862 + i * 8.6]); for (let i = 0; i < 6; i++) t.push([1549 + i * 5 % 17, 3866 + i * 6.5]); trees(t);
    SWB.push({ n: '映象太和', a: '印象太和 新大皇 新大房 建康路 華中橋 好市多', s: '已完工 2019', dt: '中和', note: '輪廓為官方實測，含屋頂格架總高 107 m；層高為推估', h: 106.9, fl: 29, f: T1, va: 3.6, bn: ['東北棟', '東南棟', '西北棟', '西南棟'], B: [[T1, R29, 29], [T2, R29, 29], [W1, R27, 27], [W2, R27, 27]] });
    JN.labels.push(['映象太和', 'jnb', [1546, 114, 3882], 2600])
  }

  function ooopen() {
    const { C, K, prism, on, lamp, done } = group(1385, 3600, JN.plan), WH = C('#e4e8ea'), DK = C('#262b31'), GP = C('#9fb4c0'), G2 = C('#7f97a6'), GR = C('#5f8a4c'), GY = C('#c9ccca'), BG = C('#b9b3a8'), CU = [C('#a56a45'), C('#c08a5a'), C('#8a5638'), C('#b87a4e')], FL = C('#39444d'), WM = C('#d8b98a');
    const add = ([f, h, fl, sty, ph]) => {
      const L1 = 5.25, fh = (h - L1) / (fl - 1), E = JNF.edges(f); prism(f, 0, h, sty === 'dy' ? G2 : sty === 'of' ? C('#86a0ae') : DK);
      if (sty === 'sp') {   /* 運動中心：銅色直板、每兩層一道深色橫帶、底層挑高玻璃 */
        for (const e of E) { on(e, e.L / 2, 4, e.L, 7, .3, WM); const n = Math.max(1, Math.round(e.L / 1.9)); for (let r = 0; r < 4; r++) { const y0 = 8 + r * 7.4; for (let k = 0; k < n; k++) on(e, e.L * (k + .5) / n, y0 + 3.7, e.L / n * .92, 6.6, .4, (k * 5 + r * 3) % 7 === 3 ? G2 : CU[(k * 3 + r + (k >> 2)) % 4]) } for (let r = 0; r <= 4; r++) on(e, e.L / 2, 8 + r * 7.4, e.L + .5, .8, .9, DK) } return }
      for (const e of E) {
        const L = e.L, big = L > 12;
        if (sty === 'hy') {   /* 華悅：兩側玻璃、中間深色陽台帶、白色直柱高過屋頂、每層白色細橫線 */
          if (big) for (const s of [0, 1]) on(e, L * (s ? .835 : .165), (L1 + h) / 2, L * .31, h - L1, .5, s ? GP : G2); else on(e, L / 2, (L1 + h) / 2, L, h - L1, .5, GP);
          for (let k = 1; k < fl; k++) { const y = L1 + (k - 1) * fh; if (big && k !== 24) for (const s of [0, 1]) on(e, L * (s ? .835 : .165), y + .15, L * .33, .32, .85, WH); if (big) on(e, L / 2, y + .5, L * .32, .9, .55, FL); else on(e, L / 2, y + .15, L, .32, .85, WH); for (const t of [.12, .4, .6, .88]) lamp(e, L * t, y + 1.9, .22) }
          if (big) { on(e, L / 2, L1 + 23 * fh, L * .98, .9, 1, GR); for (const t of [0, .33, .5, .67, 1]) on(e, L * t, (h + 3) / 2, .8, h + 3, 1.2, WH) } on(e, L / 2, h + .6, L, 1.2, .5, GP); on(e, L / 2, 2.4, L, 4, .6, WM)
        } else if (sty === 'of') { for (let k = 1; k <= fl; k++) { on(e, L / 2, L1 + (k - 1) * fh, L + .3, .5, .5, FL); for (let t = 4; t < L; t += 8) lamp(e, t, L1 + (k - 1) * fh + 1.9, .3) } const n = Math.max(1, Math.round(L / 6)); for (let k = 0; k <= n; k++) on(e, L * k / n, h / 2, .25, h, .45, FL); on(e, L / 2, h + .6, L, 1.2, .5, FL) }
        else { for (let k = 1; k <= fl; k++) { on(e, L / 2, L1 + (k - 1) * fh, L + .6, .9, .7, GY); if (k < fl) for (let t = 5; t < L; t += 9) lamp(e, t, L1 + (k - 1) * fh + 2, .22) } for (const t of [0, 1]) on(e, L * t, h / 2, 1.2, h, .9, BG) }
      }
      if (ph) prism(JNF.scale(f, sty === 'of' ? .4 : .5), h, h + ph, WH); dash(f, h)
    };
    const dash = (f, h) => { const n = f.length, v = [], p = (i, y) => [f[i % n], y, f[(i + 1) % n]]; for (let i = 0; i < n; i += 2) { v.push(...p(i, .2), ...p(i, h)); for (let k = 0; k <= 4; k++) v.push(...p(i, .2 + h * k / 4), ...p(i + 2, .2 + h * k / 4)) } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(v, 3)); const l = new T.LineSegments(G, DM); l.computeLineDistances(); JN.d8.dash.add(l) }, DM = new T.LineDashedMaterial({ color: 0xc8452e, dashSize: 1.6, gapSize: 1.2 });
    for (const z of Z) {
      [...z.B, ...(z.X || [])].forEach(add); const [f, h, fl] = z.B[0], cs = z.B.map(b => JNF.cent(b[0]));
      SWB.push({ n: z.n, a: 'OPEN CITY 建康路 好市多', s: z.s, dt: '中和', note: z.note, h, fl, f, va: z.va, bn: z.bn, B: z.B.map(b => b.slice(0, 3)) });
      JN.labels.push([`${z.n}（${z.s.replace(' ', '，')}）`, 'jn jp', [cs.reduce((a, c) => a + c[0], 0) / cs.length, Math.max(...z.B.map(b => b[1])) + 14, cs.reduce((a, c) => a + c[1], 0) / cs.length], 2600])
    }
    done(); const t = []; for (const z of Z) for (const [f] of z.B) for (const e of JNF.edges(f)) if (e.L > 12) for (const k of [.2, .5, .8]) t.push([e.x0 + e.ux * e.L * k + e.nx * 8, e.z0 + e.uz * e.L * k + e.nz * 8]);
    const all = Z.flatMap(z => [...z.B, ...(z.X || [])].map(b => JNF.scale(b[0], 1.12))), inP = (f, x, z) => { let c = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if (f[i + 1] > z !== f[j + 1] > z && x < (f[j] - f[i]) * (z - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) c = !c; return c }; trees(t.filter(p => !all.some(f => inP(f, ...p))), JN.plan)
  }
  return { Z, old, group, trees, build() { taihe(); ooopen() } }
})();
