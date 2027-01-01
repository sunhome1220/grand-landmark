/* 歷史時間軸：範圍外圍的近代街區（Sean 2026/12/28：1973 年城外不該是空地）。兩個地點共用同一份。
   位置、寬深、今天的高度用主頁已有的城市輪廓（data/cityfar.js、city.js、citywh.js），不另外加資料。
   有依據：1990 年以後的完工年照 data/years-old.js（實價登錄、使用執照）。
   示意：哪一年蓋起第一批房子＝離艋舺、大稻埕、城內越遠越晚（約 1915–1970）；查不到完工年的樓，照同高度房子的年份分布抽；之前先畫 4–9 m 的低矮房子。 */
/* 實際輪廓 → 沿最長邊的方塊 [x, z, 寬, 深, 角度] */
GY.boxOf = q => { let L = 0, a = 0; for (let i = 2; i < q.length; i += 2) { const j = i + 2 < q.length ? i + 2 : 2, dx = q[j] - q[i], dz = q[j + 1] - q[i + 1], l = Math.hypot(dx, dz); if (l > L) { L = l; a = Math.atan2(dz, dx) } } const c = Math.cos(a), s = Math.sin(a); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (let i = 2; i < q.length; i += 2) { const u = q[i] * c + q[i + 1] * s, v = -q[i] * s + q[i + 1] * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v) } const u = (u0 + u1) / 2, v = (v0 + v1) / 2; return [u * c - v * s, u * s + v * c, u1 - u0, v1 - v0, a] };
GY.out = async () => {
  const N = GY, skip = (X, Z) => Math.hypot(X - 195, Z - 30) < 430 || FC.off(X + GY.OX, Z + GY.OZ) < 58 || (X > 188 && X < 276 && Z > 438 && Z < 508);   /* 這兩塊與新富町文化市場／東三水街市場有自己的細緻量體 */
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
  for (const q of CITYDATA.N) { if (Math.min(Math.hypot(q[2] - GY.OX, q[3] - GY.OZ), Math.hypot(q[2] - FC.OX, q[3] - FC.OZ)) > RD + 100) continue; add(...GY.boxOf(q), q[0], YROLD.ready ? YROLD.yearN(q) : 0) }
  /* 逐棟上色的網格不能和其他網格共用材質（r128 會拿錯著色器），所以另開一份 */
  const n = Q.length, g = GY.geo((B, f) => { B.box(f, 0, 0, 0, 1, 1, 1, new T.Color(1, 1, 1), new T.Color(.82, .82, .82)) }), E = new Float32Array(n * 3), m = new T.InstancedMesh(g, GY.patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: T.DoubleSide })), n), o = new T.Object3D();
  Q.forEach((q, i) => { E[i * 3] = q[6]; E[i * 3 + 1] = q[7]; o.position.set(q[0], 0, q[1]); o.rotation.set(0, -q[4], 0); o.scale.set(q[2], q[5], q[3]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, GY.col(q[8] === LOW && q[2] * q[3] > 700 ? '#a39c8e' : GY.pick(r, q[8]))) });
  g.setAttribute('aE', new T.InstancedBufferAttribute(E, 3)); m.frustumCulled = false; m.receiveShadow = false; m.name = 'gy-out'; FC.skBox(m.material, 'out', { hist: 'out' }); N.root.add(m); GY.outM = m; GY.outN = n   /* 不能叫 GY.out，會蓋掉這個函式 */
};
/* 更遠的地方（東區、信義、松山、內湖、文山、三重、新莊、板橋外圍）：先有低矮房子，再依完工年換成現在的高度（Sean 2026/12/30：「要，照年份出現」）。
   位置、大小用今天的輪廓（data/cityfar.js、cityxy.js），年份和今天的畫面共用 CITYNEAR.est。一棟只用一個方塊：aE＝[低矮房子出現, 現在這棟完工, 低矮房子佔幾成高]。
   資料比較晚才載到，不擋時間軸開啟；載不到就維持原本沒有遠處房子 */
