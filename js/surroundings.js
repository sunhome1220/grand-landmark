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
   ① 有外觀圖的（js/facades.js）：照真實顏色、直柱、陽台、頂部造型；② 沒查到圖的：只畫實心輪廓，不畫窗。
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
 const mk=(pos,nor,uv,col)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));return g};
 const todoMat=fresnelGlass(new T.MeshStandardMaterial({color:0xcfe0ee,transparent:true,opacity:.55,roughness:.2,metalness:.1,depthWrite:false}),{refl:.5,edge:.4});
 const plain=()=>[[],[],[]],simple={done:plain(),todo:plain(),plan:plain()},glassy={todo:plain(),plan:plain()},det={done:{pos:[],nor:[],col:[]},todo:{pos:[],nor:[],col:[]},plan:{pos:[],nor:[],col:[]}},tall={},mats={},kth={};out.seen=[];out.npt=[];out.sm=[];   /* npt：素面量體的夜間燈點 */
 const winMat=(c0,c1,gl)=>{const k=c0+c1+gl;if(mats[k])return mats[k];const[t,te]=facTex(c0,c1,gl),m=new T.MeshStandardMaterial({map:t,emissiveMap:te,emissive:0xffffff,emissiveIntensity:0,roughness:.7});nightMats.push(m);return mats[k]=NP.win(m,4,4)};
 /* 規劃中建案（帝景 8 號等）的虛線模式（Sean 2026/12/23）：輪廓、每 5 層一圈、屋突，都畫成虛線，不擋視線 */
 const d8dash=(f,h)=>{const n=f.length/2,v=[],seg=(a,b)=>v.push(...a,...b),ring=(q,y)=>{for(let i=0;i<n;i++){const j=(i+1)%n;seg([q[2*i],y,q[2*i+1]],[q[2*j],y,q[2*j+1]])}},post=(q,a,b)=>{for(let i=0;i<n;i++)seg([q[2*i],a,q[2*i+1]],[q[2*i],b,q[2*i+1]])},g=JNF.scale(f,.45);
   post(f,.2,h);ring(f,.2);for(let k=1;k<5;k++)ring(f,h*k/5);ring(f,h);post(g,h,h+9);ring(g,h+9);
   const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(v,3));const l=new T.LineSegments(G,new T.LineDashedMaterial({color:0xc8452e,dashSize:1.6,gapSize:1.2}));l.computeLineDistances();out.d8.dash.add(l)};
 D.B.forEach(([pi,h,fh,f])=>{const p=D.P[pi],[name,st,yr,lod,cols]=p,td=isTodo(st),g=isPlan(st)?'plan':td?'todo':'done',[cx,cz]=JNF.cent(f),d=Math.hypot(cx-SITE.x,cz-SITE.z),k=kth[pi]=(kth[pi]===undefined?0:kth[pi]+1),sty=d<760?JNF.get(name,k):null;
   if(!tall[pi]||tall[pi][1]<h)tall[pi]=[cx,h,cz];
   if(isPlan(st))d8dash(f,h);if(pi===D8){out.seen[pi]=1;return}   /* 實體模型在 js/dijing8.js */
   if(sty){const pos=[],nor=[],uv=[];prism(f,h,fh,pos,nor,uv);JNF.build(det[g],f,h,fh,sty);
     const o=new T.Mesh(mk(pos,nor,uv),winMat(sty.c,sty.sp,sty.g));o.castShadow=o.receiveShadow=true;out[g].add(o);out.seen[pi]=1}
   else if(td&&!cols){prism(f,h,fh,glassy[g][0],glassy[g][1],null)}
   else{const c=new T.Color(cols?cols[0]:'#b9b5ad').convertSRGBToLinear();if(!td)for(const e of JNF.edges(f))if(e.L>3)for(let n=Math.min(8,Math.ceil(e.L*h/420));n--;){const t=1+jr()*(e.L-2);out.npt.push([e.x0+e.ux*t+e.nx*.4,3+jr()*(h-5),e.z0+e.uz*t+e.nz*.4])}prism(f,h,fh,simple[g][0],simple[g][1],null,simple[g][2],c)}});
 for(const g of['done','todo','plan']){const s=simple[g],q=det[g],vm=new T.MeshStandardMaterial({vertexColors:true,roughness:.8});if(s[0].length){const sm=new T.MeshStandardMaterial({vertexColors:true,roughness:.9});out.sm.push(sm);const o=new T.Mesh(mk(s[0],s[1],null,s[2]),sm);o.castShadow=o.receiveShadow=true;out[g].add(o)}
   if(q.pos.length){const o=new T.Mesh(mk(q.pos,q.nor,null,q.col),vm);o.castShadow=o.receiveShadow=true;out[g].add(o)}}
 for(const g of['todo','plan'])if(glassy[g][0].length)out[g].add(new T.Mesh(mk(glassy[g][0],glassy[g][1],null),todoMat));
 const ALIAS={'久泰宸品':'久泰宸品（即將完工）'};   /* Sean 2026/12/23 現場所見；建商進度頁 2026/5 為 75% */
 /* 標籤：細緻的已完工建案標名稱；未完工全部標「名稱（狀態 年）」 */
 D.P.forEach(([name,st,yr,lod],i)=>{const t=tall[i];if(!t)return;const td=isTodo(st);if(!td&&lod!=='fine'&&!out.seen[i])return;out.labels.push([td?`${name}（${st}${yr?' '+yr:''}）`:ALIAS[name]||name,td?(isPlan(st)?'jn jp':'jn'):'jnb',[t[0],t[1]+4,t[2]],td?2600:1600])});
 out.prism=prism;out.mk=mk;out.facTex=facTex;
 out.hit=(x,z,r)=>D.B.some(([,,,f])=>{let cx=0,cz=0,R=0;const n=f.length/2;for(let i=0;i<n;i++){cx+=f[2*i];cz+=f[2*i+1]}cx/=n;cz/=n;for(let i=0;i<n;i++)R=Math.max(R,Math.hypot(f[2*i]-cx,f[2*i+1]-cz));return Math.hypot(x-cx,z-cz)<R+r+4});
 return out})();
const ANG=-Math.atan2(RD[1],RD[0]);
/* 夜景時把不發光的面（地面、遠處樓房）調暗：借用 nightMats 的開關 */
const dimN=(m,k)=>{const c=m.color.clone();let e=0;nightMats.push({get emissiveIntensity(){return e},set emissiveIntensity(v){e=v;m.color.copy(c).multiplyScalar(1-(1-k)*Math.min(1,v/.75))}})};
JN.sm.forEach(m=>dimN(m,.42));
/* ---------- 周邊一般建物（data/city.js）：實際輪廓＋樓層。560 m 內：實心的實際輪廓合成一個網格，不畫窗，牆色是示意；
   更遠：單色方塊（一次繪製），不畫窗，夜景改用燈點 ---------- */
