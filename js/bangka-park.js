/* ---------- 艋舺公園，2026 年改造後的樣子（Sean 2026/12/31：「龍山寺前的艋舺公園今年大改造，還是要給個贊，也建模」，附實景照；照片沒有放進頁面） ----------
   事實（中央社、自由時報、聯合報 2026/10）：2026/10/17 啟用；下凹水池填平成鏡面水池，定時有聲光水舞；黃色山形屋頂換成透光玻璃；拆掉部分南側迴廊，打通往龍山寺的中軸；新植 43 株喬木。
   位置：公園範圍、迴廊、捷運出口＝國土測繪中心電子地圖；大道、草地、水池、玻璃屋頂的範圍＝公園處由南往北的空拍照反推到地面（誤差約 1–2 m）；
   樹的位置與樹高＝臺北市公園樹分布圖（data/streetside.js，新種的樹可能還沒收全）。燈柱、長椅、混凝土柱梁的樣子照實景照。
   推估：屋頂與柱子高度、柱距、噴頭數（10×10，照夜間照片數）、星象廣場的圖案、階梯級數。水舞的時間和動作是示意，實際場次看現場公告。
   改造前（2005–2025）在 js/bangka-park-old.js，更早的在 js/bangka-park-hist.js；工具選單「年份」和搜尋面板都能切換。
   沒畫：龍山寺捐的三面觀音像（查不到擺在哪裡）、涼亭裡的遊戲設施 */
