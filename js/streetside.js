/* ---------- 官方人行道與行道樹（Sean 2026/12/25：「行道樹沒倒處都有」「人行道也補齊」「板橋雄鋒附近的人行道、路樹也一起」「再補江翠北的路樹、人行道、公園」） ----------
   資料 data/streetside.js：人行道是內政部圖資；台北市的樹是逐棵座標與樹高，新北是空拍圖判讀。
   STSIDE.trees()／walk() 給 js/southwest.js 的四塊街道用；build() 畫雄鋒附近與江翠北側（一直顯示） */
const STSIDE = (() => {
  const D = STREETSIDE;
  const fm = (c, k = .42) => { const m = new T.MeshStandardMaterial({ color: c, roughness: 1, side: T.DoubleSide }); dimN(m, k); return m };
  /* 平鋪多邊形：list＝[[外圈, 內圈…]…]，座標除以 q */
  const flat = (list, y, q) => {
    const P = []; for (const rs of list) {
      const v = r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(new T.Vector2(r[i] / q, r[i + 1] / q)); return o }, ct = v(rs[0]), hs = rs.slice(1).map(v);
      if (T.ShapeUtils.isClockWise(ct)) ct.reverse(); hs.forEach(h => { if (!T.ShapeUtils.isClockWise(h)) h.reverse() });
      const a = ct.concat(...hs); for (const t of T.ShapeUtils.triangulateShape(ct, hs)) for (const i of [t[0], t[2], t[1]]) P.push(a[i].x, y, a[i].y)
    } return P
  };
  const mesh = (P, m, par) => { const g = new T.BufferGeometry(), N = new Float32Array(P.length); for (let i = 1; i < N.length; i += 3) N[i] = 1; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); const o = new T.Mesh(g, m); o.receiveShadow = true; par.add(o); return o };
  /* 樹：樹冠大小跟著樹高 */
  function trees(k, par, near) {
    let a = D.T[k]; if (k === 'hf' || k === 'gq') a = a.filter((_, i) => { const j = i - i % 3; return !inPoly(a[j] / 2, a[j + 1] / 2, [[-70, -46], [-3, -74], [1, -66], [-42, -9]]) });   /* 資訊公園的樹在 js/infopark.js */
    if (k === 'wh') a = a.filter((_, i) => { const j = i - i % 3; return !inPoly(a[j] / 2, a[j + 1] / 2, [[3066, -1785], [3144, -1764], [3140, -1746], [3090, -1751], [3083, -1735], [3058, -1742]]) && !BKPARK.mine(a[j] / 2, a[j + 1] / 2) && !HGJ.tree(a[j] / 2, a[j + 1] / 2) && !(typeof OLDH !== 'undefined' && OLDH.laosongTree && OLDH.laosongTree(a[j] / 2, a[j + 1] / 2)) });   /* 官方座標偏到玉泉公園游泳館屋頂上的樹；艋舺公園的樹在 js/bangka-park.js；老松國小操場中央無樹 */
    if (k === 'wh') { const g = new T.Group(); par.add(g); par = STSIDE.wh = g }   /* 全市實際的樹（js/twtrees.js）載入後整批收起來 */
    const n = a.length / 3; if (!n) return; let sd = 23; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647, o = new T.Object3D(), c = new T.Color(), A = [], B = [];
    for (let i = 0; i < n; i++) { const x = a[i * 3] / 2, z = a[i * 3 + 1] / 2; (near && Math.hypot(x - SITE.x, z - SITE.z) < near ? A : B).push([x, z, a[i * 3 + 2]]) }
    const J = new T.InstancedMesh(new T.CylinderGeometry(.16, .22, 1, 5), fm(0x6e5a48), n); let j = 0;
    for (const [L, g] of [[A, 'round'], [B, 'far']]) {
      if (!L.length) continue; const I = new T.InstancedMesh(crownGeo(g), LEAFV, L.length);
      L.forEach(([x, z, h], i) => {
        const s = Math.min(3.4, Math.max(.95, h * .27)) * (.88 + rn() * .24), y = Math.max(s * .95 + .9, h - s * 1.05);
        o.position.set(x, y, z); o.rotation.set(0, rn() * 6, 0); o.scale.set(s, s * 1.12, s); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setHSL(.27 + rn() * .05, .34, .25 + rn() * .08).convertSRGBToLinear());
        o.position.y = y / 2; o.scale.set(1, y, 1); o.updateMatrix(); J.setMatrixAt(j++, o.matrix)
      });
      I.frustumCulled = false; I.castShadow = g === 'round'; par.add(I)
    } J.frustumCulled = false; par.add(J)
  }
  const walk = (k, par, y) => mesh(flat(D.W[k], y, 10), fm(0xc8c1b4), par), mark = (par, y) => mesh(flat(D.M, y, 10), fm(0x5f9a74), par);
  function build() {
    walk('hf', S, .14); trees('hf', S, 260); trees('gq', S);
    /* 江翠北側河濱：停車場、溜冰場、沙地、球場、操場、礫間公園的紅色步道 */
    const R = D.RP, one = l => l.map(p => [p]), Y = .12, line = (p, w, y) => { const P = []; for (let i = 0; i + 3 < p.length; i += 2) { const [a, b, c, d] = p.slice(i, i + 4), l = Math.hypot(c - a, d - b) || 1, ux = (c - a) / l * w * .3, uz = (d - b) / l * w * .3, nx = -(d - b) / l * w / 2, nz = (c - a) / l * w / 2, q = [[a - ux + nx, b - uz + nz], [c + ux + nx, d + uz + nz], [c + ux - nx, d + uz - nz], [a - ux - nx, b - uz - nz]]; for (const k of [0, 1, 2, 0, 2, 3]) P.push(q[k][0], y, q[k][1]) } return P };
    const circ = (x, z, r, r0, y, n = 28) => { const P = [], p = (a, q) => [x + Math.cos(a) * q, y, z + Math.sin(a) * q]; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; P.push(...p(a, r0), ...p(b, r), ...p(a, r), ...p(a, r0), ...p(b, r0), ...p(b, r)) } return P };
    const smooth = p => { const v = []; for (let i = 0; i < p.length; i += 2) v.push(new T.Vector3(p[i], 0, p[i + 1])); return new T.CatmullRomCurve3(v).getPoints(v.length * 4).flatMap(q => [q.x, q.z]) };
    mesh(flat(one(R.lot), Y, 1), fm(0x62656a), S); mesh(flat(one(R.sand), Y, 1), fm(0xcfc7b2), S); mesh(flat(one(R.blue), Y, 1), fm(0x74b6d2), S); mesh(flat(one(R.pump), Y, 1), fm(0x6a7176), S); mesh(flat(one(R.ball), Y, 1), fm(0xb0604c), S); mesh(line(R.path[0], 3, Y), fm(0xd6cdb8), S);
    mesh([...R.red.flatMap(p => line(smooth(p), 3.4, Y + .03)), ...R.ring.flatMap(([x, z]) => circ(x, z, 11, 8, Y + .04))], fm(0xc4705c), S); mesh(R.disc.flatMap(([x, z, r]) => circ(x, z, r, 0, Y)), fm(0xcac2b2), S);
    /* 停車格 */
    { const P = [], C = [], cc = ['#e8e8e6', '#2f3236', '#8f9498', '#b7bbbe', '#7a2f2a', '#2f4666'].map(c => new T.Color(c).convertSRGBToLinear()), o = new T.Object3D(); let sd = 7; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647, L = [];
      for (const p of R.lot) { const [x0, z0, x1, z1, x2, z2, x3, z3] = p, w = Math.hypot(x1 - x0, z1 - z0), h = Math.hypot(x3 - x0, z3 - z0), ux = (x1 - x0) / w, uz = (z1 - z0) / w, vx = (x3 - x0) / h, vz = (z3 - z0) / h, ry = -Math.atan2(vz, vx);
        for (let r = 4; r < w - 3; r += (Math.round(r / 5.2) & 1) ? 11.4 : 5.4) for (let t = 3; t < h - 2.5; t += 2.7) { const x = x0 + ux * r + vx * t, z = z0 + uz * r + vz * t; P.push(...line([x - ux * 2.4 - vx * 1.35, z - uz * 2.4 - vz * 1.35, x + ux * 2.4 - vx * 1.35, z + uz * 2.4 - vz * 1.35], .13, Y + .03)); if (rn() < .6) L.push([x, z, ry]) } }
      mesh(P, fm(0xe9e8e2, .5), S); const M = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5 }); dimN(M, .4); const I = new T.InstancedMesh(new T.BoxGeometry(1.75, 1.35, 4.2), M, L.length); L.forEach(([x, z, r], i) => { o.position.set(x, .8, z); o.rotation.set(0, r, 0); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, cc[(rn() * 6) | 0]) }); I.frustumCulled = false; S.add(I) }
    /* 操場：外圈鋪面、綠色跑道、紅色球場 */
    { const [x0, z0, x1, z1] = R.oval[0], l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, st = (r, y) => { const p = []; for (let i = 0; i <= 24; i++) { const t = i / 24 * Math.PI, c = Math.cos(t), s = Math.sin(t); p.push(x1 + (-uz * c + ux * s) * r, z1 + (ux * c + uz * s) * r) } for (let i = 0; i <= 24; i++) { const t = i / 24 * Math.PI, c = Math.cos(t), s = Math.sin(t); p.push(x0 + (uz * c - ux * s) * r, z0 + (-ux * c - uz * s) * r) } return flat([[p]], y, 1) };
      mesh(st(23, Y), fm(0xd9d3c4), S); mesh(st(19.5, Y + .03), fm(0x86ad79), S); mesh(st(15, Y + .06), fm(0x8296a8), S); mesh(line([x0, z0, x1, z1], 25, Y + .09).slice(), fm(0xb4654f), S) }
  }
  return { trees, walk, mark, flat, build }
})();
