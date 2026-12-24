// 僑蓮雄鋒塔身、頂冠、屋突與 RF 頂樓公設（基座在 podium.js，基地周邊在 site.js）
// core & wings
/* 塔身（Sean 2026/12/23 要求外觀和室內對得起來）：依官方標準層 key plan 重畫，比例用 A2／A7 家配圖換算（1 px≈2.55 cm，誤差約 ±5%），
   柱位和正面三等分、側面兩根大柱夾天井，跟 Sean 提供的兩張工地實景一致。x 正向＝548 巷側、z 正向＝文化路。
   BX 正背面兩根大柱中心、CX 角柱中心、XW 側面外牆、ZW 側翼外牆（主臥窗那道）、ZC 中央兩戶外牆（廚房窗那道） */
const TWR={BX:5.4,CX:15.7,XW:14.95,ZW:11.05,ZC:13.27,S1:10.4,S2:12.8,WL:-5.4,WR:9};
{const{BX,CX,XW,ZW,ZC,S1,S2,WL,WR}=TWR,H=CORE_TOP-PH,NF=31;
 /* 量體：一個外輪廓往上擠出，沒有內部的面，人在室內往外看才不會被擋 */
 const half=t=>[[XW,2.7],[XW,ZW],[4.77,ZW],[4.77,ZC],[1.95,ZC],[1.95,ZW],[.08,ZW],[.08,ZC],[-.08,ZC],[-.08,ZW],[-1.95,ZW],[-1.95,ZC],[-4.77,ZC],[-4.77,ZW],[-XW,ZW],[-XW,2.7]].map(([x,z])=>[x,t*z]);
 const out=[...half(1),[WL,2.7],[WL,-2.7],...half(-1).reverse(),[WR,-2.7],[WR,2.7]];
 const prism=(pts,h)=>{const g=new T.ExtrudeGeometry(new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z))),{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);return g};
 const mB=new T.MeshStandardMaterial({color:0x2f2c2b,roughness:.7,metalness:.1}),mBand=new T.MeshStandardMaterial({color:0x4a4543,roughness:.55,metalness:.12}),mOrn=new T.MeshStandardMaterial({color:0x322f2e,roughness:.45,metalness:.3}),
  mRl=new T.MeshStandardMaterial({color:0x8d95a3,roughness:.25,metalness:.25}),mFr=new T.MeshStandardMaterial({color:0x777a7e,roughness:.5,metalness:.3}),
  mGl=new T.MeshStandardMaterial({color:0x46525d,roughness:.12,metalness:.45}),mGL=new T.MeshStandardMaterial({color:0x4a545c,roughness:.15,metalness:.4,emissive:0xffc884,emissiveIntensity:0});nightMats.push(mGL);NP.winI(mGL);
 {const b=new T.Mesh(prism(out,H),[M.roof,mB]);b.position.y=PH;b.castShadow=b.receiveShadow=true;tower.add(b);window.TBODY=b}
 const L=new Map(),put=(m,k,s,t,w,h,d,x,y,z,ry)=>{let a=L.get(m);if(!a)L.set(m,a=[]);a.push({k,s,t,v:[w,h,d,x,PH+k*FH+y,z,ry||0]})};
 const G2=new Set([mGl,mGL]);let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 /* 窗：玻璃是單面，只朝外看得到 */
 const winZ=(k,s,t,x,w,y0,y1,z)=>put(rn()<.55?mGL:mGl,k,s,t,w,y1-y0,1,s*x,(y0+y1)/2,t*(z+.012),t>0?0:Math.PI);
 const winX=(k,s,t,z,w,y0,y1,x)=>put(rn()<.55?mGL:mGl,k,s,t,w,y1-y0,1,s*(x+.012),(y0+y1)/2,t*z,s>0?Math.PI/2:-Math.PI/2);
 for(let k=0;k<NF;k++)for(const t of[1,-1]){
  for(const s of[1,-1]){
   // 中央戶（A2／A3／A7／A8）：廚房窗四等分、工作陽台矮牆、主臥窗外凹槽
   winZ(k,s,t,3.36,2.66,.96,2.4,ZC);for(const x of[2.03,2.7,3.36,4.02,4.69])put(mFr,k,s,t,.06,1.44,.05,s*x,1.68,t*(ZC+.02));put(mFr,k,s,t,2.7,.06,.05,s*3.36,1.14,t*(ZC+.02));
   put(mBand,k,s,t,1.86,1.2,.16,s*1.02,.6,t*(ZC-.14));winZ(k,s,t,1.3,1.1,.95,2.25,ZW);
   winZ(k,s,t,6.66,1.24,.45,2.23,ZW);put(mFr,k,s,t,1.24,.05,.05,s*6.66,1.12,t*(ZW+.02));put(mFr,k,s,t,.05,1.1,.05,s*6.66,1.68,t*(ZW+.02));
   put(mBand,k,s,t,1.34,.15,.61,s*6.7,-.08,t*(ZW+.3));put(mBand,k,s,t,1.42,.45,.15,s*6.74,.08,t*(ZW+1.1));
   // 大戶型（A1／A5／A6／A9）：前陽台玻璃欄杆、兩個房間窗
   winZ(k,s,t,8.8,2.3,.05,2.3,ZW);put(mFr,k,s,t,.05,2.25,.05,s*8.8,1.18,t*(ZW+.02));put(mBand,k,s,t,2.45,.35,1.45,s*8.7,-.15,t*(ZW+.72));put(mRl,k,s,t,2.4,1.12,.05,s*8.7,.62,t*(ZW+1.42));
   winZ(k,s,t,11.65,1.25,.85,2.35,ZW);put(mFr,k,s,t,.05,1.5,.05,s*11.65,1.6,t*(ZW+.02));put(mOrn,k,s,t,1.55,.95,1.0,s*11.63,.05,t*(ZW+.5));put(mOrn,k,s,t,1.0,.6,1.22,s*11.63,.05,t*(ZW+.61));
   winZ(k,s,t,14.05,1.55,.85,2.35,ZW);put(mFr,k,s,t,.05,1.5,.05,s*14.05,1.6,t*(ZW+.02));put(mBand,k,s,t,1.75,.95,.55,s*14.05,-.02,t*(ZW+.27));
   // 側面：浴室外凸（A5、A9 較大）、房間窗、樓板帶
   const big=(s<0)===(t>0);winX(k,s,t,5.1,1.2,.85,2.35,XW);put(mBand,k,s,t,.6,.95,1.8,s*(XW+.3),-.02,t*5.1);
   if(big)winX(k,s,t,8.6,.5,1.3,2.1,XW+2);else{winX(k,s,t,9.5,1.6,.85,2.35,XW);put(mBand,k,s,t,.6,.95,2.4,s*(XW+.3),-.02,t*9.4)}
   winZ(k,s,-t,s<0?12.4:12,2.2,1,2.4,-2.7);                                                         // 天井兩側的廚房窗
   }
 }
 for(let k=0;k<=NF;k++)for(const s of[1,-1])put(mBand,k,s,0,.55,.5,5.9,s*15.9,-.25,0);                 // 天井外緣每層一道樑
 /* 中央兩戶外側的雨遮（Sean 12/23 指正不是平的）：依 A2／A7 家配圖，柱邊只凸出 10 cm，往兩戶交界斜出到 56 cm，俯看是淺 V 字；
    上緣再加一道薄收邊。工作陽台外有 4 支直立格柵（家配圖）遮冷氣主機 */
 for(let k=0;k<NF;k++)for(const t of[1,-1])for(const s of[1,-1])for(const x of[.26,.46,.66,.86])put(mFr,k,s,t,.07,2.6,.14,s*x,1.55,t*(ZC+.02));
 {const pts=[[-4.77,13],[4.77,13],[4.77,13.33],[0,13.79],[-4.77,13.33]],lip=[[-4.77,13],[4.77,13],[4.77,13.4],[0,13.87],[-4.77,13.4]];for(const t of[1,-1])for(const[P0,h,y0]of[[pts,.7,-.45],[lip,.12,.25]]){const g=prism(t>0?P0:P0.map(([x,z])=>[x,-z]).reverse(),h),im=new T.InstancedMesh(g,mBand,NF+1),o=new T.Object3D();
   for(let k=0;k<=NF;k++){o.position.set(0,PH+k*FH+y0,0);o.updateMatrix();im.setMatrixAt(k,o.matrix)}im.castShadow=im.receiveShadow=true;tower.add(im)}}
 const bx=new T.BoxGeometry(1,1,1),pl=new T.PlaneGeometry(1,1),o=new T.Object3D(),IMS=[];
 const setM=(im,i,v,hide)=>{o.position.set(v[3],v[4],v[5]);o.rotation.set(0,v[6],0);if(hide)o.scale.setScalar(0);else o.scale.set(v[0],v[1],v[2]);o.updateMatrix();im.setMatrixAt(i,o.matrix)};
 for(const[m,a]of L){const im=new T.InstancedMesh(G2.has(m)?pl:bx,m,a.length);a.forEach((e,i)=>setM(im,i,e.v));im.castShadow=!G2.has(m);im.receiveShadow=true;im.frustumCulled=false;tower.add(im);IMS.push([im,a])}
 /* 看室內時，把那一戶外牆上的窗框、欄杆、樓板帶收起來（室內模型自己有一套，免得重疊擋住） */
 let hk='';window.TFAC={hole(F,s,t){const key=F==null?'':F+'/'+s+'/'+t;if(key===hk)return;hk=key;for(const[im,a]of IMS){a.forEach((e,i)=>setM(im,i,e.v,F!=null&&e.k===F-5&&e.s===s&&e.t===t));im.instanceMatrix.needsUpdate=true}}};
 // 柱子（石材）：[|x|, 寬, z 內, z 外, 頂高]；背面的大柱、角柱一路落地
 const CZ=[[BX,1.26,ZW-.1,13.42,CORE_TOP+9],[S1,.94,ZW-.1,12.72,CORE_TOP+5],[S2,.76,ZW-.1,12.66,CORE_TOP+5],[CX,1.5,ZW-.1,12.6,CORE_TOP+7.5]];
 for(const[x,w,z0,z1,top]of CZ)for(const s of[1,-1])for(const t of[1,-1]){const y0=t<0&&(x===BX||x===CX)?0:PH;tAdd(new T.BoxGeometry(w,top-y0,z1-z0),M.stone,s*x,(top+y0)/2,t*(z0+z1)/2)}
 for(const s of[1,-1])for(const t of[1,-1]){
  tAdd(new T.BoxGeometry(1.85,CORE_TOP+7,1.25),M.stone,s*16,(CORE_TOP+7)/2,t*3.5);                    // 側面兩根大柱（夾著天井）
  tAdd(new T.BoxGeometry(.95,CORE_TOP+2.6-PH,.9),M.stone,s*16,(CORE_TOP+2.6+PH)/2,t*6.5);              // 側面小柱
  const big=(s<0)===(t>0),w=big?2:.75,z0=big?6.95:6.95,z1=big?10.2:8.3;tAdd(new T.BoxGeometry(w,H,z1-z0),mB,s*(XW+w/2),PH+H/2,t*(z0+z1)/2);   // 浴室外凸
  tAdd(new T.BoxGeometry(.15,H,.72),mB,s*7.42,PH+H/2,t*(ZW+.36));                                      // 主臥凹槽和鄰戶陽台之間的短牆
  tAdd(new T.BoxGeometry(.22,6,.12),M.dark,s*S2,CORE_TOP+2.2,t*12.72);tAdd(new T.BoxGeometry(.3,9,.14),M.dark,s*CX,CORE_TOP+3.4,t*12.68)}   // 柱頂深色飾條
 /* 石材分縫：屋頂看得到的那段，每 75 cm 一道深色橫縫（一個 InstancedMesh） */
 {const jm=new T.MeshStandardMaterial({color:0x6e6455,roughness:.9}),list=[];
  for(const s of[-1,1])for(const t of[-1,1]){for(const[x,w,z0,z1,top]of CZ)for(let y=CORE_TOP+.75;y<top;y+=.75)list.push([s*x,y,t*(z0+z1)/2,w+.02,z1-z0+.02]);for(let y=CORE_TOP+.75;y<CORE_TOP+7;y+=.75)list.push([s*16,y,t*3.5,1.87,1.27])}
  const im=new T.InstancedMesh(new T.BoxGeometry(1,.018,1),jm,list.length);o.rotation.set(0,0,0);
  list.forEach(([x,y,z,w,d],i)=>{o.position.set(x,y,z);o.scale.set(w,1,d);o.updateMatrix();im.setMatrixAt(i,o.matrix)});tower.add(im)}
 // 屋頂板（RF 地坪墊高 1.4 m），讓出兩側天井
 {const r=new T.Mesh(prism(out,1.4),M.stone);r.position.y=CORE_TOP;r.castShadow=r.receiveShadow=true;tower.add(r)}
 // 頂冠：兩根大柱撐起的方框，橫樑跟雨遮一樣在中央折出去（俯看淺 V 字，官方外觀圖）＋垂直格柵＋金色四瓣徽飾（正背面中央、正背面兩側較低的一組、側面天井上方）
 const beam=(P0,h,y,m)=>{const area=P0.reduce((q,[x,z],i)=>{const[x2,z2]=P0[(i+1)%P0.length];return q+x*z2-x2*z},0);const o=new T.Mesh(prism(area>0?P0:[...P0].reverse(),h),m);o.position.y=y;o.castShadow=o.receiveShadow=true;tower.add(o)};
 const fin=new T.MeshStandardMaterial({color:0x3a3a3c,roughness:.4,metalness:.6});
 const flower=(x,y,z,r,ry)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry||0;tower.add(g);const add=(geo,px,py)=>{const m=new T.Mesh(geo,M.gold);m.position.set(px,py,0);m.castShadow=true;g.add(m)};
   for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;add(new T.TorusGeometry(r*.48,r*.11,8,28),Math.cos(a)*r*.5,Math.sin(a)*r*.5)}add(new T.TorusGeometry(r*1.02,r*.08,8,40),0,0);add(new T.SphereGeometry(r*.22,12,8),0,0)};
 for(const z of[1,-1]){
   beam([[-6.03,12.2],[6.03,12.2],[6.03,13.42],[4.77,13.42],[0,13.95],[-4.77,13.42],[-6.03,13.42]].map(([x,q])=>[x,z*q]),1.4,CORE_TOP+7.6,M.stone);
   beam([[-4.77,12.9],[4.77,12.9],[4.77,13.38],[0,13.84],[-4.77,13.38]].map(([x,q])=>[x,z*q]),2.1,CORE_TOP-.4,mBand);
   for(let x=-4.5;x<=4.5;x+=.75)tAdd(new T.BoxGeometry(.18,8.6,.35),fin,x,CORE_TOP+3,z*12.6);
   flower(0,CORE_TOP+4,z*13.75,2.2);
   for(const s of[-1,1]){tAdd(new T.BoxGeometry(4.84,1.1,1.1),M.stone,s*8.45,CORE_TOP+4.45,z*12.17);tAdd(new T.BoxGeometry(3.9,1.7,.3),mBand,s*7.98,CORE_TOP+.6,z*12.3);for(let x=-2;x<=2;x+=.6)tAdd(new T.BoxGeometry(.13,5.4,.25),fin,s*7.82+x,CORE_TOP+2,z*12)}
 }
 for(const s of[-1,1]){beam([[15.1,-4.12],[16.92,-4.12],[16.92,-2.9],[17.35,0],[16.92,2.9],[16.92,4.12],[15.1,4.12]].map(([x,q])=>[s*x,q]),1.3,CORE_TOP+5.7,M.stone);for(let z=-2.4;z<=2.4;z+=.6)tAdd(new T.BoxGeometry(.25,8,.13),fin,s*16,CORE_TOP+2.6,z);flower(s*17.05,CORE_TOP+3.6,0,1.6,Math.PI/2)}
 // 夜間照明：飾柱由上往下的暖色洗牆、頂冠格柵背光、尖頂點光（只在夜景顯示）
 {const g=new T.Group();g.visible=false;tower.add(g);window.TNL=g;NP.reg(i=>g.children.forEach(m=>{m.visible=i===0||i===1&&m.position.y>CORE_TOP}));   /* 雄鋒外觀燈：21 點後只留頂冠，24 點後全熄（示意） */
  const grad=(stops)=>{const[c,x]=cvs(8,256);const lg=x.createLinearGradient(0,0,0,256);stops.forEach(([o,a])=>lg.addColorStop(o,`rgba(255,214,150,${a})`));x.fillStyle=lg;x.fillRect(0,0,8,256);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t};
  const add=(w,h,x,y,z,ry,mat)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=3;g.add(m);return m};
  const wash=new T.MeshBasicMaterial({map:grad([[0,.95],[.12,.55],[.35,.12],[.8,.05],[.94,.2],[1,.45]]),transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  const pils=[];for(const t of[1,-1])for(const sd of[-1,1])pils.push([sd*TWR.BX,t*13.42,CORE_TOP+9,1.26],[sd*TWR.S1,t*12.72,CORE_TOP+5,.94],[sd*TWR.S2,t*12.66,CORE_TOP+5,.76],[sd*TWR.CX,t*12.6,CORE_TOP+7.5,1.5]);
  for(const[x,z,top,wd]of pils){const h=top-PH,fz=z+Math.sign(z)*.04;add(wd*.96,h,x,PH+h/2,fz,z>0?0:Math.PI,wash)}
  const back=new T.MeshBasicMaterial({map:grad([[0,.15],[.3,.85],[.75,.9],[1,.25]]),transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  for(const z of[1,-1]){add(9.4,8.6,0,CORE_TOP+3,z*12.3,0,back);for(const sd of[-1,1])add(4.4,5,sd*7.82,CORE_TOP+2,z*11.8,0,back)}
  const tipM=new T.MeshBasicMaterial({color:0xffe3b0}),tg=new T.SphereGeometry(.35,10,8);
  for(const sd of[-1,1])for(const z of[11.8,-11.8]){const b=new T.Mesh(tg,tipM);b.scale.setScalar(.7);b.position.set(sd*TWR.CX,CORE_TOP+7.8,z);g.add(b)}
  const pl=new T.PointLight(0xffd9a0,1.2,40,2);pl.position.set(0,CORE_TOP+6,0);g.add(pl)}
 // 屋突 R1–R3（電梯機房、水箱、樓梯間；非公設）：位在電梯核心上方（電梯在民治街側 x −0.1～−6.1，量體往該側偏 1 m），被前後的切角頂冠包住
 {const RY=CORE_TOP+1.4,rh=3*FH;tAdd(new T.BoxGeometry(10.5,rh,3.9),M.stone,-1,RY+rh/2,-1.25);
  for(let i=0;i<3;i++){tAdd(new T.BoxGeometry(10.7,.25,4.05),M.stone,-1,RY+i*FH+FH-.1,-1.25);
   tAdd(new T.BoxGeometry(6,1.2,.08),M.dark,-1,RY+i*FH+1.7,.75)}
  tAdd(new T.BoxGeometry(11,.5,4.4),M.stone,-1,RY+rh+.25,-1.25);tAdd(new T.BoxGeometry(3,2.2,2.4),M.stone,-3.5,RY+rh+1.6,-1.25)}   // 水箱
 // 頂樓公設：星空酒吧（玻璃屋）＋觀景露台
 {const RY=CORE_TOP+1.4,deck=new T.MeshStandardMaterial({color:0x8a6a4c,roughness:.8}),
   glassW=fresnelGlass(new T.MeshStandardMaterial({color:0x9fc4d6,roughness:.05,metalness:.3,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide}),{refl:1,edge:.85}),
   blk=new T.MeshStandardMaterial({color:0x2a2a2c,roughness:.5,metalness:.4}),
   cush=new T.MeshStandardMaterial({color:0xe8e0d0,roughness:.9});
  const dk=new T.Mesh(new T.PlaneGeometry(13.4,20),deck);dk.rotation.x=-Math.PI/2;dk.position.set(0,RY+.02,-1.5);dk.receiveShadow=true;tower.add(dk);
  // 依官方「RF層公設規劃」：背側中央星空酒吧、兩側屋頂平台、前半部空中電動車道
  tAdd(new T.BoxGeometry(12.5,.3,7.5),new T.MeshStandardMaterial({color:0xcfd8dc,roughness:.1,metalness:.6,transparent:true,opacity:.55}),0,RY+4.1,-7.25);
  for(const[w,h,x,z,ry]of[[12.5,4,0,-3.5,0],[12.5,4,0,-11,0],[7.5,4,6.25,-7.25,Math.PI/2],[7.5,4,-6.25,-7.25,Math.PI/2]]){const g=new T.Mesh(new T.PlaneGeometry(w,h),glassW);g.position.set(x,RY+2,z);g.rotation.y=ry;tower.add(g)}
  for(const x of[-6.25,-3,0,3,6.25])for(const z of[-3.5,-11])tAdd(new T.BoxGeometry(.12,4,.12),blk,x,RY+2,z);
  /* 室內配置依官方 2026/12 公設圖（Sean 提供）：①星空宴會區 長桌 10 人（548 巷側）②星光交誼區 沙發（背側民治街側）③品酒吧台（中間、靠梯廳）④男女洗手間（民治街側前角）。家具為示意 */
  {const wd=new T.MeshStandardMaterial({color:0x4a3626,roughness:.5}),stl=new T.MeshStandardMaterial({color:0x6b6e73,roughness:.4,metalness:.6}),
    sofa=new T.MeshStandardMaterial({color:0x3c4a5c,roughness:.95}),wc=new T.MeshStandardMaterial({color:0xd8d2c6,roughness:.7});
   tAdd(new T.BoxGeometry(1.1,.06,4.2),wd,3.4,RY+.75,-7.3);for(const dz of[-1.7,1.7])tAdd(new T.BoxGeometry(.9,.72,.12),wd,3.4,RY+.36,-7.3+dz);   // ① 長桌 110×420
   for(const sx of[-1,1])for(let i=0;i<5;i++){const z=-9.1+i*.9;tAdd(new T.BoxGeometry(.45,.06,.45),cush,3.4+sx*.85,RY+.46,z);tAdd(new T.BoxGeometry(.06,.5,.42),cush,3.4+sx*1.07,RY+.75,z);for(const lx of[-.18,.18])tAdd(new T.BoxGeometry(.04,.44,.04),blk,3.4+sx*.85+lx,RY+.22,z)}
   tAdd(new T.BoxGeometry(.7,1.05,3.2),blk,-.9,RY+.53,-5.6);tAdd(new T.BoxGeometry(.85,.05,3.4),M.gold,-.9,RY+1.08,-5.6);   // ③ 品酒吧台
   for(let i=0;i<4;i++){const z=-6.8+i*.8;tAdd(new T.CylinderGeometry(.2,.2,.07,14),cush,.0,RY+.76,z);tAdd(new T.CylinderGeometry(.03,.04,.72,8),stl,.0,RY+.36,z)}
   tAdd(new T.BoxGeometry(.5,2.2,3.4),wd,-2.0,RY+1.1,-5.6);for(let i=0;i<4;i++)tAdd(new T.BoxGeometry(.04,.04,3.2),M.gold,-1.74,RY+.9+i*.35,-5.6);   // 酒櫃
   tAdd(new T.BoxGeometry(3.1,3.6,2.8),wc,-4.65,RY+1.8,-4.95);tAdd(new T.BoxGeometry(.05,3.6,2.8),blk,-4.65,RY+1.8,-4.95);   // ④ 男女洗手間（不透明隔間）
   for(const[w,d,x,z]of[[2.6,.8,-3.2,-10.4],[.8,1.8,-5.4,-9.3]])tAdd(new T.BoxGeometry(w,.42,d),sofa,x,RY+.21,z);   // ② 交誼區 L 型沙發＋茶几
   tAdd(new T.BoxGeometry(1.1,.38,.7),M.gold,-3.4,RY+.19,-9.1);tAdd(new T.BoxGeometry(1.3,.04,.9),new T.MeshStandardMaterial({color:0xe9e4da,roughness:.3}),-3.4,RY+.4,-9.1)}
  // 兩側屋頂平台：依官方 RF 圖在兩側翼背半部（548 巷側 x≈8.2–13.7、民治街側 x≈-7.6～-14.7，z≈-3.7～-10.4），木平台＋休閒椅、遮陽傘、玻璃欄杆
  for(const[x0,x1]of[[8.2,13.7],[-14.7,-7.6]]){const cx=(x0+x1)/2,w=x1-x0,d=6.7,cz=-7.05;const t=new T.Mesh(new T.PlaneGeometry(w,d),deck);t.rotation.x=-Math.PI/2;t.position.set(cx,RY+.03,cz);tower.add(t);
   for(const z of[-9.4,-6.9])for(const dx of[-1.4,1.4]){tAdd(new T.BoxGeometry(.8,.35,1.9),cush,cx+dx,RY+.35,z);tAdd(new T.BoxGeometry(.8,.6,.12),cush,cx+dx,RY+.7,z+.9)}
   tAdd(new T.CylinderGeometry(.05,.05,2.6),blk,cx,RY+1.3,-4.9);tAdd(new T.ConeGeometry(1.6,.6,8),cush,cx,RY+2.7,-4.9);
   for(const[ww,x,z,ry]of[[w,cx,cz-d/2,0],[d,x0+(x0>0?0:0),cz,Math.PI/2],[d,x1,cz,Math.PI/2]]){const g=new T.Mesh(new T.PlaneGeometry(ww,1.1),glassW);g.position.set(x,RY+.58,z);g.rotation.y=ry;tower.add(g)}}
  for(let i=0;i<10;i++){const b=new T.Mesh(new T.SphereGeometry(.09,6,4),new T.MeshBasicMaterial({color:0xffe2a0}));b.position.set(-6+i*12/9,RY+3.1+Math.sin(i/9*Math.PI)*.3,-3.3);tower.add(b)}
  // 前側屋頂平台：2026/12 新版公設圖沒有標用途，Sean 指示沿用舊版 RF 圖的「空中電動車道」（window.EVT）
  {const ft=new T.Mesh(new T.PlaneGeometry(29.4,7.2),new T.MeshStandardMaterial({color:0xb9b2a5,roughness:.9}));ft.rotation.x=-Math.PI/2;ft.position.set(0,RY+.035,7);ft.receiveShadow=true;tower.add(ft)}
  {const EVG=new T.Group();EVG.visible=true;window.EVT=EVG;tower.add(EVG);const tower_=tower;{const tower=EVG;const rub=new T.MeshStandardMaterial({color:0x5d86a8,roughness:.95}),trk=new T.MeshStandardMaterial({color:0x34373c,roughness:.9}),wht=new T.MeshBasicMaterial({color:0xffffff});
   const fl=new T.Mesh(new T.PlaneGeometry(29.4,7.2),rub);fl.rotation.x=-Math.PI/2;fl.position.set(0,RY+.04,7);tower.add(fl);   // 依官方 RF 圖：空中電動車道佔滿前半部（含兩側翼前段）
   const ov=(r0,r1,mat,y)=>{const m=new T.Mesh(new T.RingGeometry(r0,r1,64),mat);m.rotation.x=-Math.PI/2;m.scale.set(13.6,3.3,1);m.position.set(0,y,7);tower.add(m)};
   ov(.62,1,trk,RY+.06);ov(.8,.815,wht,RY+.07);
   const iv=new T.Mesh(new T.CircleGeometry(.62,48),new T.MeshStandardMaterial({color:0x7cb75a,roughness:1}));iv.rotation.x=-Math.PI/2;iv.scale.set(13.6,3.3,1);iv.position.set(0,RY+.065,7);tower.add(iv);
   const cc=[0xe0453a,0xf2c230,0x3a8fe0];
   for(let i=0;i<3;i++){const a=i*2.1+.4,x=Math.cos(a)*13.6*.81,z=7+Math.sin(a)*3.3*.81,car=new T.Group();
    const bd=new T.Mesh(new T.BoxGeometry(1.2,.4,.7),new T.MeshStandardMaterial({color:cc[i],roughness:.4,metalness:.2}));bd.position.y=.35;car.add(bd);
    const st=new T.Mesh(new T.BoxGeometry(.4,.35,.55),new T.MeshStandardMaterial({color:0x222222}));st.position.set(-.15,.65,0);car.add(st);
    for(const[wx,wz]of[[.4,.38],[.4,-.38],[-.4,.38],[-.4,-.38]]){const w=new T.Mesh(new T.CylinderGeometry(.17,.17,.12,12),new T.MeshStandardMaterial({color:0x111111}));w.rotation.x=Math.PI/2;w.position.set(wx,.17,wz);car.add(w)}
    car.position.set(x,RY,z);car.rotation.y=-Math.atan2(Math.cos(a)*3.3,-Math.sin(a)*13.6);tower.add(car)}
   }}
  // 玻璃欄杆
  const railG=new T.MeshStandardMaterial({color:0xb8955a,metalness:.8,roughness:.35});
  for(const[w,x,z,ry]of[[9.4,0,12.9,0],[9.4,0,-12.9,0],[9,10.4,10.95,0],[9,-10.4,10.95,0],[8.2,14.85,6.9,Math.PI/2],[8.2,-14.85,6.9,Math.PI/2]]){const g=new T.Mesh(new T.PlaneGeometry(w,1.2),glassW);g.position.set(x,RY+.6,z);g.rotation.y=ry;tower.add(g);const r=tAdd(new T.BoxGeometry(w,.08,.1),railG,x,RY+1.22,z);r.rotation.y=ry}
 }
 // 官方外觀圖沒有橫向腰帶：改為飾柱上每 4 層一組的小石材托座
 for(const t of[1,-1])for(const s of[-1,1])for(let f=2;f<31;f+=4){const y=PH+f*FH+1;
   tAdd(new T.BoxGeometry(.9,1.3,.4),M.stone,s*TWR.BX,y,t*13.6);tAdd(new T.BoxGeometry(.7,1,.35),M.stone,s*TWR.S1,y+FH*2,t*12.8);tAdd(new T.BoxGeometry(.9,1,.35),M.stone,s*TWR.CX,y,t*12.7)}
 // 入口上方：中央兩根巨柱一路升到 6 樓、上有飛簷；兩側階梯狀飾板＋金色圓章（照官方外觀圖）
 {const top=PH+2*FH+1;for(const s of[-1,1]){tAdd(new T.BoxGeometry(1.6,top-PH,1.6),M.stone,s*TWR.BX,(top+PH)/2,14);
    tAdd(new T.BoxGeometry(5.2,FH*1.2,1.2),M.stone,s*8.4,PH+FH*.6,13.2);tAdd(new T.BoxGeometry(3.6,.5,1.4),M.stone,s*8.4,PH+FH*1.2+.25,13.3);
    const md=tAdd(new T.CylinderGeometry(.75,.75,.25,24),M.gold,s*8.4,PH+FH*.6,13.85);md.rotation.x=Math.PI/2;
    tAdd(new T.BoxGeometry(.5,2.6,.5),M.dark,s*12.2,PH+2.1,13.4);tAdd(new T.BoxGeometry(.8,.25,.8),M.gold,s*12.2,PH+3.5,13.4)}   // 燈籠飾柱
  tAdd(new T.BoxGeometry(13,1,1.9),M.stone,0,top+.5,14);tAdd(new T.BoxGeometry(9.5,.9,1.5),M.stone,0,top+1.4,14);
  tAdd(new T.BoxGeometry(12.6,.12,.2),M.gold,0,top-.05,15)}
}
