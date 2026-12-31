/* 開機保護：上次載入沒撐過 15 秒（多半是 iPhone 記憶體不足被系統關掉），這次自動用輕量模式 */
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const LITE=(()=>{let bad=false;try{bad=localStorage.getItem('qiaolian-boot')==='1'||/[?&]lite=1/.test(location.search);localStorage.setItem('qiaolian-boot','1');const ok=()=>{try{localStorage.removeItem('qiaolian-boot')}catch(_){}};setTimeout(ok,15000);addEventListener('pagehide',ok)}catch(_){}return bad})();
// 核心引擎：Three.js Renderer、主場景(S)、鏡頭、控制器、基礎材質/貼圖、地理與道路工具
const T = THREE, view = document.getElementById('view'), hud = document.getElementById('hud');
/* 防閃爍（Sean 2026/12/27），全頁所有材質共用：
   1. 邊緣的斷續細線：反鋸齒時，邊緣像素的深度是在三角形外面推算的，背後或很斜的面會誤穿到前面。vFragC（centroid）是三角形裡面的深度，背面與很斜的面（和視線夾角約 14 度內）改用它；地面不改，否則路和人行道會互穿。
   2. 兩個面貼在同一平面：誰在前面原本由小數誤差決定，鏡頭一動就跳。顏色較亮的面固定略往前（最多約 1 公分，遠處按距離放大），背面固定略往後 */
if(window.WebGL2RenderingContext&&T.ShaderChunk.logdepthbuf_vertex.includes('vFragDepth = 1.0 + gl_Position.w;')){const C=T.ShaderChunk,v='varying float vFragDepth;';
for(const k of ['logdepthbuf_pars_vertex','logdepthbuf_pars_fragment'])C[k]=C[k].replace(v,v+'\n varying float vFragX;\n centroid varying float vFragC;');
C.logdepthbuf_vertex=C.logdepthbuf_vertex.replace('vFragDepth = 1.0 + gl_Position.w;','vFragDepth = 1.0 + gl_Position.w; vFragC = vFragDepth; vFragX = gl_Position.x / projectionMatrix[0][0];');
C.color_fragment+=`
#ifdef USE_LOGDEPTHBUF
 if(vIsPerspective!=0.){float zl=dot(sqrt(clamp(diffuseColor.rgb,0.,1.)),vec3(.5,.3,.2)),zd=vFragDepth;
  float zf=fwidth(zd);if(!gl_FrontFacing)zd=max(zd,vFragC)+zf+min(zd*4e-4,.006)+zd*3e-5;else if(zf>4.*zd*abs(dFdx(vFragX/max(vFragDepth-1.,.01))))zd=max(zd,vFragC);
  gl_FragDepthEXT=log2(zd-zl*(min(zd*6e-4,.012)+zd*2e-5))*logDepthBufFC*.5;}
#endif`}
const R = new T.WebGLRenderer({antialias:true,logarithmicDepthBuffer:true});
R.setPixelRatio(Math.min(devicePixelRatio,LITE?1:2));
R.outputEncoding = T.sRGBEncoding;
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1;
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = false;
const SHD = { s: true, is: true };
function markShadow(s = true, is = true) { if (s) SHD.s = true; if (is) SHD.is = true; }
view.prepend(R.domElement);
const S = new T.Scene();
const DAY = {sky:0x9cc7ea, fog:0xc4dbeb}, NIGHT = {sky:0x0b1424, fog:0x16223a};
S.background = new T.Color(DAY.sky);
S.fog = new T.Fog(DAY.fog, 900, 3200);
const cam = new T.PerspectiveCamera(45, 1, .3, 20000);
const ctl = new T.OrbitControls(cam, R.domElement);
ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI*0.8; ctl.minDistance = 1.5; ctl.maxDistance = 2600;

const hemi = new T.HemisphereLight(0xdfefff, 0x8a8070, 0.75); S.add(hemi);
const sun = new T.DirectionalLight(0xfff3df, 1.35);
sun.position.set(260, 420, 300); sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-320,right:320,top:320,bottom:-320,near:50,far:1400});
sun.shadow.bias = -0.0005;
S.add(sun); S.add(sun.target);

