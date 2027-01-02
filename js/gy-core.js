/* ---------- 貴陽街二段時間軸（Sean 2026/12/28：從「現代城市模型」升級成「時間軸模型」） ----------
   共用工具：年代換算、材質、合併網格、街道中心線、屋頂、重複物件。進入時間軸模式才由 js/timeline.js 載入。
   座標：原點＝貴陽街二段與西園路口（主頁 2345, -650），x 東、z 南、y 高，單位公尺。
   年代：e＝0 1709、1 1792、2 1853、3 1908、4 今天，中間連續。每個頂點帶「出現、消失」兩個 e，分段出現與消失由著色器做，換年代不用重建網格 */
const GY = { OX: 2345, OZ: -650, YR: [1709, 1792, 1853, 1908, 2026], RAMP: .28, uE: { value: 0, w: { value: 0 }, r: { value: 0 } }, H: new T.Scene(), root: new T.Group(), today: new T.Group() };
GY.root.position.set(GY.OX, 0, GY.OZ); GY.today.position.copy(GY.root.position); GY.H.add(GY.root);
GY.e = y => { if (y > 2027) return Math.min(5, 4 + (y - 2027) / 9); const q = GY.YR; for (let i = 0; i < 4; i++) if (y <= q[i + 1]) return i + Math.max(0, (y - q[i]) / (q[i + 1] - q[i])); return 4 };
GY.year = e => { if (e > 4) return 2027 + (e - 4) * 9; const q = GY.YR, i = Math.min(3, Math.max(0, Math.floor(e))); return q[i] + (q[i + 1] - q[i]) * (e - i) };
/* 某個 e 時的長成程度 0–1：在 a 之前 RAMP 開始長、到 a 長滿；過了 b 開始縮 */
GY.grow = (e, a, b) => { const c = v => Math.max(0, Math.min(1, v)), k = c((e - a + GY.RAMP) / GY.RAMP) * c((b + GY.RAMP - e) / GY.RAMP); return k * k * (3 - 2 * k) };
GY.rand = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
GY.col = h => new T.Color(h).convertSRGBToLinear();
GY.pick = (r, a) => a[Math.floor(r() * a.length)];
/* 材質：單一低多邊形材質，顏色放在頂點。uN＝夜燈亮度，頂點第三個值 g 是這個面夜裡有多亮 */
GY.uN = { value: 0 };
/* 換年代時房子在原位由下往上一段一段蓋出來，不從地底升起（Sean 2026/12/30：「時代切換時房子不要拔地而起」「看房子大小分成幾段出現，像蓋房一樣」）；拆除反過來，由上往下。
   分段線在 2.5、6、11、18、28、42、62、90、130、186、265 m：平房 1–2 段、五層樓 4 段、百米大樓 9 段。每段直接出現，不用半透明，錄影才不會有雜點，前後遮擋也不會錯。
   uE.w＝整個過程佔多少 e，GY.fade 依年代走多快換算成約 2.6 秒；年代停下來就收成 0，畫面上只會有完整的房子。
   消失值加 80、加 40 的（同一棟換樣子、換招牌）維持原本很短的過渡，不會看起來像拆掉重蓋。
   uE.r＝上次停下來的 e：那時已經蓋好或拆完的不會因為又開始走而重來一次，還沒開始的從那裡算起。
   gyF(離出現或消失中點多遠, 最長佔多少 e) → 進度 0–1；vGk＝(出現, 還在) 的進度；vGh＝離地幾公尺；gyS(進度)＝這個高度的那一段蓋好了沒 */
