/* 時間軸的光影：上午、黃昏、夜間（Sean 2026/12/28）。史實無關，都是示意；上午沿用主頁春秋分 9:00 */
const TLSUN = (() => {
  let k = 'am', keep = null, mul = 1; const dome = new Map();
  /* 黃昏：太陽在西南西、仰角 11°（示意，不對應特定日期），沿貴陽街照進來 */
  const AZ = 262 * Math.PI / 180, EL = 11 * Math.PI / 180, D = new T.Vector3(Math.sin(AZ) * Math.cos(EL), Math.sin(EL), -Math.cos(AZ) * Math.cos(EL));
  const sky = () => { const m = new T.Mesh(new T.SphereGeometry(1, 32, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false, uniforms: { uD: { value: D } }, vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}', fragmentShader: `varying vec3 vD;uniform vec3 uD;void main(){vec3 d=normalize(vD);float h=max(d.y,0.),s=max(dot(d,uD),0.),w=.5+.5*dot(normalize(d.xz+1e-5),normalize(uD.xz));
 vec3 lo=mix(vec3(.80,.66,.66),vec3(.98,.70,.44),w),mi=mix(vec3(.62,.60,.70),vec3(.90,.68,.58),w),hi=vec3(.36,.47,.66);vec3 c=mix(lo,mi,smoothstep(0.,.18,h));c=mix(c,hi,smoothstep(.1,.62,h));
 c+=vec3(1.,.55,.2)*pow(s,24.)*.3+vec3(1.,.8,.5)*pow(s,400.)*.2;c=mix(min(c,1.),vec3(1.,.985,.9),smoothstep(.9995,.9997,s));gl_FragColor=vec4(c,1.);}` })); m.frustumCulled = false; m.renderOrder = -1e9; return m };
  /* 三種光：am 上午、dusk 黃昏、night 夜間。主頁場景的夜景（窗光、橋燈）沿用原本的夜景鈕 */
  const LK = {
    dusk: { dir: D.clone().multiplyScalar(640), sun: 0xff9648, i: 1.55, h: 0xb9a6c0, g: 0x6d5650, hi: .55, fog: 0xe3b596, bg: 0xaca5b6, sc: [1.7, .72, .24], sky: 0x75688a, low: 0xd4823f, dk: .62, n: .45, l: .55 },
    night: { dir: new T.Vector3(-260, 420, 240), sun: 0x9fb6e6, i: .22, h: 0x6478a8, g: 0x2a2a36, hi: .14, fog: 0x16223a, bg: 0x0b1424, sc: [.07, .09, .13], sky: 0x060b16, low: 0x0d1628, dk: .1, n: 1.15, l: 1 }
  };
  const AM = new T.Vector3(260, 420, 300), P0 = new T.Vector3(), C0 = new T.Vector3(GY.OX + 20, 0, GY.OZ + 60), CS = { dusk: new T.Color(LK.dusk.sun).getHex(), night: new T.Color(LK.night.sun).getHex() };
  function paint(o, i) {
    const v = keep[i], L = LK[k]; o.sun.position.copy(o.sun.target.position).addScaledVector(L ? L.dir : AM, mul); o.sun.target.updateMatrixWorld();
    if (L) { o.sun.color.set(L.sun); o.sun.intensity = L.i; o.hemi.color.set(L.h); o.hemi.groundColor.set(L.g); o.hemi.intensity = L.hi; o.scene.fog.color.set(L.fog); o.scene.background = new T.Color(L.bg) /* 河面倒影拿背景色 */ } else { o.sun.color.copy(v.s); o.sun.intensity = v.i; o.hemi.color.copy(v.h); o.hemi.groundColor.copy(v.g); o.hemi.intensity = v.hi; o.scene.fog.color.copy(v.f); o.scene.background = v.b; v.b.setHex(v.bc) }
  }
  function set(q, a) {
    /* a：{ sun, hemi, scene }[]，今天與歷史兩個場景一起換 */
    if (!keep) keep = a.map(o => ({ s: o.sun.color.clone(), i: o.sun.intensity, h: o.hemi.color.clone(), g: o.hemi.groundColor.clone(), hi: o.hemi.intensity, f: o.scene.fog.color.clone(), b: o.scene.background, bc: o.scene.background.getHex() }));
    for (const o of a) if (!dome.has(o.scene)) { const m = sky(); o.scene.add(m); dome.set(o.scene, m) }
    if (night !== (q === 'night')) { a[0].scene.background = keep[0].b; document.getElementById('v-night').click() }
    k = q; dome.forEach(m => m.visible = q === 'dusk'); const L = LK[q];
    a.forEach(paint);
    const u = GY.RU; if (u) { u.uSun.value.copy(L ? L.dir : AM).normalize(); u.uSc.value.setRGB(...(L ? L.sc : [.3, .28, .25])); u.uSky.value.set(L ? L.sky : 0x9cc7ea); u.uLow.value.set(L ? L.low : 0xc4dbeb); u.uDk.value = L ? L.dk : 1 } GY.uN.value = L ? L.n : 0; GY.uG.value = L ? L.l : 0; GY.GL.forEach(o => o.visible = !!L)
  }
  /* 主頁的採光計算（js/daylight.js）在切換夜景後會晚一點把太陽設回雄鋒，所以每次畫今天的場景前確認一次 */
  const hold = o => { const L = LK[k], t = L ? L.dir : AM; if (o.sun.target.position.distanceToSquared(C0) < 1 && o.sun.position.distanceToSquared(P0.copy(C0).addScaledVector(t, mul)) < 1 && o.sun.color.getHex() === (L ? CS[k] : keep[0].s.getHex())) return false; o.sun.target.position.copy(C0); paint(o, 0); return true };
  /* 離開時間軸：主頁場景的光要完全還原 */
  const off = a => { if (keep) set('am', a); keep = null; k = 'am' };
  /* 地點換了：光對準哪裡、太陽拉多遠（範圍大的場景要遠一點，陰影才蓋得到） */
  const at = (c, m = 1) => { C0.copy(c); mul = m };
  return { set, off, hold, at, get k() { return k } }
})();
