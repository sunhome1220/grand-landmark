/* ---------- 中和的捷運（Sean 2026/12/25：「映象太和周邊的馬路、捷運、公園請補」） ----------
   路線、車站位置：OpenStreetMap（Overture 2026-12-16，data/cityzh.js 的 R、K）。環狀線是高架，橋面 12 m、車站尺寸為示意；
   萬大線是地下線，還在興建（2025/10 報導：目標 2027 年底完工），地面用虛線和車站位置標示 */
const ZHMRT = (() => {
  const seg = (l, f) => { for (let i = 0; i + 3 < l.length; i += 2) { const [a, b, c, d] = l.slice(i, i + 4), L = Math.hypot(c - a, d - b); if (L > .5) f((a + c) / 2, (b + d) / 2, (c - a) / L, (d - b) / L, L, a, b) } };
  const near = (R, x, z) => { let m = [1e9]; for (const l of R) seg(l, (mx, mz, ux, uz, L, a, b) => { const t = Math.max(0, Math.min(L, (x - a) * ux + (z - b) * uz)), px = a + ux * t, pz = b + uz * t, d = Math.hypot(x - px, z - pz); if (d < m[0]) m = [d, px, pz, ux, uz] }); return m };
  function build() {
    const G = new T.Group(), C = h => JNF.col(h), o = { pos: [], nor: [], col: [] }, CC = C('#bdbcb6'), C2 = C('#a4a39d'), YL = C('#f2c21c'), GL = C('#6d8796'), WH = C('#e6e7e5'), RF = C('#8f979c'), H = 12, B = (x, y, z, ux, uz, l, h, w, c) => JNF.obox(o, x, y, z, ux, uz, l, h, w, c), PL = [];
    for (const l of CITYZH.R.Y) seg(l, (x, z, ux, uz, L, a, b) => {
      if (x > 3400) return; B(x, H, z, ux, uz, L + .6, 1.5, 5.4, CC); B(x, H + .85, z, ux, uz, L + .6, .16, 3, C2);
      for (const s of [-1, 1]) B(x - uz * s * 2.6, H + 1.2, z + ux * s * 2.6, ux, uz, L + .6, 1, .2, WH);
      for (let t = 0; t < L; t += 4) { const px = a + ux * t, pz = b + uz * t; if (PL.some(p => Math.hypot(p[0] - px, p[1] - pz) < 27)) continue; PL.push([px, pz]); B(px, H / 2 - .8, pz, ux, uz, 2, H - 1.6, 2, CC); B(px, H - 1.2, pz, ux, uz, 2.2, 1.4, 7, CC) }
    });
    for (const [n, x, z] of CITYZH.K) {
      const [d, px, pz, ux, uz] = near(CITYZH.R.Y, x, z); if (d > 45 || px > 3400) continue; const at = (s, y, t, l, h, w, c) => B(px + ux * s - uz * t, y, pz + uz * s + ux * t, ux, uz, l, h, w, c);
      at(0, 8.3, 0, 76, 5, 17, WH); at(0, 8.6, 0, 76.3, 2.4, 17.3, GL); at(0, H + .4, 0, 80, .8, 19, CC); for (const s of [-1, 1]) { at(0, H + 2.3, s * 9.2, 80, 3, .3, GL); at(0, H + 1, s * 9.4, 80, .5, .3, YL); for (let k = -36; k <= 36; k += 12) at(k, 3, s * 7, 1.2, 6, 1.2, CC) }
      at(0, H + 7.4, 0, 82, .6, 20, RF); for (let k = -36; k <= 36; k += 9) for (const s of [-1, 1]) at(k, H + 5.4, s * 8.6, .4, 4, .4, WH); for (const s of [-1, 1]) at(s * 30, 2.4, s * 13, 10, 4.8, 5, GL);
      JN.labels.push([`環狀線 ${n}站`, 'jnb', [px, H + 14, pz], 1500])
    }
    /* 萬大線（地下，興建中） */
    const v = [], LG = 0xa7d129; for (const l of CITYZH.R.W) seg(l, (x, z, ux, uz, L, a, b) => { for (let t = 0; t < L; t += 11) { const e = Math.min(L, t + 6.5), nx = -uz * .9, nz = ux * .9, p = [a + ux * t, b + uz * t], q = [a + ux * e, b + uz * e], c = [[p[0] + nx, p[1] + nz], [q[0] + nx, q[1] + nz], [q[0] - nx, q[1] - nz], [p[0] - nx, p[1] - nz]]; for (const k of [0, 1, 2, 0, 2, 3]) v.push(c[k][0], .62, c[k][1]) } });
    const W = new T.BufferGeometry(); W.setAttribute('position', new T.Float32BufferAttribute(v, 3)); const wm = new T.MeshBasicMaterial({ color: LG, side: T.DoubleSide }); G.add(new T.Mesh(W, wm));
    for (const [n, x, z] of [['中和', 1998, 3834], ['連城錦和', 1321, 4231], ['中和高中', 367, 4382]]) {
      const [, px, pz, ux, uz] = near(CITYZH.R.W, x, z), at = (s, y, t, l, h, w, c) => B(x + ux * s - uz * t, y, z + uz * s + ux * t, ux, uz, l, h, w, c), GN = C('#3f8a55');
      at(0, .5, 0, 44, .3, 18, C('#9a9184')); for (const s of [-1, 1]) { at(0, 1.5, s * 9, 44, 2.4, .15, GN); at(s * 22, 1.5, 0, .15, 2.4, 18, GN) } at(6, 2.6, 0, 12, 4.6, 7, C2); at(6, 5.1, 0, 14, .4, 9, WH);
      JN.labels.push([`萬大線 ${n}站（興建中，目標 2027 年底完工）`, 'jn', [x, 14, z], 1500])
    }
    const g = new T.BufferGeometry(); for (const [k, a] of [['position', o.pos], ['normal', o.nor], ['color', o.col]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3)); freeArr(o.pos, o.nor, o.col); const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 }); dimN(m, .5); const M0 = new T.Mesh(g, m); M0.castShadow = M0.receiveShadow = true; G.add(M0); S.add(G);
    return { G, tick: () => { const on = Math.hypot(cam.position.x - 1400, cam.position.z - 3800) < 4200; if (on !== G.visible) G.visible = on } }
  }
  return { build }
})();
