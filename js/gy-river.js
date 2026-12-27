/* 貴陽街時間軸：河面、河床、淤積、船。
   史實：1792 年八里坌開港後艋舺碼頭帆船雲集、1860 年代起淡水河淤積大船進不來、現在水邊離貴陽街西端約 1 公里（主頁的實際河面圖資）。
   示意：1709–1853 的河岸線（用今環河南路外緣，沒有找到可對位的舊圖）、水位、泥灘形狀與範圍、碼頭石階、船的數量與大小 */
GY.river = () => {
  const cl = v => Math.max(0, Math.min(1, v)), ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t) }, C = GY.col;
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return s - Math.floor(s) }, ns = (x, z) => { const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v };
  /* 今天的水面範圍 */
  const inP = (f, x, z) => { let q = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if (f[i + 1] > z !== f[j + 1] > z && x < (f[j] - f[i]) * (z - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) q = !q; return q };
  const NB = CITYFAR.W.filter(p => { let a = 1e9, b = -1e9; for (let i = 0; i < p[0].length; i += 2) { a = Math.min(a, p[0][i]); b = Math.max(b, p[0][i]) } return b > 200 && a < 3400 }), wet = (x, z) => NB.some(p => p.reduce((s, q) => s !== inP(q, x + GY.OX, z + GY.OZ), false));
  /* 河床格子：碼頭附近密、遠處疏 */
  const ax = (a, b, c, d, f, g) => { const o = []; let x = a; while (x < d) { o.push(x); x += x < b || x > c ? f : g } o.push(d); return o }, X = ax(-1900, -470, -120, 900, IOS || LITE ? 42 : 30, IOS || LITE ? 11 : 8), Z = ax(-1300, -230, 330, 1500, IOS || LITE ? 42 : 30, IOS || LITE ? 14 : 10), nx = X.length, nz = Z.length, n = nx * nz, P = new Float32Array(n * 3), Q = new Float32Array(n * 3), I = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = X[i], z = Z[j], k = j * nx + i, d = GY.bankD(x, z), v = (ns(x / 46, z / 90) - .5) * 1.5 + (ns(x / 17, z / 30) - .5) * .7, ch = 1 - ss(.0, .09, Math.abs(ns(x / 120 + 9, z / 160) - .5));   /* ch＝水道 */
    P[k * 3] = x; P[k * 3 + 2] = z;
    /* 深水時期、1908 前後（泥灘約 300 m 寬，示意）、今天 */
    const land = d < 0 ? Math.max(-.6, d * .2) - .25 : 0; Q[k * 3] = d < 0 ? land : -Math.min(6, .1 + d * .55); Q[k * 3 + 1] = d < 0 ? land : -.5 - d * .0032 + v * ss(4, 60, d) - ch * 1.1 * ss(20, 60, d) - ss(230, 420, d) * 4; Q[k * 3 + 2] = d < 0 ? land : wet(x, z) ? -4 : -.12
  }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; if (Math.min(Q[a * 3], Q[b * 3], Q[c * 3], Q[d * 3]) > -.2) continue; I.push(a, c, b, b, c, d) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('aH', new T.BufferAttribute(Q, 3)); g.setIndex(I);
  const u = GY.RU = { uA: { value: 0 }, uB: { value: 0 }, uL: { value: -1.3 }, uT: { value: 0 }, uSun: { value: new T.Vector3(.4, .6, .5) }, uSc: { value: new T.Color(0) }, uSky: { value: new T.Color(0x9cc7ea) }, uLow: { value: new T.Color(0xc4dbeb) }, uDk: { value: 1 }, uCam: { value: cam.position } };
  const NOI = 'float gH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float gN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gH(i),gH(i+vec2(1.,0.)),f.x),mix(gH(i+vec2(0.,1.)),gH(i+vec2(1.,1.)),f.x),f.y);}\n';
  const bed = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }); bed.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = 'attribute vec3 aH;uniform float uA,uB;varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y=mix(mix(aH.x,aH.y,uA),aH.z,uB);vW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = 'varying vec3 vW;uniform float uL,uB,uT;uniform vec3 uSky,uLow;uniform vec3 uSun,uSc;\n' + NOI + s.fragmentShader.replace('#include <color_fragment>', `float gh=vW.y-uL,gn=gN(vW.xz*.09)*.6+gN(vW.xz*.45)*.4,gw=1.-smoothstep(.05,.95,gh+(gn-.5)*.5);
 vec2 cq=vW.xz*vec2(.011,.016)+vec2(gN(vW.xz*.02),gN(vW.xz*.02+7.))*.9;float c1=1.-smoothstep(.012,.05,abs(gN(cq)-.5)),c2=(1.-smoothstep(.015,.06,abs(gN(cq*3.1+3.)-.5)))*.6;
 /* 潮溝：大小兩層彎曲的水道紋理（示意） */
 float ck=max(c1,c2)*(1.-smoothstep(1.,1.5,gh))*(1.-smoothstep(.2,.7,uB));gw=max(gw,ck*.9);
 vec3 mud=mix(vec3(.30,.235,.16),vec3(.115,.09,.066),gw)*(.82+.36*gn)*(1.-.22*ck);
 float gg=smoothstep(.95,1.5,gh+(gn-.5)*.7);mud=mix(mud,vec3(.19,.25,.085)*(.8+.4*gn),gg);diffuseColor.rgb=mix(mud,vec3(.33,.47,.19)*(.94+.12*gn),smoothstep(.35,1.,uB));
