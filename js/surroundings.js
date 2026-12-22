// 周邊建物、雙北地標、學校捷運、行道樹、新北大橋、地形網格、淡江大橋、遠景夜景、煙火、車流與 YouBike 站體
/* ---------- 周邊建物 ---------- */
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function segDist(x,z,a,b){const dx=b[0]-a[0],dz=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-dx*t,z-a[2]-dz*t)}
const nearRoad=(x,z,r)=>ROADS.some(R=>{for(let i=0;i<R.p.length-1;i++)if(segDist(x,z,R.p[i],R.p[i+1])<R.w/2+r)return true;return false});
const SCHOOLS=[{n:'江翠國小',c:P(373,573)},{n:'文聖國小',c:P(555,745)}];
const blocked=(x,z,r)=>{
  if(Math.hypot(x-SITE.x,z-SITE.z)<60+r)return true;
  if(SCHOOLS.some(s=>Math.hypot(x-s.c[0],z-s.c[1])<85+r))return true;
  for(const[dx,dz]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]]){if(inPoly(x+dx,z+dz,WATER)||GREENS.some(g=>inPoly(x+dx,z+dz,g)))return true}
  return nearRoad(x,z,r*.8);
};
/* ---------- 江翠北側重劃區建案（data/jiangcui.js）：分三級
   ① 有外觀圖的（js/facades.js）：照真實顏色、直柱、陽台、頂部造型；② 500 m 內沒查到圖的：中性色＋窗格；③ 更遠的：只留輪廓、不畫窗。
   未完工的可在工具選單關掉；沒有外觀圖的未完工案維持半透明淺藍 ---------- */
const JN=(()=>{const D=typeof JNDATA!=='undefined'?JNDATA:{P:[],B:[]},out={labels:[],done:new T.Group(),todo:new T.Group()};S.add(out.done,out.todo);
 const D8=D.P.findIndex(p=>p[0]==='帝景8號都更案');out.d8={solid:new T.Group(),dash:new T.Group(),old:new T.Group()};out.d8.dash.visible=false;out.todo.add(out.d8.solid,out.d8.dash);
 const isTodo=st=>st!=='已完工';let js=11;const jr=()=>(js=(js*16807)%2147483647)/2147483647;   /* 自己的亂數，不影響周邊建物的排列 */
 const bays=4,BW=3.6,tex={};
 const facTex=(c0,c1,gl)=>{const k=c0+'|'+c1+'|'+gl;if(tex[k])return tex[k];const N=64*bays,cv=document.createElement('canvas'),ce=document.createElement('canvas');cv.width=cv.height=ce.width=ce.height=N;const g=cv.getContext('2d'),e=ce.getContext('2d');
   g.fillStyle=c0;g.fillRect(0,0,N,N);e.fillStyle='#000';e.fillRect(0,0,N,N);
   for(let i=0;i<bays;i++)for(let j=0;j<bays;j++){const x=i*64,y=j*64;g.fillStyle=c1;g.fillRect(x+6,y+46,52,14);g.fillStyle=gl||'#2e3a45';g.fillRect(x+8,y+8,48,36);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+8,y+8,48,5);
    if(jr()<.45){e.fillStyle=jr()<.7?'#ffd9a0':'#fff2d8';e.fillRect(x+8,y+8,48,36)}}
   const t=new T.CanvasTexture(cv),te=new T.CanvasTexture(ce);for(const x of[t,te]){x.wrapS=x.wrapT=T.RepeatWrapping;x.encoding=T.sRGBEncoding}t.anisotropy=4;return tex[k]=[t,te]};
 /* 輪廓擠出：側牆（UV 依周長與樓高，貼圖一格＝4 開間×4 層）＋屋頂 */
 const prism=(f,h,fh,pos,nor,uv,col,c,rc)=>{const n=f.length/2;let cx=0,cz=0;for(let i=0;i<n;i++){cx+=f[2*i];cz+=f[2*i+1]}cx/=n;cz/=n;let per=0;
   const tri=(a,b,cc,N,ua,ub,uc)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=cc[0]-a[0],vy=cc[1]-a[1],vz=cc[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
     const ok=nx*N[0]+ny*N[1]+nz*N[2]>=0,P3=ok?[a,b,cc]:[a,cc,b],U=ok?[ua,ub,uc]:[ua,uc,ub];for(let k=0;k<3;k++){pos.push(...P3[k]);nor.push(...N);if(uv)uv.push(...U[k]);if(col)col.push(c.r,c.g,c.b)}};
   for(let i=0;i<n;i++){const x0=f[2*i],z0=f[2*i+1],x1=f[(2*i+2)%(2*n)],z1=f[(2*i+3)%(2*n)],L=Math.hypot(x1-x0,z1-z0);if(L<.01)continue;let nx=(z1-z0)/L,nz=-(x1-x0)/L;if(nx*((x0+x1)/2-cx)+nz*((z0+z1)/2-cz)<0){nx=-nx;nz=-nz}
    const u0=per/(BW*bays),u1=(per+L)/(BW*bays),v1=h/(fh*bays),N=[nx,0,nz];per+=L;
    tri([x0,0,z0],[x1,0,z1],[x1,h,z1],N,[u0,0],[u1,0],[u1,v1]);tri([x0,0,z0],[x1,h,z1],[x0,h,z0],N,[u0,0],[u1,v1],[u0,v1])}
   if(rc)c=rc;
   const ctr=[];for(let i=0;i<n;i++)ctr.push(new T.Vector2(f[2*i],f[2*i+1]));for(const t of T.ShapeUtils.triangulateShape(ctr,[]))tri([ctr[t[0]].x,h,ctr[t[0]].y],[ctr[t[1]].x,h,ctr[t[1]].y],[ctr[t[2]].x,h,ctr[t[2]].y],[0,1,0],[0,0],[0,0],[0,0])};
 const mk=(pos,nor,uv,col)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));return g};
 const todoMat=fresnelGlass(new T.MeshStandardMaterial({color:0xcfe0ee,transparent:true,opacity:.55,roughness:.2,metalness:.1,depthWrite:false}),{refl:.5,edge:.4});
 const plain=()=>[[],[],[]],simple={done:plain(),todo:plain()},glassy=plain(),det={done:{pos:[],nor:[],col:[]},todo:{pos:[],nor:[],col:[]}},tall={},mats={},kth={};out.seen=[];
 const winMat=(c0,c1,gl)=>{const k=c0+c1+gl;if(mats[k])return mats[k];const[t,te]=facTex(c0,c1,gl),m=new T.MeshStandardMaterial({map:t,emissiveMap:te,emissive:0xffffff,emissiveIntensity:0,roughness:.7});nightMats.push(m);return mats[k]=m};
 /* 帝景 8 號的虛線模式（Sean 2026/12/23）：輪廓、每 5 層一圈、屋突，都畫成虛線，不擋視線 */
 const d8dash=(f,h)=>{const n=f.length/2,v=[],seg=(a,b)=>v.push(...a,...b),ring=(q,y)=>{for(let i=0;i<n;i++){const j=(i+1)%n;seg([q[2*i],y,q[2*i+1]],[q[2*j],y,q[2*j+1]])}},post=(q,a,b)=>{for(let i=0;i<n;i++)seg([q[2*i],a,q[2*i+1]],[q[2*i],b,q[2*i+1]])},g=JNF.scale(f,.45);
   post(f,.2,h);ring(f,.2);for(let k=1;k<5;k++)ring(f,h*k/5);ring(f,h);post(g,h,h+9);ring(g,h+9);
   const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(v,3));const l=new T.LineSegments(G,new T.LineDashedMaterial({color:0xc8452e,dashSize:1.6,gapSize:1.2}));l.computeLineDistances();out.d8.dash.add(l)};
 D.B.forEach(([pi,h,fh,f])=>{const p=D.P[pi],[name,st,yr,lod,cols]=p,td=isTodo(st),g=td?'todo':'done',[cx,cz]=JNF.cent(f),d=Math.hypot(cx-SITE.x,cz-SITE.z),k=kth[pi]=(kth[pi]===undefined?0:kth[pi]+1),sty=d<700?JNF.get(name,k):null;
   if(!tall[pi]||tall[pi][1]<h)tall[pi]=[cx,h,cz];
   if(pi===D8){d8dash(f,h);out.seen[pi]=1;return}   /* 實體模型在 js/dijing8.js */
   if(sty||(!td&&d<500)){const pos=[],nor=[],uv=[];prism(f,h,fh,pos,nor,uv);if(sty)JNF.build(det[g],f,h,fh,sty);else JNF.build(det[g],f,h,fh,{c:'#c9c4ba',crown:['house','#c9c4ba',4]});
     const o=new T.Mesh(mk(pos,nor,uv),sty?winMat(sty.c,sty.sp,sty.g):winMat('#d3cec4','#aaa59b','#46525d'));o.castShadow=o.receiveShadow=true;out[g].add(o);out.seen[pi]=1}
   else if(td&&!cols){prism(f,h,fh,glassy[0],glassy[1],null)}
   else{const c=new T.Color(cols?cols[0]:'#cfcbc3').convertSRGBToLinear();prism(f,h,fh,simple[g][0],simple[g][1],null,simple[g][2],c)}});
 for(const g of['done','todo']){const s=simple[g],q=det[g],vm=new T.MeshStandardMaterial({vertexColors:true,roughness:.8});if(s[0].length){const o=new T.Mesh(mk(s[0],s[1],null,s[2]),vm);o.receiveShadow=true;out[g].add(o)}
   if(q.pos.length){const o=new T.Mesh(mk(q.pos,q.nor,null,q.col),vm);o.castShadow=o.receiveShadow=true;out[g].add(o)}}
 if(glassy[0].length)out.todo.add(new T.Mesh(mk(glassy[0],glassy[1],null),todoMat));
 const ALIAS={'久泰宸品':'久泰宸品（即將完工）'};   /* Sean 2026/12/23 現場所見；建商進度頁 2026/5 為 75% */
 /* 標籤：細緻的已完工建案標名稱；未完工全部標「名稱（狀態 年）」 */
 D.P.forEach(([name,st,yr,lod],i)=>{const t=tall[i];if(!t)return;const td=isTodo(st);if(!td&&lod!=='fine'&&!out.seen[i])return;out.labels.push([td?`${name}（${st}${yr?' '+yr:''}）`:ALIAS[name]||name,td?'jn':'jnb',[t[0],t[1]+4,t[2]],td?2600:1600])});
 out.prism=prism;out.mk=mk;out.facTex=facTex;
 out.hit=(x,z,r)=>D.B.some(([,,,f])=>{let cx=0,cz=0,R=0;const n=f.length/2;for(let i=0;i<n;i++){cx+=f[2*i];cz+=f[2*i+1]}cx/=n;cz/=n;for(let i=0;i<n;i++)R=Math.max(R,Math.hypot(f[2*i]-cx,f[2*i+1]-cz));return Math.hypot(x-cx,z-cz)<R+r+4});
 return out})();
