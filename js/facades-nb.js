/* ---------- 建案完工外觀（data/facades-nb.js，Sean 2026/12/30「完工建案不要是素色的」）----------
   把每案一行的樣式接進 JNF.STY；離雄鋒 760 m 內用 JNF.build 畫出立體的直柱、橫線、裙樓和屋頂，
   更遠的約 170 案只做屋頂造型，牆面的窗、直柱、橫線由材質依「沿牆幾公尺、離地幾公尺」算出來：
   一次繪製、不用貼圖，也依畫面大小平均顏色，遠看不會閃 */
const FACN = (() => {
  const { STY, build, edges, cent, col } = JNF, GUESS = '沒查到外觀圖，畫的是示意', hx = h => '#' + h, NEAR = 760;
  for (const l of FACNB.trim().split('\n')) {
    const [n, c, g, pier, band, base, crown, fl, note] = l.split('|'), s = { src: note ? '示意' : '591 社區頁外觀圖、實景照目測', n, c: hx(c), g: hx(g), sp: hx(c), nb: 1, wide: fl === 'h' };
    if (pier) { const [q, sp, w, up] = pier.split(','); s.pier = [hx(q), +sp, +w, .5, +up || 0] }
    if (band) { const [q, h, ev] = band.split(','); s.band = [hx(q), +h, .45, +ev] }
    if (base) { const [q, h] = base.split(','); s.base = [hx(q), +h] }
    const [t, H, q] = crown.split(','); s.crown = [t, q ? hx(q) : s.pier && t !== 'house' ? s.pier[0] : s.band ? s.band[0] : s.c, +H];
    if (note) s.guess = note.slice(1) || GUESS;
    STY[n] = s
  }
  const get = n => { const s = STY[n]; return s && s.nb ? s : null };

  /* 牆：n 層、每層 st 公尺；aD＝牆長、柱距、柱寬、整排窗；aE＝層高、裙樓高、橫線高、每幾層（0＝沒有）。屋頂 aD.x＝0，只塗牆色 */
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82 }); mat.extensions = { derivatives: true };
  /* 夜間窗燈：逐戶決定亮不亮，比例跟著夜景時段；窗比像素小時改用平均亮度，遠看不閃 */
  const uL = { value: 0 }, uR = { value: .5 }; nightMats.push({ get emissiveIntensity() { return uL.value }, set emissiveIntensity(v) { uL.value = v } }); NP.reg(i => { uR.value = NP.K.home[i] * .42 });
  mat.onBeforeCompile = s => {
    s.uniforms.uL = uL; s.uniforms.uR = uR;
    const V = 'attribute vec2 aU;attribute vec3 aP,aB,aG,aK;attribute vec4 aD,aE;', W = 'varying vec2 fU;varying vec3 fP,fB,fG,fK;varying vec4 fD,fE;\n';
    s.vertexShader = V + W + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfU=aU;fP=aP;fB=aB;fG=aG;fK=aK;fD=aD;fE=aE;');
    s.fragmentShader = 'uniform float uL,uR;\n' + W + `float fI(float x,float p,float a,float w){return floor(x/p)*w+clamp(mod(x,p)-a,0.,w);}
      /* 週期 p、從 a 開始寬 w 的條紋，在這個像素範圍 f 內占多少 */
      float fS(float x,float f,float p,float a,float w){return clamp((fI(x+f*.5,p,a,w)-fI(x-f*.5,p,a,w))/f,0.,1.);}
      ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 fL=vec3(0.);
      if(fD.x>.5){
        float u=fU.x,v=fU.y,du=max(fwidth(u),1e-3),dv=max(fwidth(v),1e-3),n=max(1.,floor(fD.x/max(fD.y,2.)+.5)),p=fD.x/n,q=fD.z;
        vec3 c=diffuseColor.rgb;
        if(v>fE.y){
          float y=v-fE.y,ww=fD.w>.5?p*.9:min(p*.6,p-q-.7),w=fS(u,du,p,(p-ww)*.5,ww),g=fS(y,dv,fE.x,.95,fE.x-1.4);
          c=mix(c,fG,w*g);
          if(uL>.01){float r=fract(sin(dot(vec3(floor(u/(p>6.?p*.5:p)),floor(y/fE.x),floor(fD.x*7.)),vec3(12.9898,78.233,37.719)))*4375.8545),t=clamp(max(du/p,dv/fE.x)*1.6-.4,0.,1.);
            fL=mix(vec3(1.,.72,.42),vec3(1.,.9,.74),fract(r*17.))*w*g*mix(step(r,uR)*(.55+.45*fract(r*31.)),uR*.75,t)*uL;}
          c=mix(c,fG*1.5+.02,w*fS(y,dv,fE.x,fE.x-.75,.18)*.6);
          c*=1.-.35*fS(y,dv,fE.x,fE.x-.45,.45)*step(.5,fE.w);
          if(fE.w>.5)c=mix(c,fB,fS(y+fE.z*.5,dv,fE.x*fE.w,0.,fE.z));
        }else{
          float bw=min(p*.64,p-1.2);c=mix(fK,fG,fS(u,du,p,(p-bw)*.5,bw)*fS(v,dv,max(fE.y,1.),.3,fE.y*.68));
        }
        if(q>.01&&v>fE.y){float r=fS(u+q*.5,du,p,0.,q);c=mix(c,c*.72,clamp(fS(u-q*.5,du,p,0.,.3),0.,1.)*(1.-r));c=mix(c,fP,r);fL*=1.-r;}
        diffuseColor.rgb=c;
      }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=fL;')
  };
  mat.customProgramCacheKey = () => 'facn';

  const K = [['position', 3], ['normal', 3], ['color', 3], ['aU', 2], ['aP', 3], ['aB', 3], ['aG', 3], ['aK', 3], ['aD', 4], ['aE', 4]], G = {};
  const grp = g => G[g] || (G[g] = { a: K.map(() => []), o: { pos: [], nor: [], col: [] } });
  /* f 輪廓、h 樓高、fh 層高；near＝離雄鋒近，直柱和橫線做成立體 */
  function add(g, f, h, fh, s, near) {
    const one = FACONE[s.n], H = h; if (one) h *= one.eave;   /* 斜屋頂：直牆只到簷口 */
    const { a, o } = grp(g), wd = JNF.wind(f), n = f.length / 2, bh = s.base ? s.base[1] : 0, nF = Math.max(1, Math.round((h - bh) / fh)), st = (h - bh) / nF, wall = col(s.c), P = col(s.pier ? s.pier[0] : s.c), B = col(s.band ? s.band[0] : s.c), GL = col(s.g), BK = col(s.base ? s.base[0] : s.c), roof = wall.clone().lerp(col('#a9a69f'), .7);
    const vt = (p, N, c, u, d, e) => { [p, N, [c.r, c.g, c.b], u, [P.r, P.g, P.b], [B.r, B.g, B.b], [GL.r, GL.g, GL.b], [BK.r, BK.g, BK.b], d, e].forEach((v, i) => a[i].push(...v)) };
    const e4 = [st, bh, s.band ? s.band[1] : 0, s.band ? s.band[3] : 0];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, x = f[2 * i], z = f[2 * i + 1], X = f[2 * j], Z = f[2 * j + 1], L = Math.hypot(X - x, Z - z); if (L < .05) continue;
      const N = [(Z - z) / L * wd, 0, -(X - x) / L * wd], d4 = [Math.max(L, .6), s.pier ? s.pier[1] : 4.5, s.pier && L > 2.5 ? s.pier[2] : 0, s.wide ? 1 : 0], q = [[x, 0, z, 0, 0], [X, 0, Z, L, 0], [X, h, Z, L, h], [x, h, z, 0, h]];
      for (const k of wd > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) vt(q[k].slice(0, 3), N, wall, q[k].slice(3), d4, e4)
    }
    const C = []; for (let i = 0; i < n; i++) C.push(new T.Vector2(f[2 * i], f[2 * i + 1]));
    for (const t of T.ShapeUtils.triangulateShape(C, [])) { const [p, q, r] = t.map(i => C[i]), up = (q.y - p.y) * (r.x - p.x) - (q.x - p.x) * (r.y - p.y) > 0; for (const v of up ? [p, q, r] : [p, r, q]) vt([v.x, h, v.y], [0, 1, 0], roof, [0, 0], [0, 0, 0, 0], e4) }
    if (one) { one.roof(o, f, H, h, col); one.more(o, f, h, bh, st, nF, col) } else build(o, f, h, fh, near ? s : { c: s.c, crown: s.crown });
    if (near && bh) for (const e of edges(f)) { const m = Math.max(1, Math.round(e.L / 5)), w = e.L / m; if (e.L > 3) for (let j = 0; j < m; j++) JNF.on(o, e, w * (j + .5), bh * .42, w * .62, bh * .7, .62, GL) }   /* 裙樓開口 */
  }
  /* 收成網格，掛到 dest；回傳材質給夜景調暗用 */
  function flush(g, dest) {
    const q = G[g]; if (!q) return; delete G[g];
    const b = new T.BufferGeometry(); K.forEach(([n, k], i) => b.setAttribute(n, new T.Float32BufferAttribute(q.a[i], k)));
    const c = new T.BufferGeometry(); c.setAttribute('position', new T.Float32BufferAttribute(q.o.pos, 3)); c.setAttribute('normal', new T.Float32BufferAttribute(q.o.nor, 3)); c.setAttribute('color', new T.Float32BufferAttribute(q.o.col, 3));
    for (const [x, m] of [[b, mat], [c, trim]]) { const o = new T.Mesh(x, m); o.castShadow = o.receiveShadow = true; dest.add(o) }
  }
  const trim = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82 });
  return { get, add, flush, mats: [mat, trim], NEAR }
})();
