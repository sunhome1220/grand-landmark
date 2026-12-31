/* ---------- 煙火模擬：台北 101、大稻埕、淡江大橋（依實際位置與高度；地形與建物會遮擋） ---------- */
const FW={on:false,pool:[],shows:[],t101:0,yr:null};
/* 粒子在 GPU 上依時間計算位置（含拖尾、空氣阻力、重力、閃爍），CPU 每幀只更新幾個 uniform；粒子數依裝置分級 */
{const N=LITE?70:IOS?120:190,K=LITE?3:IOS?5:7,NV=N*K,aD=new Float32Array(NV*3),aQ=new Float32Array(NV*3);
 for(let i=0;i<N;i++){const z=Math.random()*2-1,a=Math.random()*Math.PI*2,r=Math.sqrt(1-z*z),s=.78+Math.random()*.22,q0=Math.random(),q1=Math.random();
  for(let k=0;k<K;k++){const v=i*K+k;aD.set([r*Math.cos(a)*s,z*s,r*Math.sin(a)*s],v*3);aQ.set([q0,q1,k/K],v*3)}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(new Float32Array(NV*3),3));G.setAttribute('aD',new T.BufferAttribute(aD,3));G.setAttribute('aQ',new T.BufferAttribute(aQ,3));
 const VS=`#include <common>
#define KK ${K}.
#include <logdepthbuf_pars_vertex>
attribute vec3 aD;attribute vec3 aQ;uniform vec3 uC,uAx,uCol,uCol2;uniform float uT,uR,uLife,uMode,uSz,uScale,uMin;varying vec3 vC;varying float vA;
float hs(float a,float b){return fract(sin(dot(vec2(a,b),vec2(12.99,78.23)))*43758.5);}
/* 扇形光軌的一條：往外上方射出、受空氣阻力減速，再彎下來（照 2023 年跨年實景照） */
vec3 arc(float st,float n,float t){float sp=mix(-1.,1.,(st+.5)/n),e=mix(.38,1.3,fract(st*.618+.13));vec3 o=normalize(vec3(uAx.x,0.,uAx.z)),q=vec3(-o.z,0.,o.x),d=normalize(o*cos(e)*(.6+.4*cos(sp))+q*sin(sp)*.42+vec3(0.,sin(e),0.));
 return uC+q*sp*uAx.y+d*uR*(.85+.3*fract(st*.37))*1.05*(1.-exp(-1.5*t))-vec3(0.,uR*.15*t*t,0.);}
vec3 sh(vec3 d,float t,float k,float vt,float tau){return uC+d*uR*(1.-exp(-k*t))-vec3(0.,vt*(t-tau*(1.-exp(-t/tau))),0.);}
void main(){float m=uMode,q0=aQ.x,q1=aQ.y,kk=m>8.5?0.:m>7.5?fract(aQ.x*7.3+aQ.z):m>6.5?aQ.z+fract(q1*7.)/KK:aQ.z,lag=m<.5?.11:m<1.5?.32:m<2.5?.9:m<3.5?.13:m<4.5?.22:m<5.5?.5:m<6.5?.0:m<7.5?1.7:.85,t=uT-kk*lag,li=uLife*(.72+.32*q0);
 vec3 p;float a=1.;vec3 col=mix(uCol,uCol2,step(.5,q1));
 if(m<1.5){p=sh(aD,t,2.7,9.,1.1);}                                   /* 0 牡丹 1 菊花（長拖尾） */
 else if(m<2.5){p=sh(aD*vec3(1.,.75,1.),t,3.4,7.,.75);a=.75;}         /* 2 柳樹（金色下垂） */
 else if(m<3.5){float an=atan(aD.z,aD.x);vec3 d=vec3(cos(an),sin(an)*cos(uAx.x),sin(an)*sin(uAx.x))*(.92+.08*q0);p=sh(d,t,2.9,8.,1.1);}  /* 3 環 */
 else if(m<4.5){float s=clamp(t*1.3-q0*.9,0.,1.2);p=uC+(uAx+aD*.12)*uR*s-vec3(0.,6.*s*s,0.);a=.85;}  /* 4 外牆噴射彗星 */
 else if(m<5.5){float tt=max(0.,t-q1*1.2);p=uC+vec3(uAx.x,0.,uAx.z)*(q0-.5)*uR+aD*1.5-vec3(0.,4.5*tt*tt+uAx.y*fract(q1*7.3+aD.x*5.1),0.);a=.8*(.7+.3*sin(t*40.+q0*30.));} /* 5 瀑布（uAx.y＝整片布幕的高度，0 是一條線往下掉） */
 else if(m>7.5&&m<8.5){   /* 8 彗星：一道亮線斜射，後面拖火花（照 2013 年大稻埕實景照） */
  float s=max(0.,t),g=1.-exp(-1.5*s),v=q0*q0;vec3 h=uC+uAx*uR*1.25*g-vec3(0.,5.*s*s,0.);p=h+aD*(.8+v*5.)*min(1.,s)-vec3(0.,v*3.*s,0.);a=.55*exp(-v*1.2)*(1.-kk*.3);}
 else if(m>8.5){   /* 9 閃光雨：一大片小白光一閃一閃往下掉（照 2023 年實景照） */
  vec3 o=normalize(vec3(uAx.x,0.,uAx.z)),q=vec3(-o.z,0.,o.x);t=uT-q1*.9-aQ.z*.7;float s=max(0.,t);p=uC+o*uR*(.12+.88*q0)*(1.-exp(-2.2*s))+q*aD.x*uAx.y*1.35+vec3(0.,aD.y*9.+8.*sin(q0*3.)-6.*s-2.2*s*s,0.);a=2.2*step(.68,hs(q0+aQ.z,floor(uT*13.+q1*9.)));col=mix(uCol2,uCol,step(.4,q1));}
 else if(m>6.5){   /* 7 扇形：一條條細長的拱形光軌，尾端灑下火花 */
  float n=uAx.y>0.?13.:11.,st=floor(q0*n),g=fract(q0*n);vec3 c0=mix(uCol,uCol2,step(.5,fract(st*.5)));li=uLife*.96;
  if(g>.78){float t0=.45+q1*1.35+aQ.z*.3;t=uT-t0;float s=max(0.,t);p=arc(st,n,t0)+aD*1.8*s-vec3(0.,3.*s+2.4*s*s,0.);li=1.5;kk=0.;a=.75*step(.5,hs(q0+aQ.z,floor(uT*14.)));col=mix(c0,vec3(1.,.93,.8),.45);}
  else{float s=max(0.,t);p=arc(st,n,s)+aD*(.1+.35*kk);col=mix(vec3(1.,.72,.42),c0,smoothstep(.0,.3,s));a=1.;}}
 else{float te=max(0.,uT-q1*.75),u=clamp(te/uLife,0.,1.);vec3 h=vec3(uC.x,uAx.y+(uC.y-uAx.y)*(1.-(1.-u)*(1.-u)),uC.z);float dt=uT-te;p=h+aD*2.*dt-vec3(0.,3.*dt*dt,0.);a=exp(-dt*4.)*(q1<.03?3.:1.);col=vec3(1.,.72,.38);li=uLife+.4;} /* 6 升空 */
 if(t<0.||t>li){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;vA=0.;return;}
 float f=1.-smoothstep(.55*li,li,t);a*=f*min(1.,t/.04+.2);
 if(m>.5&&m<2.5&&t>.6*li)a*=step(.45,fract(sin(dot(vec2(q0,floor(t*14.)),vec2(12.99,78.23)))*43758.5))*1.6;  /* 末段閃爍 */
 col=mix(vec3(1.,.97,.9),col,smoothstep(.0,.35,t));col=mix(col,vec3(1.,.42,.12)*.9,kk*(m>6.5&&m<7.5?.12:.55));a*=pow(1.-kk,m>6.5&&m<7.5?.8:1.4);
 vC=col;vA=a;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 float px=uSz*(1.-.5*kk)*(t<.12&&kk<.01?1.8:1.)*uScale/-mv.z;gl_PointSize=max(uMin,px);vA*=clamp(px/uMin,.3,1.)*(m>6.5&&m<7.5||m>8.5?clamp(pow(1300./-mv.z,1.4),.03,1.):m>6.5?clamp(1500./-mv.z,.22,1.):clamp(1500./-mv.z,.1,1.));   /* 遠看時點被放大到最小尺寸，亮度要跟著降，不然整片過曝 */
 #include <logdepthbuf_vertex>
}`;
 const FS=`#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 vC;varying float vA;void main(){
 #include <logdepthbuf_fragment>
 float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float g=exp(-d*d*4.5)*.55+smoothstep(.45,0.,d);gl_FragColor=vec4(vC*vA*g,1.);}`;
 const base=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,
  uniforms:{uC:{value:new T.Vector3()},uAx:{value:new T.Vector3()},uCol:{value:new T.Color()},uCol2:{value:new T.Color()},uT:{value:0},uR:{value:1},uLife:{value:1},uMode:{value:0},uSz:{value:1},uScale:{value:400},uMin:{value:1.5}}});
 for(let i=0;i<(IOS||LITE?170:210);i++){const m=base.clone(),p=new T.Points(G,m);p.visible=false;p.frustumCulled=false;p.renderOrder=3;S.add(p);FW.pool.push({p,u:m.uniforms,t:9,life:2.6})}
 /* 爆開瞬間的閃光與殘留煙霧（只在 101） */
 const rad=(a,b)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)};
 const fT=rad('rgba(255,250,235,1)','rgba(255,220,160,0)'),sT=rad('rgba(255,255,255,.55)','rgba(255,255,255,0)');
 FW.fx=[];for(let i=0;i<(IOS||LITE?24:44);i++){const smoke=i%2===1,m=new T.SpriteMaterial({map:smoke?sT:fT,transparent:true,depthWrite:false,fog:false,blending:smoke?T.NormalBlending:T.AdditiveBlending,color:smoke?0x3a3f4a:0xffffff}),s=new T.Sprite(m);s.visible=false;s.renderOrder=smoke?2:4;S.add(s);FW.fx.push({s,smoke,t:9,life:1})}
 FW.puff=(x,y,z,R,col,tint,dark)=>{for(const smoke of dark?[true]:[false,true]){const f=FW.fx.find(f=>f.smoke===smoke&&f.t>=f.life);if(!f)continue;f.t=0;f.life=smoke?9:.22;f.R=R;f.s.position.set(x,y,z);f.s.visible=true;if(!smoke)f.s.material.color.copy(col).lerp(new T.Color(1,1,1),.6);else{f.c0=(f.c0||new T.Color()).copy(col).multiplyScalar(tint||.12).lerp(new T.Color(0x3a3f4a),.35)}}};
}
/* 煙霧被煙火照亮：塔後面三團雲霧，顏色跟著剛放的那一波，慢慢暗掉。塔身擋在前面，所以會看到暗的輪廓（照 2023 年實景照） */
{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');let sd=5;const rn=()=>(sd=sd*16807%2147483647)/2147483647;x.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const a=rn()*6.283,r=Math.pow(rn(),.8)*36,R=10+rn()*16,X=64+Math.cos(a)*r,Y=64+Math.sin(a)*r,g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
 const tx=new T.CanvasTexture(c);FW.halo=[175,275,375].map((y,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,rotation:i*2.1,color:0}));s.position.set(T101[0],y,T101[1]);s.scale.set(290,250,1);s.visible=false;s.renderOrder=1;S.add(s);return s});
 FW.lit=(i,col,k)=>{for(let n=0;n<3;n++){const w=k*Math.max(0,1-Math.abs(i/3.5-n)*.7);FW.halo[n].material.color.r+=col.r*w;FW.halo[n].material.color.g+=col.g*w;FW.halo[n].material.color.b+=col.b*w}};
 FW.dimHalo=dt=>{const k=Math.exp(-dt*.95);for(const s of FW.halo){const q=s.material.color;q.multiplyScalar(k);const m=Math.max(q.r,q.g,q.b);if(m>.5)q.multiplyScalar(1-(1-.5/m)*Math.min(1,dt*6));s.visible=m>.004}}}