GY.FV = 'uniform float uW,uR;varying vec2 vGk;varying float vGh;float gyF(float d,float m){d+=1e-5;float w=clamp(uW,1e-5,m),D=uE-uR;if(D>=0.)return d>=D?1.:clamp(min(d+w*.5,D)/w,0.,1.);return d<D?0.:1.-clamp(min(w*.5-d,-D)/w,0.,1.);}\n';
GY.FF = 'varying vec2 vGk;varying float vGh;bool gyS(float t){return t>=.05+min(floor(log2(1.+max(vGh-.02,0.)/6.)*2.),12.)*.075;}\n';
GY.VH = '\n vGh=transformed.y;\n#ifdef USE_INSTANCING\n vGh=vGh*length(instanceMatrix[1].xyz)+instanceMatrix[3].y;\n#endif\n';
GY.CUT = 'if(!gyS(min(vGk.x,vGk.y)))discard;';   /* 背景大樓改用 js/fc-skin.js 的 bld()，依工法分階段 */
GY.dis = (s, uE, cut = GY.CUT) => { s.uniforms.uE = uE; s.uniforms.uW = uE.w; s.uniforms.uR = uE.r; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GY.FV); s.fragmentShader = GY.FF + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n {${cut}}`) };
/* 每格更新一次；回傳 true＝還在蓋，陰影要跟著重算 */
GY.fade = (uE, dt) => { const w = uE.w, e = uE.value, d = uE.was == null ? 0 : Math.abs(e - uE.was); if (uE.was == null) { w.value = 0; uE.r.value = e } uE.was = e; if (!(dt > 0)) return false; const g = Math.min(GY.RAMP, d / dt * 2.6), a = w.value; w.value = a + (g - a) * Math.min(1, dt * (g > a ? 14 : 6)); if (w.value < 5e-4 && g < w.value) w.value = 0; if (!w.value) uE.r.value = e; return w.value !== a };
GY.patch = (m, uE = GY.uE) => { m.onBeforeCompile = s => { GY.dis(s, uE); s.uniforms.uN = GY.uN; s.vertexShader = 'attribute vec3 aE;uniform float uE;varying float vGy;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 {float ss=step(60.,aE.y),fs=step(20.,aE.y)*(1.-ss),ye=aE.y-fs*40.-ss*80.,rp=ss>.5?.002:fs>.5?.012:abs(ye-8.)<.1?.05:${GY.RAMP},rq=ss>.5?.002:fs>.5?.012:${GY.RAMP},wm=ss>.5?.002:fs>.5?.012:.28;vGk=vec2(gyF(uE-aE.x+rp*.5,wm),1.-gyF(uE-ye-rq*.5,wm));vGy=aE.z;${GY.VH}if(min(vGk.x,vGk.y)<.003)transformed=vec3(0.,-60.,0.);}`); if (s.fragmentShader.includes('#include <emissivemap_fragment>')) s.fragmentShader = 'uniform float uN;varying float vGy;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vGy*uN*vec3(1.,.6,.26)*(.35+vColor.rgb);') }; m.customProgramCacheKey = () => 'gy' + m.type; return m };
/* 每個地點有自己的年代刻度（GY.uE、FC.uE），所以材質各一份；網格放進哪個地點的 root 或 today，就用那個地點的材質 */
GY.kit = N => { N.mat = GY.patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: T.DoubleSide }), N.uE); N.depth = GY.patch(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }), N.uE); N.root.userData.N = N.today.userData.N = N }; GY.kit(GY);

/* 貴陽街中心線（現在的門牌與兩側建物量出來的）；清代沿用同一條線，方便古今同鏡頭 */
GY.CL = [[-207, 7], [-177, 9], [-115, 9.7], [-83, 6.5], [-45, 3], [-15, 0], [25, -3.5], [55, -5.5], [105, -7.5], [155, -10.5], [183, -9], [212, 5], [255, 13.5], [305, 21], [355, 29], [415, 39]];
GY.zc = x => { const c = GY.CL; for (let i = 0; i < c.length - 1; i++) if (x <= c[i + 1][0]) { const t = (x - c[i][0]) / (c[i + 1][0] - c[i][0]), a = c[i][1], b = c[i + 1][1]; return a + (b - a) * t } return c[c.length - 1][1] };
/* 1908 以前的窄巷略有彎折（示意）；市區改正後取直 */
GY.zo = x => GY.zc(x) + (x < 196 && x > -190 ? 1.7 * Math.sin(x / 33) + .8 * Math.sin(x / 14 + 1) : 0) * Math.max(0, Math.min(1, (196 - x) / 30, (x + 190) / 30));
/* 清代河岸：今環河南路外緣；往北接到今天的水邊 */
GY.BANK = [[-1100, 1500], [-820, 880], [-660, 632], [-363, 262], [-291, 180], [-262, 108], [-214, 6], [-168, -48], [14, -205], [52, -300], [92, -424], [145, -550], [245, -650], [335, -750], [520, -980], [760, -1300]];
/* 點到河岸的距離，河面側為正 */
GY.bankD = (x, z) => { const b = GY.BANK; let d = 1e9, g = 1; for (let i = 0; i < b.length - 1; i++) { const [ax, az] = b[i], [bx, bz] = b[i + 1], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), q = Math.hypot(x - ax - dx * t, z - az - dz * t); if (q < d) { d = q; g = dx * (z - az) - dz * (x - ax) < 0 ? 1 : -1 } } return d * g };

