// 基地對位、退縮步道、中庭花園、巷道、文化路標線與資訊公園
const RD=(()=>{const A=P(268,780),B=P(506,485),L=Math.hypot(B[0]-A[0],B[1]-A[1]);return[(B[0]-A[0])/L,(B[1]-A[1])/L]})();
const TW=(()=>{const A=P(268,780),t=-(A[0]*RD[0]+A[1]*RD[1]);return[A[0]+RD[0]*t,A[1]+RD[1]*t]})();  // 基地正前方的文化路中心點           // 文化路方向、站點旁道路中心
/* 大樓位置（2026/12/23 重新對位）：帝景 8 都更計畫書的建築線實測圖＋雄鋒官方一樓平面圖＋門牌位置。
   大樓中心離文化路中心線 42.1 m；舊版用 558 號概略位置，往民治街方向偏了約 20 m。SITE0＝舊基準點，只給文化路標線定位用 */
const NR=[-RD[1],RD[0]],SV=42.1,SITE0={x:TW[0]+NR[0]*37,z:TW[1]+NR[1]*37},SITE={x:TW[0]+NR[0]*SV-RD[0]*20,z:TW[1]+NR[1]*SV-RD[1]*20};
tower.position.set(SITE.x,0,SITE.z);
tower.rotation.y=Math.atan2(-NR[0],-NR[1]);
tower.updateMatrixWorld(true);const LW=(x,y,z)=>{const v=tower.localToWorld(new T.Vector3(x,y,z));return [v.x,v.y,v.z]};           // 正面朝文化路（西北）

// 站點座標：du 沿文化路（往東北為正）、v 距文化路中心線（往基地為正）
const SW=(du,v)=>[SITE.x+du*RD[0]+(v-SV)*NR[0],SITE.z+du*RD[1]+(v-SV)*NR[1]];
/* ---- 4 米退縮人行步道＋既有人行道 ---- */
function paveTex(){const[c,g]=cvs(256,256);const cols=['#ddd6c8','#d2c9b8','#e6e0d4','#c9bfae'];
  for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=64){const o=(y/32)%2?32:0;g.fillStyle=cols[(x/64+y/32*3)%4|0];g.fillRect((x+o)%256,y,63,31);if(x+o+63>256){g.fillRect(0,y,(x+o+63)%256,31)}}
  g.fillStyle='#b9ab92';g.fillRect(0,124,256,8);const t=tex(c);return t}
const PAVE=new T.MeshStandardMaterial({map:paveTex(),roughness:.85});
function strip(du0,du1,v0,v1,mat,y){const L=du1-du0,W=v1-v0,[x,z]=SW((du0+du1)/2,(v0+v1)/2);
  const m=new T.Mesh(new T.PlaneGeometry(L,W),mat);m.rotation.x=-Math.PI/2;m.rotation.z=-Math.atan2(RD[1],RD[0]);m.position.set(x,y,z);m.receiveShadow=true;S.add(m);
  if(mat.map){mat.map.repeat.set(L/8,W/4)}return m}
const PAVE2=PAVE.clone();PAVE2.map=PAVE.map.clone();PAVE2.map.needsUpdate=true;
strip(-33,58,14.2,21.6,M.walk,0.07);                   // 既有人行道（雄鋒與隔鄰前，官方圖資缺這一段；其他路段用 js/streetside.js 的官方人行道）
strip(-28,24,21.6,25.6,PAVE,0.09);                    // 4 米退縮人行步道：只有雄鋒基地前有（Sean 2026/12/26 確認）
/* 基地範圍：雄鋒官方一樓平面圖的地界（本地座標 x＋＝548 巷側、z＋＝文化路側） */
{const f=[[27.3,20.5],[-23.1,20.5],[-25,-4.8],[-36.4,-1.9],[-41.4,-2.3],[-42.1,-31.3],[-2,-31.3],[5.4,-34.3],[21.7,-35.4]],g=new T.ShapeGeometry(new T.Shape(f.map(([x,z])=>new T.Vector2(x,-z)))),p=g.attributes.position,u=g.attributes.uv;
 for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/8,p.getY(i)/4);PAVE2.map.repeat.set(1,1);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,PAVE2);m.position.set(SITE.x,.08,SITE.z);m.rotation.y=tower.rotation.y;m.receiveShadow=true;S.add(m)}