const FWPAL=[0xff3b2f,0x2fff6a,0x4f7dff,0xffc65a,0xf4f6ff,0xc46bff,0xff8a2a,0x29e6ff,0xff5fb0].map(c=>new T.Color(c).convertSRGBToLinear());
const FWMODES={burst:0,chrys:1,willow:2,ring:3,jet:4,fall:5,rise:6,fan:7,comet:8,strobe:9};
// mode: burst 牡丹／chrys 菊花／willow 柳／ring 環／jet 外牆噴射／fall 金色瀑布／rise 升空軌跡（結束時接 o.then）
FW.spawn=(x,y,z,R,o={})=>{const b=FW.pool.find(b=>b.t>=b.life+1);if(!b)return;const u=b.u;b.R=R;b.t=0;b.p.visible=true;b.mode=o.mode||'burst';b.then=o.then;
  b.life=o.life||({chrys:3.2,willow:4.6,ring:2.8,rise:1.6}[b.mode]||2.6);u.uLife.value=b.life;u.uMode.value=FWMODES[b.mode];u.uC.value.set(x,y,z);u.uR.value=R;
  const ax=o.ax||[b.mode==='ring'?Math.random()*1.2+.2:1,o.y0||0,0];u.uAx.value.set(...ax);
  const pick=()=>FWPAL[Math.floor(Math.random()*FWPAL.length)];
  if(o.col!=null)u.uCol.value.set(o.col).convertSRGBToLinear();else u.uCol.value.copy(pick());
  if(o.col2!=null)u.uCol2.value.set(o.col2).convertSRGBToLinear();else if(o.col==null&&Math.random()<.35)u.uCol2.value.copy(pick());else u.uCol2.value.copy(u.uCol.value);
  if(b.mode==='willow')u.uCol.value.set(0xffb347).convertSRGBToLinear(),u.uCol2.value.copy(u.uCol.value);
  {const d=Math.hypot(x-cam.position.x,z-cam.position.z);u.uSz.value=(b.mode==='fan'||b.mode==='strobe'?Math.max(1.5,d*.0016):Math.max(5,d*.0018))*(o.sz||R/60)}
  if(o.flash!==false&&b.mode<'s'&&b.mode!=='jet'&&b.mode!=='fall'&&b.mode!=='fan'&&b.mode!=='comet'&&b.mode!=='strobe'&&FW.puff)FW.puff(x,y,z,R,u.uCol.value)};