/* 單獨建模的地標：城市輪廓裡同一棟的方塊拿掉 */
{const AT=[[-958,2357,34],[-740,1210,62],[-1346,2456,46],[-1127,2426,70],[-1410,2531,34],[-1287,2223,66],[3900,-1300,36],[2504,-683,26],[2583,-551,34]],out=(x,z)=>!AT.some(p=>Math.hypot(x-p[0],z-p[1])<p[2])&&Math.hypot(x-2540,z+620)>430&&Math.hypot(x+760,z-1230)>400;   /* 萬華 430 m 內、新巨蛋周邊 400 m 內改用實際輪廓（data/citywh.js、citybq.js） */
 NEAR1K.B.forEach((b,bi)=>{let x=0,z=0;const h=b[0]/10,q=[h,Math.round(h/3.2)],bs=[];for(let i=4;i<b.length;i+=3){x+=b[i];z+=b[i+1];q.push(x/10,z/10);bs.push(b[i+2]<0?-1:b[i+2]/10)}q.k={body:b[1]<0?-1:b[1]/10,r:b[2],wi:b[3],base:bs,i:bi,o:[q[2],q[3]]};CITYDATA.N.push(q)});
 CITYDATA.N=CITYDATA.N.filter(q=>out(...JNF.cent(q.slice(2))));CITYDATA.F=CITYDATA.F.filter(q=>out(q[0],q[1]));
 const b=atob(CITYFAR.B),v=new DataView(Uint8Array.from(b,c=>c.charCodeAt(0)).buffer);let q='';for(let i=0;i<b.length;i+=8)if(out(v.getInt16(i,true),v.getInt16(i+2,true)))q+=b.substr(i,8);CITYFAR.B=btoa(q);CITYDATA.N.push(...CITYWH.N,...CITYBQ.N)}
{const inS=(x,z)=>CITYFAR.C.some(c=>{const r=c.g[0],q=[];if(Math.hypot(x-c.c[0],z-c.c[1])>260)return false;for(let i=0;i<r.length;i+=2)q.push([r[i],r[i+1]]);return inPoly(x,z,q)}),D={N:CITYDATA.N.filter(q=>!inS(...JNF.cent(q.slice(2)))),F:CITYDATA.F.filter(q=>!inS(q[0],q[1]))};
 /* 四區新成屋（data/newbuild.js，Sean 2026/12/23）：同樣只畫實心輪廓 */
 D.N.push(...NEWB.F);for(const b of NEWB.B)for(const f of b[6])D.N.push([b[4],b[3],...f]);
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
 for(const q of D.N){const h=q[0],f=q.slice(2),k=q.k,p8=loc(f),d8=inD8(p8),a=d8?old:city,w=k?WALL[k.wi]:WALL[(cr()*WALL.length)|0],rf=ROOF[(cr()*ROOF.length)|0];if(k){k.w=w;real(f,h,k,d8?oldR:nearR)}else JN.prism(f,h,3,a[0],a[1],null,a[3],w,rf);
  if(d8){const X=-22.8,o=[];p8.forEach((A,i)=>{const B=p8[(i+1)%p8.length],ia=A[0]<=X,ib=B[0]<=X;if(ia)o.push(A);if(ia!==ib){const t=(X-A[0])/(B[0]-A[0]);o.push([X,A[1]+(B[1]-A[1])*t])}});if(p8.some(v=>v[1]<62)&&o.length>2){const g=o.flatMap(([x,k])=>{const v=LW(x,0,-k);return[v[0]-SITE.x+8.2,v[2]-SITE.z+6.3]});k?real(g,h,{body:k.body,r:k.r,w,i:k.i,o:k.o},cutR):JN.prism(g,h,3,cut[0],cut[1],null,cut[3],w,rf)}continue}
  for(const[i,e]of JNF.edges(f).entries())if(e.L>3&&!(k&&k.base[i]))for(let n=Math.min(k?3:6,Math.ceil(e.L*h/520));n--;){const t=1+cr()*(e.L-2);npt.push([e.x0+e.ux*t+e.nx*.4,2+cr()*Math.max(1,h-3),e.z0+e.uz*t+e.nz*.4])}}
 const cm=new T.MeshStandardMaterial({vertexColors:true,roughness:.9});dimN(cm,.42);
 const msh=a=>{if(!a[0].length)return null;const o=new T.Mesh(JN.mk(a[0],a[1],null,a[3]),cm);o.castShadow=o.receiveShadow=true;return o};
 S.add(msh(city),JN.d8.old);{const x=msh(old),y=msh(cut);if(x)JN.d8.old.add(x);if(y)JN.d8.solid.add(y)}
 dimN(ROOFS.mat,.42);[[nearR,S],[oldR,JN.d8.old],[cutR,JN.d8.solid]].forEach(([a,g])=>{const m=ROOFS.mesh(a);if(m)g.add(m)});
 ROOFS.items((x,z)=>{const p=loc([x,z])[0];return inD8([p])?p[1]<62?null:JN.d8.old:S},dimN);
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

/* ---------- 遠景：台北 101、台北雙星、台北市天際線、遠山（依實際經緯度換算） ---------- */
const DAY101=[0x9b5cff,0xff3a3a,0xff8c1a,0xffd422,0x3ee06a,0x2f8bff,0x4b5bff][new Date(Date.now()+8*3600e3).getUTCDay()];   // 101 依星期換色
window.T101=TPELM.t101(DAY101);   // 台北 101 模型在 js/tpelm.js
{/* 台北雙星（Sean 2026/12/23 指正：不是細圓柱、兩棟之間有連接）。依 SOM 官方模擬圖重畫，平面與位置用 OpenStreetMap 輪廓：
   圓角長方形平面（D1 約 75×48 m、C1 約 67×45 m）、中段略鼓往上收、菱格玻璃、頂部透空冠；12 層裙樓層層退縮種樹，兩棟以空中平台和南側長廊平台相連（層高、退縮量為示意） */
 const Q={"D1":[[3555.0,-1616.9,3554.9,-1620.8,3554.9,-1624.7,3554.8,-1628.6,3555.2,-1632.5,3555.6,-1636.4,3556.7,-1640.1,3558.7,-1643.4,3561.9,-1645.5,3565.6,-1646.6,3569.5,-1646.7,3573.4,-1646.7,3577.3,-1646.8,3581.2,-1646.9,3585.1,-1646.9,3589.0,-1647.0,3592.9,-1647.1,3596.8,-1647.1,3600.7,-1647.2,3604.6,-1647.3,3608.5,-1647.3,3612.4,-1647.4,3616.3,-1647.1,3619.8,-1645.6,3623.2,-1643.7,3626.2,-1641.2,3627.9,-1637.7,3629.2,-1634.0,3629.9,-1630.2,3630.2,-1626.3,3630.5,-1622.4,3630.8,-1618.5,3631.1,-1614.6,3630.8,-1610.8,3629.0,-1607.3,3626.4,-1604.5,3623.3,-1602.2,3619.7,-1600.6,3616.1,-1599.2,3612.2,-1598.8,3608.3,-1598.8,3604.4,-1598.9,3600.5,-1599.0,3596.6,-1599.0,3592.7,-1599.2,3588.9,-1599.5,3585.0,-1599.8,3581.1,-1600.2,3577.2,-1600.5,3573.3,-1600.8,3569.4,-1601.1,3565.6,-1601.8,3562.2,-1603.6,3559.4,-1606.3,3557.1,-1609.4,3556.0,-1613.2],[[3544.0,-1605.2,3546.1,-1614.4,3548.2,-1623.6,3550.3,-1632.7,3552.6,-1641.8,3555.7,-1650.7,3558.8,-1659.6,3561.8,-1668.4,3564.9,-1677.3,3568.9,-1685.7,3577.1,-1689.6,3586.3,-1687.9,3595.4,-1685.5,3604.5,-1683.2,3613.6,-1680.9,3622.7,-1678.6,3631.8,-1676.3,3640.9,-1674.0,3650.0,-1671.7,3659.1,-1669.4,3668.2,-1667.1,3677.3,-1664.7,3686.4,-1662.4,3694.3,-1657.7,3696.9,-1648.9,3697.7,-1639.5,3698.4,-1630.1,3699.2,-1620.8,3699.9,-1611.4,3700.7,-1602.1,3700.0,-1592.8,3693.4,-1586.5,3684.1,-1585.6,3674.7,-1585.3,3665.3,-1585.1,3655.9,-1584.9,3646.5,-1584.6,3637.1,-1584.4,3627.8,-1584.2,3618.4,-1584.2,3609.0,-1585.1,3599.7,-1586.1,3590.3,-1587.0,3581.0,-1587.9,3571.7,-1588.9,3562.3,-1589.8,3553.0,-1590.9,3545.6,-1596.2],[3548.9,-1604.3,3550.9,-1612.8,3552.8,-1621.3,3554.8,-1629.8,3556.8,-1638.3,3559.6,-1646.6,3562.4,-1654.8,3565.3,-1663.1,3568.1,-1671.3,3571.0,-1679.6,3577.4,-1684.6,3586.0,-1682.8,3594.4,-1680.6,3602.9,-1678.5,3611.4,-1676.3,3619.8,-1674.2,3628.3,-1672.0,3636.8,-1669.9,3645.2,-1667.7,3653.7,-1665.6,3662.2,-1663.4,3670.6,-1661.3,3679.1,-1659.1,3687.5,-1656.9,3691.8,-1649.9,3692.5,-1641.2,3693.2,-1632.4,3693.9,-1623.7,3694.6,-1615.0,3695.3,-1606.3,3696.0,-1597.6,3691.2,-1591.0,3682.5,-1590.5,3673.7,-1590.3,3665.0,-1590.1,3656.3,-1589.9,3647.5,-1589.7,3638.8,-1589.5,3630.1,-1589.2,3621.3,-1589.0,3612.6,-1589.8,3603.9,-1590.7,3595.3,-1591.5,3586.6,-1592.4,3577.9,-1593.3,3569.2,-1594.2,3560.5,-1595.1,3552.0,-1596.7],[3554.8,-1603.1,3556.6,-1610.8,3558.4,-1618.6,3560.1,-1626.3,3561.9,-1634.1,3564.2,-1641.7,3566.8,-1649.2,3569.4,-1656.7,3572.0,-1664.2,3574.6,-1671.7,3577.8,-1678.6,3585.5,-1676.7,3593.2,-1674.8,3600.9,-1672.8,3608.6,-1670.8,3616.3,-1668.9,3624.0,-1666.9,3631.8,-1665.0,3639.5,-1663.0,3647.2,-1661.1,3654.9,-1659.1,3662.6,-1657.1,3670.3,-1655.2,3678.0,-1653.2,3685.6,-1651.0,3686.3,-1643.1,3687.0,-1635.2,3687.6,-1627.3,3688.3,-1619.4,3688.9,-1611.4,3689.5,-1603.5,3688.5,-1596.7,3680.5,-1596.5,3672.6,-1596.3,3664.6,-1596.1,3656.7,-1595.9,3648.7,-1595.7,3640.8,-1595.5,3632.8,-1595.3,3624.9,-1595.1,3617.0,-1595.4,3609.1,-1596.2,3601.1,-1597.0,3593.2,-1597.8,3585.3,-1598.6,3577.4,-1599.4,3569.5,-1600.2,3561.6,-1601.0],[3563.1,-1607.9,3564.6,-1614.5,3566.2,-1621.2,3567.7,-1627.8,3569.2,-1634.5,3571.4,-1641.0,3573.6,-1647.4,3575.9,-1653.9,3578.1,-1660.4,3580.3,-1666.8,3584.5,-1669.8,3591.1,-1668.1,3597.7,-1666.4,3604.3,-1664.7,3611.0,-1663.0,3617.6,-1661.3,3624.2,-1659.7,3630.8,-1658.0,3637.4,-1656.3,3644.1,-1654.6,3650.7,-1652.9,3657.3,-1651.3,3663.9,-1649.6,3670.6,-1647.9,3677.2,-1646.2,3679.5,-1640.9,3680.0,-1634.1,3680.6,-1627.2,3681.1,-1620.4,3681.7,-1613.6,3682.3,-1606.8,3679.0,-1603.4,3672.1,-1603.3,3665.3,-1603.1,3658.5,-1602.9,3651.6,-1602.8,3644.8,-1602.6,3638.0,-1602.4,3631.1,-1602.3,3624.3,-1602.1,3617.5,-1602.3,3610.7,-1603.0,3603.9,-1603.7,3597.1,-1604.4,3590.3,-1605.1,3583.5,-1605.8,3576.7,-1606.5,3569.9,-1607.2]]],"C1":[[3744.4,-1615.9,3746.4,-1618.6,3749.1,-1620.5,3752.1,-1621.9,3755.4,-1622.6,3758.6,-1623.4,3761.9,-1624.1,3765.2,-1624.3,3768.5,-1623.6,3771.7,-1622.9,3775.0,-1622.2,3778.3,-1621.5,3781.5,-1620.8,3784.8,-1620.1,3788.1,-1619.4,3791.3,-1618.6,3794.4,-1617.3,3797.4,-1616.0,3800.5,-1614.6,3803.5,-1613.2,3805.5,-1610.6,3806.1,-1607.3,3806.6,-1604.0,3807.0,-1600.7,3807.2,-1597.4,3806.8,-1594.1,3806.4,-1590.7,3805.0,-1587.7,3803.3,-1584.9,3801.5,-1582.0,3799.3,-1579.6,3796.2,-1578.5,3792.9,-1578.2,3789.6,-1577.9,3786.2,-1577.6,3782.9,-1577.8,3779.6,-1578.4,3776.3,-1579.0,3773.1,-1579.5,3769.8,-1580.1,3766.5,-1580.7,3763.2,-1581.3,3759.9,-1581.9,3756.8,-1583.1,3753.8,-1584.5,3750.7,-1585.9,3747.7,-1587.3,3744.7,-1588.7,3741.8,-1590.3,3740.0,-1593.1,3740.0,-1596.4,3740.7,-1599.7,3741.3,-1603.0,3742.0,-1606.2,3742.6,-1609.5,3743.3,-1612.8],[[3739.6,-1650.8,3747.6,-1648.6,3755.7,-1646.4,3763.8,-1644.3,3771.9,-1642.1,3779.9,-1639.9,3788.0,-1637.7,3796.1,-1635.6,3804.2,-1633.4,3812.3,-1631.2,3820.3,-1629.0,3828.4,-1626.8,3836.5,-1624.7,3844.6,-1622.5,3852.6,-1620.3,3860.7,-1618.1,3868.7,-1615.5,3873.9,-1609.2,3874.1,-1601.0,3873.0,-1592.7,3871.8,-1584.4,3869.6,-1576.4,3863.1,-1571.4,3854.8,-1570.3,3846.5,-1569.3,3838.2,-1568.4,3829.8,-1567.4,3821.5,-1566.5,3813.2,-1565.5,3804.9,-1564.6,3796.6,-1564.7,3788.4,-1566.5,3780.3,-1568.3,3772.1,-1570.0,3763.9,-1571.8,3755.7,-1573.6,3747.5,-1575.3,3739.4,-1577.1,3731.4,-1579.6,3726.3,-1586.0,3725.6,-1594.3,3725.4,-1602.7,3725.2,-1611.0,3724.9,-1619.4,3724.7,-1627.8,3724.5,-1636.1,3725.6,-1644.3,3731.4,-1650.1],[3738.4,-1645.9,3745.8,-1643.9,3753.3,-1641.9,3760.7,-1639.9,3768.2,-1637.9,3775.6,-1635.9,3783.0,-1633.9,3790.5,-1631.9,3797.9,-1629.9,3805.4,-1627.9,3812.8,-1625.9,3820.3,-1623.9,3827.7,-1621.8,3835.2,-1619.8,3842.6,-1617.8,3850.1,-1615.8,3857.5,-1613.8,3864.9,-1611.8,3869.5,-1606.1,3868.7,-1598.4,3867.6,-1590.8,3866.5,-1583.2,3862.8,-1576.8,3855.3,-1575.4,3847.7,-1574.5,3840.0,-1573.6,3832.3,-1572.7,3824.7,-1571.9,3817.0,-1571.0,3809.3,-1570.1,3801.7,-1569.2,3794.1,-1570.4,3786.6,-1572.0,3779.0,-1573.7,3771.5,-1575.3,3763.9,-1576.9,3756.4,-1578.5,3748.9,-1580.2,3741.3,-1581.8,3733.9,-1583.9,3730.7,-1590.5,3730.5,-1598.2,3730.3,-1605.9,3730.1,-1613.6,3729.9,-1621.3,3729.7,-1629.0,3729.5,-1636.7,3731.3,-1644.0],[3736.9,-1640.1,3743.6,-1638.3,3750.3,-1636.5,3757.0,-1634.7,3763.7,-1632.9,3770.4,-1631.1,3777.1,-1629.3,3783.8,-1627.5,3790.4,-1625.7,3797.1,-1623.9,3803.8,-1622.1,3810.5,-1620.3,3817.2,-1618.5,3823.9,-1616.7,3830.6,-1614.9,3837.3,-1613.1,3843.9,-1611.3,3850.6,-1609.5,3857.3,-1607.6,3863.6,-1605.3,3862.7,-1598.4,3861.7,-1591.6,3860.7,-1584.7,3856.0,-1581.5,3849.1,-1580.7,3842.2,-1579.9,3835.3,-1579.1,3828.4,-1578.3,3821.6,-1577.5,3814.7,-1576.7,3807.8,-1576.0,3800.9,-1575.2,3794.1,-1576.5,3787.4,-1578.0,3780.6,-1579.5,3773.8,-1580.9,3767.0,-1582.4,3760.3,-1583.8,3753.5,-1585.3,3746.7,-1586.8,3740.0,-1588.2,3736.7,-1592.8,3736.5,-1599.8,3736.3,-1606.7,3736.1,-1613.6,3735.9,-1620.5,3735.7,-1627.5,3735.6,-1634.4],[3742.6,-1631.3,3748.2,-1629.8,3753.9,-1628.3,3759.5,-1626.8,3765.1,-1625.3,3770.7,-1623.8,3776.3,-1622.3,3781.9,-1620.7,3787.5,-1619.2,3793.1,-1617.7,3798.7,-1616.2,3804.3,-1614.7,3809.9,-1613.2,3815.6,-1611.7,3821.2,-1610.1,3826.8,-1608.6,3832.4,-1607.1,3838.0,-1605.6,3843.6,-1604.1,3849.2,-1602.6,3854.8,-1601.1,3855.3,-1596.2,3854.4,-1590.4,3850.5,-1587.9,3844.7,-1587.2,3838.9,-1586.6,3833.2,-1585.9,3827.4,-1585.2,3821.6,-1584.6,3815.8,-1583.9,3810.1,-1583.3,3804.3,-1582.6,3798.6,-1582.7,3792.9,-1584.0,3787.2,-1585.2,3781.5,-1586.4,3775.9,-1587.6,3770.2,-1588.9,3764.5,-1590.1,3758.8,-1591.3,3753.1,-1592.5,3747.5,-1593.8,3743.6,-1596.5,3743.4,-1602.3,3743.3,-1608.1,3743.1,-1613.9,3742.9,-1619.7,3742.8,-1625.5]]],"deck":[3529.8,-1583.4,3536.6,-1590.7,3544.9,-1594.7,3554.9,-1593.9,3564.9,-1593.2,3574.9,-1592.4,3584.9,-1591.7,3594.9,-1590.9,3604.9,-1590.1,3614.9,-1589.4,3624.9,-1589.1,3634.9,-1589.4,3644.9,-1589.6,3655.0,-1589.9,3665.0,-1590.1,3675.0,-1590.3,3685.0,-1590.6,3695.0,-1590.8,3704.9,-1589.9,3714.2,-1586.2,3723.6,-1582.7,3733.4,-1581.0,3743.3,-1579.2,3753.2,-1577.4,3763.0,-1575.7,3772.9,-1573.9,3782.8,-1572.1,3792.6,-1570.3,3802.5,-1569.3,3812.5,-1570.5,3822.4,-1571.6,3832.4,-1572.8,3842.3,-1574.0,3852.3,-1575.2,3862.2,-1576.3,3867.7,-1582.8,3868.7,-1592.7,3869.7,-1602.7,3870.7,-1612.7,3878.2,-1615.0,3884.3,-1609.0,3882.1,-1599.3,3879.8,-1589.5,3877.6,-1579.7,3875.3,-1570.0,3872.9,-1560.2,3863.4,-1558.0,3853.5,-1556.9,3843.5,-1555.8,3833.5,-1554.7,3823.6,-1553.6,3813.6,-1552.5,3803.7,-1551.4,3793.7,-1552.0,3783.8,-1553.6,3773.9,-1555.1,3764.0,-1556.7,3754.1,-1558.3,3744.2,-1559.9,3734.3,-1561.4,3724.4,-1563.0,3714.5,-1564.6,3704.6,-1565.6,3694.6,-1566.4,3684.6,-1567.3,3674.6,-1568.1,3664.6,-1568.9,3654.6,-1569.8,3644.7,-1570.6,3634.6,-1571.1,3624.6,-1571.4,3614.6,-1571.6,3604.6,-1571.9,3594.6,-1572.1,3584.6,-1572.4,3574.5,-1572.6,3564.5,-1572.9,3554.6,-1574.0,3544.7,-1575.8,3534.9,-1577.7],"br":[3689.2,-1647.8,3695.1,-1643.6,3701.0,-1639.5,3707.1,-1636.0,3714.3,-1636.0,3721.4,-1636.0,3727.9,-1639.0,3734.4,-1642.2,3740.0,-1641.7,3740.0,-1634.5,3740.0,-1627.3,3740.0,-1620.1,3740.0,-1613.0,3740.0,-1605.8,3736.5,-1602.0,3730.2,-1605.5,3723.9,-1609.0,3717.0,-1610.0,3709.8,-1610.0,3702.8,-1608.7,3696.1,-1606.1,3689.5,-1603.4,3686.0,-1607.5,3686.0,-1614.6,3686.0,-1621.8,3686.0,-1629.0,3686.0,-1636.2,3686.0,-1643.4]};
 const mt=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:new T.Color(c),roughness:.7},o));
 const cv=document.createElement('canvas');cv.width=64;cv.height=128;{const g=cv.getContext('2d');const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#7d9dbd');gr.addColorStop(.5,'#5f82a8');gr.addColorStop(1,'#7d9dbd');g.fillStyle=gr;g.fillRect(0,0,64,128);
   g.fillStyle='rgba(30,52,80,.35)';for(let y=0;y<128;y+=32)g.fillRect(0,y,64,5);g.strokeStyle='#d5e2ec';g.lineWidth=6;g.beginPath();g.moveTo(0,0);g.lineTo(32,64);g.lineTo(0,128);g.moveTo(64,0);g.lineTo(32,64);g.lineTo(64,128);g.stroke()}   /* 菱格＝鱗片狀斜撐外框 */
 const tx=new T.CanvasTexture(cv);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.encoding=T.sRGBEncoding;tx.anisotropy=8;
 /* 夜間：逐層隨機亮的辦公室窗燈，菱格外框淡淡發亮（完工前的示意） */
 const nx=document.createElement('canvas');nx.width=256;nx.height=512;{const g=nx.getContext('2d');g.fillStyle='#02060a';g.fillRect(0,0,256,512);let q=7;const rn=()=>(q=q*16807%2147483647)/2147483647;for(let y=0;y<16;y++){const on=.12+rn()*.45;for(let x=0;x<16;x++)if(rn()<on){g.fillStyle=['#ffe6b8','#fff3da','#dfeaff'][rn()*3|0];g.globalAlpha=.3+rn()*.6;g.fillRect(x*16+1,y*32+10,14,15)}}g.globalAlpha=.5;g.strokeStyle='#9fd0ff';g.lineWidth=2.5;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const X=i*64,Y=j*128;g.beginPath();g.moveTo(X,Y);g.lineTo(X+32,Y+64);g.lineTo(X,Y+128);g.moveTo(X+64,Y);g.lineTo(X+32,Y+64);g.lineTo(X+64,Y+128);g.stroke()}}
 const nt=new T.CanvasTexture(nx);nt.wrapS=nt.wrapT=T.RepeatWrapping;nt.encoding=T.sRGBEncoding;nt.anisotropy=8;
 const gl=fresnelGlass(new T.MeshStandardMaterial({map:tx,roughness:.25,metalness:.1,emissive:0xffffff,emissiveIntensity:0}),{refl:.8,edge:.2});
 /* r128 的貼圖共用一組縮放，窗燈要放大 4 倍，所以在著色器裡另外取樣 */
 {const u={value:0},o=gl.onBeforeCompile;gl.onBeforeCompile=(sh,rr)=>{if(o)o.call(gl,sh,rr);sh.uniforms.uNt={value:nt};sh.uniforms.uNk=u;sh.fragmentShader='uniform sampler2D uNt;uniform float uNk;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n if(uNk>0.)totalEmissiveRadiance+=pow(texture2D(uNt,vUv*.25).rgb,vec3(2.2))*uNk;')};const k0=gl.customProgramCacheKey;gl.customProgramCacheKey=()=>'twin'+(k0?k0.call(gl).length:'');let e=0;const en={get emissiveIntensity(){return e},set emissiveIntensity(v){e=v;u.value=v*1.1}};nightMats.push(en);NP.dim(en,[1,.35,.1])}
 const crn=new T.MeshStandardMaterial({color:0xdfeaf2,roughness:.3,transparent:true,opacity:.6,side:T.DoubleSide}),
  band=mt('#ece6dc'),pg=mt('#a9b9bd',{roughness:.3}),cop=mt('#a88a70',{roughness:.45}),grn=mt('#7da04f'),cap=mt('#c5cbd0');
 [band,pg,cop,grn,cap].forEach(m=>dimN(m,.5));
 const cen=r=>{let x=0,z=0;const n=r.length/2;for(let i=0;i<n;i++){x+=r[2*i];z+=r[2*i+1]}return[x/n,z/n]};
 /* 輪廓放樣：lv=[[高, 縮放]…]，uv 依周長 6.5 m、高 12 m 一格 */
 const loft=(r,lv,m,top)=>{const n=r.length/2,[X,Z]=cen(r),P=[],U=[],I=[];let per=0;const ac=[0];for(let i=0;i<n;i++){const j=(i+1)%n;per+=Math.hypot(r[2*j]-r[2*i],r[2*j+1]-r[2*i+1]);ac.push(per)}const rep=Math.round(per/6.5)/per;
   lv.forEach(([y,k])=>{for(let i=0;i<=n;i++){const j=i%n;P.push(X+(r[2*j]-X)*k,y,Z+(r[2*j+1]-Z)*k);U.push(ac[i]*rep,y/12)}});
   for(let a=0;a<lv.length-1;a++)for(let i=0;i<n;i++){const p=a*(n+1)+i,q=p+n+1;I.push(p,p+1,q,p+1,q+1,q)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));
   /* 面朝外：依第一圈方向決定 */
   let A=0;for(let i=0;i<n;i++){const j=(i+1)%n;A+=r[2*i]*r[2*j+1]-r[2*j]*r[2*i+1]}if(A>0)for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}
   g.setIndex(I);g.computeVertexNormals();add(g,m,0,0,0);
   if(top){const[y,k]=lv[lv.length-1],s=new T.Shape();for(let i=0;i<n;i++){const x=X+(r[2*i]-X)*k,z=Z+(r[2*i+1]-Z)*k;i?s.lineTo(x,-z):s.moveTo(x,-z)}const t=add(new T.ShapeGeometry(s),top,0,y,0);t.rotation.x=-Math.PI/2}};
 const slab=(r,y,h,m,top)=>loft(r,[[y,1],[y+h,1]],m,top);
 const tw=(q,H)=>{const[r,pd]=q,pr=[];for(let i=0;i<=16;i++){const t=i/16,y=14+(H-26)*t;pr.push([y,t<.3?.96+.04*Math.sin(t/.3*Math.PI/2):1-.2*Math.pow((t-.3)/.7,1.7)])}
   loft(r,pr,gl,cap);const k=pr[16][1];loft(r,[[H-12,k],[H-3,k*.985],[H,k*.98]],crn);
   const hs=[0,16,30,44,58];pd.forEach((p,i)=>{slab(p,hs[i]+.2,hs[i+1]-hs[i]-2.2,i===1?cop:pg);slab(p,hs[i+1]-2,2,band,grn)});
   return{c:cen(r),r,k:y=>{const t=Math.max(0,Math.min(1,(y-14)/(H-26)));return t<.3?.96+.04*Math.sin(t/.3*Math.PI/2):1-.2*Math.pow((t-.3)/.7,1.7)}}};
 const d=tw(Q.D1,360),c=tw(Q.C1,280);
 slab(Q.deck,9,2.4,band,grn);slab(Q.br,24,1.6,band);slab(Q.br,25.6,7,pg);slab(Q.br,32.6,1.8,band,grn);                 // 南側長廊平台、兩棟之間的空中平台（跨重慶北路）
 {const n=Q.deck.length/2;for(let i=0;i<n;i+=4)add(new T.CylinderGeometry(.7,.7,9,6),band,Q.deck[2*i]*.985+cen(Q.deck)[0]*.015,4.5,Q.deck[2*i+1]*.985+cen(Q.deck)[1]*.015)}
 {const pt=[];for(const[,pd]of[Q.D1,Q.C1])pd.forEach((p,l)=>{const[X,Z]=cen(p),y=[16,30,44,58][l];for(let i=0;i<48;i+=2)pt.push([X+(p[2*i]-X)*.95,y,Z+(p[2*i+1]-Z)*.95])});
  for(let i=0;i<Q.br.length/2;i+=2)pt.push([Q.br[2*i],34.4,Q.br[2*i+1]]);const g=new T.InstancedMesh(crownGeo('far'),LEAFV,pt.length),o=new T.Object3D(),cl=new T.Color();
  pt.forEach((p,i)=>{o.position.set(p[0],p[1]+2.2,p[2]);o.scale.set(3,2.8,3);o.updateMatrix();g.setMatrixAt(i,o.matrix);cl.setHSL(.27,.36,.27+(i%5)*.015).convertSRGBToLinear();g.setColorAt(i,cl)});g.frustumCulled=false;S.add(g)}
 window.TW_D1=d.c;window.TW_C1=c.c;window.TWX=[d,c];
}
/* ---------- 周邊地標建築（高度依維基百科新北市／臺北市高樓列表；位置依地址與地圖概略換算） ---------- */
const LMK=[];
{const mat=(c,m=.6,r=.25)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,emissive:0xffd9a0,emissiveIntensity:0}),G={blue:mat(0x5f87a6),teal:mat(0x6f9aa0),dark:mat(0x3d4652,.5,.35),light:mat(0xd9d6cf,.2,.6),gold:mat(0x9b8358,.7,.3),white:mat(0xf2f0ea,.1,.6),red:mat(0xa8423a,.1,.7),green:mat(0x3f7a5a,.2,.5),blueR:mat(0x2f5fa0,.3,.4),yellow:mat(0xd9a23c,.25,.45),redC:mat(0xb3352c,.1,.7),cream:mat(0xeadfc6,.1,.7),blueT:mat(0x1d4d9c,.15,.55),goldT:mat(0xd6b04a,.8,.3)};
 /* 夜景：一格一格的窗燈（原本整面發亮，晚上像一塊白板） */
 const wl=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,64,128);for(let i=0;i<8;i++)for(let j=0;j<16;j++)if((i*5+j*3+(i^j)*7)%11<4){g.fillStyle=(i+j)%3?'#c9a878':'#8d7a60';g.fillRect(i*8+2,j*8+2,4,4)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,5);return t})();
 Object.values(G).forEach(m=>{m.emissiveMap=wl;nightMats.push(m);NP.win(m,8,16,'office')});
 const B=(x,z,w,d,h,m,y=0,ry=0)=>{const o=add(new T.BoxGeometry(w,h,d),m,x,y+h/2,z);o.rotation.y=ry;return o};
 // 截頭方錐（屋頂、斜牆）：底 w0×d0、頂 w1×d1
 const FR=(x,y,z,w0,d0,w1,d1,h,m)=>{const g=new T.BoxGeometry(1,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)>0;p.setXYZ(i,p.getX(i)*(t?w1:w0),(p.getY(i)+.5)*h,p.getZ(i)*(t?d1:d0))}g.computeVertexNormals();return add(g,m,x,y,z)};
 /* LX：直接給世界座標與方位（位置、大小取自 OSM 輪廓，2026/12/23 核對後改正） */
 const LX=(name,x,z,deg,f)=>{const top=f(x,z,-deg*Math.PI/180);LMK.push({name,x,z,top})};
 const L=(name,lat,lon,f)=>{const[x,z]=GEO(lat,lon);const top=f(x,z);LMK.push({name,x,z,top})};
 // 板橋
 LX('百揚大樓（220.6 m）',-958,2357,-31,(x,z,a)=>{B(x,z,66,58,14,G.light,0,a);B(x,z,40,40,190,G.blue,0,a);B(x,z,30,30,23,G.blue,190,a);add(new T.CylinderGeometry(.6,2,20,8),G.light,x,223,z);return 222});
 LMK.push({name:'新巨蛋（B棟 189 m）',x:-740,z:1207,top:191});   /* 量體在 js/southwest.js */
 LX('板信雙子星（183 m）',-1346,2456,-51,(x,z,a)=>{B(x,z,99,38,14,G.light,0,a);B(-1329,2434,36,34,168,G.dark,0,a);B(-1329,2434,24,20,8,G.gold,168,a);add(new T.CylinderGeometry(.5,1.8,14,8),G.light,-1329,183,2434);B(-1364,2479,30,29,123,G.light,0,a);return 186});
 LX('新北市政府（140.5 m）',-1127,2426,141,(x,z,a)=>{B(x,z,150,70,18,G.light,0,a);const c=Math.cos(a),q=Math.sin(a);for(const k of[-1,1])B(x+c*k*16,z-q*k*16,20,46,130,G.light,0,a);B(x,z,52,46,10,G.light,130,a);B(x,z,12,46,22,G.white,118,a);return 143});
 LX('板橋凱撒大飯店（141 m）',-1410,2531,-51,(x,z,a)=>{B(x,z,74,23,141,G.teal,0,a);return 143});
 LX('板橋車站（117 m）',-1287,2223,128,(x,z,a)=>{B(x,z,190,116,26,G.light,0,a);B(x,z,60,40,91,G.blueR,26,a);return 119});
 /* 以下幾棟 2026/12/23 用 OSM 輪廓與門牌重新對過位置（原本是概略座標）；旅館棟、裙樓高度為推估 */
 LX('馥華艾美（172 m）',-547,2297,-27,(x,z,a)=>{B(x,z,50,24,172,G.gold,0,a);B(x,z,30,16,5,G.white,172,a);B(-610,2298,38,72,24,G.light,0,a);B(-606,2304,32,40,94,G.gold,24,a);return 178});
 // 三重
 LX('群光電子總部（181.6 m）',-381,-2482,0,(x,z,a)=>{B(x,z,60,63,24,G.light,0,a);B(x,z,48,46,146,G.blue,24,a);B(x,z,32,30,12,G.light,170,a);return 182});
 LX('捷運三重站聯開（145 m）',703,-2323,-13,(x,z,a)=>{B(736,-2332,116,40,16,G.light,0,a);B(x,z,28,26,145,G.teal,0,a);B(737,-2336,28,26,134,G.teal,0,a);B(771,-2341,28,26,127,G.light,0,a);return 147});
 LX('麗寶之星 T1（140 m）',1730,-2144,-12,(x,z,a)=>{for(const[p,q,h]of[[0,0,140],[20,-4,137],[-19,4,137]])B(x+p,z-q,18,26,h,G.light,0,a);return 142});
 // 新莊
 L('遠雄九五（184 m）',25.060054,121.452093,(x,z)=>{B(x,z,34,34,176,G.light);B(x,z,22,22,8,G.gold,176);return 186});
 LX('宏匯 i-Tower（180.6 m）',-1745,-2676,0,(x,z,a)=>{B(-1760,-2617,71,71,40,G.dark,0,a);B(x,z,43,47,180,G.blue,0,a);return 182});
 L('中悅天匯（123.5 m）',25.0588,121.4505,(x,z)=>{B(x,z,30,26,123.5,G.light);return 125});
 // 臺北市
 LX('新光摩天大樓（244 m）',3898,-1300,0,(x,z)=>{   // 粉棕色花崗石：裙樓、直上的塔身、頂部逐層內收
  const S1=new T.MeshStandardMaterial({color:0xb79c88,roughness:.65,emissive:0xffd9a0,emissiveIntensity:0,emissiveMap:wl}),S2=new T.MeshStandardMaterial({color:0x8d6f60,roughness:.7});nightMats.push(S1);NP.win(S1,8,16,'office');dimN(S2,.45);
  B(x,z,72,58,50,S1);B(x,z,64,50,8,S2,50);B(x,z,46,38,170,S1,46);for(const s of[-1,1]){B(x+s*23.3,z,.8,16,166,S2,48);B(x,z+s*19.3,20,.8,166,S2,48)}B(x,z,42,34,10,S1,216);B(x,z,34,26,7,S2,226);FR(x,233,z,28,20,8,6,8,S1);add(new T.CylinderGeometry(.4,1.6,5,8),S2,x,242,z);return 246});
 /* 總統府、中正紀念堂、兩廳院：細緻模型在 js/tpelm.js，位置與尺寸照 OSM 輪廓 */
 {const o=TPELM.office();LMK.push({name:'總統府',x:o.x,z:o.z,top:o.top});const c=TPELM.cks();LMK.push({name:'中正紀念堂（70 m）',x:c.x,z:c.z,top:c.top});TPELM.gate();TPELM.park();
  const a=TPELM.hall(25.03528,121.51820,28.4,false),b=TPELM.hall(25.03703,121.51924,208.4,true);LMK.push({name:'國家戲劇院',x:a.x,z:a.z,top:a.top},{name:'國家音樂廳',x:b.x,z:b.z,top:b.top})}
 L('圓山大飯店（87 m）',25.0789,121.5262,(x,z)=>{const y=40;   // 山坡上的宮殿式建築：紅柱紅牆、黃色琉璃重簷歇山頂，正面朝南
  FR(x,0,z+6,200,110,140,48,y+.2,G.green);B(x,z,128,32,8,G.redC,y);B(x,z,116,24,46,G.redC,y+8);
  for(let i=1;i<12;i++)B(x,z,117,25,.7,G.cream,y+8+i*3.8);                                // 各層白色欄杆
  for(let c=-5;c<=5;c++)B(x+c*10.6,z+12.6,1.6,1.4,46,G.redC,y+8);                          // 正面紅柱
  for(const s of[-1,1])B(x+s*48,z+12,18,6,46,G.redC,y+8);                                   // 兩翼凸出
  FR(x,y+54,z,130,38,114,26,5,G.yellow);B(x,z,106,20,6,G.redC,y+59);B(x,z,107,21,.8,G.cream,y+64.2);
  FR(x,y+65,z,120,32,82,3,15,G.yellow);B(x,z,84,2.4,1.8,G.yellow,y+80);for(const s of[-1,1])add(new T.ConeGeometry(1.2,4,6),G.goldT,x+s*42,y+83,z);
  return y+86});
 LX('臺北大巨蛋',8366,-900,4,(x,z,a)=>{const d=add(new T.SphereGeometry(1,40,12,0,Math.PI*2,0,Math.PI/2),G.white,x,18,z);d.scale.set(103,46,80);d.rotation.y=a;const w=add(new T.CylinderGeometry(1,1,18,40,1,true),G.light,x,9,z);w.scale.set(105,1,82);w.rotation.y=a;return 66});
 L('美麗華摩天輪（100 m）',25.0834,121.5575,(x,z)=>{B(x,z,60,40,30,G.light);const w=add(new T.TorusGeometry(35,1.4,8,40),G.red,x,65,z);for(let i=0;i<12;i++){const s=add(new T.BoxGeometry(.6,70,.6),G.light,x,65,z);s.rotation.z=i*Math.PI/12}return 102});
 LX('南山廣場（272 m）',9129,-12,91,(x,z,a)=>{   // 兩片往上收、像合掌的塔身，東側三層樓高的商場
  for(const[X,k]of[[9111,-1],[9148,1]]){const g=new T.BoxGeometry(1,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)>0,o=p.getX(i)*k>0,hz=p.getZ(i);p.setXYZ(i,(o?(t?6:19):-18)*k,(p.getY(i)+.5)*(k>0?272:262),hz*(t?34:56))}g.computeVertexNormals();add(g,G.teal,X,0,z)}
  B(9129,z,8,30,236,G.dark);B(9200,-12,54,32,24,G.light);return 274});
 LX('國泰置地廣場（212 m）',9100,-677,1,(x,z,a)=>{B(9098,-684,112,60,24,G.light,0,a);B(x,z,52,34,190,G.dark,22,a);return 214});
 /* 國父紀念館：翹起的黃瓦大屋頂 */
 {const[x,z]=[8437,-638],Y=G.yellow;B(x,z,92,92,16,G.cream);FR(x,16,z,104,104,60,60,8,Y);FR(x,24,z,60,60,34,8,7,Y)}
}
{const city=[];for(let i=0;i<900;i++){const a=-1.1+rnd()*2.1,r=1800+rnd()*8200,x=Math.cos(a)*r,z=Math.sin(a)*r*.9;if(x<5300&&z>-7700||x<1500||x<14000&&z>-6100&&z<5400)continue;   // 101 周邊用 data/cityxy.js 的實際輪廓
   
   if(Math.hypot(x-T101[0],z-T101[1])<120||Math.hypot(x-TW_D1[0],z-TW_D1[1])<130||Math.hypot(x-TW_C1[0],z-TW_C1[1])<130||LMK.some(l=>Math.hypot(x-l.x,z-l.z)<170)||FUTW.some(l=>Math.hypot(x-l.x,z-l.z)<130))continue;city.push([x,z])}
 const lp=[],lc=[];let ls=17;const lr=()=>(ls=(ls*16807)%2147483647)/2147483647;
 const cg=new T.BoxGeometry(1,1,1),im=new T.InstancedMesh(cg,new T.MeshStandardMaterial({color:0xd8d6d0,roughness:.9}),city.length),o=new T.Object3D();
 city.forEach(([x,z],i)=>{const w=25+rnd()*35,h=20+rnd()*rnd()*110;o.position.set(x,h/2,z);o.scale.set(w,h,w*.8);o.updateMatrix();im.setMatrixAt(i,o.matrix);
   for(let n=Math.min(9,Math.ceil(h/9));n--;){const q=lr()*4|0,u=lr()-.5;lp.push(x+(q<2?u:(q===2?.51:-.51))*w,3+lr()*(h-4),z+(q<2?(q?.51:-.51):u)*w*.8);const b=.35+lr()*.5;lc.push(b,b*.84,b*.6)}});S.add(im);dimN(im.material,.42);
 {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lp,3));g.setAttribute('color',new T.Float32BufferAttribute(lc,3));const m=new T.PointsMaterial({size:1.6,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false}),q=new T.Points(g,m);q.visible=false;NP.pts(q);S.add(q);let e=0;nightMats.push({get emissiveIntensity(){return e},set emissiveIntensity(v){e=v;q.visible=v>.03;m.opacity=Math.min(1,v*1.3)}})}   /* 台北市側遠處燈點 */
 const mt=new T.MeshStandardMaterial({color:0x6f8a78,roughness:1,flatShading:true});
 }