/* 基地旁的巷道：中心線依建築線實測圖與 OSM；民治街 8 巷、26 巷、548 巷後段是 10 m 計畫道路，548 巷前段約 5 m，往 10 弄是 4 m 人行步道 */
for(const[w,...p]of[[10,[76.5,-20.6],[25.5,44.6],[22,49.1],[25,53],[62,83.3]],[10,[62,83.3],[73.5,75.4],[133.6,.9]],[5,[-45,27.5],[-30.2,37.9],[-10.1,51.1],[11.5,61.1],[40,74.5],[62,84.5],[80.5,93.1],[116.6,107.2]],[4,[23,48.3],[11.5,61.1],[-24.2,112.1]],[5,[-10.1,51.1],[-60.3,112.2]],[7,[80.5,93.1],[44.9,131.4]]])ribbon(smoothPts(p.map(([x,z])=>[x,0,z])),w,M.road,0,()=>.055+w*.001);
/* 548 巷可以通車（Sean 2026/12/27；OSM 也標為貫通的巷道）：雄鋒地界到對面房子之間整條是路面。最窄約 4 m，寬度由地界與房子輪廓量得 */
{const f=[[-37.3,30.7],[9.7,61.4],[12,61.1],[40,74.3],[62,84.3],[58,88.6],[38.8,77.4],[28.8,74.2],[17.5,69.8],[8.2,66],[6.9,64.9],[-4,59.8],[-27.4,45],[-35,40.6],[-41,36]],m=new T.Mesh(new T.ShapeGeometry(new T.Shape(f.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2),M.road);m.position.y=.064;m.receiveShadow=true;S.add(m);strip(-33.3,-27.6,13.7,22.2,M.road,.125)}   // 最後一段：巷口接文化路，人行道在這裡斷開
/* ---- 後側公設中庭花園（大樓背面、面民治街8巷） ---- */
{const g=new T.Group();g.position.copy(tower.position);g.rotation.y=tower.rotation.y;S.add(g);
 const gAdd=(geo,mat,x,y,z,ry)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.castShadow=m.receiveShadow=true;g.add(m);return m};
 const flat=(w,d,mat,x,z,y)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;g.add(m);return m};
 const lawn=new T.MeshStandardMaterial({color:0x6f9e4a,roughness:1}),stoneP=new T.MeshStandardMaterial({color:0xe2dccd,roughness:.9}),
   pool=new T.MeshStandardMaterial({color:0x2f7fa6,roughness:.1,metalness:.2,emissive:0x2f7fa6,emissiveIntensity:0}),
   wood=new T.MeshStandardMaterial({color:0x8a6a48,roughness:.8}),hedge=new T.MeshStandardMaterial({color:0x3f6b30,roughness:1});
 nightMats.push(pool);
 // ---- 依官方「一樓全區平面圖」：左（548巷側）廣場式開放空間、中間弧形車道、右（民治街側）公立托嬰中心 ----
 flat(33.5,13.1,stoneP,6,-20.05,0.12);                 // 廣場鋪面
 {const r=new T.Mesh(new T.RingGeometry(3.2,5.2,48),lawn);r.rotation.x=-Math.PI/2;r.position.set(10,.14,-20.5);g.add(r);
  const c=new T.Mesh(new T.CircleGeometry(3.2,48),pool);c.rotation.x=-Math.PI/2;c.position.set(10,.2,-20.5);g.add(c);
  gAdd(new T.TorusGeometry(3.2,.18,8,48),M.stone,10,.2,-20.5).rotation.x=Math.PI/2;
  gAdd(new T.CylinderGeometry(.5,.7,1.2,16),M.stone,10,.6,-20.5);gAdd(new T.SphereGeometry(.6,16,12),M.gold,10,1.6,-20.5)}   // 圓形水景
 for(const[x,z,w,d]of[[19.5,-16.5,5,4],[19,-25,5,2.6],[-5,-16,7,4],[-6,-24.5,6,3]]){gAdd(new T.BoxGeometry(w,.45,d),M.stone,x,.22,z);flat(w-.4,d-.4,lawn,x,z,.46)}   // 植栽槽
 for(const[x,z,ry]of[[20,-21,Math.PI/2],[0,-21,Math.PI/2],[10,-14.6,0]])gAdd(new T.BoxGeometry(3,.45,.6),wood,x,.45,z,ry);
 // 停車場坡道（依官方一樓平面圖 11 號，2026/12/26 更正）：由民治街 8 巷直進，到大樓後方往左（548 巷側）彎，從大樓下方下到地下室；弧形外緣在公益設施側。坡度與下降深度是推估
 {const XI=-8.2,XO=-14.5,XC=-5.3,ZS=-31.3,ZB=-18.7,ZA=-14.5,DROP=2.9,TOP=.16;
  const bandT=cv(256,512,(q,w,h)=>{q.fillStyle='#d9d3c6';q.fillRect(0,0,w,h);for(const[x,d]of[[20,18],[58,30],[120,14],[160,34],[226,16]]){q.fillStyle='#8d8a80';q.fillRect(x,0,d,h)}q.strokeStyle='rgba(90,85,75,.35)';for(let y=0;y<h;y+=32){q.beginPath();q.moveTo(0,y);q.lineTo(w,y);q.stroke()}});
  flat(XI-XO,ZB-ZS,new T.MeshStandardMaterial({map:bandT,roughness:.9}),(XI+XO)/2,(ZS+ZB)/2,.15);   // 進場段鋪面
  /* 坡道面：u 由內緣到外緣、v 由入口到地下室。右側（外緣）進、左側（內緣）出 */
  const rampT=cv(512,1024,(q,w,h)=>{q.fillStyle='#4b4e53';q.fillRect(0,0,w,h);q.fillStyle='rgba(20,22,25,.55)';for(let y=0;y<h;y+=26)q.fillRect(0,y,w,6);q.fillStyle='#d8c060';q.fillRect(w/2-5,0,10,h);
   q.fillStyle='#eef0f0';const arr=(x,y,d)=>{q.beginPath();for(const[a,b]of[[-12,-60],[12,-60],[12,10],[34,10],[0,60],[-34,10],[-12,10]])q.lineTo(x+a,y-d*b);q.closePath();q.fill()};for(const y of[880,560])arr(w*.76,y,1);for(const y of[820,500])arr(w*.24,y,-1)});
  const R=[],N=24;for(let i=0;i<=8;i++){const z=ZB+(ZA-ZB)*i/8;R.push([XI,z,XO,z])}for(let i=1;i<=N;i++){const t=i/N*Math.PI/2,c=Math.cos(t),q=Math.sin(t);R.push([XC-2.9*c,ZA+4.1*q,XC-9.2*c,ZA+11*q])}
  let len=0;const D=R.map((r,i)=>{if(i){const o=R[i-1];len+=Math.hypot((r[0]+r[2]-o[0]-o[2])/2,(r[1]+r[3]-o[1]-o[3])/2)}return len}),Y=D.map(d=>{const t=d/len;return TOP-DROP*t*t*(3-2*t)*.35-DROP*t*.65});
  const strip3=(f,m,ro)=>{const P=[],U=[],I=[];R.forEach((r,i)=>{const[a,b]=f(r,i);P.push(...a,...b);U.push(0,D[i]/len,1,D[i]/len);if(i){const k=i*2;I.push(k-2,k-1,k,k-1,k+1,k)}});const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setIndex(I);G.computeVertexNormals();const o=new T.Mesh(G,m);o.renderOrder=ro;g.add(o);return o};
  /* 低於地面的部分先畫，再用一片看不見的遮罩擋住地面，不必真的在地面挖洞 */
  window.__RAMP={R,Y,D,len,map:rampT};   // 開進停車場時（js/parking-model.js）用同一條坡道
  const mw=new T.MeshStandardMaterial({color:0xb9b2a4,roughness:.9,side:T.DoubleSide});
  strip3((r,i)=>[[r[0],Y[i],r[1]],[r[2],Y[i],r[3]]],new T.MeshStandardMaterial({map:rampT,roughness:.9,side:T.DoubleSide}),-8).receiveShadow=true;
  strip3((r,i)=>[[r[0],Y[i]-.05,r[1]],[r[0],.2,r[1]]],mw,-8);strip3((r,i)=>[[r[2],Y[i]-.05,r[3]],[r[2],.2,r[3]]],mw,-8);
  {const o=new T.Mesh(new T.PlaneGeometry(6.9,DROP+.4),new T.MeshBasicMaterial({color:0x0b0c0e,side:T.DoubleSide}));o.rotation.y=-Math.PI/2;o.position.set(XC,.2-(DROP+.4)/2,-6.95);o.renderOrder=-8;g.add(o);window.__PIT=o}   // 進入地下室的開口
  window.__PMASK=strip3(r=>[[r[0],.2,r[1]],[r[2],.2,r[3]]],new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide}),-7);
  /* 兩側矮牆（下降超過 30 公分處起） */
  for(let i=1;i<R.length;i++){if(Y[i]>-.15)continue;for(const k of[0,2]){if(k&&R[i][3]<ZA+.2)continue;const o=R[i-1],r=R[i],x0=o[k],z0=o[k+1],x1=r[k],z1=r[k+1],w=gAdd(new T.BoxGeometry(.22,.95,Math.hypot(x1-x0,z1-z0)+.06),M.stone,(x0+x1)/2+(k?-.11:.11),.6,(z0+z1)/2);w.rotation.y=Math.atan2(x1-x0,z1-z0)}}
  /* 大樓下方：柱、側牆、車道照明 */
  gAdd(new T.BoxGeometry(1.2,GSH,1.2),M.stone,-6.7,GSH/2,-12.4);gAdd(new T.BoxGeometry(1.7,GSH,1.7),M.stone,-16.5,GSH/2,-11.2);gAdd(new T.BoxGeometry(.3,GSH,8),M.stone,-17.2,GSH/2,-7.9);
  for(const z of[-10.4,-6.4])gAdd(new T.BoxGeometry(3.2,.05,.25),LM.glow,-11.6,GSH-.04,z).castShadow=false;
  /* E-TAG 柵欄（進場在右側，靠公益設施） */
  const yl=new T.MeshStandardMaterial({color:0xffd23a});gAdd(new T.BoxGeometry(.2,1.1,.3),yl,-11.35,.65,-19.6);window.__BAR=gAdd(new T.BoxGeometry(2.7,.1,.1),yl,-12.8,1.1,-19.6);__BAR.userData.live=true}
 // 公立托嬰中心（公益設施，車道右側）：依官方外觀 3D 示意圖，為貼著主塔背面的 3 層獨立量體（米色石材＋深色玻璃帶），屋頂有樓梯間
 {const kw=new T.MeshStandardMaterial({color:0xd9cbb2,roughness:.8}),dg=new T.MeshStandardMaterial({color:0x2a333d,emissive:0x141b22,roughness:.15,metalness:.4}),
   X0=-25,Z0=-20.1,W=18.7,D=9.4,FL=4.2,NF=3,H=FL*NF,xa=X0-W/2,xb=X0+W/2,za=Z0-D/2,zb=Z0+D/2;
  gAdd(new T.BoxGeometry(W,H,D),kw,X0,H/2,Z0);
  gAdd(new T.BoxGeometry(W+.3,.9,D+.3),kw,X0,H+.45,Z0);gAdd(new T.BoxGeometry(W+.5,.12,D+.5),M.stone,X0,H+.95,Z0);   // 女兒牆
  for(let f=0;f<NF;f++){const y=f*FL;
   gAdd(new T.BoxGeometry(W+.12,.28,D+.12),M.stone,X0,y+FL-.1,Z0);                       // 樓層石材腰帶
   const gy=y+(f?.95:.4),gh=f?2.6:3.1;
   for(const[cx,w]of[[X0-4.6,4.6],[X0+1.6,6.2]])gAdd(new T.BoxGeometry(w,gh,.1),dg,cx,gy+gh/2,za-.03);   // 正面（548巷側）玻璃帶，中間留石柱
   gAdd(new T.BoxGeometry(.1,gh,D-2.4),dg,xa-.03,gy+gh/2,Z0+.4);                         // 民治街側
   gAdd(new T.BoxGeometry(.1,gh,D-3),dg,xb+.03,gy+gh/2,Z0-.6);                           // 車道側
   for(const cx of[X0-6.8,X0-2.2,X0+5,X0+8.6])gAdd(new T.BoxGeometry(.5,FL,.35),kw,cx,y+FL/2,za-.12)}   // 立面直向石柱
  gAdd(new T.BoxGeometry(2.4,2.6,.18),new T.MeshStandardMaterial({color:0x5a4632,roughness:.6}),xb-1.8,1.3,za-.12);   // 1F 出入口
  gAdd(new T.BoxGeometry(4,.25,1.6),M.stone,xb-1.8,2.9,za-.8);                           // 入口雨遮
  gAdd(new T.BoxGeometry(6,.7,.12),M.gold,X0-1,FL-.65,za-.2);                            // 招牌
  {const bx=xb-3,bz=za+3.2;gAdd(new T.BoxGeometry(5,3.4,4.6),kw,bx,H+1.7,bz);              // 屋頂樓梯間（示意圖上的框架造型）
   for(const[dx,dz,w,d]of[[0,-2.31,3.6,.1],[-2.51,0,.1,3.2]])gAdd(new T.BoxGeometry(w,2.3,d),dg,bx+dx,H+1.85,bz+dz);
   gAdd(new T.BoxGeometry(5.4,.3,5),M.stone,bx,H+3.5,bz)}
  for(let i=0;i<3;i++)flat(2.6,2.6,lawn,X0-5+i*3.6,Z0+1,H+.03)}                            // 屋頂小綠化（示意）
 // 喬木位置（給下方樹木產生器）
 window.__GTREES=[[20.3,-12.4],[19.8,-17.2],[19,-25],[14,-30],[3,-26],[-4,-13.8],[16,-14],[4,-14]];
 window.__GLOCAL=(x,z)=>{const v=new T.Vector3(x,0,z).applyEuler(g.rotation).add(g.position);return[v.x,v.z]};
}
strip(-33,58,13.8,14.2,new T.MeshStandardMaterial({color:0x9a958c}),0.12); // 路緣石
// 植栽槽與矮籬
for(let du=-40;du<=50;du+=10){if(Math.abs(du)<=10||du===-30)continue;const[x,z]=SW(du,15.8);add(new T.BoxGeometry(2.2,.5,2.2),M.stone,x,.3,z,{ry:-Math.atan2(RD[1],RD[0])})}
for(const du of[-20.6,19.6]){const[x,z]=SW(du,25.2);add(new T.BoxGeometry(4.6,.8,.8),new T.MeshStandardMaterial({color:0x4e7a3c,roughness:1}),x,.45,z,{ry:-Math.atan2(RD[1],RD[0])})}
// 文化路標線：雙黃線、車道虛線、機慢車道線、路口斑馬線（路寬感）
const RDY=-Math.atan2(RD[1],RD[0]);
{const duOf=q=>(q[0]-SITE0.x)*RD[0]+(q[1]-SITE0.z)*RD[1];
 // 沿文化路實際（平滑）中心線放標線：s=沿路距離、v=距中心線（往基地為正）
 const WP=mkPath(ROADS[0].p.map(q=>[q[0],q[1],q[2]]));let sA=0,sB=0;{let a=0;for(let i=0;i<WP.p.length-1;i++){const l=WP.seg[i][1];if(WP.p[i][1]>.05||WP.p[i+1][1]>.05){sB=a;break}a+=l}}
 sA=10;sB-=4;
 // 方向：at() 的 off 為「行進方向右手側」；換算成往基地為正
 const sg=(()=>{const q0=at(WP,400,0),q1=at(WP,400,5);return Math.sign((q1.x-q0.x)*NR[0]+(q1.z-q0.z)*NR[1])})();
 const Q=(s,v)=>{const q=at(WP,s,v*sg);return{x:q.x,z:q.z,ry:q.ry,du:duOf([q.x,q.z])}};
 const wM=new T.MeshBasicMaterial({color:0xf2f2ee}),yM=new T.MeshBasicMaterial({color:0xe8b730}),gs=new Map();
 const mk=(s,v,L,w,m)=>{const k=L+'|'+w;if(!gs.has(k)){const g=new T.PlaneGeometry(L,w);g.rotateX(-Math.PI/2);gs.set(k,g)}const q=Q(s,v);const o=new T.Mesh(gs.get(k),m);o.position.set(q.x,.068,q.z);o.rotation.y=q.ry;S.add(o)};
 const sOf=du=>{let lo=sA,hi=sB;for(let k=0;k<40;k++){const m=(lo+hi)/2;if(Q(m,0).du<du)lo=m;else hi=m}return(lo+hi)/2};
 const gapS=[[sOf(-47),sOf(-35)]],inGap=s=>gapS.some(([a,b])=>s>a&&s<b);
 const sMed=sOf(36);                                   // 分隔島到民治街／長江路口前結束
 const sub=(a,b,v=0)=>{const r=[];for(let s=a;s<=b+.01;s+=Math.min(4,b-a||4)){const q=at(WP,s,v*sg);r.push([q.x,0,q.z])}return r};
 // 依 Google 3D 空拍：中央綠色分隔島（路口斷開）、每向 3 車道（內側 2 道「禁行機車」）＋路邊停車格
 const kerb=new T.MeshStandardMaterial({color:0xb9b3a6,roughness:.9}),bush=new T.MeshStandardMaterial({color:0x5f8a3e,roughness:1}),poleM=new T.MeshStandardMaterial({color:0x8e9398,metalness:.6,roughness:.4});
 const island=(a,b)=>{const p=sub(a,b);ribbon(p,1.2,kerb,0,()=>.22);ribbon(p,.8,bush,0,()=>.42);
   for(const sd of[-1,1]){const q=sub(a,b,sd*.6);const pos=[],idx=[];q.forEach((c,i)=>{pos.push(c[0],.05,c[2],c[0],.22,c[2]);if(i<q.length-1)idx.push(2*i,2*i+2,2*i+1,2*i+1,2*i+2,2*i+3)});
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();S.add(new T.Mesh(g,new T.MeshStandardMaterial({color:0xb9b3a6,roughness:.9,side:T.DoubleSide})))}};
 island(sA,gapS[0][0]-2);island(gapS[0][1]+2,sMed);
 for(let s=gapS[0][1]+20;s<sMed;s+=36){const q=Q(s,0);add(new T.CylinderGeometry(.09,.13,10,8),poleM,q.x,5,q.z);for(const d of[-1,1]){const a=Q(s,d*1.6),h=Q(s,d*3.1);add(new T.BoxGeometry(.1,.1,3.2),poleM,(q.x+a.x)/2,9.8,(q.z+a.z)/2,{ry:q.ry});add(new T.BoxGeometry(.8,.18,.4),poleM,h.x,9.75,h.z,{ry:q.ry})}}
 for(let s=sA;s<sB;s+=2){if(inGap(s+1))continue;for(const v of[9.6,-13.3,13.3]){const d=Q(s+1,v).du;if(v===-13.3&&d>-38&&d<-24||v===13.3&&d>-54&&d<-47)continue;mk(s+1,v,2,.15,wM)}}   // 505 巷、548 巷口的路邊線斷開                                              // 機慢車道線、路邊線（Sean：雄鋒側 3 車道＋機慢車道，對側 3 車道）
 for(let s=sA;s<sB;s+=10){if(inGap(s+2))continue;for(const v of[-4.6,-8.6,3.6,6.6])mk(s+2,v,4,.15,wM)}                                               // 車道虛線
 for(let s=sMed;s<sB;s+=10){if(inGap(s+2))continue;mk(s+2,-.2,4,.15,yM);mk(s+2,.2,4,.15,yM)}                                                          // 分隔島後改雙黃線
 {const sc=(gapS[0][0]+gapS[0][1])/2;for(let v=-12;v<=12;v+=1.2)mk(sc,v+.3,4.5,.6,wM);mk(sc-3.6,-6.6,.4,11.4,wM);mk(sc+3.6,6.6,.4,11.4,wM)}         // 斑馬線、停止線
 const word=(s,v,dir)=>{const[c,g]=cvs(64,256);g.fillStyle='#f2c230';g.font='bold 56px "Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';[...'禁行機車'].forEach((ch,i)=>g.fillText(ch,32,34+i*62));
   const geo=new T.PlaneGeometry(1.4,5.6);geo.rotateX(-Math.PI/2);const o=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}));const q=Q(s,v),q2=Q(s+1,v),dx=(q2.x-q.x)*dir,dz=(q2.z-q.z)*dir;o.rotation.y=Math.atan2(-dx,-dz);o.position.set(q.x,.07,q.z);S.add(o)};
 for(const du of[-90,-20,20,70,120]){const s=sOf(du);if(s<sA+8||s>sMed-8)continue;for(const v of[2.1,5.1]){word(s,v,1);word(s+8,-v*1.25,-1)}}
 // 橋下平面側車道改在 core.js 用 road() 畫
 {const[c,g]=cvs(128,128);g.strokeStyle='#f2f2ee';g.lineWidth=7;g.beginPath();g.arc(30,86,22,0,7);g.stroke();g.beginPath();g.arc(98,86,22,0,7);g.stroke();g.beginPath();g.moveTo(30,86);g.lineTo(56,46);g.lineTo(90,46);g.lineTo(98,86);g.moveTo(56,46);g.lineTo(64,86);g.lineTo(90,46);g.moveTo(48,36);g.lineTo(64,36);g.stroke();
  const bm=new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false});for(let t=sA+20;t<sB;t+=45){if(inGap(t))continue;for(const v of[11.2]){const q=Q(t,v),q2=Q(t+1,v),geo=new T.PlaneGeometry(1.6,1.6);geo.rotateX(-Math.PI/2);const o=new T.Mesh(geo,bm),d=v>0?1:-1;o.rotation.y=Math.atan2(-(q2.x-q.x)*d,-(q2.z-q.z)*d);o.position.set(q.x,.07,q.z);S.add(o)}}}   // 機慢車道腳踏車圖示
 {const tr=new T.CylinderGeometry(.14,.2,3.4,7),cr=crownGeo('round').scale(2,2,2),trM=new T.MeshStandardMaterial({color:0x6b5440,roughness:1}),lf=LEAFV.clone();lf.color.set(0x5f8a45).convertSRGBToLinear().multiplyScalar(1.5);for(let t=sA+6;t<sMed;t+=11){if(inGap(t)||inGap(t+3)||inGap(t-3))continue;const q=Q(t,0);add(tr,trM,q.x,1.9,q.z);const c=add(cr,lf,q.x,4.6+(t%3)*.3,q.z);c.scale.set(1,1.15,1);c.rotation.y=t}}   // 分隔島行道樹
 window.__WPS={WP,Q,sg,sB};}
