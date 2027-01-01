// 周邊建物、雙北地標、學校捷運、行道樹、新北大橋、地形網格、淡江大橋、遠景夜景、煙火、車流與 YouBike 站體
/* ---------- 周邊建物 ---------- */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function segDist(x,z,a,b){const dx=b[0]-a[0],dz=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t)}
const nearRoad=(x,z,r)=>ROADS.some(R=>{for(let i=0;i<R.p.length-1;i++)if(segDist(x,z,R.p[i],R.p[i+1])<R.w/2+r)return true;return false});
const SCHOOLS=CITYFAR.C;   /* 校園在 js/campus.js */
const blocked=(x,z,r)=>{
  if(Math.hypot(x-SITE.x,z-SITE.z)<60+r)return true;
  if(SCHOOLS.some(s=>Math.hypot(x-s.c[0],z-s.c[1])<85+r))return true;
  for(const[dx,dz]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]]){if(inWater(x+dx,z+dz)||GREENS.some(g=>inPoly(x+dx,z+dz,g)))return true}
  return nearRoad(x,z,r*.8);
};
/* ---------- 江翠北側重劃區建案（data/jiangcui.js）：分兩級
   ① 有外觀圖的（js/facades.js）：照真實顏色、直柱、陽台、頂部造型；② data/facades-nb.js 逐案目測的（js/facades-nb.js）。
   未完工的可在工具選單關掉；沒有外觀圖的未完工案維持半透明淺藍 ---------- */
