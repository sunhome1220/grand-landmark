// 河面倒影（Sean 2026/12/24：「河在晚上會有倒影嗎？煙火應該也會倒映在河上？太陽、月亮也會」「大稻埕煙火」）
// 1. 兩岸的樓、燈、橋、天空：從水面下的鏡像位置拍一張小圖，靜止時不重拍，移動時隔幾格才拍。
// 2. 太陽、月亮、101 煙火：依「水波斜率分布」算閃光，位置和拉長的程度跟觀看角度一致（河面微風，單軸斜率標準差約 3.7°，推估）。
//    光源被樓擋住的水面不亮：河面每 40 m 一點，拉線到光源檢查（FIND.hidden 用的實際輪廓）。
// 3. 大稻埕煙火：每格從水面下的鏡像位置把煙火粒子拍成一張上下壓扁的小圖，所以形狀、顏色、明滅都跟著天上那幾朵。
// 4. 夜間光帶（Sean 2026/12/25「倒影修正指令」）：把 1、3 的亮點另外做成「光帶圖」，每個亮點往觀看者方向拖一條細長、漸淡的光（js/river-streaks.js），
//    水面再用橫向水紋切斷、左右輕晃。橋依實際線形與高度擋住它後方的光；橋燈與近岸的燈另走一個通道。可調參數都在 WATER_FX。
const RIVER = (() => {
  const N = 128, X0 = -2600, Z0 = -4000, SZ = 5120, CE = SZ / N;
  const data = new Uint8Array(N * N * 4), tex = new T.DataTexture(data, N, N, T.RGBAFormat); tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true;
  const u = { rvM: { value: new T.Matrix4() }, rvR: { value: null }, rvK: { value: 0 }, rvF: { value: 1 }, rvT: { value: 0 }, rvS: { value: new T.Color(DAY.sky) }, rvV: { value: tex }, rvD: { value: new T.Vector3(0, 1, 0) }, rvDc: { value: new T.Color(0) }, rvFw: { value: null }, rvFm: { value: new T.Matrix4() }, rvFk: { value: 0 }, rvFf: { value: 1 }, rvSt: { value: null }, rvLit: { value: 0 }, rvNt: { value: 0 }, rvAl: { value: 1 }, rvBs: { value: Array.from({ length: 8 }, () => new T.Vector4()) }, rvBh: { value: new Float32Array(8) }, rvFe: { value: .07 }, ...STREAK.uniforms, rvP2: { value: new T.Vector3(0, 450, 0) }, rvC2: { value: new T.Color(0) } };
  const m = M.water; m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u); sh.vertexShader = 'varying vec3 rvW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n rvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = `uniform mat4 rvM;uniform mat4 rvFm;uniform sampler2D rvR,rvV,rvFw,rvSt;uniform float rvK,rvF,rvT,rvFk,rvFf,rvLit,rvNt,rvAl,rvFe,rvBh[8];uniform vec4 rvBs[8];uniform vec3 rvS,rvD,rvDc,rvP2,rvC2;varying vec3 rvW;
float rvH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}   /* 要夠亂：前一版有規律，水波會偏一邊，倒影整條歪掉 */
float rvN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rvH(i),rvH(i+vec2(1.,0.)),f.x),mix(rvH(i+vec2(0.,1.)),rvH(i+vec2(1.,1.)),f.x),f.y);}
const float rvQ=.0042;
float rvG(vec3 v,vec3 l,vec2 w,float q){vec3 h=normalize(v+l);if(l.y<=0.)return 0.;vec2 s=h.xz/h.y-w;float c=clamp(dot(h,v),0.,1.);return exp(-dot(s,s)/(2.*q))/(6.2832*q)*(.02+.98*pow(1.-c,5.))/(4.*max(v.y,.07)*h.y*h.y*h.y*h.y);}
` + STREAK.glsl + sh.fragmentShader.replace('#include <encodings_fragment>', `#include <encodings_fragment>
 vec3 rvE=cameraPosition-rvW,rvL=normalize(rvE);float rvd=length(rvE);
 /* 波紋：看得出來的距離內才加，太遠時一個像素涵蓋很多波，改併入分布 */
 vec2 rvw;float rvb;{float t=rvT;vec2 p=rvW.xz*.16+vec2(t*.22,-t*.3),r=rvW.xz*.045+vec2(-t*.05,t*.07);float e=.6,a=rvN(p)+.8*rvN(r*2.),f=clamp(1.-length(fwidth(p))*.9,0.,1.);
  rvw=vec2(rvN(p+vec2(e,0.))+.8*rvN(r*2.+vec2(e*.6,0.))-a,rvN(p+vec2(0.,e))+.8*rvN(r*2.+vec2(0.,e*.6))-a)*.16*f;
  vec2 r3=rvW.xz*.85+vec2(t*.5,-t*.6);float a3=rvN(r3);rvw+=vec2(rvN(r3+vec2(.6,0.))-a3,rvN(r3+vec2(0.,.6))-a3)*.12*clamp(1.-length(fwidth(r3))*.8,0.,1.);
  vec2 b=rvW.xz*vec2(.021,.024)+vec2(t*.06,-t*.05);rvb=mix(1.,smoothstep(.18,.85,rvN(b)*.6+rvN(b*3.1+7.)*.4)*1.9,clamp(1.35-length(fwidth(b))*1.6,.35,1.));}   /* rvb：一陣一陣的風紋，閃光有斷續 */
 float rvs=0.;{vec2 a=vec2(atan(rvE.x,rvE.z)*70.,log(rvd)*85.);float t=rvT;rvs=.6*rvN(a+vec2(t*.35,t*.9))+.4*rvN(a*vec2(2.3,2.1)+vec2(-t*.5,t*1.3));rvs=mix(rvs,.5,clamp(length(fwidth(a))*.9-.35,0.,1.));}   /* rvs：水面橫向細紋，遠近看起來一樣扁 */
 float rvq=rvQ-.45*rvQ*step(.0001,dot(rvw,rvw));
 float rvf=.02+.98*pow(1.-clamp(rvL.y+.07,0.,1.),5.);   /* 有波的水面，貼近水平看時反射率不會到 1 */
 /* 天光：夜裡不是死黑，低頭看是深藍，越貼近水平越亮 */
 gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(wxDeep,wxGlow,pow(1.-clamp(rvL.y,0.,1.),4.))*(1.+(rvb-.95)*.22+dot(rvw,vec2(1.6,2.2))),rvNt);
 {vec3 s=vec3(0.);
  if(rvK>.5){vec4 q=rvM*vec4(rvW,1.);vec2 b=q.xy/q.w;b.x+=rvw.x*.25*rvF;float wt=0.;
   for(int i=0;i<RVT;i++){float k=(float(i)+.5+(rvs-.5)*1.1)/float(RVT)*2.-1.,g=exp(-k*k*2.2);vec2 c=b+vec2(0.,(k*.13+dot(rvw,rvL.xz)*1.4)*rvF);
    vec2 o=step(vec2(.002),c)*step(c,vec2(.998));vec3 e=mix(rvS,texture2D(rvR,clamp(c,.002,.998),2.2).rgb,o.x*o.y*step(0.,q.w));e*=e;
    e/=1.+rvLit*max(0.,max(e.r,max(e.g,e.b))-.03)*20.;s+=e*g;wt+=g;}s=sqrt(s/wt);}   /* 晚上這一層只留樓、橋、山的暗影，燈交給光帶 */
  else s=rvS;
  gl_FragColor.rgb=mix(gl_FragColor.rgb,s,clamp(rvf*1.15,0.,.85)*(1.-.45*rvNt));}