// 退縮步道與人行道的分界：銅色收邊線
strip(-28,24,21.52,21.67,new T.MeshStandardMaterial({color:0x9c7a45,metalness:.4,roughness:.5}),0.1);
strip(-28,24,25.55,25.7,new T.MeshStandardMaterial({color:0x9c7a45,metalness:.4,roughness:.5}),0.1);
// 路人（比例尺）
{const skin=new T.MeshStandardMaterial({color:0xd9b08c}),cols=[0x2f3a4a,0x8a3b3b,0xd8d2c4,0x3c5a3a,0x5a4a7a,0x1f1f22,0xc49a5c],bg=new T.CylinderGeometry(.24,.2,1.05,10),lg=new T.CylinderGeometry(.16,.12,.6,8),hg=new T.SphereGeometry(.12,10,8),legM=new T.MeshStandardMaterial({color:0x2b2b30});
 [[-24.5,14.8],[-22,18.6],[-16,15.6],[-9,19.4],[-4,14.6],[3,18.2],[9,15.2],[16,19],[24,14.9],[31,18.4],[-26,-17],[-12,-17.6],[5,-17.2],[19,-18],[-35,15.5],[36,15.8]].forEach(([du,v],i)=>{const[x,z]=SW(du,v);const h=.92+((i*37)%11)/100;
   const b=add(bg,new T.MeshStandardMaterial({color:cols[i%7],roughness:.9}),x,(0.6+.52)*h,z);b.scale.setScalar(h);const l=add(lg,legM,x,.3*h,z);l.scale.setScalar(h);add(hg,skin,x,1.72*h,z).scale.setScalar(h)})}
