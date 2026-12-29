/* 台北城時間軸：「今天」的街道與大樓。地面、河、遠山和貴陽街共用（js/gy-land.js、gy-river.js）。
   依據：data/cityfc.js（臺北市都發局實測輪廓與高度、OSM 街道與公園）；總統府用主頁 js/tpelm.js 的細緻模型。
   1909 到今天之間大樓的完工年：總統府、博物館、中山堂等照史料，約 300 塊照實價登錄（data/cityyr.js），其他高樓照同高度房子的年份分布抽，是示意；城外的今天沿用主頁的城市輪廓 */
/* 臺灣博物館（1915 年落成）：史實是文藝復興式、北面有希臘式柱廊與山牆、中央圓頂。平面寬深與各部高度照都發局實測輪廓（中央約 18 m、圓頂頂端約 30 m）；柱子粗細、窗、圓頂弧度、顏色是示意 */
FC.museum = B => {
  const C = GY.col, f = GY.frame(187, -150, 0), W = C('#c9beab'), T1 = C('#ddd5c6'), DK = C('#4f585c'), RF = C('#8b8f88'), CU = C('#6f8478'), tri = (a, b, c, k) => { B.tri(a, b, c, k); B.tri(a, c, b, k) }, qd = (a, b, c, d, k) => { tri(a, b, c, k); tri(a, c, d, k) };
  B.box(f, 0, 0, 0, 92, 34, .5, T1); B.box(f, 0, 0, .5, 23, 30, 13.5, W); B.box(f, 0, 0, 14, 24, 31, .8, T1);
  for (const s of [-1, 1]) { B.box(f, s * 21.5, -.5, .5, 21, 17, 9, W); B.box(f, s * 21.5, -.5, 9.5, 21.6, 18, .7, T1); B.box(f, s * 38, -1, .5, 12.5, 21.5, 12, W); B.box(f, s * 38, -1, 12.5, 13.3, 22.3, .8, T1); GY.hip(B, f, s * 38, -1, 13.3, 6.4, 10.9, 3, 5, 3, 0, RF);
    B.g = .4; for (const v of [-9.05, 8.05]) for (let u = 14.5; u < 31; u += 3.4) for (const y of [2, 6]) B.box(f, s * u, v, y, 1.5, .16, 2.4, DK); for (const v of [-11.8, 9.8]) for (const u of [34.5, 38, 41.5]) for (const y of [2, 7]) B.box(f, s * u, v, y, 1.5, .16, 3, DK); B.g = 0 }
  /* 北面柱廊與山牆、台階 */
  for (let i = 0; i < 4; i++) B.box(f, 0, -20.6 - i * .7, 0, 19, 1.6, 1.6 - i * .4, T1); B.box(f, 0, -17.5, .5, 21, 6, 1.2, T1); for (let i = 0; i < 6; i++) B.cyl(f, -8.6 + i * 3.44, -19, 1.7, .72, .58, 9.6, T1, 8); B.box(f, 0, -17.4, 11.3, 20.6, 5.6, 1.7, T1);
  { const a = f(-10.6, 13, -20.4), b = f(10.6, 13, -20.4), t = f(0, 17.4, -20.4), a2 = f(-10.6, 13, -14), b2 = f(10.6, 13, -14), t2 = f(0, 17.4, -14); tri(a, b, t, W); tri(a2, b2, t2, W); qd(a, a2, t2, t, RF); qd(b, b2, t2, t, RF) }
  B.g = .4; for (const u of [-6.9, -3.45, 0, 3.45, 6.9]) B.box(f, u, -15.05, 1.8, 1.7, .16, u ? 5 : 6.5, DK); B.g = 0;
  /* 圓頂：八角鼓座＋弧面 */
  B.box(f, 0, 0, 14.8, 16, 16, 3, W); B.cyl(f, 0, 0, 17.8, 7.2, 7.2, 3.4, T1, 16); let p = 7; for (let i = 1; i <= 6; i++) { const q = 7 * Math.cos(i * Math.PI / 13), y = 21.2 + 7 * Math.sin((i - 1) * Math.PI / 13), h = 21.2 + 7 * Math.sin(i * Math.PI / 13) - y; B.cyl(f, 0, 0, y, p, q, h, CU, 16); p = q } B.cyl(f, 0, 0, 28, 1.1, .3, 2, T1, 8)
};
FC.now = () => {
  const C = GY.col, r = GY.rand(101), B = new FC.Batch(), G = new FC.Batch(), D = CITYFC, pts = (q, k) => { const o = []; for (let i = k; i < q.length; i += 2) o.push([q[i] / 2, q[i + 1] / 2]); return o };
  const cen = p => p.reduce((s, a) => [s[0] + a[0] / p.length, s[1] + a[1] / p.length], [0, 0]), FCOL = ['#cdc8be', '#bfbbb2', '#b3b1ab', '#c4baac', '#adb0b1', '#bda791', '#a89d93'].map(C), EARLY = [[184, -150, 46, 1913, '#b9ab93'], [-368, -206, 42, 1933, '#a58c6c'], [-53, -5, 34, 1934, '#b8b0a0'], [-128, 450, 44, 1931, '#8d8a72'], [122, -252, 26, 1930, '#b0a48f']];
  /* 大樓：清代街屋先縮回，再長高 */
  const YR = GY.yrs('fc'), inn = p => { const c = cen(p); return p.map(v => [c[0] + (v[0] - c[0]) * .97, c[1] + (v[1] - c[1]) * .97]) }; let qi = -1;
  for (const q of D.N.concat(FCNORTH.N)) { qi++; const p = pts(q, 1), c = cen(p), h = q[0], ey = EARLY.find(e => Math.hypot(c[0] - e[0], c[1] - e[1]) < e[2]); if (ey === EARLY[0] || Math.hypot(c[0] + 73, c[1] + 707) < 8 || FC.mine(c[0], c[1])) continue;   /* 博物館、三井倉庫、北門一帶（js/fc-north.js）另外畫 */ const col = ey ? C(ey[4]) : GY.pick(r, FCOL); B.E = ey ? [FC.e(ey[3]) + GY.RAMP, 9] : GY.built(FC, 'fc', YR(qi), h, r, B, y => B.prism(inn(p), 0, y, col, C('#99938a'))); B.prism(p, 0, h, col, C(h > 12 ? '#8f8d87' : '#99938a'));
    /* 樓層橫帶：遠看有窗的層次 */
    if (h > 7) { const s = p.reduce((s, v, i) => { const w = p[(i + 1) % p.length]; return s + v[0] * w[1] - w[0] * v[1] }, 0) > 0 ? 1 : -1; B.g = .3; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 6) continue; const nx = dz / L * s * .07, nz = -dx / L * s * .07, m = .7 / L, P = (t, y) => [a[0] + dx * t + nx, y, a[1] + dz * t + nz], st = h > 45 ? 7.2 : 3.6; for (let y = 1.2; y < h - 2; y += st) B.quad(P(m, y), P(1 - m, y), P(1 - m, y + st * .45), P(m, y + st * .45), C(r() < .5 ? '#5d6d75' : '#4a565d')) } B.g = 0 } }
  B.E = [FC.e(1913) + GY.RAMP, 9]; FC.museum(B);
  /* 街道、公園 */
  { const a = FC.w(-FC.HU - 60, 0, -FC.HV - 60), b = FC.w(FC.HU + 60, 0, -FC.HV - 60), c = FC.w(FC.HU + 60, 0, FC.HV + 60), d = FC.w(-FC.HU - 60, 0, FC.HV + 60); G.E = [3.9, 9]; G.quad(a, b, c, d, C('#a9a69e')); for (const k of [a, b, c, d]) k[1] = .24 }
  for (const k of D.K) { G.E = [3.4, 9]; G.poly(pts(k, 1), .3, C(/公園/.test(k[0]) ? '#7f9f58' : /廣場/.test(k[0]) ? '#b9b1a2' : '#a3a78f')) }
  for (const e of D.E) FC.strip(G, e.slice(2).map(v => v / 2), e[1], .34 + (e[1] > 25 ? .05 : 0), C('#6d7073'), () => FC.F(1945 + r() * 12));
  { const far = (x, z) => !FC.GATES.some(g => { const q = FC.w(g.u, 0, g.v); return Math.hypot(q[0] - x, q[2] - z) < 62 }); for (const e of D.E) if (e[1] > 14) for (let i = 2; i + 3 < e.length; i += 2) if (far((e[i] + e[i + 2]) / 4, (e[i + 1] + e[i + 3]) / 4)) FC.strip(G, e.slice(i, i + 4).map(v => v / 2), .35, .43, C('#dcd8c8'), () => [3.5, 9]) }
  const tr = []; for (const k of D.K) if (/公園/.test(k[0])) { const p = pts(k, 1), v = p.map(a => new T.Vector2(a[0], a[1])), b = new T.Box2().setFromPoints(v), IN = (x, z) => { let q = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) q = !q; return q }; for (let x = b.min.x; x < b.max.x; x += 11) for (let z = b.min.y; z < b.max.y; z += 11) { const X = x + r() * 8, Z = z + r() * 8; if (r() < .6 && IN(X, Z)) tr.push({ x: X, z: Z, s: 7 + r() * 5, a: r() * 6, E: [3.4, 9] }) } }
  for (const e of D.E) if (/中山南|愛國西|凱達格蘭|仁愛|中華|忠孝/.test(e[0])) for (let i = 2; i + 3 < e.length; i += 2) { const dx = (e[i + 2] - e[i]) / 2, dz = (e[i + 3] - e[i + 1]) / 2, L = Math.hypot(dx, dz); for (let t = 6; t < L; t += 13) for (const s of [-1, 1]) { const o = e[1] / 2 + 1.5, X = e[i] / 2 + dx * t / L - dz / L * o * s, Z = e[i + 1] / 2 + dz * t / L + dx / L * o * s; if (!FC.GATES.some(g => { const q = FC.w(g.u, 0, g.v); return Math.hypot(q[0] - X, q[2] - Z) < 24 })) tr.push({ x: X, z: Z, s: 6 + r() * 2.5, a: r() * 6, E: /中華/.test(e[0]) ? FC.F(1999) : /忠孝西/.test(e[0]) && X < 130 ? FC.F(2016.5) : [3.45, 9] }) } }
  GY.inst(FC.TREE('#5f7f48'), tr, [FC.root, FC.today]); B.done([FC.root, FC.today]); G.done([FC.root, FC.today], false);
  /* 總統府：借主頁的模型，歷史場景裡照年份長出來 */
  { let hit = null; const o = GEO(25.03998, 121.51198); S.traverse(m => { if (m.isMesh && !m.isInstancedMesh && m.geometry.attributes.color && !hit) { m.geometry.computeBoundingSphere(); const c = m.geometry.boundingSphere; if (Math.hypot(c.center.x - o[0], c.center.z - o[1]) < 25 && c.radius > 55 && c.radius < 110) hit = m } }); if (hit) { const g = hit.geometry.clone(), n = g.attributes.position.count, E = new Float32Array(n * 3), l = FC.LM.find(q => /總統府/.test(q.n)); for (let i = 0; i < n; i++) { E[i * 3] = l.E[0]; E[i * 3 + 1] = 9; E[i * 3 + 2] = .22 } g.setAttribute('aE', new T.BufferAttribute(E, 3)); const m = new T.Mesh(g, FC.mat); m.position.set(-FC.OX, 0, -FC.OZ); m.castShadow = m.receiveShadow = true; m.customDepthMaterial = FC.depth; FC.root.add(m) } }

};
/* 地面顏色（js/gy-land.js）：近代變灰、城內街市的土色、大稻埕（1853 年起） */
FC.set = e => { const c = v => Math.max(0, Math.min(1, v)), u = GY.LU; u.uC.value = c((e - 3.15) / .45); u.uTn.value = c((e - .5) / 1.2); u.uDd.value = c((e - FC.e(1853)) / .4) };
FC.today.name = 'fc-today';
/* js/years.js 換年份時會把整個副本寫回原位：城內的再藏一次 */
FC.keep = m => { const L = FC.kept && FC.kept.get(m); if (!L) return; const A = m.instanceMatrix.array, c = Math.cos(FC.A), s = Math.sin(FC.A), had = new Map(L.map((q, i) => [q[0], i])); for (let i = 0; i < m.count; i++) { const y = A[i * 16 + 13], x = A[i * 16 + 12] - FC.OX, z = A[i * 16 + 14] - FC.OZ; if (y < -800 || !(Math.abs(x * c + z * s) < FC.HU + 62 && Math.abs(-x * s + z * c) < FC.HV + 62 || m.geometry.type === 'BoxGeometry' && FC.nIn(x + FC.OX, z + FC.OZ))) continue; if (had.has(i)) L[had.get(i)][1] = y; else L.push([i, y]); A[i * 16 + 13] = -900 } m.instanceMatrix.needsUpdate = true };
/* 主頁在城內的粗略方塊與樹：進入時藏起來，離開時還原。信義區的資料閒置時才載入，所以場景有新東西時要再藏一次 */
FC.hide = on => {
  if (on) { if (FC.kn === S.children.length) return; FC.kn = S.children.length; FC.kept = FC.kept || new Map(); const c = Math.cos(FC.A), s = Math.sin(FC.A); S.traverse(m => { if (!m.isInstancedMesh || m.count < 400 || FC.kept.has(m) || m.parent === FC.today || m.parent === GY.today) return; const A = m.instanceMatrix.array, L = []; for (let i = 0; i < m.count; i++) { const x = A[i * 16 + 12] - FC.OX, z = A[i * 16 + 14] - FC.OZ; if (Math.abs(x * c + z * s) < FC.HU + 62 && Math.abs(-x * s + z * c) < FC.HV + 62 || m.geometry.type === 'BoxGeometry' && FC.nIn(A[i * 16 + 12], A[i * 16 + 14])) { L.push([i, A[i * 16 + 13]]); A[i * 16 + 13] = -900 } } FC.kept.set(m, L); if (L.length) m.instanceMatrix.needsUpdate = true }) }
  else if (FC.kept) { for (const [m, L] of FC.kept) if (L.length) { const A = m.instanceMatrix.array; for (const [i, y] of L) A[i * 16 + 13] = y; m.instanceMatrix.needsUpdate = true } FC.kept = null; FC.kn = 0 }
};