const ANG=-Math.atan2(RD[1],RD[0]);
/* 夜景時把不發光的面（地面、遠處樓房）調暗：借用 nightMats 的開關 */
const dimN=(m,k)=>{const c=m.color.clone();let e=0;nightMats.push({get emissiveIntensity(){return e},set emissiveIntensity(v){e=v;m.color.copy(c).multiplyScalar(1-(1-k)*Math.min(1,v/.75))}})};
/* ---------- 周邊一般建物（data/city.js）：實際輪廓＋樓層。560 m 內：窗格貼圖合成兩個網格，外牆顏色查不到，用一般住宅常見的米、灰、磚色示意；
   更遠：單色方塊（一次繪製），不畫窗，夜景改用燈點 ---------- */
{const D=typeof CITYDATA!=='undefined'?CITYDATA:{N:[],F:[]};let cs=5;const cr=()=>(cs=(cs*16807)%2147483647)/2147483647,lin=h=>new T.Color(h).convertSRGBToLinear();
 const WALL=['#e3ddd1','#d8d2c7','#cfc7ba','#c9c9c6','#dcd6cc','#c8b6a4','#b9a79a','#d3cfc9','#bfc3c4','#cdbfae'].map(lin),ROOF=['#a9a69f','#9d9b96','#b3afa6','#8f9a92','#a08f86'].map(lin),SHED=['#7f9c8c','#8f6a5e','#8b97a3','#b9b7b0'].map(lin);
 const lo=[[],[],[],[]],hi=[[],[],[],[]],ex={pos:[],nor:[],col:[]},tank=[];
 /* 帝景 8 號基地上的現有公寓：實體模式要拆掉（8 巷那排只拆基地內那段），虛線模式照現況 */
 const old=[[],[],[],[]],cut=[[],[],[],[]],loc=f=>{const r=[];for(let i=0;i<f.length;i+=2){const v=tower.worldToLocal(new T.Vector3(f[i],0,f[i+1]));r.push([v.x,-v.z])}return r};
 const inD8=p=>{const x=p.reduce((a,q)=>a+q[0],0)/p.length,k=p.reduce((a,q)=>a+q[1],0)/p.length;return(k>62&&k<91&&x>-36&&x<21)||(k>40&&k<=62&&x>-40&&x<2)};
 for(const q of D.N){const h=q[0],fl=q[1],f=q.slice(2),p8=loc(f),d8=inD8(p8),a=d8?old:fl>7?hi:lo,w=WALL[(cr()*WALL.length)|0],rf=ROOF[(cr()*ROOF.length)|0];JN.prism(f,h,h/fl,a[0],a[1],a[2],a[3],w,rf);
  if(d8){const X=-22.8,o=[];p8.forEach((A,i)=>{const B=p8[(i+1)%p8.length],ia=A[0]<=X,ib=B[0]<=X;if(ia)o.push(A);if(ia!==ib){const t=(X-A[0])/(B[0]-A[0]);o.push([X,A[1]+(B[1]-A[1])*t])}});if(p8.some(v=>v[1]<62)&&o.length>2)JN.prism(o.flatMap(([x,k])=>{const v=LW(x,0,-k);return[v[0],v[2]]}),h,h/fl,cut[0],cut[1],cut[2],cut[3],w,rf);continue}
  const E=JNF.edges(f),e=E.sort((p,r)=>r.L-p.L)[0];if(!e||e.L<7||fl<3)continue;const[cx,cz]=JNF.cent(f);
  if(fl>7)JNF.obox(ex,cx,h+2.2,cz,e.ux,e.uz,Math.min(e.L*.4,11),4.4,6,w);                                      // 屋突
  else{JNF.obox(ex,cx+e.ux*e.L*.18,h+1.3,cz+e.uz*e.L*.18,e.ux,e.uz,3.2,2.6,4,w);tank.push([cx+e.ux*e.L*.18,h+3.3,cz+e.uz*e.L*.18]);
   if(cr()<.3)JNF.obox(ex,cx-e.ux*e.L*.2,h+1.3,cz-e.uz*e.L*.2,e.ux,e.uz,e.L*.42,2.6,5.5,SHED[(cr()*SHED.length)|0])}}          // 頂樓加蓋（示意）
 const msh=(a,m,cast)=>{if(!a[0].length)return;const o=new T.Mesh(JN.mk(a[0],a[1],a[2]&&a[2].length?a[2]:null,a[3]),m);o.castShadow=cast;o.receiveShadow=true;S.add(o)};
 const wm=(c1,g)=>{const[t,te]=JN.facTex('#ffffff',c1,g),m=new T.MeshStandardMaterial({map:t,emissiveMap:te,emissive:0xffffff,emissiveIntensity:0,vertexColors:true,roughness:.85});nightMats.push(m);return m};
 const loM=wm('#e6e6e6','#5d656b');msh(lo,loM,true);{const k=S.children.length;msh(old,loM,true);while(S.children.length>k)JN.d8.old.add(S.children[k]);S.add(JN.d8.old);const k2=S.children.length;msh(cut,loM,true);while(S.children.length>k2)JN.d8.solid.add(S.children[k2])}
 msh(hi,wm('#cfcfcf','#4b5760'),true);msh([ex.pos,ex.nor,null,ex.col],new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),true);
 const o=new T.Object3D(),um=new T.BoxGeometry(1,1,1);
 {const im=new T.InstancedMesh(new T.CylinderGeometry(.8,.8,1.5,8),new T.MeshStandardMaterial({color:0xc9ced2,roughness:.3,metalness:.7}),Math.max(1,tank.length));tank.forEach((p,i)=>{o.position.set(...p);o.updateMatrix();im.setMatrixAt(i,o.matrix)});S.add(im)}
 const F=D.F.concat([[-1180,2360,34,30,17,175],[-1100,2450,34,30,17,150],[-1260,2480,34,30,17,140],[-1050,2300,34,30,17,130],[-1300,2280,34,30,17,120],[-1350,2420,34,30,17,110]]);   // 後六筆：新板特區天際線
 const im=new T.InstancedMesh(um,new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),F.length),FC=['#d9d5cd','#cfccc5','#c6c4bf','#d2cabf','#bfc1c1'].map(lin),pts=[],pc=[],LC=[[1,.78,.47],[1,.87,.67],[.86,.9,1]];
 F.forEach(([x,z,w,d,a,h],i)=>{const t=-a*Math.PI/180,cx=Math.cos(t),sx=Math.sin(t);o.position.set(x,h/2,z);o.rotation.set(0,t,0);o.scale.set(w,h,d);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,FC[(cr()*FC.length)|0]);
  for(let n=Math.min(16,Math.ceil((w+d)*h/380));n--;){const s=(cr()*4)|0,u=cr()-.5,lx=s<2?u*w:(s===2?.5:-.5)*w+(s===2?.4:-.4),lz=s<2?(s?.5:-.5)*d+(s?.4:-.4):u*d,y=2+cr()*(h-3);pts.push(x+lx*cx+lz*sx,y,z-lx*sx+lz*cx);const c=LC[(cr()*3)|0],b=.45+cr()*.55;pc.push(c[0]*b,c[1]*b,c[2]*b)}});
 im.receiveShadow=true;S.add(im);dimN(im.material,.42);dimN(M.ground,.42);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(pc,3));
 const pm=new T.PointsMaterial({size:2,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false}),P0=new T.Points(g,pm);P0.visible=false;S.add(P0);let ei=0;
 nightMats.push({get emissiveIntensity(){return ei},set emissiveIntensity(v){ei=v;P0.visible=v>.03;pm.opacity=Math.min(1,v*1.3)}})}   /* 跟著夜景、夕陽一起亮 */

