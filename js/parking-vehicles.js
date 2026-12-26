// 停車場裡的汽車、機車造型（都是示意，沒有照特定車款）；顏色由 parking-model.js 上
const PKV = (() => {
  const lin = c => new T.Color(c).convertSRGBToLinear(), V = (x, z) => new T.Vector2(x, z);
  /* ---- 車：車身用 instanceColor 上色，玻璃、輪子、燈是另一份 ---- */
  function carGeo() {
    const ex = (pts, d) => { const g = new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(...p))), { depth: d, bevelEnabled: true, bevelThickness: .09, bevelSize: .06, bevelSegments: 3 }); g.translate(0, 0, -d / 2); return g };
    const paint = (g, col, f) => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); const N = g.attributes.normal, Q = g.attributes.position, a = new Float32Array(N.count * 3), c = lin(col); for (let i = 0; i < N.count; i++) { const k = f ? f : (.62 + .42 * Math.max(0, N.getY(i)) + .1 * Math.abs(N.getX(i))) * (.72 + .28 * Math.min(1, Q.getY(i) / .7)); a.set([c.r * k, c.g * k, c.b * k], i * 3) } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g };
    const join = L => { const o = new T.BufferGeometry(); for (const k of ['position', 'color']) { const n = L.reduce((s, g) => s + g.attributes[k].array.length, 0), a = new Float32Array(n); let i = 0; for (const g of L) { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length } o.setAttribute(k, new T.BufferAttribute(a, 3)) } return o };
    const body = paint(ex([[-2.2, .34], [2.15, .34], [2.28, .5], [2.24, .74], [2.0, .86], [1.05, .98], [.35, 1.42], [-.2, 1.5], [-1.1, 1.46], [-1.75, 1.08], [-2.22, 1.0], [-2.3, .7]], 1.6), '#ffffff');
    const P2 = [paint(ex([[.98, 1.0], [.33, 1.38], [-.2, 1.45], [-1.08, 1.41], [-1.6, 1.08]], 1.63), '#26313b')], bx = (w, h, d, x, y, z, c, f) => P2.push(paint(new T.BoxGeometry(w, h, d).translate(x, y, z), c, f));
    P2.push(paint(new T.BoxGeometry(.66, .02, 1.34).rotateZ(.529).translate(-1.46, 1.335, 0), '#26313b'), paint(new T.BoxGeometry(.74, .02, 1.4).rotateZ(-.561).translate(.737, 1.262, 0), '#26313b')); bx(4.3, .16, 1.74, -.02, .33, 0, '#26282b'); bx(.05, .2, 1.3, -2.37, .42, 0, '#3a3d41'); bx(2.9, .025, 1.795, -.15, .93, 0, '#8f9499', .8);
    for (const x of [1.4, -1.38]) for (const z of [-.83, .83]) { P2.push(paint(new T.CylinderGeometry(.34, .34, .24, 18).rotateX(Math.PI / 2).translate(x, .34, z), '#1a1b1d')); P2.push(paint(new T.CylinderGeometry(.21, .21, .26, 10).rotateX(Math.PI / 2).translate(x, .34, z), '#b9bec3', .95)) }
    for (const z of [-.62, .62]) { bx(.1, .13, .42, 2.27, .72, z, '#fffbe8', 1.1); bx(.08, .13, .46, -2.31, .84, z, '#e23a30', 1) } bx(.06, .14, .5, -2.36, .6, 0, '#f2f2ee', .95); bx(.06, .16, .9, 2.31, .48, 0, '#2a2d30'); for (const z of [-.98, .98]) bx(.2, .13, .16, .75, 1.02, z, '#2a2d30');
    return [body, join(P2)]
  }
  /* 機車：車身側面輪廓擠出再倒角，車頭朝 +z */
  function scooterGeo() {
    const L = [], c = (g, col, k = 1) => { if (g.index) g = g.toNonIndexed(); g.computeVertexNormals(); const N = g.attributes.normal, a = new Float32Array(N.count * 3), q = lin(col); for (let i = 0; i < N.count; i++) { const f = k * (.68 + .36 * Math.max(0, N.getY(i)) + .1 * Math.abs(N.getX(i))); a.set([q.r * f, q.g * f, q.b * f], i * 3) } g.setAttribute('color', new T.BufferAttribute(a, 3)); L.push(g) };
    const side = (pts, w, col, k, bv = .05) => { const g = new T.ExtrudeGeometry(new T.Shape(pts.map(p => V(...p))), { depth: w, bevelEnabled: true, bevelThickness: bv, bevelSize: bv * .7, bevelSegments: 2 }); g.translate(0, 0, -w / 2); g.rotateY(-Math.PI / 2); c(g, col, k) };
    for (const z of [-.6, .62]) { c(new T.CylinderGeometry(.24, .24, .1, 18).rotateZ(Math.PI / 2).translate(0, .24, z), '#17181a'); c(new T.CylinderGeometry(.13, .13, .115, 12).rotateZ(Math.PI / 2).translate(0, .24, z), '#aab0b5') }
    side([[-.86, .6], [-.78, .72], [-.12, .73], [-.02, .58], [.04, .36], [.1, .3], [.4, .3], [.46, .26], [.36, .2], [-.04, .2], [-.3, .34], [-.6, .46]], .2, '#ffffff'); side([[.4, .3], [.46, .26], [.6, .52], [.62, .98], [.52, 1.04], [.44, .7]], .26, '#ffffff'); side([[.42, .47], [.62, .55], [.86, .47], [.84, .43], [.62, .5], [.44, .43]], .06, '#ffffff', .9, .03);
    side([[-.82, .75], [-.8, .82], [-.45, .85], [-.15, .8], [-.08, .74]], .16, '#1f2022', 1, .06); c(new T.BoxGeometry(.24, .03, .34).translate(0, .32, .22), '#2b2d30'); c(new T.CylinderGeometry(.02, .02, .62, 8).rotateZ(Math.PI / 2).translate(0, 1.06, .5), '#1f2022'); for (const x of [-.26, .26]) { c(new T.CylinderGeometry(.03, .03, .12, 8).rotateZ(Math.PI / 2).translate(x, 1.06, .5), '#1f2022'); c(new T.SphereGeometry(.055, 8, 6).scale(1.2, .8, .4).translate(x * 1.05, 1.24, .52), '#2b2d30'); c(new T.CylinderGeometry(.008, .008, .16, 5).translate(x, 1.15, .51), '#2b2d30') }
    c(new T.SphereGeometry(.085, 12, 8).scale(1.1, .9, .5).translate(0, .93, .66), '#fff8e0', 1.3); c(new T.BoxGeometry(.18, .06, .05).translate(0, .67, -.88), '#e23a30', 1.2); c(new T.BoxGeometry(.16, .11, .02).translate(0, .5, -.86), '#f2f2ee', 1.1);
    const o = new T.BufferGeometry(); for (const k of ['position', 'color']) { const n = L.reduce((q, g) => q + g.attributes[k].array.length, 0), a = new Float32Array(n); let i = 0; for (const g of L) { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length } o.setAttribute(k, new T.BufferAttribute(a, 3)) } return o
  }
  /* ---- 一樓弧形坡道在大樓下方的那段：坡面、兩側牆、天花，跟 site.js 同一條 ---- */
  return { carGeo, scooterGeo }
})();
