/* ---------- 中正紀念堂三層平台的細部：白石欄杆、雲紋望柱、御路浮雕、門柱浮雕（Sean 2027/1/1：三層平台「三台都要」，附現場照片） ----------
   平台、階梯本身在 js/tpelm.js 的 cks()；鏡頭靠近才載入這支，和殿內（js/ckshall.js）放在同一組，座標相同：x＝往正門、y＝高、z＝面向正門的右手邊。
   照照片：望柱是方柱上面一段圓柱形的雲紋，扶手是圓的，扶手下有雲朵形的托，下面是實心石板；門柱上一格梅花、一格圓形壽字。
   推估：望柱間距、欄杆高度、浮雕的格數 */
const CKSD = (() => {
  const C = h => TPELM.C(h), V3 = (x, y, z) => new T.Vector3(x, y, z), W = 18.75, N = 7.75;
  /* 合併幾何，帶頂點顏色 */
  function merge(L, hex) { const p = [], n = [], c = [], k = C(hex); for (let g of L) { if (g.index) g = g.toNonIndexed(); p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array) } for (let i = 0; i < p.length; i += 3) c.push(k.r, k.g, k.b); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g }
  const at = (g, x, y, z) => g.applyMatrix4(new T.Matrix4().makeTranslation(x, y, z));
  function build() {
    const G = new T.Group(), mat = TPELM.litMat(.48, 0xfff0d8), posts = [], caps = [], rails = [];
    /* 一段欄杆：a、b 是兩端的腳（含高度），斜的也可以 */
    const run = (a, b) => { const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.round(L / 3)), yaw = Math.atan2(-(b.z - a.z), b.x - a.x), sl = (b.y - a.y) / L; for (let i = 0; i <= n; i++) posts.push([V3().lerpVectors(a, b, i / n), yaw]); for (let i = 0; i < n; i++) for (const f of [.25, .75]) caps.push([V3().lerpVectors(a, b, (i + f) / n), yaw]);
      const M = new T.Matrix4().makeRotationY(yaw), m = a.clone().add(b).multiplyScalar(.5), sh = new T.Matrix4().set(1, 0, 0, 0, sl, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), put = g => { g.applyMatrix4(sh); g.applyMatrix4(M); at(g, m.x, m.y, m.z); rails.push(g) };
      put(at(new T.BoxGeometry(L, .52, .2), 0, .28, 0)); put(at(new T.BoxGeometry(L, .1, .3), 0, .05, 0)); put(at(new T.CylinderGeometry(.13, .13, L, 8, 1, true).rotateZ(Math.PI / 2), 0, .98, 0)) };
    /* 三層平台四周，階梯的地方留開口 */
    for (const [a0, y] of [[62, 5.05], [52, 10.05], [42.5, 14.55]]) { const a = a0 - .35; run(V3(-a, y, -a), V3(-a, y, a)); for (const s of [-1, 1]) { run(V3(a, y, s * W), V3(a, y, s * a)); run(V3(-a, y, s * a), V3(-N, y, s * a)); run(V3(N, y, s * a), V3(a, y, s * a)) } }
    run(V3(42.15, 14.55, -7.6), V3(42.15, 14.55, 7.6));   /* 最上層正中央、御路上方也有欄杆（照 Sean 從平台往自由廣場拍的照片） */
    /* 階梯兩旁 */
    for (const [d, y1, y0] of [[42.5, 14.5, 10], [52.9, 10, 5], [63.3, 5, 0]]) { const e = d + 7.98; for (const s of [-1, 1]) { const q = (k, y, w) => [V3(k, y + .3, s * w), V3(s * w, y + .3, k), V3(s * w, y + .3, -k)], A = [q(d + .3, y1, 18.4)[0], q(d + .3, y1, 7.4)[1], q(d + .3, y1, 7.4)[2]], B = [q(e - .2, y0, 18.4)[0], q(e - .2, y0, 7.4)[1], q(e - .2, y0, 7.4)[2]]; for (let i = 0; i < 3; i++) run(A[i], B[i]) } }
    const lathe = new T.LatheGeometry([[.17, 1.16], [.2, 1.2], [.17, 1.3], [.215, 1.37], [.175, 1.46], [.215, 1.54], [.175, 1.63], [.21, 1.72], [.14, 1.79], [0, 1.8]].map(q => new T.Vector2(...q)), 8), post = merge([at(new T.BoxGeometry(.4, 1.16, .4), 0, .58, 0), lathe], '#efede7'), cap = merge([at(new T.SphereGeometry(1, 7, 4).scale(.27, .2, .1), 0, .7, 0)], '#e2dfd7');
    for (const [g, L] of [[post, posts], [cap, caps]]) { const I = new T.InstancedMesh(g, mat, L.length), o = new T.Object3D(); L.forEach(([p, yaw], i) => { o.position.copy(p); o.rotation.y = yaw; o.updateMatrix(); I.setMatrixAt(i, o.matrix) }); I.frustumCulled = false; G.add(I) }
    G.add(new T.Mesh(merge(rails, '#eae8e1'), mat));

    /* ---------- 浮雕 ---------- 用貼圖畫亮邊和暗邊 */
    const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#e9e7e1'; g.fillRect(0, 0, w, h); f((path, lw) => { for (const [d, k] of [[3, '#a5a49d'], [-2, '#ffffff'], [0, '#eceae4']]) { g.save(); g.translate(d, d); g.strokeStyle = k; g.lineWidth = lw; g.lineJoin = 'miter'; g.beginPath(); path(g); g.stroke(); g.restore() } }, g); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t };
    const P = pts => g => pts.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)), pan = tex(256, 720, e => {
      e(g => g.rect(14, 14, 228, 332), 9); e(g => g.rect(14, 374, 228, 332), 9);
      /* 梅花 */ e(g => { for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.5708; g.moveTo(128 + Math.cos(a) * 32 + 25, 180 + Math.sin(a) * 32); g.arc(128 + Math.cos(a) * 32, 180 + Math.sin(a) * 32, 25, 0, 6.283) } }, 7); e(g => { for (let i = 0; i < 10; i++) { const a = i * .6283; g.moveTo(128 + Math.cos(a) * 8, 180 + Math.sin(a) * 8); g.lineTo(128 + Math.cos(a) * 30, 180 + Math.sin(a) * 30) } }, 4);
      /* 回紋角 */ for (const y of [0, 360]) for (const sx of [1, -1]) for (const sy of [1, -1]) { const X = x => 128 + sx * x, Y = k => y + 180 + sy * k; e(P([[X(22), Y(150)], [X(22), Y(112)], [X(92), Y(112)], [X(92), Y(66)], [X(64), Y(66)], [X(64), Y(88)]]), 9) }
      /* 圓形壽字 */ e(g => { g.moveTo(206, 540); g.arc(128, 540, 78, 0, 6.283) }, 10); e(P([[128, 474], [128, 606]]), 9); for (const [y, w] of [[498, 30], [519, 50], [540, 58], [561, 50], [582, 30]]) e(P([[128 - w, y], [128 + w, y]]), 8)
    });
    const lit = m => { const e = { get emissiveIntensity() { return m.emissiveIntensity }, set emissiveIntensity(v) { m.emissiveIntensity = v * .6 } }; nightMats.push(e); return m }, rm = t => lit(new T.MeshStandardMaterial({ map: t, roughness: .8, emissive: 0xfff0d8, emissiveMap: t, emissiveIntensity: 0 })), pm = rm(pan);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const q = new T.Mesh(new T.PlaneGeometry(2.3, 6.47), pm); q.position.set(25.83, 21.6 + i * 6.75, s * 7.05); q.rotation.y = Math.PI / 2; G.add(q) }
    /* 御路：每一段中央一個國徽（圖案位置依維基百科「丹陛為國徽圖案」），外圍雲紋是示意 */
    const way = rm(tex(768, 512, (e, g) => { e(g => g.rect(20, 20, 728, 472), 9); e(g => { g.moveTo(530, 256); g.arc(384, 256, 146, 0, 6.283) }, 10); e(g => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 - Math.PI / 2; for (const s of [-1, 1]) { g.moveTo(384 + Math.cos(a) * 120, 256 + Math.sin(a) * 120); g.lineTo(384 + Math.cos(a + s * .262) * 68, 256 + Math.sin(a + s * .262) * 68) } } }, 4); e(g => { g.moveTo(444, 256); g.arc(384, 256, 60, 0, 6.283) }, 7); for (const sx of [1, -1]) for (const [x, y, r] of [[230, 110, 34], [290, 170, 26], [230, 256, 40], [290, 342, 26], [230, 402, 34]]) e(g => { g.moveTo(384 + sx * x + r, y); g.arc(384 + sx * x, y, r, 0, 5); g.moveTo(384 + sx * x + r * .5, y); g.arc(384 + sx * x, y, r * .5, 0, 4.4) }, 7) }));
    for (const [d, y1, y0] of [[42.5, 14.5, 10], [52.9, 10, 5], [63.3, 5, 0]]) { const e = 7.98, L = Math.hypot(e, y1 - y0), q = new T.Mesh(new T.PlaneGeometry(13.4, L - .5), way); q.rotation.set(-Math.PI / 2, 0, 0); const H = new T.Group(); H.add(q); H.rotation.order = 'YXZ'; H.rotation.y = Math.PI / 2; H.rotation.x = Math.atan2(y1 - y0, e); H.position.set(d + e / 2, (y1 + y0) / 2 + .2, 0); G.add(H) }
    return G
  }
  return { build }
})();