// 尺寸標示（「路寬與退縮」視角才顯示）
const DIM=new T.Group();DIM.visible=false;S.add(DIM);
{const lm=new T.MeshBasicMaterial({color:0xffd27a,depthTest:false}),dl=(du,v0,v1,y,txt,sz=1)=>{const[x0,z0]=SW(du,v0),[x1,z1]=SW(du,v1),L=Math.hypot(x1-x0,z1-z0);
   const bar=new T.Mesh(new T.BoxGeometry(L,.12,.12),lm);bar.position.set((x0+x1)/2,y,(z0+z1)/2);bar.rotation.y=-Math.atan2(z1-z0,x1-x0);bar.renderOrder=9;DIM.add(bar);
   for(const[x,z]of[[x0,z0],[x1,z1]]){const t=new T.Mesh(new T.BoxGeometry(.12,y+.6,.12),lm);t.position.set(x,(y+.6)/2,z);t.renderOrder=9;DIM.add(t)}
   const fnt='bold 54px "Noto Sans TC",sans-serif',m0=cvs(8,8)[1];m0.font=fnt;const W=Math.ceil(m0.measureText(txt).width/2)*2+80;const[c,g]=cvs(W,128);g.fillStyle='rgba(20,22,28,.82)';g.beginPath();g.roundRect?g.roundRect(4,8,W-8,112,56):g.rect(4,8,W-8,112);g.fill();g.fillStyle='#ffe2a6';g.font=fnt;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W/2,66);
   const sp=new T.Sprite(new T.SpriteMaterial({map:tex(c),depthTest:false,transparent:true}));sp.scale.set(3.25*sz*W/128,3.25*sz,1);sp.position.set((x0+x1)/2,y+2.4*sz,(z0+z1)/2);sp.renderOrder=10;DIM.add(sp)};
 dl(-12,-15.5,14.2,.4,'文化路 約 30 m（雄鋒側 3＋機慢車道、對側 3 車道）',.9);dl(-16,14.2,21.6,.4,'人行道到基地線 約 7 m',1);dl(-8,21.6,25.6,.4,'退縮步道 4 m',1);dl(-24,-19.8,21.6,9,'對面建築到雄鋒基地線 約 41 m',1)}
