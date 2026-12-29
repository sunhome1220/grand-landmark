/* ---------- 台北市興建中／規劃中／近期完工的大型都更與高樓（資料在 data/futuretw.js）。
   每案各自掛入獨立群組 window.FUTW_GRP[k]（標記 userData.futKey = k），依 st 掛入 JN.done / JN.todo / JN.plan，
   讓 js/years.js 可 O(1) 切換整案顯隱而不誤傷鄰棟。
   造型照各案公開模擬圖簡化，所有塔頂一律加實心屋頂蓋，杜絕空心屋頂。 ---------- */
{
  const G0 = new T.Group(), G1 = new T.Group(), G2 = new T.Group();
  JN.done.add(G0); JN.todo.add(G1); JN.plan.add(G2);
  window.FUTW_GRP = {};
  let grp = G1;
  const at = Object.fromEntries(FUTW.map(o => [o.k, o]));
  const stOf = o => o.st || (/規劃中/.test(o.n) ? 'plan' : 'todo');
  const use = k => {
    const o = at[k], g = new T.Group();
    g.userData.futKey = k;
    const st = stOf(o);
    (st === 'done' ? G0 : st === 'plan' ? G2 : G1).add(g);
    window.FUTW_GRP[k] = g;
    grp = g;
    return o;
  };
  const put = (g, m, x = 0, y = 0, z = 0, ry = 0) => {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    o.rotation.y = ry;
    grp.add(o);
    return o;
  };
  /* 帷幕牆貼圖：一格＝4 層樓高 × 6 m 寬 */
  const wall = (c0, c1, frame, vs, hs, lit) => {
    const mk = night => {
      const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
      if (night) {
        g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i * 7 + j * 5 + (i ^ j)) % 7 < 2) {
          g.fillStyle = lit; g.fillRect(i * 16 + 2, j * 16 + 4, 12, 8);
        }
      } else {
        g.fillStyle = c1; g.fillRect(0, 0, 64, 64); g.fillStyle = c0;
        if (hs) for (let i = 0; i < 4; i++) g.fillRect(0, i * 16 + 8, 64, 8);
        else for (let i = 0; i < 4; i++) g.fillRect(i * 16 + 8, 0, 8, 64);
        g.fillStyle = frame;
        for (let i = 0; i < 4; i++) {
          if (vs) g.fillRect(i * 16, 0, vs, 64);
          if (hs) g.fillRect(0, i * 16, 64, hs);
        }
      }
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
    };
    const m = fresnelGlass(new T.MeshStandardMaterial({
      map: mk(0), roughness: .3, metalness: .1, side: T.DoubleSide,
      emissive: 0xffffff, emissiveMap: mk(1), emissiveIntensity: 0
    }), { refl: .7, edge: .2 });
    nightMats.push(m);
    return NP.win(m, 4, 4, 'office');
  };
  const flat = (c, k = .5) => { const m = new T.MeshStandardMaterial({ color: c, roughness: .6, side: T.DoubleSide }); dimN(m, k); return m };
  const roof = flat(0xaeb6ba), dark = flat(0x34373c), steel = flat(0xe3e6e6), orange = flat(0xd98a2b),
        stone = flat(0xcdb98f), warm = flat(0xe8e1d4), leaf = flat(0x6f9a52), brick = flat(0x9b5a44),
        champ = flat(0xc9b48a), wood = flat(0x9d744f), slate = flat(0x525b66);
  /* 斷面放樣：f(t,a) 回傳 [x,z,y]，t＝0–1 由下往上，a＝第幾個角點；最上圈加頂蓋 */
  const loft = (n, m, f, mat, cap = roof) => {
    const P = [], U = [], I = []; let per = 0; const ac = [0];
    for (let i = 0; i < n; i++) { const a = f(0, i), b = f(0, (i + 1) % n); per += Math.hypot(b[0] - a[0], b[1] - a[1]); ac.push(per) }
    const q = Math.max(1, Math.round(per / 6)) / per;
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const v = f(j / m, i % n); P.push(v[0], v[2], v[1]); U.push(ac[i] * q, v[2] / 14) }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, r = p + n + 1; I.push(p, r, p + 1, p + 1, r, r + 1) }
    const mk = (p, u, i, mt) => {
      let g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      if (u) g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
      g.setIndex(i);
      if (n < 9) g = g.toNonIndexed();
      g.computeVertexNormals();
      put(g, mt);
    };
    mk(P, U, I, mat);
    if (cap) {
      const p = [], ix = []; let x = 0, y = 0, z = 0;
      for (let i = 0; i < n; i++) { const v = f(1, i); p.push(v[0], v[2], v[1]); x += v[0] / n; y += v[2] / n; z += v[1] / n }
      p.push(x, y, z);
      for (let i = 0; i < n; i++) ix.push(n, (i + 1) % n, i);
      mk(p, null, ix, cap);
    }
  };
  const oct = (w, d, c) => [[w - c, -d], [w, -d + c], [w, d - c], [w - c, d], [-w + c, d], [-w, d - c], [-w, -d + c], [-w + c, -d]];
  const box = (o, w, d, h, mat, dx = 0, dz = 0, y = 0, c = 1.5, cap = roof) => {
    const r = oct(w / 2, d / 2, c);
    loft(8, 1, (t, i) => [o.x + dx + r[i][0], o.z + dz + r[i][1], y + h * t], mat, cap);
  };
  const atBox = (cx, cz, w, d, h, mat, y = 0, c = 1.2, cap = roof) => {
    const r = oct(w / 2, d / 2, c);
    loft(8, 1, (t, i) => [cx + r[i][0], cz + r[i][1], y + h * t], mat, cap);
  };

  /* ---------------- 原有 8 案 ---------------- */
  { /* 台北天空塔：細長綠玻璃，四角內切，頂部斜切成竹筍尖；旁邊 14 層左右裙樓 */
    const o = use('sky'), g = wall('#5f9d8c', '#86bfae', '#3f7567', 2, 3, '#ffdf9e'), r = oct(20, 21, 6), top = (x, z) => 236 + (z + 21) / 42 * 22 + (x + 20) / 40 * 4;
    loft(8, 1, (t, i) => [o.x + r[i][0], o.z + r[i][1], top(...r[i]) * t], g, roof);
    loft(8, 6, (t, i) => { const k = 1 - t, e = Math.pow(k, .8), b = top(...r[i]); return [o.x + r[i][0] * e + 8 * (1 - e), o.z + r[i][1] * e + 14 * (1 - e), b + (o.h - b) * t] }, fresnelGlass(new T.MeshStandardMaterial({ color: 0xa9cfc4, roughness: .3, transparent: true, opacity: .75, side: T.DoubleSide }), { refl: .6, edge: .2 }), null);
    box(o, 37, 42, 62, g, -1, 49);
  }
  { /* 金仁寶：八角斷面、四面中央凸出，直線條玻璃，頂部圓冠；低層退階平台 */
    const o = use('kin'), g = wall('#7fb0ac', '#a9d0c8', '#dfeae6', 3, 2, '#ffe2a8'), r = [];
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = 27 / Math.max(Math.abs(c), Math.abs(s), .8 * (Math.abs(c) + Math.abs(s))), e = i % 6 === 0 || i % 6 === 1 || i % 6 === 5 ? 1 : .93; r.push([c * k * e, s * k * e]) }
    loft(24, 10, (t, i) => { const k = 1 - .1 * t; return [o.x + r[i][0] * k, o.z + r[i][1] * k, 250 * t] }, g);
    put(new T.CylinderGeometry(20, 22, 12, 24, 1, true), steel, o.x, 256, o.z);
    put(new T.CylinderGeometry(17, 17, o.h - 250, 24), g, o.x, 250 + (o.h - 250) / 2, o.z);
    box(o, 120, 70, 10, stone, 0, 12); box(o, 84, 58, 7, stone, 0, 12, 10);
  }
  { /* 中華郵政塔：蘭花瓣般的三束直線外框 */
    const o = use('post'), g = wall('#a8b6c2', '#d3dde4', '#ffffff', 5, 0, '#ffe9bf'), N = 48;
    [[0, 0, 29, 20, 245.9], [-15, -3, 19, 19, 236], [16, 3, 18, 19, 227]].forEach(([dx, dz, a, b, h]) => loft(N, 16, (t, i) => {
      const q = i / N * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), e = .42,
            x = Math.sign(c) * Math.pow(Math.abs(c), e) * a, z = Math.sign(s) * Math.pow(Math.abs(s), e) * b,
            k = (.8 + .2 * Math.min(1, t / .3) ** .6) * (1 - .05 * Math.max(0, t - .6) / .4) * (1 - .05 * (i % 4 === 0));
      return [o.x + dx * (.75 + .25 * t) + x * k, o.z + dz + z * k, 16 + (h - 16 - (i % 8 < 4 ? 0 : 3 * (t > .99))) * t];
    }, g));
  }
  { /* 南山 A21 綠環塔：圓形玻璃塔，三成高處整圈內縮成空中露臺 */
    const o = use('ring'), g = wall('#5a7fae', '#88a9cf', '#c4d6e8', 1, 3, '#ffe2a8'),
          cy = (r0, r1, y0, y1, m) => loft(48, 1, (t, i) => { const a = i / 48 * Math.PI * 2, r = r0 + (r1 - r0) * t; return [o.x + Math.cos(a) * r, o.z + Math.sin(a) * r, y0 + (y1 - y0) * t] }, m);
    cy(40, 36, 0, 13, steel); cy(28, 28, 13, 68, g); cy(28, 30.5, 68, 70, steel); cy(24, 24, 70, 77, dark); cy(27, 28.5, 76.5, 79, steel); cy(28.5, 28.5, 79, 224, g); cy(28.5, 26, 224, o.h, g);
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; put(new T.SphereGeometry(1.9, 6, 5), leaf, o.x + Math.cos(a) * 27, 71.6, o.z + Math.sin(a) * 27) }
  }
  { /* 元利四季酒店（RSHP）：橘色外露梯間、灰藍玻璃板樓、深色裙樓、屋頂上翹格柵大棚 */
    const o = use('four'), g = wall('#6f7f92', '#9babbd', '#e6e2da', 2, 2, '#ffd48a'), d = wall('#3a3f48', '#59616d', '#23262b', 3, 2, '#ffc879');
    box(o, 66, 44, 34, d, 4, 0); box(o, 46, 27, o.h - 34 - 20, g, 4, 0, 34); box(o, 7, 22, o.h - 6, orange, -24, 0);
    loft(4, 1, (t, i) => { const p = [[-18, -14], [28, -14], [28, 14], [-18, 14]][i]; return [o.x + p[0], o.z + p[1], o.h - 20 + (t * (p[0] + 18) / 46 * 2)] }, dark);
    for (let i = 0; i < 11; i++) { const b = put(new T.BoxGeometry(1.4, 1, 36), steel, o.x - 20 + i * 5.4, o.h - 14 + i * 1.35, o.z); b.rotation.z = .24 }
    for (const s of [-1, 1]) { const b = put(new T.BoxGeometry(58, 1.2, 1.2), steel, o.x + 7, o.h - 7.5, o.z + s * 15); b.rotation.z = .245 }
  }
  { /* 南港雙塔（MVRDV）：黑框格窗兩棟，面對面的下半部斜切 */
    const o = use('pair'), g = wall('#6d625c', '#9b8a7c', '#1c1a1b', 2, 5, '#ffc27a');
    for (const [s, h] of [[-1, 165], [1, 140]]) {
      const cx = o.x + s * 29, r = [[-24, -19], [24, -19], [24, 19], [-24, 19]];
      loft(4, 10, (t, i) => { const inn = (s < 0) === (i === 1 || i === 2), c = inn ? Math.max(0, 1 - t / .45) * (i > 1 ? 22 : 10) : 0; return [cx + r[i][0] + s * c, o.z + r[i][1], (h - 7) * t] }, g, dark);
      put(new T.BoxGeometry(28, 7, 16), dark, cx, h - 3.5, o.z);
    }
  }
  { /* 寶豐隆敦南 & 南山 A26 */
    const g = wall('#8fa3b0', '#b7c6cf', '#dfe4e5', 2, 2, '#ffe2a8');
    const a = use('dun'); box(a, 36, 34, a.h - 8, g); box(a, 24, 22, 8, roof, 0, 0, a.h - 8);
    const b = use('a26'); box(b, 42, 34, b.h - 6, g); box(b, 28, 22, 6, roof, 0, 0, b.h - 6);
  }

  /* ---------------- 新增 13 案台北市大型都更與高樓 ---------------- */
  { /* 1. 明日台北埕（北車 E1/E2 公辦都更）：北側 29F/28F 銀藍玻璃雙塔＋10F 住商棟＋空橋裙樓，南側 3 棟低矮紅磚官舍文資群 */
    use('e1e2');
    const g = wall('#6c8fa8', '#a4c0d4', '#e8edf0', 3, 2, '#ffe3aa');
    const g2 = wall('#9aa7b0', '#c7cfd4', '#ece8df', 2, 3, '#ffd9a0');
    atBox(3235, -1728, 36, 30, 138, g, 0, 2, dark); atBox(3235, -1728, 24, 18, 7, steel, 138, 1.5, roof);
    atBox(3302, -1722, 34, 28, 131, g, 0, 2, dark); atBox(3302, -1722, 22, 16, 7, steel, 131, 1.5, roof);
    atBox(3268, -1725, 42, 14, 24, warm, 14, .8, leaf); /* 空中連通裙樓 */
    atBox(3272, -1672, 40, 24, 42, g2, 0, 1.5, leaf);
    /* 南側鐵道部官舍文資群 */
    atBox(3225, -1656, 22, 10, 7, brick, 0, .4, dark);
    atBox(3275, -1648, 24, 9, 6.5, brick, 0, .4, dark);
    atBox(3318, -1658, 20, 11, 7.5, brick, 0, .4, dark);
  }
  { /* 2. 台北國賓改建（國賓皇琚）：暖白米色＋垂直木紋格柵 3 棟高樓＋低層庭園裙樓 */
    use('ambs');
    const g = wall('#b8ab96', '#dfd6c5', '#8c6b4e', 3, 2, '#ffe0a8');
    atBox(4686, -2474, 80, 62, 10, stone, 0, 2, leaf);
    atBox(4662, -2484, 24, 24, 78, g, 10, 1.8, warm); atBox(4662, -2484, 16, 16, 4, wood, 88, 1, roof);
    atBox(4710, -2484, 24, 24, 78, g, 10, 1.8, warm); atBox(4710, -2484, 16, 16, 4, wood, 88, 1, roof);
    atBox(4686, -2454, 26, 22, 68, g, 10, 1.8, warm); atBox(4686, -2454, 18, 14, 4, wood, 78, 1, roof);
  }
  { /* 3. 皇翔台北廣場（原台汽北站）：藍灰現代玻璃 23F 商辦＋細格頂冠 */
    const o = use('hxsq'), g = wall('#5b7590', '#8fa8bf', '#dfe6ec', 2, 3, '#ffe3b2');
    box(o, 48, 38, 12, slate, 0, 0, 0, 2, roof);
    box(o, 42, 32, 82, g, 0, 0, 12, 2.5, dark);
    box(o, 36, 26, 8, steel, 0, 0, 94, 1.8, roof);
  }
  { /* 4. 富邦信義 A25 總部（Renzo Piano）：清透白框玻璃主塔＋東側 3 層白色方盒富邦美術館 */
    const o = use('a25'), g = wall('#89adc2', '#c3d9e6', '#f2f5f7', 3, 2, '#fff0c8');
    const r = oct(22, 22, 4);
    loft(8, 1, (t, i) => [o.x + r[i][0], o.z + r[i][1], 18 * t], steel, roof);
    loft(8, 6, (t, i) => { const k = 1 - .1 * t; return [o.x + r[i][0] * k, o.z + r[i][1] * k, 18 + (248 - 18) * t] }, g, steel);
    loft(8, 1, (t, i) => { const k = .88 - .06 * t; return [o.x + r[i][0] * k, o.z + r[i][1] * k, 248 + (o.h - 248) * t] }, steel, roof);
    /* 東側 3 層白色富邦美術館 */
    atBox(9527, -587, 46, 30, 15, warm, 0, .8, roof);
    atBox(9527, -587, 30, 18, 4, steel, 15, .5, roof);
  }
  { /* 5. 台北之星 Diamond Towers（正義國宅都更）：1–4F 溫潤石材商場裙樓＋3 棟斜切鑽石角玻璃高塔 */
    use('dtow');
    const g = wall('#6d8596', '#b1c4d1', '#ece9e1', 3, 2, '#ffdfa0');
    atBox(6614, -779, 130, 44, 18, stone, 0, 2, leaf);
    for (const [cx, cz, h] of [[6659, -778, 134], [6608, -779, 130], [6566, -779, 130]]) {
      const r = oct(13, 13, 4.2);
      loft(8, 1, (t, i) => [cx + r[i][0], cz + r[i][1], 18 + (h - 25 - 18) * t], g, dark);
      loft(8, 1, (t, i) => { const k = 1 - .22 * t; return [cx + r[i][0] * k, cz + r[i][1] * k, h - 25 + 25 * t] }, steel, roof);
    }
  }
  { /* 6. 京華廣場：4 棟 19F 深藍玻璃＋每 3 層逐層外挑綠化空中陽台帶 */
    use('cpark');
    const g = wall('#4c6b80', '#7c9eb3', '#d9e0e3', 2, 2, '#ffdf9e');
    atBox(8253, -1788, 108, 78, 8, stone, 0, 2, leaf);
    for (const [cx, cz] of [[8224, -1808], [8282, -1808], [8224, -1768], [8282, -1768]]) {
      atBox(cx, cz, 34, 26, 76, g, 8, 2.5, roof);
      for (const y of [20, 34, 48, 62, 76]) atBox(cx, cz, 38, 30, 2.2, leaf, y, 2.8, leaf);
      atBox(cx, cz, 22, 16, 5.8, dark, 84, 1.5, roof);
    }
  }
  { /* 7. 合庫寶通大樓都更：29F 金灰鋁框玻璃塔＋中段退縮空中花園露臺 */
    const o = use('tcb'), g = wall('#768794', '#b4c1c9', '#d9c59c', 2, 3, '#ffe2aa');
    box(o, 48, 40, 14, slate, 0, 0, 0, 2, leaf);
    box(o, 38, 32, 52, g, 0, 0, 14, 2.5, leaf);
    box(o, 32, 26, 56, g, 0, 0, 66, 2.5, dark);
    box(o, 24, 18, 8, champ, 0, 0, 122, 1.8, roof);
  }
  { /* 8. 台塑大樓都更：敦化北路 2 棟銀灰商辦＋1 棟暖石住宅＋寬敞基座廣場 */
    use('fpg');
    const go = wall('#7f909e', '#b8c4cc', '#e8ebed', 2, 2, '#ffe4b2');
    const gr = wall('#b0a594', '#d9cfc0', '#f0ebe1', 2, 3, '#ffd99e');
    atBox(7348, -2450, 92, 82, 8, stone, 0, 2, leaf);
    atBox(7326, -2470, 32, 26, 86, go, 8, 2, dark); atBox(7326, -2470, 22, 16, 6, steel, 94, 1.2, roof);
    atBox(7370, -2470, 32, 26, 86, go, 8, 2, dark); atBox(7370, -2470, 22, 16, 6, steel, 94, 1.2, roof);
    atBox(7348, -2426, 44, 24, 82, gr, 8, 2, dark); atBox(7348, -2426, 30, 16, 6, warm, 90, 1.2, roof);
  }
  { /* 9. 國泰環宇大樓都更：20F 淺藍灰玻璃＋深灰豎肋框格＋挑高大廳裙樓 */
    const o = use('cath'), g = wall('#6d8ea3', '#a6c2d1', '#3b434d', 3, 2, '#ffe3a6');
    box(o, 56, 62, 14, slate, 0, 0, 0, 2.5, leaf);
    box(o, 44, 44, 75, g, 0, 0, 14, 2.5, dark);
    box(o, 32, 30, 6, steel, 0, 0, 89, 1.8, roof);
  }
  { /* 10. 世界明珠（南港輪胎舊廠）：商場基座＋東側 2 棟深藍灰商辦（聯強 H 棟）＋西側 6 棟暖香檳灰住宅塔群 */
    use('pearl');
    const go = wall('#4f6982', '#829cb3', '#dfe6eb', 3, 2, '#ffe5b8');
    const gr = wall('#a69b8d', '#d1c7b8', '#efeae0', 2, 3, '#ffdaa0');
    atBox(12505, -2068, 154, 90, 10, stone, 0, 3, leaf);
    atBox(12451, -2052, 42, 32, 102, go, 10, 2.5, dark); atBox(12451, -2052, 30, 20, 6.1, steel, 112, 1.5, roof);
    atBox(12454, -2096, 30, 26, 90, go, 10, 2, dark); atBox(12454, -2096, 20, 16, 6, steel, 100, 1.2, roof);
    for (const [cx, cz, h] of [
      [12492, -2044, 112], [12524, -2044, 108], [12556, -2044, 102],
      [12492, -2090, 104], [12524, -2090, 100], [12556, -2090, 96]
    ]) {
      atBox(cx, cz, 24, 22, h - 16, gr, 10, 2, dark);
      atBox(cx, cz, 16, 14, 6, champ, h - 6, 1.2, roof);
    }
  }
  { /* 11. 南港之星（轉運站東側公辦都更）：大型轉運站基座＋32F 商辦＋3 棟 37F 住宅塔 */
    use('nstar');
    const go = wall('#5b7891', '#91adc4', '#e5ecf0', 3, 2, '#ffe5b2');
    const gr = wall('#7d909e', '#bcc8d1', '#f0f2f4', 2, 3, '#ffdf9e');
    atBox(13300, -2060, 150, 66, 16, stone, 0, 3, leaf);
    atBox(13244, -2062, 36, 30, 114, go, 16, 2.5, dark); atBox(13244, -2062, 26, 20, 8, steel, 130, 1.8, roof);
    for (const [cx, cz] of [[13286, -2050], [13322, -2058], [13356, -2066]]) {
      atBox(cx, cz, 26, 26, 121, gr, 16, 2.5, dark);
      atBox(cx, cz, 18, 18, 8, steel, 137, 1.8, roof);
    }
  }
  { /* 12. 台電 CR-1 公辦都更：中央綠地廣場基座＋2 棟 29F 商辦＋2 棟 32F 住宅 */
    use('cr1');
    const go = wall('#5a8091', '#92b3c2', '#e4ecef', 2, 2, '#ffe5b2');
    const gr = wall('#9a968c', '#cbc6bc', '#f0ece4', 2, 3, '#ffdfa0');
    atBox(12110, -2046, 108, 86, 10, stone, 0, 3, leaf);
    for (const cx of [12078, 12138]) {
      atBox(cx, -2030, 32, 28, 112, go, 10, 2.5, dark);
      atBox(cx, -2030, 22, 18, 8, steel, 122, 1.5, roof);
    }
    for (const cx of [12082, 12140]) {
      atBox(cx, -2070, 26, 26, 118, gr, 10, 2.2, dark);
      atBox(cx, -2070, 18, 18, 7, warm, 128, 1.5, roof);
    }
  }
  { /* 13. 鴻禧花園都更：信義路五段雙塔香檳金框玻璃豪宅＋低層迎賓裙樓 */
    use('hoxi');
    const g = wall('#8f8878', '#c9c2b2', '#d9be89', 3, 2, '#ffe2a6');
    atBox(8740, 190, 82, 50, 12, stone, 0, 2.5, leaf);
    atBox(8718, 188, 28, 26, 124, g, 12, 2.8, dark); atBox(8718, 188, 20, 18, 9, champ, 136, 2, roof);
    atBox(8762, 192, 26, 26, 118, g, 12, 2.8, dark); atBox(8762, 192, 18, 18, 8, champ, 130, 2, roof);
  }
  { /* 14. 舊市議會地上權案（海悅國際大樓／台北城市博物館）：4F 文化裙樓＋A棟 19F（88m）＋E棟 17F（80m）＋空中連廊 */
    use('council');
    const ga = wall('#6c8698', '#a3bac9', '#e6dfd0', 3, 2, '#ffe3aa');
    const ge = wall('#8d979e', '#c0c7cc', '#d8c5a0', 2, 2, '#ffdba0');
    const gm = wall('#7d9ca6', '#b8cdd4', '#f2ece0', 4, 2, '#ffebc2');
    /* 台北城市博物館低層裙樓（懸挑暖石材＋大面玻璃展廳） */
    atBox(4270, -1202, 70, 88, 14, warm, 0, 3, leaf);
    atBox(4270, -1202, 72, 82, 9, gm, 4, 2.5, stone);
    /* A 棟（北側 19F / 88 m） */
    atBox(4272, -1228, 38, 28, 62, ga, 14, 2.5, dark);
    atBox(4272, -1228, 32, 22, 7, champ, 76, 1.8, leaf);
    atBox(4272, -1228, 26, 18, 5, slate, 83, 1.2, roof);
    /* E 棟（南側 17F / 80 m） */
    atBox(4268, -1178, 34, 26, 56, ge, 14, 2.2, dark);
    atBox(4268, -1178, 26, 18, 6, warm, 70, 1.6, leaf);
    atBox(4268, -1178, 20, 14, 4, slate, 76, 1.2, roof);
    /* 中層空中連廊 */
    atBox(4270, -1203, 14, 24, 5, steel, 38, 1, roof);
  }
  { /* 15. 基泰忠孝（37F / 151.7 m，2019 周夢龍）：修長冷銀藍垂直玻璃帷幕摩天樓＋細密鋁框遮陽肋＋高層退縮＋頂冠框 */
    use('kitai');
    const mkKitai = isNight => {
      const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
      if (isNight) {
        g.fillStyle = '#05080b'; g.fillRect(0, 0, 128, 256);
        for (let r = 0; r < 16; r++) for (let k = 0; k < 8; k++) if ((r * 7 + k * 11 + (r ^ k)) % 9 < 2) {
          g.fillStyle = '#ffe5b0'; g.fillRect(k * 16 + 2, r * 16 + 4, 12, 9);
        }
      } else {
        const gr = g.createLinearGradient(0, 0, 128, 256);
        gr.addColorStop(0, '#7294ad'); gr.addColorStop(.5, '#5b7d97'); gr.addColorStop(1, '#7a9db5');
        g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
        // 細密垂直鋁框＋低調綠建築遮陽板線條（避免粗斑馬紋）
        g.fillStyle = 'rgba(218,230,238,.48)';
        for (let k = 0; k < 8; k++) g.fillRect(k * 16, 0, 1.8, 256);
        g.fillStyle = 'rgba(32,48,62,.32)';
        for (let r = 0; r < 16; r++) g.fillRect(0, r * 16, 128, 2.2);
        g.fillStyle = 'rgba(232,242,248,.22)';
        for (let r = 0; r < 16; r++) g.fillRect(0, r * 16 + 2.2, 128, 1.2);
      }
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
    };
    const kGl = fresnelGlass(new T.MeshStandardMaterial({
      map: mkKitai(0), roughness: .22, metalness: .18, side: T.DoubleSide,
      emissive: 0xffffff, emissiveMap: mkKitai(1), emissiveIntensity: 0
    }), { refl: .75, edge: .22 });
    nightMats.push(kGl); NP.win(kGl, 8, 16, 'office');
    const gp = wall('#2e3c47', '#435664', '#98aab6', 2, 1, '#ffe2a6');
    const alu = flat(0xcad4dc, .5);
    const frame = flat(0x4b5c69, .48);
    // 1–3F 挑高商場基座（24×30×16 m）
    atBox(3752, -1383, 24, 30, 16, gp, 0, 1.4, slate);
    atBox(3752, -1383, 24.8, 30.8, 1.0, alu, 15.5, 1.5, roof);
    // 4–26F 修長矩形主塔（22×28×84 m）＋垂直銀白外框線腳
    atBox(3752, -1383, 22, 28, 84, kGl, 16, 1.2, slate);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      atBox(3752 + sx * 10.6, -1383 + sz * 13.6, 1.2, 1.2, 85, alu, 16, .2, roof);
    }
    for (const sz of [-1, 1]) {
      atBox(3752 - 3.6, -1383 + sz * 14.2, .75, .75, 128, alu, 16, .1, roof);
      atBox(3752 + 3.6, -1383 + sz * 14.2, .75, .75, 128, alu, 16, .1, roof);
    }
    // 27–35F 現代錯層微幅退縮塔身（19×23.5×42 m）
    atBox(3753, -1384, 19, 23.5, 42, kGl, 100, 1.2, slate);
    atBox(3753, -1384, 19.6, 24.1, 1.1, frame, 141.4, 1.2, roof);
    // 36–37F 觀星樓頂層玻璃與俐落淺銀框架頂冠（實心封頂）
    atBox(3753, -1384, 17, 21, 9.2, kGl, 142.5, 1.0, slate);
    atBox(3753, -1384, 17.8, 21.8, 1.2, alu, 150.5, 1.0, roof);
  }
  { /* 16. 市民大道立體空廊（大天橋，2029 規劃中）：跨市民大道 12 m 寬主空廊＋西延至台北雙星 C1 空橋（清開南牆 x<=4185 與北側京站 z<=-1611） */
    use('csky');
    const canopy = fresnelGlass(new T.MeshStandardMaterial({ color: 0xa9cfe0, roughness: .22, transparent: true, opacity: .78, side: T.DoubleSide }), { refl: .6, edge: .2 });
    const railG = fresnelGlass(new T.MeshStandardMaterial({ color: 0xcce3ee, roughness: .2, transparent: true, opacity: .55, side: T.DoubleSide }), { refl: .5, edge: .15 });
    const glowStrip = new T.MeshStandardMaterial({ color: 0xffe4ad, emissive: 0xffd185, emissiveIntensity: 0, roughness: .4 });
    nightMats.push(glowStrip);
    /* 主跨大天橋（x=4196, z=-1569 → -1603, 長 34 m, 寬 12.6 m, 淨高 5.6 m） */
    atBox(4196, -1586, 12.6, 34, 1.0, steel, 5.6, .8, wood);
    atBox(4196, -1586, 12.8, 34, .25, glowStrip, 5.45, .4, glowStrip);
    for (const dx of [-5.8, 5.8]) put(new T.BoxGeometry(.18, 1.35, 34), railG, 4196 + dx, 7.28, -1586);
    /* 開放式白色鋼骨門架肋拱（左右立柱＋頂梁）與透明天幕屋頂 */
    for (let z = -1600; z <= -1572; z += 6.8) {
      put(new T.BoxGeometry(.42, 4.1, .42), steel, 4196 - 6.1, 8.65, z);
      put(new T.BoxGeometry(.42, 4.1, .42), steel, 4196 + 6.1, 8.65, z);
      put(new T.BoxGeometry(12.6, .42, .42), steel, 4196, 10.55, z);
    }
    atBox(4196, -1586, 14.0, 36, .7, canopy, 10.6, .8, canopy);
    /* 南北端透明電梯／手扶梯核心與口袋綠意（清開南牆 x<=4185 與京站 z<=-1611） */
    for (const zc of [-1566, -1604]) {
      atBox(4196, zc, 14, 8, 11.4, railG, 0, 1.0, steel);
      atBox(4196, zc, 12.4, 6.4, .8, leaf, 11.4, .6, leaf);
      atBox(4196, zc, 15, 9, 1.2, stone, 0, .8, wood);
    }
    /* 西延連通空廊：沿市民大道南側接往台北雙星 C1（x=3885 → 4196, z=-1586） */
    atBox(4040, -1586, 311, 9.0, .95, steel, 6.2, .6, wood);
    atBox(4040, -1586, 311, 9.2, .22, glowStrip, 6.0, .3, glowStrip);
    for (const dz of [-4.2, 4.2]) put(new T.BoxGeometry(311, 1.25, .16), railG, 4040, 7.78, -1586 + dz);
    for (let x = 3900; x <= 4175; x += 28) {
      put(new T.BoxGeometry(.36, 3.2, .36), steel, x, 8.75, -1586 - 4.35);
      put(new T.BoxGeometry(.36, 3.2, .36), steel, x, 8.75, -1586 + 4.35);
      put(new T.BoxGeometry(.36, .36, 9.2), steel, x, 10.2, -1586);
      atBox(x, -1586, 1.4, 2.2, 6.2, steel, 0, .4, steel);
    }
    atBox(4040, -1586, 313, 10.2, .55, canopy, 10.2, .6, canopy);
  }

  /* 標籤錯位表：信義計畫區、西區門戶與南港幾棟靠得較近，左右上下錯開免得互相擠掉 */
  const OFF = {
    sky: [-14, 46], ring: [-14, 14], four: [34, 6], post: [-34, 14],
    a25: [42, 18], hoxi: [-46, 12],
    e1e2: [-48, 24], hxsq: [32, 16], kitai: [22, 24], council: [38, 16], csky: [28, 22],
    tcb: [-26, 18], cpark: [18, 14],
    cr1: [-36, 22], pearl: [10, 32], nstar: [46, 16], pair: [-28, 12]
  };
  FUTW.forEach(o => {
    const [dx, gap] = OFF[o.k] || [12, 14];
    const st = stOf(o);
    const cls = st === 'done' ? 'far' : st === 'plan' ? 'jn jp' : 'jn';
    JN.labels.push([o.n, cls, [o.x, o.h + 5, o.z], 22000, { dx, gap }]);
  });
}
