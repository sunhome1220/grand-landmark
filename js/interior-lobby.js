/* 標準層梯廳（Sean 12/23 傳官方「富麗標準層梯間」情境圖）：橫紋石材牆、深古銅電梯門＋蓮花徽、銅邊立柱、門楣馬賽克、
   下降天花間接光＋深色鏡面、面對電梯廳的整面鏤空銅屏風、地坪深色收邊線。尺寸依標準層平面，花紋與燈光為示意 */
function lobbyMats(M){
 if(M.lob)return M.lob;
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
 let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const stone=cv(512,512,(g,w,h)=>{g.fillStyle='#d8cfc2';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){const y=rn()*h,a=.05+rn()*.13;g.strokeStyle=rn()<.55?`rgba(140,124,106,${a})`:`rgba(250,245,236,${a})`;g.lineWidth=.6+rn()*2.4;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rn()*5-2.5,w*.7,y+rn()*5-2.5,w,y);g.stroke()}});
 const holes=(g,w,h,bg,fg)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);const n=4,q=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=(i+.5)*q,y=(j+.5)*q;g.save();g.translate(x,y);g.fillStyle=fg;
   for(let k=0;k<4;k++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(0,-q*.08);g.lineTo(q*.15,-q*.24);g.lineTo(0,-q*.41);g.lineTo(-q*.15,-q*.24);g.closePath();g.fill()}
   g.restore();g.save();g.translate(x+q/2,y+q/2);g.fillStyle=fg;for(const[a,b]of[[0,0],[-q,0],[0,-q],[-q,-q]]){g.save();g.translate(a,b);g.rotate(Math.PI/4);g.fillRect(-q*.09,-q*.09,q*.18,q*.18);g.restore()}g.restore()}};
 const flower=cv(256,256,(g,w)=>{g.translate(w/2,w/2);g.strokeStyle='rgba(176,158,138,.95)';g.lineCap='round';for(let i=0;i<5;i++){g.save();g.rotate(i*Math.PI*2/5);
   g.lineWidth=11;g.beginPath();g.arc(0,-66,42,Math.PI*.86,Math.PI*2.14);g.stroke();                                    // 外瓣
   g.lineWidth=7;g.beginPath();g.moveTo(0,-14);g.quadraticCurveTo(30,-52,0,-88);g.quadraticCurveTo(-30,-52,0,-14);g.stroke();   // 內葉
   g.restore()}});
 const std=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c},o||{}));
 const st=std(0xfff3e2,{map:stone,roughness:.35});st.userData.tile=1.6;
 const L={st,door:std(0x2b2420,{roughness:.32,metalness:.55}),post:std(0x2e2824,{roughness:.4,metalness:.5}),cop:std(0xa8714c,{roughness:.25,metalness:.7}),line:std(0x4a4038,{roughness:.4}),joint:std(0x9a9084,{roughness:.8}),
  mir:std(0x4a4034,{roughness:.12,metalness:.5}),mos:std(0x8d8174,{roughness:.35,metalness:.4}),
  scr:std(0xffffff,{map:cv(256,256,(g,w,h)=>holes(g,w,h,'#5a4132','#e8c9a0')),emissiveMap:cv(256,256,(g,w,h)=>holes(g,w,h,'#0b0705','#c89a68')),emissive:0xffffff,emissiveIntensity:.55,roughness:.35,metalness:.35}),
  fl:std(0xffffff,{map:flower,transparent:true,roughness:.4,metalness:.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})};
 L.scr.userData.tile=.42;return M.lob=L}
