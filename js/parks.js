/* ---------- 板橋、三重、萬華、中和、中正的公園綠地（Sean 2026/12/23：「四區+中正區的公園綠地也全加」；資料 data/parks.js） ----------
   範圍是實際輪廓；樹遠近分兩級，之後由 zoneInstances() 分區，畫面外的不畫 */
{
  const D = PARKS; let sd = 47; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const mat = c => { const m = new T.MeshStandardMaterial({ color: c, roughness: 1 }); dimN(m, .42); return m };
  /* 山邊的公園貼著地形：三角形切到 30 m 以下，每個頂點取地形高 */
  const up = (x, z, y) => Math.max(y, TER.mesh(x, z) + .7);
  const tri = (P, N, y, a, b, c) => {
    const e = [[a, b, c], [b, c, a], [c, a, b]].map(([p, q, r]) => [p.distanceTo(q), p, q, r]).sort((p, q) => q[0] - p[0])[0];
    if (e[0] > 30 && Math.max(TER.mesh(a.x, a.y), TER.mesh(b.x, b.y), TER.mesh(c.x, c.y), TER.mesh((a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3)) > -4) { const [, p, q, r] = e, m = p.clone().lerp(q, .5); tri(P, N, y, p, m, r); tri(P, N, y, m, q, r); return }
    for (const v of [a, b, c]) { P.push(v.x, up(v.x, v.y, y), v.y); N.push(0, 1, 0) }
  };
  const flat = (list, y, m) => {
    const P = [], N = [];
    for (const rs of list) {
      const v = r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(new T.Vector2(r[i], r[i + 1])); return o }, ct = v(rs[0]), hs = rs.slice(1).map(v);
      if (T.ShapeUtils.isClockWise(ct)) ct.reverse(); hs.forEach(h => { if (!T.ShapeUtils.isClockWise(h)) h.reverse() });
      const all = ct.concat(...hs); for (const t of T.ShapeUtils.triangulateShape(ct, hs)) tri(P, N, y, all[t[0]], all[t[2]], all[t[1]])
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    const o = new T.Mesh(g, m); o.receiveShadow = true; S.add(o)
  };
  flat(D.G.lawn, .035, M.grass); flat(D.G.wood, .045, mat(0x5f8a48)); flat(D.G.wet, .04, mat(0x86a06a));
  /* 樹：資料由近到遠。2.5 km 內用 20 面體，更遠用 8 面體；手機少種最遠的 */
  {
    const b = atob(D.T), v = new DataView(Uint8Array.from(b, c => c.charCodeAt(0)).buffer), n = Math.min(b.length / 4, LITE ? 1200 : IOS ? 11000 : 1e9), X = i => v.getInt16(i * 4, true), Z = i => v.getInt16(i * 4 + 2, true);
    let near = 0; while (near < n && Math.hypot(X(near) - SITE.x, Z(near) - SITE.z) < 2500) near++;
    const o = new T.Object3D(), c = new T.Color();
    for (const [g, a, e] of [[new T.IcosahedronGeometry(1, 0), 0, near], [new T.OctahedronGeometry(1.15, 0), near, n]]) {
      if (e <= a) continue; g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); const I = new T.InstancedMesh(g, LEAFV, e - a);
      for (let i = a; i < e; i++) {
        const s = 3.1 * (.75 + rn() * .6); o.position.set(X(i), Math.max(0, TER.mesh(X(i), Z(i))) + 1.6 + s * .8, Z(i)); o.rotation.set(0, rn() * 6.28, 0); o.scale.set(s, s * (1 + rn() * .25), s); if (HGJ.park(X(i), Z(i)) || (typeof OLDH !== 'undefined' && OLDH.laosongTree && OLDH.laosongTree(X(i), Z(i)))) o.scale.setScalar(0);   /* 西本願寺的樹在 js/honganji-old.js；老松國小操場中央無樹 */ o.updateMatrix(); I.setMatrixAt(i - a, o.matrix);
        I.setColorAt(i - a, c.setHSL(.27 + (rn() - .5) * .05, .33 + (rn() - .5) * .1, .27 + (rn() - .5) * .08).convertSRGBToLinear())
      }
      I.frustumCulled = false; S.add(I)
    }
  }
  /* 標籤：面積越大，越遠就看得到。第 5 個元素帶給搜尋用：區、面積 */
  for (const [t, dt, x, z, a] of D.L) JN.labels.push(['🌳 ' + t, 'pk', [x, Math.max(0, TER.mesh(x, z)) + 10, z], a < 2000 ? 350 : a < 1e4 ? 600 : a < 5e4 ? 1200 : a < 2e5 ? 2200 : 3500, { dt, area: a }])
}