/* 近代大樓：每塊輪廓先是低矮房子，到完工年換成實際高度。完工年查得到的照 data/cityyr.js；查不到的，16 m 以下當 1950–70 年代陸續蓋的，更高的照同一帶同高度房子的完工年分布抽（示意）。
   low(高)＝畫低矮房子；回傳實際高度那一塊的 E。消失值 8＝完工前約 3 年換成大樓（其他東西約 16 年）；消失值加 40＝出現和消失都在約 1.5 年內（js/fc-west.js） */
GY.YQ = { fc: [[22, 1965, 1970, 1976, 1983], [30, 1972, 1978, 1982, 1988], [45, 1973, 1977, 1984, 1994], [70, 1981, 1997, 2003, 2012], [999, 1990, 1994, 1995, 2000]], wh: [[22, 1971, 1974, 1978, 1984], [30, 1979, 1982, 1985, 1989], [45, 1983, 1987, 1993, 2007], [70, 2004, 2007, 2012, 2017], [999, 2014, 2017, 2017, 2020]] };
GY.yrs = k => { const s = typeof CITYYR !== 'undefined' && CITYYR[k] ? atob(CITYYR[k]) : ''; return i => { const v = s.charCodeAt(i) || 0; return v ? 1900 + v : 0 } };
GY.built = (N, k, y, h, r, B, low) => { const a = 3.42 + r() * .18, u = r() * 3, w = r(); if (!y) { if (h <= 16) return [a, 49]; const q = GY.YQ[k].find(q => h <= q[0]), i = Math.min(2, Math.floor(u)); y = q[1 + i] + (q[2 + i] - q[1 + i]) * (u - i) } const b = N.e(y); if (y > 1955 && h > 9) { B.E = [Math.min(a, b), b + 40]; low(4 + w * 5) } return [b, 48] };

/* ---------- 合併網格：this.E＝目前這批東西的 [出現, 消失]，this.g＝夜燈亮度 ---------- */
GY.Batch = class {
  constructor() { this.p = []; this.n = []; this.c = []; this.e = []; this.i = []; this.E = [-9, 9]; this.g = 0 }
  put(P, col) {
    const [a, b, c] = P, e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], L = Math.hypot(...n); if (L < 1e-7) { if (P.length === 4) this.put([a, c, P[3]], col); return }
    const k = this.p.length / 3; for (const v of P) { this.p.push(v[0], v[1], v[2]); this.n.push(n[0] / L * 127, n[1] / L * 127, n[2] / L * 127); this.c.push(Math.min(255, col.r * 255), Math.min(255, col.g * 255), Math.min(255, col.b * 255)); this.e.push(this.E[0], this.E[1], this.g) } this.i.push(k, k + 1, k + 2); if (P.length === 4) this.i.push(k, k + 2, k + 3)
  }
  tri(a, b, c, col) { this.put([a, b, c], col) }
  quad(a, b, c, d, col) { this.put([a, b, c, d], col) }
  /* 以 f 為座標系的方塊：u 沿街、v 往屋內；y 為底 */
  box(f, u, v, y, lu, lv, h, col, top = col) { const P = (a, b, e) => f(u + a * lu / 2, y + e * h, v + b * lv / 2), p = [P(-1, -1, 0), P(1, -1, 0), P(1, 1, 0), P(-1, 1, 0), P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1)]; for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) this.quad(p[i], p[j], p[j + 4], p[i + 4], col); this.quad(p[4], p[5], p[6], p[7], top); if (y > 1) this.quad(p[0], p[1], p[2], p[3], col) }
  poly(pts, y, col) { for (const t of T.ShapeUtils.triangulateShape(pts.map(p => new T.Vector2(p[0], p[1])), [])) this.tri(...t.map(i => [pts[i][0], y, pts[i][1]]), col) }
  prism(pts, y, h, col, top) { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; this.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]], col) } this.poly(pts, y + h, top || col) }
  cyl(f, u, v, y, r0, r1, h, col, n = 6) { for (let i = 0; i < n; i++) { const A = i / n * 6.2832, B = (i + 1) / n * 6.2832, P = (t, r, k) => f(u + Math.cos(t) * r, y + k, v + Math.sin(t) * r); this.quad(P(A, r0, 0), P(B, r0, 0), P(B, r1, h), P(A, r1, h), col); if (r1 > .02) this.tri(P(A, r1, h), P(B, r1, h), f(u, y + h, v), col) } }
  /* 同一份網格可以放進多個場景 */
  done(sets, cast = true) {
    const g = new T.BufferGeometry(), A = (n, a, z) => g.setAttribute(n, new T.BufferAttribute(a, 3, z)); A('position', new Float32Array(this.p)); A('normal', new Int8Array(this.n), true); A('color', new Uint8Array(this.c), true); A('aE', new Float32Array(this.e)); g.setIndex(new T.BufferAttribute(new Uint32Array(this.i), 1)); g.computeBoundingSphere(); GY.nv = (GY.nv || 0) + this.p.length / 3; this.p = []; this.n = []; this.c = []; this.e = []; this.i = [];   /* 組裝用的陣列比成品大好幾倍，會被其他函式的閉包留住，用完就清掉 */
    return sets.map(s => { const N = s.userData.N, q = new T.Mesh(g, N.mat); q.castShadow = cast; q.receiveShadow = true; q.customDepthMaterial = N.depth; s.add(q); return q })
  }
};
/* 座標系：原點 (x,z)，u 方向角 a（弧度，0＝往東），v＝u 右轉 90°（flip 時左轉） */
GY.frame = (x, z, a, flip) => { const c = Math.cos(a), s = Math.sin(a), k = flip ? -1 : 1; return (u, y, v) => [x + c * u - s * v * k, y, z + s * u + c * v * k] };
GY.world = (x, y, z) => [x, y, z];