/* ---------- 學校、捷運 ---------- */
{const [mx,mz]=P(318,718);
 for(const s of[-1,1]){const x=mx+s*NR[0]*22,z=mz+s*NR[1]*22;add(new T.BoxGeometry(10,4,6),M.glassbox,x,2,z,{ry:ANG});add(new T.BoxGeometry(10.4,.5,6.4),M.mrt,x,4.2,z,{ry:ANG})}
 add(new T.CylinderGeometry(.25,.25,6),M.dark,mx+18,3,mz+14);add(new T.BoxGeometry(2.2,2.2,.3),M.mrt,mx+18,6.5,mz+14)}
// 捷運板南線（地下，地面以藍線示意）
{const pts=smoothPts(WH.slice(1,13).map(([a,b,h])=>{const[x,z]=P(a,b);return[x,h||0,z]})).map(q=>new T.Vector3(q[0],SURF(q[1])+.15,q[2]));
 S.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x0070bd})))}

/* ---------- 行道樹、公園樹 ---------- */
{const pts=[];
 const wh=ROADS[0].p;
 for(let i=0;i<2;i++){const a=wh[i],b=wh[i+1],L=Math.hypot(b[0]-a[0],b[2]-a[2]);
   for(let t=0;t<L;t+=11){const x=a[0]+(b[0]-a[0])*t/L,z=a[2]+(b[2]-a[2])*t/L;for(const s of[-1,1]){const px=x+s*NR[0]*15,pz=z+s*NR[1]*15;if(Math.hypot(px-SITE.x,pz-SITE.z)>62&&!inPoly(px,pz,PARK))pts.push([px,pz])}}}
 for(let du=-40;du<=50;du+=10)if(Math.abs(du)>10&&du!==-30)pts.push(SW(du,15));
 __GTREES.forEach(([x,z])=>pts.push(__GLOCAL(x,z)));
 for(let i=0;i<40;i++){const u=rnd(),w=rnd()*(1-u);const p=[0,1].map(k=>PARK[0][k]*(1-u-w)+PARK[1][k]*u+PARK[2][k]*w);if(Math.hypot(p[0]-__PARKC[0],p[1]-__PARKC[1])>7)pts.push(p)}
 /* 河濱與公園的樹改由 js/cityfar.js 依實際位置種 */
 /* 近處（距基地 450 m 內）用多團葉冠、圓冠／高冠兩種；遠處用單團低面數，iPhone 也負擔得起 */
 const n=pts.length,tg=new T.CylinderGeometry(.25,.35,1,5),near=([x,z])=>Math.hypot(x-SITE.x,z-SITE.z)<450,G3={round:crownGeo('round'),tall:crownGeo('tall'),far:crownGeo('far')};
 const kindOf=(p,i)=>near(p)?(i%3===0?'tall':'round'):'far',cnt={round:0,tall:0,far:0};pts.forEach((p,i)=>cnt[kindOf(p,i)]++);
 const CM={};for(const k in G3){CM[k]=new T.InstancedMesh(G3[k],LEAFV,Math.max(1,cnt[k]));CM[k].count=cnt[k];CM[k].castShadow=k!=='far';cnt[k]=0}
 const Tr=new T.InstancedMesh(tg,M.trunk,n),o=new T.Object3D(),col=new T.Color();
 pts.forEach((p,i)=>{const[x,z]=p,k=kindOf(p,i),s=2.6+rnd()*2.2,ty=k==='tall'?1.45:1.1;o.position.set(x,2.2+s*.8*(k==='tall'?1.2:1),z);o.rotation.set(0,rnd()*6.28,0);o.scale.set(k==='tall'?s*.8:s,s*ty,k==='tall'?s*.8:s);o.updateMatrix();CM[k].setMatrixAt(cnt[k],o.matrix);
  col.setHSL(.24+rnd()*.08,.28+rnd()*.16,.24+rnd()*.1).convertSRGBToLinear();CM[k].setColorAt(cnt[k],col);cnt[k]++;
  o.rotation.set(0,0,0);o.position.set(x,1.5,z);o.scale.set(1,3,1);o.updateMatrix();Tr.setMatrixAt(i,o.matrix)});
 for(const k in CM)S.add(CM[k]);S.add(Tr)}


