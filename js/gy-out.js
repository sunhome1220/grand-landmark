/* 歷史時間軸：範圍外圍的近代街區（Sean 2026/12/28：1973 年城外不該是空地）。兩個地點共用同一份。
   位置、寬深、今天的高度用主頁已有的城市輪廓（data/cityfar.js、city.js、citywh.js），不另外加資料。
   有依據：1990 年以後的完工年照 data/years-old.js（實價登錄、使用執照）。
   示意：哪一年蓋起第一批房子＝離艋舺、大稻埕、城內越遠越晚（約 1915–1970）；查不到完工年的樓，照同高度房子的年份分布抽；之前先畫 4–9 m 的低矮房子。 */
GY.out = async () => {
  const N = GY, skip = (X, Z) => Math.hypot(X - 195, Z - 30) < 430 || FC.off(X + GY.OX, Z + GY.OZ) < 58;   /* 這兩塊有自己的細緻量體 */
  try { await YROLD.need() } catch (_) { }   /* 年份沒載到就全部用分布抽 */
  const r = GY.rand(1973), LOW = ['#8f8a80', '#7d7a74', '#9a8474', '#8d7264', '#a39c8e', '#77736c', '#96908a'], TALL = ['#cdc8be', '#bfbbb2', '#b3b1ab', '#c4baac', '#adb0b1', '#bda791', '#a89d93'], RD = LITE ? 1500 : 2700, Q = [];
  /* 老街區：主頁座標的中心與半徑 */
  const OLD = [[2520, -600, 420], [3090, -2040, 420], [3500, -950, 480]];
  const add = (x, z, w, d, a, h, y) => {
    const X = x - N.OX, Z = z - N.OZ; if (Math.min(Math.hypot(X, Z), Math.hypot(x - FC.OX, z - FC.OZ)) > RD || skip(X, Z)) return;
    const far = Math.max(0, Math.min(...OLD.map(o => Math.hypot(x - o[0], z - o[1]) - o[2]))), first = 1916 + Math.min(1, far / 1900) * 40 + r() * 22, A = Math.max(3.02, N.e(first) + GY.RAMP * .6), lh = 3.6 + r() * r() * 5, u = r() * 3;
    if (!y) { if (h <= 9) { Q.push([X, Z, w, d, a, h, A, 9, LOW]); return } const q = GY.YQ[X < 700 ? 'wh' : 'fc'].find(q => h <= q[0]), i = Math.min(2, Math.floor(u)); y = q[1 + i] + (q[2 + i] - q[1 + i]) * (u - i); if (h < 45) y = Math.min(y, 1989) }
    const b = N.e(y); if (b > A) Q.push([X, Z, w * .96, d * .96, a, Math.min(lh, h), A, b, LOW]); Q.push([X, Z, w, d, a, h, b, 8, h > 9 ? TALL : LOW])
  };
  { const v = new DataView(Uint8Array.from(atob(CITYFAR.B), c => c.charCodeAt(0)).buffer); for (let i = 0; i < v.byteLength; i += 8) { const x = v.getInt16(i, true), z = v.getInt16(i + 2, true); add(x, z, v.getUint8(i + 4), v.getUint8(i + 5), v.getUint8(i + 6) * Math.PI / 180, v.getUint8(i + 7), YROLD.year(x, z)) } }
  for (const q of CITYDATA.F) add(q[0], q[1], q[2], q[3], q[4] * Math.PI / 180, q[5], YROLD.year(q[0], q[1]));
  /* 實際輪廓：簡化成沿最長邊的方塊，遠看就夠 */
  for (const q of CITYDATA.N) { if (Math.min(Math.hypot(q[2] - GY.OX, q[3] - GY.OZ), Math.hypot(q[2] - FC.OX, q[3] - FC.OZ)) > RD + 100) continue; let L = 0, a = 0; for (let i = 2; i < q.length; i += 2) { const j = i + 2 < q.length ? i + 2 : 2, dx = q[j] - q[i], dz = q[j + 1] - q[i + 1], l = Math.hypot(dx, dz); if (l > L) { L = l; a = Math.atan2(dz, dx) } } const c = Math.cos(a), s = Math.sin(a); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (let i = 2; i < q.length; i += 2) { const u = q[i] * c + q[i + 1] * s, v = -q[i] * s + q[i + 1] * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v) } const u = (u0 + u1) / 2, v = (v0 + v1) / 2; add(u * c - v * s, u * s + v * c, u1 - u0, v1 - v0, a, q[0], YROLD.ready ? YROLD.yearN(q) : 0) }
  /* 逐棟上色的網格不能和其他網格共用材質（r128 會拿錯著色器），所以另開一份 */
  const n = Q.length, g = GY.geo((B, f) => { B.box(f, 0, 0, 0, 1, 1, 1, new T.Color(1, 1, 1), new T.Color(.82, .82, .82)) }), E = new Float32Array(n * 3), m = new T.InstancedMesh(g, GY.patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: T.DoubleSide })), n), o = new T.Object3D();
  Q.forEach((q, i) => { E[i * 3] = q[6]; E[i * 3 + 1] = q[7]; o.position.set(q[0], 0, q[1]); o.rotation.set(0, -q[4], 0); o.scale.set(q[2], q[5], q[3]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, GY.col(q[8] === LOW && q[2] * q[3] > 700 ? '#a39c8e' : GY.pick(r, q[8]))) });
  g.setAttribute('aE', new T.InstancedBufferAttribute(E, 3)); m.frustumCulled = false; m.receiveShadow = false; m.name = 'gy-out'; N.root.add(m); GY.outM = m; GY.outN = n   /* 不能叫 GY.out，會蓋掉這個函式 */
};