/* ---------- textures ---------- */
function cvs(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]}
function tex(c){const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
function facade(o){ // o: cols, rows, bg, glass, rail, lit
  const cw=32,ch=32,[c,g]=cvs(o.cols*cw,o.rows*ch),[e,ge]=cvs(o.cols*cw,o.rows*ch);
  g.fillStyle=o.bg;g.fillRect(0,0,c.width,c.height);ge.fillStyle='#000';ge.fillRect(0,0,c.width,c.height);
  for(let r=0;r<o.rows;r++)for(let k=0;k<o.cols;k++){
    const x=k*cw,y=r*ch,gr=g.createLinearGradient(x,y,x+cw,y+ch);
    gr.addColorStop(0,o.glass[0]);gr.addColorStop(1,o.glass[1]);
    g.fillStyle=gr;g.fillRect(x+o.pad,y+4,cw-o.pad*2,ch-11);
    if(o.rail){g.fillStyle=o.rail;g.fillRect(x+1,y+ch-8,cw-2,3)}
    g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+cw/2-1,y+4,2,ch-11);
    if(Math.random()<o.lit){   // 夜間窗光：暖色為主、亮度不一、上亮下暗，部分拉窗簾只透微光
      const wx=x+o.pad,wy=y+4,ww=cw-o.pad*2,wh=ch-11,r=Math.random(),col=r<.55?[255,196,120]:r<.85?[255,222,170]:r<.95?[255,176,96]:[214,228,255],a=(o.dim?.3:.3)+Math.random()*(o.dim?.6:.7),cur=Math.random()<.3;
      const lg=ge.createLinearGradient(0,wy,0,wy+wh);lg.addColorStop(0,`rgba(${col},${a*(cur?.45:1)})`);lg.addColorStop(1,`rgba(${col},${a*(cur?.3:.55)})`);ge.fillStyle=lg;ge.fillRect(wx,wy,ww,wh);
      if(!cur&&Math.random()<.5){const rg=ge.createRadialGradient(wx+ww*(.3+Math.random()*.4),wy+wh*.35,0,wx+ww/2,wy+wh*.35,ww*.6);rg.addColorStop(0,`rgba(255,235,200,${a*.8})`);rg.addColorStop(1,'rgba(255,235,200,0)');ge.fillStyle=rg;ge.fillRect(wx,wy,ww,wh)}
      if(cur){ge.fillStyle=`rgba(0,0,0,.35)`;for(let i=0;i<ww;i+=4)ge.fillRect(wx+i,wy,1,wh)}}
  }
  return {map:tex(c),emi:tex(e),cols:o.cols,rows:o.rows};
}
/* 立面材質：每種立面只建一組貼圖與材質，窗格密度改寫進各棟的 UV（原本每種尺寸 clone 一份貼圖，
   約 3,500 份 192×384 貼圖，iPhone 一次看太多方向就會因 GPU 記憶體不足而當掉） */
const matCache={};
function faceMat(F,key,extra){
  if(matCache[key])return matCache[key];
  const m=F.map,e=F.emi;
  const mat=new T.MeshStandardMaterial(Object.assign({map:m,emissiveMap:e,emissive:0xffffff,emissiveIntensity:0,roughness:.55,metalness:.15},extra||{}));
  nightMats.push(mat);NP.win(mat,F.cols,F.rows);
  return matCache[key]=mat;
}
const nightMats=[];
/* 夜景時段（Sean 2026/12/24：「夜景也區分時段？會影響全部建築的燈光」）：0＝18–21 點、1＝21–24 點、2＝0–6 點。
   窗戶逐戶熄燈（不是整片變暗），比例是示意；有依據的熄燈時間：帝景 8（都更計畫書圖 12-3）、總統府（24 時後全關，2025/3 起） */