`).replace('#include <fog_fragment>', `#include <fog_fragment>
 {vec2 q=(rvW.xz-vec2(${X0}.,${Z0}.))/${SZ}.;vec3 vs=q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.?texture2D(rvV,q).rgb:vec3(0.);
  vec3 g=rvDc*(rvG(rvL,rvD,rvw,rvq)*vs.r);
  if(rvC2.r+rvC2.g+rvC2.b>0.){vec3 d=rvP2-rvW;float r=dot(d,d),o=1.8/${N}.;   /* 只從樓縫漏出來的一線光（一格寬）不畫，否則會變成斜斜一條亮帶 */
   float vb=(vs.b+texture2D(rvV,q+vec2(o,0.)).b+texture2D(rvV,q-vec2(o,0.)).b+texture2D(rvV,q+vec2(0.,o)).b+texture2D(rvV,q-vec2(0.,o)).b)*.2;g+=rvC2*(rvG(rvL,normalize(d),rvw,rvq)*vs.b*smoothstep(.55,.95,vb)*1e6/(r+4e4));}
  g*=rvb*exp(-rvd/9000.);float M=max(g.r,max(g.g,g.b));if(M>1e-5){vec3 c=g/M;float k=pow(1.-exp(-M),.4545);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(c,vec3(1.),smoothstep(2.,9.,M)*.45),k*k*.95)+c*k*(1.-k)*.35;}
  if(rvLit>0.||rvFk>0.)gl_FragColor.rgb+=wxStreaks(rvW,rvE,rvL,rvd,rvb,vs.g)*(1.-gl_FragColor.rgb*.6);}
