/* ---------- A2／A3／A7／A8 廚房窗（Sean 2026/12/24：「請依之前給的樣品屋顯示其細節、材質」） ----------
   依樣品屋照片：米白烤漆鋁框，直向四等分、下段一排矮固定窗；框料外側是平的，內緣退一階壓條，玻璃邊有深色膠條；
   窗框下緣直接接灰色石英石擋水，交界打透明矽利康。橫框高度由官方照片比例（上下玻璃約 7:1）換算。
   晚上開燈時玻璃會映出室內（平面反射，只在夜景、看得到這面窗時才算） */
window.KWIN = (() => {
  let rt = null, box = null, frame = 0, last = '', W = null;
  const u = { uR: { value: null }, uM: { value: new T.Matrix4() }, uK: { value: 0 } }, vc = new T.PerspectiveCamera(), key = new T.Matrix4();
  const glassM = fresnelGlass(new T.MeshStandardMaterial({ color: 0xc4d8d2, transparent: true, opacity: .09, roughness: .03, metalness: .15, depthWrite: false, side: T.DoubleSide }), { refl: .5, edge: .6 });
  { const a = glassM.onBeforeCompile; glassM.onBeforeCompile = sh => {
    a(sh); Object.assign(sh.uniforms, u); sh.vertexShader = 'uniform mat4 uM;varying vec4 vRf;varying vec3 vWp;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n {vec4 w=modelMatrix*vec4(transformed,1.);vRf=uM*w;vWp=w.xyz;}');
    /* 反射圖已是螢幕色：換回線性乘上雙層玻璃的反射率，再以「加亮」的方式疊上去，外面的燈火仍看得到 */
    sh.fragmentShader = 'uniform sampler2D uR;uniform float uK;varying vec4 vRf;varying vec3 vWp;\n' + sh.fragmentShader.replace('#include <encodings_fragment>', `#include <encodings_fragment>
 if(uK>.5){vec2 q=vRf.xy/vRf.w;if(vRf.w>0.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float c=clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),F=.1+.9*pow(1.-c,5.);
  vec3 r=pow(pow(texture2D(uR,q).rgb,vec3(2.2))*F*1.25,vec3(.4545));float m=clamp(max(r.r,max(r.g,r.b)),.1,.92);gl_FragColor=vec4(r/m,m);}}`) }; glassM.customProgramCacheKey = () => 'kwin'; glassM.__lin = 1 }
  /* H＝室內建構工具；[u0,u1]×v＝平面圖座標，y0–y1＝離地高度 */
  function build(H, u0, u1, v, y0, y1) {
    const { PT, FY } = H, mF = H.M.mWinF, mk = (n, c, o) => H.M[n] || (H.M[n] = H.M.M7(c, o)), mB = mk('mWinBead', 0xcfc7b2, { roughness: .35 }), mG = mk('mWinGask', 0x2b2c2b, { roughness: .8 }), mS = mk('mWinSil', 0xd9dad4, { roughness: .15 });
    const [xa, zw] = PT(u0, v), [xb] = PT(u1, v), inn = Math.sign(PT(u0, v + 10)[1] - zw), x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), L = x1 - x0, D = .07, z = zw + inn * .031, g = new T.Group(); g.position.y = FY; IG.add(g);
    const bar = (w, h, x, y, d = D, m = mF, zz = z) => { const o = new T.Mesh(new T.RoundedBoxGeometry(w, h, d, 2, .004), m); o.position.set(x, y, zz); g.add(o) };
    const SW = .05, BH = .045, TH = .045, MW = .052, HW = .055, yT = 1.195, xs = [x0 + SW]; for (let i = 1; i < 4; i++) xs.push(x0 + L * i / 4); xs.push(x1 - SW);
    bar(L, BH, (x0 + x1) / 2, y0 + BH / 2); bar(L, TH, (x0 + x1) / 2, y1 - TH / 2); for (const q of [x0 + SW / 2, x1 - SW / 2]) bar(SW, y1 - y0 - BH - TH, q, (y0 + BH + y1 - TH) / 2);
    for (let i = 1; i < 4; i++) bar(MW, y1 - y0 - BH - TH, xs[i], (y0 + BH + y1 - TH) / 2, D - .002);
    const bead = [], gask = [], pane = new T.PlaneGeometry(1, 1), zi = z + inn * .012, W0 = [];
    for (let i = 0; i < 4; i++) {
      const a = i ? xs[i] + MW / 2 : xs[0], b = i < 3 ? xs[i + 1] - MW / 2 : xs[4], xc = (a + b) / 2; bar(b - a, HW, xc, yT, D - .004);
      for (const [c, d] of [[y0 + BH, yT - HW / 2], [yT + HW / 2, y1 - TH]]) {
        const yc = (c + d) / 2, B = .013, K = .004;
        for (const [l, t, zz] of [[bead, B, zi], [gask, K, z + inn * .004]]) { const e = l === gask ? B : 0; l.push([b - a - 2 * e, t, xc, c + e + t / 2, zz], [b - a - 2 * e, t, xc, d - e - t / 2, zz], [t, d - c - 2 * e - 2 * t, a + e + t / 2, yc, zz], [t, d - c - 2 * e - 2 * t, b - e - t / 2, yc, zz]) }
        const o = new T.Mesh(pane, glassM); o.scale.set(b - a - .02, d - c - .02, 1); o.position.set(xc, yc, z); if (inn < 0) o.rotation.y = Math.PI; g.add(o); W0.push(o)
      }
    }
    for (const [l, m, t] of [[bead, mB, .022], [gask, mG, .006]]) { const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), m, l.length), o = new T.Object3D(); l.forEach(([w, h, x, y, zz], i) => { o.position.set(x, y, zz); o.scale.set(w, h, t); o.updateMatrix(); im.setMatrixAt(i, o.matrix) }); im.frustumCulled = false; g.add(im) }
    bar(L - .004, .006, (x0 + x1) / 2, y0 + .003, .006, mS, z + inn * (D / 2 + .003));                                      // 窗框與石英石交界的矽利康
    W = { g, W0, c: [(x0 + x1) / 2, (y0 + y1) / 2, z], inn, half: [L / 2, (y1 - y0) / 2] }; last = ''
  }
  const reset = () => { W = null; u.uK.value = 0 };
  const fr = new T.Frustum(), N = new T.Vector3(), P = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), Q = new T.Vector4(), pl = new T.Plane(), sph = new T.Sphere();
  function tick() {
    const on = W && W.g.parent && IG.visible && night && !HQ.pano && FPM.on; if (!on) { u.uK.value = 0; last = ''; return }
    W.g.updateWorldMatrix(true, false); P.set(...W.c).applyMatrix4(W.g.matrixWorld); N.set(0, 0, W.inn).transformDirection(W.g.matrixWorld); A.copy(cam.position).sub(P); const dist = A.dot(N);
    cam.updateMatrixWorld(); fr.setFromProjectionMatrix(key.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); sph.set(P, W.half[0] + .1); if (dist < .05 || A.length() > 9 || !fr.intersectsSphere(sph)) { u.uK.value = 0; last = ''; return }
    frame++; const k = cam.matrixWorld.elements.map(q => q.toFixed(3)).join() + cam.fov.toFixed(1) + cam.aspect.toFixed(3); if (k === last ? frame % 30 : last && frame % 2) return; last = k;   /* 動的時候隔一格更新，停下來約半秒一次 */
    const s = R.getDrawingBufferSize(new T.Vector2()), f = Math.min(1, 1024 / Math.max(s.x, s.y)) * (LITE ? .4 : .7), w = Math.max(64, s.x * f | 0), h = Math.max(64, s.y * f | 0);
    if (!rt) { rt = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter }); rt.texture.encoding = T.sRGBEncoding; u.uR.value = rt.texture } else if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    /* 鏡中的攝影機：位置、視線、上方向都對窗面鏡射；近平面斜切在窗面上，窗外的東西不會被照進來 */
    vc.position.copy(cam.position).addScaledVector(N, -2 * dist); cam.getWorldDirection(A); A.addScaledVector(N, -2 * A.dot(N)); B.set(0, 1, 0).transformDirection(cam.matrixWorld); B.addScaledVector(N, -2 * B.dot(N)); vc.up.copy(B); vc.lookAt(B.copy(vc.position).add(A)); vc.projectionMatrix.copy(cam.projectionMatrix); vc.layers.mask = cam.layers.mask; vc.updateMatrixWorld(); vc.matrixWorldInverse.copy(vc.matrixWorld).invert();
    u.uM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(N, P).applyMatrix4(vc.matrixWorldInverse); const e = vc.projectionMatrix.elements, c = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant - .04);
    Q.set((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c.multiplyScalar(2 / c.dot(Q)); e[2] = c.x; e[6] = c.y; e[10] = c.z + 1; e[14] = c.w;
    const t0 = R.getRenderTarget(), ac = R.autoClear, nu = R.shadowMap.needsUpdate, col = R.getClearColor(new T.Color()), al = R.getClearAlpha(); W.W0.forEach(o => o.visible = false);
    R.shadowMap.needsUpdate = false; R.autoClear = true; R.setClearColor(0, 1); R.setRenderTarget(rt); R.clear(); R.render(IS, vc); R.setRenderTarget(t0); R.setClearColor(col, al); R.autoClear = ac; R.shadowMap.needsUpdate = nu; W.W0.forEach(o => o.visible = true); u.uK.value = 1
  }
  return { build, tick, reset, get rt() { return rt } }
})();