function lobbyDecor({box,cbox,FY,WH,lx,sx,lb,le,cz}){
 const L=IM.lob,Ls=new Map(),put=(m,w,h,d,x,y,z)=>{let a=Ls.get(m);if(!a)Ls.set(m,a=[]);a.push([w,h,d,x,y,z])},EX=[-1.55,-3.8],xm=(EX[0]+EX[1])/2,H=2.25;
 const flg=new T.PlaneGeometry(.4,.4);
 for(const s of[1,-1]){const z=t=>s*(lb-t);
  for(const x of EX){for(const q of[-1,1]){put(L.door,.5,H,.03,x+q*.253,H/2,z(.015));put(L.post,.15,WH-.18,.06,x+q*.61,(WH-.18)/2,z(.03));for(const e of[-1,1])put(L.cop,.012,WH-.18,.014,x+q*.61+e*.072,(WH-.18)/2,z(.056))}
   for(let i=0;i<14;i++)for(let j=0;j<2;j++)put(L.mos,.07,.07,(i+j)%2?.05:.025,x-.487+i*.075,H+.055+j*.08,z((i+j)%2?.025:.0125));                                     // 門楣馬賽克
   const f=new T.Mesh(flg,L.fl);f.position.set(x,FY+1.2,z(.033));if(s>0)f.rotation.y=Math.PI;f.userData.noShadow=1;IG.add(f)}
  put(L.post,.17,WH-.18,.05,xm,(WH-.18)/2,z(.025));for(const e of[-1,1])put(L.cop,.012,WH-.18,.014,xm+e*.082,(WH-.18)/2,z(.046));                                     // 中間立柱＋上下鈕
  for(const y of[1.12,1.28]){const b=new T.Mesh(new T.BoxGeometry(.045,.045,.012),L.cop);b.position.set(xm,FY+y,z(.056));b.rotation.z=Math.PI/4;IG.add(b)}
  for(const[a,b]of[[le+.05,-4.5],[-3.1,xm-.1],[xm+.1,-2.25],[-.85,lx]]){for(const y of[.98,1.96])put(L.joint,b-a,.006,.004,(a+b)/2,y,z(.001));put(L.joint,.006,.98,.004,a+(b-a)*.62,1.47,z(.001))}   // 石材分縫
  put(L.post,lx-le,.08,.012,(lx+le)/2,.1,z(.004));
  put(L.joint,1.75,.006,.004,0,.98,s*(5.2-.16));put(L.joint,1.75,.006,.004,0,1.96,s*(5.2-.16));
  box(3.94,WH,.02,L.st,0,WH/2,s*5.055).userData.noShadow=1;                                                                                                       // 前後走廊：中間兩戶大門之間的牆面
 }
 /* 面對電梯廳的鏤空銅屏風（安全梯前那道長牆，標準層平面上是連續牆） */
 {const n=4,a=-cz+.05,w=(2*cz-.1)/n;for(let i=0;i<n;i++){const c=a+w*(i+.5);box(.03,WH-.12,w-.09,L.scr,sx-.02,(WH-.12)/2+.08,c);put(L.post,.07,WH,.09,sx-.035,WH/2,a+w*i)}put(L.post,.07,WH,.09,sx-.035,WH/2,cz-.05);put(L.post,.05,.08,2*cz,sx-.03,.04,0)}
 for(const[m,a]of Ls){const im=new T.InstancedMesh(new T.BoxGeometry(1,1,1),m,a.length),o=new T.Object3D();a.forEach(([w,h,d,x,y,z],i)=>{o.position.set(x,FY+y,z);o.scale.set(w,h,d);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.userData.noShadow=1;im.frustumCulled=false;IG.add(im)}
 /* 地坪深色收邊線（圓角） */
 const ring=(x0,x1,z0,z1,r,t)=>{const path=(P,q)=>{const a=x0+q,b=x1-q,c=z0+q,d=z1-q,R=Math.max(r-q,.02);P.moveTo(a+R,c);P.lineTo(b-R,c);P.absarc(b-R,c+R,R,-Math.PI/2,0);P.lineTo(b,d-R);P.absarc(b-R,d-R,R,0,Math.PI/2);P.lineTo(a+R,d);P.absarc(a+R,d-R,R,Math.PI/2,Math.PI);P.lineTo(a,c+R);P.absarc(a+R,c+R,R,Math.PI,Math.PI*1.5)};
  const sh=new T.Shape(),ho=new T.Path();path(sh,0);path(ho,t);sh.holes.push(ho);const g=new T.ShapeGeometry(sh,8);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,L.line);m.position.y=FY+.063;m.userData.noShadow=1;IG.add(m)};
 ring(le+.25,lx-.1,-lb+.2,lb-.2,.18,.03);ring(lx+.2,sx-.22,-cz+.2,cz-.2,.18,.03);ring(lx+.27,sx-.29,-cz+.27,cz-.27,.14,.012);
 /* 下降天花：四邊壓低 16 cm、內圈間接光、銅邊、深色鏡面；牆頂留縫往下洗光 */
 {const a=le+.08,b=lx-.05,y=WH-.09,e=.24,m=IM.mCeil,led=IM.mLed||IM.mShade,cx=(a+b)/2;
  for(const s of[1,-1]){cbox(b-a,.16,e,m,cx,y,s*(lb-.07-e/2));cbox(b-a,.02,.05,led,cx,WH-.02,s*(lb-.035));cbox(b-a-2*e,.02,.03,led,cx,WH-.05,s*(lb-.09-e));cbox(b-a-2*e-.3,.02,.02,L.cop,cx,WH-.015,s*(lb-.24-e))}
  for(const q of[a+e/2,b-e/2])cbox(e,.16,2*(lb-.07),m,q,y,0);cbox(b-a-2*e-.3,.012,2*(lb-.24-e),L.mir,cx,WH-.01,0)}
}
/* 標準層梯廳、別戶與天井 */
function roomLobby(ROOM){
 const{CG, pk, PT, P, FY, WH, M, box, cbox, mm}=ROOM;
 const LOBM=lobbyMats(M);
 // 公共梯廳（從大門往外看到的地方）：大理石地坪、天花、香檳飾板牆、電梯門與樓層標示，兩端封牆
 {const hz=5.12,HX={'1':[-3,3.66],'-1':[-3.4,2.97]};   /* 前後兩條短走廊 |z| 3.15–5.12，兩端就是邊間大門；中間縱向走道 x −0.3～1.6（標準層 key plan） */
  for(const[a,b,c,d]of[[...HX[1],3.15,hz],[...HX[-1],-hz,-3.15],[-5.4,1.6,-3.15,3.15]]){box(b-a,.06,d-c,M.mMarble,(a+b)/2,.03,(c+d)/2);const q=box(b-a,.05,d-c,M.mCeil,(a+b)/2,WH+.03,(c+d)/2);IG.remove(q);CG.add(q)}
  for(let x=-2.4;x<=2.8;x+=1.7)for(const z of[4.15,-4.15]){const l=box(.4,.02,.4,M.mLed||M.mShade,x,WH-.01,z);IG.remove(l);CG.add(l)}
  for(const z of[1.4,0,-1.4]){const l=box(.4,.02,.4,M.mLed||M.mShade,.65,WH-.01,z);IG.remove(l);CG.add(l)}
  /* 走廊兩端：大門旁（靠核心那側）的牆 */
  for(const sz of[1,-1])for(const x of HX[sz])box(.12,WH,.95,LOBM.st,x+Math.sign(x)*.06,WH/2,sz*3.62).userData.noShadow=1;
  // 整層樓的樓板、天花與外牆內側（自家以外的範圍）：避免從走廊或門口看出去看到天空、地面馬路
  {const[a0,b0]=PT(P.bb[0],P.bb[1]),[a1,b1]=PT(P.bb[2],P.bb[3]),ox0=Math.min(a0,a1)-.35,ox1=Math.max(a0,a1)+.35,oz0=Math.min(b0,b1)-.35,oz1=Math.max(b0,b1)+.35;
   /* OWN：本戶實際範圍。邊間的外框會蓋到隔壁中間戶（A2／A3／A7／A8），所以拆成「主體＋大門口玄關」兩塊，隔壁才會蓋上屋頂 */
   const sgx=Math.sign(ox0+ox1),sgz=Math.sign(oz0+oz1),rc=(a,b,c,d)=>[Math.min(a,b),Math.max(a,b),Math.min(c,d),Math.max(c,d)],fx=sgx>0?ox1:ox0,ix=sgx>0?ox0:ox1,
    OWN=pk==='A2'?[[ox0,ox1,oz0,oz1]]:[rc(sgx*7.12,fx,oz0,oz1),rc(ix,sgx*7.5,sgz*2.8,sgz*5.45)],mine=(x,z)=>OWN.some(o=>x>o[0]&&x<o[1]&&z>o[2]&&z<o[3]),slab=M.mPanel;   /* mineR：別戶屋頂貼齊本戶外牆（Sean：A7 和隔壁有奇怪空隙） */
   for(const[w,d,x,z]of[[14.4,22,1.8,0],[9.5,2.2,0,12.1],[9.5,2.2,0,-12.1],[9.5,8.35,-10.15,6.87],[9.5,8.35,-10.15,-6.87],[5.95,8.35,11.97,6.87],[5.95,8.35,11.97,-6.87]]){box(w,.1,d,slab,x,-.06,z);   /* 兩側天井（x<−5.4、x>9，|z|<2.7）不鋪樓板 */const c=box(w,.12,d,M.mCeil,x,WH+.09,z);IG.remove(c);CG.add(c)}
   // 別戶：關燈、拉上窗簾、蓋上天花（俯視時只看得到自己這戶是打開的，其他戶是一塊塊封閉的量體）
   {const mR=mm('mRoofO',0x8f8b84,{roughness:.9,emissive:0x1c1b19});
    /* 別戶屋頂：依排除區（本戶、走廊、小梯廳）的實際邊界切帶狀，不再用 0.5 m 格子（格子會在本戶旁留下空隙） */
    const EX=[...OWN.map(o=>[o[0]+.27,o[1]-.27,o[2]+.27,o[3]-.27]),[-5.4,1.6,-3.2,3.2],[...HX[1],3.1,5.18],[...HX[-1],-5.18,-3.1],[-17,-5.4,-2.7,2.7],[9,17,-2.7,2.7]];   /* 本戶、電梯廳與走道、前後走廊、兩側天井 */
    for(const[w,d,x0,z0]of[[9.6,26.5,0,0],[10.2,22.2,9.9,0],[10.2,22.2,-9.9,0]]){const xa=x0-w/2,xb=x0+w/2,za=z0-d/2,zb=z0+d/2;
     const zs=[...new Set([za,zb,...EX.flatMap(e=>[e[2],e[3]]).filter(z=>z>za&&z<zb)])].sort((p,q)=>p-q);
     for(let i=0;i<zs.length-1;i++){const z1=zs[i],z2=zs[i+1],zm=(z1+z2)/2;if(z2-z1<.01)continue;
      const cut=EX.filter(e=>zm>e[2]&&zm<e[3]).map(e=>[Math.max(xa,e[0]),Math.min(xb,e[1])]).filter(c=>c[1]>c[0]).sort((p,q)=>p[0]-q[0]);
      let x=xa;for(const[c0,c1]of[...cut,[xb,xb]]){if(c0-x>.01)box(c0-x,.14,z2-z1,mR,(x+c0)/2,WH+.1,zm).userData.noShadow=1;x=Math.max(x,c1)}}}}
   /* 民治街側天井開口不封牆；大戶型陽台和中間戶主臥外凹槽的外牆在 |z| 11.05 */
   const ring=[[-15,-11.05],[-4.77,-11.05],[-4.77,-13.2],[4.77,-13.2],[4.77,-11.05],[15,-11.05],[15,-2.7],[9,-2.7],[9,2.7],[15,2.7],[15,11.05],[4.77,11.05],[4.77,13.2],[-4.77,13.2],[-4.77,11.05],[-15,11.05],[-15,2.7],null,[-15,-2.7],[-15,-11.05]];
   for(const sx of[1,-1])for(const sz of[1,-1]){const X=sx*8.8,Z=sz*11.05;if(mine(X,Z-sz*.4))continue;   /* 鄰戶（大戶型）陽台：落地窗、玻璃欄杆、分戶短牆 */
    box(2.2,2.25,.04,mm('mNbGl',0x27303a,{roughness:.15,metalness:.3}),X,1.13,Z+sz*.09).userData.noShadow=1;box(2.4,1.2,.03,M.mGlass,X,.6,sz*12.47).userData.noShadow=1;
    if(!mine(sx*7.2,sz*10.6))box(.14,WH,.7,M.mWall,sx*7.42,WH/2,sz*11.4).userData.noShadow=1}
   const seg=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/.5)),hor=Math.abs(z1-z0)<1e-6;let st=null;
    for(let i=0;i<=n;i++){const t=(i+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,ok=i<n&&!mine(x,z);
     if(ok&&st===null)st=i;
     if(!ok&&st!==null){const tm=(st+i)/(2*n),len=L*(i-st)/n+.01,mx=x0+(x1-x0)*tm,mz=z0+(z1-z0)*tm;
      box(hor?len:.15,WH,hor?.15:len,M.mWall,mx,WH/2,mz).userData.noShadow=1;st=null}}};
   for(let i=0;i<ring.length-1;i++)if(ring[i]&&ring[i+1])seg(...ring[i],...ring[i+1]);
   // 走廊兩側的分戶牆（別戶不開放），保留邊間小梯廳的開口
   for(const sz of[1,-1]){let st=null;
    for(let x=HX[sz][0]+.25;x<=HX[sz][1]+.5;x+=.5){const ok=x<HX[sz][1]&&!mine(x,sz*5.2);
     if(ok&&st===null)st=x;
     if(!ok&&st!==null){box(x-st+.01,WH,.12,M.mWall,(st+x)/2-.25,WH/2,sz*5.2).userData.noShadow=1;st=null}}}}
  // 中央核心（依標準層 key plan／2F／RF 公設圖）：前後兩條短走廊（|z| 3.15–5.12）由中間縱向走道（x −0.3～1.6）接通；
  // 548 巷側（+x）是兩座安全梯＋管道間，民治街側（−x）是電梯廳：4 部電梯分前後兩排、每排 2 部、門對門，電梯廳開口朝中間走道
  {const cz=3.15,lx=-.3,sx=1.6,lb=.88,le=-5.4,mW=LOBM.st;
   box(9-sx,WH,2*cz,mW,(9+sx)/2,WH/2,0);                                                   // 樓梯＋管道間量體
   for(const sz of[1,-1]){box(.95,2.1,.05,M.mDark,2.2,1.05,sz*(cz+.02));box(.3,.12,.02,mm('mExit',0x18a050,{emissive:0x0c6a30}),2.2,2.25,sz*(cz+.03))}   // 安全梯防火門＋綠色出口燈：開在前後短走廊（標準層 key plan）
   for(const sz of[1,-1]){box(lx-le,WH,cz-lb,mW,(lx+le)/2,WH/2,sz*(cz+lb)/2)}                       // 前排／後排電梯井（到 x −5.4 為止）
   // 電梯廳底端（Sean 指正、對照標準層與 RF 圖）：是朝民治街側挑空天井的平窗（圖上三角形是兩扇外推窗的開啟符號，不是凸窗）；窗外是天井，不是房間
   {const mF=M.mFrame||M.mDark;box(.06,WH,2*lb,M.mGlass,le,WH/2,0);for(const z of[lb,-lb,0])box(.08,WH,.08,mF,le,WH/2,z);box(.1,.12,2*lb,mF,le,WH-.06,0);box(.1,.08,2*lb,mF,le,.04,0);
    for(const z of[lb/2,-lb/2])box(.04,.05,.9,mF,le-.02,1.1,z);   // 兩扇外推窗的橫框（平窗）
    // 天井：窗外的樓板、天花挖掉的感覺用深色井壁＋往下的陰影帶表示（示意）
    /* 天井（Sean 12/22 問窗外長怎樣）：依標準層 key plan 與 A5/A6 家配圖，天井約 x −5.4～−14.95、z ±2.7，往民治街側開口；
       兩側是 A5（前）/A6（後）大戶型：靠核心段是玄關走道實牆，中段是廚房窗（台面上 1.0–2.4 m），外段是工作陽台（玻璃欄杆，後面是洗衣間門），
       兩根結構大柱凸出；上下各畫幾層，看得出是一口直通的井。各段長度由 A6 家配圖比例換算（推估） */
    {const VZ=2.7,FL=[-4,-3,-2,-1,0,1,2,3,4,5,6],L={};const put=(m,w,h,d,x,y,z)=>{(L[m.uuid]||(L[m.uuid]={m,a:[]})).a.push([w,h,d,x,y,z])};
     const mFa=mm('mVoidW',0xc9c1b4,{roughness:.9}),mSl=mm('mVoidS',0x8d8880,{roughness:.9}),mGw=mm('mVoidG',0x27303a,{roughness:.15,metalness:.3,emissive:0x2a1c0e}),mBk=mm('mVoidB',0x6f6a62,{roughness:.9}),mSt=M.mStoneX||mFa,mRl=M.mGlass;
     for(const k of FL){const y0=k*FH;
      for(const sz of[1,-1]){const z=sz*VZ;
       put(mFa,1.85,FH,.2,-6.32,y0+FH/2,z-sz*.1);put(mFa,3.2,FH,.2,-8.84,y0+FH/2,z-sz*.1);                       // 核心段、玄關走道段：實牆
       put(mFa,1.8,1.0,.2,-11.32,y0+.5,z-sz*.1);put(mFa,1.8,FH-2.4,.2,-11.32,y0+(FH+2.4)/2,z-sz*.1);put(mGw,1.8,1.4,.06,-11.32,y0+1.7,z-sz*.12);   // 廚房窗
       put(mBk,2.1,FH,.15,-13.27,y0+FH/2,z+sz*1.2);put(mGw,1.0,2.1,.04,-12.98,y0+1.05,z+sz*1.11);put(mSl,2.1,.15,1.2,-13.27,y0+.07,z+sz*.6);put(mRl,2.1,1.1,.03,-13.27,y0+.55,z);   // 工作陽台
       put(mSl,9.55,.28,.24,-10.2,y0+.02,z+sz*.02);                                                                // 樓板邊
       for(const[cx,w]of[[-14.9,.6]])put(mSt,w,FH,.6,cx,y0+FH/2,z-sz*.4)}                          // 結構大柱
      if(k!==0){put(mFa,.2,FH,2*VZ,le-.1,y0+FH/2,0);put(mGw,.06,2.2,2.2,le-.21,y0+1.25,0)}}                     // 其他樓層的電梯廳窗
     put(mm('mVoidF',0x3a3d42,{roughness:1}),9.55,.2,2*VZ,-10.2,FL[0]*FH-.1,0);                                     // 井底（往下幾層後收掉）
     const o=new T.Object3D();for(const{m,a}of Object.values(L)){const im=new T.InstancedMesh(new T.BoxGeometry(1,1,1),m,a.length);a.forEach(([w,h,d,x,y,z],i)=>{o.position.set(x,FY+y,z);o.scale.set(w,h,d);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.userData.noShadow=1;IG.add(im)}}}
   lobbyDecor({box,cbox,FY,WH,lx,sx,lb,le,cz})}}
}
