/* ---------- 艋舺公園，改造前（2005–2025）的樣子（Sean 2026/12/31 按「要，加改造前並可切換」） ----------
   事實（維基百科「艋舺公園」）：1999/2/14 動工、2005/1/22 啟用；北側廣場地面是「星象誌」，旁邊是「美人照鏡池」（佛祖之鏡），其餘三面是ㄩ字型迴廊。2025 年 6、7 月起封閉改造。
   位置：迴廊、亭子、水池、南側圓盤＝國土測繪中心 2024 年空拍圖（誤差約 1 m）。
   樣子：黃瓦、白色翹脊、雕花橫梁、圓盤浮雕、捷運出口＝維基共享資源的實景照。
   推估：屋頂與柱子高度、柱距、水池深度與階數、花叢和燈柱的位置。圓盤浮雕與星宿動物的圖案是示意。1999–2005 與 2025–2026 施工時只畫圍籬 */
const BKOLD = (() => {
  const AX = 2351, Y0 = .53, H1 = 4.7, H2 = 5.6;
  /* [西, 北, 東, 南, 簷高, 屋頂坡高, 方向, 兩端翹脊, 中間是不是玻璃] */
  const ROOF = [[2311.5, -248.2, 2323, -230.6, 5.9, 1.9, 'z', 3, 0], [2313.8, -230.8, 2320.8, -213, H1, 1.3, 'z', 0, 0], [2313.2, -213, 2320.6, -202.4, H2, 1.4, 'z', 3, 0], [2312, -202.6, 2319, -159.6, H1, 1.3, 'z', 0, 0], [2304.8, -224.6, 2314.6, -217.4, H1 + .04, 1.32, 'x', 1, 0],
    [2376.4, -245.2, 2392.6, -227.2, 5.9, 1.9, 'z', 3, 1], [2385, -227.4, 2392, -211, H1, 1.3, 'z', 0, 0], [2384.4, -211, 2391.8, -199.6, H2, 1.4, 'z', 3, 0], [2383.8, -199.8, 2391, -157.6, H1, 1.3, 'z', 0, 0],
    [2319.4, -158.8, 2347, -151.8, H1, 1.3, 'x', 0, 0], [2346.8, -159, 2360, -151.4, H2 + .3, 1.5, 'x', 3, 0], [2359.8, -157.8, 2383.4, -150.8, H1, 1.3, 'x', 0, 0], [2367.6, -149.4, 2385, -135.8, 5.6, 2, 'x', 3, 0]];
  const HIP = [[2311, -159.8, 2319.6, -151.2, 5.1, 2], [2382.8, -157.8, 2391.6, -149, 5.1, 2]];
  /* 下凹水池的外框：中間微微內縮（公園平面圖上的形狀） */
  const PC = [2348.4, -225.6], RIM = k => { const L = [], n = 56; for (let i = 0; i < n; i++) { const a = i / n * 6.28319, c = Math.cos(a), s = Math.sin(a), p = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e), x = 14.4 * p(c, .62) * k; L.push([PC[0] + x, PC[1] + 10.2 * p(s, .62) * (1 - .2 * Math.exp(-x * x / 22)) * k]) } return L };
  const EXIT = [2309.4, -140.2, 2330.4, -126.8], inR = (x, z, r, m) => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m, POOLO = RIM(1.1);
  const roofed = (x, z) => ROOF.some(r => inR(x, z, r, .6)) || HIP.some(r => inR(x, z, r, .4)) || inR(x, z, EXIT, .8);
  const free = (x, z) => !roofed(x, z) && !inPoly(x, z, POOLO) && !(x > 2342 && x < 2349.6 && z > -204 && z < -160) && Math.hypot(x - 2351, z + 247) > 10.8 && Math.hypot(x - 2351, z + 137) > 8;
  const LAWN = [[[2322, -202.6], [2341.4, -202.6], [2341.4, -162], [2321.4, -162]], [[2350.2, -202.6], [2380, -202.6], [2379.6, -160.6], [2350.2, -161.6]], [[2324, -246], [2331.6, -240], [2331.4, -211], [2324, -207]], [[2366, -240], [2374.6, -243], [2374.8, -226.4], [2382.6, -226], [2382.6, -210], [2366, -211]],
    [[2300.5, -251], [2309.8, -250.6], [2309.8, -227], [2300, -227]], [[2300, -196], [2310, -196], [2309, -156], [2299, -156]], [[2394.2, -252], [2398.6, -252], [2396.6, -146], [2393.2, -146]]];
  const mt = (o, k) => { const m = new T.MeshStandardMaterial(Object.assign({ roughness: .9 }, o)); dimN(m, k); return m };
  const geo = (P, uv) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g };
  const quad = (P, a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d);
  const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  /* 沿折線的管子：r 可以逐點變（翹脊越往尖端越細） */
  const tube = (K, pts, r, k, n = 8) => { const V = pts.map(p => new T.Vector3(...p)), up = new T.Vector3(0, 1, 0), R = V.map((p, i) => { const d = V[Math.min(V.length - 1, i + 1)].clone().sub(V[Math.max(0, i - 1)]).normalize(), a = d.clone().cross(up).normalize(), b = a.clone().cross(d), q = Array.isArray(r) ? r[i] : r; return Array.from({ length: n }, (_, j) => { const t = j / n * 6.2832, w = p.clone().addScaledVector(a, Math.cos(t) * q).addScaledVector(b, Math.sin(t) * q); return [-190 - w.z, w.y, w.x - AX] }) }); K.loft(R, k, true) };

  /* ---- 黃瓦迴廊 ---- */
  function halls(G) {
    const { C, K, done } = ZHONGHE.group(AX, -190, G), WH = C('#e9e8e2'), GY = C('#a5a8a8'), DG = C('#5c5e5b'), WD = C('#6f5a48'), WL = C('#8b8984'), yp = [], yu = [], gp = [], bx = (x, z, y, w, d, h, k) => JNF.obox(K.o, x, y + h / 2, z, 1, 0, w, h, d, k);
    const horn = (p, dx, dz, r) => tube(K, [p, [p[0] + dx * .7, p[1] + .22, p[2] + dz * .7], [p[0] + dx * 1.35, p[1] + .8, p[2] + dz * 1.35]], [r, r * .85, r * .4], WH);
    for (const [x0, z0, x1, z1, H, up, ax, ends, gl] of ROOF) {
      const lx = ax === 'x', L = lx ? x1 - x0 : z1 - z0, B = lx ? z1 - z0 : x1 - x0, W = (t, s, y) => lx ? [x0 + t, y, (z0 + z1) / 2 + s] : [(x0 + x1) / 2 + s, y, z0 + t], F = BKPARK.frame(K, C, [x0, z0, x1, z1, H + .2], ax, H > H2 && L < 15 ? 1 : 0);
      const r = gl ? B * .26 : .55, hb = B / 2 - .18, top = H + up, fl = lx ? -1 : 1;
      for (const s of [-1, 1]) {
        const a = [W(0, s * hb, H), W(L, s * hb, H), W(L, s * r, top), W(0, s * r, top)], u = [[0, 0], [L / 1.8, 0], [L / 1.8, 1], [0, 1]], o = s * fl > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; for (const i of o) { yp.push(...a[i]); yu.push(...u[i]) }
        /* 白色圓簷；翹脊的那端往上彎 */
        const E = [], n = 14; for (let i = 0; i <= n; i++) { const t = L * i / n, e = Math.max(ends & 1 ? 1 - t / 2.6 : 0, ends & 2 ? 1 - (L - t) / 2.6 : 0, 0); E.push(W(t, s * (hb + .06), H - .1 + e * e * .55)) } tube(K, E, .25, WH);
        tube(K, [W(.1, s * r, top + .06), W(L - .1, s * r, top + .06)], .13, WH, 6);
        for (const [bit, t, d] of [[1, 0, -1], [2, L, 1]]) if (ends & bit) { const A = W(t, s * hb, H + .5), M = W(t, s * (hb + r) / 2, H + up * .5 + .12), Z = W(t, s * r, top + .22); tube(K, [A, M, Z], .24, WH); lx ? horn(A, d, s, .25) : horn(A, s, d, .25); const q = W(t, s * (r - .1), top + .1); bx(q[0], q[2], q[1], .42, .42, .75, WH) } else { tube(K, [W(t, s * hb, H + .05), W(t, s * r, top + .05)], .13, WH, 6) }
      }
      /* 屋脊：灰色平頂；東北亭中間是玻璃 */
      if (gl) { const y = top + .5; quad(gp, W(0, -r, top), W(L, -r, top), W(L, 0, y), W(0, 0, y)); quad(gp, W(0, 0, y), W(L, 0, y), W(L, r, top), W(0, r, top)); for (let i = 0; i <= 9; i++) for (const s of [-1, 1]) tube(K, [W(L * i / 9, s * r, top + .03), W(L * i / 9, 0, y + .03)], .05, GY, 5); tube(K, [W(0, 0, y + .03), W(L, 0, y + .03)], .09, GY, 6) }
      else { F.bb(L / 2, 0, top - .02, L - .2, r * 2, .08, GY); for (const d of [0, L]) F.bb(Math.min(L - .1, Math.max(.1, d)), 0, top, .3, r * 2, .42, WH) }
      /* 屋頂下的斜撐 */
      for (let i = 0; i <= F.n; i++) { const t = .8 + (L - 1.6) * i / F.n; for (const s of [-1, 1]) tube(K, [W(t, s * F.hs, H - .1), W(t, s * r, top - .16)], .11, GY, 5) }
      /* 長椅 */
      for (let t = 4; t < L - 3; t += 5.4) F.bb(t, -F.hs + .5, .58, 2.6, .5, .45, WD)
    }
    for (const [x0, z0, x1, z1, H, up] of HIP) {
      const m = [(x0 + x1) / 2, H + up, (z0 + z1) / 2], c = [[x0, H, z0], [x1, H, z0], [x1, H, z1], [x0, H, z1]], w = x1 - x0; for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; yp.push(...a, ...m, ...b); yu.push(0, 0, w / 3.6, 1, w / 1.8, 0); tube(K, [a, b].map(p => [p[0], p[1] - .1, p[2]]), .25, WH); tube(K, [[a[0], a[1] + .1, a[2]], [m[0], m[1] + .1, m[2]]], .2, WH); horn([a[0], a[1] + .05, a[2]], i === 1 || i === 2 ? 1 : -1, i > 1 ? 1 : -1, .25) }
      BKPARK.frame(K, C, [x0, z0, x1, z1, H + .1], 'x', 1)
    }
    /* 靠馬路那側的矮牆與管理室 */
    for (const [x, z, w, d, h] of [[2312.4, -181, .3, 40, 1.1], [2390.6, -180, .3, 40, 1.1], [2376, -136.6, 14, .3, 3.4], [2376, -142.6, 9, 6, 3.4], [2388.6, -219, 4.6, 7, 3.4]]) bx(x, z, .5, w, d, h, WL);
    /* 冷卻機組 */
    bx(2330.6, -146.7, Y0, 13.4, 4, 1.8, WL); for (let i = 0; i < 6; i++) { bx(2325.2 + i * 2.16, -146.7, 2.27, 1.7, 3.2, .5, GY); bx(2325.2 + i * 2.16, -146.7, 2.77, 1.1, 1.1, .12, DG) }
    /* 水池北側的欄杆 */
    for (let i = 0; i <= 16; i++) bx(2334.4 + i * 1.75, -237.4, Y0, .07, .07, 1.05, GY); bx(2348.4, -237.4, Y0 + 1.02, 28, .07, .07, GY); bx(2348.4, -237.4, Y0 + .55, 28, .04, .04, GY);
    /* 水池四周高低不一的弧形矮牆 */
    { const R = RIM(1.03), n = R.length; for (const [a, b, h] of [[2, 9, 1.1], [10, 13, .55], [16, 25, .8], [30, 36, 1], [47, 54, .7]]) for (let i = a; i < b; i++) { const p = R[i % n], q = R[(i + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz); JNF.obox(K.o, (p[0] + q[0]) / 2, Y0 + h / 2, (p[1] + q[1]) / 2, dx / l, dz / l, l + .15, h, .55, WL) } }
    for (const [x, z] of [[2357, -236.4], [2350, -213.4]]) { const R = [Y0, Y0 + .35].map(y => Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.2832; return [-190 - z - Math.sin(a) * 2.3, y, x + Math.cos(a) * 2.3 - AX] })); K.loft(R, C('#a59a90'), true) }
    /* 草地邊的綠籬、花叢 */
    const HD = C('#4a6a30'), bed = (x, z, w, d, h = .75) => bx(x, z, Y0, w, d, h, HD); for (const s of [2341.1, 2350.5]) bed(s, -182, .7, 38); bed(2331.4, -202.4, 18, .7); bed(2365, -202.4, 28, .7); bed(2331, -162.2, 19, .7); bed(2365, -161.4, 27, .7); for (const [x, z, w, d] of [[2307, -146, 7, 3], [2315.6, -145.6, 6, 3], [2333.4, -139.4, 1.2, 5]]) bed(x, z, w, d, .9);
    { const rn = rnd(33), R = RIM(1.1), FL = ['#c23b1e', '#d8551f', '#b92a20'].map(C), LF = ['#5f8a35', '#4c7a2c', '#6f9a3f'].map(C); for (let i = 0; i < R.length; i++) { if ([2, 3, 4, 5, 6, 7, 8, 20, 21, 22, 23, 24, 33, 34, 35, 48, 49, 50, 51, 52].includes(i)) for (let k = 0; k < 5; k++) { const x = R[i][0] + (rn() - .5) * 1.3, z = R[i][1] + (rn() - .5) * 1.3, h = .8 + rn() * .7, a = rn() * 6.28; for (let j = 0; j < 3; j++) { const b = a + j * 2.1; tube(K, [[x, Y0, z], [x + Math.cos(b) * .18, Y0 + h * .6, z + Math.sin(b) * .18], [x + Math.cos(b) * .5, Y0 + h, z + Math.sin(b) * .5]], [.05, .16, .02], LF[(i + j) % 3], 4) } if (rn() < .5) { bx(x, z, Y0, .04, .04, h + .3, LF[0]); bx(x, z, Y0 + h + .15, .17, .17, .32, FL[k % 3]) } } } }
    /* 墨綠色的多球路燈 */
    const LG = C('#24382f'), LP = [], LB = C('#e9e6da'); for (const [x, z] of [[2331, -256.6], [2341, -258], [2361, -257.4], [2371, -256.6], [2331.6, -240], [2365.4, -240], [2343.6, -207], [2356, -207], [2340, -170], [2351.6, -186], [2362.4, -146], [2341, -146], [2341, -128], [2361.6, -128]]) {
      BKPARK.post(K, x, z, .22, Y0, .7, LG); BKPARK.post(K, x, z, .09, Y0 + .7, 3.1, LG); for (let j = 0; j < 5; j++) { const a = j * 1.571, q = j < 4 ? .42 : 0, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, y = j < 4 ? 3.95 : 4.4; if (q) bx((x + X) / 2, (z + Z) / 2, 3.85, Math.abs(X - x) + .07, Math.abs(Z - z) + .07, .07, LG); tube(K, [[X, y, Z], [X, y + .06, Z + .001], [X, y + .2, Z + .002], [X, y + .34, Z + .003], [X, y + .4, Z + .004]] , [.06, .16, .2, .16, .05], LB); LP.push(X, y + .2, Z) } }
    done();
    /* 黃色透光屋頂：四條長管、每 1.8 公尺一道接縫 */
    const t = BKPARK.tex(128, (g, w) => { g.fillStyle = '#c2b408'; g.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) { const y = i * w / 4, q = g.createLinearGradient(0, y, 0, y + w / 4); q.addColorStop(0, 'rgba(120,112,0,.42)'); q.addColorStop(.3, 'rgba(240,228,60,.3)'); q.addColorStop(.85, 'rgba(160,150,0,.12)'); q.addColorStop(1, 'rgba(90,84,0,.5)'); g.fillStyle = q; g.fillRect(0, y, w, w / 4) } g.fillStyle = 'rgba(80,76,10,.6)'; g.fillRect(0, 0, 3, w) });
    const Y = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .14, roughness: .5, side: T.DoubleSide }), y = new T.Mesh(geo(yp, yu), Y); y.castShadow = true; G.add(y);
    const gm = mt({ color: 0x86a6b4, roughness: .2, metalness: .1, transparent: true, opacity: .62, depthWrite: false, side: T.DoubleSide }, .3), go = new T.Mesh(geo(gp), gm); go.renderOrder = 2; G.add(go);
    const pm = new T.PointsMaterial({ color: 0xffe2ae, size: 3, sizeAttenuation: false, transparent: true, depthWrite: false }), po = new T.Points(geo(LP), pm); po.visible = false; G.add(po);
    let e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(v) { e = v; Y.emissiveIntensity = .14 + v * .32; po.visible = v > .03; pm.opacity = Math.min(1, v * 1.3) } })
  }

  /* ---- 鋪面、草地、兩個圓盤 ---- */
  function ground(G) {
    const rn = rnd(91), hole = POOL => { const s = new T.Shape(BKPARK.EDGE.map(([x, z]) => new T.Vector2(x, -z))); s.holes.push(new T.Path(POOL.map(([x, z]) => new T.Vector2(x, -z)))); const m = new T.Mesh(new T.ShapeGeometry(s), pm); m.rotation.x = -Math.PI / 2; m.position.y = Y0; m.receiveShadow = true; G.add(m) };
    const spk = (g, w, n, c, a) => { for (let i = 0; i < n; i++) { const v = rn() * a - a / 2 | 0; g.fillStyle = `rgba(${c[0] + v},${c[1] + v},${c[2] + v},.5)`; g.fillRect(rn() * w, rn() * w, 2, 2) } };
    const tile = BKPARK.tex(512, (g, w) => { g.fillStyle = '#a3978f'; g.fillRect(0, 0, w, w); const C = ['#a89a91', '#9d938d', '#a69c95', '#9f9087', '#95989b']; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.fillStyle = C[rn() * 5 | 0]; g.fillRect(i * 32, j * 32, 31, 31) } spk(g, w, 9000, [158, 148, 140], 50); g.strokeStyle = 'rgba(110,98,92,.85)'; g.lineWidth = 5; g.strokeRect(0, 0, w, w); g.strokeRect(0, w / 2, w, 1) }); tile.repeat.set(1 / 4.6, 1 / 4.6);
    const red = BKPARK.tex(256, (g, w) => { g.fillStyle = '#765247'; g.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) for (let j = 0; j < 16; j++) { const v = rn() * 22 - 11 | 0; g.fillStyle = `rgb(${128 + v},${88 + v},${76 + v})`; g.fillRect(i * 32 + (j & 1 ? 16 : 0), j * 16, 30, 14) } }); red.repeat.set(1 / 2, 1 / 2);
    const turf = BKPARK.tex(256, (g, w) => { g.fillStyle = '#4c652f'; g.fillRect(0, 0, w, w); for (let i = 0; i < 7000; i++) { const v = rn(); g.fillStyle = `rgb(${60 + v * 40 | 0},${84 + v * 36 | 0},${36 + v * 22 | 0})`; g.fillRect(rn() * w, rn() * w, 2, 3) } }); turf.repeat.set(1 / 4, 1 / 4);
    const pm = mt({ map: tile }, .46), rm = mt({ map: red }, .46), gm = mt({ map: turf }, .5); hole(RIM(1)); const poly = (P, m, y) => G.add(shapeMesh(P, m, y)); for (const p of LAWN) poly(p, gm, .6);
    poly([[2342, -203.4], [2349.6, -203.4], [2349.6, -159.6], [2342, -159.6]], rm, .57);
    /* 南側廣場：粉紅磚圈、深色浮雕圓盤 */
    { const m = new T.Mesh(new T.RingGeometry(4.3, 7.6, 48), rm); m.rotation.x = -Math.PI / 2; m.position.set(AX, .57, -137); m.receiveShadow = true; G.add(m); const p = m.geometry.attributes.position, u = m.geometry.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getY(i)) }
    const rel = cv(1024, 1024, (g, w) => {
      const c = w / 2; g.fillStyle = '#5b5a57'; g.fillRect(0, 0, w, w); spk(g, w, 22000, [92, 91, 88], 46); g.translate(c, c); const line = f => { g.lineWidth = 7; g.strokeStyle = 'rgba(28,28,27,.85)'; f(); g.save(); g.translate(-3, -3); g.lineWidth = 2.5; g.strokeStyle = 'rgba(150,148,142,.6)'; f(); g.restore() }, ring = r => line(() => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke() });
      for (const r of [500, 410, 392, 240, 224, 120]) ring(r); for (let i = 0; i < 72; i++) { const a = i / 72 * 6.283; line(() => { g.beginPath(); g.moveTo(Math.cos(a) * 392, Math.sin(a) * 392); g.lineTo(Math.cos(a) * 410, Math.sin(a) * 410); g.stroke() }) }
      for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * .7854); line(() => { g.beginPath(); g.moveTo(240, 0); g.lineTo(385, 0); g.stroke() }); g.rotate(.3927); i & 1 ? line(() => { g.strokeRect(262, -48, 104, 96); g.strokeRect(285, -26, 58, 52) }) : line(() => { for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(300 + (k & 1) * 36, -24 + (k >> 1) * 48, 24, k, k + 4.6); g.stroke() } }); g.restore() }
      for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283; g.save(); g.rotate(a); g.translate(455, 0); line(() => { g.beginPath(); for (let k = 0; k < 3; k++) { g.moveTo(-26 + rn() * 14, -18 + k * 16); g.lineTo(26 - rn() * 14, -18 + k * 16) } g.moveTo(0, -24); g.lineTo(0, 24); g.stroke() }); g.restore() }
      for (let i = 0; i < 5; i++) line(() => { const a = i * 1.257; g.beginPath(); g.arc(Math.cos(a) * 165, Math.sin(a) * 165, 40, a, a + 4.8); g.stroke(); g.beginPath(); g.arc(Math.cos(a) * 55, Math.sin(a) * 55, 34, a + 1, a + 5.4); g.stroke() })
    }); rel.anisotropy = 8; { const m = new T.Mesh(new T.CircleGeometry(4.35, 48), mt({ map: rel, roughness: .7 }, .5)); m.rotation.x = -Math.PI / 2; m.position.set(AX, .6, -137); m.receiveShadow = true; G.add(m) }
  }

  /* ---- 下凹的水池 ----
     頁面的地面是平的、沒有挖洞，所以池底和階梯用「從洞口看進去」的深度來畫：深度記成洞口那一層再往後一點點，前面的樹、欄杆照樣擋得住，也不必去改地面 */
  const PIT = `
#ifdef USE_LOGDEPTHBUF
 if(vPw.y<${Y0}&&cameraPosition.y>${(Y0 + .05).toFixed(2)}){float pk=(cameraPosition.y-${Y0})/(cameraPosition.y-vPw.y),pw=vFragDepth-1.;gl_FragDepthEXT=log2(1.+pw*pk+pw*(1.-pk)*.02+.004)*logDepthBufFC*.5;}
#endif
`;
  function basin(G) {
    const LV = [[1, Y0], [1, .02], [.93, .02], [.93, -.4], [.86, -.4], [.86, -.82], [.79, -.82], [.79, -1.2]], R = LV.map(([k, y]) => RIM(k).map(([x, z]) => [x, y, z])), n = R[0].length, P = [], uv = [];
    for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < n; i++) { const a = R[j][i], b = R[j][(i + 1) % n], c = R[j + 1][(i + 1) % n], d = R[j + 1][i]; quad(P, a, b, c, d); const u = i * .9, v = j & 1 ? 0 : .55; uv.push(u, v, u + .9, v, u + .9, v + .4, u, v, u + .9, v + .4, u, v + .4) }
    const rn = rnd(17), pit = m => { m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vPw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPw=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = 'varying vec3 vPw;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + PIT) }; m.customProgramCacheKey = () => 'bkpit'; return m };
    const st = BKPARK.tex(256, (g, w) => { g.fillStyle = '#8f8579'; g.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { const v = rn() * 60 - 30 | 0; g.fillStyle = `rgba(${146 + v},${134 + v},${121 + v},.6)`; g.fillRect(rn() * w, rn() * w, 2, 2) } }), sl = BKPARK.tex(512, (g, w) => { const C = ['#4b4d42', '#554d41', '#474b46', '#5a4e40', '#4f5247', '#5e4a3c']; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { g.fillStyle = C[rn() * 6 | 0]; g.fillRect(i * 64, j * 128 + (i & 1 ? 64 : 0) - 64, 62, 126); if (j === 3) g.fillRect(i * 64, j * 128 + 64 + (i & 1 ? 64 : 0), 62, 126) } for (let i = 0; i < 12000; i++) { g.fillStyle = rn() < .5 ? 'rgba(40,44,38,.25)' : 'rgba(150,140,120,.2)'; g.fillRect(rn() * w, rn() * w, 3, 2) } }); sl.repeat.set(1 / 6, 1 / 6);
    const w = new T.Mesh(geo(P, uv), pit(mt({ map: st, side: T.DoubleSide }, .46))); w.receiveShadow = true; G.add(w);
    const f = shapeMesh(RIM(.79), pit(mt({ map: sl, roughness: .45 }, .46)), -1.2); G.add(f);
    /* 噴泉：一排排白色水柱，加中央一道高的；水柱下半截在洞裡，也用同一套深度 */
    const J = []; for (const [z, h] of [[-229.8, 3.3], [-225.6, 2.4], [-221.4, 3.3]]) for (let i = 0; i < 25; i++) J.push([2338.8 + i * .8, -1.15, z, h + .5 * Math.sin(i * 1.7)]); J.push([PC[0], -1.15, PC[1], 7.2], [PC[0] + .25, -1.15, PC[1] + .2, 6.4], [PC[0] - .3, -1.15, PC[1] + .1, 5.8]); return BKPARK.spouts(G, J, PIT)
  }

  /* 捷運龍山寺站 1 號出口：改造前後共用。東面進出，花崗岩階梯、紫褐色厚簷、白色牛腿 */
  function exit(G) {
    const { C, K, done } = ZHONGHE.group(AX, -190, G), GR = C('#a58e80'), G2 = C('#8f7a6e'), MV = C('#8b6c69'), WH = C('#e4e2dc'), DK = C('#2f3234'), BR = C('#7a5648'), RF = C('#bdb6ac'), RL = C('#b9bdc0'), HD = C('#5b8238'), [x0, z0, x1, z1] = [2310.4, -139.4, 2329.4, -127.6], xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, bx = (x, z, y, w, d, h, k) => JNF.obox(K.o, x, y + h / 2, z, 1, 0, w, h, d, k);
    bx(xm, zm, .35, x1 - x0, z1 - z0, .95, GR); bx(xm - 1, zm, 1.3, x1 - x0 - 6, z1 - z0 - 2.4, 2.9, DK); for (const z of [z0 + .5, z1 - .5]) { bx(xm, z, 1.3, x1 - x0 - 1, .25, .8, GR); for (let i = 0; i < 24; i++) bx(x0 + .8 + i * .76, z, 2.1, .1, .1, 2, DK); for (let k = 0; k < 4; k++) bx(xm, z, 2.3 + k * .5, x1 - x0 - 1, .08, .08, DK); for (let i = 0; i < 5; i++) bx(x0 + .7 + i * 4.4, z, 1.3, .75, .75, 2.9, BR) }
    for (const z of [zm - 2.7, zm + 2.7]) bx(x1 - .8, z, 1.3, .75, .75, 2.9, BR); bx(x0 + .3, zm, 1.3, .3, z1 - z0 - 1, 2.9, GR);
    /* 厚簷：下緣內縮、上緣外挑 */
    const ring = (m, y) => [[x0 - m, z0 - m], [x1 + m, z0 - m], [x1 + m, z1 + m], [x0 - m, z1 + m]].map(([x, z]) => [-190 - z, y, x - AX]); K.loft([ring(-.2, 4.1), ring(-.1, 4.55)], WH, true); K.loft([ring(.5, 4.5), ring(1.3, 5.25), ring(1.3, 5.45)], MV, true); K.loft([ring(1.1, 5.4), ring(1.1, 5.52)], RF, true); bx(2323.8, -140.6, 5.4, 2.4, 2.2, 1, RF);
    for (const z of [zm - 4.6, zm - 1.6, zm + 1.6, zm + 4.6]) K.loft([[x1 - .4, 4.05], [x1 + 1, 4.45]].map(([x, y]) => [[z - .3, y], [z + .3, y], [z + .3, 4.6], [z - .3, 4.6]].map(([q, h]) => [-190 - q, h, x - AX])), WH, true);
    /* 階梯、扶手、兩側花台 */
    for (let i = 0; i < 5; i++) bx(x1 + (5 - i) * .19, zm, Y0, (5 - i) * .38, 8, .154 * (i + 1), i & 1 ? GR : G2); for (const z of [-4, -2, 0, 2, 4]) for (const d of [0, 1.7]) { bx(x1 + .15 + d, zm + z, d ? Y0 : 1.3, .06, .06, .9, RL); if (!d) JNF.obox(K.o, x1 + 1, 1.8, zm + z, 1, 0, .06, .9, .06, RL) }
    for (const s of [-1, 1]) { bx(x1 + 1, zm + s * 5, Y0, 2, 1.8, .95, GR); bx(x1 + 1, zm + s * 5, Y0 + .95, 1.7, 1.4, .4, HD) }
    done(); const m = mt({ map: cv(1024, 128, (g, w, h) => { g.fillStyle = '#1d3f86'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.font = '700 84px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; g.fillText('龍山寺站', 30, 68); g.font = '600 44px Arial,sans-serif'; g.fillText('LONGSHAN TEMPLE STATION', 390, 70, 610) }) }, .8), o = new T.Mesh(new T.PlaneGeometry(5.6, .7), m); o.rotation.y = Math.PI / 2; o.position.set(x1 + .62, 4.14, zm); G.add(o)
  }

  /* 施工中：圍籬與整地（示意） */
  function site(G) {
    const { C, K, done } = ZHONGHE.group(AX, -190, G), A = C('#dfe3e1'), B = C('#3f7f5c'), Q = C('#9a9ea0'), E = BKPARK.EDGE; for (let i = 0; i < E.length; i++) { const a = E[i], b = E[(i + 1) % E.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 2) continue; const n = Math.max(1, Math.round(L / 3)); for (let k = 0; k < n; k++) { const t = (k + .5) / n, x = a[0] + dx * t, z = a[1] + dz * t; if (inR(x, z, EXIT, 4)) continue; JNF.obox(K.o, x, 1.6, z, dx / L, dz / L, L / n - .06, 2.3, .08, k % 4 ? A : B); JNF.obox(K.o, x, .55, z, dx / L, dz / L, L / n, .4, .4, Q) } }
    done(); const rn = rnd(5), t = BKPARK.tex(256, (g, w) => { g.fillStyle = '#8b7f70'; g.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { const v = rn() * 56 - 28 | 0; g.fillStyle = `rgba(${140 + v},${127 + v},${111 + v},.7)`; g.fillRect(rn() * w, rn() * w, 3, 3) } }); t.repeat.set(1 / 9, 1 / 9); G.add(shapeMesh(E, mt({ map: t }, .46), Y0))
  }
  const build = G => { ground(G); halls(G); return basin(G) };
  return { build, exit, site, free, ROOF }
})();