/* ---------- 新北大橋（環河快速道路，跨二重疏洪道）：倒 Y 型單塔對稱斜張橋，塔高 135.75 m，左右各 13 對鋼纜共 52 束 ---------- */
const NB={};
/* 線形照 OSM 道路中心線、塔位照空拍（25.04714,121.48389）；Sean 2026/12/24 要做「夕陽與橋」時查出舊版橋身畫成南北向、塔偏西約 80 m，改正成東西向。橋面高為示意 */
{road('新北大橋',[[722.3,-179.4,21],[797.7,-176.7,22],[856.3,-169.3,22],[922.0,-161.9,22],[971.9,-157.7,20],[1036.6,-172.5,16],[1074.9,-191.5,13]],36);road('新北大橋',[[1074.9,-191.5,13],[1163.6,-259.8,10],[1194.6,-267.7,9],[1243.1,-261.7,9]],18);road('新北環快・重翠大橋',[[738.0,240.2,10],[708.9,210.1,12],[687.2,143.1,14],[636.4,39.1,14],[607.7,-21.9,14],[600.3,-51.0,14],[602.2,-89.3,14],[623.9,-136.0,15],[659.0,-167.9,16],[693.2,-180.4,19],[722.3,-179.4,21]],22);
 const C=[730,-1431],u=new T.Vector3(269,0,32).normalize(),n=new T.Vector3(-u.z,0,u.x),c0=new T.Vector3(C[0],20,C[1]);
 const pyM=new T.MeshStandardMaterial({color:0xeeeeea,roughness:.5,emissive:0xffffff,emissiveIntensity:0});nightMats.push(pyM);NB.pyM=pyM;
 const beam=(a,b,w)=>{const m=new T.Mesh(new T.BoxGeometry(w,w,a.distanceTo(b)),pyM);m.position.copy(a).add(b).multiplyScalar(.5);m.lookAt(b);m.castShadow=true;S.add(m);return m};
 const top=new T.Vector3(C[0],136,C[1]),fork=new T.Vector3(C[0],78,C[1]);
 for(const s of[-1,1])beam(c0.clone().addScaledVector(n,s*23).setY(0),fork,4.2);
 beam(fork,top,4.6);beam(new T.Vector3(C[0],30,C[1]).addScaledVector(n,-17),new T.Vector3(C[0],30,C[1]).addScaledVector(n,17),3);
 const pts=[];for(const side of[-1,1])for(const e of[-1,1])for(let k=0;k<13;k++){const a=new T.Vector3(C[0],86+k*3.6,C[1]),b=c0.clone().addScaledVector(u,side*(22+k*13.5)).addScaledVector(n,e*19);b.y=21;pts.push(a.x,a.y,a.z,b.x,b.y,b.z)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 NB.cab=new T.LineSegments(g,new T.LineBasicMaterial({color:0xf4f4f4}));S.add(NB.cab);NB.top=top}
/* ---------- 周邊山脈實際地形（AWS Terrain Tiles 高程，約 250 m 網格，範圍約 55×55 公里）：大屯山、七星山、觀音山、林口台地、南側丘陵 ---------- */
const TER={};
{const HF=TERRAIN_HF;const bin=atob(HF.B),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);const H=new Uint16Array(u8.buffer);
 const[x0,z0]=GEO(HF.la1,HF.lo0),[x1,z1]=GEO(HF.la0,HF.lo1);
 const geo=new T.PlaneGeometry(x1-x0,z1-z0,HF.NX-1,HF.NZ-1);geo.rotateX(-Math.PI/2);
 const p=geo.attributes.position,cols=new Float32Array(p.count*3),c=new T.Color(),cx=(x0+x1)/2,cz=(z0+z1)/2;
 const ramp=[[0,0x7e9a5c],[150,0x5f8148],[450,0x4c6b3d],[800,0x55633f],[1100,0x7a7458]];
 /* 山頂細緻地形 data/peaks.js（Sean 2026/12/23 要求確認山的位置）：250 m 網格會把山頂畫偏 100–200 m、矮 30–50 m，這兩區改用約 90–105 m 網格；粗網格在該區往下壓，邊緣三格漸變接合 */
 const FP=typeof PEAKS_HF!=='undefined'?Object.values(PEAKS_HF):[],inP=(la,lo,m)=>FP.some(q=>la>q.la0+m&&la<q.la1-m&&lo>q.lo0+m&&lo<q.lo1-m);
 const coarse=(la,lo)=>{const u=(lo-HF.lo0)/(HF.lo1-HF.lo0)*(HF.NX-1),v=(HF.la1-la)/(HF.la1-HF.la0)*(HF.NZ-1),i=Math.min(HF.NX-2,u|0),j=Math.min(HF.NZ-2,v|0),a=u-i,b=v-j,g=(x,y)=>H[y*HF.NX+x];return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b};
 const tint=(h,cols,i)=>{let k=0;while(k<ramp.length-2&&h>ramp[k+1][0])k++;const[a0,ca]=ramp[k],[a1,cb]=ramp[k+1];c.set(ca).lerp(new T.Color(cb),Math.max(0,Math.min(1,(h-a0)/(a1-a0)))).convertSRGBToLinear();cols.set([c.r,c.g,c.b],i*3)};
 for(let i=0;i<p.count;i++){let h=H[i];const wx=p.getX(i)+cx,wz=p.getZ(i)+cz;if(h<25||Math.hypot(wx,wz)<2500)h=-8;p.setY(i,inP(HF.la1-(HF.la1-HF.la0)*((i/HF.NX)|0)/(HF.NZ-1),HF.lo0+(HF.lo1-HF.lo0)*(i%HF.NX)/(HF.NX-1),.0032)?Math.max(-8,h-140):h);
   tint(h,cols,i)}
 geo.setAttribute('color',new T.BufferAttribute(cols,3));geo.computeVertexNormals();
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));m.material.__lin=1;m.position.set(cx,0,cz);S.add(m);
 for(const q of FP){const B=atob(q.B),n=q.NX*q.NZ,[X0,Z0]=GEO(q.la1,q.lo0),[X1,Z1]=GEO(q.la0,q.lo1),g=new T.PlaneGeometry(X1-X0,Z1-Z0,q.NX-1,q.NZ-1);g.rotateX(-Math.PI/2);const P=g.attributes.position,cl=new Float32Array(n*3);q.H=new Float32Array(n);
  for(let k=0;k<n;k++){const i=k%q.NX,j=(k/q.NX)|0,f=B.charCodeAt(2*k)+B.charCodeAt(2*k+1)*256,w=Math.min(1,Math.min(i,j,q.NX-1-i,q.NZ-1-j)/3);q.H[k]=f;
   const h=w<1?coarse(q.la1-(q.la1-q.la0)*j/(q.NZ-1),q.lo0+(q.lo1-q.lo0)*i/(q.NX-1))*(1-w)+f*w:f;P.setY(k,h<25?-8:h+1);tint(h,cl,k)}
  g.setAttribute('color',new T.BufferAttribute(cl,3));g.computeVertexNormals();const o=new T.Mesh(g,m.material);o.position.set((X0+X1)/2,0,(Z0+Z1)/2);S.add(o)}
 /* 粗網格畫出來的地面高（跟畫面上的三角形一致；低於 0 表示在平地下、看不到） */
 TER.mesh=(x,z)=>{const u=(x-x0)/(x1-x0)*(HF.NX-1),v=(z-z0)/(z1-z0)*(HF.NZ-1),i=u|0,j=v|0;if(u<0||v<0||i>HF.NX-2||j>HF.NZ-2)return-8;const a=u-i,b=v-j,g=(m,n)=>p.getY(n*HF.NX+m),A=g(i,j),B=g(i,j+1),C=g(i+1,j+1),D=g(i+1,j);return a+b<=1?A+a*(D-A)+b*(B-A):C+(1-a)*(B-C)+(1-b)*(D-C)};
 /* 細網格範圍內的地面高（公尺） */
 TER.at=(x,z)=>{const lo=x/100890+121.4766518,la=25.0342874-z/111320,q=FP.find(q=>la>q.la0&&la<q.la1&&lo>q.lo0&&lo<q.lo1);if(!q)return 0;const u=(lo-q.lo0)/(q.lo1-q.lo0)*(q.NX-1),v=(q.la1-la)/(q.la1-q.la0)*(q.NZ-1),i=Math.min(q.NX-2,u|0),j=Math.min(q.NZ-2,v|0),a=u-i,b=v-j,g=(m,n)=>q.H[n*q.NX+m];return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b+1};
 /* 標籤高度：取細網格 200 m 內最高點 */
 TER.peak=(lat,lon)=>{const[x,z]=GEO(lat,lon),q=FP.find(q=>lat>q.la0&&lat<q.la1&&lon>q.lo0&&lon<q.lo1);if(!q)return[x,coarse(lat,lon),z];let h=0;const i0=Math.round((lon-q.lo0)/(q.lo1-q.lo0)*(q.NX-1)),j0=Math.round((q.la1-lat)/(q.la1-q.la0)*(q.NZ-1));for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)h=Math.max(h,q.H[(j0+b)*q.NX+i0+a]||0);return[x,h,z]}}