/* ---------- 遠景：台北 101、台北雙星、台北市天際線、遠山（依實際經緯度換算） ---------- */
{// 台北 101：基座金字塔台座＋8 節「花開富貴」斗狀節＋頂部＋尖塔，總高 508 m
 const [X,Z]=GEO(25.03364,121.56447);
 const gM=new T.MeshStandardMaterial({color:0x6f9a92,roughness:.18,metalness:.75}),mM=new T.MeshStandardMaterial({color:0xb9c3c4,roughness:.4,metalness:.6});
 const sq=(rb,rt,h,y,mat)=>{const m=add(new T.CylinderGeometry(rt*Math.SQRT2,rb*Math.SQRT2,h,4),mat||gM,X,y+h/2,Z);m.rotation.y=Math.PI/4;return m};
 sq(34,29,26,0,mM);                                  // 裙樓
 sq(31,25,92,26);                                    // 1–26 層內收台座
 for(let i=0;i<8;i++){const y=118+i*33.6;sq(22,29,33.6,y);add(new T.BoxGeometry(58,.8,58),mM,X,y+33.6,Z)}   // 8 節斗狀節
 for(const s of[-1,1])for(const a of[0,1]){const c=add(new T.TorusGeometry(6,1.3,8,24),new T.MeshStandardMaterial({color:0xd4a84f,metalness:.9,roughness:.3}),X+(a?0:s*30),130,Z+(a?s*30:0));c.rotation.y=a?0:Math.PI/2}  // 如意（古錢幣）
 sq(20,17,58,387);                                   // 91–101 層
 sq(10,8,14,445,mM);
 add(new T.CylinderGeometry(.9,2.6,52,8),mM,X,459+26,Z);    // 尖塔至 508 m
 window.T101=[X,Z]}
{// 台北雙星（SOM 設計）：橢圓錐形雙塔，D1 360 m／70 層、C1 280 m／53 層，12 層銅銀色裙樓
 const tw=(lat,lon,H,rx,rz)=>{const[X,Z]=GEO(lat,lon);
   const gl=new T.MeshStandardMaterial({color:0x9db4c4,roughness:.12,metalness:.8}),cu=new T.MeshStandardMaterial({color:0xb07a4f,roughness:.35,metalness:.7});
   const pod=add(new T.CylinderGeometry(1,1.18,58,40),cu,X,29,Z);pod.scale.set(rx*1.9,1,rz*1.7);
   const t=add(new T.CylinderGeometry(.62,1,H-58,48),gl,X,58+(H-58)/2,Z);t.scale.set(rx,1,rz);
   for(let y=70;y<H-4;y+=18){const r=add(new T.CylinderGeometry(1,1,.6,48),new T.MeshStandardMaterial({color:0xd6dde2,metalness:.6,roughness:.3}),X,y,Z);const k=1-.38*(y-58)/(H-58);r.scale.set(rx*k+.3,1,rz*k+.3)}
   const cr=add(new T.CylinderGeometry(.5,.62,10,48,1,true),new T.MeshStandardMaterial({color:0xd6dde2,metalness:.7,roughness:.25,side:T.DoubleSide}),X,H-3,Z);cr.scale.set(rx,1,rz);
   return[X,Z]};
 window.TW_D1=tw(25.04885,121.51685,360,30,19);
 window.TW_C1=tw(25.04925,121.51465,280,26,17);
}
/* ---------- 周邊地標建築（高度依維基百科新北市／臺北市高樓列表；位置依地址與地圖概略換算） ---------- */
const LMK=[];
{const mat=(c,m=.6,r=.25)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,emissive:0xffd9a0,emissiveIntensity:0}),G={blue:mat(0x5f87a6),teal:mat(0x6f9aa0),dark:mat(0x3d4652,.5,.35),light:mat(0xd9d6cf,.2,.6),gold:mat(0x9b8358,.7,.3),white:mat(0xf2f0ea,.1,.6),red:mat(0xa8423a,.1,.7),green:mat(0x3f7a5a,.2,.5),blueR:mat(0x2f5fa0,.3,.4),yellow:mat(0xd9a23c,.25,.45),redC:mat(0xb3352c,.1,.7),cream:mat(0xeadfc6,.1,.7),blueT:mat(0x1d4d9c,.15,.55),goldT:mat(0xd6b04a,.8,.3)};
 Object.values(G).forEach(m=>nightMats.push(m));
 const B=(x,z,w,d,h,m,y=0,ry=0)=>{const o=add(new T.BoxGeometry(w,h,d),m,x,y+h/2,z);o.rotation.y=ry;return o};
 // 截頭方錐（屋頂、斜牆）：底 w0×d0、頂 w1×d1
 const FR=(x,y,z,w0,d0,w1,d1,h,m)=>{const g=new T.BoxGeometry(1,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)>0;p.setXYZ(i,p.getX(i)*(t?w1:w0),(p.getY(i)+.5)*h,p.getZ(i)*(t?d1:d0))}g.computeVertexNormals();return add(g,m,x,y,z)};
 const L=(name,lat,lon,f)=>{const[x,z]=GEO(lat,lon);const top=f(x,z);LMK.push({name,x,z,top})};
 // 板橋
 L('百揚大樓（220.6 m）',25.0130,121.4663,(x,z)=>{B(x,z,40,40,190,G.blue);B(x,z,30,30,23,G.blue,190);add(new T.CylinderGeometry(.6,2,20,8),G.light,x,223,z);return 222});
 L('新巨蛋（B棟 189 m）',25.0222,121.4677,(x,z)=>{B(x-35,z-25,30,26,156,G.light);B(x+5,z-35,32,28,189,G.light);B(x+38,z,30,26,177,G.light);B(x+10,z+32,30,26,177,G.light);for(const[a,b,h]of[[-35,-25,156],[5,-35,189],[38,0,177],[10,32,177]])add(new T.SphereGeometry(10,16,8,0,Math.PI*2,0,Math.PI/2),G.teal,x+a,h,z+b);return 200});
 L('板信雙子星（183 m）',25.0123,121.4633,(x,z)=>{B(x,z,36,30,168,G.dark);B(x,z,24,20,8,G.gold,168);add(new T.CylinderGeometry(.5,1.8,14,8),G.light,x,183,z);B(x+55,z+10,30,24,123,G.light);return 186});
 L('新北市政府（140.5 m）',25.0120,121.4650,(x,z)=>{for(const s of[-1,1])B(x+s*16,z,20,46,130,G.light);B(x,z,52,46,10,G.light,130);B(x,z,12,46,22,G.white,118);return 143});
 L('板橋凱撒大飯店（141 m）',25.0140,121.4625,(x,z)=>{B(x,z,46,24,141,G.teal);return 143});
 L('板橋車站（117 m）',25.0145,121.4640,(x,z)=>{B(x,z,120,60,40,G.light);B(x,z,60,40,117,G.blueR);return 119});
 L('馥華艾美（172 m）',25.0108,121.4618,(x,z)=>{B(x,z,34,30,172,G.gold);B(x,z,24,22,6,G.white,172);return 178});
 // 三重
 L('群光電子總部（181.6 m）',25.0655,121.4598,(x,z)=>{B(x,z,44,34,170,G.blue);B(x,z,30,24,12,G.light,170);return 182});
 L('捷運三重站聯開（145 m）',25.0560,121.4850,(x,z)=>{B(x,z,34,28,145,G.teal);B(x+45,z+10,32,26,134,G.teal);B(x-40,z+15,30,26,127,G.light);return 147});
 L('麗寶之星 T1（140 m）',25.0640,121.4870,(x,z)=>{for(const[a,b,h]of[[0,0,140],[40,10,137],[-40,10,137]])B(x+a,z+b,26,26,h,G.light);return 142});
 // 新莊
 L('遠雄九五（184 m）',25.060054,121.452093,(x,z)=>{B(x,z,34,34,176,G.light);B(x,z,22,22,8,G.gold,176);return 186});
 L('宏匯 i-Tower（180.6 m）',25.0612,121.4478,(x,z)=>{B(x,z,90,70,40,G.dark);B(x,z,40,34,180,G.blue);return 182});
 L('中悅天匯（123.5 m）',25.0588,121.4505,(x,z)=>{B(x,z,30,26,123.5,G.light);return 125});
 // 臺北市
 L('新光摩天大樓（244 m）',25.0458,121.5150,(x,z)=>{B(x,z,74,36,236,G.gold);B(x,z,60,26,8,G.dark,236);return 246});
 L('總統府',25.0401,121.5119,(x,z)=>{B(x,z,140,30,22,G.red);for(const s of[-1,1])B(x+s*62,z+30,16,50,22,G.red);B(x,z,14,14,60,G.red);B(x,z,10,10,6,G.white,60);return 66});
 L('中正紀念堂（70 m）',25.0347,121.5217,(x,z)=>{   // 白色三層台基、斜牆方形主體、藍色琉璃八角攢尖雙層頂、正面朝西的大階梯
  B(x,z,84,84,4,G.white);B(x,z,74,74,4,G.white,4);B(x,z,66,66,4,G.white,8);
  for(let i=0;i<12;i++)B(x-33-i*1.6-.8,z,1.6,24,12-i,G.white);                         // 西側 89 階大階梯（示意）
  FR(x,12,z,50,50,44,44,28,G.white);B(x-23.4,z,1.4,9,13,G.dark,12);B(x-24.2,z,.8,11,1.2,G.goldT,25);
  B(x,z,52,52,2.2,G.white,40);B(x,z,52.5,52.5,.8,G.goldT,42.2);
  {const r=add(new T.CylinderGeometry(21,37,7,8),G.blueT,x,46.5,z);r.rotation.y=Math.PI/8}
  {const d=add(new T.CylinderGeometry(19,19,4.5,8),G.white,x,52.25,z);d.rotation.y=Math.PI/8;const b=add(new T.CylinderGeometry(19.3,19.3,.6,8),G.goldT,x,54.6,z);b.rotation.y=Math.PI/8}
  {const r=add(new T.ConeGeometry(27,14,8),G.blueT,x,61.9,z);r.rotation.y=Math.PI/8}
  add(new T.CylinderGeometry(.8,1.6,3,8),G.goldT,x,70,z);add(new T.SphereGeometry(1.4,10,8),G.goldT,x,72.2,z);return 74});
 L('圓山大飯店（87 m）',25.0789,121.5262,(x,z)=>{const y=40;   // 山坡上的宮殿式建築：紅柱紅牆、黃色琉璃重簷歇山頂，正面朝南
  FR(x,0,z+6,200,110,140,48,y+.2,G.green);B(x,z,128,32,8,G.redC,y);B(x,z,116,24,46,G.redC,y+8);
  for(let i=1;i<12;i++)B(x,z,117,25,.7,G.cream,y+8+i*3.8);                                // 各層白色欄杆
  for(let c=-5;c<=5;c++)B(x+c*10.6,z+12.6,1.6,1.4,46,G.redC,y+8);                          // 正面紅柱
  for(const s of[-1,1])B(x+s*48,z+12,18,6,46,G.redC,y+8);                                   // 兩翼凸出
  FR(x,y+54,z,130,38,114,26,5,G.yellow);B(x,z,106,20,6,G.redC,y+59);B(x,z,107,21,.8,G.cream,y+64.2);
  FR(x,y+65,z,120,32,82,3,15,G.yellow);B(x,z,84,2.4,1.8,G.yellow,y+80);for(const s of[-1,1])add(new T.ConeGeometry(1.2,4,6),G.goldT,x+s*42,y+83,z);
  return y+86});
 L('臺北大巨蛋',25.0436,121.5604,(x,z)=>{const d=add(new T.SphereGeometry(1,32,12,0,Math.PI*2,0,Math.PI/2),G.white,x,0,z);d.scale.set(130,60,115);return 64});
 L('美麗華摩天輪（100 m）',25.0834,121.5575,(x,z)=>{B(x,z,60,40,30,G.light);const w=add(new T.TorusGeometry(35,1.4,8,40),G.red,x,65,z);for(let i=0;i<12;i++){const s=add(new T.BoxGeometry(.6,70,.6),G.light,x,65,z);s.rotation.z=i*Math.PI/12}return 102});
 L('南山廣場（272 m）',25.0340,121.5656,(x,z)=>{add(new T.CylinderGeometry(20,32,272,4),G.teal,x,136,z).rotation.y=Math.PI/4;return 274});
 L('國泰置地廣場（212 m）',25.0366,121.5668,(x,z)=>{B(x,z,40,30,212,G.dark);return 214});
}
{const city=[];for(let i=0;i<900;i++){const a=-1.1+rnd()*2.1,r=1800+rnd()*8200,x=Math.cos(a)*r,z=Math.sin(a)*r*.9;if(x<1500||inPoly(x,z,WATER))continue;
   if(Math.hypot(x-T101[0],z-T101[1])<120||Math.hypot(x-TW_D1[0],z-TW_D1[1])<130||Math.hypot(x-TW_C1[0],z-TW_C1[1])<130||LMK.some(l=>Math.hypot(x-l.x,z-l.z)<170))continue;city.push([x,z])}
 const lp=[],lc=[];let ls=17;const lr=()=>(ls=(ls*16807)%2147483647)/2147483647;
 const cg=new T.BoxGeometry(1,1,1),im=new T.InstancedMesh(cg,new T.MeshStandardMaterial({color:0xd8d6d0,roughness:.9}),city.length),o=new T.Object3D();
 city.forEach(([x,z],i)=>{const w=25+rnd()*35,h=20+rnd()*rnd()*110;o.position.set(x,h/2,z);o.scale.set(w,h,w*.8);o.updateMatrix();im.setMatrixAt(i,o.matrix);
   for(let n=Math.min(9,Math.ceil(h/9));n--;){const q=lr()*4|0,u=lr()-.5;lp.push(x+(q<2?u:(q===2?.51:-.51))*w,3+lr()*(h-4),z+(q<2?(q?.51:-.51):u)*w*.8);const b=.35+lr()*.5;lc.push(b,b*.84,b*.6)}});S.add(im);dimN(im.material,.42);
 {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lp,3));g.setAttribute('color',new T.Float32BufferAttribute(lc,3));const m=new T.PointsMaterial({size:1.6,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false}),q=new T.Points(g,m);q.visible=false;S.add(q);let e=0;nightMats.push({get emissiveIntensity(){return e},set emissiveIntensity(v){e=v;q.visible=v>.03;m.opacity=Math.min(1,v*1.3)}})}   /* 台北市側遠處燈點 */
 const mt=new T.MeshStandardMaterial({color:0x6f8a78,roughness:1,flatShading:true});
 }
