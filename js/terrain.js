// 學校、捷運站、新北大橋、地形遠山、淡江大橋與夜間燈點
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
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));m.material.__lin=1;dimN(m.material,.3);m.position.set(cx,0,cz);S.add(m);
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
