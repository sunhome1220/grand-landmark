/* 時間軸的光影：上午、黃昏、夜間，並支援白天依年代流動的太陽弧線（清晨→正午→午後）。 */
const TLSUN = (() => {
  let k = 'am', keep = null, mul = 1, flowOn = false; const dome = new Map();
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
  const AM = new T.Vector3(260, 420, 300), AM_CUR = AM.clone(), P0 = new T.Vector3(), C0 = new T.Vector3(GY.OX + 20, 0, GY.OZ + 60), CS = { dusk: new T.Color(LK.dusk.sun).getHex(), night: new T.Color(LK.night.sun).getHex() };
  /* 白天太陽流動色票（清晨東光 → 正午亮白 → 午後暖陽，始終維持白天不變黑夜） */
  const C_MORN = new T.Color(0xffe2b4), C_NOON = new T.Color(0xfff8ec), C_AFT = new T.Color(0xffc985);
  const F_MORN = new T.Color(0xe6dfd3), F_NOON = new T.Color(0xcfdceb), F_AFT = new T.Color(0xe8d4be);
  const B_MORN = new T.Color(0xaec6df), B_NOON = new T.Color(0x88b4e3), B_AFT = new T.Color(0xaab8d2);
  const flowState = { sun: new T.Color(0xfff3df), si: 1.35, hi: .75, fog: new T.Color(0xcfdceb), bg: new T.Color(0x88b4e3) };
  function paint(o, i) {
    const v = keep[i], L = LK[k];
    if (L) {
      o.sun.position.copy(o.sun.target.position).addScaledVector(L.dir, mul); o.sun.target.updateMatrixWorld();
      o.sun.color.set(L.sun); o.sun.intensity = L.i; o.hemi.color.set(L.h); o.hemi.groundColor.set(L.g); o.hemi.intensity = L.hi; o.scene.fog.color.set(L.fog); o.scene.background = new T.Color(L.bg); /* 河面倒影拿背景色 */
    } else if (flowOn) {
      o.sun.position.copy(o.sun.target.position).addScaledVector(AM_CUR, mul); o.sun.target.updateMatrixWorld();
      o.sun.color.copy(flowState.sun); o.sun.intensity = flowState.si;
      o.hemi.color.copy(v.h); o.hemi.groundColor.copy(v.g); o.hemi.intensity = flowState.hi;
      o.scene.fog.color.copy(flowState.fog); o.scene.background = v.b; v.b.copy(flowState.bg);
    } else {
      o.sun.position.copy(o.sun.target.position).addScaledVector(AM, mul); o.sun.target.updateMatrixWorld();
      o.sun.color.copy(v.s); o.sun.intensity = v.i; o.hemi.color.copy(v.h); o.hemi.groundColor.copy(v.g); o.hemi.intensity = v.hi; o.scene.fog.color.copy(v.f); o.scene.background = v.b; v.b.setHex(v.bc);
    }
  }
  function set(q, a) {
    /* a：{ sun, hemi, scene }[]，今天與歷史兩個場景一起換 */
    if (!keep) keep = a.map(o => ({ s: o.sun.color.clone(), i: o.sun.intensity, h: o.hemi.color.clone(), g: o.hemi.groundColor.clone(), hi: o.hemi.intensity, f: o.scene.fog.color.clone(), b: o.scene.background, bc: o.scene.background.getHex() }));
    for (const o of a) if (!dome.has(o.scene)) { const m = sky(); o.scene.add(m); dome.set(o.scene, m) }
    if (night !== (q === 'night')) { a[0].scene.background = keep[0].b; document.getElementById('v-night').click() }
    k = q; if (q !== 'am') flowOn = false; dome.forEach(m => m.visible = q === 'dusk'); const L = LK[q];
    a.forEach(paint);
    const u = GY.RU; if (u) { u.uSun.value.copy(L ? L.dir : (flowOn ? AM_CUR : AM)).normalize(); u.uSc.value.setRGB(...(L ? L.sc : [.3, .28, .25])); u.uSky.value.set(L ? L.sky : 0x9cc7ea); u.uLow.value.set(L ? L.low : 0xc4dbeb); u.uDk.value = L ? L.dk : 1 } GY.uN.value = L ? L.n : 0; GY.uG.value = L ? L.l : 0; GY.GL.forEach(o => o.visible = !!L)
  }
  /* 白天太陽弧線流動：每跨一個時代連續循環「清晨東光 → 正午高光 → 午後暖陽」 */
  function flow(e, a) {
    if (k !== 'am' || !keep) return;
    const p = .5 + .5 * Math.sin((e - 4.0) * Math.PI * 1.15 - .3); /* 0 清晨、0.5 正午、1 午後 */
    const az = (108 + 142 * p) * Math.PI / 180;
    const el = (24 + 38 * Math.sin(p * Math.PI)) * Math.PI / 180;
    const r = 560;
    AM_CUR.set(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, -Math.cos(az) * Math.cos(el) * r);
    const t = p < .5 ? p * 2 : (p - .5) * 2;
    if (p < .5) {
      flowState.sun.copy(C_MORN).lerp(C_NOON, t);
      flowState.fog.copy(F_MORN).lerp(F_NOON, t);
      flowState.bg.copy(B_MORN).lerp(B_NOON, t);
      flowState.si = 1.26 + .18 * t;
      flowState.hi = .68 + .12 * t;
    } else {
      flowState.sun.copy(C_NOON).lerp(C_AFT, t);
      flowState.fog.copy(F_NOON).lerp(F_AFT, t);
      flowState.bg.copy(B_NOON).lerp(B_AFT, t);
      flowState.si = 1.44 - .12 * t;
      flowState.hi = .80 - .15 * t;
    }
    flowOn = true;
    a.forEach(paint);
    const u = GY.RU;
    if (u) {
      u.uSun.value.copy(AM_CUR).normalize();
      u.uSc.value.setRGB(.3 + .38 * Math.pow(Math.abs(p - .5) * 2, 1.5), .28 + .1 * p, .25 - .06 * Math.pow(p, 1.5));
      u.uDk.value = .94 + .06 * Math.sin(p * Math.PI);
    }
  }
  function resetFlow(a) {
    flowOn = false;
    AM_CUR.copy(AM);
    if (k === 'am' && keep) {
      a.forEach(paint);
      const u = GY.RU; if (u) { u.uSun.value.copy(AM).normalize(); u.uSc.value.setRGB(.3, .28, .25); u.uDk.value = 1 }
    }
  }
  /* 主頁的採光計算（js/daylight.js）在切換夜景後會晚一點把太陽設回雄鋒，所以每次畫今天的場景前確認一次 */
  const hold = o => { const L = LK[k], t = L ? L.dir : (flowOn ? AM_CUR : AM), col = L ? CS[k] : (flowOn ? flowState.sun.getHex() : keep[0].s.getHex()); if (o.sun.target.position.distanceToSquared(C0) < 1 && o.sun.position.distanceToSquared(P0.copy(C0).addScaledVector(t, mul)) < 1 && o.sun.color.getHex() === col) return false; o.sun.target.position.copy(C0); paint(o, 0); return true };
  /* 離開時間軸：主頁場景的光要完全還原 */
  const off = a => { flowOn = false; if (keep) set('am', a); keep = null; k = 'am' };
  /* 地點換了：光對準哪裡、太陽拉多遠（範圍大的場景要遠一點，陰影才蓋得到） */
  const at = (c, m = 1) => { C0.copy(c); mul = m };
  return { set, flow, resetFlow, off, hold, at, get k() { return k }, get flowOn() { return flowOn } }
})();
