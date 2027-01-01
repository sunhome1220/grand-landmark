/* ---------- 白天的藍天白雲（Sean 2026/12/29：「加一點點隨機的藍天白雲？這樣照片比較多層次些」） ----------
   天空原本是單一底色。這裡在底色上疊一層：頭頂稍深的藍、少量白雲，地平線附近淡出，不蓋住遠山。都是示意，不是當天天氣。
   一般模式每次開頁位置不同；時間軸固定同一組（SEED），同樣的運鏡參數才錄得出同樣的畫面。
   夜景、夕陽、賞月、陰天採光時不畫。只用一張 256 的雜訊貼圖（約 0.35 MB），iPhone 也能負擔 */
const CLOUD = (() => {
  const SEED = 2.52;   /* 時間軸用的位置：挑各方向都有一些雲的 */
  const N = 256, tex = (() => {
    let s = 20261229; const rnd = () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296), f = new Float32Array(N * N);
    for (let c = 4, a = 1; c <= 128; c *= 2, a *= .55) {   /* 可無縫重複的多層雜訊 */
      const g = Float32Array.from({ length: c * c }, rnd), q = N / c;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / q, v = y / q, i = u | 0, j = v | 0, e = t => t * t * (3 - 2 * t), p = e(u - i), r = e(v - j), I = (i + 1) % c, J = (j + 1) % c * c, k = j * c; f[y * N + x] += a * ((g[k + i] * (1 - p) + g[k + I] * p) * (1 - r) + (g[J + i] * (1 - p) + g[J + I] * p) * r) }
    }
    let lo = 9, hi = -9; for (const v of f) { if (v < lo) lo = v; if (v > hi) hi = v }
    const d = new Uint8Array(N * N * 4); f.forEach((v, i) => { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = (v - lo) / (hi - lo) * 255; d[i * 4 + 3] = 255 });
    const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t
  })();
  const sd = new T.Vector3(), mat = new T.ShaderMaterial({
    side: T.DoubleSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,   /* 不設 transparent，才會最先畫，不會蓋到房子 */
    uniforms: { uN: { value: tex }, uO: { value: new T.Vector2() }, uS: { value: sd }, uA: { value: 1 } },
    vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 vD;uniform sampler2D uN;uniform vec2 uO;uniform vec3 uS;uniform float uA;
float den(vec2 p){float b=texture2D(uN,p).r,m=texture2D(uN,p*.23+.31).r,e=texture2D(uN,p*3.7+.17).r;return b*.62+e*.13+(m-.5)*.45;}
void main(){vec3 d=normalize(vD);if(d.y<.015)discard;
 vec2 p=d.xz/(d.y+.16)*.2+uO;float n=den(p),c=smoothstep(.50,.72,n)*smoothstep(.02,.11,d.y);
 float s=clamp(.5+(n-den(p+normalize(uS.xz+1e-4)*.012))*3.4,0.,1.);
 vec3 w=mix(vec3(.82,.87,.93),vec3(1.),s);float t=smoothstep(.02,.72,d.y)*.62,a=c*.88;
 vec3 k=mix(vec3(.20,.48,.84),w,a/max(a+t*(1.-a),1e-3));gl_FragColor=vec4(k,(a+t*(1.-a))*uA);}`
  }), geo = new T.SphereGeometry(1, 32, 24), list = [];
  const here = [Math.random(), Math.random()], fix = [SEED, SEED * 1.7 % 1];
  function add(sc) {
    const m = new T.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = -9e8; m.position.set(1e7, 0, 0);   /* 位置只用來避開「挑出自家大樓」的範圍，畫的時候不看位置 */
    m.onBeforeRender = (r, q, c) => { mat.uniforms.uA.value = c.isPerspectiveCamera ? 1 : 0 };   /* 小地圖等正交鏡頭不畫 */ m.userData.noRefl = true; sc.add(m); list.push([m, sc]); return m
  }
  const api = { tl: true, add, tick, get on() { return list[0][0].visible }, set at(v) { here[0] = v[0]; here[1] = v[1] } };   /* tl：時間軸也畫雲（Sean 2026/12/29 選「要，這次上線」） */
  add(S);
  function tick() {
    const tl = typeof TL !== 'undefined' && TL.on, on = !night && (!tl || api.tl && TLSUN.k === 'am') && !SUNSET.state.on && !MOON.state.on && DAYLIGHT.getState().time !== 'overcast';
    for (const [m, sc] of list) m.visible = on && !!sc.background; if (!on) return;
    mat.uniforms.uO.value.set(...(tl ? fix : here)); sd.copy(sun.position).sub(sun.target.position).normalize()
  }
  return api
})();
