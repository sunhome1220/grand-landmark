// 車流、路燈與 YouBike
/* ---------- 車流（文化路／華江橋、台64） ---------- */
const PATHS=[mkPath(ROADS[0].p),mkPath(ROADS.find(r=>r.name==='台64').p)];
const cars=[];let carSync=()=>{};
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
 const bodyMat=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.3,metalness:.25,clearcoat:1,clearcoatRoughness:.1}),busMat=new T.MeshStandardMaterial({color:0x2a6fb0,roughness:.4,metalness:.3});
 nightMats.push(hM,rlM);
 /* 64 台車的同一種零件合併成一批（InstancedMesh）：每格 896 次繪製降為 10 次。cars[].m 只記位置、方向、要不要顯示，移動後由 carSync() 寫進各批 */
 const B=new Map(),part=(key,g,mat,k,x=0,y=0,z=0,s=1,col)=>{let b=B.get(key);if(!b)B.set(key,b={g,mat,L:[]});b.L.push({k,l:new T.Matrix4().makeScale(s,s,1).setPosition(x,y,z),col})};
 for(let i=0;i<64;i++){const pth=PATHS[i<42?0:1],dir=i%2?1:-1,lane=(pth===PATHS[1]?[3.6,7.4,10.8][i%3]*.8:(dir*window.__WPS.sg>0?[2.1,5.1,8.1,11.1][(i>>1)%4]:[2.6,6.6,10.7][(i>>1)%3]));
  const K=i%11===0?BUS:(i%3===0?SUV:SEDAN),n=K===BUS?'bus':K===SUV?'suv':'sedan',half=K===BUS?1.25:(K===SUV?.89:.83);
  part(n+'B',K.body,K===BUS?busMat:bodyMat,i,0,0,0,1,K===BUS?null:cols[i%cols.length]);part(n+'G',K.glass,gM,i);
  for(const x of K.wx)for(const z of[-half,half]){part('tire',tire,tM,i,x,K.r,z,K.r);part('rim',rim,rM,i,x,K.r,z,K.r)}
  const L=K===BUS?5.5:(K===SUV?2.38:2.33),hy=K===BUS?.9:(K===SUV?.82:.66);
  for(const z of[-half+.3,half-.3]){part('head',lamp,hM,i,L,hy,z);part('tail',lamp,rlM,i,-L,hy,z)}
  cars.push({m:new T.Object3D(),pth,dir,off:dir*lane,s:rnd()*pth.L,v:(i%11===0?8:10)+rnd()*6})}
 const c=new T.Color(),w=new T.Matrix4(),zero=new T.Matrix4().makeScale(0,0,0);
 for(const[key,b]of B){const im=b.im=new T.InstancedMesh(b.g,b.mat,b.L.length);b.L.forEach((p,i)=>{im.setMatrixAt(i,zero);if(p.col!=null)im.setColorAt(i,c.set(p.col))});
  im.castShadow=/B$/.test(key);im.frustumCulled=false;im.userData.dyn=true;im.__yr=1;im.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(im)}   /* __yr：不參加年份比對 */
 carSync=()=>{for(const q of cars)q.m.updateMatrix();for(const b of B.values()){b.L.forEach((p,i)=>b.im.setMatrixAt(i,cars[p.k].m.visible?w.multiplyMatrices(cars[p.k].m.matrix,p.l):zero));b.im.instanceMatrix.needsUpdate=true}};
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