/* ---------- 屋頂 ---------- */
/* 硬山：u0..u1 沿脊、v0 前簷、vr 屋脊、v1 後簷；lift＝兩端起翹；tail＝燕尾長度 */
GY.gable = (B, f, u0, u1, v0, vr, v1, ye, yr, col, { lift = 0, ridge = GY.col('#d9cfbd'), rh = .26, n = 1, back = ye, tail = 0 } = {}) => {
  const uc = (u0 + u1) / 2, hw = (u1 - u0) / 2, L = u => lift * Math.pow(Math.abs(u - uc) / hw, 3), S = lift ? 2 : 1, prof = (t, e) => e + (yr - e) * (S > 1 ? t * .8 + t * t * .2 : t), dk = col.clone().multiplyScalar(.8);
  for (let i = 0; i < n; i++) {
    const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n;
    for (const [vv, e] of [[v0, ye], [v1, back]]) { for (let s = 0; s < S; s++) { const t = s / S, q = (s + 1) / S, V = k => vv + (vr - vv) * k; B.quad(f(a, prof(t, e) + L(a), V(t)), f(b, prof(t, e) + L(b), V(t)), f(b, prof(q, e) + L(b), V(q)), f(a, prof(q, e) + L(a), V(q)), i & 1 ? dk : col) } B.quad(f(a, e - .16 + L(a), vv), f(b, e - .16 + L(b), vv), f(b, e + L(b), vv), f(a, e + L(a), vv), dk) }
    if (rh) { const y = yr - .04; for (const s of [-.12, .12]) B.quad(f(a, y + L(a), vr + s), f(b, y + L(b), vr + s), f(b, y + rh + L(b), vr + s), f(a, y + rh + L(a), vr + s), ridge); B.quad(f(a, y + rh + L(a), vr - .12), f(b, y + rh + L(b), vr - .12), f(b, y + rh + L(b), vr + .12), f(a, y + rh + L(a), vr + .12), ridge) }
  }
  if (tail) for (const s of [-1, 1]) { const u = s < 0 ? u0 : u1, y = yr + L(u); for (const d of [-.2, .2]) for (let k = 0; k < 3; k++) { const A = k / 3, C = (k + 1) / 3, P = (t, h) => f(u + s * t * tail, y + t * t * tail * .8 + h * (1 - t * .8), vr + d * (1 + t)); B.quad(P(A, 0), P(C, 0), P(C, rh), P(A, rh), ridge) } }
};
/* 四坡（歇山、重簷用）：a,b 簷半寬 → ra,rb 上緣半寬，屋角起翹 */
GY.hip = (B, f, uc, vc, y, a, b, ra, rb, H, lift, col, ridge = GY.col('#d3c3a8')) => {
  const N = 4, S = 3, R = [], m = 4 * N; for (let s = 0; s <= S; s++) { const t = s / S, A = a + (ra - a) * t, D = b + (rb - b) * t, P = [[1, -1], [1, 1], [-1, 1], [-1, -1]], r = []; for (let e = 0; e < 4; e++) for (let k = 0; k < N; k++) { const g = k / N, p = P[e], q = P[(e + 1) % 4], w = Math.pow(Math.abs(2 * g - 1), 3) * (1 - t) ** 2; r.push([uc + (p[0] + (q[0] - p[0]) * g) * A * (1 + .04 * w), y + H * (.5 * t + .5 * t * t) + lift * w, vc + (p[1] + (q[1] - p[1]) * g) * D * (1 + .04 * w)]) } R.push(r) }
  const g = p => f(p[0], p[1], p[2]), dk = col.clone().multiplyScalar(.8); for (let k = 0; k < m; k++) { const j = (k + 1) % m; for (let s = 0; s < S; s++) B.quad(g(R[s][k]), g(R[s][j]), g(R[s + 1][j]), g(R[s + 1][k]), k & 1 ? dk : col); const p = R[0][k], q = R[0][j]; B.quad(f(p[0], p[1] - .25, p[2]), f(q[0], q[1] - .25, q[2]), g(q), g(p), dk) }
  for (let e = 0; e < 4; e++) for (let s = 0; s < S; s++) { const p = R[s][e * N], q = R[s + 1][e * N]; B.quad(f(p[0], p[1], p[2]), f(q[0], q[1], q[2]), f(q[0], q[1] + .3, q[2]), f(p[0], p[1] + .3, p[2]), ridge) }
};