/* ---------- 淡江大橋（淡水河口，單塔不對稱斜張橋，主塔 211 m，Zaha Hadid 事務所設計；位置為概略） ---------- */
const TK={};
{const[ax,az]=GEO(25.1786,121.4212),[bx,bz]=GEO(25.1705,121.4128),A=new T.Vector3(ax,0,az),B=new T.Vector3(bx,0,bz),u=B.clone().sub(A).normalize(),n=new T.Vector3(-u.z,0,u.x);
 const tM=new T.MeshStandardMaterial({color:0xf0f0ee,roughness:.4,emissive:0xffffff,emissiveIntensity:0});nightMats.push(tM);
 const L=A.distanceTo(B),py=A.clone().addScaledVector(u,175);
 const d=new T.Mesh(new T.BoxGeometry(L,2.5,24),tM);d.position.copy(A).add(B).multiplyScalar(.5).setY(22);d.rotation.y=-Math.atan2(u.z,u.x);S.add(d);
 for(const s of[-1,1]){const m=new T.Mesh(new T.CylinderGeometry(1.5,5,211,6),tM);m.position.copy(py).addScaledVector(n,s*4).setY(105);m.rotation.set(0,0,0);m.rotateOnWorldAxis(n,s*0.02);S.add(m)}
 TK.c=py;TK.u=u}
