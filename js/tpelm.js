/* ---------- 台北地標細緻模型（Sean 2026/12/23）：台北 101、中正紀念堂、兩廳院、自由廣場門、總統府 ----------
   位置、朝向、平面尺寸、樓高：OpenStreetMap 輪廓（Overture 2026-12-16）；外觀比例與顏色照維基共享資源、總統府網站的實景照目測。
   先於 surroundings.js 載入，只定義函式，由 surroundings.js 在原本的位置呼叫 */
const TPELM = (() => {
  const C = h => JNF.col(h);
  /* 區域座標：u＝正面朝向（方位 az）、v＝正面的右手邊、y＝高 */
  function kit(lat, lon, az) {
    const [X, Z] = GEO(lat, lon), a = az * Math.PI / 180, U = [Math.sin(a), -Math.cos(a)], V = [Math.cos(a), Math.sin(a)], o = { pos: [], nor: [], col: [], uv: [] };
    const W = (u, y, v) => [X + U[0] * u + V[0] * v, y, Z + U[1] * u + V[1] * v];
    const tri = (p, q, r, c, up) => {   /* up：這一面應該朝向的參考方向（區域座標） */
      const A = W(...p), B = W(...q), D = W(...r), e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [D[0] - A[0], D[1] - A[1], D[2] - A[2]]; let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const L = Math.hypot(...n); if (L < 1e-6) return; n = n.map(k => k / L);
      const g = W(...up), O = W(0, 0, 0), s = n[0] * (g[0] - O[0]) + n[1] * (g[1] - O[1]) + n[2] * (g[2] - O[2]) < 0; if (s) n = n.map(k => -k);
      for (const k of s ? [A, D, B] : [A, B, D]) { o.pos.push(...k); o.nor.push(...n); o.col.push(c.r, c.g, c.b) }
    };
    const box = (u, v, y, lu, lv, h, c) => { const p = W(u, y + h / 2, v); JNF.obox(o, p[0], p[1], p[2], U[0], U[1], lu, h, lv, c) };
    /* 放樣：rings＝[[ [u,y,v]… ]…]，各圈點數相同；cap＝蓋住最上面 */
    const loft = (rings, c, cap) => {
      /* 牆的外側照繞行方向判斷（有號面積），凹形平面的內凹牆才不會判反 */
      const n = rings[0].length, ar = r => r.reduce((s, p, k) => { const q = r[(k + 1) % n]; return s + p[0] * q[2] - q[0] * p[2] }, 0);
      for (let i = 0; i < rings.length - 1; i++) { const a0 = ar(rings[i]), a1 = ar(rings[i + 1]), w = (Math.abs(a0) > Math.abs(a1) ? a0 : a1) < 0 ? -1 : 1;
        for (let k = 0; k < n; k++) { const j = (k + 1) % n, A = rings[i][k], B = rings[i][j], D = rings[i + 1][k], E = rings[i + 1][j], bt = Math.hypot(B[0] - A[0], B[2] - A[2]) > 1e-4, p = bt ? A : D, q = bt ? B : E, up = [(q[2] - p[2]) * w, 0, -(q[0] - p[0]) * w]; const run = Math.hypot(A[0] - D[0], A[2] - D[2]), rise = D[1] - A[1]; if (run > Math.abs(rise) * .2) up[1] = Math.sign(rise || 1) * Math.hypot(up[0], up[2]) * run / Math.max(.5, Math.abs(rise)); tri(A, B, D, c, up); tri(B, E, D, c, up) } }
      if (cap) { const r = rings[rings.length - 1]; for (const t of T.ShapeUtils.triangulateShape(r.map(p => new T.Vector2(p[0], p[2])), [])) tri(r[t[0]], r[t[1]], r[t[2]], c, [0, 1, 0]) }
    };
    const rect = (a, b, y, cu = 0, cv = 0) => [[cu + a, y, cv - b], [cu + a, y, cv + b], [cu - a, y, cv + b], [cu - a, y, cv - b]];
    const fr = (cu, cv, y, a0, b0, a1, b1, h, c, cap = true) => loft([rect(a0, b0, y, cu, cv), rect(a1, b1, y + h, cu, cv)], c, cap);
    /* 中式屋面：凹曲線、屋角起翹。a,b＝屋簷半寬；ra,rb＝上緣半寬 */
    const roof = (cu, cv, y, a, b, ra, rb, H, lift, c, cEdge) => {
      const N = 5, S = 6, R = []; for (let s = 0; s <= S; s++) { const t = s / S, A = a + (ra - a) * t, Bb = b + (rb - b) * t, r = []; const P = [[1, -1], [1, 1], [-1, 1], [-1, -1]]; for (let e = 0; e < 4; e++) for (let k = 0; k < N; k++) { const f = k / N, p = P[e], q = P[(e + 1) % 4], w = Math.pow(Math.abs(2 * f - 1), 4) * (1 - t) * (1 - t); r.push([cu + (p[0] + (q[0] - p[0]) * f) * A * (1 + .03 * w), y + H * (.5 * t + .5 * t * t) + lift * w, cv + (p[1] + (q[1] - p[1]) * f) * Bb * (1 + .03 * w)]) } R.push(r) }
      loft(R, c, ra > 1 && rb > 1); if (cEdge) loft([R[0].map(p => [cu + (p[0] - cu) * .985, p[1] - 1, cv + (p[2] - cv) * .985]), R[0]], cEdge)
    };
    const mesh = m => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(o.nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(o.col, 3)); freeArr(o.pos, o.nor, o.col, o.uv); const q = new T.Mesh(g, m); S.add(q); return q };
    return { o, W, tri, box, loft, rect, fr, roof, mesh, X, Z }
  }
  /* 夜間打燈：材質本身依頂點顏色發亮（uG 由夜景開關控制） */
  /* 局部打燈：K＝kit，f(u,y,v,c)＝這個頂點有多亮（區域座標、頂點顏色）；只有燈照到的地方亮，屋頂維持暗 */
  const glowMat = (K, f, tint, ph = [1, .6, 0]) => { const p = K.o.pos, c = K.o.col, n = p.length / 3, a = new Float32Array(n), [ux, , uz] = K.W(1, 0, 0), [vx, , vz] = K.W(0, 0, 1), U = [ux - K.X, uz - K.Z], V = [vx - K.X, vz - K.Z]; for (let i = 0; i < n; i++) { const x = p[i * 3] - K.X, z = p[i * 3 + 2] - K.Z; a[i] = f(x * U[0] + z * U[1], p[i * 3 + 1], x * V[0] + z * V[1], [c[i * 3], c[i * 3 + 1], c[i * 3 + 2]]) }
    const u = { value: 0 }, t = new T.Color(tint).convertSRGBToLinear(), m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 }); m.onBeforeCompile = s => { s.uniforms.uG = u; s.uniforms.uTn = { value: t }; s.vertexShader = 'attribute float aG;varying float vG;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vG=aG;'); s.fragmentShader = 'uniform float uG;uniform vec3 uTn;varying float vG;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=(vColor*.8+.2)*uTn*vG*uG;') }; m.customProgramCacheKey = () => 'tpglow';
    let e = 0; const en = { get emissiveIntensity() { return e }, set emissiveIntensity(v) { e = v; u.value = v / .75 } }; nightMats.push(en); NP.dim(en, ph); dimN(m, .5); const o = K.mesh(m); o.geometry.setAttribute('aG', new T.BufferAttribute(a, 1)); return o };
  const litMat = (k, tint = 0xffdfae, ph = [1, .6, 0]) => { const u = { value: 0 }, t = new T.Color(tint).convertSRGBToLinear(), m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 }); m.onBeforeCompile = s => { s.uniforms.uG = u; s.uniforms.uTn = { value: t }; s.fragmentShader = 'uniform float uG;uniform vec3 uTn;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vColor*uTn*uG;') }; m.customProgramCacheKey = () => 'tpelm'; let e = 0; const en = { get emissiveIntensity() { return e }, set emissiveIntensity(v) { e = v; u.value = v / .75 * k } }; nightMats.push(en); NP.dim(en, ph); return m };

  let hallAt = null;
  /* 中正紀念堂：三層白色台基 14.5 m、斜牆主體到 38.5 m、藍色八角重簷頂，總高 70 m；正面朝西北西（298°） */
  function cks() {
    const K = kit(25.03464, 121.52182, 298.2), W = C('#eeece6'), W2 = C('#dcd9d1'), Bl = C('#24418f'), Bd = C('#1b2f68'), Go = C('#c9973c'), Dk = C('#3a3632');
    const D = kit(25.03464, 121.52182, 298.2), Gd = C('#8b8984'), Sg = C('#a39a8d'), S2 = C('#958c7f');   /* D：走遠時才畫的簡化版（實心矮牆、拱門的深色片） */
    /* 三層平台：白石台身、灰石板地面。欄杆靠近才畫細的（js/cksdeck.js），遠看是實心矮牆 */
    [[62, 0, 5], [52, 5, 5], [42.5, 10, 4.5]].forEach(([a, y, h], i) => { K.box(0, 0, y, a * 2, a * 2, h, W2); K.box(0, 0, y + h - .5, a * 2 + .5, a * 2 + .5, .5, W); K.box(0, 0, y + h, a * 2 - .9, a * 2 - .9, .05, Gd); D.box(.4 - a, 0, y + h, .7, a * 2, 1.2, W);
      for (const s of [-1, 1]) { D.box(a - .4, s * (a + 18.6) / 2, y + h, .7, a - 18.6, 1.2, W); for (const t of [-1, 1]) D.box(t * (a + 7.6) / 2, s * (a - .4), y + h, a - 7.6, .7, 1.2, W) } });
    /* 階梯：正面和左右兩側（大忠門、大孝門）各三段、每段 28 階，共 84 階；每段之間的平台接到那一層，三層都走得到。
       正面較寬，中央是白色御路（照 Sean 2027/1/1 的照片）。平台寬與踏面深是推估 */
    const FL = [[42.5, 14.5, 10], [52.9, 10, 5], [63.3, 5, 0]], TR = .285, RUN = 28 * TR;
    for (const [dir, hw] of [['u', 18], ['r', 7], ['l', 7]]) {
      const at = (d, e, y) => dir === 'u' ? [d, y, e] : dir === 'r' ? [e, y, d] : [-e, y, -d], bx = (d, e, y, ld, le, h, c) => dir === 'u' ? K.box(d, e, y, ld, le, h, c) : K.box(dir === 'r' ? e : -e, dir === 'r' ? d : -d, y, le, ld, h, c);
      for (const [d, y1, y0] of FL) { for (let i = 0; i < 28; i++) bx(d + (i + .5) * TR, 0, 0, TR + .002, hw * 2, y1 - (y1 - y0) * (i + 1) / 28 + .06, i % 2 ? S2 : Sg); if (y0) bx((d + RUN + d + 10.4) / 2, 0, 0, 10.4 - RUN, hw * 2, y0 + .06, Sg);
        for (const s of [-1, 1]) { const e0 = s * (hw + .05), e1 = s * (hw + .75), q = (d0, h0, d1, h1, lo) => { const P = [e0, e1].map(e => [at(d0, e, lo), at(d1, e, lo), at(d1, e, h1), at(d0, e, h0)]), n = at(0, s, 0), o = at(0, 0, 0), m = n.map((k, i) => k - o[i]); K.tri(P[1][0], P[1][1], P[1][2], W, m); K.tri(P[1][0], P[1][2], P[1][3], W, m); const w = m.map(k => -k); K.tri(P[0][0], P[0][1], P[0][2], W, w); K.tri(P[0][0], P[0][2], P[0][3], W, w); K.tri(P[0][3], P[0][2], P[1][2], W, [0, 1, 0]); K.tri(P[0][3], P[1][2], P[1][3], W, [0, 1, 0]); const f = at(1, 0, 0).map((k, i) => k - o[i]); K.tri(P[0][1], P[1][1], P[1][2], W, f); K.tri(P[0][1], P[1][2], P[0][2], W, f) };
          q(d, y1 + .3, d + RUN, y0 + .3, 0) }
        if (dir === 'u') { const q = [[d - .1, y1 + .16], [d + RUN + .1, y0 + .16]], P = [-7.5, 7.5].map(e => q.map(([a, y]) => at(a, e, y))); K.tri(P[0][0], P[0][1], P[1][1], W, [0, 1, 0]); K.tri(P[0][0], P[1][1], P[1][0], W, [0, 1, 0]); for (const s of [0, 1]) { const A = P[s]; K.tri(A[0], A[1], [A[1][0], A[1][1] - .5, A[1][2]], W, [0, 0, s ? 1 : -1]); K.tri(A[0], [A[1][0], A[1][1] - .5, A[1][2]], [A[0][0], A[0][1] - .5, A[0][2]], W, [0, 0, s ? 1 : -1]) } if (y0) bx(d + RUN + 1.2, 0, y0, 10.4 - RUN, 15, .17, W) } }
    }
    /* 主體的斜牆：正面開一個真的拱門（寬 10.4 m、高 17.7 m），其他三面整片 */
    { const A = K.rect(24, 24, 14.5), B = K.rect(21.4, 21.4, 38.5); for (let k = 1; k < 4; k++) { const j = (k + 1) % 4, n = [A[k][0] + A[j][0], 0, A[k][2] + A[j][2]]; K.tri(A[k], A[j], B[k], W, n); K.tri(A[j], B[j], B[k], W, n) }
      const f = y => 24 - (y - 14.5) * 2.6 / 24, sh = new T.Shape([[-24, 14.5], [-5.2, 14.5], ...Array.from({ length: 21 }, (_, i) => { const a = Math.PI * (1 - i / 20); return [Math.cos(a) * 5.2, 27 + Math.sin(a) * 5.2] }), [5.2, 14.5], [24, 14.5], [21.4, 38.5], [-21.4, 38.5]].map(q => new T.Vector2(...q))), P = sh.getPoints().filter((q, i, a) => !i || q.distanceTo(a[i - 1]) > 1e-4); if (P[0].distanceTo(P[P.length - 1]) < 1e-4) P.pop();
      for (const t of T.ShapeUtils.triangulateShape(P, [])) K.tri(...t.map(i => [f(P[i].y), P[i].y, P[i].x]), W, [1, 0, 0]) }
    /* 四角外凸：朝殿內的兩面只做到主體牆，不伸進殿裡 */
    for (const s of [-1, 1]) for (const t of [-1, 1]) { const q = (a, b, i) => [s * a, i ? 38.5 : 14.5, t * b], R0 = [27, 15.5, 23.9], R1 = [23, 15, 21.3], f = (a, b, n) => { const P = [[...a, 0], [...b, 0], [...b, 1], [...a, 1]].map(([x, z, i]) => q((i ? R1 : R0)[x], (i ? R1 : R0)[z], i)); K.tri(P[0], P[1], P[2], W, n); K.tri(P[0], P[2], P[3], W, n) };
      f([0, 1], [0, 0], [s, 0, 0]); f([1, 0], [0, 0], [0, 0, t]); f([2, 1], [0, 1], [0, 0, -t]); f([1, 2], [1, 0], [-s, 0, 0]); const c = [q(23, 15, 1), q(23, 23, 1), q(15, 23, 1), q(15, 15, 1)]; K.tri(c[0], c[1], c[2], W, [0, 1, 0]); K.tri(c[0], c[2], c[3], W, [0, 1, 0]) }
    /* 走遠時拱門用一片深色蓋著；靠近才載入殿內（js/ckshall.js），載好就收起來 */
    { const r = [[5.2, 14.5]]; for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; r.push([Math.cos(a) * 5.2, 27 + Math.sin(a) * 5.2]) } r.push([-5.2, 14.5]); for (let i = 0; i < r.length; i++) { const q = r[(i + 1) % r.length]; D.tri([25.5, 24, 0], [25.5, r[i][1], r[i][0]], [25.5, q[1], q[0]], Dk, [1, 0, 0]) }
      /* 門框：比主體牆凸出，兩旁是大柱，柱腳外擴（照 Sean 2027/1/1 的照片；尺寸從照片比例推估） */
      const P = [[-8.7, 14.5], ...r.slice().reverse(), [8.7, 14.5], [8.7, 33.4], [-8.7, 33.4]].map(q => new T.Vector2(...q)); for (const t of T.ShapeUtils.triangulateShape(P, [])) K.tri(...t.map(i => [25.8, P[i].y, P[i].x]), W, [1, 0, 0]);
      for (const s of [-1, 1]) { const q = [[22, 14.5], [25.8, 14.5], [25.8, 33.4], [22, 33.4]].map(([u, y]) => [u, y, s * 8.7]); K.tri(q[0], q[1], q[2], W, [0, 0, s]); K.tri(q[0], q[2], q[3], W, [0, 0, s]); K.fr(24.7, s * 7.1, 14.5, 3.2, 2.75, 3.1, 2.6, .45, W, true); K.fr(24.7, s * 7.1, 14.95, 2.9, 2.45, 2.35, 2, 1.1, W); K.box(24.7, s * 7.1, 16, 4.4, 3.8, 1, W2); K.fr(24.7, s * 7.1, 17, 2.2, 1.9, 2.75, 2.35, .6, W); K.box(24.7, s * 7.1, 17.6, 5.6, 4.8, .5, W) }
      K.tri([21.5, 33.4, -8.7], [25.8, 33.4, -8.7], [25.8, 33.4, 8.7], W, [0, 1, 0]); K.tri([21.5, 33.4, -8.7], [25.8, 33.4, 8.7], [21.5, 33.4, 8.7], W, [0, 1, 0]) }
    K.box(22.4, 0, 34, .8, 4.6, 3.2, Go);
    /* 八角屋頂 */
    const oct = (R, y, lift = 0) => { const r = [], v = k => { const a = (k + .5) * Math.PI / 4; return [Math.cos(a) * R, Math.sin(a) * R] }; for (let k = 0; k < 8; k++) { const p = v(k), q = v(k + 1); for (let j = 0; j < 4; j++) { const f = j / 4, w = Math.pow(Math.abs(2 * f - 1), 3), e = 1 + .03 * w * (lift ? 1 : 0); r.push([(p[0] + (q[0] - p[0]) * f) * e, y + lift * w, (p[1] + (q[1] - p[1]) * f) * e]) } } return r };
    /* 簷下：白色的斗栱與簷板，從階梯往上看得到（照 Sean 2027/1/1 的照片） */
    const eave = (r0, y0, r1, r2, y1, lift) => { const A = [oct(r0, y0), oct(r1, y1), oct(r2, y1, lift)]; A.slice(1).forEach((b, i) => { const a = A[i]; for (let k = 0; k < 32; k++) { const j = (k + 1) % 32, n = [a[k][0], -40, a[k][2]]; K.tri(a[k], a[j], b[k], i ? W2 : W, n); K.tri(a[j], b[j], b[k], i ? W2 : W, n) } });
      for (let k = 0; k < 8; k++) { const m = (k + 1) * Math.PI / 4, c = Math.cos(m), d = Math.sin(m), L = r0 * Math.sin(Math.PI / 8); for (let i = -3; i <= 3; i++) for (let q = 0; q < 3; q++) { const e = r0 * .924 + .25 + q * (r1 - r0) * .33, w = i * L / 3.4, u = c * e - d * w, v = d * e + c * w; K.box(u, v, y0 + .1 + q * (y1 - y0) * .31, .9, .9, .34, q % 2 ? W2 : W) } } };
    K.box(0, 0, 38.5, 44.5, 44.5, 1.1, Go); eave(23, 39.4, 26, 28.4, 41, 1.6); K.loft([oct(28.4, 41, 1.6), oct(28.6, 41.8, 1.6)], Go); K.loft([oct(28.6, 41.8, 1.6), oct(24, 43.6, .7), oct(18.5, 47, 0)], Bl);
    K.loft([oct(18, 46.5), oct(18, 49.4)], C('#d8d4ca')); eave(18.4, 49.2, 24.5, 27, 51, 1.8); K.loft([oct(27, 51, 1.8), oct(27.2, 51.8, 1.8)], Go); K.loft([oct(27.2, 51.8, 1.8), oct(21, 54, .8), oct(14, 57.4, .2), oct(7.5, 61.6), oct(2.6, 66)], Bl, true);
    for (let k = 0; k < 8; k++) { const a = (k + .5) * Math.PI / 4, L = [[27.6, 53.8], [21, 55], [14, 57.8], [7.5, 62], [2.6, 66.3]]; for (let i = 0; i < 4; i++) { const w = .5, t = [-Math.sin(a) * w, Math.cos(a) * w], p = L.map(([r, y]) => [Math.cos(a) * r, y, Math.sin(a) * r]); const A = p[i], B = p[i + 1]; K.tri([A[0] + t[0], A[1], A[2] + t[1]], [A[0] - t[0], A[1], A[2] - t[1]], B, Bd, [0, 1, 0]); K.tri([A[0] - t[0], A[1], A[2] - t[1]], [B[0] - t[0], B[1], B[2] - t[1]], B, Bd, [0, 1, 0]) } }
    K.loft([oct(2.4, 65.6), oct(1.5, 67), oct(2, 68.2), oct(1.2, 69.4), oct(.2, 70)], C('#b5532c'), true);
    K.mesh(litMat(.48, 0xfff0d8)); const shut = D.mesh(litMat(.48, 0xfff0d8)), o = K.W(0, 0, 0), u = K.W(1, 0, 0), v = K.W(0, 0, 1);
    hallAt = { x: K.X, z: K.Z, U: [u[0] - o[0], u[2] - o[2]], V: [v[0] - o[0], v[2] - o[2]], az: 298.2 * Math.PI / 180, floor: 14.62, shut, g: null };
    /* 殿內：鏡頭 420 公尺內才載入、才畫 */
    let st = 0; setInterval(() => { const h = hallAt, hist = typeof TL !== 'undefined' && TL.on && TL.st.e < 3.95, near = !hist && Math.hypot(cam.position.x - h.x, cam.position.z - h.z) < 420; if (near && !st) { st = 1; const get = n => new Promise((ok, no) => { const q = document.createElement('script'); q.src = fileUrl(n); q.onload = ok; q.onerror = () => { q.remove(); no() }; document.head.appendChild(q) }); Promise.all([typeof CKSH === 'undefined' && get('js/ckshall.js'), typeof CKSD === 'undefined' && get('js/cksdeck.js')]).then(() => { const n = nightMats.length, g = CKSH.build(h); g.add(CKSD.build()); if (typeof night !== 'undefined' && night) nightMats.slice(n).forEach(m => m.emissiveIntensity = .75); S.add(g); h.g = g }, () => setTimeout(() => { st = 0 }, 8000)) } if (h.g && h.g.visible !== near || h.g && h.shut.visible === near) { h.g.visible = near; h.shut.visible = !near } }, 300);
    return { x: K.X, z: K.Z, top: 70 }
  }

  /* 兩廳院：平面為十字形台基（約 103×107 m）、紅柱迴廊、重簷黃琉璃瓦，樓高 37 m。戲劇院＝廡殿頂、音樂廳＝歇山頂 */
  function hall(lat, lon, az, xie) {
    const K = kit(lat, lon, az), W = C('#e9e6df'), R = C('#b02a22'), Y = C('#c8701f'), Yd = C('#9c5015'), G = C('#2f6d62'), Gb = C('#234f58'), In = C('#8c6a4a'), Gl = C('#39404a');
    const A = [42.7, 35.5], B = [26.8, 51.6]; for (const [a, b] of [A, B]) { K.box(0, 0, 0, a * 2, b * 2, 7, W); for (const s of [-1, 1]) { K.box(s * (a - .3), 0, 7, .5, b * 2, 1.2, W); K.box(0, s * (b - .3), 7, a * 2, .5, 1.2, W) } }
    { const p = v => [[56.2, 0, v], [42.7, 7, v], [42.7, 0, v]]; const [a, b] = [p(-10), p(10)]; K.tri(a[0], a[1], b[1], C('#c9c4b9'), [.4, 1, 0]); K.tri(a[0], b[1], b[0], C('#c9c4b9'), [.4, 1, 0]); K.tri(...a, W, [0, 0, -1]); K.tri(...b, W, [0, 0, 1]); for (const s of [-1, 1]) K.box(48.5, s * 10.6, 0, 14, 1.2, 5, W) }
    /* 外牆與紅柱 */
    K.box(0, 0, 7, 66, 54, 9.5, In); K.box(0, 0, 7, 40, 84, 9.5, In); for (const [a, b] of [[33.1, 24], [20.1, 40]]) for (const s of [-1, 1]) for (let v = -b; v <= b; v += 6) K.box(s * a, v, 8, .4, 3.8, 7, Gl);
    const col = (a, b) => { for (const s of [-1, 1]) { const n = Math.round(b * 2 / 5.6); for (let i = 0; i <= n; i++) K.box(s * a, -b + 2 * b * i / n, 7, 1.15, 1.15, 9, R); const m = Math.round(a * 2 / 5.6); for (let i = 1; i < m; i++) K.box(-a + 2 * a * i / m, s * b, 7, 1.15, 1.15, 9, R) } K.box(0, 0, 15.2, a * 2 + 1, b * 2 + 1, 1.2, R); K.box(0, 0, 16.4, a * 2 + 2.4, b * 2 + 2.4, 1.3, Gb); K.box(0, 0, 17.7, a * 2 + 4.4, b * 2 + 4.4, 1, G) };
    col(38, 31); col(22.5, 46.5);
    /* 下簷、上層牆、上簷 */
    K.roof(0, 0, 18.7, 43.5, 36.5, 25, 27, 5.4, 1.5, Y, Yd); K.roof(0, 0, 18.7, 28, 52, 20, 34, 5.4, 1.5, Y, Yd);
    K.box(0, 0, 22, 42, 66, 2.6, G); K.box(0, 0, 24.2, 47, 71, 1, Gb);
    if (!xie) { K.roof(0, 0, 25.2, 28, 40, .5, 22, 10.6, 1.7, Y, Yd); K.box(0, 0, 35.4, 1.4, 45, 1.5, Yd); for (const s of [-1, 1]) K.box(0, s * 22.4, 35.4, 1.7, 1.6, 3, Yd) }
    else { K.roof(0, 0, 25.2, 28, 40, 14, 31, 4.4, 1.7, Y, Yd); const p = v => [[14.4, 29.4, v], [0, 35.8, v], [-14.4, 29.4, v]], a = p(-31.5), b = p(31.5); K.tri(...a, C('#e8dcc4'), [0, 0, -1]); K.tri(...b, C('#e8dcc4'), [0, 0, 1]); const md = s => [s * 6.4, 31.6]; for (const s of [-1, 1]) { const e = v => [s * 14.8, 29.3, v], q = v => [s * 6.4, 31.9, v], t = v => [0, 36, v]; for (const [f, g] of [[e, q], [q, t]]) { K.tri(f(-32.4), f(32.4), g(32.4), Y, [s, 1.5, 0]); K.tri(f(-32.4), g(32.4), g(-32.4), Y, [s, 1.5, 0]) } for (const v of [-32.2, 32.2]) { K.tri(e(v), q(v), [s * 13, 29.3, v], C('#a52a20'), [0, 0, v]); K.tri(q(v), t(v), [s * 5.4, 31.4, v], C('#a52a20'), [0, 0, v]) } } K.box(0, 0, 35.5, 1.4, 65, 1.5, Yd); for (const s of [-1, 1]) K.box(0, s * 32, 35.5, 1.7, 1.6, 2.9, Yd) }
    K.mesh(litMat(.42)); return { x: K.X, z: K.Z, top: 38 }
  }
  /* 自由廣場門：五間六柱、白牆藍瓦，寬 75 m、高 30 m */
  function gate() {
    const K = kit(25.03665, 121.51772, 298.4), W = C('#eceae4'), Bl = C('#24418f'), Dk = C('#5b5a58');
    [[0, 17, 21.5, 26], [15.2, 12.5, 16.5, 20.5], [28, 11.5, 13, 16.5]].forEach(([v, w, h, t], i) => { for (const s of i ? [-1, 1] : [1]) { const c = s * v; for (const q of [-1, 1]) K.box(0, c + q * (w / 2 - 1.3), 0, 5.4, 2.6, h, W); K.box(0, c, h * .62, 4.6, w, h * .38, W); K.box(0, c, h * .8, 4.9, w * .5, h * .11, Bl); K.box(0, c, h, 8, w + 1, .9, C('#3b6a78')); K.roof(0, c, h + .9, 6.2, w / 2 + 2, .6, w / 2 - 1.5, t - h, .9, Bl, C('#c9c4b8')); K.box(0, c, t + .7, 1.1, w - 2, 1.2, Bl) } });
    for (const s of [-1, 1]) K.box(0, s * 35.6, 0, 6, 4, 13, W); K.mesh(litMat(.42, 0xfff0d8))
  }

  /* 中正紀念堂園區地面：鋪面廣場、瞻仰大道、花壇、草坪、藍瓦圍牆（範圍照 OSM 圍牆位置；花壇與樹為示意） */
  function park() {
    const K = kit(25.03464, 121.52182, 298.2), W = C('#eceae4'), Bl = C('#24418f'), Gr = C('#7ea35c'), Pv = C('#d9d2c4'), Pd = C('#c4b8a4'), Bd = C('#4f7a3c'), Fl = C('#b8323c'), Hg = C('#6f3f3a'), Gy = C('#a5a39f');
    const pad = (u0, u1, v0, v1, y, c, h = .12) => K.box((u0 + u1) / 2, (v0 + v1) / 2, y - h, u1 - u0, v1 - v0, h, c);
    pad(-146, 468, -172, 172, .34, Gr, .34); pad(282, 462, -56, 56, .46, Pv); for (let u = 296; u < 456; u += 14) pad(u, u + 1.6, -56, 56, .5, Pd, .04); for (let v = -49; v <= 49; v += 14) pad(282, 462, v, v + 1.6, .5, Pd, .04);
    pad(85, 282, -19, 19, .46, Gy); for (let u = 96; u < 282; u += 12) pad(u, u + .5, -19, 19, .5, Pd, .04); K.box(276, 0, 0, 3.4, 3.4, .9, W); K.box(276, 0, .9, .28, .28, 30, W); K.box(276, 1.35, 28.4, .06, 2.6, 1.8, C('#c8202b')); K.box(276, .7, 29.3, .08, 1.3, .9, C('#23408f')); pad(66, 85, -70, 70, .46, Pv); pad(-80, 66, -76, 76, .42, Pv, .08); for (const s of [-1, 1]) { const q = (a, b) => s > 0 ? [a, b] : [-b, -a]; pad(66, 282, ...q(46, 54), .46, Pv); pad(150, 162, ...q(12, 172), .46, Pv); pad(292, 420, ...q(56, 172), .43, Pv, .09);
      /* 大道兩旁的花壇：草地上用暗紅色灌木排成彎曲的花紋，外圍綠籬（照 Sean 2027/1/1 從最上層平台拍的照片；曲線是示意） */
      for (const u of [90, 168, 226]) { pad(u, u + 50, ...q(21, 44), .9, Bd, .5); pad(u + 1.4, u + 48.6, ...q(22.4, 42.6), .95, Gr, .5);
        const rib = (f, w, h, c) => { const N = 40, P = Array.from({ length: N + 1 }, (_, i) => f(i / N)); for (let i = 0; i < N; i++) { const [a, b] = [P[i], P[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / L * w / 2, (b[0] - a[0]) / L * w / 2], A = [u + a[0] + n[0], h, s * (a[1] + n[1])], B = [u + b[0] + n[0], h, s * (b[1] + n[1])], D = [u + b[0] - n[0], h, s * (b[1] - n[1])], E = [u + a[0] - n[0], h, s * (a[1] - n[1])], lo = p => [p[0], .9, p[2]]; K.tri(A, B, D, c, [0, 1, 0]); K.tri(A, D, E, c, [0, 1, 0]); for (const [p, q2, k] of [[A, B, 1], [E, D, -1]]) { const m = [n[0] * k, 0, s * n[1] * k]; K.tri(p, q2, lo(q2), c, m); K.tri(p, lo(q2), lo(p), c, m) } } };
        for (const k of [0, 1]) { const m = k ? t => 50 - t : t => t; rib(t => [m(4 + t * 21), 32.5 + Math.sin(t * Math.PI * 2) * 7.5 * (1 - t * .35)], 1.1, 1.5, Hg); rib(t => { const a = t * 8.2; return [m(12.5 + Math.cos(a) * (6.2 - t * 4.6)), 28.5 + Math.sin(a) * (4.6 - t * 3.4)] }, .8, 1.45, Hg); rib(t => { const a = t * 6.28; return [m(15 + Math.cos(a) * 1.9), 38.3 + Math.sin(a) * 1.9] }, 1.2, 1.35, Fl) } }
      /* 圍牆 */
      for (const [a, b] of [[-146, 146], [166, 468]]) { K.box((a + b) / 2, s * 172, 0, b - a, 3, 4.6, W); K.fr((a + b) / 2, s * 172, 4.6, (b - a) / 2 + 1, 3.6, (b - a) / 2, .3, 1.9, Bl) }
      K.box(468, s * 104, 0, 3, 134, 4.6, W); K.fr(468, s * 104, 4.6, 3.6, 68, .3, 67, 1.9, Bl); K.box(-146, s * 86, 0, 3, 170, 4.6, W); K.fr(-146, s * 86, 4.6, 3.6, 86, .3, 85, 1.9, Bl) }
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 }); dimN(m, .5); K.mesh(m).receiveShadow = true;
    const P = []; for (const s of [-1, 1]) { for (let u = -138; u < 280; u += 12) P.push([u, s * 163], [u + 6, s * 150]); for (let u = 170; u < 285; u += 11) P.push([u, s * 72], [u + 5, s * 82], [u, s * 96]); for (let u = -130; u < 140; u += 13) P.push([u, s * 122], [u + 7, s * 136]); for (let u = 425; u < 465; u += 11) P.push([u, s * 90], [u, s * 120], [u, s * 148]) } for (let v = -110; v <= 110; v += 12) P.push([-134, v], [-120, v + 6]);
    const g = crownGeo('far'), I = new T.InstancedMesh(g, LEAFV, P.length), o = new T.Object3D(), c = new T.Color(); P.forEach(([u, v], i) => { const r = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, q = K.W(u, 5.2 + r * 1.6, v), z = 3 + r * 1.4; o.position.set(...q); o.scale.set(z, z * 1.25, z); o.rotation.y = r * 6; o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setHSL(.28 + r * .03, .34, .2 + r * .06).convertSRGBToLinear()) }); I.frustumCulled = false; S.add(I);
    /* 花壇外側兩排修剪成錐形的樹（照同一張照片） */
    const Q = []; for (const s of [-1, 1]) for (let u = 92; u < 278; u += 6.2) { Q.push([u, s * 57]); Q.push([u + 3.1, s * 62.5]) } const cg = new T.LatheGeometry([[0, 0], [1.25, .05], [1.5, .9], [1.3, 2.4], [.8, 3.8], [0, 4.7]].map(q => new T.Vector2(...q)), 8); cg.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: cg.attributes.position.count }, (_, i) => Array(3).fill(.62 + cg.attributes.position.getY(i) * .08)).flat(), 3)); const J = new T.InstancedMesh(cg, LEAFV, Q.length); Q.forEach(([u, v], i) => { const r = Math.abs(Math.sin(i * 7.31) * 9631.7) % 1, z = .88 + r * .25; o.position.set(...K.W(u, .3, v)); o.scale.set(z, z, z); o.rotation.y = r * 6; o.updateMatrix(); J.setMatrixAt(i, o.matrix); J.setColorAt(i, c.setHSL(.3, .36, .15 + r * .04).convertSRGBToLinear()) }); J.frustumCulled = false; S.add(J)
  }

  /* 總統府：正面朝東（方位 96°），約 132×93 m「日」字形、五層紅磚白帶、四角塔樓、兩座衛塔，中央塔約 60 m */
  function office() {
    const K = kit(25.03998, 121.51198, 96), R = C('#8f3f34'), W = C('#d6d2c8'), Gy = C('#bdb9ae'), Dk = C('#3b3f45'), Gn = C('#8fa59a'), H = 23.5;
    const wing = (u0, u1, v0, v1, h = H) => K.box((u0 + u1) / 2, (v0 + v1) / 2, 0, u1 - u0, v1 - v0, h, R);
    wing(20, 37.4, -61.7, 61.7); wing(-37.4, -20.5, -61.7, 61.7); wing(-21, 21, 44.5, 61.7); wing(-21, 21, -61.7, -44.5); wing(-21, 21, -12, 12, 20);
    /* 綠銅皮斜屋頂 */
    for (const [cu, cv, a, b] of [[28.7, 0, 8.4, 61], [-29, 0, 8.4, 61], [0, 53, 22, 8.4], [0, -53, 22, 8.4], [0, 0, 21, 11]]) K.fr(cu, cv, cv || cu ? H : 20, a, b, Math.max(.5, a - 6), Math.max(.5, b - 6), 2.6, Gn);
    /* 一面牆：石砌底層、白色橫帶、每 4.7 m 一窗、頂部山牆線 */
    const face = (u, v, along, L, s, h = H) => {   /* along='v'：牆沿 v、朝 ±u */
      const b = (t, y, w, hh, d, c) => along === 'v' ? K.box(u + s * d / 2, v + t, y, d, w, hh, c) : K.box(u + t, v + s * d / 2, y, w, d, hh, c);
      b(0, 0, L, 3.6, .5, Gy); for (const [y, hh] of [[3.6, .7], [8.6, .5], [9.9, .5], [13.6, .5], [14.9, .5], [18.3, .9], [20.6, .5], [h - .6, 1.2]]) b(0, y, L, hh, .45, W);
      const n = Math.max(1, Math.round(L / 4.7)); for (let i = 0; i < n; i++) { const t = -L / 2 + L * (i + .5) / n; for (const [y, hh, w] of [[1, 1.8, 1.6], [4.9, 3.2, 2.3], [10.7, 2.7, 2.3], [15.7, 2.4, 2.6], [19.3, 1.2, 1.8]]) { b(t, y, w, hh, .3, Dk) } b(t, 17.2, 3, .9, .5, W); b(t - L / n / 2, 3.6, .8, 14.6, .6, R) }
    };
    face(37.4, 0, 'v', 100, 1); face(-37.4, 0, 'v', 104, -1); face(0, 61.7, 'u', 52, 1); face(0, -61.7, 'u', 52, -1);
    /* 角塔 */
    for (const s of [-1, 1]) for (const t of [-1, 1]) { const u = s * 34.5, v = t * 57; K.box(u, v, 0, 17, 17, 27, R); K.box(u, v, 0, 17.8, 17.8, 3.8, Gy); for (const y of [5.5, 7, 8.5, 12.5, 14, 19, 20.6, 22.2]) K.box(u, v, y, 17.5, 17.5, .65, W); K.box(u, v, 24, 18.2, 18.2, 1, W); K.box(u, v, 27, 17.6, 17.6, .9, W); K.fr(u, v, 27.9, 8, 8, 2, 2, 3.4, Gn); for (const [y, h] of [[5, 3.6], [10.5, 3.2], [16, 2.6], [21, 2.2]]) { K.box(u + s * 8.7, v, y, .5, 5, h, Dk); K.box(u, v + t * 8.7, y, 5, .5, h, Dk) } K.loft([[[u + s * 8.95, 25, v - 5], [u + s * 8.95, 25, v + 5], [u + s * 7, 25, v + 5], [u + s * 7, 25, v - 5]], [[u + s * 8.95, 28.4, v - .3], [u + s * 8.95, 28.4, v + .3], [u + s * 7, 28.4, v + .3], [u + s * 7, 28.4, v - .3]]], W, true); K.box(u + s * 8.8, v, 0, 5, 7, 4.8, Gy) }
    /* 衛塔、車廳 */
    for (const t of [-1, 1]) { const v = t * 11.5; K.box(37, v, 0, 9, 8.6, 27.4, R); K.box(37, v, 0, 9.6, 9.2, 4, Gy); for (const y of [8.6, 13.6, 18.3]) K.box(37, v, y, 9.4, 9, .7, W); K.box(37, v, 21.6, 9.6, 9.2, 1, W); K.box(37, v, 23.8, 9.3, 8.9, 3, W); K.box(37, v, 27.2, 10, 9.6, .9, W); for (const y of [5, 10.4, 15.3, 19.4]) K.box(41.5, v, y, .4, 3, 2.6, Dk) }
    K.box(37.8, 0, 0, 1.4, 14.5, 20, W); for (const v of [-4.6, 0, 4.6]) for (const y of [10, 14.2]) K.box(38.6, v, y, .4, 2.6, 3, Dk);
    K.box(42.5, 0, 7.6, 8.6, 13.5, 1.8, Gy); K.box(39.5, 0, 0, 2, 9, 7.6, Dk); for (const v of [-6, -3.6, 3.6, 6]) K.box(45.9, v, 0, 1.3, 1.3, 7.6, Gy); K.box(47, 0, 0, 8, 15, .9, Gy);
    /* 中央塔 */
    K.box(30, 0, 18, 10.6, 10.6, 26, R); for (const s of [-1, 1]) for (const t of [-1, 1]) K.box(30 + s * 4.7, t * 4.7, 18, 1.7, 1.7, 26, C('#8f3029')); for (const y of [27, 32, 37, 41]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { K.box(30 + a * 5.35, b * 5.35, y, a ? .4 : 1.9, b ? .4 : 1.9, 2.4, Dk); K.box(30 + a * 5.4, b * 5.4, y + 2.4, a ? .5 : 2.6, b ? .5 : 2.6, .4, W) }
    const oc = (r, y) => [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = (k + .5) * Math.PI / 4; return [30 + Math.cos(a) * r, y, Math.sin(a) * r] });
    K.box(30, 0, 43.4, 11.8, 11.8, 1.1, W); K.box(30, 0, 44.5, 11.2, 11.2, 3.2, W); K.loft([oc(6.4, 47.7), oc(6.4, 53.4)], R); for (const y of [48.4, 50, 51.6]) K.loft([oc(6.55, y), oc(6.55, y + .7)], W); for (let k = 0; k < 8; k++) { const a = (k + .5) * Math.PI / 4; K.box(30 + Math.cos(a) * 6.5, Math.sin(a) * 6.5, 47.7, 1.1, 1.1, 6, W) } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) K.box(30 + a * 6, b * 6, 49, a ? .5 : 2, b ? .5 : 2, 3.6, Dk);
    K.loft([oc(7.2, 53.4), oc(7.3, 54.6)], W, true); K.loft([oc(6.6, 54.6), oc(5.4, 56.4)], C('#4d5350')); K.loft([oc(5.4, 56.4), oc(3.8, 58.4), oc(.6, 60)], Gn, true);
    K.box(30, 0, 60, .3, .3, 9, W); K.box(30, 1.9, 66.4, .12, 3.4, 2.3, C('#c8202b')); K.box(30.02, 1, 67.6, .16, 1.6, 1.1, C('#23408f'));
    K.mesh(litMat(.5)); return { x: K.X, z: K.Z, top: 69 }
  }

  /* 台北 101：508 m。位置與寬度照 OSM（每節上緣寬 53.8 m）；分節比例照象山實景照，塔冠照夜間近照 */
  function t101(day) {
    const K = kit(25.03367, 121.56481, 1.2), J = kit(25.03412, 121.56433, 1.2), X = K.X, Z = K.Z, hx = '#' + day.toString(16).padStart(6, '0');
    /* 立面貼圖：一格＝一節（8 層）。白天照中時資料照（2026/1、10、12 月）：淺藍綠灰的雙層玻璃、細密銀灰格線，裙樓有灰褐色百葉與銀色橫條。
       夜間照 Sean 2026/12/31 21:38 實拍：塔身幾乎全暗、零星窗光；每節底部正中一片扇形白光、兩個轉角各一道；當日顏色只在塔冠燈箱，尖塔是暖白 */
    const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.encoding = T.sRGBEncoding; return t }; let sd = 11; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const glass = (g, w, h, base) => {
      const NX = 34, NY = 16, cw = w / NX, ch = h / NY; for (let i = 0; i < NY; i++) for (let k = 0; k < NX; k++) { const l = (i % 2 ? 0 : 6) + rn() * 13 + (1 - i / NY) * 9; g.fillStyle = `rgb(${122 + l | 0},${160 + l | 0},${164 + l | 0})`; g.fillRect(k * cw, i * ch, cw + 1, ch + 1) }
      if (base) { g.fillStyle = '#7d766f'; g.fillRect(w * .2, h * .06, w * .3, h * .16); g.fillRect(w * .57, h * .06, w * .06, h * .2); g.fillStyle = 'rgba(214,216,210,.8)'; for (let i = 5; i < NY; i += 2) g.fillRect(w * .16, i * ch - 1, w * .36, 3.5); g.fillRect(w * .52, h * .015, w * .48, 5) }
      g.fillStyle = 'rgba(196,206,203,.55)'; for (let k = 0; k <= NX; k++) g.fillRect(k * cw - .8, 0, 1.6, h); for (let i = 0; i <= NY; i++) g.fillRect(0, i * ch - .9, w, 1.8)
      if (!base) for (const x of [.055, .925]) { g.fillStyle = '#3f6467'; g.fillRect(w * x, 0, w * .02, h); g.fillStyle = 'rgba(205,212,208,.7)'; g.fillRect(w * (x + .02), 0, 2.5, h) }
    };
    const dayT = cv(512, 512, (g, w, h) => glass(g, w, h, false)), dayB = cv(512, 512, (g, w, h) => glass(g, w, h, true));
    const nT = (up, win) => cv(256, 256, (g, w, h) => {
      g.fillStyle = '#070b0c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 34; j++) if (rn() < win * (i % 3 ? .6 : 1.6)) { g.fillStyle = ['#ffe2ac', '#fff0cf', '#e8f0ff'][rn() * 3 | 0]; g.globalAlpha = .3 + rn() * .6; g.fillRect(j * 7.5 + 1, i * 32 + 13, 6, 9) } g.globalAlpha = 1; if (!up) return; g.globalCompositeOperation = 'lighter';
      const lobe = (x, rx, ry, a) => { g.save(); g.translate(x, h); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(226,250,240,${a})`); q.addColorStop(.35, `rgba(178,222,208,${a * .6})`); q.addColorStop(1, 'rgba(120,170,160,0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 1); g.restore() };
      lobe(w * .5, w * .2, h * .3, 1); lobe(w * .43, w * .07, h * .2, .7); lobe(w * .57, w * .07, h * .2, .7); lobe(w * .5, w * .34, h * .75, .22); for (const x of [.05, .95]) { lobe(w * x, w * .06, h * .42, .8); lobe(w * x, w * .1, h * 1, .2) }
    });
    const gm = (n, d = dayT) => { const m = new T.MeshStandardMaterial({ map: d, roughness: .22, metalness: .25, emissive: 0xffffff, emissiveMap: n, emissiveIntensity: 0 }); nightMats.push(m, { get emissiveIntensity() { return 0 }, set emissiveIntensity(v) { m.color.setScalar(1 - .72 * Math.min(1, v / .75)) } }); return m };
    const secM = gm(nT(1, .05)), basM = gm(nT(0, .07), dayB), crM = gm(cv(64, 64, (g, w, h) => { g.fillStyle = '#030504'; g.fillRect(0, 0, w, h); g.fillStyle = hx; for (let i = 0; i < 8; i++) g.fillRect(0, i * 8 + 1, w, 5.5); g.fillStyle = '#ffffff40'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 8 + 2.5, w, 2) })), goM = new T.MeshStandardMaterial({ color: 0xb9c0bd, roughness: .4, metalness: .6, emissive: 0xe9dfc4, emissiveIntensity: 0 }); nightMats.push(goM); secM.emissive.setScalar(1.9); secM.__lin = 1; for (const [m, f] of [[secM, .16], [basM, .16], [crM, 0], [goM, 0]]) NP.dim(m, [1, f, f * .5]);   // 101 的塔身彩燈 22 時熄（示意到 21–24 點這段）
    /* 平面：四角各退兩階的方形 */
    const plan = a => { const r = [], s = a * .09; for (let q = 0; q < 4; q++) { const c = Math.cos(q * Math.PI / 2), d = Math.sin(q * Math.PI / 2); for (const [x, z] of [[a, -a + 2 * s], [a, a - 2 * s], [a - s, a - 2 * s], [a - s, a - s], [a - 2 * s, a - s]]) r.push([Math.round((x * c - z * d) * 1e3) / 1e3, Math.round((x * d + z * c) * 1e3) / 1e3]) } return r };
    const G = { s: [[], [], []], b: [[], [], []], c: [[], [], []], g: [[], [], []] };
    const seg = (o, a0, a1, y0, y1, pf = plan) => { const p = pf(a0), q = pf(a1), n = p.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = K.W(p[i][0], y0, p[i][1]), B = K.W(p[j][0], y0, p[j][1]), D = K.W(q[i][0], y1, q[i][1]), E = K.W(q[j][0], y1, q[j][1]), mx = (p[i][0] + p[j][0]) / 2, mz = (p[i][1] + p[j][1]) / 2, along = Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]) > a0 * .5; let e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], N = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], L = Math.hypot(...N); const O = K.W(mx, 0, mz), s = N[0] * (O[0] - X) + N[2] * (O[2] - Z) < 0 ? -1 : 1; N = N.map(k => k * s / L); const u0 = along ? 0 : .01, u1 = along ? 1 : .03, V = [[A, u0, 0], [B, u1, 0], [E, u1, 1], [D, u0, 1]]; for (const k of s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { o[0].push(...V[k][0]); o[1].push(...N); o[2].push(V[k][1], V[k][2]) } } };
    const circ = r => { const o = []; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; o.push([Math.cos(a) * r, Math.sin(a) * r]) } return o }, sqr = a => [[a, -a], [a, a], [-a, a], [-a, -a]];
    const ed = C('#707b7b'), sv = C('#c6cac5'), mt = C('#a9b3b1'), md = C('#7d8886');
    for (let i = 0; i < 3; i++) seg(G.b, 32.5 - i * 2.5, 30 - i * 2.5, i ? 16 + i * 32.6 : 0, 16 + (i + 1) * 32.6); K.box(0, 0, 113.4, 53, 53, 4.8, C('#7f7a74'));
    for (let i = 0; i < 8; i++) { const y = 118 + i * 33.6; seg(G.s, 23.2, 26.9, y, y + 32.6); K.box(0, 0, y + 32.5, 54.6, 46, .7, ed); K.box(0, 0, y + 32.5, 46, 54.6, .7, ed); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { K.box(a * 27.4, b * 27.4, y + 27.6, a ? 1.4 : 2, b ? 1.4 : 2, 4.6, sv); K.box(a * 27.7, b * 27.7, y + 31.2, a ? 1.5 : 7.4, b ? 1.5 : 7.4, 1.5, sv); K.box(a * 27.7, b * 27.7, y + 32.5, a ? 1.5 : 3.6, b ? 1.5 : 3.6, 1.3, sv) } for (const s of [-1, 1]) for (const t of [-1, 1]) K.box(s * 25.2, t * 25.2, y + 30.4, 2.2, 2.2, 3.4, sv) }
    /* 26 樓外牆的古錢幣：灰色圓鼓，正面有外框和方孔（照中時資料照） */
    { const f = cv(128, 128, (g, w) => { g.fillStyle = '#7e8f90'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(190,200,198,.5)'; g.lineWidth = 1.5; for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(i * 10.7, 0); g.lineTo(i * 10.7, w); g.moveTo(0, i * 10.7); g.lineTo(w, i * 10.7); g.stroke() } g.strokeStyle = '#b3bbb9'; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 59, 0, 7); g.stroke(); g.lineWidth = 4; g.strokeRect(44, 44, 40, 40) }), side = new T.MeshStandardMaterial({ color: 0x8b9292, roughness: .5, metalness: .4 }), face = new T.MeshStandardMaterial({ map: f, roughness: .45, metalness: .35 });
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = new T.Mesh(new T.CylinderGeometry(7, 7, 5.4, 36).rotateX(Math.PI / 2), [side, face, face]); c.position.set(...K.W(a * 28.6, 115, b * 28.6)); c.rotation.y = -1.2 * Math.PI / 180 + (a ? Math.PI / 2 : 0); S.add(c) } }
    /* 塔冠：91 樓平台、斜裙、外撇燈箱、102 樓、尖塔 */
    K.box(0, 0, 386.6, 49, 49, 5.2, md); K.box(0, 0, 390.6, 29.6, 29.6, 7, mt); for (const s of [-1, 1]) for (const t of [-1, 1]) K.box(s * 13.5, t * 13.5, 397.4, 3, 3, 6, md);
    seg(G.g, 13, 8.8, 397.6, 405, sqr); seg(G.c, 9, 11.4, 405, 430, sqr); K.box(0, 0, 430, 24.4, 24.4, 1.2, md); K.box(0, 0, 431.2, 22.6, 22.6, 5.6, mt); K.box(0, 0, 433, 23, 23, 1.6, C('#4a5452')); K.box(0, 0, 436.8, 24.2, 24.2, 1.2, md); seg(G.g, 5.8, 4.4, 438, 447, sqr); seg(G.g, 4.6, 6.6, 446.6, 448.6, circ); seg(G.g, 6.6, 2.8, 448.6, 449.4, circ); seg(G.g, 2.8, 1.9, 449.4, 481, circ); for (let i = 0; i < 9; i++) { seg(G.g, 2.4, 2.4, 481 + i * 2.7, 482.9 + i * 2.7, circ); seg(G.g, 1.8, 1.8, 482.9 + i * 2.7, 483.7 + i * 2.7, circ) } seg(G.g, 2.2, 1.5, 505.3, 507.2, circ); seg(G.g, 1.5, .1, 507.2, 508, circ);
    J.box(0, 0, 0, 100, 96, 28, C('#a9aeaa')); J.box(0, 0, 28, 92, 88, 2.4, C('#8e9a96')); J.box(0, 0, 30.4, 44, 28, 11, C('#7b9492'));
    for (const [k, m] of [['s', secM], ['b', basM], ['c', crM], ['g', goM]]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(G[k][0], 3)); g.setAttribute('normal', new T.Float32BufferAttribute(G[k][1], 3)); g.setAttribute('uv', new T.Float32BufferAttribute(G[k][2], 2)); S.add(new T.Mesh(g, m)) }
    J.o.pos.forEach(v => K.o.pos.push(v)); J.o.nor.forEach(v => K.o.nor.push(v)); J.o.col.forEach(v => K.o.col.push(v)); const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .4 }); K.mesh(m);
    return [X, Z]
  }
  /* 遠景城市方塊裡，原本代表這幾棟的灰盒子拿掉 */
  { const AT = [[25.03528, 121.51820, 55], [25.03703, 121.51924, 55], [25.03665, 121.51772, 36], [25.03464, 121.52182, 66], [25.03998, 121.51198, 58], [25.03367, 121.56481, 45], [25.03412, 121.56433, 60]].map(([a, b, d]) => [...GEO(a, b), d]), b = atob(CITYFAR.B), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const v = new DataView(u.buffer); let q = ''; for (let i = 0; i < u.length; i += 8) { const x = v.getInt16(i, true), z = v.getInt16(i + 2, true); if (!AT.some(p => Math.abs(x - p[0]) < p[2] && Math.abs(z - p[1]) < p[2] && Math.hypot(x - p[0], z - p[1]) < p[2])) q += b.substr(i, 8) } if (q.length !== b.length) CITYFAR.B = btoa(q) }
  return { kit, C, litMat, glowMat, cks, park, hall, gate, office, t101, get cksAt() { return hallAt } }
})();