const JN=(()=>{const D=typeof JNDATA!=='undefined'?JNDATA:{P:[],B:[]},out={labels:[],done:new T.Group(),todo:new T.Group()};S.add(out.done,out.todo);
 const D8=D.P.findIndex(p=>p[0]==='帝景8號都更案');out.d8={solid:new T.Group(),dash:new T.Group(),old:new T.Group()};out.d8.dash.visible=false;S.add(out.d8.solid,out.d8.dash);out.plan=out.d8.solid;   /* 規劃中的案（含帝景 8）自成一組，開關和「興建中・預售」分開（Sean 2026/12/23） */
 const isPlan=st=>st==='規劃中';
 const isTodo=st=>st!=='已完工';let js=11;const jr=()=>(js=(js*16807)%2147483647)/2147483647;   /* 自己的亂數，不影響周邊建物的排列 */
 const bays=4,BW=3.6,tex={};
 const facTex=(c0,c1,gl)=>{const k=c0+'|'+c1+'|'+gl;if(tex[k])return tex[k];const N=64*bays,cv=document.createElement('canvas'),ce=document.createElement('canvas');cv.width=cv.height=ce.width=ce.height=N;const g=cv.getContext('2d'),e=ce.getContext('2d');
   g.fillStyle=c0;g.fillRect(0,0,N,N);e.fillStyle='#000';e.fillRect(0,0,N,N);
   for(let i=0;i<bays;i++)for(let j=0;j<bays;j++){const x=i*64,y=j*64;g.fillStyle=c1;g.fillRect(x+6,y+46,52,14);g.fillStyle=gl||'#2e3a45';g.fillRect(x+8,y+8,48,36);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+8,y+8,48,5);
    if(jr()<.45){e.fillStyle=jr()<.7?'#ffd9a0':'#fff2d8';e.fillRect(x+8,y+8,48,36)}}
   const t=new T.CanvasTexture(cv),te=new T.CanvasTexture(ce);for(const x of[t,te]){x.wrapS=x.wrapT=T.RepeatWrapping;x.encoding=T.sRGBEncoding}t.anisotropy=4;return tex[k]=[t,te]};
 /* 輪廓擠出：側牆（UV 依周長與樓高，貼圖一格＝4 開間×4 層）＋屋頂 */
 const prism=(f,h,fh,pos,nor,uv,col,c,rc)=>{const n=f.length/2,w=JNF.wind(f);let per=0;
   const tri=(a,b,cc,N,ua,ub,uc)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=cc[0]-a[0],vy=cc[1]-a[1],vz=cc[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
     const ok=nx*N[0]+ny*N[1]+nz*N[2]>=0,P3=ok?[a,b,cc]:[a,cc,b],U=ok?[ua,ub,uc]:[ua,uc,ub];for(let k=0;k<3;k++){pos.push(...P3[k]);nor.push(...N);if(uv)uv.push(...U[k]);if(col)col.push(c.r,c.g,c.b)}};
   for(let i=0;i<n;i++){const x0=f[2*i],z0=f[2*i+1],x1=f[(2*i+2)%(2*n)],z1=f[(2*i+3)%(2*n)],L=Math.hypot(x1-x0,z1-z0);if(L<.01)continue;const nx=(z1-z0)/L*w,nz=-(x1-x0)/L*w;
    const u0=per/(BW*bays),u1=(per+L)/(BW*bays),v1=h/(fh*bays),N=[nx,0,nz];per+=L;
    tri([x0,0,z0],[x1,0,z1],[x1,h,z1],N,[u0,0],[u1,0],[u1,v1]);tri([x0,0,z0],[x1,h,z1],[x0,h,z0],N,[u0,0],[u1,v1],[u0,v1])}
   if(rc)c=rc;
   const ctr=[];for(let i=0;i<n;i++)ctr.push(new T.Vector2(f[2*i],f[2*i+1]));for(const t of T.ShapeUtils.triangulateShape(ctr,[]))tri([ctr[t[0]].x,h,ctr[t[0]].y],[ctr[t[1]].x,h,ctr[t[1]].y],[ctr[t[2]].x,h,ctr[t[2]].y],[0,1,0],[0,0],[0,0],[0,0])};
 const mk=(pos,nor,uv,col)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));freeArr(pos,nor,uv,col);return g};
 const todoMat=fresnelGlass(new T.MeshStandardMaterial({color:0xcfe0ee,transparent:true,opacity:.55,roughness:.2,metalness:.1,depthWrite:false}),{refl:.5,edge:.4});
 const plain=()=>[[],[],[]],simple={done:plain(),todo:plain(),plan:plain()},glassy={todo:plain(),plan:plain()},det={done:{pos:[],nor:[],col:[]},todo:{pos:[],nor:[],col:[]},plan:{pos:[],nor:[],col:[]}},tall={},mats={},kth={};out.seen=[];out.npt=[];out.sm=[];   /* npt：素面量體的夜間燈點 */
 const winMat=(c0,c1,gl)=>{const k=c0+c1+gl;if(mats[k])return mats[k];const[t,te]=facTex(c0,c1,gl),m=new T.MeshStandardMaterial({map:t,emissiveMap:te,emissive:0xffffff,emissiveIntensity:0,roughness:.7});nightMats.push(m);return mats[k]=NP.win(m,4,4)};
 /* 規劃中建案（帝景 8 號等）的虛線模式（Sean 2026/12/23）：輪廓、每 5 層一圈、屋突，都畫成虛線，不擋視線 */
 const d8dash=(f,h)=>{const n=f.length/2,v=[],seg=(a,b)=>v.push(...a,...b),ring=(q,y)=>{for(let i=0;i<n;i++){const j=(i+1)%n;seg([q[2*i],y,q[2*i+1]],[q[2*j],y,q[2*j+1]])}},post=(q,a,b)=>{for(let i=0;i<n;i++)seg([q[2*i],a,q[2*i+1]],[q[2*i],b,q[2*i+1]])},g=JNF.scale(f,.45);
   post(f,.2,h);ring(f,.2);for(let k=1;k<5;k++)ring(f,h*k/5);ring(f,h);post(g,h,h+9);ring(g,h+9);
   const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(v,3));const l=new T.LineSegments(G,new T.LineDashedMaterial({color:0xc8452e,dashSize:1.6,gapSize:1.2}));l.computeLineDistances();out.d8.dash.add(l)};
 D.B.forEach(([pi,h,fh,f])=>{const p=D.P[pi],[name,st,yr,lod,cols]=p,td=isTodo(st),g=isPlan(st)?'plan':td?'todo':'done',[cx,cz]=JNF.cent(f),d=Math.hypot(cx-SITE.x,cz-SITE.z),k=kth[pi]=(kth[pi]===undefined?0:kth[pi]+1),sty=d<760?JNF.get(name,k):null,nb=FACN.get(name);
   if(!tall[pi]||tall[pi][1]<h)tall[pi]=[cx,h,cz];
   if(isPlan(st))d8dash(f,h);if(pi===D8){out.seen[pi]=1;return}   /* 實體模型在 js/dijing8.js */
   if(nb){FACN.add(g,f,h,fh,nb,d<FACN.NEAR);out.seen[pi]=1}
   else if(sty){const pos=[],nor=[],uv=[],hb=h-(sty.cut||0);prism(f,hb,fh,pos,nor,uv);JNF.build(det[g],f,hb,fh,sty);   /* cut：官方樓高已含的屋頂造型高度 */
    
     const o=new T.Mesh(mk(pos,nor,uv),winMat(sty.c,sty.sp,sty.g));o.castShadow=o.receiveShadow=true;out[g].add(o);out.seen[pi]=1}
   else if(td&&!cols){prism(f,h,fh,glassy[g][0],glassy[g][1],null)}
   else{const c=new T.Color(cols?cols[0]:'#b9b5ad').convertSRGBToLinear();if(!td)for(const e of JNF.edges(f))if(e.L>3)for(let n=Math.min(8,Math.ceil(e.L*h/420));n--;){const t=1+jr()*(e.L-2);out.npt.push([e.x0+e.ux*t+e.nx*.4,3+jr()*(h-5),e.z0+e.uz*t+e.nz*.4])}prism(f,h,fh,simple[g][0],simple[g][1],null,simple[g][2],c)}});
 for(const g of['done','todo','plan']){const s=simple[g],q=det[g],vm=new T.MeshStandardMaterial({vertexColors:true,roughness:.8});if(s[0].length){const sm=new T.MeshStandardMaterial({vertexColors:true,roughness:.9});out.sm.push(sm);const o=new T.Mesh(mk(s[0],s[1],null,s[2]),sm);o.castShadow=o.receiveShadow=true;out[g].add(o)}
   if(q.pos.length){const o=new T.Mesh(mk(q.pos,q.nor,null,q.col),vm);o.castShadow=o.receiveShadow=true;out[g].add(o)}}
 for(const g of['done','todo','plan'])FACN.flush(g,out[g]);out.sm.push(...FACN.mats);
 for(const g of['todo','plan'])if(glassy[g][0].length)out[g].add(new T.Mesh(mk(glassy[g][0],glassy[g][1],null),todoMat));
 const ALIAS={'久泰宸品':'久泰宸品（即將完工）'};   /* Sean 2026/12/23 現場所見；建商進度頁 2026/5 為 75% */
 /* 標籤：細緻的已完工建案標名稱；未完工全部標「名稱（狀態 年）」 */
 D.P.forEach(([name,st,yr,lod],i)=>{const t=tall[i];if(!t)return;const td=isTodo(st);if(!td&&lod!=='fine'&&!out.seen[i])return;out.labels.push([td?`${name}（${st}${yr?' '+yr:''}）`:ALIAS[name]||name,td?(isPlan(st)?'jn jp':'jn'):'jnb',[t[0],t[1]+4,t[2]],td?2600:1600])});
 out.prism=prism;out.mk=mk;out.facTex=facTex;
 out.hit=(x,z,r)=>D.B.some(([,,,f])=>{let cx=0,cz=0,R=0;const n=f.length/2;for(let i=0;i<n;i++){cx+=f[2*i];cz+=f[2*i+1]}cx/=n;cz/=n;for(let i=0;i<n;i++)R=Math.max(R,Math.hypot(f[2*i]-cx,f[2*i+1]-cz));return Math.hypot(x-cx,z-cz)<R+r+4});
 return out})();