const BKPARK = (() => {
  const EDGE = [[2300, -261], [2305, -261.4], [2399, -257.6], [2400.6, -254], [2396.8, -120.6], [2302.5, -123.4], [2298, -127], [2296.8, -133], [2299, -258]];
  const POOL = [2347.2, -232, 2360.4, -218.4], AX = 2351, OPEN = 2026.79, SHUT = 2025.5, BORN = 2005.06, Y0 = .53;   /* 官方人行道在 .5，鋪面要高一點才不會被蓋住 */
  const old = (x, z) => inPoly(x, z, EDGE);   /* 城市輪廓裡的兩個方塊，改由這裡畫 */
  /* 玻璃屋頂 [西, 北, 東, 南, 高]；drop＝縮在兩端 */
  const GLASS = [[2311.4, -248.4, 2323, -230, 6.3], [2305.2, -225, 2320, -217.4, 5], [2312.4, -230, 2320, -206, 5], [2312.2, -204.6, 2318.6, -197, 5], [2310.6, -174.5, 2317.4, -160.2, 5], [2310.6, -160.2, 2337, -152.4, 5],
    [2376, -245.4, 2392.4, -227.2, 6.3], [2384, -226, 2391.8, -212.6, 5], [2383.2, -207.6, 2391.4, -152, 5], [2366.6, -166.4, 2383.2, -138.4, 5.8]];
  /* 南側白色薄頂：[兩點, 寬] */
  const WHITE = [[2339.4, -164.4, 2338.6, -130, 3.2], [2302.6, -128, 2392.2, -126.4, 3.6], [2380, -140.6, 2379.4, -128, 4.4], [2377, -141.2, 2391, -141.8, 2.4], [2391, -156, 2391, -141, 3]];
  const inR = (x, z, r, m) => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m;
  const LAWN = [
    [[2322, -200], [2342.6, -200], [2344.4, -194], [2343.8, -189.4], [2339, -187.6], [2322, -188.6]],
    [[2322, -185.6], [2339, -184.8], [2344.6, -181.6], [2346, -174], [2346.4, -166], [2345, -161.8], [2341.6, -160.8], [2341.4, -165.4], [2338.6, -165.6], [2338, -161.4], [2319, -161.4], [2319, -176], [2322, -177]],
    [[2324, -243], [2338.4, -239.4], [2341.6, -229], [2343.8, -219], [2345, -210.4], [2343.6, -203.4], [2331, -203.4], [2329, -213], [2326, -221]],
    [[2341.4, -155.4], [2346.6, -155.4], [2347.6, -153], [2347.4, -147], [2344.4, -138.6], [2341.2, -132]],
    [[2367.4, -236], [2374.6, -235.6], [2374.8, -226], [2382.4, -225.4], [2382.4, -207], [2375.4, -203], [2366, -203], [2363.4, -211], [2365.4, -222]],
    [[2366, -199.6], [2375, -199.6], [2376.6, -190], [2376.6, -168], [2366, -168], [2364.4, -174], [2365.6, -186]],
    [[2300.5, -251], [2309.4, -250.6], [2309.4, -230], [2300, -230]], [[2300, -196], [2308.4, -196], [2307.8, -156], [2299, -156]], [[2394.2, -252], [2398.6, -252], [2396.6, -160], [2393.2, -160]]];
  let TR = null;
  const list = a => { const L = []; for (let i = 0; i + 2 < a.length; i += 3) { const x = a[i] / 2, z = a[i + 1] / 2; if (inPoly(x, z, EDGE)) L.push([x, z, a[i + 2]]) } return L };
  /* js/streetside.js 種樹時先問這裡：公園裡的樹由這裡畫 */
  const mine = (x, z) => inPoly(x, z, EDGE);
  const roofed = (x, z) => GLASS.some(r => inR(x, z, r, .7)) || WHITE.some(([a, b, c, d, w]) => { const L = Math.hypot(c - a, d - b), t = ((x - a) * (c - a) + (z - b) * (d - b)) / L / L; return t > -.02 && t < 1.02 && Math.abs((x - a) * (d - b) - (z - b) * (c - a)) / L < w / 2 + .5 }) || inR(x, z, [2309.7, -143, 2330, -127, 0], .8);

  /* 星象廣場（星象誌）：深色圓盤上的粉紅、淺藍星宿動物（2005 年起就有，改造後的空拍照還看得到；每隻的樣子是示意） */
  function disc(G) {
    const rn = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(57), s = cv(1024, 1024, (g, w) => {
      const c = w / 2; g.clearRect(0, 0, w, w); g.fillStyle = '#5d5b63'; g.beginPath(); g.arc(c, c, c - 2, 0, 7); g.fill(); for (let i = 0; i < 16000; i++) { const a = rn() * 6.28, r = Math.sqrt(rn()) * (c - 4), v = 78 + rn() * 36 | 0; g.fillStyle = `rgb(${v},${v - 2},${v + 6})`; g.fillRect(c + Math.cos(a) * r, c + Math.sin(a) * r, 2, 2) } g.strokeStyle = '#a3958c'; g.lineWidth = 10; g.beginPath(); g.arc(c, c, c - 8, 0, 7); g.stroke();
      const PC = ['#c79a97', '#7fa6c4', '#d8d4cc', '#c79a97', '#5f93bd', '#b98f8c']; for (let i = 0; i < 22; i++) { const a = i * 2.4 + rn() * .4, r = c * (.3 + .55 * ((i * 7 % 10) / 10)), k = 30 + rn() * 16; g.save(); g.translate(c + Math.cos(a) * r, c + Math.sin(a) * r); g.rotate(rn() * 6.28); g.scale(k / 30, k / 30); g.fillStyle = PC[i % 6]; const e = (x, y, p, q, t = 0) => { g.beginPath(); g.ellipse(x, y, p, q, t, 0, 7); g.fill() }; e(0, 0, 26, 11, rn() * .4); e(27, -9, 9, 8); e(-26, -8, 13, 4, .7); for (const l of [-15, -5, 9, 18]) e(l, 14, 4, 10, (rn() - .5) * .9); if (i % 3 === 0) e(-2, -15, 16, 6, -.5); g.restore() }
    }), m = new T.MeshStandardMaterial({ map: s, roughness: .8, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); dimN(m, .5); s.anisotropy = 8;
    const d = new T.Mesh(new T.CircleGeometry(10.2, 48), m); d.rotation.x = -Math.PI / 2; d.position.set(2351, Y0 + .05, -247); d.receiveShadow = true; G.add(d)
  }

  /* ---- 鋪面、草地 ---- */
  const tex = (w, f) => { const t = cv(w, w, f); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t };
  function ground(G) {
    const poly = (P, m, y) => { const o = shapeMesh(P, m, y); G.add(o); return o }, rn = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(71);
    const stone = tex(512, (g, w) => { g.fillStyle = '#7b7a77'; g.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { const v = 96 + rn() * 56 | 0; g.fillStyle = `rgb(${v},${v - 2},${v - 5})`; g.fillRect(rn() * w, rn() * w, 2.2, 2.2) } g.fillStyle = 'rgba(172,170,165,.8)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, w) }); stone.repeat.set(1 / 5, 1 / 5);
    const turf = tex(256, (g, w) => { g.fillStyle = '#4f6a30'; g.fillRect(0, 0, w, w); for (let i = 0; i < 7000; i++) { const v = rn(); g.fillStyle = `rgb(${62 + v * 38 | 0},${88 + v * 38 | 0},${36 + v * 22 | 0})`; g.fillRect(rn() * w, rn() * w, 2, 3) } }); turf.repeat.set(1 / 4, 1 / 4);
    const mt = (map, k) => { const m = new T.MeshStandardMaterial({ map, roughness: .95 }); dimN(m, k); return m }, sm = mt(stone, .46), gm = mt(turf, .5);
    poly(EDGE, sm, Y0); for (const p of LAWN) poly(p, gm, .59);
    /* 樹在鋪面上的：樹根留一圈草 */
    const ring = TR.filter(([x, z]) => !LAWN.some(p => inPoly(x, z, p))), I = new T.InstancedMesh(new T.CylinderGeometry(1, 1.04, .1, 18), gm, ring.length), o = new T.Object3D(); ring.forEach(([x, z, h], i) => { const r = h > 8 ? 1.7 : 1.05; o.position.set(x, Y0 + .04, z); o.scale.set(r, 1, r); o.updateMatrix(); I.setMatrixAt(i, o.matrix) }); I.receiveShadow = true; I.frustumCulled = false; G.add(I);
  }

  /* 混凝土柱梁（改造前後同一副骨架）：圓柱、方柱礎、雕花橫梁。回傳沿迴廊方向放方塊的函式 */
  const CON = { cn: '#8e8d88', c2: '#74746f', fl: '#868580' };
  function frame(K, C, [x0, z0, x1, z1, H], ax, nn) {
    const w = x1 - x0, d = z1 - z0, lx = ax ? ax === 'x' : w > d, L = lx ? w : d, B = lx ? d : w, n = nn || Math.max(1, Math.round((L - 1.6) / 5.4)), Q = { cn: C(CON.cn), c2: C(CON.c2), fl: C(CON.fl) }, bx = (x, z, y, w, d, h, k) => JNF.obox(K.o, x, y + h / 2, z, 1, 0, w, h, d, k);
    const P = (t, s) => lx ? [x0 + t, z0 + B / 2 + s] : [x0 + B / 2 + s, z0 + t], bb = (t, s, y, l, b, h, k) => { const [x, z] = P(t, s); lx ? bx(x, z, y, l, b, h, k) : bx(x, z, y, b, l, h, k) }, hs = Math.max(1.6, B / 2 - 1.1), top = H - .55;
    bb(L / 2, 0, .3, L - .4, B - .4, .28, Q.fl);
    for (let i = 0; i <= n; i++) { const t = .8 + (L - 1.6) * i / n; for (const s of [-hs, hs]) { bb(t, s, .55, 1.15, 1.15, .55, Q.cn); const [x, z] = P(t, s); post(K, x, z, .4, 1.1, top - 1.95, Q.cn); bb(t, s, top - .85, 1.05, 1.05, .3, Q.cn) } bb(t, 0, top - .6, .42, hs * 2, .55, Q.cn) }
    for (const s of [-hs, hs]) { bb(L / 2, s, top - .6, L - .8, .5, .62, Q.cn); for (let i = 0; i < n; i++) for (const k of [-1, 1]) bb(.8 + (L - 1.6) * (i + .5) / n, s + k * .24, top - .46, (L - 1.6) / n - 1.5, .06, .34, Q.c2) }
    return { bb, P, L, B, n, hs, lx }
  }
  const post = (K, x, z, r, y, h, k) => { const n = 12, at = (R, Y) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832; return [-190 - (z + Math.sin(a) * R), Y, x + Math.cos(a) * R - AX] }); K.loft([at(r * 1.12, y), at(r, y + h)], k, true) };

  /* ---- 迴廊、捷運出口、長椅、燈柱 ---- */
  function build3(G) {
    const Z = ZHONGHE.group(AX, -190, G), { C, K, on, done } = Z, c = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, C(v)])), Q = c({ cn: '#8e8d88', c2: '#74746f', st: '#8b9197', s2: '#6f757b', wh: '#eceeee', wl: '#7e8183', dk: '#33383c', rs: '#7e3f22', wd: '#7d5f45', lp: '#8f959b', hd: '#46602f', gl: '#53636c', rf: '#d3d2cd', fl: '#868580', rl: '#c9cdd0' });
    const bx = (x, z, y, w, d, h, col) => JNF.obox(K.o, x, y + h / 2, z, 1, 0, w, h, d, col);   /* w 東西、d 南北、y 底 */
    const col = (...a) => post(K, ...a);
    const gp = [], quad = (r, y) => gp.push(r[0], y, r[1], r[0], y, r[3], r[2], y, r[3], r[0], y, r[1], r[2], y, r[3], r[2], y, r[1]);
    for (const [x0, z0, x1, z1, H] of GLASS) {
      const { bb, L, B, hs } = frame(K, C, [x0, z0, x1, z1, H]);
      /* 鋼梁與玻璃分格 */
      for (const s of [-B / 2 + .12, -B / 6, B / 6, B / 2 - .12]) bb(L / 2, s, H - .16, L, .12, .16, Q.st); const m = Math.round(L / 1.8); for (let i = 0; i <= m; i++) bb(Math.min(L - .06, Math.max(.06, L * i / m)), 0, H - .1, .08, B, .1, Q.st);
      quad([x0, z0, x1, z1], H + .03);
      /* 木色方椅 */
      for (let t = 3; t < L - 2; t += 1.3) if (Math.floor(t / 5.4) % 2 === 0) bb(t, -hs + 1.15, .58, .62, .62, .46, Q.rs)
    }
    /* 迴廊外側的灰牆與玻璃隔間 */
    for (const [x, z, w, d, h] of [[2311.9, -239, .3, 13, 3.4], [2392, -236, .3, 14, 3.4], [2391.2, -180, .25, 40, 2.6], [2312.6, -211, .3, 9, 3.2], [2374.8, -139.4, 13, .3, 3.2]]) bx(x, z, .5, w, d, h, Q.wl);
    for (const [x, z, w, d] of [[2388.6, -217.6, 5, 7], [2314.4, -221, 5, 6], [2388.4, -160, 4.6, 9]]) { bx(x, z, .5, w, d, 3.1, Q.wl); bx(x, z, 1.1, w + .06, d * .7, 1.7, Q.gl); bx(x, z, 3.6, w + .3, d + .3, .14, Q.s2) }
    /* 西北側迴廊往公園的階梯與扶手 */
    for (let i = 0; i < 6; i++) bx(2325.4 - i * .42 / 2, -213.4, Y0, 4.2 - i * .72, 6.4, .17 * (i + 1), i & 1 ? Q.cn : Q.fl);
    for (const z of [-216.5, -213.4, -210.3]) for (let i = 0; i < 4; i++) { const x = 2327 - i * 1.15, y = Y0 + .1 + i * .28; bx(x, z, y, .06, .06, .95, Q.rl); if (i < 3) bx(x - .57, z, y + 1.05, 1.2, .06, .06, Q.rl) }
    /* 東側迴廊前的白色弧形棚架 */
    for (let i = 0; i < 9; i++) { const z = -203 + i * 3.9; { const R = []; for (let k = 0; k <= 12; k++) { const a = Math.PI * k / 12, v = 2380 - Math.cos(a) * 2.4 - AX, y = 2.3 + Math.sin(a) * 1.35, u = -190 - z; R.push([[u - .06, y, v], [u + .06, y, v], [u + .06, y + .14, v], [u - .06, y + .14, v]]) } K.loft(R, Q.wh) } for (const s of [-1, 1]) bx(2380 + s * 2.4, z, Y0, .12, .12, 2.2, Q.wh); if (i < 8) for (const k of [-1.8, 0, 1.8]) bx(2380 + k, z + 1.95, 2.3 + 1.35 * Math.sqrt(1 - k * k / 5.3), .09, 3.9, .09, Q.wh) }
    /* 白色薄頂 */
    for (const [a, b, x1, z1, w] of WHITE) { const L = Math.hypot(x1 - a, z1 - b), ux = (x1 - a) / L, uz = (z1 - b) / L, y = 3.3 + (w > 3.4 ? .02 : 0) + (w === 2.4 ? .04 : 0); JNF.obox(K.o, (a + x1) / 2, y, (b + z1) / 2, ux, uz, L, .24, w, Q.wh); const n = Math.max(1, Math.round(L / 6)); for (let i = 0; i <= n; i++) { const t = .8 + (L - 1.6) * i / n; bx(a + ux * t, b + uz * t, Y0, .2, .2, 2.75, Q.rl) } }
    /* 機房 */
    bx(2328.4, -150.4, Y0, 13, 5, 1.6, Q.wl); for (let i = 0; i < 6; i++) { bx(2323.2 + i * 2.1, -150.4, 2.05, 1.6, 3.4, .5, Q.s2); bx(2323.2 + i * 2.1, -150.4, 2.55, 1.1, 1.1, .14, Q.dk) }
    for (const [x, z, w, d] of [[2307, -146, 7, 3], [2315.6, -145.6, 4, 3], [2333, -140, 1.2, 11]]) bx(x, z, Y0, w, d, .9, Q.hd);
    /* 長椅：深色腳、木條面，沿草地邊 */
    const bench = (x, z, a, l = 4.4) => { const ux = Math.cos(a), uz = Math.sin(a); for (let k = -1; k <= 1; k++) JNF.obox(K.o, x - uz * k * .17, .98, z + ux * k * .17, ux, uz, l, .07, .13, Q.wd); for (let t = -l / 2 + .15; t <= l / 2; t += (l - .3) / 4) JNF.obox(K.o, x + ux * t, .72, z + uz * t, ux, uz, .07, .5, .4, Q.dk) };
    const N = Math.PI / 2; for (const [x, z, a] of [[2346.9, -177, N - .1], [2347.2, -170, N], [2344.8, -195, N + .2], [2345.4, -206.6, N - .3], [2343.5, -224, N - .22], [2341, -233, N - .3], [2348.3, -150.5, N], [2346.6, -142, N + .33], [2363.4, -178, N], [2364.6, -190, N + .1], [2363, -206, N], [2363.9, -217, N + .2], [2366.4, -229, N + .2], [2371, -237.4, 0], [2330, -244.4, .2]]) bench(x, z, a);
    /* 燈柱：灰色圓柱、頂端兩排投射燈 */
    const LP = []; for (const [x, z] of [[2346, -163.6], [2345.4, -179.6], [2343.4, -198], [2344.4, -214], [2339.6, -237.4], [2333, -251], [2363.8, -163], [2364.6, -182.6], [2365, -200.8], [2364.6, -213.4], [2367.6, -238.4], [2369, -252], [2346.2, -138], [2362.6, -146], [2362, -133], [2329, -194], [2372, -186]]) {
      col(x, z, .1, Y0, 5.4, Q.lp); bx(x, z, 5.55, 1, .12, .1, Q.lp); bx(x, z, 4.95, .8, .12, .1, Q.lp); for (const s of [-1, 1]) for (const y of [4.8, 5.4]) { bx(x + s * .42, z, y, .22, .3, .2, Q.s2); LP.push(x + s * .42, y - .05, z) } }
    /* 水池四周的鏽色矮柱 */
    { const [a, b, x1, z1] = POOL, m = 1.5; for (let i = 0; i <= 3; i++) for (const [x, z] of [[a - m, b - m + (z1 - b + 2 * m) * i / 3], [x1 + m, b - m + (z1 - b + 2 * m) * i / 3]]) col(x, z, .15, Y0, .72, Q.rs); for (const t of [1 / 3, 2 / 3]) for (const z of [b - m, z1 + m]) col(a - m + (x1 - a + 2 * m) * t, z, .15, Y0, .72, Q.rs) }
    done();
    /* 玻璃：半透明，帶一點灰藍 */
    { const g = new T.BufferGeometry(), n = new Float32Array(gp.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('position', new T.Float32BufferAttribute(gp, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); const m = new T.MeshStandardMaterial({ color: 0xa3b6c1, roughness: .18, metalness: .1, transparent: true, opacity: .55, depthWrite: false, side: T.DoubleSide }); dimN(m, .3); const o = new T.Mesh(g, m); o.renderOrder = 2; G.add(o) }
    /* 夜燈：燈柱光點、地上的暖光 */
    { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(LP, 3)); const m = new T.PointsMaterial({ color: 0xffe2ae, size: 3, sizeAttenuation: false, transparent: true, depthWrite: false }), o = new T.Points(g, m); o.visible = false; G.add(o);
      const p = [], t = cv(64, 64, (q, w) => { const r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,205,130,1)'); r.addColorStop(1, 'rgba(255,205,130,0)'); q.fillStyle = r; q.fillRect(0, 0, w, w) }), M2 = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, fog: false }), I = new T.InstancedMesh(new T.PlaneGeometry(1, 1), M2, LP.length / 12), d = new T.Object3D(); d.rotation.x = -Math.PI / 2; for (let i = 0; i < LP.length / 12; i++) { d.position.set(LP[i * 12] + .42, .7, LP[i * 12 + 2]); d.scale.setScalar(13); d.updateMatrix(); I.setMatrixAt(i, d.matrix) } I.frustumCulled = false; I.visible = false; I.renderOrder = 1; G.add(I);
      let e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(v) { e = v; o.visible = I.visible = v > .03; m.opacity = Math.min(1, v * 1.3); M2.opacity = v * .4 } }) }
  }

  /* ---- 樹：樹幹、分枝、好幾團樹冠；高度照公園樹資料 ---- */
  function trees(G, TR, sd) {
    const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647, o = new T.Object3D(), c = new T.Color(), tk = [], cr = [];
    for (const [x, z, h] of TR) {
      const big = h > 8, R = Math.min(4.3, Math.max(1.2, h * .29)) * (.9 + rn() * .2), yb = big ? h * .42 : h * .4, lean = (rn() - .5) * .16, r = big ? .2 + h * .008 : .09 + h * .008; tk.push([x, z, 0, yb + .6, r, lean, rn() * 6.28]);
      const k = big ? 3 : 2, a0 = rn() * 6.28, q = rn(); for (let i = 0; i < k; i++) { const a = a0 + i * 6.28 / k, d = R * (big ? .42 : .25); tk.push([x, z, yb, h * .34, r * .55, .5 + rn() * .2, a]); cr.push([x + Math.cos(a) * d, yb + h * (.2 + rn() * .1) + .4, z + Math.sin(a) * d, R * (.62 + rn() * .14), h * .22, q, rn()]) }
      cr.push([x, h * .8, z, R * .68, h * .21, q, rn()])
    }
    const bark = new T.MeshStandardMaterial({ color: 0x6b6156, roughness: 1 }); dimN(bark, .5);
    const TK = new T.InstancedMesh(new T.CylinderGeometry(.6, 1, 1, 7).translate(0, .5, 0), bark, tk.length), CR = new T.InstancedMesh(crownGeo('round'), LEAFV, cr.length);
    tk.forEach(([x, z, y, l, r, t, a], i) => { o.position.set(x, y, z); o.rotation.set(0, -a, -t, 'YXZ'); o.scale.set(r, l, r); o.updateMatrix(); TK.setMatrixAt(i, o.matrix) });
    cr.forEach(([x, y, z, s, sy, q, u], i) => { o.position.set(x, y, z); o.rotation.set(0, u * 6.28, 0); o.scale.set(s, sy, s); o.updateMatrix(); CR.setMatrixAt(i, o.matrix); CR.setColorAt(i, c.setHSL(.235 + q * .07, .34 + u * .08, .2 + q * .08 + u * .03).convertSRGBToLinear()) });
    for (const I of [TK, CR]) { I.castShadow = I.receiveShadow = true; I.frustumCulled = false; G.add(I) }
  }

  /* ---- 鏡面水池：在池面中央拍一次四周，貼成倒影（不逐格重畫，手機也跑得動）；光線、日夜變了才重拍 ---- */
  let pool = null, jets = null, cc = null, face = 9, key = '', want = '', wait = 0, busy = false;
  const U = { tC: { value: null }, uC: { value: new T.Vector3((POOL[0] + POOL[2]) / 2, 1.3, (POOL[1] + POOL[3]) / 2) }, uOn: { value: 0 }, uT: { value: 0 }, uN: { value: 0 }, uJ: { value: 0 }, uB: { value: new T.Color() } };
  const HD = 'varying vec3 vW;\n#include <common>\n';
  function water(G) {
    const [x0, z0, x1, z1] = POOL, g = new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2);
    const m = new T.ShaderMaterial({ uniforms: U, fog: false, toneMapped: false,
      vertexShader: HD + '#include <logdepthbuf_pars_vertex>\nvoid main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;\n#include <logdepthbuf_vertex>\n}',
      /* 倒影方向先打到四周的「盒子」（龍山寺圍牆、兩側迴廊、南端）再取樣，近看位置才對 */
      fragmentShader: HD + `uniform samplerCube tC;uniform vec3 uC,uB;uniform float uOn,uT,uN,uJ;
#include <logdepthbuf_pars_fragment>
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
#include <logdepthbuf_fragment>
 vec3 v=normalize(vW-cameraPosition);vec2 r=vec2(sin(vW.x*3.1+uT*1.3)+sin(vW.z*4.3-uT*1.7),sin(vW.z*3.7+uT*1.1)+sin(vW.x*5.1+uT*1.9))*(.0012+.009*uJ);
 vec3 R=normalize(reflect(v,normalize(vec3(r.x,1.,r.y))));
 vec3 a=(vec3(2406.,70.,-150.)-vW)/R,b=(vec3(2296.,-1.,-279.)-vW)/R,t=max(a,b);float d=min(t.x,min(t.y,t.z));
 vec3 q=vW+R*d-uC;vec3 c=mix(uB,textureCube(tC,q).rgb,uOn);
 float f=.16+.8*pow(1.-max(0.,-v.y),2.6),n=h(floor(vW.xz*46.)),px=length(fwidth(vW.xz))*46.;n=mix(n,.5,clamp(px*.8,0.,1.));
 vec2 j=abs(fract((vW.xz-uC.xz)/2.6+.5)-.5)*2.6;float l=1.-smoothstep(.012,.012+max(.02,px/46.),min(j.x,j.y));
 vec3 s=vec3(.085,.085,.09)*(.55+n*.9)*(1.-l*.6)*mix(1.,.12,uN);
 vec2 g=(vW.xz-vec2(${POOL[0]},${POOL[1].toFixed(1)}))/13.4,e=fract(g*10.)-.5;vec3 k=mix(mix(vec3(.02,.85,.25),vec3(.08,.35,1.),smoothstep(.25,.55,g.x)),vec3(.32,.08,1.),smoothstep(.5,.75,g.x));   /* 水底燈 */
 gl_FragColor=vec4(mix(s,c,f)+k*uN*uJ*exp(-dot(e,e)*26.)*.9,1.);
#include <encodings_fragment>
}`, extensions: { derivatives: true } });
    pool = new T.Mesh(g, m); pool.position.set((x0 + x1) / 2, Y0 + .07, (z0 + z1) / 2); G.add(pool);
    /* 噴頭 10×10 */
    const p = []; for (let i = 0; i < 100; i++) p.push([x0 + (x1 - x0) * ((i % 10) + .5) / 10, Y0 + .09, z0 + (z1 - z0) * ((i / 10 | 0) + .5) / 10, 0]); jets = spouts(G, p)
  }
  /* 水柱：[x, y, z, 高]，每道是兩片交叉的細長片；高＝0 用水舞的節奏（位置、時間算高度），有給高度就是固定的白色水柱 */
  function spouts(G, L, dp = '') {
    const n = L.length, q = new T.InstancedBufferGeometry(), P = []; for (const [cx, cz] of [[1, 0], [0, 1]]) for (const [s, y] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) P.push(s * cx, y, s * cz); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('iP', new T.InstancedBufferAttribute(Float32Array.from(L.flat()), 4)); q.instanceCount = n;
    const o = new T.Mesh(q, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, toneMapped: false,
      vertexShader: `attribute vec4 iP;uniform float uT,uJ;varying vec2 vQ;varying float vX;varying float vH;varying float vW;varying vec3 vPw;
#include <common>
#include <logdepthbuf_pars_vertex>
void main(){vec2 g=(iP.xz-vec2(${POOL[0]},${POOL[1].toFixed(1)}))/13.4;float e=step(.42,max(abs(g.x-.5),abs(g.y-.5))),w=.5+.5*sin(uT*1.1-length(g-.5)*7.),k=.5+.5*sin(uT*.23);
 float H=uJ*mix(mix(.5,2.6,w),mix(1.8,5.2,.5+.5*sin(uT*.8+g.x*5.)),e)*mix(.75,1.15,k);float w2=1.;vW=step(.01,iP.w);if(iP.w>.01){H=iP.w*(.86+.14*sin(uT*2.3+iP.x*3.));w2=1.+iP.w*.35;}vH=H;vX=g.x;vQ=vec2(position.x+position.z,position.y);
 vec3 p=iP.xyz+vec3(position.x*mix(.06,.15,position.y)*w2,position.y*H,position.z*mix(.06,.15,position.y)*w2);vPw=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
#include <logdepthbuf_vertex>
}`,
      fragmentShader: `uniform float uT,uN,uJ;varying vec2 vQ;varying float vX;varying float vH;varying float vW;varying vec3 vPw;
#include <common>
#include <logdepthbuf_pars_fragment>
void main(){
#include <logdepthbuf_fragment>
${dp}
 if(vH<.03)discard;float e=1.-abs(vQ.x),s=fract(sin(dot(floor(vec2(vQ.x*2.+9.,vQ.y*vH*9.-uT*14.)),vec2(12.9898,78.233)))*43758.5453);
 float a=e*(.5+.5*s)*mix(.95,.35,vQ.y);vec3 n=mix(mix(vec3(.02,.85,.25),vec3(.08,.35,1.),smoothstep(.25,.55,vX)),vec3(.32,.08,1.),smoothstep(.5,.75,vX));n=mix(n,vec3(.36,.14,1.),.35+.35*sin(uT*.17));n=mix(n,vec3(1.),pow(1.-vQ.y,8.)*.6);
 gl_FragColor=vec4(mix(mix(vec3(.9,.95,1.),n*1.7,uN),vec3(.9,.95,1.)*mix(1.,.55,uN),vW),a*mix(.75,.95,uN));
#include <encodings_fragment>
}` })); o.frustumCulled = false; o.renderOrder = 3; G.add(o); return o
  }
  /* 一格拍一面，六格拍完 */
  function shoot() {
    if (!cc) { const rt = new T.WebGLCubeRenderTarget(IOS ? 384 : 512, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); cc = new T.CubeCamera(.4, 1500, rt); cc.position.copy(U.uC.value); S.add(cc); cc.updateMatrixWorld(true); U.tC.value = rt.texture }
    const rt = cc.renderTarget, k = cc.children[face], b = R.getRenderTarget(), v = [pool.visible, jets.visible], su = R.shadowMap.needsUpdate, mp = rt.texture.generateMipmaps; pool.visible = jets.visible = false; k.layers.mask = cam.layers.mask; rt.texture.generateMipmaps = face === 5 && mp; R.shadowMap.needsUpdate = false; R.setRenderTarget(rt, face); R.clear(); R.render(S, k); R.setRenderTarget(b); rt.texture.generateMipmaps = mp; R.shadowMap.needsUpdate = su;[pool.visible, jets.visible] = v; if (++face > 5) U.uOn.value = 1
  }

  /* ---- 改造前後切換 ----
     mode 是 MO 裡的第幾個；看年份、開時間軸時照年份換，在今天可以用搜尋面板的按鈕手動換。2005 年以前的在 js/bangka-park-hist.js */
  const MO = ['now', 'old', 'site', 'lawn', 'mall', 'park', 'pond', 'huts', 'none'], HY = { lawn: 1996, mall: 1980, park: 1935, pond: 1900, huts: 1966 };
  let mode = 0, yr = 9999, G0 = null, H = null, EX = null, OT = null, OJ = null; const ON = [], GR = {}; let ne = 0;
  const era = y => { const q = BKHIST.Y; return y >= OPEN ? 0 : y >= SHUT ? 2 : y >= BORN ? 1 : y >= q.work ? 2 : y >= q.down ? 3 : y >= q.mall ? 4 : y >= q.clear ? 7 : y >= q.fill ? 5 : y >= 1738 ? 6 : 8 };
  /* 以前的樣子第一次要看時才建，省手機記憶體；夜間亮度收在 ON 裡，跟著最後一項一起調 */
  const lazy = f => { const g = new T.Group(), a = nightMats.length; f(g); for (const m of nightMats.splice(a)) { ON.push(m); m.emissiveIntensity = ne } g.traverse(o => { o.userData.mix = true }); G0.add(g); return g };
  function apply(v) {
    mode = v; const k = MO[v]; if (v && v < 8 && !GR[k]) GR[k] = lazy(k === 'old' ? g => { OJ = BKOLD.build(g); trees(g, OT, 77) } : k === 'site' ? BKOLD.site : g => BKHIST.build(g, HY[k]));
    H.visible = v === 0; for (const n in GR) GR[n].visible = n === k; EX.disc.visible = v < 2; EX.tree.visible = v < 2 || v === 2 && yr >= SHUT; EX.exit.visible = v < 3 && yr >= 1999.97; if (typeof MM !== 'undefined') MM.dirty = true; markShadow(true, true)
  }
  const PICK = [0, 1, 3, 4, 5, 6], NOTE = {
    now: '2026 年 10 月 17 日重新啟用：水池填平成鏡面水池，有定時水舞，黃瓦屋頂換成玻璃。屋頂高度與水舞時間為推估',
    old: '2005 年 1 月啟用的樣子：黃瓦迴廊、下凹的美人照鏡池、星象誌廣場。位置照 2024 年空拍圖，屋頂高度、水池深度與圖案細節為推估',
    site: '施工中：圍籬與整地是示意',
    lawn: '1993 年底為了捷運施工拆掉商場，圍籬裡先鋪成草地，中間那叢蒲葵是商場中央留下來的。照 1995 年的照片，樹的位置是示意',
    mall: '1968 年啟用的龍山臨時商場，把公園和寺旁的攤販集中過來，1993 年底拆除。棚子的排列照 1968 年空拍圖，店面與高度是示意；南側是當時的民房與萬華戲院',
    park: '1927 年開園的龍山寺公園：圓形水池裡有假山和噴水的銅龍，1943 年銅龍被徵收熔掉。步道照 1958 年地形圖，銅龍照老照片，樹是示意',
    pond: '龍山寺前原本是一片水池，1922 年的地圖上還在，之後填平。形狀由 1914、1916、1922 年的地圖綜合推估，誤差約 10 公尺',
    huts: '龍山寺公園晚期，四周有違章商店，1968 年改建成龍山商場。商店的位置照 1958 年地形圖，間數是示意', none: '這個年份還沒有龍山寺' };
  const alt = { names: ['2026 改造後', '2005 黃瓦迴廊', '1995 綠地', '1968 龍山商場', '1927 噴水池公園', '清代 龍山寺池'], get: () => Math.max(0, PICK.indexOf(mode === 7 ? 5 : mode)), set(v) { apply(PICK[v] || 0) }, note: () => NOTE[MO[mode]] };
  /* 目前看的年份：時間軸打開時用時間軸的，否則用年份面板的；9999＝今天 */
  const yearNow = () => { if (typeof TL !== 'undefined' && TL.on && TL.G) { const e = TL.st.e; return e > 3.99 && e < 4.01 ? 9999 : TL.G.year(e) } return typeof YRS !== 'undefined' && YRS.st && YRS.st.Y != null ? YRS.st.Y : 9999 };

  function build() {
    const G = G0 = new T.Group(), E = new T.Group(), D = new T.Group(), X = new T.Group(); H = new T.Group(); G.name = 'bangka-park';
    const all = list(STREETSIDE.T.wh), nw = ([x, z]) => !roofed(x, z) && !inR(x, z, POOL, 1.6) && !(x > 2346.6 && x < 2355.6), od = ([x, z]) => BKOLD.free(x, z); TR = all.filter(nw); OT = all.filter(t => od(t) && !nw(t));
    trees(E, TR.filter(od), 131); trees(H, TR.filter(t => !od(t)), 53); disc(D); BKOLD.exit(X); EX = { tree: E, disc: D, exit: X }; ground(H); build3(H); water(H); G.add(E, D, X, H); G.traverse(o => { o.userData.mix = true }); S.add(G);
    nightMats.push({ get emissiveIntensity() { return ne }, set emissiveIntensity(v) { ne = v || 0; for (const m of ON) m.emissiveIntensity = ne } });
    LMK.push({ name: '艋舺公園', x: AX, z: -196, top: 12, y0: .01, r: 62, a: '龍山寺 龍山寺公園 龍山商場 龍山寺池 十二號公園 廣州街 和平西路三段 西園路 鏡面水池 水舞 美人照鏡池 星象廣場 星象誌 黃瓦迴廊 風雨迴廊 捷運龍山寺站 萬華', va: 3.14, vd: 92, ch: 44, mx: 1600, alt });
    apply(0);
    const dist = () => Math.hypot(cam.position.x - AX, cam.position.y, cam.position.z + 190);
    const tick = () => {
      if (busy) return; const d = dist(), on = d < 2500; if (G.visible !== on) G.visible = on;
      const y = yearNow(); if (y !== yr) { const m = era(y), x = yr >= 1999.97; yr = y; if (m !== mode || x !== (y >= 1999.97)) apply(m) }
      if (!on || mode > 1) return;
      const t = performance.now() / 1000, nt = typeof night !== 'undefined' && night, near = d < 420; U.uT.value = t % 3600; U.uN.value = nt ? 1 : 0; if (mode) { OJ.visible = near; return } jets.visible = near;
      /* 55 秒一輪：水舞 30 秒，之後水面靜下來成鏡面 */
      const c = t % 55, j = c < 30 ? Math.min(1, c / 2.5, (30 - c) / 2.5) : 0; U.uJ.value = j; U.uB.value.copy(S.background && S.background.isColor ? S.background : hemi.color).multiplyScalar(nt ? .5 : .85);
      if (LITE || d > 260) return; const k = [nt, sun.intensity.toFixed(1), Math.round(sun.position.x / 40), Math.round(sun.position.y / 40), Math.round(sun.position.z / 40), y].join(); if (k !== want) { want = k; wait = t } if (want !== key && t - wait > .5) { key = want; face = 0 } if (face < 6) { busy = true; try { shoot() } finally { busy = false } }
    };
    return { tick }
  }
  return { old, mine, build, alt, U, EDGE, POOL, tex, frame, post, spouts, trees }
})();