/* ---------- 重複物件（樹、船）用 InstancedMesh；每個實例帶自己的 [出現, 消失] ---------- */
GY.inst = (geo, list, sets) => { const n = list.length, o = new T.Object3D(), E = new Float32Array(n * 3), g = geo.clone(), M = []; list.forEach((q, i) => { E[i * 3] = q.E[0]; E[i * 3 + 1] = q.E[1]; o.position.set(q.x, q.y || 0, q.z); o.rotation.set(0, q.a || 0, 0); o.scale.set(q.s, q.sy || q.s, q.s); o.updateMatrix(); M.push(o.matrix.clone()) }); g.setAttribute('aE', new T.InstancedBufferAttribute(E, 3)); GY.sphere(g, M); return sets.map(s => { const N = s.userData.N, m = new T.InstancedMesh(g, N.mat, n); M.forEach((q, i) => m.setMatrixAt(i, q)); m.castShadow = true; m.receiveShadow = true; m.customDepthMaterial = N.depth; m.frustumCulled = n > 20; s.add(m); return m }) };
/* 整批副本的外接球：不在畫面裡就整批不畫（會動的船和自行車數量少，不裁切） */
GY.sphere = (g, M) => { g.computeBoundingSphere(); const q = g.boundingSphere, b = new T.Box3(), v = new T.Vector3(), t = new T.Sphere(); let R = 0; for (const m of M) { t.copy(q).applyMatrix4(m); b.expandByPoint(v.copy(t.center)); R = Math.max(R, t.radius) } if (M.length) { b.getBoundingSphere(q); q.radius += R } };
/* 把一批畫好的面變成可重複使用的幾何 */
GY.geo = fn => { const B = new GY.Batch(); fn(B, (u, y, v) => [u, y, v]); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(B.n), 3, true)); g.setAttribute('color', new T.BufferAttribute(new Uint8Array(B.c), 3, true)); g.setIndex(B.i); return g };
GY.TREE = (c, tall) => GY.geo((B, f) => { const G = GY.col(c), r = GY.rand(tall ? 5 : 9); B.cyl(f, 0, 0, 0, .05, .035, .5, GY.col('#5b4a3a'), 5); for (const [x, y, z, q] of tall ? [[0, .62, 0, .2], [.07, .82, .05, .15], [-.08, .45, .06, .14]] : [[0, .72, 0, .27], [.2, .58, .08, .2], [-.17, .6, .14, .2], [.02, .56, -.2, .19]]) { const k = 6, R = [[0, 1], [.75, .55], [.95, -.1], [.5, -.75]].map(([a, h]) => Array.from({ length: k }, (_, i) => { const t = i / k * 6.283, e = q * a * (.88 + r() * .24); return [x + Math.cos(t) * e, y + h * q, z + Math.sin(t) * e] })); for (let j = 0; j < 3; j++) for (let i = 0; i < k; i++) B.quad(R[j][i], R[j][(i + 1) % k], R[j + 1][(i + 1) % k], R[j + 1][i], G.clone().multiplyScalar(1.2 - j * .28)) } });