const ANG=-Math.atan2(RD[1],RD[0]);
/* 夜景時把不發光的面（地面、遠處樓房）調暗：借用 nightMats 的開關 */
/* 白天的顏色在離開白天時才記（js/stage.js 之後會統一轉線性）；原本用建立時的顏色還原，開過夜景再回白天，路面和草地會變淡 */
const dimN=(m,k)=>{const c=m.color.clone();let e=0,day=null;nightMats.push({get emissiveIntensity(){return e},set emissiveIntensity(v){if(!e&&v>0)day=m.color.clone();e=v;if(!v){if(day)m.color.copy(day);return}m.color.copy(c).multiplyScalar(1-(1-k)*Math.min(1,v/.75))}})};
JN.sm.forEach(m=>dimN(m,.42));dimN(M.grass,.5);dimN(LEAFV,.5);   /* 草地、樹在夜裡也要暗下來 */
/* ---------- 周邊一般建物（data/city.js）：實際輪廓＋樓層。560 m 內：實心的實際輪廓合成一個網格，不畫窗，牆色是示意；
   更遠：單色方塊（一次繪製），不畫窗，夜景改用燈點 ---------- */
/* 單獨建模的地標：城市輪廓裡同一棟的方塊拿掉 */
{const AT=[[-958,2357,34],[-740,1210,62],[-1346,2456,46],[-1127,2426,70],[-1410,2531,34],[-1287,2223,66],[3900,-1300,36],[2504,-683,26],[2583,-551,34],[3535,262,125]],out=(x,z)=>!AT.some(p=>Math.hypot(x-p[0],z-p[1])<p[2])&&Math.hypot(x-2540,z+620)>430&&Math.hypot(x+760,z-1230)>400;   /* 萬華 430 m 內、新巨蛋周邊 400 m 內改用實際輪廓（data/citywh.js、citybq.js） */
 NEAR1K.B.forEach((b,bi)=>{let x=0,z=0;const h=b[0]/10,q=[h,Math.round(h/3.2)],bs=[];for(let i=4;i<b.length;i+=3){x+=b[i];z+=b[i+1];q.push(x/10,z/10);bs.push(b[i+2]<0?-1:b[i+2]/10)}q.k={body:b[1]<0?-1:b[1]/10,r:b[2],wi:b[3],base:bs,i:bi,o:[q[2],q[3]]};CITYDATA.N.push(q)});
 CITYDATA.N=CITYDATA.N.filter(q=>out(...JNF.cent(q.slice(2))));CITYDATA.F=CITYDATA.F.filter(q=>out(q[0],q[1]));
 const inSF=(x,z)=>x>2538&&x<2616&&z>-214&&z<-142,b=atob(CITYFAR.B),v=new DataView(Uint8Array.from(b,c=>c.charCodeAt(0)).buffer);let q='';for(let i=0;i<b.length;i+=8)if(out(v.getInt16(i,true),v.getInt16(i+2,true))&&!inSF(v.getInt16(i,true),v.getInt16(i+2,true))&&!ZHONGHE.old(v.getInt16(i,true),v.getInt16(i+2,true))&&!NHD.old(v.getInt16(i,true),v.getInt16(i+2,true))&&!NANHAI.old(v.getInt16(i,true),v.getInt16(i+2,true))&&!WHR.old(v.getInt16(i,true),v.getInt16(i+2,true))&&!XINING.old(v.getInt16(i,true),v.getInt16(i+2,true))&&!DDC.old(v.getInt16(i,true),v.getInt16(i+2,true))&&!OLDH.old(v.getInt16(i,true),v.getInt16(i+2,true))&&!BKPARK.old(v.getInt16(i,true),v.getInt16(i+2,true)))q+=b.substr(i,8);CITYFAR.B=btoa(q);CITYDATA.N.push(...CITYWH.N.filter(q=>!inSF(...JNF.cent(q.slice(2)))&&!KANGD.old(q)&&!GYG.old(q.slice(2))&&!NHD.old(...JNF.cent(q.slice(2)))&&!ZUSHI.old(...JNF.cent(q.slice(2)))&&!WHR.old(...JNF.cent(q.slice(2)),q)&&!XINING.old(...JNF.cent(q.slice(2)))&&!OLDH.old(...JNF.cent(q.slice(2)))),...CITYBQ.N)}