/* ---------- 學校、捷運 ---------- */
const white=new T.MeshStandardMaterial({color:0xf0ebe0,roughness:.8});
SCHOOLS.forEach(({c:[sx,sz]})=>{
 plane(150,150,M.walk,sx,sz,0.04).rotation.z=ANG;
 const g=plane(90,55,M.grass,sx+8,sz+10,0.06);g.rotation.z=ANG;
 const ring=new T.Mesh(new T.RingGeometry(22,27,48),M.track);ring.rotation.set(-Math.PI/2,0,ANG);ring.scale.set(1.5,1,1);ring.position.set(sx+8,.08,sz+10);S.add(ring);
 add(new T.BoxGeometry(120,16,15),white,sx-20*RD[1]*-1,8,sz-40,{ry:ANG});
});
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
 for(let du=-40;du<=40;du+=10)if(Math.abs(du)>10)pts.push(SW(du,15));
 __GTREES.forEach(([x,z])=>pts.push(__GLOCAL(x,z)));
 for(let i=0;i<40;i++){const u=rnd(),w=rnd()*(1-u);const p=[0,1].map(k=>PARK[0][k]*(1-u-w)+PARK[1][k]*u+PARK[2][k]*w);if(Math.hypot(p[0]-__PARKC[0],p[1]-__PARKC[1])>7)pts.push(p)}
 for(let i=0;i<1400;i++){const x=-1300+rnd()*2800,z=-1300+rnd()*2700;if(GREENS.some(g=>inPoly(x,z,g))&&!nearRoad(x,z,4))pts.push([x,z])}
 SCHOOLS.forEach(({c:[sx,sz]})=>{for(let i=0;i<24;i++){const a=i/24*Math.PI*2;pts.push([sx+Math.cos(a)*70,sz+Math.sin(a)*70])}});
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
{road('新北大橋・重翠大橋',[[738,240,10],[780,40,16],[818,-173,20],[866,-418,16],[885,-518,0]],40);
 const C=P(818,-173),u=new T.Vector3(866-818,0,-418+173).normalize(),n=new T.Vector3(-u.z,0,u.x),c0=new T.Vector3(C[0],20,C[1]);
 const pyM=new T.MeshStandardMaterial({color:0xeeeeea,roughness:.5,emissive:0xffffff,emissiveIntensity:0});nightMats.push(pyM);NB.pyM=pyM;
 const beam=(a,b,w)=>{const m=new T.Mesh(new T.BoxGeometry(w,w,a.distanceTo(b)),pyM);m.position.copy(a).add(b).multiplyScalar(.5);m.lookAt(b);m.castShadow=true;S.add(m);return m};
 const top=new T.Vector3(C[0],136,C[1]),fork=new T.Vector3(C[0],78,C[1]);
 for(const s of[-1,1])beam(c0.clone().addScaledVector(n,s*23).setY(0),fork,4.2);
 beam(fork,top,4.6);beam(new T.Vector3(C[0],30,C[1]).addScaledVector(n,-17),new T.Vector3(C[0],30,C[1]).addScaledVector(n,17),3);
 const pts=[];for(const side of[-1,1])for(const e of[-1,1])for(let k=0;k<13;k++){const a=new T.Vector3(C[0],86+k*3.6,C[1]),b=c0.clone().addScaledVector(u,side*(22+k*13.5)).addScaledVector(n,e*19);b.y=21;pts.push(a.x,a.y,a.z,b.x,b.y,b.z)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 {const fl=new T.Mesh(new T.PlaneGeometry(520,900),M.grass);fl.rotation.x=-Math.PI/2;fl.rotation.z=Math.atan2(u.x,-u.z);fl.position.set(C[0],.04,C[1]);fl.receiveShadow=true;S.add(fl)}  // 二重疏洪道綠地
 NB.cab=new T.LineSegments(g,new T.LineBasicMaterial({color:0xf4f4f4}));S.add(NB.cab);NB.top=top}
/* ---------- 周邊山脈實際地形（AWS Terrain Tiles 高程，約 250 m 網格，範圍約 55×55 公里）：大屯山、七星山、觀音山、林口台地、南側丘陵 ---------- */
const TER={};
{const HF=TERRAIN_HF;const bin=atob(HF.B),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);const H=new Uint16Array(u8.buffer);
 const[x0,z0]=GEO(HF.la1,HF.lo0),[x1,z1]=GEO(HF.la0,HF.lo1);
 const geo=new T.PlaneGeometry(x1-x0,z1-z0,HF.NX-1,HF.NZ-1);geo.rotateX(-Math.PI/2);
 const p=geo.attributes.position,cols=new Float32Array(p.count*3),c=new T.Color(),cx=(x0+x1)/2,cz=(z0+z1)/2;
 const ramp=[[0,0x7e9a5c],[150,0x5f8148],[450,0x4c6b3d],[800,0x55633f],[1100,0x7a7458]];
 for(let i=0;i<p.count;i++){let h=H[i];const wx=p.getX(i)+cx,wz=p.getZ(i)+cz;if(h<25||Math.hypot(wx,wz)<2500)h=-8;p.setY(i,h);
   let k=0;while(k<ramp.length-2&&h>ramp[k+1][0])k++;const[a0,ca]=ramp[k],[a1,cb]=ramp[k+1];c.set(ca).lerp(new T.Color(cb),Math.max(0,Math.min(1,(h-a0)/(a1-a0)))).convertSRGBToLinear();cols.set([c.r,c.g,c.b],i*3)}
 geo.setAttribute('color',new T.BufferAttribute(cols,3));geo.computeVertexNormals();
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));m.material.__lin=1;m.position.set(cx,0,cz);S.add(m);
 TER.peak=(lat,lon)=>{const[x,z]=GEO(lat,lon);const i=Math.round((lon-HF.lo0)/(HF.lo1-HF.lo0)*(HF.NX-1)),j=Math.round((HF.la1-lat)/(HF.la1-HF.la0)*(HF.NZ-1));return[x,H[j*HF.NX+i],z]}}