/* 河面施放：先升空再爆開 */
FW.shell=(x,y,z,R,o={})=>FW.spawn(x,y,z,R,{mode:'rise',y0:o.y0||0,sz:.6,then:()=>FW.spawn(x,y,z,R,o)});
/* 大稻埕（Sean 2026/12/24：「查一下大稻埕煙火的影片或照片，模擬時可以參考」）：施放在 3 號到 5 號水門（大稻埕碼頭）間的河面，2025 年是三座砲台、寬約 600–800 m。
   花型照實景照：低空扇形、紅綠彗星交叉、六到八吋高空花，最後整排金柳配水面噴泉。船的確切位置、爆開高度（六吋約 180 m、八吋約 240 m）是推估 */
FW.DD=[[25.0512,121.5014],[25.0538,121.5028],[25.0564,121.5041]].map(p=>GEO(...p));FW.tD=0;FW.LEND=48;FW.EVD=[];
{const D=FW.DD,E=FW.EVD,GO=0xffc05a,WH=0xf6f4ea,RE=0xff3a2a,GR=0x3dff72,BL=0x4a6cff,PK=0xff5fb0,rd=q=>(Math.random()-.5)*q,at=f=>{const i=f<1?0:1,k=f-i;return[D[i][0]+(D[i+1][0]-D[i][0])*k,D[i][1]+(D[i+1][1]-D[i][1])*k]};
 const fan=(f,R,col,col2)=>{const[x,z]=at(f),a=cam.position.x-x,b=cam.position.z-z,l=Math.hypot(a,b)||1;FW.spawn(x,4,z,R,{mode:'fan',ax:[a/l,0,b/l],col,col2,life:2.4,sz:1.1})};
 const up=(f,y,R,o)=>{const[x,z]=at(f);FW.shell(x+rd(50),y+rd(24),z+rd(50),R,o)},L=Math.hypot(D[2][0]-D[0][0],D[2][1]-D[0][1]),ux=(D[2][0]-D[0][0])/L,uz=(D[2][1]-D[0][1])/L;
 for(let k=0;k<6;k++)E.push([k*1.7,()=>{const c=[[GR,WH],[RE,GO],[PK,WH]][k%3];for(let i=0;i<3;i++)fan(i,78,...c);up(k%3,125,34,{mode:'burst',col:WH})}]);
 for(let k=0;k<8;k++)E.push([10.5+k*1.3,()=>{for(let i=0;i<7;i++){const[x,z]=at(i/3),s=(i+k)%2?1:-1;for(const e of[s,-s])FW.spawn(x,4,z,135,{mode:'comet',ax:[ux*e*.45,1,uz*e*.45],col:e>0?RE:GR,life:2.6,sz:1})}if(k%2)up([0,2,1][k>>1&1],180,62,{mode:'chrys',col:WH,col2:GO})}]);
 for(let k=0;k<9;k++)E.push([21+k*1.25,()=>{const f=[1,0,2][k%3];up(f,238,88,{mode:k%3===2?'ring':'chrys',col:[RE,BL,PK][k%3],col2:[GO,WH,GR][k%3]});up((f+1)%3,178,58,{mode:'burst',col:[WH,GO,BL][k%3]})}]);
 for(let k=0;k<11;k++)E.push([33+k*.85,()=>{for(let i=0;i<3;i++){if(k%2===0)up(i+(i<2?.25:-.2)*(k%4?1:0),225,112,{mode:'willow'});fan(i,52,GO,WH)}if(k%3===0)up(1,245,70,{mode:'chrys',col:WH,col2:GO})}]);
 E.sort((a,b)=>a[0]-b[0])}
{
 FW.shows=[
  {rate:3,pick:()=>{const s=(Math.random()-.5)*1100;const c=TK.c.clone().addScaledVector(TK.u,s);return[c.x+(Math.random()-.5)*150,150+Math.random()*200,c.z+(Math.random()-.5)*150,70+Math.random()*60]}}];
 const RIVER=['burst','burst','chrys','chrys','willow','ring'];
 const GOLD=0xffc65a,SILV=0xf4f6ff,X=()=>T101[0],Z=()=>T101[1];
 const corners=[[1,1],[1,-1],[-1,-1],[-1,1]];
 const secY=i=>118+i*33.6+33;   // 每節上緣（斗口最寬處）
 const jetSec=(i,col)=>{for(const[sx,sz]of corners)for(const[ax,az]of[[sx,0],[0,sz]])FW.spawn(X()+sx*27,secY(i),Z()+sz*27,90,{mode:'jet',ax:[ax,.12,az],col,life:2.2,sz:.9})};
 /* 扇形噴射：四面各一束，角落再各一束；煙被火光照亮 */
 const FACES=[[1,0],[-1,0],[0,1],[0,-1]];
 const lin=c=>new T.Color(c).convertSRGBToLinear();
 const fanSec=(i,col,col2,R=62,cor=true)=>{for(const[a,b]of FACES)FW.spawn(X()+a*28,secY(i),Z()+b*28,R,{mode:'fan',ax:[a,21,b],col,col2,life:2.9,sz:.8});if(cor)for(const[a,b]of corners)FW.spawn(X()+a*26,secY(i),Z()+b*26,R*1.1,{mode:'fan',ax:[a*.7,0,b*.7],col,col2,life:2.9,sz:.8});const f=FACES[i%4],c=lin(col);FW.lit(i,c.lerp(lin(col2),.4),cor?.4:.28);FW.puff(X()+f[0]*34,secY(i)+12,Z()+f[1]*34,46,c,.4,true)};
 const strobe=(i,col=0xf4fbff,col2=0xbfeee0)=>{for(const[a,b]of FACES)FW.spawn(X()+a*28,secY(i)+8,Z()+b*28,40,{mode:'strobe',ax:[a,24,b],col,col2,life:3.2,sz:.75});FW.lit(i,lin(col2),.12)};
 const fallSec=(i,col)=>{FW.lit(i,lin(col),.1);for(const[sx,sz]of corners)FW.spawn(X()+sx*27,secY(i),Z()+sz*27,58,{mode:'fall',ax:sx*sz>0?[0,24,-sz]:[-sx,24,0],col,life:3.4,sz:.3})};
 const burstSec=(i,col,R,mode)=>{for(const[sx,sz]of corners)FW.spawn(X()+sx*(36+Math.random()*10),secY(i)+Math.random()*10,Z()+sz*(36+Math.random()*10),R||28,{col,sz:.38,mode:mode||(Math.random()<.7?'chrys':'burst')})};
 /* 倒數與年份：固定在 101 塔身北面（市政府側）的燈網 T-Pad，視角怎麼轉都不動（Sean 2026/12/31：「101上面的202X燈號應該是固定住」）。
    燈網在 35–90 樓、橫跨 7 節（中央社 2018/1/1、癮科技）；字由上往下、大約一節一個字、藍白色燈條、被窗框和樓板切開，照中時 2022 年跨年實景照（新年快樂那張）。
    從西邊看過去北面很斜，就會看不清楚，和現場一樣。推估：年份排在哪四節、數字的筆畫 */
 const GL={0:'.###.|#...#|#...#|#...#|#...#|#...#|#...#|.###.',1:'..#..|.##..|..#..|..#..|..#..|..#..|..#..|.###.',2:'.###.|#...#|....#|....#|..##.|.#...|#....|#####',3:'.###.|#...#|....#|..##.|....#|....#|#...#|.###.',4:'...#.|..##.|.#.#.|#..#.|#..#.|#####|...#.|...#.',5:'#####|#....|#....|####.|....#|....#|#...#|.###.',6:'.###.|#...#|#....|####.|#...#|#...#|#...#|.###.',7:'#####|....#|....#|...#.|...#.|..#..|..#..|..#..',8:'.###.|#...#|#...#|.###.|#...#|#...#|#...#|.###.',9:'.###.|#...#|#...#|#...#|.####|....#|#...#|.###.'};
 const SW=400,SH=256,sgCv=document.createElement('canvas');sgCv.width=SW;sgCv.height=SH*4;const sgTx=new T.CanvasTexture(sgCv);sgTx.encoding=T.sRGBEncoding;sgTx.anisotropy=8;
 const drawSign=s=>{const x=sgCv.getContext('2d'),C=[...s],w=SW/25,h=SH/8;x.shadowBlur=0;x.fillStyle='#04060c';x.fillRect(0,0,SW,SH*4);
  /* 一個字佔一節（8 層），5 格寬、每格 3 扇窗；倒數一個數字時放大成兩節 */
  const k=C.length===1?2:1,top=C.length===4?0:SH;x.shadowColor='#5a6cff';x.fillStyle='#e6ebff';
  C.forEach((c,n)=>(GL[c]||'').split('|').forEach((r,j)=>[...r].forEach((q,i)=>{if(q!=='#')return;const cw=k===2?4:3,x0=(25-cw*5)/2+i*cw;for(let e=0;e<cw;e++)for(let f=0;f<k;f++){x.shadowBlur=9;x.fillRect((x0+e)*w+1.5,top+n*SH+(j*k+f)*h+3,w-3,h-6)}})));sgTx.needsUpdate=true};
 {const K=TPELM.kit(25.03367,121.56481,1.2),m=new T.MeshBasicMaterial({map:sgTx,toneMapped:false});m.color.setScalar(1.5);m.__lin=1;FW.sign=new T.Group();
  const P=[],U=[],I=[];for(let n=0;n<4;n++){const y0=118+(5-n)*33.6,a=y0+.4,b=y0+30.8,u=y=>23.2+3.7*(y-y0)/32.6+.6,v=18.5,o=n*4;P.push(...K.W(u(a),a,v),...K.W(u(a),a,-v),...K.W(u(b),b,-v),...K.W(u(b),b,v));U.push(0,.75-n*.25,1,.75-n*.25,1,1-n*.25,0,1-n*.25);I.push(o,o+1,o+2,o,o+2,o+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();FW.sign.add(new T.Mesh(g,m));FW.sign.visible=false;S.add(FW.sign)}
 const setSign=s=>{if(s)drawSign(s);FW.sign.visible=!!s};
 const yr=String(new Date(Date.now()+8*3600e3).getUTCFullYear()+1);
 // 101 跨年煙火節目（循環 52 秒）：倒數 10→1 → 由下而上逐節張開扇形 → 單雙節輪流 → 金色瀑布＋年份 → 花彈 → 全塔齊放與尖塔壓軸
 const EV=[];
 for(let k=0;k<10;k++)EV.push([k,()=>setSign(String(10-k))]);
 EV.push([10,()=>setSign('')]);
 /* 第一段：由下往上，一節一節張開（白金） */
 for(let i=0;i<8;i++)EV.push([10+i*.55,()=>fanSec(i,i%2?SILV:0xffe0b8,GOLD)]);
 /* 第二段：單數節、雙數節輪流，配色照 2023 年實景照：黃綠配淡紫白、黃配橘、紅配米白 */
 [[0x9dff4a,0xe4dcff],[0xe4dcff,0x8f8cff],[0xe9ff5a,0xff9548],[0xff4a5a,0xfff0dc]].forEach(([a,b],k)=>{EV.push([16+k*1.7,()=>{for(let i=0;i<8;i++)fanSec(i,(i+k)%2?a:b,(i+k)%2?b:a,80,false)}])});
 /* 第三段：由上往下收，再全塔金色瀑布 */
 for(let i=7;i>=0;i--)EV.push([23+(7-i)*.32,()=>fanSec(i,GOLD,0xfff1d0,58,i%2===0)]);
 for(let k=0;k<4;k++)EV.push([27+k*1.2,()=>{for(let i=0;i<8;i++)fallSec(i,GOLD)}]);
 EV.push([28,()=>setSign(FW.yr||yr)]);
 /* 第四段：扇形配花彈 */
 for(let k=0;k<9;k++)EV.push([32+k*.72,()=>{const i=k*3%8;fanSec(i,k%2?0xff5a6e:SILV,k%2?0xffd0b0:0xbfd4ff,70,false);burstSec((i+4)%8,null,30)}]);
 for(let k=0;k<3;k++)EV.push([35.2+k*1.1,()=>{for(let i=k%2;i<8;i+=2)strobe(i)}]);
 for(let k=0;k<6;k++)EV.push([38.5+k*.35,()=>{for(let j=0;j<3;j++)FW.spawn(X()+(Math.random()-.5)*40,470+Math.random()*80,Z()+(Math.random()-.5)*40,70+Math.random()*30,{col:[GOLD,SILV,null][j],sz:.75,mode:['willow','chrys','ring'][j]})}]);
 /* 壓軸：全塔同時張開＋塔頂金柳 */
 EV.push([40.8,()=>{for(let i=0;i<8;i++)fanSec(i,0xfff4e6,0xffc0d0,72,false)}]);
 EV.push([41.2,()=>{for(let j=0;j<4;j++)FW.spawn(X()+(Math.random()-.5)*60,500+Math.random()*60,Z()+(Math.random()-.5)*60,95,{mode:'willow',sz:.75})}]);
 EV.push([42.6,()=>{for(let i=0;i<8;i++)fanSec(i,SILV,GOLD,76,false)}]);
 EV.push([45,()=>setSign('')]);
 EV.sort((a,b)=>a[0]-b[0]);FW.LEN=52;FW.EV=EV;
 FW.tick=dt=>{FW.dimHalo(dt);const tk=FW.on&&FW.tk&&FW.tk.near()&&!(typeof TL!=='undefined'&&TL.on);if(tk){FW.tk.tick(dt);FW.sign.visible=false}else if(FW.on){for(const s of FW.shows){s.acc=(s.acc||0)+dt*s.rate;while(s.acc>1){s.acc-=1;const q=s.pick();FW.shell(...q,{mode:RIVER[Math.floor(Math.random()*RIVER.length)]})}}
     {const a0=FW.tD;FW.tD=(FW.tD+dt)%FW.LEND;const a1=FW.tD;for(const[a,f]of FW.EVD)if(a1>=a0?(a>a0&&a<=a1):(a>a0||a<=a1))f()}
     const t0=FW.t101;FW.t101=(FW.t101+dt)%FW.LEN;const t1=FW.t101;for(const[a,f]of FW.EV)if(t1>=t0?(a>t0&&a<=t1):(a>t0||a<=t1))f();}
   else if(FW.sign.visible)FW.sign.visible=false;
   const sc=R.getPixelRatio()*R.domElement.clientHeight/2/Math.tan(cam.fov*Math.PI/360)*(cam.zoom||1),mn=1.3*R.getPixelRatio();
   for(const b of FW.pool){if(b.t>=b.life+1){b.p.visible=false;continue}b.t+=dt;if(b.then&&b.t>=b.life){const f=b.then;b.then=null;f()}b.u.uT.value=b.t;b.u.uScale.value=sc;b.u.uMin.value=mn}
   if(FW.fx)for(const f of FW.fx){if(f.t>=f.life){f.s.visible=false;continue}f.t+=dt;const k=f.t/f.life,d=Math.hypot(f.s.position.x-cam.position.x,f.s.position.z-cam.position.z);
     if(f.smoke){f.s.scale.setScalar(f.R*(1.1+1.4*k));f.s.position.y+=dt*1.5;f.s.position.x+=dt*5;f.s.material.color.setRGB(.045,.05,.065);if(f.c0){const w=Math.exp(-f.t*.9);f.s.material.color.lerp(f.c0,w)}f.s.material.opacity=.32*Math.sin(Math.PI*Math.min(1,k*1.15))}
     else{f.s.scale.setScalar(Math.max(f.R*1.6,d*.03));f.s.material.opacity=(1-k)*(1-k)*.85}}}}
