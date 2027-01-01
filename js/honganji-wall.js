/* ---------- 西本願寺外牆「台灣歷史風貌雕繪」：14 幅石刻、金色題字、說明牌（Sean 2027/1/1：「這個幫我做在外面去，直接如實弄上去」） ----------
   中華路側、輪番所旁通風口的外牆。14 幅和說明牌的圖照 Sean 的照片拉正（img/honganji-wall.jpg，每格 600×800，只留石板本身），文字、年份、人名照牆上原樣，不更正。
   排列：面對牆由右往左讀，第 1 幅（1624）在最北、第 14 幅在最南。年份：說明牌落款 2004 年 3 月 5 日。
   圖檔約 1.4 MB，鏡頭靠近 170 m 內才載入；沒載入時是素面深色石板。
   推估：每幅約 1.2 × 1.6 m、間距 2.2 m、牆高約 3.3 m（從照片比例算）；牆後玻璃屋和圍牆的高度、出現年份（畫 1999） */
const HGJWALL = (() => {
  const A = [3106.6, -691.5], Bz = [3097, -652.5], L = Math.hypot(Bz[0] - A[0], Bz[1] - A[1]), U = [(Bz[0] - A[0]) / L, (Bz[1] - A[1]) / L], H = 3.3, Y0 = 1.02, W = 1.2, T0 = 1.6;
  /* t＝離北端幾公尺，y 高，o＝往馬路側凸出 */
  const at = (t, y, o) => [A[0] + U[0] * t - -U[1] * o, y, A[1] + U[1] * t - U[0] * o], PT = i => i < 6 ? 2 + i * 2.2 : 17.6 + (i - 6) * 2.2, IN = .06;
  /* 石板：[中心, 底, 寬, 高, 第幾格] */
  const SL = Array.from({ length: 14 }, (_, i) => [PT(i), Y0, W, T0, i]); SL.push([(PT(12) + PT(13)) / 2, Y0 - .13, .72, .385, 14]);
  const model = (D, K) => {
    const { B, P } = D, { Q, bx } = K, h = OLDH.hash, f = (t, y, o) => P(...at(t, y, o)), G = OLDH.hx({ a: '#bdb9b0', b: '#b0aca3', c: '#c8c4bb', d: '#a5a198', j: '#77746d', fr: '#a8a59d', f2: '#8f8c85', f3: '#c2bfb7', cp: '#8b8982', ra: '#d9cfb4', gl: '#5f7c80', g2: '#6f8d90', mu: '#aab0af', rf: '#c9ccca' }), C = [G.a, G.b, G.c, G.a, G.d, G.b];
    bx(f, L / 2, -.25, 0, L, .48, H, G.j);
    for (let r = 0; r < 7; r++) { const y = r * H / 7, e = (r + 1) * H / 7 - .018; let t = r & 1 ? -.55 : 0, i = 0; while (t < L) { const n = Math.min(L, t + 1.1), a = Math.max(0, t) + .009; B.quad(f(a, y, .01), f(n - .009, y, .01), f(n - .009, e, .01), f(a, e, .01), C[Math.floor(h(i, r + 5) * 6)]); t = n; i++ } } bx(f, L / 2, -.2, H, L + .1, .72, .17, G.cp); bx(f, L / 2, .03, 0, L, .1, .12, G.cp);
    /* 石框：四邊斜切 */
    for (const [t, y, w, q, k] of SL) { if (k === 14) { bx(f, t, .03, y - .02, w + .04, .05, q + .04, G.cp); continue } const R = (e, o) => [[t - w / 2 - e, y - e, o], [t + w / 2 + e, y - e, o], [t + w / 2 + e, y + q + e, o], [t - w / 2 - e, y + q + e, o]], S = [R(.2, .01), R(.07, .15), R(0, .1), R(0, .03)]; for (let j = 0; j < 3; j++) for (let e = 0; e < 4; e++) { const n = (e + 1) % 4; B.quad(f(...S[j][e]), f(...S[j][n]), f(...S[j + 1][n]), f(...S[j + 1][e]), j === 1 ? G.f3 : e === 0 ? G.f2 : e === 2 ? G.f3 : G.fr) } }
    /* 欄杆 */
    for (let t = .6; t < L; t += 2.05) D.bar(f(t, H + .15, -.2), f(t, H + .98, -.2), .032, G.ra); for (const y of [.55, .95]) D.bar(f(.1, H + y, -.2), f(L - .1, H + y, -.2), .03, G.ra)
  };
  /* 牆後的玻璃屋與水泥圍牆（鐵路地下化的通風口） */
  const vent = (D, K) => {
    const { B } = D, { Q, bx } = K, f = (t, y, o) => D.P(...at(t, y, o)), G = OLDH.hx({ gl: '#587276', g2: '#678487', mu: '#aab0af', rf: '#c6cac9' });
    bx(f, 23.8, -4.1, 0, 13.6, 7, 6.9, G.gl); bx(f, 23.8, -4.1, 6.9, 14.2, 7.6, .22, G.rf); for (const s of [0, 1]) for (let i = 0; i <= 9; i++) bx(f, 17 + 13.6 * i / 9, s ? -7.62 : -.57, 0, .09, .08, 6.9, G.mu); for (const s of [0, 1]) for (let i = 0; i <= 4; i++) bx(f, s ? 30.62 : 16.98, -.6 - 7 * i / 4, 0, .08, .09, 6.9, G.mu); for (const y of [2.3, 4.6]) bx(f, 23.8, -4.1, y, 13.7, 7.1, .07, G.mu); for (let i = 0; i < 9; i++) if (i % 3 === 1) for (let j = 0; j < 7; j++) bx(f, 17.75 + 13.6 * i / 9, -.55, 4.75 + j * .13, 1.3, .07, .06, G.mu);
    for (const [u, v, a, b] of [[35.4, -7.2, 9, .3], [39.7, -3.8, .3, 7], [31, -3.8, .3, 7]]) bx(f, u, v, 0, a, b, 2.9, Q.rc); bx(f, 35.4, -3.9, 0, 8.6, 6.6, 1.6, Q.t2)
  };
  /* 貼圖的石板與金字 */
  const ms = []; let st = 0, tt = null;
  const geo = (list, ox, oz, E) => { const pos = [], uv = [], I = [], e = []; for (const [p, u] of list) { const n = pos.length / 3; p.forEach(q => pos.push(q[0] - ox, q[1], q[2] - oz)); uv.push(u[0], u[1], u[2], u[1], u[2], u[3], u[0], u[3]); for (let k = 0; k < 4; k++) e.push(...E, 0); I.push(n, n + 1, n + 2, n, n + 2, n + 3) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aE', new T.Float32BufferAttribute(e, 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(pos.length).fill(1), 3)); g.setIndex(I); g.computeVertexNormals(); return g };
  /* 面對牆時右手邊是北（t 小），所以圖的左邊在 t 大的那一側 */
  const quad = (t, y, w, h, o) => [at(t + w / 2, y, o), at(t - w / 2, y, o), at(t - w / 2, y + h, o), at(t + w / 2, y + h, o)];
  const slabs = () => SL.map(([t, y, w, h, i]) => { const c = i % 5, r = Math.floor(i / 5), q = i === 14 ? [0, 0, 1, .4] : [.008, .026, .992, .992]; return [quad(t, y, w, h, i === 14 ? .06 : .04), [(c + q[0]) / 5, 1 - (r + q[3]) / 3, (c + q[2]) / 5, 1 - (r + q[1]) / 3]] });
  const TX = '台灣歷史風貌雕繪', gold = o => [...TX].map((_, i) => { const t = (i < 4 ? PT(7) - [-1.6, -1, -.35, .3][i] : PT(6) - [-.45, .3, 1.15, 1.95][i - 4]); return [quad(t, H - .5, .44, .44, o), [i / 8, 0, (i + 1) / 8, 1]] });
  const title = () => { if (tt) return tt; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 2048; c.height = 256; g.scale(2, 2); g.font = '900 112px "BiauKai","DFKai-SB","Kaiti TC","STKaiti","Noto Serif TC","Noto Sans TC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 5; [...TX].forEach((s, i) => { g.fillText(s, 64 + i * 128, 68); g.strokeText(s, 64 + i * 128, 68) }); tt = new T.CanvasTexture(c); tt.anisotropy = 4; return tt };
  const add = (sets, ox, oz, E, patch) => {
    const mk = (g, o, k) => { const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, ...o }); if (patch) { GY.patch(m, GY.uE); m.customProgramCacheKey = () => 'hgjw' + k } for (const s of sets) { const q = new T.Mesh(g, m); q.name = 'hgj-wall'; q.userData.mix = true; q.receiveShadow = true; s.add(q) } return m };
    ms.push(mk(geo(slabs(), ox, oz, E), { color: 0x3c4142, roughness: .45 }, 'a')); const tx = { map: title(), alphaTest: .42, roughness: .35, metalness: .25 }; mk(geo(gold(.05), ox, oz, E), { ...tx, color: 0x6a4a16 }, 'b'); mk(geo(gold(.085), ox, oz, E), { ...tx, color: 0xd9a83a, emissive: 0x3a2806 }, 'b');
    if (st === 2) dress(ms[ms.length - 1]); if (ms.length === 1) setInterval(poll, 800)
  };
  let map = null; const dress = m => { m.map = map; m.color.set(0xffffff); m.needsUpdate = true };
  const poll = () => { if (st || Math.hypot(cam.position.x - 3102, cam.position.z + 672, cam.position.y) > 170) return; st = 1; new T.TextureLoader().load(fileUrl('img/honganji-wall.jpg'), t => { t.encoding = T.sRGBEncoding; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); map = t; st = 2; ms.forEach(dress) }, undefined, () => { setTimeout(() => { st = 0 }, 8000) }) };
  return { at, L, model, vent, add }
})();