/* ---------- 夜間燈光：101 依星期換色（一紅、二橙、三黃、四綠、五藍、六靛、日紫），雙星為示意 ---------- */
const NL=new T.Group();NL.visible=false;S.add(NL);NP.reg(i=>NL.traverse(m=>{if(m!==NL)m.visible=i===0}));
{const wm=new T.LineBasicMaterial({color:0xfff2d8,fog:false});
 /* 101 周圍的光暈（霧氣散射），顏色跟著當天燈光 */
 {const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.scale(1,2);const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(.45,'rgba(255,255,255,.16)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);
  const h=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),color:DAY101,transparent:true,opacity:.3,depthWrite:false,fog:false,blending:T.AdditiveBlending}));h.scale.set(300,620,1);h.position.set(T101[0],275,T101[1]);NL.add(h)}
 [[TWX[0],360],[TWX[1],280]].forEach(([w,H])=>{const n=w.r.length/2,rg=(y,k,m)=>{const p=[];for(let i=0;i<=n;i++){const j=i%n;p.push(new T.Vector3(w.c[0]+(w.r[2*j]-w.c[0])*k+0,y,w.c[1]+(w.r[2*j+1]-w.c[1])*k))}NL.add(new T.Line(new T.BufferGeometry().setFromPoints(p),m))};
   for(const y of[H-11,H-6])rg(y,w.k(y)*1.012,wm);rg(H+.5,w.k(H)*.985,new T.LineBasicMaterial({color:0xbfe6ff,fog:false}))});
 }