WENHUA.init();
{const inS=(x,z)=>CITYFAR.C.some(c=>{const r=c.g[0],q=[];if(Math.hypot(x-c.c[0],z-c.c[1])>260)return false;for(let i=0;i<r.length;i+=2)q.push([r[i],r[i+1]]);return inPoly(x,z,q)}),D={N:CITYDATA.N.filter(q=>!inS(...JNF.cent(q.slice(2)))),F:CITYDATA.F.filter(q=>!inS(q[0],q[1]))};
 /* 四區新成屋（data/newbuild.js，Sean 2026/12/23）：外觀照 data/facades-nb.js（Sean 2026/12/30） */
 {D.N.push(...NEWB.F);for(const b of NEWB.B)for(const f of b[6]){const s=FACN.get(b[0]);if(s){const[x,z]=JNF.cent(f);FACN.add('nb',f,b[4],b[4]/b[3],s,Math.hypot(x-SITE.x,z-SITE.z)<FACN.NEAR)}else D.N.push([b[4],b[3],...f])}FACN.flush('nb',JN.done)}
   /* 校園範圍改由 js/campus.js 畫 */
 let cs=5;const cr=()=>(cs=(cs*16807)%2147483647)/2147483647,lin=h=>new T.Color(h).convertSRGBToLinear();
 const WALL=['#e3ddd1','#d8d2c7','#cfc7ba','#c9c9c6','#dcd6cc','#c8b6a4','#b9a79a','#d3cfc9','#bfc3c4','#cdbfae'].map(c=>lin(c).multiplyScalar(.66)),ROOF=['#a9a69f','#9d9b96','#b3afa6','#8f9a92','#a08f86'].map(c=>lin(c).multiplyScalar(1.15));   /* 牆比地面深、屋頂比牆亮，素面量體才分得出邊 */
 /* 沒查過外觀的一般房子只畫實心的真實輪廓，不加示意的窗、屋突、水塔、加蓋（Sean 2026/12/23：「沒研究細節的就直接用輪廓就好」）；夜裡用燈點 */
 const city=[[],[],[],[]],npt=[];
 /* 帝景 8 號基地上的現有公寓：實體模式要拆掉（8 巷那排只拆基地內那段），虛線模式照現況 */
 const E5=()=>[[],[],[],[],[]],old=E5(),cut=E5(),nearR=E5(),oldR=E5(),cutR=E5(),/* 換成 js/dijing8.js 的本地座標（原點 8.2, 6.3） */loc=f=>{const r=[];for(let i=0;i<f.length;i+=2){const v=tower.worldToLocal(new T.Vector3(f[i]+SITE.x-8.2,0,f[i+1]+SITE.z-6.3));r.push([v.x,-v.z])}return r};
 const inD8=p=>{const x=p.reduce((a,q)=>a+q[0],0)/p.length,k=p.reduce((a,q)=>a+q[1],0)/p.length;return(k>62&&k<91&&x>-36&&x<21)||(k>40&&k<=62&&x>-40&&x<2)};
 /* 1 公里內（data/near1k.js，Sean 2026/12/24：「鐵皮屋或舊大樓也能如實呈現嗎」）：實測高度、分棟輪廓、屋頂顏色；頂樓加蓋和鐵皮屋的牆用屋頂同色鐵皮。牆色仍是示意 */
 const MC=NEAR1K.C.map(c=>lin(c).multiplyScalar(.5));
 const real=(f,h,k,a)=>{let U=null,K=[0,0,0];const n=f.length/2,wd=JNF.wind(f),top=k.body<0?0:k.body||h,tri=(A,B,C,N,c)=>{const y=(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),z=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),x=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);for(const v of y*N[0]+z*N[1]+x*N[2]>=0?[A,B,C]:[A,C,B]){a[0].push(...v);a[1].push(...N);a[3].push(c.r,c.g,c.b);a[2].push(...U(v));a[4].push(...K)}};const pn=ROOFS.panels(f,k.i,k.o),dt=h>30?0:pn.length?pn.reduce((m,p)=>m+p.d,0)/pn.length:.3,ru=pn.length?pn.reduce((m,p)=>m+p.r,0)/pn.length:.2;
  for(let i=0;i<n;i++){const j=(i+1)%n,b=k.base?k.base[i]:0,x=f[2*i],z=f[2*i+1],X=f[2*j],Z=f[2*j+1],L=Math.hypot(X-x,Z-z);if(b<0||L<.05)continue;const N=[(Z-z)/L*wd,0,-(X-x)/L*wd];U=v=>[(v[0]-x)*(X-x)/L+(v[2]-z)*(Z-z)/L+x+z*2,v[1]];
   for(const[u,v,c,mt]of[[b,top,k.w,0],[Math.max(b,top),h,MC[k.r],1]])if(v-u>.05){K=[mt,dt,ru];tri([x,u,z],[X,u,Z],[X,v,Z],N,c);tri([x,u,z],[X,v,Z],[x,v,z],N,c)}}
  for(const p of pn){const v=p.xz.map(q=>new T.Vector2(...q)),ca=Math.cos(NEARROOF.B[k.i][0]*Math.PI/1800),sa=Math.sin(NEARROOF.B[k.i][0]*Math.PI/1800);U=w=>[w[0]*ca+w[2]*sa,-w[0]*sa+w[2]*ca];K=[k.body?1:2,p.d,p.r];for(const t of T.ShapeUtils.triangulateShape(v,[]))tri(...t.map(i=>[v[i].x,h,v[i].y]),[0,1,0],p.c)}};
 for(const q of D.N){const h=q[0],f=q.slice(2),k=q.k,p8=loc(f),wp=WHR.at(...JNF.cent(f)),d8=inD8(p8)||wp===2,a=d8?old:city,w=k?WALL[k.wi]:WALL[(cr()*WALL.length)|0],rf=ROOF[(cr()*ROOF.length)|0];if(wp===1)continue;const wh=WENHUA.has(q);if(wh);else if(k){k.w=w;real(f,h,k,d8?oldR:nearR)}else if(!XIE.low(q,w,rf))JN.prism(f,h,3,a[0],a[1],null,a[3],w,rf);
  if(wp)continue;if(d8){const X=-22.8,o=[];p8.forEach((A,i)=>{const B=p8[(i+1)%p8.length],ia=A[0]<=X,ib=B[0]<=X;if(ia)o.push(A);if(ia!==ib){const t=(X-A[0])/(B[0]-A[0]);o.push([X,A[1]+(B[1]-A[1])*t])}});if(p8.some(v=>v[1]<62)&&o.length>2){const g=o.flatMap(([x,k])=>{const v=LW(x,0,-k);return[v[0]-SITE.x+8.2,v[2]-SITE.z+6.3]});k?real(g,h,{body:k.body,r:k.r,w,i:k.i,o:k.o},cutR):JN.prism(g,h,3,cut[0],cut[1],null,cut[3],w,rf)}continue}
  for(const[i,e]of JNF.edges(f).entries())if(e.L>3&&!(k&&k.base[i]))for(let n=Math.min(k?3:6,Math.ceil(e.L*h/520));n--;){const t=1+cr()*(e.L-2);const P=[e.x0+e.ux*t+e.nx*.4,2+cr()*Math.max(1,h-3),e.z0+e.uz*t+e.nz*.4];if(!wh)npt.push(P)}}
 const cm=new T.MeshStandardMaterial({vertexColors:true,roughness:.9});dimN(cm,.42);
 const msh=a=>{if(!a[0].length)return null;const o=new T.Mesh(JN.mk(a[0],a[1],null,a[3]),cm);o.castShadow=o.receiveShadow=true;return o};
 S.add(msh(city),JN.d8.old);{const x=msh(old),y=msh(cut);if(x)JN.d8.old.add(x);if(y)JN.d8.solid.add(y)}
 dimN(ROOFS.mat,.42);[[nearR,S],[oldR,JN.d8.old],[cutR,JN.d8.solid]].forEach(([a,g])=>{const m=ROOFS.mesh(a);if(m)g.add(m)});
 ROOFS.items((x,z)=>{if(WENHUA.inside(x,z))return null;const p=loc([x,z])[0],wp=WHR.at(x,z);return wp===1?null:wp===2?JN.d8.old: inD8([p])?p[1]<62?null:JN.d8.old:S},dimN);
 const o=new T.Object3D(),um=new T.BoxGeometry(1,1,1);
 const F=D.F;
 const im=new T.InstancedMesh(um,new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),F.length),FC=['#d9d5cd','#cfccc5','#c6c4bf','#d2cabf','#bfc1c1'].map(lin),pts=[],pc=[],LC=[[1,.78,.47],[1,.87,.67],[.86,.9,1]];
 F.forEach(([x,z,w,d,a,h],i)=>{const t=-a*Math.PI/180,cx=Math.cos(t),sx=Math.sin(t);o.position.set(x,h/2-.6,z);o.rotation.set(0,t,0);o.scale.set(w,h+1.2,d);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,FC[(cr()*FC.length)|0]);
  for(let n=Math.min(16,Math.ceil((w+d)*h/380));n--;){const s=(cr()*4)|0,u=cr()-.5,lx=s<2?u*w:(s===2?.5:-.5)*w+(s===2?.4:-.4),lz=s<2?(s?.5:-.5)*d+(s?.4:-.4):u*d,y=2+cr()*(h-3);pts.push(x+lx*cx+lz*sx,y,z-lx*sx+lz*cx);const c=LC[(cr()*3)|0],b=.45+cr()*.55;pc.push(c[0]*b,c[1]*b,c[2]*b)}});
 for(const p of npt.concat(JN.npt)){pts.push(...p);const c=LC[(cr()*3)|0],b=.45+cr()*.55;pc.push(c[0]*b,c[1]*b,c[2]*b)}
 im.receiveShadow=true;S.add(im);dimN(im.material,.42);dimN(M.ground,.42);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(pc,3));
 const pm=new T.PointsMaterial({size:2,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false}),P0=new T.Points(g,pm);P0.visible=false;NP.pts(P0);S.add(P0);let ei=0;
 nightMats.push({get emissiveIntensity(){return ei},set emissiveIntensity(v){ei=v;P0.visible=v>.03;pm.opacity=Math.min(1,v*1.3)}})}   /* 跟著夜景、夕陽一起亮 */
