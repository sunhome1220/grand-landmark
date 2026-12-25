// 夜間河面的光帶（Sean 2026/12/25「倒影修正指令」：「把倒影改成『遠方燈光被河水拉長、打碎』的樣子」）。由 js/river.js 呼叫。
// 要微調倒影，只改 WATER_FX。
const WATER_FX = {
  opacity: .85,          // 倒影不透明度
  brightness: .5,        // 亮度倍率：原光源的幾成
  saturation: .58,       // 飽和度倍率（城市燈光）
  fireSaturation: .65,   // 飽和度倍率（煙火）
  ripple: .011,          // 波紋強度：光帶左右晃的幅度（弧度）
  rippleSpeed: .35,      // 波紋速度
  breakup: .74,          // 光帶被水紋切斷的程度，0＝不切、1＝切到全黑
  feather: .09,          // 邊緣羽化寬度（佔畫面寬的比例）
  decay: .1,            // 往觀看者方向的衰減長度（弧度，每過一段剩 37%）
  fireDecay: .11,        // 同上，煙火
  bridgeLamp: .5,        // 橋燈光帶的亮度
  shoreLamp: .3,         // 近岸光帶的亮度（要明顯低於遠方主倒影）
  shoreRange: 160,       // 離岸幾公尺內的燈算近岸，越遠越弱
  bridgeBlock: .92,      // 橋擋掉後方光線的比例
  deep: [.03, .068, .118], glow: [.085, .14, .21],   // 夜間水色（sRGB）：低頭看、貼近水平看
  size: { ios: 640, pc: 900 }                        // 鏡像圖長邊像素上限；輕量模式不拍，只剩水色與煙火
};
const STREAK = (() => {
  const F = WATER_FX, C3 = a => new T.Vector3(...a);
  const uniforms = { wxDeep: { value: C3(F.deep) }, wxGlow: { value: C3(F.glow) }, wxA: { value: new T.Vector4(F.opacity * F.brightness, F.breakup, F.ripple, F.feather) }, wxB: { value: new T.Vector4(F.rippleSpeed, F.bridgeLamp / F.brightness, F.bridgeBlock, F.fireSaturation) }, wxSat: { value: F.saturation } };
  /* 水面用。wxN：碎紋大小隨距離換級，在畫面上永遠是幾個像素高，遠處不會糊成一片、也不會閃 */
  const glsl = `uniform vec3 wxDeep,wxGlow;uniform vec4 wxA,wxB;uniform float wxSat;
float wxN(vec2 a,float fw){float l=max(0.,log2(fw)),f=floor(l);return mix(rvN(a*vec2(1.,exp2(-f))),rvN(a*vec2(1.,exp2(-f-1.))+17.),l-f);}
/* 橋：從水面沿反射方向看出去，燈的仰角低於橋面就被擋住；離橋很近時橋下會透一點 */
float wxBridge(vec2 p,vec2 d,float e){float o=1.;for(int i=0;i<8;i++){float h=rvBh[i];if(h<=0.)continue;vec2 a=rvBs[i].xy-p,s=rvBs[i].zw;float c=d.x*s.y-d.y*s.x;if(abs(c)<1e-4)continue;
  float t=(a.x*s.y-a.y*s.x)/c,k=(a.x*d.y-a.y*d.x)/c;if(t<=0.)continue;float q=h/t,b=smoothstep(e*.55,e*1.25,q)*smoothstep(-.03,.03,k)*smoothstep(1.03,.97,k);o*=1.-wxB.z*b*mix(1.,.7,smoothstep(e*6.,e*20.,q));}return o;}
vec3 wxTone(vec3 c,float s){return max(vec3(0.),mix(vec3(dot(c,vec3(.3,.55,.15))),c,s));}
vec3 wxStreaks(vec3 W,vec3 E,vec3 L,float d,float gust,float seen){
 vec3 vp=(viewMatrix*vec4(W,1.)).xyz;float dep=max(L.y,.004),t=rvT*wxB.x;vec2 a=vec2(vp.x/vp.z*52.,log(-vp.z)*260.);float fw=max(length(vec2(dFdx(a.y),dFdy(a.y)))*2.2,1.);
 float n=wxN(a+vec2(t*.5,t*1.7),fw),n2=wxN(a*vec2(.4,.55)+vec2(-t*.4,t*1.1)+41.,fw);   /* 細密的橫紋，慢慢漂 */
 float cut=mix(1.,smoothstep(.36,.74,n*.62+n2*.38)*1.75,wxA.y),wob=(n2-.5)*2.+(n-.5);
 /* 直向的細縫：光帶之間留暗 */
 float gap=smoothstep(.34,.72,rvN(vec2(a.x*2.6+wob*.35,a.y*.012+t*.12)));
 float amp=wxA.z*(.35+smoothstep(.0,.35,dep)*1.5);vec2 D=-normalize(E.xz);vec3 r=vec3(0.);
 if(rvLit>0.&&rvK>.5){vec4 q=rvM*vec4(W,1.);vec2 b=q.xy/q.w,s=vec2(amp*rvF,0.);b.x+=wob*s.x;vec2 fe=smoothstep(vec2(0.),vec2(wxA.w,.02),b)*smoothstep(vec2(0.),vec2(wxA.w,.02),1.-b);
  vec4 g=texture2D(rvSt,b)*.6+texture2D(rvSt,b+s*.45)*.2+texture2D(rvSt,b-s*.45)*.2;g*=fe.x*fe.y*step(0.,q.w);
  r+=wxTone(g.rgb,wxSat)*vec3(1.08,.97,.8)*(.45+.75*gap)*wxBridge(W.xz,D,.022)*rvLit+vec3(1.,.74,.44)*g.a*wxB.y*rvLit*rvAl;}
 if(rvFk>0.&&seen>.01){vec4 q=rvFm*vec4(W,1.);vec2 b=q.xy/q.w,s=vec2(amp*rvFf,0.);b.x+=wob*s.x*1.3;vec2 fe=smoothstep(vec2(0.),vec2(wxA.w,.02),b)*smoothstep(vec2(0.),vec2(wxA.w,.02),1.-b);
  vec3 g=texture2D(rvFw,b).rgb*.6+(texture2D(rvFw,b+s*.6).rgb+texture2D(rvFw,b-s*.6).rgb)*.2;r+=wxTone(g,wxB.w)*(.12+1.25*gap)*fe.x*fe.y*step(0.,q.w)*smoothstep(.1,.9,seen)*wxBridge(W.xz,D,rvFe);}
 return r*wxA.x*cut*(.75+.25*gust);}
`;
  /* ---- 光帶圖 ---- */
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), QS = new T.Scene(), QC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; QS.add(quad);
  const mk = (uni, defs, fs) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: uni, defines: defs, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + fs });
  const RT = (w, h) => new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false });
  /* 第一步：每 8 列併成 1 列，只留亮點 */
  const mPick = mk({ t: { value: null }, h: { value: 1 } }, {}, 'uniform sampler2D t;uniform float h;void main(){vec3 s=vec3(0.);for(int i=0;i<8;i++){vec3 c=texture2D(t,vec2(v.x,v.y+(float(i)-3.5)*h),-8.).rgb;c*=c;s+=c*smoothstep(.05,.22,max(c.r,max(c.g,c.b)));}gl_FragColor=vec4(1.-exp(-s*1.6),1.);}');
  /* 第二步：往觀看者（圖的下方）拖一條指數衰減的光，越遠越往兩旁散開；壓亮度時保留顏色，不會全變白 */
  const blur = add => mk({ t: { value: null }, p: { value: null }, L: { value: .05 }, g: { value: 1 }, sh: { value: 0 }, sp: { value: .004 } }, { N: IOS || LITE ? 14 : 20 }, `uniform sampler2D t,p;uniform float L,g,sh,sp;void main(){vec3 s=vec3(0.);float a=0.,w0=0.;for(int i=0;i<N;i++){float k=(float(i)+.5)/float(N)*3.6-.35,w=k<0.?exp(-k*k*30.):exp(-k);vec2 c=vec2(v.x+(mod(float(i),2.)-.5)*k*max(k,0.)*sp,v.y+k*L);if(c.y>1.)w=0.;s+=texture2D(t,c).rgb*w;${add ? 'vec3 q=texture2D(p,vec2(v.x,v.y+k*L*.55)).rgb;a+=q.r*w;s+=vec3(1.,.74,.44)*q.g*w*sh;' : ''}}float M=max(s.r,max(s.g,max(s.b,1e-4)));gl_FragColor=vec4(s/M*(1.-exp(-M*g)),1.-exp(-a*g));}`);
  const mCity = blur(true), mFire = blur(false); let pick = null, near = null, fire2 = null;
  const pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(QS, QC) };
  function build(map, src, vc, f) {
    const w = src.width, h = Math.ceil(src.height / 8); if (!map) { map = RT(w, h); pick = RT(w, h); near = RT(w, h) } else if (map.width !== w || map.height !== h) for (const r of [map, pick, near]) r.setSize(w, h);
    mPick.uniforms.t.value = src.texture; mPick.uniforms.h.value = 1 / src.height; pass(mPick, pick);
    R.setClearColor(0, 0); R.setRenderTarget(near); R.clear(); vc.layers.set(0); R.render(LS, vc);
    const q = mCity.uniforms; q.t.value = pick.texture; q.p.value = near.texture; q.L.value = F.decay * f; q.g.value = 1.; q.sh.value = F.shoreLamp / F.brightness; pass(mCity, map); return map
  }
  function fire(src, f) { if (!fire2) fire2 = RT(src.width, src.height); const q = mFire.uniforms; q.t.value = src.texture; q.L.value = F.fireDecay * f; q.g.value = 1.1; q.sp.value = .012; pass(mFire, fire2); return fire2.texture }
  /* ---- 橋燈、近岸的燈（都是場景裡原有的燈）---- 紅＝橋燈，綠＝近岸 */
  const LS = new T.Scene(), LP = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ size: 1, sizeAttenuation: false, vertexColors: true, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false })); LP.frustumCulled = false; LS.add(LP);
  const SEG = [];   /* 橋：[x0, z0, dx, dz, 橋面高] */
  function lights(wet, grid) {   /* wet：精確；grid：40 m 格，快 */
    const pos = [], col = [], shore = (x, z) => { for (let r = 20; r <= F.shoreRange; r += 35) for (let a = 0; a < 8; a++) if (grid(x + Math.cos(a * .7854) * r, z + Math.sin(a * .7854) * r)) return 1 - (r - 20) / F.shoreRange; return 0 };
    const one = (x, y, z, k) => { const b = k === 1 && wet(x, z), s = b ? 0 : shore(x, z) ** 2 * k; if (b || s > .05) { pos.push(x, y, z); col.push(b ? 1 : 0, s, 0) } }, a = lamps.instanceMatrix.array;
    for (let i = 0; i < lamps.count; i++) one(a[i * 16 + 12], a[i * 16 + 13], a[i * 16 + 14], 1);
    S.traverse(o => { if (!o.isPoints || o.material.uniforms || !o.geometry.attributes.color || o.userData.noRefl) return; const q = o.geometry.attributes.position; if (q.count > 60000) return; for (let i = 0; i < q.count; i += 3) if (q.getY(i) < 40) one(q.getX(i), q.getY(i), q.getZ(i), .8) });
    LP.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); LP.geometry.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    const add = (p, h) => { for (let i = 0; i < p.length;) { while (i < p.length && !(h(p[i]) > 3 && wet(p[i][0], p[i][1]))) i++; if (i >= p.length) break; let j = i; const s = p[i];
      while (j + 1 < p.length && h(p[j + 1]) > 3) { const e = p[j + 1], l = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1; let ok = true; for (let k = i + 1; k <= j; k++) if (Math.abs((p[k][0] - s[0]) * (e[1] - s[1]) - (p[k][1] - s[1]) * (e[0] - s[0])) / l > 14) { ok = false; break } if (!ok) break; j++ }
      const e = p[j]; if (Math.hypot(e[0] - s[0], e[1] - s[1]) > 60) SEG.push([s[0], s[1], e[0] - s[0], e[1] - s[1], (h(s) + h(e)) / 2 + 2.4]); i = Math.max(j, i + 1) } };
    for (const r of ROADS) add(r.p.map(q => [q[0], q[2], q[1]]), q => q[2]);
    if (typeof CITYWH !== 'undefined') for (const e of CITYWH.E || []) if (/橋/.test(e[0])) { const p = []; for (let i = 1; i < e.length; i += 2) p.push([e[i], e[i + 1]]); add(p, () => 9) }
  }
  /* 挑離鏡頭最近的 8 段橋 */
  const dist = s => { const x = cam.position.x - s[0], z = cam.position.z - s[1], k = Math.max(0, Math.min(1, (x * s[2] + z * s[3]) / (s[2] ** 2 + s[3] ** 2))); return Math.hypot(x - s[2] * k, z - s[3] * k) };
  function bridges(seg, h) { const q = SEG.length > 8 ? SEG.map(s => [dist(s), s]).sort((a, b) => a[0] - b[0]).slice(0, 8).map(a => a[1]) : SEG; for (let i = 0; i < 8; i++) { const s = q[i]; h[i] = s ? s[4] : 0; if (s) seg[i].set(s[0], s[1], s[2], s[3]) } }
  return { uniforms, glsl, maps: () => ({ pick, near, fire2 }), build, fire, lights, bridges, SEG, LP }
})();
