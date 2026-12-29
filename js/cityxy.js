/* ---------- 台北 101 周邊的實際城市輪廓（Sean 2026/12/23：「可以去101的觀景台看景？」；資料 data/cityxy.js） ----------
   頁面閒下來才載入。離 101 遠時只畫 25 m 以上的樓（資料由高到低排），靠近才全部畫出來 */
const CITYNEAR = (() => {
  const st = { ready: null, on: false }; let near = [], im = null, tall = 0, all = 0;
  function build() {
    const D = CITYXY, bin = s => new DataView(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer); let sd = 57; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, lin = h => new T.Color(h).convertSRGBToLinear();
    const mat = (c, k = .42) => { const m = new T.MeshStandardMaterial({ color: c, roughness: 1 }); dimN(m, k); return m }, put = (P, m, ds) => { const g = new T.BufferGeometry(), N = new Float32Array(P.length); for (let i = 1; i < N.length; i += 3) N[i] = 1; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); if (ds) m.side = T.DoubleSide; const o = new T.Mesh(g, m); S.add(o); return o };
    const flat = (list, y, m) => { const P = []; for (const rs of list) { const v = r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(new T.Vector2(r[i], r[i + 1])); return o }, ct = v(rs[0]), hs = rs.slice(1).map(v); if (T.ShapeUtils.isClockWise(ct)) ct.reverse(); hs.forEach(h => { if (!T.ShapeUtils.isClockWise(h)) h.reverse() }); const a = ct.concat(...hs); for (const t of T.ShapeUtils.triangulateShape(ct, hs)) for (const i of [t[0], t[2], t[1]]) P.push(a[i].x, y, a[i].y) } return put(P, m) };
    near.push(flat(D.L, .3, mat(0x7c9c54)), flat(D.F, .3, mat(0x55803f))); flat(D.W, .5, M.water);
    { const P = [], Q = []; for (const p of D.R) { const w = p[0] / 2; for (let i = 1; i + 3 < p.length; i += 2) { let [a, b, c, d] = p.slice(i, i + 4); const L = Math.hypot(c - a, d - b) || 1, ux = (c - a) / L, uz = (d - b) / L, nx = -uz * w, nz = ux * w; a -= ux * w * .4; c += ux * w * .4; b -= uz * w * .4; d += uz * w * .4; const y = .7 + w * .02; for (const [x, z] of [[a + nx, b + nz], [c + nx, d + nz], [a - nx, b - nz], [a - nx, b - nz], [c + nx, d + nz], [c - nx, d - nz]]) P.push(x, y, z);
        if (w > 5) for (let t = 0; t < L; t += w > 9 ? 34 : 46) for (const s of [-1, 1]) Q.push(a + ux * t + nx * s * .9, 9, b + uz * t + nz * s * .9) } }
      near.push(put(P, mat(0x6a6c70, .4), true)); lamps(Q, null, 1.7, [1, .72, .4]) }
    const v = bin(D.B), n = v.byteLength / 8, bg = new T.BoxGeometry(1, 1, 1); bg.translate(0, .5, 0); { const ix = [...bg.index.array]; ix.splice(18, 6); bg.setIndex(ix); bg.clearGroups() }
    const reps = typeof FUTW !== 'undefined' ? FUTW.filter(o => o.rep).map(o => o.rep) : [];
    const CORRIDOR_REPS = [
      [5255, -1158, 5365, -1055], /* 華山1914 */
      [6215, -425, 6315, -340],   /* 宏盛帝寶（仁愛帝寶） */
      [6676, -798, 6752, -708],   /* SOGO復興館 BR4 */
      [7335, -1905, 7490, -1750]  /* 臺北小巨蛋 */
    ];
    const inRep = (x, z) => reps.some(r => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]) || CORRIDOR_REPS.some(r => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]);
    const bm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .85 }), FC = ['#cdc8be', '#bfbbb2', '#b3b1ab', '#c4baac', '#adb0b1', '#bda791', '#a89d93'].map(lin), GC = ['#8fa3ad', '#7f949c', '#a3aeb0', '#b9bcb8'].map(lin), LC = [[1, .78, .47], [1, .87, .67], [.86, .9, 1]], pts = [], pc = []; im = new T.InstancedMesh(bg, bm, n); const A = im.instanceMatrix.array;
    for (let i = 0; i < n; i++) {
      const x = v.getInt16(i * 8, true), z = v.getInt16(i * 8 + 2, true), w = v.getUint8(i * 8 + 4), d = v.getUint8(i * 8 + 5), a = -v.getUint8(i * 8 + 6) * Math.PI / 180, h = v.getUint8(i * 8 + 7), c = Math.cos(a), s = Math.sin(a), k = i * 16; if (h >= 25) tall = i + 1;
      if (inRep(x, z)) { A.fill(0, k, k + 15); A[k + 15] = 1; im.setColorAt(i, FC[0]); continue }
      A[k] = c * w; A[k + 2] = -s * w; A[k + 5] = h + 2.5; A[k + 8] = s * d; A[k + 10] = c * d; A[k + 12] = x; A[k + 13] = -2.5; A[k + 14] = z; A[k + 15] = 1; const F = h > 60 && w * d > 700 ? GC : FC; im.setColorAt(i, F[(rn() * F.length) | 0]);
      for (let q = Math.min(LITE ? 2 : 14, Math.ceil((w + d) * h / 700)); q--;) { const e = (rn() * 4) | 0, u = rn() - .5, lx = e < 2 ? u * w : (e === 2 ? .5 : -.5) * w + (e === 2 ? .5 : -.5), lz = e < 2 ? (e ? .5 : -.5) * d + (e ? .5 : -.5) : u * d, b = .35 + rn() * .5, l = LC[(rn() * 3) | 0]; pts.push(x + lx * c + lz * s, 2 + rn() * Math.max(1, h - 3), z - lx * s + lz * c); pc.push(l[0] * b, l[1] * b, l[2] * b) }
    }
    all = n; im.frustumCulled = false; S.add(im); dimN(bm, .42); lamps(pts, pc, 1.6);
    { const t = bin(D.T), N = Math.min(t.byteLength / 4, LITE ? 1500 : 1e9), g = new T.IcosahedronGeometry(1, 0); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); const C = new T.InstancedMesh(g, LEAFV, N), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < N; i++) { const s = 3.4 + rn() * 2.4; o.position.set(t.getInt16(i * 4, true), 1.6 + s * .8, t.getInt16(i * 4 + 2, true)); o.rotation.set(0, rn() * 6.28, 0); o.scale.set(s, s * 1.1, s); o.updateMatrix(); C.setMatrixAt(i, o.matrix); C.setColorAt(i, c.setHSL(.27 + (rn() - .5) * .05, .34, .25 + (rn() - .5) * .07).convertSRGBToLinear()) } C.frustumCulled = false; S.add(C); near.push(C) }
    st.on = null; tick()
  }
  /* 夜間燈點 */
  function lamps(P, C, size, rgb) { const win = !!C; if (!C) { C = []; for (let i = 0; i < P.length; i += 3) C.push(...rgb) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); const m = new T.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }), o = new T.Points(g, m); o.visible = false; if (win) NP.pts(o); S.add(o); let e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(q) { e = q; o.visible = q > .03; m.opacity = Math.min(1, q * 1.3) } }); if (typeof night !== 'undefined' && night) { o.visible = true; m.opacity = .9 } }
  function tick() { if (!im) return; const on = cam.position.x > 2200 || (typeof TL !== 'undefined' && TL.on); if (on === st.on) return; st.on = on; im.count = on ? all : tall; near.forEach(o => { o.visible = on }) }
  st.tick = tick;
  st.load = () => st.ready || (st.ready = new Promise((ok, no) => { const s = document.createElement('script'), q = (document.querySelector('script[src*="js/cityxy.js"]') || { src: '' }).src.split('?')[1]; s.src = 'data/cityxy.js' + (q ? '?' + q : ''); s.onload = () => { try { build(); ok() } catch (e) { console.error(e); no(e) } }; s.onerror = () => { st.ready = null; no(new Error('cityxy')) }; document.head.appendChild(s) }));
  return st
})();