const NP=(()=>{const FS=[],K={home:[1,.5,.1],office:[1,.3,.06],city:[.8,.48,.16]},U={home:{value:1},office:{value:1}};let p=0,hold=false;try{p=Math.max(0,Math.min(2,+localStorage.getItem('qiaolian-np')||0))}catch(_){}
 const cur=()=>hold===false?p:hold===true?0:hold,reg=f=>{FS.push(f);f(cur());return f},shuf=n=>{const a=new Uint32Array(n);let s=97;for(let i=0;i<n;i++)a[i]=i;for(let i=n-1;i>0;i--){s=s*16807%2147483647;const j=s%(i+1),t=a[i];a[i]=a[j];a[j]=t}return a};
 const o={K,cur,reg,
  /* 重複貼圖的窗：依格子編號決定哪幾格亮，cu×cv＝一張貼圖有幾格 */
  win(m,cu,cv,k='home'){const a=m.onBeforeCompile,q=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?m.customProgramCacheKey():'',u=U[k];m.onBeforeCompile=(sh,r)=>{if(a)a.call(m,sh,r);sh.uniforms.uNp=u;sh.fragmentShader='uniform float uNp;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n totalEmissiveRadiance*=step(fract(sin(dot(mod(floor(vUv*vec2(${cu}.,${cv}.)),289.),vec2(12.9898,78.233)))*43758.5453),uNp);`)};m.customProgramCacheKey=()=>q+'np'+cu+'x'+cv;return m},
  /* 燈點、窗片：打散順序後只畫前面幾成 */
  pts(P,k='city'){const pm=P.material;   /* 燈點大小固定，遠了會比房子還大、整片泛白：依距離縮小變淡（亮燈比例依 Sean 2026/12/25 實拍，一般大樓只有少數窗亮） */
   pm.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <logdepthbuf_vertex>','float npd=-mvPosition.z;gl_PointSize*=clamp(1.15-npd/8000.,.75,1.);vColor*=clamp(1.15-npd/6000.,.6,1.);\n#include <logdepthbuf_vertex>')};pm.customProgramCacheKey=()=>'nppts';
   const n=P.geometry.attributes.position.count;P.geometry.setIndex(new T.BufferAttribute(shuf(n),1));reg(i=>P.geometry.setDrawRange(0,Math.round(n*K[k][i])));return P},
  boxes(M,v,k='home'){const n=M.geometry.attributes.position.count/v|0,x=new Uint32Array(n*v);shuf(n).forEach((b,i)=>{for(let j=0;j<v;j++)x[i*v+j]=b*v+j});M.geometry.setIndex(new T.BufferAttribute(x,1));reg(i=>M.geometry.setDrawRange(0,Math.round(n*K[k][i])*v));return M},
  /* 一扇窗一個 instance：依位置決定亮不亮 */
  winI(m,k='home'){m.onBeforeCompile=sh=>{sh.uniforms.uNp=U[k];sh.vertexShader='varying float vNp;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 vNp=fract(sin(dot(floor(instanceMatrix[3].xyz*4.),vec3(12.9898,78.233,37.719)))*4375.8545);
#else
 vNp=0.;
#endif`);sh.fragmentShader='uniform float uNp;varying float vNp;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=step(vNp,uNp);')};m.customProgramCacheKey=()=>'npi';return m},
  /* 整體調暗或熄掉：把 nightMats 裡的那一項包起來 */
  dim(m,f){const i=nightMats.indexOf(m);if(i<0)return;let e=0;nightMats[i]={get emissiveIntensity(){return e},set emissiveIntensity(v){e=v;m.emissiveIntensity=v*f[cur()]}};reg(()=>{m.emissiveIntensity=e*f[cur()]})},
  run(){for(const k in U)U[k].value=K[k][cur()];FS.forEach(f=>f(cur()))},
  set(v){p=v;try{localStorage.setItem('qiaolian-np',v)}catch(_){}o.run()},hold(v){hold=v;o.run()},get p(){return p}};for(const k in U)U[k].value=K[k][cur()];return o})();
function boxF(F,w,h,d,bw,fh,key,top,extra){
  const fm=faceMat(F,key,extra);
  const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv;
  /* BoxGeometry 面順序 +x −x +y −y +z −z，各 4 個頂點；側面依實際寬高換算窗格數 */
  const rep=[[d,h],[d,h],null,null,[w,h],[w,h]];
  rep.forEach((r,i)=>{if(!r)return;const rx=r[0]/(bw*F.cols),ry=r[1]/(fh*F.rows);for(let k=i*4;k<i*4+4;k++)uv.setXY(k,uv.getX(k)*rx,uv.getY(k)*ry)});
  return new T.Mesh(g,[fm,fm,top,top,fm,fm]);
}
const PODIUM = facade({cols:4,rows:2,bg:'#d8c9a8',glass:['#2b3138','#56636f'],rail:null,pad:6,lit:.9});

/* ---------- materials ---------- */
const M = {
  ground:new T.MeshStandardMaterial({color:0xc8c3b8,roughness:1}),
  road:new T.MeshStandardMaterial({color:0x44474d,roughness:.95}),
  walk:new T.MeshStandardMaterial({color:0xb7b1a6,roughness:1}),
  grass:new T.MeshStandardMaterial({color:0x7fa35a,roughness:1}),
  water:new T.MeshLambertMaterial({color:0x2e7194}),
  levee:new T.MeshStandardMaterial({color:0x9c9a93,roughness:.9}),
  stone:new T.MeshStandardMaterial({color:0xcfc0a2,roughness:.55,metalness:.05,emissive:0xffd9a0,emissiveIntensity:0}),
  dark:new T.MeshStandardMaterial({color:0x1f2124,roughness:.5,metalness:.3}),
  roof:new T.MeshStandardMaterial({color:0x8e8b85,roughness:.9}),
  gold:new T.MeshStandardMaterial({color:0xd4a84f,roughness:.25,metalness:.9,emissive:0xffc860,emissiveIntensity:0}),
  bridge:new T.MeshStandardMaterial({color:0xb9b9b4,roughness:.8}),
  track:new T.MeshStandardMaterial({color:0xb5553f,roughness:1}),
  leaf:new T.MeshStandardMaterial({color:0x4f7a3a,roughness:1}),
  trunk:new T.MeshStandardMaterial({color:0x6b5033,roughness:1}),
  mrt:new T.MeshStandardMaterial({color:0x0070bd,roughness:.4,emissive:0x0070bd,emissiveIntensity:.2}),
  glassbox:new T.MeshStandardMaterial({color:0x9fc3d8,roughness:.1,metalness:.5,transparent:true,opacity:.8})
};
/* 玻璃：Fresnel（正看透明、斜看變亮並映出天空）。S 場景不能用 PMREM 環境圖（r128 與面光源 shader 衝突），改在 shader 裡算天空色；
   天空色每幀跟著霧色（白天／夜景／夕陽自動對上） */
const GLASSU={uTop:{value:new T.Color(.45,.6,.8)},uHor:{value:new T.Color(.8,.85,.9)},uGnd:{value:new T.Color(.25,.26,.27)}};
function fresnelGlass(m,o={}){const f=v=>(+v).toFixed(3),f0=f(o.f0!=null?o.f0:.04),rf=f(o.refl!=null?o.refl:1),ed=f(o.edge!=null?o.edge:.85);
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,GLASSU);sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform vec3 uTop,uHor,uGnd;\nvoid main() {').replace('#include <output_fragment>',`#include <output_fragment>
 {vec3 Vv=normalize(vViewPosition),Nn=normalize(normal);float c=clamp(abs(dot(Nn,Vv)),0.,1.),F=${f0}+(1.-${f0})*pow(1.-c,5.);
  vec3 Rw=(vec4(reflect(-Vv,Nn),0.)*viewMatrix).xyz;vec3 sk=mix(uHor,uTop,smoothstep(0.,.6,Rw.y));sk=mix(uGnd,sk,smoothstep(-.12,.03,Rw.y));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,sk,clamp(F*${rf}+.14*${rf},0.,1.));gl_FragColor.a=mix(gl_FragColor.a,1.,F*${ed});}`)};
  m.customProgramCacheKey=()=>'fg'+f0+rf+ed;m.needsUpdate=true;return m}
GLASSU.sync=()=>{const c=S.fog?S.fog.color:null;if(!c)return;GLASSU.uHor.value.copy(c);GLASSU.uTop.value.setRGB(c.r*.55,c.g*.7,Math.min(1,c.b*1.05));GLASSU.uGnd.value.copy(c).multiplyScalar(.32)};
/* 樹冠：數團不規則葉團合併（頂亮底暗的頂點色＝簡易遮蔽），近處 round／tall 兩種樹形，遠處單團低面數 */
const LEAFV=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.9});
function crownGeo(kind){const L={round:[[0,0,0,.75],[.45,.1,.2,.55],[-.42,.05,-.25,.55],[.1,.35,-.42,.5],[-.15,-.18,.45,.5],[0,.45,.12,.5],[.3,-.25,-.3,.45]],
   tall:[[0,-.45,0,.6],[0,.12,0,.56],[0,.62,0,.42],[.26,-.12,.2,.4],[-.22,.3,-.2,.4],[.1,.9,.05,.28]],far:[[0,0,0,1]]}[kind],P=[],N=[],C=[];
  const h=(x,y,z)=>{const s=Math.sin(x*12.99+y*78.23+z*37.72)*43758.5;return s-Math.floor(s)};
  L.forEach(([cx,cy,cz,r],li)=>{const g=new T.IcosahedronGeometry(r,kind==='far'?1:1),p=g.attributes.position;const tint=.9+.2*h(li,1,2);
   for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const l=Math.hypot(x,y,z),k=1+.22*(h(Math.round(x*50),Math.round(y*50),Math.round(z*50))-.5);
    P.push(cx+x*k,cy+y*k,cz+z*k);N.push(x/l,y/l,z/l);const t=Math.max(0,Math.min(1,(cy+y+.9)/1.8)),b=(.42+.5*t)*tint;C.push(b*.95,b,b*.85)}});
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.userData.crown=kind;return G}
fresnelGlass(M.glassbox,{refl:.9,edge:.3});
function add(geo,mat,x,y,z,o){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);if(o&&o.ry)m.rotation.y=o.ry;if(!o||o.cast!==false)m.castShadow=true;m.receiveShadow=true;S.add(m);return m}
function plane(w,d,mat,x,z,y){const m=new T.Mesh(new T.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y||0,z);m.receiveShadow=true;S.add(m);return m}


/* ---------- 實際地理（依 Google 地圖量測；原點=文化路二段558號，x 向東、z 向南，單位公尺） ---------- */
const PX=2.164,P=(a,b)=>[(a-519)*PX,(b-492)*PX],PP=a=>a.map(([x,y])=>P(x,y));
/* 河面與公園綠地改用實際輪廓（data/cityfar.js，2026/12/23；原本手繪的河岸最多差 200 m），由 js/cityfar.js 畫。這裡只留附近的外圈給種樹、避讓判斷用 */
const WATERS=[],GREENS=[];for(const[a,b]of[[CITYFAR.RW,WATERS],[CITYFAR.RG,GREENS]])for(const r of a){const o=[];for(let i=0;i<r.length;i+=2)o.push([r[i],r[i+1]]);b.push(o)}
const inPoly=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,zi]=p[i],[xj,zj]=p[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
const inWater=(x,z)=>WATERS.some(w=>inPoly(x,z,w));
function shapeMesh(poly,mat,y){const s=new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z)));const m=new T.Mesh(new T.ShapeGeometry(s),mat);m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;S.add(m);return m}
/* 地面切成 500 m 小格：單片 40 km 大三角形的深度內插誤差會在某些角度蓋掉路面和河面 */
{const g=plane(1,1,M.ground,0,0,-0.05);g.geometry=new T.PlaneGeometry(40000,40000,80,80);
 /* 遠處地面往下壓，最多 2.5 m（房子底部往下延伸），河面、草地才不會跟地面搶深度而閃爍 */
 const q=g.geometry.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,-Math.max(0,Math.min(2.5,(Math.hypot(q.getX(i),q.getY(i))-600)/1100)))}

// 路面高度：地面 .05；高架段在橋面（橋梁頂 +1.27），引道依高度平順過渡，車輛也用同一函式
const SURF=y=>y+.05+1.22*Math.min(1,Math.max(0,y/2));
// 路面帶：沿路徑 p（[x,y,z]，已平滑）左右展開成連續曲面，off=中心偏移，ys(y) 給高度
function ribbon(p,wd,mat,off=0,ys=SURF,par=S){const n=p.length,pos=[],idx=[];
  for(let i=0;i<n;i++){const w=wd.length?wd[i]:wd,a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)];let tx=b[0]-a[0],tz=b[2]-a[2];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const nx=-tz,nz=tx,y=ys(p[i][1]);
    pos.push(p[i][0]+nx*(off-w/2),y,p[i][2]+nz*(off-w/2),p[i][0]+nx*(off+w/2),y,p[i][2]+nz*(off+w/2));if(i<n-1)idx.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  if(g.attributes.normal.getY(0)<0){idx.reverse();g.setIndex(idx);g.computeVertexNormals()}
  const m=new T.Mesh(g,mat);m.receiveShadow=true;par.add(m);return m}
// 以 Catmull-Rom 把折線轉成平順曲線（約每 4 m 一點），轉角變弧線
function smoothPts(p,step=4){if(p.length<3)return p;const c=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)),false,'centripetal');const n=Math.max(2,Math.ceil(c.getLength()/step));const lo=Math.min(...p.map(q=>q[1])),hi=Math.max(...p.map(q=>q[1]));return c.getSpacedPoints(n).map(v=>[v.x,Math.min(hi,Math.max(lo,v.y<.15?0:v.y)),v.z])}
// 道路：pts=[[px,py,高度],...]
const ROADS=[], ELEV=[];
function road(name,pts,w,o){
  let p=smoothPts(pts.map(([a,b,h])=>{const[x,z]=o&&o.xz?[a,b]:P(a,b);return [x,h||0,z]}));
  // 平面道路兩端多延伸 w/4，蓋住路口接縫
  const ext=(a,b)=>{const dx=a[0]-b[0],dz=a[2]-b[2],l=Math.hypot(dx,dz)||1;return[a[0]+dx/l*w/4,a[1],a[2]+dz/l*w/4]};
  if(p[0][1]<.5)p=[ext(p[0],p[1]),...p];if(p[p.length-1][1]<.5)p=[...p,ext(p[p.length-1],p[p.length-2])];
  ROADS.push({name,p,w:Math.max(w,...pts.map(q=>q[3]||0))});
  const elev=p.some(q=>q[1]>.5);
  /* pts 帶第 4 個數時，平面段依各點的寬度畫（沿路線性變化），其餘用 w */
  const wd=pts.map(q=>q[3]),n0=wd.filter(Boolean).length,rw=elev?w-3:w;let W=rw;
  if(n0){const c=pts.slice(0,n0+1).map(([a,b,h,q])=>[...(o&&o.xz?[a,b]:P(a,b)),q||rw]);W=p.map(q=>{let b=1e18,r=rw;for(let i=0;i<n0;i++){const[x,z,u]=c[i],[X,Z,v]=c[i+1]||c[i],dx=X-x,dz=Z-z,t=Math.max(0,Math.min(1,((q[0]-x)*dx+(q[2]-z)*dz)/(dx*dx+dz*dz||1))),d=(q[0]-x-dx*t)**2+(q[2]-z-dz*t)**2;if(d<b){b=d;r=u+(v-u)*t}}return r})}
  ribbon(p,W,M.road);
  if(elev){let acc=0;
   for(let i=0;i<p.length-1;i++){const [x0,y0,z0]=p[i],[x1,y1,z1]=p[i+1],dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),s0=SURF(y0),s1=SURF(y1);
    if(y0<.3&&y1<.3){acc+=L;continue}
    const th=Math.min(1.8,Math.max(.2,(s0+s1)/2-.05)),m=new T.Mesh(new T.BoxGeometry(Math.hypot(L,s1-s0)+.05,th,w),M.bridge);
    m.position.set((x0+x1)/2,(s0+s1)/2-th/2-.08,(z0+z1)/2);m.rotation.order='YZX';m.rotation.y=-Math.atan2(dz,dx);m.rotation.z=Math.atan2(s1-s0,L);m.receiveShadow=true;m.castShadow=true;S.add(m);
    for(let t=(42-acc%42)%42;t<L;t+=42){const k=t/L,h=y0+(y1-y0)*k;if(h<3)continue;add(new T.BoxGeometry(3,h,Math.min(10,w*.5)),M.bridge,x0+dx*k,h/2,z0+dz*k,{ry:-Math.atan2(dz,dx)})}
    acc+=L}}
}
// 文化路二段 → 華江橋（往萬華）
// 文化路二段與華江橋線形依 Overture Maps（OSM）道路中心線
/* 平面段（2026/12/26 修正）：第 4 個數＝車道寬。中心與寬度依內政部人行道圖資的兩側路緣，沒有圖資的路段取 OSM 雙向車道中線、寬 30 m。原本的中心線其實是西側車道，偏西約 8 m，舊屋前才會多出一條空地 */
const WH=[[120.4,1063.6,0,31.4],[129.1,1047.3,0,31.2],[137.6,1030.8,0,30.7],[145.8,1014.2,0,29.7],[153.9,997.6,0,29.1],[162.3,981.2,0,30.2],[170.9,964.8,0,30.9],[179.7,948.5,0,29.6],[188.5,932.2,0,29.3],[197.0,915.9,0,30.0],[205.4,899.4,0,30.0],[213.6,882.9,0,30.0],[221.8,866.4,0,30.0],[230.1,849.9,0,30.0],[238.5,833.5,0,30.0],[247.1,817.2,0,30.0],[255.8,800.9,0,30.0],[265.1,785.0,0,30.0],[275.6,769.7,0,30.0],[286.7,754.9,0,30.0],[298.2,740.4,0,30.4],[309.6,726.0,0,31.6],[319.6,713.2,0,32.6],[326.8,704.2,0,32.7],[334.1,695.3,0,32.3],[344.3,682.8,0,31.9],[356.0,668.5,0,31.6],[367.6,654.1,0,31.2],[379.2,639.8,0,30.9],[390.8,625.4,0,30.8],[402.5,611.1,0,30.4],[414.2,596.8,0,29.8],[425.9,582.5,0,29.0],[437.6,568.2,0,28.4],[449.4,554.0,0,28.2],[461.1,539.7,0,28.2],[472.8,525.4,0,28.6],[484.6,511.1,0,29.3],[496.3,496.8,0,29.4],[508.1,482.6,0,29.0],[519.8,468.3,0,28.5],
  [531.0,455.5,0],[541.0,444.4,0],[550.9,435.2,1.8],[570.8,422.2,5],[582.1,416.9,7],[596.6,412.1,9],[608.2,409.3,10.5],[620.7,408.4,12],[700,413,14],[760,413,15],[1000,415,15],[1100,416,12],[1160,416,0],[1300,417,0]];
road('文化路',WH,26);
// 華江橋引道兩側的平面側車道（單行，也叫文化路二段）＋650 巷：Sean 2026/12/23 指出舊版是兩塊斷頭路，改照 OSM 中心線接到長江路、華江一路、文新路
road('文化路側車道',[[519.5,473.5],[524.5,470.3],[530.6,465.7],[538.4,457.3],[546.7,449.9],[556.4,441.6],[564.3,435.6],[571.7,431.0],[580.5,426.8],[589.2,423.1],[597.6,420.8],[610.0,418.5]],8);
road('文化路側車道',[[614.7,399.1],[598.9,401.0],[586.9,404.2],[576.3,408.4],[565.7,413.4],[554.1,419.9],[544.4,427.8],[536.6,434.2],[531.9,439.3],[527.8,445.3],[520.8,452.7],[512.1,458.7]],8);
road('文化路二段650巷',[[610.0,418.5],[578.1,462.4]],6);
// 以下市區道路線形取自 Overture Maps（OpenStreetMap）2026-12 道路資料
// 長江路、華江一～六路一帶依 Overture Maps（OSM）道路中心線（Sean 依 Google 地圖要求校正）
road('華江五路',[[330.3,371.5],[368.2,490.8]],8);
road('華江一路',[[536.0,414.0],[525.0,409.4],[509.3,408.4],[168.1,518.1],[-18.6,581.9],[-25.8,582.0],[-67.3,570.0]],10.5);
road('華江一路',[[554.2,419.7],[536.0,414.0]],12);
road('華江一路',[[536.0,414.0],[543.3,420.7],[544.4,427.7]],12);
road('長江路一段',[[-370.7,789.8],[-303.9,747.1],[-218.4,699.0],[-198.5,690.3],[-64.7,648.2]],12);
road('長江路二段',[[-64.7,648.2],[258.5,543.4]],12);
road('華江六路',[[232.4,393.6],[254.1,531.2]],8);
road('長江路三段',[[258.5,543.4],[456.2,479.5],[511.9,458.6],[528.9,462.7]],10);
road('華江三路',[[584.6,386.5],[570.1,374.5],[559.0,369.0],[536.5,364.9],[527.3,366.1],[447.9,383.3],[241.3,448.6]],10);
road('華江三路',[[584.6,386.5],[587.5,392.8],[587.2,404.3]],10);
road('華江三路',[[599.0,401.1],[584.6,386.5]],10);
road('長江路三段1巷',[[454.1,459.9],[416.5,478.4],[302.3,522.6],[289.7,533.2]],4.6);
road('華江二路',[[440.0,349.7],[462.7,456.6]],10);
road('華江二路2巷',[[532.1,439.4],[522.7,444.9],[505.8,440.7],[462.7,456.6]],7);
/* 下面六條改照 OSM 道路中心線，路寬取到兩側官方房屋輪廓的距離（Sean 2026/12/25：「房子…不要卡在路中間要合理」；舊線形是手描的，偏了幾公尺）。座標直接是場景 x、z */
road('雙十路',[[-610.3,268.1],[-625.8,239.8],[-641.5,213.7],[-677.9,148.3]],5,{xz:1});
road('雙十路',[[-446.7,482.5],[-498.3,441.2],[-538.8,410.1],[-560.2,390.0],[-590.4,359.0],[-606.3,335.8]],11,{xz:1});
road('雙十路',[[201.2,1171.8],[182.3,1154.7],[129.3,1114.3],[115.0,1098.7],[101.6,1082.8],[91.8,1069.2],[84.6,1054.1],[77.0,1035.6],[61.7,1004.5],[54.1,987.6],[11.7,904.4],[-9.6,855.3],[-35.6,806.2],[-44.2,791.9],[-54.5,778.1],[-85.4,749.7],[-92.5,744.4],[-151.6,700.7],[-244.0,630.2],[-423.2,496.4],[-430.5,490.3],[-446.7,482.5]],11,{xz:1});
road('雙十路',[[-446.7,482.5],[-435.1,496.6],[-428.6,503.3],[-408.5,517.9],[-91.4,760.5],[-62.4,787.6],[-54.1,798.3],[-46.6,809.5],[-31.1,839.6],[-4.0,898.6],[21.5,947.7],[58.2,1022.2],[66.3,1042.4],[73.9,1056.9],[76.6,1060.7],[83.5,1075.0],[93.3,1088.5],[102.9,1099.4],[111.1,1110.6],[122.2,1121.5],[131.4,1129.7],[177.8,1165.8],[193.0,1178.8]],11,{xz:1});
road('民治街',[[11.6,-47.0],[41.1,-27.4],[73.8,-17.1],[120.1,-5.9],[150.7,0.8],[168.6,7.2],[231.8,51.3],[261.5,73.2],[278.8,98.3],[283.9,109.6],[292.4,121.2],[294.3,141.5],[295.4,163.7],[295.9,202.9],[294.6,218.3],[287.3,238.0],[258.9,286.0],[237.9,301.5],[191.3,337.7],[161.1,358.2],[136.1,372.5],[112.4,385.1],[50.9,416.4]],7.0,{xz:1});
road('松柏街',[[-313.3,578.2],[-276.5,539.8],[-233.9,509.9],[-207.9,499.2],[-193.1,490.9],[-167.8,478.8],[-155.2,473.8],[-145.3,468.4],[-127.2,460.1],[-94.1,441.1],[-72.1,430.0],[-54.1,421.5],[-32.4,413.2],[25.6,385.0]],5,{xz:1});
road('文聖街',[[-176.4,176.0],[-167.6,181.3],[-127.9,212.6],[-116.2,224.1],[-105.1,233.1],[-69.5,269.0],[-59.3,280.1],[-39.9,303.7],[-16.4,327.6],[0.6,349.0],[20.6,376.7],[25.6,385.0],[43.5,406.0],[50.9,416.4],[81.4,473.4],[108.6,534.2],[132.0,589.9],[159.1,647.2],[188.5,698.7],[212.1,745.0],[303.5,873.2],[310.6,881.8],[313.6,886.7],[318.1,890.9],[343.3,919.3],[404.3,982.3]],9.6,{xz:1});
road('仁化街',[[-287.4,312.5],[-273.1,310.6],[-263.1,310.2],[-194.5,295.5],[-153.0,287.7],[-55.5,266.4],[-36.6,255.2],[-1.5,228.9],[13.1,216.4],[53.0,179.4],[107.9,118.1],[116.6,107.2],[166.0,54.3],[194.6,24.8],[241.7,-25.9],[246.5,-36.5]],7.5,{xz:1});
road('文新路',[[59.5,-91.1],[81.6,-80.4],[141.7,-59.4],[162.5,-56.7],[192.8,-51.5],[246.5,-36.5],[305.0,-22.1],[372.6,-2.7],[479.2,21.0]],10,{xz:1});
/* 過大漢溪的重翠大橋段照 OSM 中心線（2026/12/24 改正） */
road('台64',[[-500,640,16],[0,480,16],[300,385,16],[538.4,319.6,16],[667.8,297.9,16],[689.1,288.2,16],[708.5,271.1,17],[720.9,249.4,18],[726.5,215.2,19],[721.4,190.2,20],[692.3,129.2,21],[628.1,-1.5,22],[614.2,-42.2,22],[615.1,-83.8,22],[648.9,-161.9,23],[657.2,-192.4,22],[658.6,-256.2,20],[623.0,-401.3,18],[586.9,-503.4,16]],24);
road('環河快速道路',[[738,240,10],[745,420,10],[762,560,10],[800,700,9],[860,900,9],[915,1100,9],[960,1300,9]],22);
road('華翠大橋',[[560,950,0],[640,930,8],[760,905,14],[1000,850,14],[1150,830,10],[1250,820,0]],26);

// 經緯度換算為場景公尺座標（原點=基地文化路二段 558 號）
const GEO=(lat,lon)=>[(lon-121.4766518)*100890,-(lat-25.0342874)*111320];

// 道路路徑長度與偏移查詢工具（供標線、車流與路燈共用）
function mkPath(p){const seg=[];let L=0;for(let i=0;i<p.length-1;i++){const l=Math.hypot(p[i+1][0]-p[i][0],p[i+1][2]-p[i][2]);seg.push([L,l]);L+=l}return{p,seg,L}}
function at(P_,s,off){s=((s%P_.L)+P_.L)%P_.L;let i=0;while(i<P_.seg.length-1&&s>P_.seg[i][0]+P_.seg[i][1])i++;
  const[a,b]=[P_.p[i],P_.p[i+1]],k=(s-P_.seg[i][0])/P_.seg[i][1],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
  return{x:a[0]+dx*k-dz/l*off,y:a[1]+(b[1]-a[1])*k,z:a[2]+dz*k+dx/l*off,ry:-Math.atan2(dz,dx),up:a[1]>.5||b[1]>.5}}
/* 把大量「同材質、不會動」的小零件（車道標線、橋面分段、路樹）合併成少數幾塊：畫面不變，每一格少算幾千個物件。
   以 900 m 分區，區塊仍可依視野略過不畫。只合併直接掛在場景下、同材質超過 min 個的。 */
function mergeStatic(min=100,cell=900){
  const by=new Map(),n=new T.Matrix3(),v=new T.Vector3();
  for(const m of S.children){if(!m.isMesh||m.isInstancedMesh||m.children.length||!m.visible||Array.isArray(m.material)||m.renderOrder||m.layers.mask!==1||!m.geometry.attributes.normal)continue;
    const k=[m.material.uuid,m.castShadow,m.receiveShadow,!!m.geometry.attributes.color].join();if(!by.has(k))by.set(k,[]);by.get(k).push(m)}
  for(const list of by.values()){if(list.length<min)continue;const zones=new Map();
    for(const m of list){m.updateMatrix();const k=Math.floor(m.position.x/cell)+','+Math.floor(m.position.z/cell);if(!zones.has(k))zones.set(k,[]);zones.get(k).push(m)}
    for(const z of zones.values()){const P=[],N=[],U=[],C=[],I=[],uv=z.every(m=>m.geometry.attributes.uv),col=!!z[0].geometry.attributes.color;
      for(const m of z){const g=m.geometry,p=g.attributes.position,q=g.attributes.normal,b=P.length/3;n.getNormalMatrix(m.matrix);
        for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrix);P.push(v.x,v.y,v.z);v.fromBufferAttribute(q,i).applyMatrix3(n).normalize();N.push(v.x,v.y,v.z);if(uv)U.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i));if(col)C.push(g.attributes.color.getX(i),g.attributes.color.getY(i),g.attributes.color.getZ(i))}
        const flip=m.matrix.determinant()<0,x=g.index,c=x?x.count:p.count;for(let i=0;i<c;i+=3){const t=[0,1,2].map(j=>b+(x?x.getX(i+j):i+j));flip?I.push(t[0],t[2],t[1]):I.push(...t)}}
      const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));if(uv)G.setAttribute('uv',new T.Float32BufferAttribute(U,2));if(col)G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.setIndex(I);
      const M0=new T.Mesh(G,z[0].material);M0.castShadow=z[0].castShadow;M0.receiveShadow=z[0].receiveShadow;S.add(M0)}
    const gone=new Set(list);S.children=S.children.filter(m=>!gone.has(m)||(m.parent=null,false));list.forEach(m=>m.geometry.dispose())}
}
/* 建模用的頂點暫存陣列：BufferGeometry 已另存一份，建好就清空。不清的話會被各建物的函式一直留著，全頁約多佔 200 MB，iPhone 容易記憶體不足。
   建完還要再用同一組頂點時，請先複製 */
function freeArr(...L){for(const a of L)if(Array.isArray(a))a.length=0}
/* 數量多的樹、遠處房子（InstancedMesh）按位置切成小區，各有自己的外框：鏡頭背後和畫面外的整區不送去畫。目前隱藏的（路燈）之後會被單獨開關，不切 */
function zoneInstances(skip,min=600,cell=1500){
  const list=[],m=new T.Matrix4(),b=new T.Box3(),B=new T.Box3(),c=new T.Color();
  (function walk(o){for(const q of o.children){if(skip.includes(q))continue;if(q.isInstancedMesh&&q.visible&&q.count>=min&&!q.frustumCulled&&!q.children.length)list.push(q);walk(q)}})(S);
  for(const im of list){const g=im.geometry,zones=new Map();if(!g.boundingBox)g.computeBoundingBox();
    for(let i=0;i<im.count;i++){const e=im.instanceMatrix.array,k=Math.floor(e[i*16+12]/cell)+','+Math.floor(e[i*16+14]/cell);if(!zones.has(k))zones.set(k,[]);zones.get(k).push(i)}
    if(zones.size<2)continue;
    for(const ids of zones.values()){const G=new T.BufferGeometry();for(const k in g.attributes)G.setAttribute(k,g.attributes[k]);G.setIndex(g.index);G.type=g.type;B.makeEmpty();
      const M=new T.InstancedMesh(G,im.material,ids.length);ids.forEach((i,j)=>{im.getMatrixAt(i,m);M.setMatrixAt(j,m);B.union(b.copy(g.boundingBox).applyMatrix4(m));if(im.instanceColor){im.getColorAt(i,c);M.setColorAt(j,c)}});
      G.boundingBox=g.boundingBox;G.boundingSphere=B.getBoundingSphere(new T.Sphere());M.frustumCulled=true;M.castShadow=im.castShadow;M.receiveShadow=im.receiveShadow;M.visible=im.visible;M.renderOrder=im.renderOrder;M.layers.mask=im.layers.mask;M.position.copy(im.position);M.quaternion.copy(im.quaternion);M.scale.copy(im.scale);im.parent.add(M)}
    im.parent.remove(im)}
  boundInstances(skip);
}
/* 數量較少、沒被切區的樹和小物件：算出整批的外框，畫面外就不送去畫（原本不管在不在畫面裡都畫，例如艋舺公園 477 棵樹在雄鋒也照畫）。
   會移動的批次請設 userData.dyn=true。近處用的細緻樹冠（round／tall，560 面）離鏡頭約 900 m 以外換成 80 面的遠景樹冠 */
const TREELOD=[];
function boundInstances(skip){const m=new T.Matrix4(),b=new T.Box3(),far=crownGeo('far');
  (function walk(o){for(const q of o.children){if(skip.includes(q))continue;walk(q);
    if(!q.isInstancedMesh||q.frustumCulled||q.userData.dyn||q.material.isShaderMaterial)continue;
    const g0=q.geometry,e=q.instanceMatrix.array,B=new T.Box3();if(!g0.boundingBox)g0.computeBoundingBox();
    for(let i=0;i<e.length;i+=16){if(!e[i]&&!e[i+5]&&!e[i+10]||e[i+13]<=-800)continue;B.union(b.copy(g0.boundingBox).applyMatrix4(m.fromArray(e,i)))}
    if(B.isEmpty())continue;const sp=B.getBoundingSphere(new T.Sphere());
    const wrap=g=>{const G=new T.BufferGeometry();for(const k in g.attributes)G.setAttribute(k,g.attributes[k]);G.setIndex(g.index);G.type=g.type;G.userData=g.userData;G.boundingBox=g0.boundingBox;G.boundingSphere=sp;return G};
    const near=q.geometry=wrap(g0);q.frustumCulled=true;
    q.raycast=function(r,h){const g=this.geometry;this.geometry=g0;T.InstancedMesh.prototype.raycast.call(this,r,h);this.geometry=g};   /* 射線要用單棵的外框 */
    if(g0.userData.crown==='round'||g0.userData.crown==='tall')TREELOD.push({q,near,far:wrap(far),sp,c:new T.Vector3()})}})(S);
  if(TREELOD.length){treeLod();setInterval(treeLod,200)}
}
/* 依「看起來多大」決定，拉近鏡頭（變焦）等於靠近；來回留 10% 緩衝才不會一直切換 */
function treeLod(){const k=Math.tan(cam.fov*Math.PI/360)/Math.tan(Math.PI/8)/(cam.zoom||1);
  for(const t of TREELOD){const d=(t.c.copy(t.sp.center).applyMatrix4(t.q.matrixWorld).distanceTo(cam.position)-t.sp.radius)*k,f=t.q.geometry===t.far;if(f?d<810:d>900)t.q.geometry=f?t.near:t.far}}