/* ---------- 煙火模擬：台北 101、大稻埕、淡江大橋（依實際位置與高度；地形與建物會遮擋） ---------- */
const FW={on:false,pool:[],shows:[],t101:0};
/* 粒子在 GPU 上依時間計算位置（含拖尾、空氣阻力、重力、閃爍），CPU 每幀只更新幾個 uniform；粒子數依裝置分級 */
{const N=LITE?70:IOS?120:190,K=LITE?3:IOS?5:7,NV=N*K,aD=new Float32Array(NV*3),aQ=new Float32Array(NV*3);
 for(let i=0;i<N;i++){const z=Math.random()*2-1,a=Math.random()*Math.PI*2,r=Math.sqrt(1-z*z),s=.78+Math.random()*.22,q0=Math.random(),q1=Math.random();
  for(let k=0;k<K;k++){const v=i*K+k;aD.set([r*Math.cos(a)*s,z*s,r*Math.sin(a)*s],v*3);aQ.set([q0,q1,k/K],v*3)}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(new Float32Array(NV*3),3));G.setAttribute('aD',new T.BufferAttribute(aD,3));G.setAttribute('aQ',new T.BufferAttribute(aQ,3));
 const VS=`#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec3 aD;attribute vec3 aQ;uniform vec3 uC,uAx,uCol,uCol2;uniform float uT,uR,uLife,uMode,uSz,uScale,uMin;varying vec3 vC;varying float vA;
vec3 sh(vec3 d,float t,float k,float vt,float tau){return uC+d*uR*(1.-exp(-k*t))-vec3(0.,vt*(t-tau*(1.-exp(-t/tau))),0.);}
void main(){float m=uMode,q0=aQ.x,q1=aQ.y,kk=m>7.5?fract(aQ.x*7.3+aQ.z):aQ.z,lag=m<.5?.11:m<1.5?.32:m<2.5?.9:m<3.5?.13:m<4.5?.22:m<5.5?.5:m<6.5?.0:m<7.5?.62:.85,t=uT-kk*lag,li=uLife*(.72+.32*q0);
 vec3 p;float a=1.;vec3 col=mix(uCol,uCol2,step(.5,q1));
 if(m<1.5){p=sh(aD,t,2.7,9.,1.1);}                                   /* 0 牡丹 1 菊花（長拖尾） */
 else if(m<2.5){p=sh(aD*vec3(1.,.75,1.),t,3.4,7.,.75);a=.75;}         /* 2 柳樹（金色下垂） */
 else if(m<3.5){float an=atan(aD.z,aD.x);vec3 d=vec3(cos(an),sin(an)*cos(uAx.x),sin(an)*sin(uAx.x))*(.92+.08*q0);p=sh(d,t,2.9,8.,1.1);}  /* 3 環 */
 else if(m<4.5){float s=clamp(t*1.3-q0*.9,0.,1.2);p=uC+(uAx+aD*.12)*uR*s-vec3(0.,6.*s*s,0.);a=.85;}  /* 4 外牆噴射彗星 */
 else if(m<5.5){float tt=max(0.,t-q1*1.2);p=uC+uAx*(q0-.5)*uR+aD*1.5-vec3(0.,4.5*tt*tt,0.);a=.8*(.7+.3*sin(t*40.+q0*30.));} /* 5 瀑布 */
 else if(m>7.5){   /* 8 彗星：一道亮線斜射，後面拖火花（照 2013 年大稻埕實景照） */
  float s=max(0.,t),g=1.-exp(-1.5*s),v=q0*q0;vec3 h=uC+uAx*uR*1.25*g-vec3(0.,5.*s*s,0.);p=h+aD*(.8+v*5.)*min(1.,s)-vec3(0.,v*3.*s,0.);a=.55*exp(-v*1.2)*(1.-kk*.3);}
 else if(m>6.5){   /* 7 扇形：從每節斗口向外張開的一束束彗星，先直後彎（照 2023、2026 跨年實景照） */
  float st=floor(q0*11.),e=mix(-.12,1.28,(st+.5)/11.)+(aD.y)*.05,sp=mix(-.95,.95,fract(st*.618+.31))+aD.x*.06;vec3 o=normalize(vec3(uAx.x,0.,uAx.z)),n=vec3(-o.z,0.,o.x);
  vec3 d=normalize(o*cos(e)*cos(sp)+n*sin(sp)*(.45+.55*cos(e))+vec3(0.,sin(e),0.));float tt=max(0.,t-q1*.5),go=1.-exp(-1.9*tt);p=uC+d*uR*(.72+.38*fract(st*.37))*go-vec3(0.,5.*tt*tt*(.5+cos(e)),0.);if(t<q1*.5)t=-1.;
  col=mix(vec3(1.,.55,.2),mix(uCol,uCol2,step(.5,fract(st*.5))),smoothstep(.05,.45,go));a=.9;}
 else{float te=max(0.,uT-q1*.75),u=clamp(te/uLife,0.,1.);vec3 h=vec3(uC.x,uAx.y+(uC.y-uAx.y)*(1.-(1.-u)*(1.-u)),uC.z);float dt=uT-te;p=h+aD*2.*dt-vec3(0.,3.*dt*dt,0.);a=exp(-dt*4.)*(q1<.03?3.:1.);col=vec3(1.,.72,.38);li=uLife+.4;} /* 6 升空 */
 if(t<0.||t>li){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;vA=0.;return;}
 float f=1.-smoothstep(.55*li,li,t);a*=f*min(1.,t/.04+.2);
 if(m>.5&&m<2.5&&t>.6*li)a*=step(.45,fract(sin(dot(vec2(q0,floor(t*14.)),vec2(12.99,78.23)))*43758.5))*1.6;  /* 末段閃爍 */
 col=mix(vec3(1.,.97,.9),col,smoothstep(.0,.35,t));col=mix(col,vec3(1.,.42,.12)*.9,kk*.55);a*=pow(1.-kk,1.4);
 vC=col;vA=a;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 float px=uSz*(1.-.5*kk)*(t<.12&&kk<.01?1.8:1.)*uScale/-mv.z;gl_PointSize=max(uMin,px);vA*=clamp(px/uMin,.3,1.)*(m>6.5?clamp(1500./-mv.z,.22,1.):clamp(1500./-mv.z,.1,1.));   /* 遠看時點被放大到最小尺寸，亮度要跟著降，不然整片過曝 */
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
 FW.puff=(x,y,z,R,col,tint)=>{for(const smoke of[false,true]){const f=FW.fx.find(f=>f.smoke===smoke&&f.t>=f.life);if(!f)continue;f.t=0;f.life=smoke?9:.22;f.R=R;f.s.position.set(x,y,z);f.s.visible=true;if(!smoke)f.s.material.color.copy(col).lerp(new T.Color(1,1,1),.6);else{f.c0=(f.c0||new T.Color()).copy(col).multiplyScalar(tint||.12).lerp(new T.Color(0x3a3f4a),.35)}}};
}
const FWPAL=[0xff3b2f,0x2fff6a,0x4f7dff,0xffc65a,0xf4f6ff,0xc46bff,0xff8a2a,0x29e6ff,0xff5fb0].map(c=>new T.Color(c).convertSRGBToLinear());
const FWMODES={burst:0,chrys:1,willow:2,ring:3,jet:4,fall:5,rise:6,fan:7,comet:8};
// mode: burst 牡丹／chrys 菊花／willow 柳／ring 環／jet 外牆噴射／fall 金色瀑布／rise 升空軌跡（結束時接 o.then）
FW.spawn=(x,y,z,R,o={})=>{const b=FW.pool.find(b=>b.t>=b.life+1);if(!b)return;const u=b.u;b.R=R;b.t=0;b.p.visible=true;b.mode=o.mode||'burst';b.then=o.then;
  b.life=o.life||({chrys:3.2,willow:4.6,ring:2.8,rise:1.6}[b.mode]||2.6);u.uLife.value=b.life;u.uMode.value=FWMODES[b.mode];u.uC.value.set(x,y,z);u.uR.value=R;
  const ax=o.ax||[b.mode==='ring'?Math.random()*1.2+.2:1,o.y0||0,0];u.uAx.value.set(...ax);
  const pick=()=>FWPAL[Math.floor(Math.random()*FWPAL.length)];
  if(o.col!=null)u.uCol.value.set(o.col).convertSRGBToLinear();else u.uCol.value.copy(pick());
  if(o.col2!=null)u.uCol2.value.set(o.col2).convertSRGBToLinear();else if(o.col==null&&Math.random()<.35)u.uCol2.value.copy(pick());else u.uCol2.value.copy(u.uCol.value);
  if(b.mode==='willow')u.uCol.value.set(0xffb347).convertSRGBToLinear(),u.uCol2.value.copy(u.uCol.value);
  u.uSz.value=Math.max(5,Math.hypot(x-cam.position.x,z-cam.position.z)*(b.mode==='fan'?.0008:.0018))*(o.sz||R/60);
  if(o.flash!==false&&b.mode<'s'&&b.mode!=='jet'&&b.mode!=='fall'&&b.mode!=='fan'&&b.mode!=='comet'&&FW.puff)FW.puff(x,y,z,R,u.uCol.value)};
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
 const fanSec=(i,col,col2,R=62,cor=true)=>{const c=new T.Color(col).convertSRGBToLinear();for(const[a,b]of FACES)FW.spawn(X()+a*28,secY(i),Z()+b*28,R,{mode:'fan',ax:[a,0,b],col,col2,life:2.5,sz:.8});if(cor)for(const[a,b]of corners)FW.spawn(X()+a*26,secY(i),Z()+b*26,R*1.15,{mode:'fan',ax:[a*.7,0,b*.7],col,col2,life:2.5,sz:.8});const f=FACES[i%4];FW.puff(X()+f[0]*34,secY(i)+12,Z()+f[1]*34,52,c,.5)};
 const fallSec=(i,col)=>{for(const[sx,sz]of corners)FW.spawn(X()+sx*27,secY(i),Z()+sz*27,58,{mode:'fall',ax:sx*sz>0?[0,0,-sz]:[-sx,0,0],col,life:3.4,sz:.7})};
 const burstSec=(i,col,R,mode)=>{for(const[sx,sz]of corners)FW.spawn(X()+sx*(36+Math.random()*10),secY(i)+Math.random()*10,Z()+sz*(36+Math.random()*10),R||28,{col,sz:.8,mode:mode||(Math.random()<.5?'chrys':'burst')})};
 // 倒數與年份：101 外牆 LED 字幕
 const txt=(s)=>{const cv=document.createElement('canvas');cv.width=256;cv.height=128;const x=cv.getContext('2d');x.font='900 96px "Noto Sans TC",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.shadowColor='#ffd27a';x.shadowBlur=18;x.fillText(s,128,68);return new T.CanvasTexture(cv)};
 FW.sign=new T.Sprite(new T.SpriteMaterial({map:txt(''),fog:false,transparent:true,depthWrite:false}));FW.sign.scale.set(64,32,1);FW.sign.visible=false;S.add(FW.sign);
 const setSign=s=>{FW.sign.material.map.dispose();FW.sign.material.map=txt(s);FW.sign.visible=!!s};
 const yr=String(new Date(Date.now()+8*3600e3).getUTCFullYear()+1);
 // 101 跨年煙火節目（循環 52 秒）：倒數 10→1 → 由下而上逐節張開扇形 → 單雙節輪流 → 金色瀑布＋年份 → 花彈 → 全塔齊放與尖塔壓軸
 const EV=[];
 for(let k=0;k<10;k++)EV.push([k,()=>setSign(String(10-k))]);
 EV.push([10,()=>setSign('')]);
 /* 第一段：由下往上，一節一節張開（白金） */
 for(let i=0;i<8;i++)EV.push([10+i*.55,()=>fanSec(i,i%2?SILV:0xffe0b8,GOLD)]);
 /* 第二段：單數節、雙數節輪流，紅、粉、藍、綠 */
 [[0xff4a5a,0xffb0c0],[0x5a8dff,0xe8f0ff],[0xff66c0,0xffe0f0],[0x39e0a0,0xeafff4]].forEach(([a,b],k)=>{EV.push([16+k*1.7,()=>{for(let i=k%2;i<8;i+=2)fanSec(i,a,b,66,false)}])});
 /* 第三段：由上往下收，再全塔金色瀑布 */
 for(let i=7;i>=0;i--)EV.push([23+(7-i)*.32,()=>fanSec(i,GOLD,0xfff1d0,58,i%2===0)]);
 for(let k=0;k<4;k++)EV.push([27+k*1.2,()=>{for(let i=0;i<8;i++)fallSec(i,GOLD)}]);
 EV.push([28,()=>setSign(yr)]);
 /* 第四段：扇形配花彈 */
 for(let k=0;k<9;k++)EV.push([32+k*.72,()=>{const i=k*3%8;fanSec(i,k%2?0xff5a6e:SILV,k%2?0xffd0b0:0xbfd4ff,70,false);burstSec((i+4)%8,null,30)}]);
 for(let k=0;k<6;k++)EV.push([38.5+k*.35,()=>{for(let j=0;j<3;j++)FW.spawn(X()+(Math.random()-.5)*40,470+Math.random()*80,Z()+(Math.random()-.5)*40,70+Math.random()*30,{col:[GOLD,SILV,null][j],sz:1.1,mode:['willow','chrys','ring'][j]})}]);
 /* 壓軸：全塔同時張開＋塔頂金柳 */
 EV.push([40.8,()=>{for(let i=0;i<8;i++)fanSec(i,0xfff4e6,0xffc0d0,72,false)}]);
 EV.push([41.2,()=>{for(let j=0;j<4;j++)FW.spawn(X()+(Math.random()-.5)*60,500+Math.random()*60,Z()+(Math.random()-.5)*60,95,{mode:'willow',sz:1.2})}]);
 EV.push([42.6,()=>{for(let i=0;i<8;i++)fanSec(i,SILV,GOLD,76,false)}]);
 EV.push([45,()=>setSign('')]);
 EV.sort((a,b)=>a[0]-b[0]);FW.LEN=52;FW.EV=EV;
 FW.tick=dt=>{if(FW.on){for(const s of FW.shows){s.acc=(s.acc||0)+dt*s.rate;while(s.acc>1){s.acc-=1;const q=s.pick();FW.shell(...q,{mode:RIVER[Math.floor(Math.random()*RIVER.length)]})}}
     {const a0=FW.tD;FW.tD=(FW.tD+dt)%FW.LEND;const a1=FW.tD;for(const[a,f]of FW.EVD)if(a1>=a0?(a>a0&&a<=a1):(a>a0||a<=a1))f()}
     const t0=FW.t101;FW.t101=(FW.t101+dt)%FW.LEN;const t1=FW.t101;for(const[a,f]of FW.EV)if(t1>=t0?(a>t0&&a<=t1):(a>t0||a<=t1))f();
     const d=Math.hypot(T101[0]-cam.position.x,T101[1]-cam.position.z);FW.sign.position.set(T101[0]+(cam.position.x-T101[0])/d*31,302,T101[1]+(cam.position.z-T101[1])/d*31);FW.sign.scale.set(46,23,1)}
   else if(FW.sign.visible)FW.sign.visible=false;
   const sc=R.getPixelRatio()*R.domElement.clientHeight/2/Math.tan(cam.fov*Math.PI/360)*(cam.zoom||1),mn=1.3*R.getPixelRatio();
   for(const b of FW.pool){if(b.t>=b.life+1){b.p.visible=false;continue}b.t+=dt;if(b.then&&b.t>=b.life){const f=b.then;b.then=null;f()}b.u.uT.value=b.t;b.u.uScale.value=sc;b.u.uMin.value=mn}
   if(FW.fx)for(const f of FW.fx){if(f.t>=f.life){f.s.visible=false;continue}f.t+=dt;const k=f.t/f.life,d=Math.hypot(f.s.position.x-cam.position.x,f.s.position.z-cam.position.z);
     if(f.smoke){f.s.scale.setScalar(f.R*(1.1+1.4*k));f.s.position.y+=dt*1.5;f.s.position.x+=dt*5;f.s.material.color.setRGB(.045,.05,.065);if(f.c0){const w=Math.exp(-f.t*.9);f.s.material.color.lerp(f.c0,w)}f.s.material.opacity=.32*Math.sin(Math.PI*Math.min(1,k*1.15))}
     else{f.s.scale.setScalar(Math.max(f.R*1.6,d*.03));f.s.material.opacity=(1-k)*(1-k)*.85}}}}
/* ---------- 車流（文化路／華江橋、台64） ---------- */
const PATHS=[mkPath(ROADS[0].p),mkPath(ROADS.find(r=>r.name==='台64').p)];
const cars=[];
{const ext=(pts,d)=>{const g=new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))),{depth:d,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:2});g.translate(0,0,-d/2);return g};
 const SEDAN={body:ext([[-2.25,.32],[2.25,.32],[2.3,.62],[2.15,.82],[1.0,.92],[.45,1.38],[-1.05,1.42],[-1.75,.98],[-2.3,.9]],1.66),
   glass:ext([[.92,.95],[.42,1.33],[-1.0,1.37],[-1.62,1.0]],1.7),wx:[1.45,-1.45],r:.33};
 const SUV={body:ext([[-2.3,.38],[2.3,.38],[2.35,.75],[2.1,1.0],[1.3,1.1],[.9,1.68],[-2.2,1.72],[-2.35,1.0]],1.78),
   glass:ext([[1.22,1.12],[.86,1.6],[-2.1,1.63],[-2.2,1.12]],1.82),wx:[1.5,-1.5],r:.38};
 const BUS={body:new T.BoxGeometry(11,2.7,2.5).translate(0,1.75,0),glass:new T.BoxGeometry(10.6,.9,2.56).translate(.1,2.35,0),wx:[3.6,-3.4],r:.5};
 const tire=new T.CylinderGeometry(1,1,.28,16).rotateX(Math.PI/2),rim=new T.CylinderGeometry(.6,.6,.3,10).rotateX(Math.PI/2);
 const tM=new T.MeshStandardMaterial({color:0x151515,roughness:.9}),rM=new T.MeshStandardMaterial({color:0xb8bcc0,metalness:.9,roughness:.3}),
   gM=new T.MeshStandardMaterial({color:0x1a2430,roughness:.05,metalness:.8}),hM=new T.MeshStandardMaterial({color:0xfff6e0,emissive:0xfff2cc,emissiveIntensity:0}),
   rlM=new T.MeshStandardMaterial({color:0xaa1010,emissive:0xff2020,emissiveIntensity:0});
 const lamp=new T.BoxGeometry(.08,.14,.42);
 const cols=[0xf2f2f0,0x1d1f22,0xa9aeb3,0x7d1414,0x1c355e,0x5a6168,0xd9d5cc,0x2f4a3a];
 const bodyMats=cols.map(c=>new T.MeshPhysicalMaterial({color:c,roughness:.3,metalness:.25,clearcoat:1,clearcoatRoughness:.1})),busMat=new T.MeshStandardMaterial({color:0x2a6fb0,roughness:.4,metalness:.3});
 function car(i){const K=i%11===0?BUS:(i%3===0?SUV:SEDAN),g=new T.Group(),half=K===BUS?1.25:(K===SUV?.89:.83);
  const b=new T.Mesh(K.body,K===BUS?busMat:bodyMats[i%cols.length]);b.castShadow=true;g.add(b);g.add(new T.Mesh(K.glass,gM));
  for(const x of K.wx)for(const z of[-half,half]){const t=new T.Mesh(tire,tM);t.scale.set(K.r,K.r,1);t.position.set(x,K.r,z);g.add(t);const r=new T.Mesh(rim,rM);r.scale.set(K.r,K.r,1);r.position.set(x,K.r,z);g.add(r)}
  const L=K===BUS?5.5:(K===SUV?2.38:2.33),hy=K===BUS?.9:(K===SUV?.82:.66);
  for(const z of[-half+.3,half-.3]){const h=new T.Mesh(lamp,hM);h.position.set(L,hy,z);g.add(h);const r=new T.Mesh(lamp,rlM);r.position.set(-L,hy,z);g.add(r)}
  return g}
 nightMats.push(hM,rlM);
 for(let i=0;i<64;i++){const pth=PATHS[i<42?0:1],dir=i%2?1:-1,lane=(pth===PATHS[1]?[3.6,7.4,10.8][i%3]*.8:(dir*window.__WPS.sg>0?[2.1,5.1,8.1,11.1][(i>>1)%4]:[2.6,6.6,10.7][(i>>1)%3])),m=car(i);
  S.add(m);cars.push({m,pth,dir,off:dir*lane,s:rnd()*pth.L,v:(i%11===0?8:10)+rnd()*6})}
 }
const lampMat=new T.MeshBasicMaterial({color:0xffe2a8});
let lamps;
{const g=new T.SphereGeometry(.7,6,4),im=new T.InstancedMesh(g,lampMat,900),o=new T.Object3D();let i=0;
 for(const R of ROADS)for(const s of[-1,1]){const pp=mkPath(R.p);for(let t=0;t<pp.L&&i<900;t+=34){const q=at(pp,t,s*(R.w/2+.5));o.position.set(q.x,q.y+(q.up?8:9),q.z);o.updateMatrix();im.setMatrixAt(i++,o.matrix)}}
 im.count=i;im.visible=false;S.add(im);lamps=im}

const YB=new T.Group(),YBP=[];YB.visible=false;   /* Sean 2026/12/22：YouBike 預設關閉 */S.add(YB);
{const yel=new T.MeshStandardMaterial({color:0xf5b400,roughness:.5,emissive:0xf5b400,emissiveIntensity:0}),
   gry=new T.MeshStandardMaterial({color:0x9aa0a6,roughness:.5,metalness:.4}),
   halo=new T.MeshBasicMaterial({color:0xf5b400,transparent:true,opacity:.35,depthWrite:false}),
   hNew=new T.MeshBasicMaterial({color:0x35c46a,transparent:true,opacity:.4,depthWrite:false});
 nightMats.push(yel);
 const postG=new T.BoxGeometry(.12,.9,.25),N=YBS.reduce((a,s)=>a+Math.min(s[3],40),0),pi=new T.InstancedMesh(postG,gry,N),o=new T.Object3D();let k=0;
 // 站點座標多半落在路口中心：推到最近道路的人行道上，柱列與道路平行
 const snap=(x,z)=>{let best=null;for(const R of ROADS){for(let i=0;i<R.p.length-1;i++){const a=R.p[i],b=R.p[i+1];if(a[1]>.5||b[1]>.5)continue;const dx=b[0]-a[0],dz=b[2]-a[2],L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/L2)),px=a[0]+dx*t,pz=a[2]+dz*t,dd=Math.hypot(x-px,z-pz);
   if(!best||dd-R.w/2<best.e)best={e:dd-R.w/2,px,pz,dx,dz,w:R.w}}}
  if(!best||best.e>4)return[x,z,Math.atan2(x,z)];const L=Math.hypot(best.dx,best.dz),nx=-best.dz/L,nz=best.dx/L;let sg=Math.sign((x-best.px)*nx+(z-best.pz)*nz);
  if(Math.hypot(x-best.px,z-best.pz)<1.5)sg=Math.sign((SITE.x-best.px)*nx+(SITE.z-best.pz)*nz)||1;const o=best.w/2+4.5;return[best.px+nx*o*sg,best.pz+nz*o*sg,-Math.atan2(best.dz,best.dx)]};
 for(const[n,la,lo,c,d]of YBS){const[x0,z0]=GEO(la,lo),[x,z,ry]=snap(x0,z0);YBP.push([x,z]);const isNew=d>='2025',m=Math.min(c,40),L=m*.42;
  const st=new T.Group();st.position.set(x,0,z);st.rotation.y=ry;YB.add(st);
  const hr=new T.Mesh(new T.CircleGeometry(7,32),isNew?hNew:halo);hr.rotation.x=-Math.PI/2;hr.position.y=.3;hr.renderOrder=2;st.add(hr);
  const base=new T.Mesh(new T.BoxGeometry(L,.08,.5),gry);base.position.y=.04;st.add(base);
  for(let i=0;i<m;i++){o.position.set(x,0,z);o.rotation.set(0,ry,0);o.translateX(-L/2+.21+i*.42);o.translateY(.45);o.updateMatrix();pi.setMatrixAt(k++,o.matrix)}
  const pole=new T.Mesh(new T.CylinderGeometry(.08,.08,4.2,8),gry);pole.position.set(-L/2-.8,2.1,0);st.add(pole);
  const sg=new T.Mesh(new T.BoxGeometry(1.4,1,.12),yel);sg.position.set(-L/2-.8,3.9,0);st.add(sg)}
 pi.count=k;YB.add(pi)}