#include <color_fragment>`).replace('#include <encodings_fragment>', `{vec3 V=normalize(cameraPosition-vW);float pd=max(1.-smoothstep(.0,.42,gh+(gn-.5)*.55),ck*.55)*(1.-smoothstep(.2,.8,uB)),fr=.12+.88*pow(1.-clamp(V.y,0.,1.),4.);vec3 h=normalize(V+uSun);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(uSky,uLow,pow(1.-V.y,3.)),pd*fr*.8+gw*(1.-smoothstep(.2,.8,uB))*fr*.3)+uSc*(pow(max(h.y,0.),160.)*(pd+gw*.25)+pow(max(h.y,0.),22.)*gw*.1*(1.-uB));}
#include <encodings_fragment>`) }; bed.customProgramCacheKey = () => 'gybed';
  const bm = new T.Mesh(g, bed); bm.receiveShadow = true; bm.frustumCulled = false; GY.root.add(bm);
  /* 水面：微波紋、天光、太陽的倒影帶 */
  /* r128 的 MeshBasicMaterial 拿不到 cameraPosition，另外傳 uCam */
  const wm = new T.MeshBasicMaterial({ color: 0xffffff }); wm.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = 'varying vec3 vW;uniform float uT,uDk;uniform vec3 uCam,uSky,uLow,uSun,uSc;\n' + NOI + s.fragmentShader.replace('#include <color_fragment>', `vec3 E=uCam-vW,V=normalize(E);float gd=length(E);vec2 q=vW.xz;float f1=clamp(1.2-length(fwidth(q*.55)),0.,1.),f2=clamp(1.2-length(fwidth(q*.11)),0.,1.);
 vec2 a=q*.55+vec2(uT*.5,-uT*.35),b=q*.11+vec2(-uT*.12,uT*.16);float n0=gN(a),m0=gN(b);vec2 w=vec2(gN(a+vec2(.7,0.))-n0,gN(a+vec2(0.,.7))-n0)*.16*f1+vec2(gN(b+vec2(.7,0.))-m0,gN(b+vec2(0.,.7))-m0)*.12*f2;
 vec3 N=normalize(vec3(-w.x,1.,-w.y));float c=clamp(dot(N,V),0.,1.),fr=.04+.96*pow(1.-c,4.);vec3 R=reflect(-V,N);vec3 sky=mix(uLow,uSky,clamp(R.y*2.2,0.,1.));
 vec3 deep=mix(vec3(.095,.19,.205),vec3(.15,.225,.2),m0)*uDk;diffuseColor.rgb=mix(deep,sky,clamp(fr*1.05,0.,.9));
 vec3 h=normalize(V+uSun);vec2 sl=h.xz/max(h.y,.05)-w*1.5;vec2 az=normalize(uSun.xz+1e-5);float la=dot(sl,az),lb=dot(sl,vec2(-az.y,az.x)),wd=mix(.011,.05,1.-smoothstep(.1,.5,uSun.y));float gl=exp(-lb*lb/(wd*.35)-la*la/wd)*(.35+1.1*smoothstep(.35,.8,n0*.6+m0*.4));diffuseColor.rgb+=uSc*gl;
#include <color_fragment>`) }; wm.customProgramCacheKey = () => 'gywat';
  const wat = new T.Mesh(new T.PlaneGeometry(9000, 9000), wm); wat.rotation.x = -Math.PI / 2; GY.root.add(wat);

  /* 陸地：艋舺這岸、對岸（江子翠）、北岸（三重），輪廓照今天的河道，舊時的岸線不明 */
  const gm = c => { const m = new T.MeshStandardMaterial({ color: c, roughness: 1, side: T.DoubleSide }); return m }, land = (pts, y, m) => { const s = new T.ShapeGeometry(new T.Shape(pts.map(p => new T.Vector2(p[0], -p[1])))); s.rotateX(-Math.PI / 2); const o = new T.Mesh(s, m); o.position.y = y; o.receiveShadow = true; GY.root.add(o); return o };
  /* 市街範圍的地面是土色，外圍是草地與田；範圍隨年代擴大（示意） */
  const uR = { value: 20 }, uG = { value: C('#8a9f58') }, mL = gm(0xffffff); mL.onBeforeCompile = s => {
    s.uniforms.uR = uR; s.uniforms.uG = uG; s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = 'varying vec3 vW;uniform float uR;uniform vec3 uG;\n' + NOI + s.fragmentShader.replace('#include <color_fragment>', `vec2 q=vW.xz-vec2(${GY.OX}.,${GY.OZ}.);float d1=length(vec2(max(0.,abs(q.x-20.)-205.),q.y)),d2=length(vec2(q.x,max(0.,abs(q.y-165.)-165.))),gn=gN(q*.03)*.65+gN(q*.13)*.35;
 diffuseColor.rgb=mix(diffuseColor.rgb,uG*(.8+.4*gn),smoothstep(uR*.75,uR*1.15+14.,min(d1,d2+(uR<40.?60.-uR*1.5:0.))+(gn-.5)*30.));
#include <color_fragment>`) }; mL.customProgramCacheKey = () => 'gyland';
  const mF = gm(0x7f9a55), bk = GY.BANK; land([...bk, [900, -1600], [5000, -1800], [5000, 5000], [-1100, 5000]], 0, mL);
  land([[-1735, 20], [-1700, 160], [-1735, 480], [-1690, 1050], [-1500, 1500], [-1300, 5000], [-7000, 5000], [-7000, 150], [-3000, 60]], -.35, mF); land([[-7000, -500], [-3000, -560], [-1375, -640], [-1230, -660], [-1005, -750], [-805, -850], [-350, -1150], [100, -1650], [400, -5500], [-7000, -5500]], -.35, mF);
  /* 遠山：用主頁的實際地形 */
  for (const m of S.children) if (m.isMesh && m.geometry.parameters && /Plane/.test(m.geometry.type) && m.geometry.parameters.widthSegments > 60 && m.geometry.parameters.widthSegments !== 80) { const o = new T.Mesh(m.geometry, m.material); o.position.copy(m.position).sub(GY.root.position); GY.root.add(o) }

  /* 碼頭石階、木棧：1709 只有土岸與木棧，1792 起有石階 */
  const B = new GY.Batch(), r = GY.rand(77), f = GY.frame(-213, 7, Math.PI / 2 + .35), WD = C('#80664a'); B.E = [1, 3.3]; for (let i = 0; i < 9; i++) B.box(f, 0, i * .9 - 1, -5, 22 - i * .2, .95, 5.05 - i * .3, C(i & 1 ? '#a39b8b' : '#989081')); B.box(f, 0, -4, -.5, 24, 5.4, .58, C('#aaa191'));
  B.E = [-9, 3.2]; for (const [q, L] of [[-15, 24], [15, 20], [-46, 18], [52, 20]]) { B.box(f, q, L / 2 - 2, -.95, 2, L, .16, WD); for (let k = 0; k < L / 4; k++) for (const s of [-.9, .9]) B.box(f, q + s, k * 4, -5, .18, .18, 4.3, C('#5c4733')) }
  B.E = [.9, 2.7]; for (let i = 0; i < 26; i++) { const q = -10 + r() * 20; B.box(f, q, -5.5 + r() * 2.5, .08, .6 + r() * .6, .6, .5 + r() * .4, C(GY.pick(r, ['#96714a', '#b59d72', '#a5644a', '#7f6a4e']))) }
  B.done([GY.root]);

  /* 船：戎克船（紅褐帆）與小舢舨，輕微浮動；淤積時靠岸的先走 */
  const hull = (B, f, L, w, h, c) => { const st = [[-.5, .5, 1.5], [-.36, .85, 1.02], [0, 1, .8], [.34, .8, 1], [.5, .3, 1.35]], q = st.map(([u, k, y]) => [[u * L * .86, 0, -k * w * .3], [u * L, y * h, -k * w / 2], [u * L, y * h, k * w / 2], [u * L * .86, 0, k * w * .3]].map(p => f(...p))); for (let i = 0; i < 4; i++) { const a = q[i], b = q[i + 1]; B.quad(a[0], b[0], b[1], a[1], c); B.quad(a[3], b[3], b[2], a[2], c); B.quad(a[1].map((v, k) => k === 1 ? v - h * .25 : v), b[1].map((v, k) => k === 1 ? v - h * .25 : v), b[2].map((v, k) => k === 1 ? v - h * .25 : v), a[2].map((v, k) => k === 1 ? v - h * .25 : v), C('#9b7a52')) } for (const a of [q[0], q[4]]) B.quad(a[0], a[1], a[2], a[3], c) };
  const junk = GY.geo((B, f) => { hull(B, f, 21, 6, 2.1, C('#6b4530')); B.box(f, -7.2, 0, 1.8, 4, 3.8, 1.7, C('#7d5639')); for (const [u, h, w] of [[1, 15, 7.6], [7.4, 10.5, 5], [-7.6, 8.5, 3.6]]) { B.box(f, u, 0, 1, .32, .32, h, C('#54402f')); const n = 6; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, y = t => 3 + t * (h - 3.2), l = t => u - w * (.62 - .16 * t), q = t => u + w * (.38 - .1 * t * t), c = C(i & 1 ? '#8f4632' : '#9c5039'); B.quad(f(l(a), y(a), .3), f(q(a), y(a), -.1), f(q(b), y(b), -.1), f(l(b), y(b) + .3, .3), c); B.quad(f(l(a), y(a) - .06, .34), f(q(a), y(a) - .06, -.14), f(q(a), y(a) + .06, -.14), f(l(a), y(a) + .06, .34), C('#5b3425')) } } }), sam = GY.geo((B, f) => { hull(B, f, 7, 1.7, .62, C('#7a5a3e')); for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, b = a + Math.PI / 4; B.quad(f(-1.6, .5 + Math.cos(a), Math.sin(a) * .8), f(1.2, .5 + Math.cos(a), Math.sin(a) * .8), f(1.2, .5 + Math.cos(b), Math.sin(b) * .8), f(-1.6, .5 + Math.cos(b), Math.sin(b) * .8), C('#a08a5e')) } });
  const JK = [[-243, 24, 1.9, 1, 2.3], [-232, -10, 1.75, 1, 2.2], [-262, 58, 2, 1.95, 2.25], [-300, -34, .6, 1, 2.3], [-345, 40, 2.6, 1, 2.4], [-395, -88, .3, 1, 2.45], [-430, 104, 3.5, 1, 2.42], [-500, -10, .9, 1, 2.5], [-560, 150, 2.2, 1, 1.75], [-325, 130, 1.4, 1, 1.7]], SP = [[-229, 32, 2.6, -9, 2.4], [-238, -28, .4, -9, 2.45], [-270, 8, 1.2, -9, 2.5], [-318, 76, 2, -9, 1.6], [-290, -70, .8, 1, 2.35]];
  const list = (a, s) => a.map(([x, z, q, e0, e1]) => ({ x, z, a: q, s, E: [e0, e1] })), jl = list(JK, 1), sl = list(SP, 1), im = [[GY.inst(junk, jl, [GY.root])[0], jl, .55], [GY.inst(sam, sl, [GY.root])[0], sl, .12]], o = new T.Object3D();
  GY.root.traverse(m => { if (m.isInstancedMesh && im.some(q => q[0] === m)) m.instanceMatrix.setUsage(T.DynamicDrawUsage) });

  /* 街道：寬度、取直、顏色隨年代連續變化 */
  const N = 82, SX = Array.from({ length: N }, (_, i) => -207 + i * (IOS ? 5 : 5)), RW = new T.BufferGeometry(), rp = new Float32Array(N * 12), ri = []; for (let i = 0; i < N - 1; i++) for (const k of [0, 2]) { const a = i * 4 + k; ri.push(a, a + 1, a + 4, a + 1, a + 5, a + 4) } RW.setAttribute('position', new T.BufferAttribute(rp, 3)); RW.setAttribute('normal', new T.BufferAttribute(new Float32Array(N * 12).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); const rc = new Float32Array(N * 12); RW.setAttribute('color', new T.BufferAttribute(rc, 3)); RW.setIndex(ri); const road = new T.Mesh(RW, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide })); road.receiveShadow = true; road.frustumCulled = false; GY.root.add(road);
  const K = pal => pal.map(C), GC = K(['#a59468', '#a99a78', '#ab9c7e', '#b0a690', '#bab7ae']), RC = K(['#a88f68', '#b09a76', '#b09a76', '#b5a88f', '#6d7073']), SC = K(['#a88f68', '#a39c8d', '#a39c8d', '#b5a88f', '#6d7073']), TR = [16, 44, 130, 310, 2600], HW = [1.5, 2.7, 2.7, 5.5, 7], at = (a, e) => { const i = Math.min(3, Math.floor(e)); return a[i].clone().lerp(a[i + 1], e - i) };
  let was = -1;
  /* e 變了才更新的部分 */
  function set(e) {
    if (Math.abs(e - was) < 1e-4) return; was = e; u.uA.value = ss(2.1, 2.96, e); u.uB.value = ss(3.16, 3.62, e); u.uL.value = -1.3 - .75 * u.uA.value; wat.position.y = u.uL.value; mL.color.copy(at(GC, e));
    const wd = ss(2.45, 2.95, e), i = Math.min(3, Math.floor(e)), h = i === 2 ? HW[2] + (HW[3] - HW[2]) * wd : HW[i] + (HW[i + 1] - HW[i]) * ss(0, .9, e - i), q = at(RC, e), s = at(SC, e), p = h * .36;
    uR.value = i === 3 ? TR[3] + (TR[4] - TR[3]) * (e - 3) ** 2 : TR[i] + (TR[i + 1] - TR[i]) * (e - i);
    SX.forEach((x, k) => { const z = GY.zo(x) + (GY.zc(x) - GY.zo(x)) * wd; [[-h, .05], [h, .05], [-p, .09], [p, .09]].forEach(([d, y], j) => { const m = (k * 4 + j) * 3; rp[m] = x; rp[m + 1] = y; rp[m + 2] = z + d; const c = j < 2 ? q : s; rc[m] = c.r; rc[m + 1] = c.g; rc[m + 2] = c.b }) }); RW.attributes.position.needsUpdate = RW.attributes.color.needsUpdate = true
  }
  function tick(t) { u.uT.value = t; for (const [m, l, dr] of im) { l.forEach((b, i) => { o.position.set(b.x + Math.sin(t * .11 + i) * 1.2, u.uL.value - dr + Math.sin(t * 1.1 + i * 1.7) * .13, b.z + Math.cos(t * .09 + i * 2) * 1.2); o.rotation.set(Math.sin(t * .8 + i) * .022, b.a + Math.sin(t * .15 + i) * .04, Math.sin(t * .95 + i * 2) * .03); o.scale.setScalar(1); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.instanceMatrix.needsUpdate = true } }
  GY.boats = e => [jl, sl].map(l => l.filter(b => GY.grow(e, ...b.E) > .5).length); GY.setRiver = set; GY.tickRiver = tick
};
