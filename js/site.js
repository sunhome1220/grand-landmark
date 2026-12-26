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
 // 車道（依一樓平面圖）：由民治街8巷垂直進入，坡道朝大樓方向下行，左緣呈弧形加寬，於大樓背面下方右轉進入地下室
 const rampM=new T.MeshStandardMaterial({color:0x3a3d42,roughness:.9}),line=new T.MeshBasicMaterial({color:0xd8c060}),arw=new T.MeshBasicMaterial({color:0xf2f2f2});
 const XR=-17.8,ZS=-31.3,ZB=-21.4,ZT=-12.7,xl=z=>{const t=Math.max(0,(z-ZB)/(ZT-ZB));return -10+(-6.8+10)*Math.sin(t*Math.PI/2)*1+0*t}; // 左緣：-10 → -6.8（弧形外擴）
 flat(XR*-1-10,ZB-ZS,new T.MeshStandardMaterial({color:0x5a5d62,roughness:.9}),(XR-10)/2,(ZS+ZB)/2,.15);   // 進場段
 {const N=16,pos=[],idx=[];for(let i=0;i<=N;i++){const z=ZB+(ZT-ZB)*i/N;pos.push(xl(z),.16,z,XR,.16,z)}
  for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
  const m=new T.Mesh(geo,rampM);m.material.side=T.DoubleSide;m.receiveShadow=true;g.add(m);
  for(let i=0;i<=N;i+=1){const z=ZB+(ZT-ZB)*i/N,w=XR-xl(z);const s=gAdd(new T.BoxGeometry(Math.abs(w)-.4,.02,.12),line,(xl(z)+XR)/2,.17,z);s.material=line}   // 坡道止滑紋（同平面圖放射線）
  for(let i=0;i<N;i++){const z0=ZB+(ZT-ZB)*i/N,z1=ZB+(ZT-ZB)*(i+1)/N,x0=xl(z0),x1=xl(z1),L=Math.hypot(x1-x0,z1-z0);const w=gAdd(new T.BoxGeometry(.35,1.1,L+.05),M.stone,(x0+x1)/2,.55,(z0+z1)/2);w.rotation.y=Math.atan2(x1-x0,z1-z0)}
  gAdd(new T.BoxGeometry(.35,1.1,ZT-ZS),M.stone,XR-.2,.55,(ZS+ZT)/2)}
 for(const z of[-24.6,-19.5,-15.5]){const a=new T.Mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(-.5,-1.2),new T.Vector2(.5,-1.2),new T.Vector2(.5,.2),new T.Vector2(1.1,.2),new T.Vector2(0,1.4),new T.Vector2(-1.1,.2),new T.Vector2(-.5,.2)])),arw);a.rotation.x=-Math.PI/2;a.position.set(-12.2,.18,z);g.add(a)}  // 入口方向（進）
 {const a=new T.Mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(-.5,-1.2),new T.Vector2(.5,-1.2),new T.Vector2(.5,.2),new T.Vector2(1.1,.2),new T.Vector2(0,1.4),new T.Vector2(-1.1,.2),new T.Vector2(-.5,.2)])),arw);a.rotation.set(-Math.PI/2,0,Math.PI);a.position.set(-15.6,.18,-20);g.add(a)}  // 出口方向（出）
 flat(.14,ZT-ZS,line,-13.9,(ZS+ZT)/2,.175);
 gAdd(new T.BoxGeometry(XR*-1-6.8+.6,3.6,.3),new T.MeshStandardMaterial({color:0x111214,roughness:1}),(XR-6.8)/2,1.8,ZT-.05);   // 地下室入口（大樓背面）
 gAdd(new T.BoxGeometry(XR*-1-6.8+1.6,.45,4),M.stone,(XR-6.8)/2,3.9,ZT-2);                                                    // 入口雨遮
 gAdd(new T.BoxGeometry(.15,1.6,.15),new T.MeshStandardMaterial({color:0xffd23a}),-10.4,.8,-25.6);
 gAdd(new T.BoxGeometry(3.4,.1,.1),new T.MeshStandardMaterial({color:0xffd23a}),-12.1,1.55,-25.6);                    // E-TAG 柵欄（入口側）
 // 公立托嬰中心（公益設施，車道右側）：依官方外觀 3D 示意圖，為貼著主塔背面的 3 層獨立量體（米色石材＋深色玻璃帶），屋頂有樓梯間
 {const kw=new T.MeshStandardMaterial({color:0xd9cbb2,roughness:.8}),dg=new T.MeshStandardMaterial({color:0x1c2128,roughness:.15,metalness:.5}),
   X0=-26.6,Z0=-20.1,W=15.4,D=9.4,FL=4.2,NF=3,H=FL*NF,xa=X0-W/2,xb=X0+W/2,za=Z0-D/2,zb=Z0+D/2;
  gAdd(new T.BoxGeometry(W,H,D),kw,X0,H/2,Z0);
  gAdd(new T.BoxGeometry(W+.3,.9,D+.3),kw,X0,H+.45,Z0);gAdd(new T.BoxGeometry(W+.5,.12,D+.5),M.stone,X0,H+.95,Z0);   // 女兒牆
  for(let f=0;f<NF;f++){const y=f*FL;
   gAdd(new T.BoxGeometry(W+.12,.28,D+.12),M.stone,X0,y+FL-.1,Z0);                       // 樓層石材腰帶
   const gy=y+(f?.95:.4),gh=f?2.6:3.1;
   for(const[cx,w]of[[X0-4.6,4.6],[X0+1.6,6.2]])gAdd(new T.BoxGeometry(w,gh,.1),dg,cx,gy+gh/2,za-.03);   // 正面（548巷側）玻璃帶，中間留石柱
   gAdd(new T.BoxGeometry(.1,gh,D-2.4),dg,xa-.03,gy+gh/2,Z0+.4);                         // 民治街側
   gAdd(new T.BoxGeometry(.1,gh,D-3),dg,xb+.03,gy+gh/2,Z0-.6);                           // 車道側
   for(const cx of[X0-6.8,X0-2.2,X0+5])gAdd(new T.BoxGeometry(.5,FL,.35),kw,cx,y+FL/2,za-.12)}   // 立面直向石柱
  gAdd(new T.BoxGeometry(2.4,2.6,.18),new T.MeshStandardMaterial({color:0x5a4632,roughness:.6}),xb-1.8,1.3,za-.12);   // 1F 出入口
  gAdd(new T.BoxGeometry(4,.25,1.6),M.stone,xb-1.8,2.9,za-.8);                           // 入口雨遮
  gAdd(new T.BoxGeometry(6,.7,.12),M.gold,X0-1,FL-.65,za-.2);                            // 招牌
  {const bx=xb-3,bz=za+3.2;gAdd(new T.BoxGeometry(5,3.4,4.6),kw,bx,H+1.7,bz);              // 屋頂樓梯間（示意圖上的框架造型）
   for(const[dx,dz,w,d]of[[0,-2.31,3.6,.1],[-2.51,0,.1,3.2]])gAdd(new T.BoxGeometry(w,2.3,d),dg,bx+dx,H+1.85,bz+dz);
   gAdd(new T.BoxGeometry(5.4,.3,5),M.stone,bx,H+3.5,bz)}
  for(let i=0;i<3;i++)flat(2.6,2.6,lawn,X0-5+i*3.6,Z0+1,H+.03)}                            // 屋頂小綠化（示意）
 // 喬木位置（給下方樹木產生器）
 window.__GTREES=[[24,-13],[21.5,-21],[22,-29.5],[14,-30],[3,-26],[-4,-13.8],[16,-14],[4,-14]];
 window.__GLOCAL=(x,z)=>{const v=new T.Vector3(x,0,z).applyEuler(g.rotation).add(g.position);return[v.x,v.z]};
}
strip(-33,58,13.8,14.2,new T.MeshStandardMaterial({color:0x9a958c}),0.12); // 路緣石
// 植栽槽與矮籬
for(let du=-40;du<=50;du+=10){if(Math.abs(du)<=10||du===-30)continue;const[x,z]=SW(du,15.8);add(new T.BoxGeometry(2.2,.5,2.2),M.stone,x,.3,z,{ry:-Math.atan2(RD[1],RD[0])})}
for(const du of[-19,16]){const[x,z]=SW(du,25.2);add(new T.BoxGeometry(13,.8,.8),new T.MeshStandardMaterial({color:0x4e7a3c,roughness:1}),x,.45,z,{ry:-Math.atan2(RD[1],RD[0])})}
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
 for(let s=sA;s<sB;s+=2){if(inGap(s+1))continue;for(const v of[9.6,-13.3,13.3])mk(s+1,v,2,.15,wM)}                                              // 機慢車道線、路邊線（Sean：雄鋒側 3 車道＋機慢車道，對側 3 車道）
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
 [[-28,14.8],[-22,18.6],[-16,15.6],[-9,19.4],[-4,14.6],[3,18.2],[9,15.2],[16,19],[24,14.9],[31,18.4],[-26,-17],[-12,-17.6],[5,-17.2],[19,-18],[-35,15.5],[36,15.8]].forEach(([du,v],i)=>{const[x,z]=SW(du,v);const h=.92+((i*37)%11)/100;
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
for(const du of[-30,-20,20,30]){const[x,z]=SW(du,18.3);add(new T.BoxGeometry(3,.45,.6),new T.MeshStandardMaterial({color:0x8a6a48,roughness:.8}),x,.45,z,{ry:-Math.atan2(RD[1],RD[0])})}
/* ---- 對面：資訊公園（文化路西北側三角公園） ---- */
const PARK=[SW(-21.4,-61),SW(55,-15),SW(-16.8,-14)];
GREENS.push(PARK);
shapeMesh(PARK,M.grass,0.05);
{const pathM=new T.MeshStandardMaterial({color:0xd8cdb4,roughness:1});
 const a=PARK[0],b=PARK[1],c=PARK[2],cx=(a[0]+b[0]+c[0])/3,cz=(a[1]+b[1]+c[1])/3;
 for(const p of[a,b,c]){const dx=p[0]-cx,dz=p[1]-cz,L=Math.hypot(dx,dz)*.8;const m=new T.Mesh(new T.PlaneGeometry(L,2.2),pathM);m.rotation.x=-Math.PI/2;m.rotation.z=-Math.atan2(dz,dx);m.position.set(cx+dx*.4,.07,cz+dz*.4);S.add(m)}
 const pv=new T.Mesh(new T.CylinderGeometry(5,5,.12,24),pathM);pv.position.set(cx,.08,cz);S.add(pv);
 add(new T.CylinderGeometry(3.2,3.6,.4,6),M.stone,cx,3.4,cz);for(let i=0;i<6;i++){const q=i/6*Math.PI*2;add(new T.CylinderGeometry(.15,.15,3.2),M.dark,cx+Math.cos(q)*3,1.6,cz+Math.sin(q)*3)}
 window.__PARKC=[cx,cz]}
