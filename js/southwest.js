/* ---------- 中和、萬華地標（Sean 2026/12/23：「畫一下圓通寺和大土地公、飛龍，還有萬華區的新碩鼎和、興富發台北晶麒」） ----------
   位置、輪廓：Overture 2026-12-16（OSM）。大土地公 109 台尺＝33 m、座標：現場立牌。山坡地形 data/peaks.js（zh）。
   外觀照實景照（udn、vocus 遊記）與建商示意圖（樂居、pixnet）目測；朝向由輪廓與階梯方向推估；飛龍長度、兩棟大樓的高度為推估 */
const SWB = [
  { n: '新碩鼎和', a: '新碩建設', h: 64, fl: 18, f: [], va: .85 }, { n: '台北晶麒', a: '興富發', h: 88, fl: 26, f: [], va: 4.35 }
];
{
  const HS = [[1621, 5595, 14, 25, -23], [1641, 5627, 11, 13, -18], [1609, 5637, 17, 10, -20], [1674, 5646, 9, 14, -33], [1649, 5658, 18, 13, -21], [1627, 5665, 17, 10, -20], [1604, 5668, 17, 10, -10], [1600, 5699, 9, 10, -14], [1618, 5695, 15, 10, -14], [1644, 5686, 12, 6, -20], [1598, 5682, 12, 10, -12], [1557, 5769, 27, 17, 14]];
  const C = TPELM.C, ll = (x, z) => [25.0342874 - z / 111320, 121.4766518 + x / 100890], TK2 = (x, z, az) => TPELM.kit(...ll(x, z), az);
  const mat = o => { const m = new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .75 }, o)); dimN(m, .5); return m };
  /* 任意幾何併進 kit：m＝區域座標矩陣（x＝正面 u、y＝高、z＝右手 v） */
  const put = (K, g, c, p, r, s) => { const m = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...(r || [0, 0, 0]))), new T.Vector3(...(s || [1, 1, 1]))); g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(m); const P = g.attributes.position; for (let i = 0; i < P.count; i += 3) { const q = [0, 1, 2].map(k => K.W(P.getX(i + k), P.getY(i + k), P.getZ(i + k))), e = q[1].map((v, k) => v - q[0][k]), f = q[2].map((v, k) => v - q[0][k]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], L = Math.hypot(...n) || 1; for (let k = 0; k < 3; k++) { K.o.pos.push(...q[k]); K.o.nor.push(n[0] / L, n[1] / L, n[2] / L); K.o.col.push(c.r, c.g, c.b) } } };
  const cyl = (r0, r1, h, n = 14) => new T.CylinderGeometry(r1, r0, h, n), sph = (r, a = 16, b = 12) => new T.SphereGeometry(r, a, b);
  /* 兩點之間的圓柱 */
  const rod = (K, a, b, r0, r1, c, n) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), g = cyl(r0, r1, d.length(), n); g.applyMatrix4(new T.Matrix4().compose(A.add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1))); put(K, g, c, [0, 0, 0]) };

  /* ---- 烘爐地 南山福德宮：財神殿、大土地公、階梯旁的飛龍 ---- */
  {
    const X = 2146, Z = 6858, az = 32, K = TK2(X, Z, az), y0 = Math.round(TER.at(X, Z)) - 2, red = C('#b3201f'), gold = C('#d2a53c'), gd2 = C('#e6c057'), st = C('#8f948f'), skin = C('#e8b48c'), robe = C('#f0b06a'), grn = C('#2f8a4c'), wht = C('#eef0ee'), drk = C('#57585a');
    const gnd = (u, v) => { const p = K.W(u, 0, v); return TER.at(p[0], p[2]) };
    K.box(9, 0, y0 - 26, 34, 50, 26, st);   /* 平台擋土牆 */
    K.box(15, 0, y0, 18, 44, 7.5, red); for (let k = -7; k <= 7; k++) K.box(24.6, k * 3, y0, .8, .8, 7.5, C('#8c1616')); for (let k = -3; k <= 3; k++) K.box(24.2, k * 6, y0, .3, 4.4, 5, C(k % 2 ? '#e0a94a' : '#3d1512'));
    K.box(15, 0, y0 + 7.5, 20, 46, .8, gold); K.roof(15, 0, y0 + 8.3, 12, 25, 1.6, 17, 5, 1.6, gold, gd2); K.box(15, 0, y0 + 13.2, 1.2, 35, 1, red);
    /* 大土地公（面向 +u）。底部在財神殿屋頂後方；33 m 從座台量到帽頂 */
    const S0 = y0 + 2, u0 = -4, P = (u, y, v) => [u0 + u, S0 + y, v]; K.box(u0, 0, y0, 17, 19, 2, st);
    put(K, new T.LatheGeometry([[7.4, 0], [7.5, 1], [6.9, 6], [6.3, 12], [5.9, 17], [5.6, 20.5], [4.4, 23], [2.4, 24.4], [0, 24.6]].map(q => new T.Vector2(...q)), 28), robe, P(0, 0, 0), null, [.86, 1, 1]);
    K.box(u0 + 6.1, 0, S0 + 1, .5, 2, 17, grn); for (const s of [-1, 1]) K.box(u0 + 6, s * 1.15, S0 + 1, .5, .35, 17, gd2); for (const s of [-1, 1]) { const g = new T.TorusGeometry(1.9, .28, 6, 22); put(K, g, C('#a8791c'), P(5.2, 6.5, s * 4.1), [0, Math.PI / 2 - s * .62, 0]); const d = cyl(1.75, 1.75, .3, 20); put(K, d, gd2, P(5, 6.5, s * 4), [0, -s * .62, Math.PI / 2]) }
    /* 頭、耳、鬚、帽 */
    put(K, sph(3.1, 20, 14), skin, P(.6, 26.2, 0), null, [.95, 1.08, .92]); for (const s of [-1, 1]) { put(K, sph(.8, 8, 6), skin, P(.2, 26, s * 2.9), null, [.6, 1.4, .5]); put(K, sph(.55, 8, 6), wht, P(3.2, 27.4, s * 1.15), null, [.5, .35, 1.6]); put(K, sph(.32, 8, 6), drk, P(3.45, 26.8, s * 1.1), null, [.4, .5, 1.3]) } put(K, sph(.7, 8, 6), skin, P(3.6, 26.1, 0)); put(K, sph(.6, 8, 6), C('#c23a30'), P(3.3, 24.9, 0), null, [.5, .4, 1.3]);
    put(K, new T.ConeGeometry(2.9, 11, 14), wht, P(4.9, 20.2, 0), [Math.PI, 0, -.1], [.8, 1, .95]); put(K, sph(2.6, 14, 8), wht, P(2.7, 24.6, 0), null, [.9, .55, 1.05]); for (const s of [-1, 1]) put(K, new T.ConeGeometry(1, 5, 8), wht, P(2, 24, s * 2.2), [Math.PI, 0, 0]);
    put(K, cyl(3.15, 3.5, 2.6, 22), red, P(.1, 30.2, 0)); put(K, cyl(3.3, 3.35, .9, 22), gd2, P(.1, 29, 0)); put(K, cyl(3.6, 3.4, .7, 22), gd2, P(.1, 31.7, 0)); put(K, sph(3.3, 18, 8), red, P(.1, 31.9, 0), null, [1, .34, 1]); put(K, sph(.75, 10, 8), C('#d4483c'), P(3.4, 30.3, 0));
    /* 手臂、大袖、元寶、拐杖（右手拄杖、左手捧元寶） */
    for (const s of [-1, 1]) { rod(K, P(.2, 21, s * 4.6), P(1.6, 15.6, s * 7), 2.4, 3, robe, 12); rod(K, P(1.6, 15.6, s * 7), P(6.8, 17.2, s * (s > 0 ? 6 : 3.6)), 3, 2.6, robe, 12); rod(K, P(6.6, 17.1, s * (s > 0 ? 6 : 3.7)), P(7.3, 17.3, s * (s > 0 ? 6 : 3.4)), 2.75, 2.75, grn, 12); put(K, sph(1.35, 10, 8), skin, P(8.3, 17.8, s * (s > 0 ? 6 : 2.6))); put(K, new T.TorusGeometry(1.5, .25, 6, 18), C('#a8791c'), P(1.7, 16, s * 9.9), [.1, 0, 0]) }
    put(K, sph(2, 14, 8), gd2, P(8.6, 19.2, -1.6), null, [.8, .5, 1.25]); put(K, sph(1.1, 10, 8), gd2, P(8.6, 19.9, -1.6)); rod(K, P(9.2, 0, 6.3), P(8.6, 20, 6.2), .55, .6, drk, 8); rod(K, P(8.6, 20, 6.2), P(9.3, 35, 6.6), .6, .95, drk, 8);
    /* 階梯（往上到正殿）與石欄杆 */
    const N = 34; for (let i = 0; i < N; i++) { const u = 18 - i * 3, y = Math.max(y0 - 1, gnd(u, -31) + .6); K.box(u, -31, y - 6, 3.1, 7, 6, C('#a5a39d')); for (const s of [-1, 1]) { K.box(u, -31 + s * 4, y - 6, 3.1, .5, 7.2, st); K.box(u, -31 + s * 4, y + 1, .6, .8, 1.1, C('#767b78')) } }
    /* 飛龍：沿階梯往上，頭在下、朝大土地公這一側 */
    const pts = [], L = 60; for (let i = 0; i <= 9; i++) { const t = i / 9, u = -12 - t * L, v = -19 + Math.sin(t * 9) * 2.4; pts.push(new T.Vector3(u, gnd(u, v) + 3.6 + 2.6 * Math.sin(t * 12 + 1.2) + (i ? 0 : 6), v)) } const cv = new T.CatmullRomCurve3(pts), M = 90, R = 12, rg = [];
    for (let i = 0; i <= M; i++) { const t = i / M, p = cv.getPoint(t), d = cv.getTangent(t), sd = new T.Vector3(0, 1, 0).cross(d).normalize(), up = d.clone().cross(sd).normalize(), r = 2.9 * Math.min(1, .72 + t * 3) * (t > .72 ? 1 - (t - .72) / .28 * .86 : 1); rg.push([...Array(R)].map((_, k) => { const a = k / R * Math.PI * 2; return p.clone().addScaledVector(sd, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r) })); if (i % 4 === 2 && t < .95) { const q = p.clone().addScaledVector(up, r + .8 + (t < .7 ? .3 : 0)); put(K, new T.ConeGeometry(.75, 2.9, 5), C(i % 8 === 2 ? '#d9372c' : '#e8bd4a'), [q.x, q.y, q.z], [0, 0, -.55], [1.5, 1, .45]) } }
    const g1 = C('#2f8f3f'), g2 = C('#57a845'), g3 = C('#3b9a45'), b1 = C('#b5322b'), b2 = C('#efe2cf'); for (let i = 0; i < M; i++) for (let k = 0; k < R; k++) { const j = (k + 1) % R, a = rg[i][k], b = rg[i][j], c = rg[i + 1][k], d = rg[i + 1][j], low = k >= 7 && k <= 10, m = a.clone().add(d).multiplyScalar(.5), o = rg[i].reduce((s, q) => s.add(q), new T.Vector3()).multiplyScalar(1 / R), up = m.sub(o).toArray(), col = low ? (i >> 1) % 2 ? b1 : b2 : k > 1 && k < 5 ? (i % 2 ? g1 : g3) : (i % 2 ? g3 : g2); K.tri(a.toArray(), b.toArray(), c.toArray(), col, up); K.tri(b.toArray(), d.toArray(), c.toArray(), col, up) }
    { const h = pts[0], H = (u, y, v) => [h.x + u, h.y + y, h.z + v]; put(K, sph(2.7), g1, H(1.5, .6, 0), null, [1.25, 1, 1]); put(K, new T.BoxGeometry(6, 1.7, 3.2), gd2, H(5.4, 1, 0), [0, 0, -.12]); put(K, sph(1.5, 10, 8), gd2, H(8.4, 1.2, 0), null, [.8, .8, 1.15]); put(K, new T.BoxGeometry(5.6, .9, 2.7), g2, H(4.8, -2.2, 0), [0, 0, -.42]); put(K, new T.BoxGeometry(5, .5, 2.2), b1, H(4.9, -1.5, 0), [0, 0, -.36]);
      for (const s of [-1, 1]) { put(K, sph(.75, 10, 8), wht, H(3.6, 2.5, s * 1.35)); put(K, sph(.4, 8, 6), drk, H(4.2, 2.6, s * 1.5)); rod(K, H(.6, 2.6, s * 1.2), H(-2.6, 5.4, s * 2.2), .62, .4, gd2, 7); rod(K, H(-2.6, 5.4, s * 2.2), H(-2, 8.6, s * 2.6), .4, .08, gd2, 7); rod(K, H(8.2, .8, s * 1.4), H(7, -3.4, s * 3.2), .2, .05, b1, 5); for (let k = 0; k < 5; k++) rod(K, H(-.2, 1.6 - k * .9, s * 2), H(-4.6, 3 - k * 1.3, s * (3.6 + (k % 2) * .8)), .7, .06, k % 2 ? g1 : g2, 6); for (const u of [6.6, 7.8]) put(K, new T.ConeGeometry(.24, 1.1, 5), wht, H(u, -.2, s * 1.2), [Math.PI, 0, 0]); for (const t of [.3, .62]) { const p = cv.getPoint(t); rod(K, [p.x, p.y - .6, p.z + s * 1.8], [p.x + 3, p.y - 3.2, p.z + s * 3.6], 1.05, .7, g1, 8); put(K, sph(.95, 8, 6), gd2, [p.x + 3.5, p.y - 3.4, p.z + s * 3.7], null, [1.4, .6, 1.1]) } }
      /* 腳下的藍色雲彩 */ for (let i = 0; i < 16; i++) { const p = cv.getPoint(.04 + i * .055); put(K, sph(1.9, 9, 7), C(i % 3 ? '#8fbbe0' : '#e4eef6'), [p.x, p.y - 3.2, p.z + (i % 2 ? 1.9 : -1.9)], null, [1.4, .8, 1]) } }
    K.mesh(mat({ side: T.DoubleSide, roughness: .6 }));
    /* 山上正殿（五層，簡化） */
    const [mx, mz] = [2109, 6955], Q = TK2(mx, mz, 22), my = Math.round(TER.at(mx, mz)); Q.box(0, 0, my - 14, 40, 58, 14, st); for (let i = 0; i < 3; i++) { Q.box(-3 * i, 0, my + i * 5.5, 32 - i * 5, 50 - i * 9, 5.5, i ? C('#d8c9a8') : red); Q.box(-3 * i, 0, my + i * 5.5 + 5, 33 - i * 5, 51 - i * 9, .5, gold) } Q.roof(-6, 0, my + 16.5, 13, 19, 1.4, 12, 6, 1.8, C('#d08a2c'), gold); Q.mesh(mat());
    const tp = K.W(u0, 0, 0); LMK.push({ name: '烘爐地大土地公（33 m・飛龍）', x: tp[0], z: tp[2], top: S0 + 33, y0: S0, r: 20, a: '南山福德宮 飛龍 財神殿 烘爐地', va: 5.35, vd: 125 });
  }

  /* ---- 中和 圓通禪寺：灰瓦重簷大殿、後方回字形寮房 ---- */
  {
    const X = 1624, Z = 5755, K = TK2(X, Z, 350), y0 = Math.round(TER.at(X, Z)) + 1, tile = C('#5b5e60'), tl2 = C('#74777a'), beige = C('#cbb48c'), stn = C('#8d8f8c'), wal = C('#a7a9a6'), bas = C('#7c766a'), dk = C('#3a3833');
    K.box(1, 0, y0 - 16, 21, 27, 16, bas); K.box(12.5, 0, y0 - 16, 15, 34, 13.6, C('#9a978f')); for (let k = 0; k < 6; k++) K.box(12.6 + k * .7, 0, y0 - 2.4, .8, 6, 2.2 - k * .38, stn);   /* 石砌台基、前埕、台階 */
    for (const s of [-1, 1]) { K.box(11.2, s * 8.2, y0, .3, 10.2, 1.1, stn); for (let k = 0; k < 5; k++) K.box(11.2, s * (3.4 + k * 2.4), y0, .5, .5, 1.5, stn); K.box(1, s * 13.2, y0, 20, .3, 1.1, stn); K.box(14.6, s * 5.2, y0 - 2.4, 1.6, 1.6, 1.4, stn); K.box(14.6, s * 5.2, y0 - 1, .8, .8, 2.2, wal); K.fr(14.6, s * 5.2, y0 + 1.2, 1, 1, .2, .2, .9, wal) }
    K.box(-.5, 0, y0, 12, 17, 5.4, wal); for (const v of [-6.4, -3.2, 0, 3.2, 6.4]) K.box(5.6, v, y0 + (v ? 1.2 : 0), .3, v ? 1.5 : 2.6, v ? 2.2 : 3.8, v ? C('#d8c58a') : dk);
    for (const s of [-1, 1]) for (let k = -3; k <= 3; k++) K.box(s * 8, k * 3.15, y0, .75, .75, 5.2, stn); for (const s of [-1, 1]) for (const u of [-4, 0, 4]) K.box(u, s * 9.45, y0, .75, .75, 5.2, stn);
    K.box(0, 0, y0 + 5.2, 17, 20, .9, beige); K.roof(0, 0, y0 + 6, 10.6, 12.6, 6.4, 8.4, 2.4, 1.1, tile, tl2); K.box(0, 0, y0 + 8.2, 12.6, 16.4, 2, beige); for (let k = -3; k <= 3; k++) K.box(6.4, k * 2.2, y0 + 8.5, .15, 1.8, 1.2, C('#b08f4e')); K.roof(0, 0, y0 + 10.1, 8.2, 10.4, .8, 6.6, 3.9, 1.2, tile, tl2); K.box(0, 0, y0 + 13.8, .8, 13.8, .8, dk); for (const s of [-1, 1]) K.box(0, s * 6.8, y0 + 14.2, .7, .9, 1.3, dk);
    /* 後方寮房（輪廓照 OSM：左右兩翼＋後棟） */
    const y1 = y0 + 9, wing = (u, v, lu, lv) => { K.box(u, v, y1 - 14, lu, lv, 14, bas); K.box(u, v, y1, lu, lv, 6.4, wal); const n = Math.floor(lv / 3); for (let k = 0; k < n; k++) for (const y of [1, 4]) K.box(u + lu / 2 + .05, v + (k - (n - 1) / 2) * 3, y1 + y, .2, 1.5, 1.5, C('#4d5658')); K.roof(u, v, y1 + 6.4, lu / 2 + 1.2, lv / 2 + 1.2, lu > lv ? lu / 2 - 4 : .4, lu > lv ? .4 : lv / 2 - 4, 3.2, .5, tile, tl2) };
    wing(-38, 0, 13, 60); wing(-20, -24.5, 25, 9); wing(-20, 25.5, 25, 9);
    /* 附近的房舍 */
    for (const [x, z, w, d, a] of HS) { const q = TK2(x, z, 0), h = Math.round(TER.at(x, z)), o = K.o, c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); JNF.obox(o, x, h + 1, z, c, s, w, 12, d, C('#bdb7ab')); JNF.obox(o, x, h + 7.4, z, c, s, w + 1, .8, d + 1, C('#8a5a49')) }
    K.mesh(mat()); LMK.push({ name: '圓通禪寺', x: X, z: Z, top: y0 + 15, y0, r: 26, a: '圓通寺 中和', va: -.45, vd: 78 });
  }

  /* 山坡樹林（示意）：避開建物與階梯 */
  { const g = crownGeo('far'), P = []; let sd = 91; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647, D8 = (x, z) => { const a = 32 * Math.PI / 180, dx = x - 2146, dz = z - 6858; return [dx * Math.sin(a) - dz * Math.cos(a), dx * Math.cos(a) + dz * Math.sin(a)] };
    for (const [X, Z, R, n] of [[2130, 6890, 230, 1500], [1620, 5750, 190, 1200]]) for (let i = 0; i < n; i++) { const r = R * Math.sqrt(rn()), t = rn() * 6.283, x = X + Math.cos(t) * r, z = Z + Math.sin(t) * r, h = TER.at(x, z); if (h < 30) continue; const [u, v] = D8(x, z); if (X > 2000 ? u > -82 && u < 60 && v > -40 && v < 30 || Math.hypot(x - 2109, z - 6955) < 42 : x > 1578 && x < 1678 && z > 5700 && z < 5812 || HS.some(q => Math.hypot(x - q[0], z - q[1]) < 15)) continue; P.push([x, h, z]) }
    const I = new T.InstancedMesh(g, LEAFV, P.length), o = new T.Object3D(), c = new T.Color(); P.forEach(([x, y, z], i) => { const s = 2.8 + rn() * 2.3; o.position.set(x, y + s * .7, z); o.scale.set(s, s * 1.15, s); o.rotation.y = rn() * 6; o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setHSL(.29 + rn() * .04, .36, .22 + rn() * .09).convertSRGBToLinear()) }); I.frustumCulled = false; S.add(I) }
  /* ---- 萬華 ---- */
  const pts = [], pc = [], lamp = (K, u, y, v, r) => { const h = Math.abs(Math.sin(u * 12.9 + y * 78.2 + v * 37.7) * 43758.5) % 1; if (h > r) return; pts.push(...K.W(u, y, v)); const b = .5 + h, k = h * 50 % 1 < .7; pc.push(b, b * (k ? .84 : .92), b * (k ? .58 : .95)) };
  const foot = (K, r) => r.flatMap(([u, v]) => { const p = K.W(u, 0, v); return [p[0], p[2]] });
  /* 新碩鼎和：18F，兩側白色立牆往上收成尖角，中間內凹弧形陽台 */
  {
    const K = TK2(2506, -684, 26), H = 60, fh = 3.2, w = 11, d = 13, wh = C('#dcdcd9'), gl = C('#2b3a4c'), bn = C('#7f7d79'), bal = C('#a9b0b6'); SWB[0].f = foot(K, [[-d, -w], [-d, w], [d + 1, w], [d + 1, -w]]);
    K.box(0, 0, 0, 34, 32, 5.4, C('#a59c90')); K.box(0, 0, 5.4, 34.6, 32.6, .5, bn); for (let k = -4; k <= 4; k++) K.box(17.1, k * 3.4, .4, .2, 2.4, 4, gl); K.box(17.2, 0, 5.9, .15, 32, 1, bal);
    K.box(-1, 0, 5.4, 2 * d - 4, 2 * w - 2, H - 5.4, gl); K.box(-1, 0, H, 2 * d - 6, 2 * w - 4, 3, bn);
    const arc = v => 2.6 * (1 - Math.cos(v / w * 1.35)) / (1 - Math.cos(1.35));   /* 正面往內凹：中間退、兩側凸 */
    for (let f = 0; f < 17; f++) { const y = 6.6 + f * fh; for (let k = 0; k < 9; k++) { const v = (k - 4) * 2.3, u = d - 2.2 + arc(v); K.box(u - 1, v, y - .35, 3.2, 2.36, .55, C('#c7c5c0')); if (k > 0 && k < 8) K.box(u + .5, v, y + .2, .1, 2.3, .95, C(k % 3 ? '#6b87a0' : '#8fa9bd')); lamp(K, u - 1.2, y + 1.6, v, .2) } for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { K.box(-8.5 + k * 7.2, s * (w - .7), y - .35, 6.2, 1.5, .5, bn); lamp(K, -8.5 + k * 7.2, y + 1.4, s * (w + .15), .2) } K.box(-d + .7, 0, y - .35, 1.2, 2 * w - 2, .5, bn) }
    for (const s of [-1, 1]) K.box(-d + .3, s * (w - 2), 5.4, .7, 4.2, H - 3, wh);
    for (const s of [-1, 1]) { K.fr(d - 2.6, s * (w + .1), 5.4, 3.6, .45, 3.6, .45, H - 5.4, wh); K.loft([[[d + 1, H, s * w - .35], [d + 1, H, s * w + .55], [d - 6.2, H, s * w + .55], [d - 6.2, H, s * w - .35]], [[d + 1.2, H + (s > 0 ? 9 : 5.5), s * w - .35], [d + 1.2, H + (s > 0 ? 9 : 5.5), s * w + .55], [d - 6.2, H + 1.4, s * w + .55], [d - 6.2, H + 1.4, s * w - .35]]], wh, true); for (const u of [-3.4, -d + 1.4]) { K.box(u, s * (w + .1), 5.4, 1.2, .9, H - 3, wh); K.loft([[[u + .6, H + 2.4, s * w - .3], [u + .6, H + 2.4, s * w + .5], [u - 2.4, H + 2.4, s * w + .5], [u - 2.4, H + 2.4, s * w - .3]], [[u + .6, H + 5, s * w - .3], [u + .6, H + 5, s * w + .5], [u - 2.4, H + 3, s * w + .5], [u - 2.4, H + 3, s * w - .3]]], wh, true) } }
    K.mesh(mat({ roughness: .55 }));
  }
  /* 台北晶麒：26F，U 形平面照標準層平面圖，米白直向框架、街角圓弧陽台、頂部格柵框 */
  {
    const K = TK2(2582, -551, 278), cr = C('#d9cfb8'), dkg = C('#3a434b'), bn = C('#8b7f6c'), gr = C('#6f6a62'), y2 = 14, H = 84, fh = 3.2, B = [[-27.8, 9.6, -25, -4.9, 78], [9.6, 23.2, -22.6, 14, H], [-.2, 10, -6.5, 5.4, H], [-27.8, 19.3, 3.4, 15.4, H], [-10.7, 27.9, 15.4, 25.2, 78]];
    SWB[1].f = foot(K, [[27.8, 25], [27.8, -15.4], [10.7, -15.4], [10.7, -25.2], [-27.9, -25.2], [-27.9, -15.4], [-23.2, -14], [-23.2, 25]]);
    for (const [e0, e1, s0, s1, h] of B) {
      const u = -(e0 + e1) / 2, v = -(s0 + s1) / 2, lu = e1 - e0, lv = s1 - s0; K.box(u, v, 0, lu + .6, lv + .6, y2 - 1, gr); K.box(u, v, y2 - 1, lu + 1.4, lv + 1.4, 1, cr); K.box(u, v, y2, lu - 1.2, lv - 1.2, h - y2, dkg); K.box(u, v, h, lu - 5, lv - 5, 2.6, gr);
      const nu = Math.max(2, Math.round(lu / 4.1)), nv = Math.max(2, Math.round(lv / 4.1)); for (const s of [-1, 1]) { for (let k = 0; k <= nu; k++) { const p = u - lu / 2 + lu * k / nu; K.box(p, v + s * lv / 2, 0, k % nu ? .8 : 1.5, 1.1, h + (k % 3 ? 0 : 1.6), cr) } for (let k = 0; k <= nv; k++) { const p = v - lv / 2 + lv * k / nv; K.box(u + s * lu / 2, p, 0, 1.1, k % nv ? .8 : 1.5, h + (k % 3 ? 0 : 1.6), cr) } }
      for (let y = y2; y < h - 1; y += fh) { K.box(u, v, y, lu - .1, lv - .1, .5, bn); for (const s of [-1, 1]) { for (let k = 0; k < nu; k++) lamp(K, u - lu / 2 + lu * (k + .5) / nu, y + 1.8, v + s * (lv / 2 + .1), .16); for (let k = 0; k < nv; k++) lamp(K, u + s * (lu / 2 + .1), y + 1.8, v - lv / 2 + lv * (k + .5) / nv, .16) } }
      K.box(u, v, h, lu, lv, .7, cr)
    }
    /* 西南街角的圓弧陽台 */
    for (let y = y2; y < H - 1; y += fh) { put(K, cyl(3.6, 3.6, .5, 20), cr, [27.6, y + .25, -13.6]); put(K, cyl(3.4, 3.4, 1, 20), C('#8fa3ad'), [27.6, y + 1, -13.6]) } put(K, cyl(2.6, 2.6, H - y2, 16), dkg, [27, (H + y2) / 2, -13.6]);
    /* 臨康定路頂部的格柵框 */
    for (const s of [-1, 1]) K.box(25, -9.4 + s * 6, H, 1.2, 1.2, 6, cr); K.box(22, -9.4, H + 5.4, 8, 14, .8, cr); for (let k = -4; k <= 4; k++) K.box(27, -9.4 + k * 1.5, H + 1, .3, .3, 4.6, cr);
    K.mesh(mat({ roughness: .6 }));
  }
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setAttribute('color', new T.Float32BufferAttribute(pc, 3)); const m = new T.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }), o = new T.Points(g, m); o.visible = false; S.add(o); let e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(q) { e = q; o.visible = q > .03; m.opacity = Math.min(1, q * 1.3) } }) }
}