// 長椅
for(const du of[-20,20,30]){const[x,z]=SW(du,18.3);add(new T.BoxGeometry(3,.45,.6),new T.MeshStandardMaterial({color:0x8a6a48,roughness:.8}),x,.45,z,{ry:-Math.atan2(RD[1],RD[0])})}
/* ---- 對面：資訊公園（文化路西北側三角公園） ---- */
/* 範圍照 OSM 的資訊公園輪廓（約 1,150 m²）；西側的文化路二段 505 巷可以通車，公園不能蓋過去（Sean 2026/12/27） */
const PARK=[[-71,-40],[-7,-67],[-51,-13]];
GREENS.push(PARK);
shapeMesh(PARK,M.grass,0.05);
{const pathM=new T.MeshStandardMaterial({color:0xd8cdb4,roughness:1});
 const a=PARK[0],b=PARK[1],c=PARK[2],cx=(a[0]+b[0]+c[0])/3,cz=(a[1]+b[1]+c[1])/3;
 for(const p of[a,b,c]){const dx=p[0]-cx,dz=p[1]-cz,L=Math.hypot(dx,dz)*.8;const m=new T.Mesh(new T.PlaneGeometry(L,2.2),pathM);m.rotation.x=-Math.PI/2;m.rotation.z=-Math.atan2(dz,dx);m.position.set(cx+dx*.4,.07,cz+dz*.4);S.add(m)}
 const pv=new T.Mesh(new T.CylinderGeometry(5,5,.12,24),pathM);pv.position.set(cx,.08,cz);S.add(pv);
 add(new T.CylinderGeometry(3.2,3.6,.4,6),M.stone,cx,3.4,cz);for(let i=0;i<6;i++){const q=i/6*Math.PI*2;add(new T.CylinderGeometry(.15,.15,3.2),M.dark,cx+Math.cos(q)*3,1.6,cz+Math.sin(q)*3)}
 window.__PARKC=[cx,cz]}