/* ---------- 淡江大橋（淡水河口，單塔不對稱斜張橋，主塔 211 m，Zaha Hadid 事務所設計；位置為概略） ---------- */
const TK={};
{const[ax,az]=GEO(25.1786,121.4212),[bx,bz]=GEO(25.1705,121.4128),A=new T.Vector3(ax,0,az),B=new T.Vector3(bx,0,bz),u=B.clone().sub(A).normalize(),n=new T.Vector3(-u.z,0,u.x);
 const tM=new T.MeshStandardMaterial({color:0xf0f0ee,roughness:.4,emissive:0xffffff,emissiveIntensity:0});nightMats.push(tM);
 const L=A.distanceTo(B),py=A.clone().addScaledVector(u,175);
 const d=new T.Mesh(new T.BoxGeometry(L,2.5,24),tM);d.position.copy(A).add(B).multiplyScalar(.5).setY(22);d.rotation.y=-Math.atan2(u.z,u.x);S.add(d);
 for(const s of[-1,1]){const m=new T.Mesh(new T.CylinderGeometry(1.5,5,211,6),tM);m.position.copy(py).addScaledVector(n,s*4).setY(105);m.rotation.set(0,0,0);m.rotateOnWorldAxis(n,s*0.02);S.add(m)}
 TK.c=py;TK.u=u}