GY.far = async () => {
  try { await CITYNEAR.load() } catch (_) { return }
  const N = GY, RD = LITE ? 1500 : 2700, Q = [], LOW = LITE ? 25 : IOS ? 10 : 0;   /* 手機只畫看得出來的 */
  /* 蓋在水圳上的房子要等水圳加蓋以後才出現（data/canals.js）；舊基隆河道上的要等填平（data/keelung.js） */
  const CN = []; if (typeof CANALS !== 'undefined') for (const c of CANALS) { const p = c.pts.map(q => GEO(q[0], q[1])); for (let i = 1; i < p.length; i++) CN.push([p[i - 1][0], p[i - 1][1], p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], c.w / 2 + 5, c.close[1]]) }
  const wet = (x, z, r) => { let y = 0; for (const [ax, az, dx, dz, w, end] of CN) { const k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), px = x - ax - k * dx, pz = z - az - k * dz; if (px * px + pz * pz < (w + r) * (w + r) && end > y) y = end } return y };
  const far = (x, z) => Math.min(Math.hypot(x - N.OX, z - N.OZ), Math.hypot(x - FC.OX, z - FC.OZ)) > RD;
  const add = (x, z, w, d, a, h, y) => { if (h < LOW) return; const e = CITYNEAR.est(x, z, h, y), c = Math.max(wet(x, z, Math.max(w, d) / 2), N.filledYr(x, z), ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, j]) => { const u = i * w / 2, v = j * d / 2, C = Math.cos(a), D = Math.sin(a); return N.filledYr(x + u * C - v * D, z + u * D + v * C) })); if (c > e[0]) { e[0] = c + (e[0] % 1) * 5; e[1] = Math.max(e[1], e[0]) } const A = N.e(e[0]), b = Math.max(A, N.e(e[1])); if (A > 3.95) return; Q.push([x, z, w, d, a, h, A, b, b > A ? Math.min(1, (4 + (Math.abs(x * 7 + z * 13) % 5)) / h) : 1]) };
  const bin = s => new DataView(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), ang = q => q * Math.PI / 180;
  { const v = bin(CITYFAR.B); for (let i = 0; i < v.byteLength; i += 8) { const x = v.getInt16(i, true), z = v.getInt16(i + 2, true); if (far(x, z)) add(x, z, v.getUint8(i + 4), v.getUint8(i + 5), ang(v.getUint8(i + 6)), v.getUint8(i + 7), YROLD.year(x, z)) } }
  for (const q of CITYDATA.F) if (far(q[0], q[1])) add(q[0], q[1], q[2], q[3], ang(q[4]), q[5], YROLD.year(q[0], q[1]));
  for (const q of CITYDATA.N) if (far(q[2], q[3])) add(...GY.boxOf(q), q[0], YROLD.ready ? YROLD.yearN(q) : 0);
  { const v = bin(CITYXY.B); CITYNEAR.list().forEach((m, i) => { if (m) add(m.x, m.z, v.getUint8(i * 8 + 4), v.getUint8(i * 8 + 5), ang(v.getUint8(i * 8 + 6)), m.h, YROLD.year(m.x, m.z)) }) }
  const n = Q.length, g = GY.geo((B, f) => { B.box(f, 0, 0, 0, 1, 1, 1, new T.Color(1, 1, 1), new T.Color(.82, .82, .82)) }), E = new Float32Array(n * 3), mt = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: T.DoubleSide }), R = GY.RAMP.toFixed(2);
  mt.onBeforeCompile = s => { GY.dis(s, GY.uE, '/*bld*/if(vGk.y>.003)bld(vGk.y,1.,vGl);else bld(vGk.x,1.,-1.);'); s.vertexShader = 'attribute vec3 aE;uniform float uE;varying float vGl;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 /* 換成大樓時，低矮房子的高度（vGl）以下留著，上面的樓層一段一段加上去 */
 vGk=vec2(gyF(uE-aE.x+.03,.28),gyF(uE-aE.y+.04,.28));float b=step(.003,vGk.y);transformed.y*=mix(aE.z,1.,b);${GY.VH}vGl=aE.z*length(instanceMatrix[1].xyz)+.01;if(max(vGk.x,vGk.y)<.003)transformed=vec3(0.,-60.,0.);`); s.fragmentShader = 'varying float vGl;\n' + s.fragmentShader }; mt.customProgramCacheKey = () => 'gyfar'; FC.skBox(mt, 'far', { hist: 'far' });
  const m = new T.InstancedMesh(g, mt, n), A = m.instanceMatrix.array, C = ['#cdc8be', '#bfbbb2', '#b3b1ab', '#c4baac', '#adb0b1', '#bda791', '#a89d93', '#a39c8e'].map(c => GY.col(c)), r = GY.rand(1976);
  Q.forEach((q, i) => { const k = i * 16, c = Math.cos(q[4]), s = Math.sin(q[4]); A[k] = c * q[2]; A[k + 2] = s * q[2]; A[k + 5] = q[5]; A[k + 8] = -s * q[3]; A[k + 10] = c * q[3]; A[k + 12] = q[0]; A[k + 14] = q[1]; A[k + 15] = 1; E[i * 3] = q[6]; E[i * 3 + 1] = q[7]; E[i * 3 + 2] = q[8]; m.setColorAt(i, C[r() * C.length | 0]) });
  g.setAttribute('aE', new T.InstancedBufferAttribute(E, 3)); m.frustumCulled = false; m.name = 'gy-far'; if (GY.farM && GY.farM.parent) GY.farM.parent.remove(GY.farM); m.visible = false; N.H.add(m); GY.farM = m; GY.farN = n
};