`) }; m.defines = Object.assign(m.defines || {}, { RVT: LITE ? 4 : IOS ? 5 : 7 }); m.extensions = { derivatives: true }; m.customProgramCacheKey = () => 'river'; m.needsUpdate = true;

  /* ---- 河面格點與遮擋 ---- */
  const inP = (f, x, z) => { let r = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if (f[i + 1] > z !== f[j + 1] > z && x < (f[j] - f[i]) * (z - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) r = !r; return r };
  let cells = null, near = null, wet = null;
  function mask() {
    cells = []; const box = CITYFAR.W.map(p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const f = p[0]; for (let i = 0; i < f.length; i += 2) { a = Math.min(a, f[i]); c = Math.max(c, f[i]); b = Math.min(b, f[i + 1]); d = Math.max(d, f[i + 1]) } return [a, b, c, d, p] }), W = (x, z) => box.some(([a, b, c, d, p]) => x > a && x < c && z > b && z < d && p.reduce((s, r) => s !== inP(r, x, z), false)), w = new Uint8Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (W(X0 + (i + .5) * CE, Z0 + (j + .5) * CE)) w[j * N + i] = 1;
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (w[k] || w[k - 1] || w[k + 1] || w[k - N] || w[k + N]) cells.push(k) }   /* 岸邊多算一格，內插才不會變暗 */
    wet = W; STREAK.lights(W, (x, z) => { const i = Math.floor((x - X0) / CE), j = Math.floor((z - Z0) / CE); return i >= 0 && j >= 0 && i < N && j < N && w[j * N + i] }); near = cells.filter((k, i) => w[k] && i % 7 === 0).map(k => new T.Vector3(X0 + (k % N + .5) * CE, 0, Z0 + ((k / N | 0) + .5) * CE)); cells.sort((a, b) => { const d = k => (X0 + k % N * CE - SITE.x) ** 2 + (Z0 + (k / N | 0) * CE - SITE.z) ** 2; return d(a) - d(b) })
  }
  /* 三個通道：太陽或月亮、大稻埕煙火、101 煙火。每幀最多算 4 ms，慢慢補齊 */
  const FD = [FW.DD[1][0], 190, FW.DD[1][1]], FL = [], ch = [{ k: '' }, { k: '' }, { k: '' }];
  let n = 0;
  function job(c, key, at) { const q = ch[c]; if (q.k === key) return; q.k = key; q.at = at; q.i = 0 }
  function solve() {
    const t0 = performance.now(); let hit = false;
    for (let c = 0; c < 3; c++) { const q = ch[c]; if (!q.k || q.i >= cells.length) continue; while (q.i < cells.length) { const k = cells[q.i++], x = X0 + (k % N + .5) * CE, z = Z0 + ((k / N | 0) + .5) * CE, [px, py, pz, e] = q.at(x, z); data[k * 4 + c] = FIND.hidden(x, 1, z, px, py, pz, e) ? 0 : 255; if ((q.i & 7) === 0 && performance.now() - t0 > (IOS ? 3 : 4)) { hit = true; break } } if (q.i >= cells.length) n++; hit = true; if (performance.now() - t0 > 3) break }
    if (hit) tex.needsUpdate = true
  }

  /* ---- 鏡像圖 ---- */
  let rt = null, map = null, last = '', done = '', wait = 0, frame = 0, tagged = 0; const vc = new T.PerspectiveCamera(), fr = new T.Frustum(), mt = new T.Matrix4(), A = new T.Vector3(), B = new T.Vector3(), LY = 6;
  const PM = new Set();   /* 遠處燈點的材質 */
  /* 只拍會映在水上的東西：樓、橋、山、燈點。地面、樹、車、室內、人物都不畫，省時間 */
  function tag() {
    tagged = S.children.length; PM.clear(); const bx = new T.Box3();
    const add = o => { if (o === IG || o === RING || o === tower || o.userData.noRefl) return; if (o.isLight) o.layers.enable(LY); else if (o.isPoints) { if (!o.material.uniforms) PM.add(o.material); if (!o.material.uniforms || !o.material.uniforms.uMode) o.layers.enable(LY) } else if (o.isMesh && !(o.isInstancedMesh && (o.material === LEAFV || o.material === M.trunk)) && o.material !== M.water && o.material !== LEAFV) {
      const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (o.isInstancedMesh) { const a = o.instanceMatrix.array; let h = 0; for (let i = 5; i < a.length; i += 16) h = Math.max(h, a[i] * (g.boundingBox.max.y - g.boundingBox.min.y)); if (h > 8) o.layers.enable(LY) } else { bx.copy(g.boundingBox).applyMatrix4(o.matrixWorld); if (bx.max.y > 9) o.layers.enable(LY) } }
      for (const c of o.children) add(c) };
    for (const o of S.children) add(o); sun.layers.enable(LY); hemi.layers.enable(LY); tower.traverse(o => { if (o.isLight) o.layers.enable(LY) })
  }
  /* 把鏡頭翻到水面下；m＝世界座標→小圖座標，回傳視角換算比例 */
  function mirror(m, a) {
    cam.updateMatrixWorld(); vc.position.copy(cam.position); vc.position.y *= -1; cam.getWorldDirection(A); A.y *= -1; B.set(0, 1, 0).transformDirection(cam.matrixWorld); B.y *= -1; vc.up.copy(B); vc.lookAt(B.copy(vc.position).add(A));
    const f2 = Math.atan(Math.tan(cam.fov * Math.PI / 360) / cam.zoom * 1.18); vc.fov = f2 * 360 / Math.PI; vc.aspect = a; vc.near = cam.near; vc.far = cam.far; vc.updateProjectionMatrix(); vc.updateMatrixWorld(); vc.matrixWorldInverse.copy(vc.matrixWorld).invert();
    m.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse); return .5 / Math.tan(f2)
  }
  /* 煙火的鏡像：只畫粒子，畫面上下壓扁（一格就涵蓋一段高度，等於先做了一次上下拉長） */
  let fr2 = null; const FS = new T.Scene(); FS.autoUpdate = false;
  function fire() {
    if (!FL.length) { u.rvFk.value = 0; return }
    const w = LITE ? 256 : IOS ? 320 : 480, h = 56, el = R.domElement; if (!fr2) { fr2 = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false }); fr2.texture.encoding = R.outputEncoding; }
    u.rvFf.value = mirror(u.rvFm.value, cam.aspect); vc.layers.set(0); const k = w / el.width / 1.18, o = FL.map(b => [b.u.uScale.value, b.u.uMin.value]); FL.forEach(b => { b.u.uScale.value *= k; b.u.uMin.value = 1.2 }); FS.children = FL.map(b => b.p);
    const t0 = R.getRenderTarget(), ac = R.autoClear, col = R.getClearColor(new T.Color()), al = R.getClearAlpha(), sm = R.shadowMap.needsUpdate, au = R.shadowMap.autoUpdate;
    R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = false; R.autoClear = true; R.setClearColor(0, 0); R.setRenderTarget(fr2); R.clear(); R.render(FS, vc); u.rvFw.value = STREAK.fire(fr2, u.rvFf.value); R.setRenderTarget(t0); R.setClearColor(col, al); R.autoClear = ac; R.shadowMap.needsUpdate = sm; R.shadowMap.autoUpdate = au;
    FL.forEach((b, i) => { b.u.uScale.value = o[i][0]; b.u.uMin.value = o[i][1] }); FS.children = []; u.rvFk.value = 1; u.rvFe.value = 170 / Math.hypot(cam.position.x - FD[0], cam.position.z - FD[2])
  }
  function shoot() {
    const L = IOS ? WATER_FX.size.ios : WATER_FX.size.pc, a = cam.aspect, w = Math.round(a > 1 ? L : L * a), h = Math.round(a > 1 ? L / a : L); if (!rt) { rt = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true }); rt.texture.encoding = T.sRGBEncoding; u.rvR.value = rt.texture } else if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    u.rvF.value = mirror(u.rvM.value, a); vc.layers.set(LY);
    const bg = S.background, sm = R.shadowMap.needsUpdate, au = R.shadowMap.autoUpdate, t0 = R.getRenderTarget(), ac = R.autoClear, col = R.getClearColor(new T.Color()), al = R.getClearAlpha();
    S.background = null; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = false; R.autoClear = true; R.setClearColor(u.rvS.value, 1); R.setRenderTarget(rt); R.clear();
    /* 燈點大小是固定像素，小圖只有畫面的幾分之一，照原大小畫會糊成一片白（Sean 2026/12/25：「河的反光有點over」）：依比例縮小，縮到不足一點時改降亮度（光帶只認亮點，所以不能降太多） */
    const pr = R.getPixelRatio(), k = w / R.domElement.width / 1.18, keep = [...PM].map(m => [m, m.size, m.opacity]); for (const [m, z, q] of keep) { const px = z * pr * k; m.size = Math.max(1, px) / pr; m.opacity = q * Math.min(1, px ** .5) }
    const bc = M.bridge.color.clone(); M.bridge.color.multiplyScalar(1 - .85 * u.rvLit.value);   /* 晚上橋身在水裡是暗的剪影，不是一條亮帶 */
    R.render(S, vc); M.bridge.color.copy(bc); for (const [m, z, q] of keep) { m.size = z; m.opacity = q }
    if (u.rvLit.value > 0) u.rvSt.value = (map = STREAK.build(map, rt, vc, u.rvF.value)).texture; R.setRenderTarget(t0); R.setClearColor(col, al); R.autoClear = ac; R.shadowMap.needsUpdate = sm; R.shadowMap.autoUpdate = au; S.background = bg; u.rvK.value = 1
  }

  /* ---- 光源 ---- */
  const C = new T.Color(), P = new T.Vector3();
  function lights() {
    const rad = Math.PI / 180, dir = (az, al) => u.rvD.value.set(Math.cos(al * rad) * Math.sin(az * rad), Math.sin(al * rad), -Math.cos(al * rad) * Math.cos(az * rad)); let k = '', c = u.rvDc.value.setRGB(0, 0, 0);
    if (SUNSET.state.on) { const s = SUNSET.state, q = SUNSET.solar(s.m, s.d, SUNSET.sunsetMin(s.m, s.d) + s.off); dir(q.az, Math.max(.05, q.alt)); if (q.alt > -.3) { const w = Math.min(1, (q.alt + .3) / 1.2); c.setRGB(1, .5, .2).multiplyScalar(.005 * w); k = `s${q.az.toFixed(0)},${q.alt.toFixed(1)}` } }
    else if (MOON.state.on) { const [az, al] = MOON.at(MOON.state.t); dir(az, al); if (al > 1.5) { c.setRGB(1, .86, .62).multiplyScalar(.022); k = `m${az.toFixed(0)},${al.toFixed(1)}` } }   /* 東邊山稜線約 1.5° 以下看不到月亮 */
    else if (!night && DAYLIGHT.getState().time !== 'overcast') { P.copy(sun.position).sub(sun.target.position).normalize(); u.rvD.value.copy(P); if (P.y > .02) { c.setRGB(1, .95, .85).multiplyScalar(.03); if (TL.on && P.y < .3) c.setRGB(1, .5, .2).multiplyScalar(.02);   /* 時間軸的黃昏：倒影帶用夕陽色 */ k = `d${P.x.toFixed(2)},${P.y.toFixed(2)},${P.z.toFixed(2)}` } }
    if (k) { const d = u.rvD.value.clone(); job(0, k, (x, z) => [x + d.x * 5000, 1 + d.y * 5000, z + d.z * 5000, 1]) }
    /* 煙火：大稻埕的由 fire() 拍成鏡像；101 的合成一個光源 */
    const c2 = u.rvC2.value.setRGB(0, 0, 0), p = [0, 0, 0]; let s = 0; FL.length = 0; if (!night) return;
    for (const b of FW.pool) { if (!b.p.visible || b.t > b.life || !b.u) continue; const q = b.u.uC.value, i = Math.hypot(q.x - FD[0], q.z - FD[2]) < 1400 ? 0 : Math.hypot(q.x - T101[0], q.z - T101[1]) < 400 ? 1 : -1; if (i < 0) continue;
      if (!i) { FL.push(b); continue } if (b.mode === 'rise') continue;
      const w = (b.R / 60) ** 2 * (b.mode === 'jet' || b.mode === 'comet' ? .15 : b.mode === 'fan' ? .9 : 1) * Math.min(1, b.t / .05) * Math.exp(-b.t * (b.mode === 'willow' ? .7 : 1.5)) * (b.t < .15 ? 2.2 : 1); s += w; p[0] += q.x * w; p[1] += q.y * w; p[2] += q.z * w; c2.add(C.copy(b.u.uCol.value).lerp(b.u.uCol2.value, .4).multiplyScalar(w)) }
    if (FW.on) job(1, 'f', () => [FD[0], 190, FD[2], 60]);
    if (s) { u.rvP2.value.set(...p.map(v => v / s)); c2.multiplyScalar(.07) } if (FW.on) { job(2, 'f', () => [T101[0], 460, T101[1], 100]) }
  }

  function seen() { fr.setFromProjectionMatrix(mt.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const r = 90 / (cam.zoom || 1); for (const v of near) { const d = v.distanceToSquared(cam.position); if (d < 3.6e7) { let ok = true; for (const pl of fr.planes) if (pl.distanceToPoint(v) < -r) { ok = false; break } if (ok) return true } } return false }
  function tick(dt) {
    if (HQ.pano || typeof FIND === 'undefined') return; if (!cells) { mask(); return } u.rvT.value = (u.rvT.value + dt) % 2000; frame++;
    if (/^i(plan|cook)$|^a[123]f$/.test(curK)) return; lights(); solve();
    /* 亮燈程度：夜景 1、夕陽模式日落後漸亮、白天 0（白天沒有光帶） */
    const lit = Math.min(1, M.gold.emissiveIntensity / .8); u.rvLit.value = LITE ? 0 : lit; u.rvNt.value = night ? 1 : 0; u.rvAl.value = [1, .65, .4][NP.cur()]; if (lit) STREAK.bridges(u.rvBs.value, u.rvBh.value); fire();
    if (S.background && S.background.isColor) u.rvS.value.copy(S.background); else u.rvS.value.copy(S.fog.color);
    if (LITE) return; if (tagged !== S.children.length) tag();
    const c = cam.position, s = [c.x, c.y, c.z, cam.quaternion.x, cam.quaternion.y, cam.quaternion.z, cam.quaternion.w].map(v => v.toFixed(3)).join() + cam.zoom.toFixed(2) + cam.aspect.toFixed(2) + cam.fov.toFixed(1), w = s + [night, lit.toFixed(1), NP.cur(), JN.todo.visible, JN.d8.solid.visible, u.rvS.value.getHexString()].join();
    if (w === done) return; if (s !== last) { last = s; wait = 0 } else wait += dt;
    const room = isI(curK) || curK === 'unit'; if (wait < .15 && (room || frame % (IOS ? 6 : 3))) return;   /* 室內只在停下來時拍 */
    if (wait >= .15) done = w; if (!seen()) return; shoot()
  }
  return { tick, u, get n() { return n }, get rt() { return rt }, cells: () => cells, wet: (x, z) => wet && wet(x, z), FD, data, get busy() { return ch.some(q => q.k && q.i < cells.length) } }
})();
