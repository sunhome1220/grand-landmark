/* ---------- 中和、萬華地標（Sean 2026/12/23：「畫一下圓通寺和大土地公、飛龍，還有萬華區的新碩鼎和、興富發台北晶麒」） ----------
   位置、輪廓：Overture 2026-12-16（OSM）。大土地公 109 台尺＝33 m、座標：現場立牌。山坡地形 data/peaks.js（zh）。
   外觀照實景照（udn、vocus 遊記）與建商示意圖（樂居、pixnet）目測；朝向由輪廓與階梯方向推估；飛龍長度、兩棟大樓的高度為推估 */
const WHST = { tick() { } }, SWB = [
  { n: '新碩鼎和', a: '新碩建設 長沙街 貴陽街', s: '已完工 2019', dt: '萬華', note: '總高為官方實測；頂樓花園位置為推估', h: 64, fl: 18, f: [], va: 1.95 }, { n: '台北晶麒', a: '興富發', h: 88, fl: 26, f: [], va: 4.35 }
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
  DINGHE.build(pts, pc);   /* 新碩鼎和：js/dinghe.js */
  /* ---- 新巨蛋（Sean 2026/12/23 指出舊版方框對不上、壓到路）：輪廓照 OSM；B 46F 屋頂 168 m＋金色圓筒到 189 m、C D 43F、A 40F 156 m（維基百科、OSM）；
     外觀照維基共享資源 2020 年實景照：B C D 白色直橫框、中央弧形陽台、北面屋頂的金色圓筒；A 棟玻璃帷幕，靠文化路一面是一格格圓圈 ---- */
  {
    const X = -745, Z = 1210, K = TK2(X, Z, 0), o = K.o, wh = C('#e4e3de'), wh2 = C('#c9c8c3'), dk = C('#262b30'), dk2 = C('#3a4046'), gls = C('#3c4e58'), gd = C('#b7a57f'), gd2 = C('#7f7050'), tl = C('#2f5563'), tl2 = C('#4d7a88'), pod = C('#a9a49b'), q0 = [-798, 1177, -805, 1222, -780, 1226, -773, 1180];
    const T4 = [['A棟', q0, 155.7, 40], ['B棟', [-744, 1194, -767, 1188, -775, 1220, -751, 1224], 168.3, 46], ['C棟', [-710, 1201, -738, 1195, -745, 1226, -716, 1231], 156.5, 43], ['D棟', [-675, 1207, -704, 1202, -709, 1233, -681, 1238], 156.5, 43]], P0 = [-775, 1220, -680, 1240, -675, 1207, -767, 1188, -776, 1187, -775, 1180, -798, 1177, -805, 1222, -781, 1226, -780, 1219];
    const ring = (f, y) => { const r = []; for (let i = 0; i < f.length; i += 2) r.push([Z - f[i + 1], y, f[i] - X]); return r }, prism = (f, a, b, c) => K.loft([ring(f, a), ring(f, b)], c, true), on = (e, t, y, w, h, d, c, off = 0) => JNF.obox(o, e.x0 + e.ux * t + e.nx * (d / 2 - .05 + off), y, e.z0 + e.uz * t + e.nz * (d / 2 - .05 + off), e.ux, e.uz, w, h, d, c), lp = (e, t, y, r) => lamp(K, Z - e.z0 - e.uz * t - e.nz * .4, y, e.x0 + e.ux * t + e.nx * .4 - X, r);
    /* 裙樓三層 */
    const wall = f => { const n = f.length / 2; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = [Z - f[2 * i + 1], 0, f[2 * i] - X], b = [Z - f[2 * j + 1], 0, f[2 * j] - X], A = [a[0], 12, a[2]], B = [b[0], 12, b[2]], up = [-(b[2] - a[2]), 0, b[0] - a[0]]; K.tri(a, b, A, pod, up); K.tri(b, B, A, pod, up) } }; wall(P0);
    { const v = []; for (let i = 0; i < P0.length; i += 2) v.push(new T.Vector2(P0[i], P0[i + 1])); for (const t of T.ShapeUtils.triangulateShape(v, [])) K.tri(...t.map(i => [Z - v[i].y, 12, v[i].x - X]), wh2, [0, 1, 0]) }
    for (const e of JNF.edges(P0)) if (e.L > 14) { const n = Math.round(e.L / 6); for (let k = 0; k < n; k++) for (const [y, h] of [[2.3, 3.6], [6.4, 2.2], [9.6, 2.2]]) on(e, e.L * (k + .5) / n, y, e.L / n * .8, h, .3, y < 3 ? C('#4c4a44') : gls) }
    T4.forEach(([nm, f, H, nf], bi) => {
      const E = JNF.edges(f), y0 = 12, fh = (H - y0) / (nf - 3), N = nf - 3; prism(f, y0, H, bi ? dk : tl);
      if (!bi) {   /* A 棟 */
        for (const e of E) { const west = e.nx < -.7, n = Math.round(e.L / 3); if (!west) { for (let k = 0; k <= n; k++) on(e, e.L * k / n, (y0 + H) / 2, .22, H - y0, .3, tl2); for (let k = 1; k <= N; k++) { on(e, e.L / 2, y0 + k * fh, e.L, .35, .3, k % 3 ? tl2 : wh2); for (let j = 0; j < n; j++) lp(e, e.L * (j + .5) / n, y0 + k * fh - 1.6, .16) } continue }
          const hh = H - 10; on(e, e.L * .5, (y0 + hh) / 2, e.L * .94, hh - y0, 2.4, dk2); const c = 6, d = e.L * .94 / c, m = Math.floor((hh - y0) / d);
          for (let k = 0; k < m; k++) for (let j = 0; j < c; j++) { const t = e.L * .03 + d * (j + .5), px = e.x0 + e.ux * t + e.nx * 2.5, pz = e.z0 + e.uz * t + e.nz * 2.5, y = y0 + d * (k + .5), S1 = 14, r1 = d * .47, r2 = d * .36; lp(e, t, y, .25);
            for (let s = 0; s < S1; s++) { const p = (a, r) => { const g = a / S1 * 6.2832, w = Math.cos(g) * r; return [Z - pz - e.uz * w, y + Math.sin(g) * r, px + e.ux * w - X] }, a = p(s, r1), b = p(s + 1, r1), a2 = p(s, r2), b2 = p(s + 1, r2), up = [-e.nz, 0, e.nx]; K.tri(a, b, a2, wh2, up); K.tri(b, b2, a2, wh2, up) } } }
        prism(JNF.scale(f, .6), H, H + 3, dk2); return
      }
      E.forEach(e => {
        const L = e.L, face = Math.abs(e.nz) > .7;
        if (!face) { for (let k = 0; k <= 6; k++) on(e, L * k / 6, (y0 + H) / 2, k % 6 ? .6 : 1.4, H - y0, k % 6 ? .5 : .9, k % 6 ? dk2 : wh); for (let k = 1; k <= N; k++) { on(e, L / 2, y0 + k * fh - .3, L, .45, .6, k % 3 ? dk2 : wh2); for (let j = 0; j < 6; j++) lp(e, L * (j + .5) / 6, y0 + k * fh - 1.7, .14) } return }
        for (const t of [.03, .15, .27, .73, .85, .97]) on(e, L * t, (y0 + H + 3) / 2, 1.25, H + 3 - y0, 1.1, wh); for (const s of [.15, .85]) on(e, L * s, H + 3, L * .28, 1.2, 1.1, wh);
        for (let k = 1; k <= N; k++) { const y = y0 + k * fh; for (const s of [.15, .85]) { on(e, L * s, y - .3, L * .26, k % 3 === 0 ? 1.1 : .35, k % 3 === 0 ? 1 : .5, k % 3 === 0 ? wh : dk2); for (const q of [-.06, .06]) lp(e, L * (s + q), y - 1.8, .18) } lp(e, L * .42, y - 1.8, .2); lp(e, L * .58, y - 1.8, .2);
          /* 中央弧形陽台：平面往外鼓 */
          const m = 6, w = L * .42; for (let j = 0; j < m; j++) { const q = (j + .5) / m * 2 - 1, d0 = 2 * (1 - q * q); on(e, L / 2 + q * w / 2, y - fh + .55, w / m + .15, k % 2 ? 1.15 : .5, .5, k % 2 ? wh : dk2, d0); on(e, L / 2 + q * w / 2, y - fh + .05, w / m + .1, .2, d0 + .3, wh2) } }
      });
      /* 屋突、金色圓筒（靠北面） */
      prism(JNF.scale(f, .62), H, H + 4, dk2); const e = E.filter(e => e.nz < -.7)[0], r = e.L * .31, h = nm === 'B棟' ? 17.5 : 17, cx = e.mx - e.nx * (r - 1), cz = e.mz - e.nz * (r - 1), P = y => [Z - cz, y, cx - X];
      put(K, cyl(r, r, h, 36), gd, P(H + h / 2)); put(K, sph(r, 36, 6), gd, P(H + h), null, [1, .3, 1]); for (let k = 0; k < 36; k++) { const a = k * Math.PI / 18; K.box(Z - cz + Math.cos(a) * r, cx - X + Math.sin(a) * r, H, .18, .18, h, gd2) } for (let k = 0; k <= 9; k++) put(K, cyl(r + .12, r + .12, .2, 36), gd2, P(H + h * k / 9))
    });
    /* 高樓層的空橋 */
    for (const [a, b] of [[0, 1], [1, 2], [2, 3]]) { const c = i => JNF.cent(T4[i][1]), p = c(a), q = c(b), L = Math.hypot(q[0] - p[0], q[1] - p[1]); JNF.obox(o, (p[0] + q[0]) / 2, 142, (p[1] + q[1]) / 2, (q[0] - p[0]) / L, (q[1] - p[1]) / L, L * .7, 3.2, 3, dk2) }
    K.mesh(mat({ roughness: .55, side: T.DoubleSide })); SWB.push({ n: '新巨蛋', a: '三圓 Neo Sky Dome 新埔', va: .1, bn: T4.map(t => t[0]), B: T4.map(t => [t[1], t[2], t[3]]) })
  }
  /* ---- 街道（Sean 2026/12/23：「周邊的街道補充一下」）：萬華、西門 data/citywh.js；江翠北側 G 區 data/citygq.js（儷堤珍寶、麗翠珍寶周邊）。靠近才顯示 ---- */
  const WHT = [];
  for (const [D, HX, HZ, HR, RL] of [[CITYWH, 2540, -620, 2500, [['長沙街二段', 2499, -710], ['康定路', 2554, -600], ['貴陽街二段', 2438, -659], ['桂林路', 2569, -449], ['西園路一段', 2329, -450], ['內江街', 2501, -832], ['成都路', 2702, -1008], ['昆明街', 2789, -662], ['環河南路一段', 2325, -812], ['西寧南路', 2975, -647]]], [CITYGQ, 520, 330, 2200, CITYGQ.L], [CITYBQ, -760, 1230, 1900, CITYBQ.L], [CITYZH, 1400, 3800, 2300, CITYZH.L]]) {
    const G = new T.Group(), GR = new T.Group(); S.add(G, GR); const fm = (c, k = .42) => { const m = new T.MeshStandardMaterial({ color: c, roughness: 1 }); dimN(m, k); return m }, up = P => { const g = new T.BufferGeometry(), N = new Float32Array(P.length); for (let i = 1; i < N.length; i += 3) N[i] = 1; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g }, put2 = (P, m) => { m.side = T.DoubleSide; const o = new T.Mesh(up(P), m); o.receiveShadow = true; (flatG ? GR : G).add(o) }; let flatG = true;
    const flat = (list, y) => { const P = []; for (const rs of list) { const v = r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(new T.Vector2(r[i] / 2, r[i + 1] / 2)); if (o.length > 3 && o[0].equals(o[o.length - 1])) o.pop();   /* 頭尾重複的點 three.js 會自己拿掉，後面的編號就全部錯開，路面會破成大三角形 */
      return o }, ct = v(rs[0]), hs = rs.slice(1).map(v); if (T.ShapeUtils.isClockWise(ct)) ct.reverse(); hs.forEach(h => { if (!T.ShapeUtils.isClockWise(h)) h.reverse() }); const a = ct.concat(...hs); for (const t of T.ShapeUtils.triangulateShape(ct, hs)) for (const i of [t[0], t[2], t[1]]) P.push(a[i].x, y, a[i].y) } return P };
    put2(flat(D.S, .22), fm(0xc9bda4)); put2(flat(D.G, .26), fm(0x7c9c54)); put2(flat(D.W, .3), fm(0x66696c)); put2(flat(D.A, .42), fm(0x5b5e63)); put2(flat(D.P, .46), fm(0xa98a7c)); flatG = false;   /* 地面、人行道、車道看得比較遠，轉角度時才不會突然不見 */
    /* 標線：分向線（寬路畫雙黃線與車道虛線）、斑馬線 */
    const Y = [], WL = [], q = (P, x, z, ux, uz, l, w, y) => { const nx = -uz * w / 2, nz = ux * w / 2, a = ux * l / 2, b = uz * l / 2, c = [[x - a + nx, z - b + nz], [x + a + nx, z + b + nz], [x + a - nx, z + b - nz], [x - a - nx, z - b - nz]]; for (const k of [0, 1, 2, 0, 2, 3]) P.push(c[k][0], y, c[k][1]) };
    /* 單行道的直行箭頭（貴陽街二段往東，Sean 2027/1/1）：朝點的順序 */
    const arrow = (P, x, z, ux, uz) => { q(P, x - ux * .9, z - uz * .9, ux, uz, 2.6, .2, .52); for (const [u, v] of [[.4, .5], [2, 0], [.4, -.5]]) P.push(x + ux * u - uz * v, .52, z + uz * u + ux * v) };
    for (const m of D.M) for (let i = 1; i + 3 < m.length; i += 2) { const [a, b, c, d] = m.slice(i, i + 4), l = Math.hypot(c - a, d - b); if (l < 1) continue; const ux = (c - a) / l, uz = (d - b) / l; if (m[0] === 3) { for (let t = 2; t < l - 2; t += 8) q(WL, a + ux * t, b + uz * t, ux, uz, 3.4, .14, .5); for (let t = Math.min(l / 2, 26); t < l - 4; t += 55) for (const s of [-1.9, 1.9]) arrow(WL, a + ux * t - uz * s, b + uz * t + ux * s, ux, uz) } else if (m[0] === 2) { for (let t = 3; t < l - 2; t += 8) for (const s of [-2.6, 2.6]) q(WL, a + ux * t - uz * s, b + uz * t + ux * s, ux, uz, 3.4, .18, .5) } else if (m[0]) { for (const s of [-.22, .22]) q(Y, (a + c) / 2 - uz * s, (b + d) / 2 + ux * s, ux, uz, l, .16, .5); for (let t = 3; t < l - 2; t += 8) for (const s of [-3.6, 3.6]) q(WL, a + ux * t - uz * s, b + uz * t + ux * s, ux, uz, 3.4, .18, .5) } else for (let t = 2; t < l - 1; t += 6) q(Y, a + ux * t, b + uz * t, ux, uz, 3, .18, .5) }
    for (const [x, z, a, w, d = 3] of D.Z) { const t = a * Math.PI / 180, ux = Math.cos(t), uz = Math.sin(t), n = Math.max(3, Math.floor(w / 1.1)); for (let k = 0; k < n; k++) { const s = (k - (n - 1) / 2) * 1.1; q(WL, x - uz * s, z + ux * s, ux, uz, d, .55, .54) } }
    put2(Y, fm(0xd9b04a, .5)); put2(WL, fm(0xf1efe9, .5));
    /* 高架：環河快速道路、中興橋、忠孝橋（橋面高約 9 m 為示意） */
    if (D.E.length) { const o = { pos: [], nor: [], col: [] }, dk = C('#5b5e63'), cc = C('#b9b8b2'); for (const e of D.E) { const w = /橋|快速公路/.test(e[0]) ? 16 : 10, hy = 9; let run = 0;
      /* 忠孝橋、中興橋進市區那一端是下到平面的引道：最後 150 m 照坡度降到路面，低的那段兩側實牆（Sean 2026/12/27 問天橋時發現路口懸空） */
      const n2 = e.length, E0 = [[3126, -1605], [3121, -1590], [2621, -1030]], hit = (x, z) => /忠孝橋|中興橋/.test(e[0]) && E0.some(q => Math.hypot(q[0] - x, q[1] - z) < 6), tot = (() => { let t = 0; for (let i = 1; i + 3 < n2; i += 2) t += Math.hypot(e[i + 2] - e[i], e[i + 3] - e[i + 1]); return t })(), h0 = hit(e[1], e[2]), h1 = hit(e[n2 - 2], e[n2 - 1]), top = r => { const d = h0 ? r : h1 ? tot - r : 1e9, u = Math.max(0, Math.min(1, d / 150)); return .46 + 9.25 * u * u * (1.6 - .6 * u) };
      const qd = (v, N, c) => { const A = v[1].map((q, i) => q - v[0][i]), B = v[2].map((q, i) => q - v[0][i]), cr = (A[1] * B[2] - A[2] * B[1]) * N[0] + (A[2] * B[0] - A[0] * B[2]) * N[1] + (A[0] * B[1] - A[1] * B[0]) * N[2]; for (const k of cr > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { o.pos.push(...v[k]); o.nor.push(...N); o.col.push(c.r, c.g, c.b) } }, ramp = (x, z, ux, uz, r, l) => { const m = Math.ceil(l / 6); for (let k = 0; k < m; k++) { const p = [k / m * l, (k + 1) / m * l], y = p.map(t => top(r + t)), at = (j, s, yy) => [x + ux * p[j] - uz * s * w / 2, yy, z + uz * p[j] + ux * s * w / 2]; qd([at(0, -1, y[0]), at(1, -1, y[1]), at(1, 1, y[1]), at(0, 1, y[0])], [0, 1, 0], dk); const lo = y.map(v => v < 4.5 ? 0 : v - 1.3); if (y[0] >= 4.5) qd([at(0, -1, lo[0]), at(1, -1, lo[1]), at(1, 1, lo[1]), at(0, 1, lo[0])], [0, -1, 0], cc); if (Math.min(...y) < .7) continue; for (const s of [-1, 1]) qd([at(0, s, lo[0]), at(1, s, lo[1]), at(1, s, y[1] + .9), at(0, s, y[0] + .9)], [-uz * s, 0, ux * s], cc) } }; for (let i = 1; i + 3 < e.length; i += 2) { const [a, b, c, d] = e.slice(i, i + 4), l = Math.hypot(c - a, d - b); if (l < 1) continue; const ux = (c - a) / l, uz = (d - b) / l, x = (a + c) / 2, z = (b + d) / 2; if ((h0 || h1) && Math.min(top(run), top(run + l)) < 9.7) { ramp(a, b, ux, uz, run, l); for (let t = 30 - run % 30; t < l; t += 30) { const y = top(run + t); if (y > 4.5) JNF.obox(o, a + ux * t, y / 2 - .6, b + uz * t, ux, uz, 2, y - 1, w * .35, cc) } run += l; continue } JNF.obox(o, x, hy, z, ux, uz, l + 1, 1.2, w, cc); JNF.obox(o, x, hy + .65, z, ux, uz, l + 1, .12, w - .8, dk); for (const s of [-1, 1]) { const m = x > 2650 && x < 3130 && z < -1300 && z > -2100 ? Math.ceil(l / 3) : 1; for (let k = 0; k < m; k++) { const t = ((k + .5) / m - .5) * l, X = x + ux * t - uz * s * w / 2, Z = z + uz * t + ux * s * w / 2; if (m < 2 || !YUQUAN.mouth(X, Z)) JNF.obox(o, X, hy + 1, Z, ux, uz, l / m + 1, 1, .3, cc) } } for (let t = 30 - run % 30; t < l; t += 30) JNF.obox(o, a + ux * t, hy / 2 - .5, b + uz * t, ux, uz, 2, hy, w * .35, cc); run += l } }
      const g = new T.BufferGeometry(); for (const [k, v] of [['position', o.pos], ['normal', o.nor], ['color', o.col]]) g.setAttribute(k, new T.Float32BufferAttribute(v, 3)); const m = new T.Mesh(g, mat({ roughness: .9, side: T.DoubleSide })); m.castShadow = true; G.add(m) }
    for (const [n, x, z] of RL) JN.labels.push([n, 'road', [x, 2, z], D === CITYWH || D === CITYZH ? 750 : 420]); if (D === CITYWH) JN.labels.push(['艋舺龍山寺', 'jnb', [2343, 14, -317], 900]);
    /* 人行道、行道樹：js/streetside.js（官方圖資）。江翠北側的樹一直顯示，不放在這裡 */
    { const k = D === CITYWH ? 'wh' : D === CITYGQ ? 'gq' : D === CITYBQ ? 'bq' : 'zh'; STSIDE.walk(k, G, .5); if (k === 'wh') STSIDE.mark(G, .52); if (k !== 'gq') STSIDE.trees(k, G) }
    G.visible = false; WHT.push(() => { const on = Math.hypot(cam.position.x - HX, cam.position.z - HZ) < HR; if (on !== G.visible) G.visible = on; const far = Math.hypot(cam.position.x - HX, cam.position.z - HZ) < HR + 4500; if (far !== GR.visible) GR.visible = far })
  }
  WHT.push(ZHMRT.build().tick);   /* 中和捷運：js/zhmrt.js */
  WHT.push(BKPARK.build().tick);   /* 艋舺公園：js/bangka-park.js */
  if (typeof CPK !== 'undefined') WHT.push(CPK.build().tick);   /* 電影主題公園：js/cinepark.js */
  WHST.tick = () => WHT.forEach(f => f());
  JINGQI.build(pts, pc);   /* 台北晶麒：js/jingqi.js */
  XUMU.build();   /* 三輝序慕：js/xumu.js */
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setAttribute('color', new T.Float32BufferAttribute(pc, 3)); const m = new T.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }), o = new T.Points(g, m); o.visible = false; NP.pts(o); S.add(o); let e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(q) { e = q; o.visible = q > .03; m.opacity = Math.min(1, q * 1.3) } }) }
}
KANGD.build(); NHD.build(); ZUSHI.build(); GYG.build(); WHR.build(); WHST2.build(); XIE.build(); OLDH.build(); WHTW.build(); XINING.build(); DDC.build(); YUQUAN.build(); IPARK.build(); XNMST.build(); NHROAD.build();   /* 桂林路量販店、小南門周邊 js/xnm-street.js、南海路 js/nanhai-road.js； 冠德植心町、長虹MVP；萬華街角實景 js/wanhua-street.js */
WENHUA.build();   /* 文化路二段舊大樓：js/wenhua-towers.js */
STSIDE.build();   /* 雄鋒附近、江翠北側的人行道與樹 */
ZHONGHE.build();   /* 映象太和、OOOPEN CITY */