/* ---------- 夜間燈光：101 依星期換色（一紅、二橙、三黃、四綠、五藍、六靛、日紫），雙星為示意 ---------- */
const NL=new T.Group();NL.visible=false;S.add(NL);
{const day=new Date(Date.now()+8*3600e3).getUTCDay(),col=[0x9b5cff,0xff3a3a,0xff8c1a,0xffd422,0x3ee06a,0x2f8bff,0x4b5bff][day];
 const lm=new T.LineBasicMaterial({color:col,fog:false}),wm=new T.LineBasicMaterial({color:0xfff2d8,fog:false}),seg=[];
 const X=T101[0],Z=T101[1],sqL=(r,y)=>{const c=[[r,r],[r,-r],[-r,-r],[-r,r]];for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4];seg.push(X+a[0],y,Z+a[1],X+b[0],y,Z+b[1])}};
 for(let i=0;i<8;i++){const y=118+i*33.6;for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]])seg.push(X+sx*22,y,Z+sz*22,X+sx*29,y+33.6,Z+sz*29);sqL(29,y+33.6);sqL(22,y)}
 for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]])seg.push(X+sx*25,26,Z+sz*25,X+sx*31,118-92,Z+sz*31),seg.push(X+sx*20,387,Z+sz*20,X+sx*17,445,Z+sz*17);
 sqL(25,118);sqL(17,445);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(seg,3));NL.add(new T.LineSegments(g,lm));
 const sp=new T.BufferGeometry();sp.setAttribute('position',new T.Float32BufferAttribute([X,459,Z,X,510,Z],3));NL.add(new T.LineSegments(sp,wm));
 for(const[[X2,Z2],H,rx,rz]of[[TW_D1,360,30,19],[TW_C1,280,26,17]]){for(let y=70;y<H-4;y+=18){const k=1-.38*(y-58)/(H-58),pts=[];for(let a=0;a<=48;a++){const t=a/48*Math.PI*2;pts.push(new T.Vector3(X2+Math.cos(t)*(rx*k+.4),y,Z2+Math.sin(t)*(rz*k+.4)))}NL.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),wm))}
   const pts=[];for(let a=0;a<=48;a++){const t=a/48*Math.PI*2;pts.push(new T.Vector3(X2+Math.cos(t)*rx*.62,H+1,Z2+Math.sin(t)*rz*.62))}NL.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xbfe6ff,fog:false})))}
 NL.userData.col=col}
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
void main(){float m=uMode,q0=aQ.x,q1=aQ.y,kk=aQ.z,lag=m<.5?.11:m<1.5?.32:m<2.5?.9:m<3.5?.13:m<4.5?.22:m<5.5?.5:.0,t=uT-kk*lag,li=uLife*(.72+.32*q0);
 vec3 p;float a=1.;vec3 col=mix(uCol,uCol2,step(.5,q1));
 if(m<1.5){p=sh(aD,t,2.7,9.,1.1);}                                   /* 0 牡丹 1 菊花（長拖尾） */
 else if(m<2.5){p=sh(aD*vec3(1.,.75,1.),t,3.4,7.,.75);a=.75;}         /* 2 柳樹（金色下垂） */
 else if(m<3.5){float an=atan(aD.z,aD.x);vec3 d=vec3(cos(an),sin(an)*cos(uAx.x),sin(an)*sin(uAx.x))*(.92+.08*q0);p=sh(d,t,2.9,8.,1.1);}  /* 3 環 */
 else if(m<4.5){float s=clamp(t*1.3-q0*.9,0.,1.2);p=uC+(uAx+aD*.12)*uR*s-vec3(0.,6.*s*s,0.);a=.85;}  /* 4 外牆噴射彗星 */
 else if(m<5.5){float tt=max(0.,t-q1*1.2);p=uC+uAx*(q0-.5)*uR+aD*1.5-vec3(0.,4.5*tt*tt,0.);a=.8*(.7+.3*sin(t*40.+q0*30.));} /* 5 瀑布 */
 else{float te=max(0.,uT-q1*.75),u=clamp(te/uLife,0.,1.);vec3 h=vec3(uC.x,uAx.y+(uC.y-uAx.y)*(1.-(1.-u)*(1.-u)),uC.z);float dt=uT-te;p=h+aD*2.*dt-vec3(0.,3.*dt*dt,0.);a=exp(-dt*4.)*(q1<.03?3.:1.);col=vec3(1.,.72,.38);li=uLife+.4;} /* 6 升空 */
 if(t<0.||t>li){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;vA=0.;return;}
 float f=1.-smoothstep(.55*li,li,t);a*=f*min(1.,t/.04+.2);
 if(m>.5&&m<2.5&&t>.6*li)a*=step(.45,fract(sin(dot(vec2(q0,floor(t*14.)),vec2(12.99,78.23)))*43758.5))*1.6;  /* 末段閃爍 */
 col=mix(vec3(1.,.97,.9),col,smoothstep(.0,.35,t));col=mix(col,vec3(1.,.42,.12)*.9,kk*.55);a*=pow(1.-kk,1.4);
 vC=col;vA=a;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 gl_PointSize=max(uMin,uSz*(1.-.5*kk)*(t<.12&&kk<.01?1.8:1.)*uScale/-mv.z);
 #include <logdepthbuf_vertex>
}`;
 const FS=`#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 vC;varying float vA;void main(){
 #include <logdepthbuf_fragment>
 float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float g=exp(-d*d*4.5)*.55+smoothstep(.45,0.,d);gl_FragColor=vec4(vC*vA*g,1.);}`;
 const base=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,
  uniforms:{uC:{value:new T.Vector3()},uAx:{value:new T.Vector3()},uCol:{value:new T.Color()},uCol2:{value:new T.Color()},uT:{value:0},uR:{value:1},uLife:{value:1},uMode:{value:0},uSz:{value:1},uScale:{value:400},uMin:{value:1.5}}});
 for(let i=0;i<150;i++){const m=base.clone(),p=new T.Points(G,m);p.visible=false;p.frustumCulled=false;p.renderOrder=3;S.add(p);FW.pool.push({p,u:m.uniforms,t:9,life:2.6})}
 /* 爆開瞬間的閃光與殘留煙霧（只在 101） */
 const rad=(a,b)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)};
 const fT=rad('rgba(255,250,235,1)','rgba(255,220,160,0)'),sT=rad('rgba(255,255,255,.55)','rgba(255,255,255,0)');
 FW.fx=[];for(let i=0;i<(IOS||LITE?24:44);i++){const smoke=i%2===1,m=new T.SpriteMaterial({map:smoke?sT:fT,transparent:true,depthWrite:false,fog:false,blending:smoke?T.NormalBlending:T.AdditiveBlending,color:smoke?0x3a3f4a:0xffffff}),s=new T.Sprite(m);s.visible=false;s.renderOrder=smoke?2:4;S.add(s);FW.fx.push({s,smoke,t:9,life:1})}
 FW.puff=(x,y,z,R,col)=>{for(const smoke of[false,true]){const f=FW.fx.find(f=>f.smoke===smoke&&f.t>=f.life);if(!f)continue;f.t=0;f.life=smoke?9:.22;f.R=R;f.s.position.set(x,y,z);f.s.visible=true;if(!smoke)f.s.material.color.copy(col).lerp(new T.Color(1,1,1),.6)}};
}
const FWPAL=[0xff3b2f,0x2fff6a,0x4f7dff,0xffc65a,0xf4f6ff,0xc46bff,0xff8a2a,0x29e6ff,0xff5fb0].map(c=>new T.Color(c).convertSRGBToLinear());
const FWMODES={burst:0,chrys:1,willow:2,ring:3,jet:4,fall:5,rise:6};
// mode: burst 牡丹／chrys 菊花／willow 柳／ring 環／jet 外牆噴射／fall 金色瀑布／rise 升空軌跡（結束時接 o.then）
FW.spawn=(x,y,z,R,o={})=>{const b=FW.pool.find(b=>b.t>=b.life+1);if(!b)return;const u=b.u;b.R=R;b.t=0;b.p.visible=true;b.mode=o.mode||'burst';b.then=o.then;
  b.life=o.life||({chrys:3.2,willow:4.6,ring:2.8,rise:1.6}[b.mode]||2.6);u.uLife.value=b.life;u.uMode.value=FWMODES[b.mode];u.uC.value.set(x,y,z);u.uR.value=R;
  const ax=o.ax||[b.mode==='ring'?Math.random()*1.2+.2:1,o.y0||0,0];u.uAx.value.set(...ax);
  const pick=()=>FWPAL[Math.floor(Math.random()*FWPAL.length)];
  if(o.col!=null)u.uCol.value.set(o.col).convertSRGBToLinear();else u.uCol.value.copy(pick());
  if(o.col2!=null)u.uCol2.value.set(o.col2).convertSRGBToLinear();else if(o.col==null&&Math.random()<.35)u.uCol2.value.copy(pick());else u.uCol2.value.copy(u.uCol.value);
  if(b.mode==='willow')u.uCol.value.set(0xffb347).convertSRGBToLinear(),u.uCol2.value.copy(u.uCol.value);
  u.uSz.value=Math.max(5,Math.hypot(x-cam.position.x,z-cam.position.z)*.0024)*(o.sz||R/60);
  if(o.flash!==false&&b.mode<'s'&&b.mode!=='jet'&&b.mode!=='fall'&&FW.puff)FW.puff(x,y,z,R,u.uCol.value)};
/* 河面施放：先升空再爆開 */
FW.shell=(x,y,z,R,o={})=>FW.spawn(x,y,z,R,{mode:'rise',y0:o.y0||0,sz:.6,then:()=>FW.spawn(x,y,z,R,o)});
{ const[dx0,dz0]=GEO(25.0560,121.5058),[dx1,dz1]=GEO(25.0628,121.5076);
 FW.shows=[
  {rate:2.2,pick:()=>{const t=Math.random();return[dx0+(dx1-dx0)*t+(Math.random()-.5)*60,140+Math.random()*140,dz0+(dz1-dz0)*t,55+Math.random()*55]}},
  {rate:3,pick:()=>{const s=(Math.random()-.5)*1100;const c=TK.c.clone().addScaledVector(TK.u,s);return[c.x+(Math.random()-.5)*150,150+Math.random()*200,c.z+(Math.random()-.5)*150,70+Math.random()*60]}}];
 const RIVER=['burst','burst','chrys','chrys','willow','ring'];
 const GOLD=0xffc65a,SILV=0xf4f6ff,X=()=>T101[0],Z=()=>T101[1];
 const corners=[[1,1],[1,-1],[-1,-1],[-1,1]];
 const secY=i=>118+i*33.6+30;   // 每節上緣（斗口最寬處）
 const jetSec=(i,col)=>{for(const[sx,sz]of corners)for(const[ax,az]of[[sx,0],[0,sz]])FW.spawn(X()+sx*29,secY(i),Z()+sz*29,90,{mode:'jet',ax:[ax,.12,az],col,life:2.2,sz:.9})};
 const fallSec=(i,col)=>{for(const[sx,sz]of corners)FW.spawn(X()+sx*29,secY(i),Z()+sz*29,58,{mode:'fall',ax:sx*sz>0?[0,0,-sz]:[-sx,0,0],col,life:3.4,sz:.7})};
 const burstSec=(i,col,R,mode)=>{for(const[sx,sz]of corners)FW.spawn(X()+sx*(36+Math.random()*10),secY(i)+Math.random()*10,Z()+sz*(36+Math.random()*10),R||28,{col,sz:.8,mode:mode||(Math.random()<.5?'chrys':'burst')})};
 // 倒數與年份：101 外牆 LED 字幕
 const txt=(s)=>{const cv=document.createElement('canvas');cv.width=256;cv.height=128;const x=cv.getContext('2d');x.font='900 96px "Noto Sans TC",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.shadowColor='#ffd27a';x.shadowBlur=18;x.fillText(s,128,68);return new T.CanvasTexture(cv)};
 FW.sign=new T.Sprite(new T.SpriteMaterial({map:txt(''),fog:false,transparent:true,depthWrite:false}));FW.sign.scale.set(64,32,1);FW.sign.visible=false;S.add(FW.sign);
 const setSign=s=>{FW.sign.material.map.dispose();FW.sign.material.map=txt(s);FW.sign.visible=!!s};
 const yr=String(new Date(Date.now()+8*3600e3).getUTCFullYear()+1);
 // 101 跨年煙火節目（循環 52 秒）：倒數 10→1 → 由下而上逐節噴射 → 金色瀑布 → 全塔齊放＋年份 → 尖塔壓軸
 const EV=[];
 for(let k=0;k<10;k++)EV.push([k,()=>setSign(String(10-k))]);
 EV.push([10,()=>setSign('')]);
 for(let i=0;i<8;i++){EV.push([10+i*1.4,()=>{jetSec(i,i%2?SILV:GOLD);burstSec(i,null,24)}]);EV.push([10.7+i*1.4,()=>jetSec(i,i%2?GOLD:SILV)])}
 for(let i=7;i>=0;i--)EV.push([22+(7-i)*.5,()=>jetSec(i,null)]);
 for(let k=0;k<5;k++)EV.push([26+k*1.2,()=>{for(let i=0;i<8;i++)fallSec(i,GOLD)}]);
 EV.push([28,()=>setSign(yr)]);
 for(let k=0;k<14;k++)EV.push([32+k*.45,()=>{const i=Math.floor(Math.random()*8);burstSec(i,null,34);jetSec(Math.floor(Math.random()*8),SILV)}]);
 for(let k=0;k<6;k++)EV.push([38.5+k*.35,()=>{for(let j=0;j<3;j++)FW.spawn(X()+(Math.random()-.5)*40,470+Math.random()*80,Z()+(Math.random()-.5)*40,70+Math.random()*30,{col:[GOLD,SILV,null][j],sz:1.1,mode:['willow','chrys','ring'][j]})}]);
 EV.push([41,()=>{for(let j=0;j<4;j++)FW.spawn(X()+(Math.random()-.5)*60,500+Math.random()*60,Z()+(Math.random()-.5)*60,95,{mode:'willow',sz:1.2})}]);
 EV.push([44,()=>setSign('')]);
 EV.sort((a,b)=>a[0]-b[0]);FW.LEN=52;FW.EV=EV;
 FW.tick=dt=>{if(FW.on){for(const s of FW.shows){s.acc=(s.acc||0)+dt*s.rate;while(s.acc>1){s.acc-=1;const q=s.pick();FW.shell(...q,{mode:RIVER[Math.floor(Math.random()*RIVER.length)]})}}
     const t0=FW.t101;FW.t101=(FW.t101+dt)%FW.LEN;const t1=FW.t101;for(const[a,f]of FW.EV)if(t1>=t0?(a>t0&&a<=t1):(a>t0||a<=t1))f();
     const d=Math.hypot(T101[0]-cam.position.x,T101[1]-cam.position.z);FW.sign.position.set(T101[0]+(cam.position.x-T101[0])/d*31,302,T101[1]+(cam.position.z-T101[1])/d*31);FW.sign.scale.set(46,23,1)}
   else if(FW.sign.visible)FW.sign.visible=false;
   const sc=R.getPixelRatio()*R.domElement.clientHeight/2/Math.tan(cam.fov*Math.PI/360)*(cam.zoom||1),mn=1.3*R.getPixelRatio();
   for(const b of FW.pool){if(b.t>=b.life+1){b.p.visible=false;continue}b.t+=dt;if(b.then&&b.t>=b.life){const f=b.then;b.then=null;f()}b.u.uT.value=b.t;b.u.uScale.value=sc;b.u.uMin.value=mn}
   if(FW.fx)for(const f of FW.fx){if(f.t>=f.life){f.s.visible=false;continue}f.t+=dt;const k=f.t/f.life,d=Math.hypot(f.s.position.x-cam.position.x,f.s.position.z-cam.position.z);
     if(f.smoke){f.s.scale.setScalar(f.R*(1.1+1.4*k));f.s.position.y+=dt*1.5;f.s.position.x+=dt*2.5;f.s.material.opacity=.32*Math.sin(Math.PI*Math.min(1,k*1.15))}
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
