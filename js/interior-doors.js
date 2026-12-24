/* 房門 */
function roomDoors(ROOM){
 const{OB, pk, PT, P, s, k, FY, WH, M, MEPV, box, RR, cyl, floor, glass, G, lab, col, bed, nst, sofa, chair, lamp, ctab, ward, desk, pend, table, tv,
    FZ, DW, GL, nrm, mm, wall, R, sink, ih, fridge, vanity, toilet, near, nameAt, cab, lift, scab, DUSTM, ac, fold, hcab, shower, tub, counter,
    washer, rug, plant}=ROOM;
// 房門：牆上的落地開口自動裝門（平開／推拉／無門），點門開關，裝潢面板可換種類與開向
 const ARCS=[];IN.arcs=ARCS;
 const mkDoors=()=>{const md=P.door?[(P.door[0]+P.door[2])/2,(P.door[1]+P.door[3])/2]:null,pub=/客|餐|玄關|廚|走道|梯廳/,seen=new Set(),mL=M.mWal,mA=mm('mArc',0xb8862f,{emissive:0x5a3c10});
  for(const d of DW){const m=(d.a+d.b)/2,mu=d.hor?m:d.c,mv=d.hor?d.c:m;
   if(md&&Math.hypot(md[0]-mu,md[1]-mv)<70)continue;
   if(GL.some(q=>q[0]===d.hor&&Math.abs(q[1]-d.c)<4&&q[3]>d.a+2&&q[2]<d.b-2&&q[4]<.3))continue;
   const key=`${pk}:${d.hor?'h':'v'}${Math.round(d.c)}:${Math.round(d.a)}`;if(seen.has(key))continue;seen.add(key);
   const off=.35*k,pP=d.hor?[mu,mv+off]:[mu+off,mv],pM=d.hor?[mu,mv-off]:[mu-off,mv],n1=nameAt(...pP),n2=nameAt(...pM),nP=n1||n2?n1:near(...pP),nM=n1||n2?n2:near(...pM);
   const pb=t=>!t||pub.test(t);let side,name;if(pb(nP)&&!pb(nM)){side=-1;name=nM}else if(pb(nM)&&!pb(nP)){side=1;name=nP}else{side=/浴/.test(nM)&&!/浴/.test(nP)?-1:1;name=side>0?nP:nM}name=name||'房門';
   const same=RDOORS.filter(x=>x.base===name).length,dr0={};
   const df={t:'swing',h:(d.a-d.lo)<=(d.hi-d.b)?0:1,o:side,p:(d.a-d.lo)>(d.hi-d.b)?-1:1,f:-side,g:0};
   {const hit=(o,h)=>{const hu=h?d.b:d.a,n0=d.c+o*d.t/2,dd=h?-1:1,Rr=d.b-d.a;for(const q of OB){const[a0,b0,a1,b1,,m,hh,y]=q;if(m===M.mWall||m===M.mGlass||(y!=null&&y>1.9)||(hh!=null&&hh<.05))continue;
       const A0=d.hor?Math.min(a0,a1):Math.min(b0,b1),A1=d.hor?Math.max(a0,a1):Math.max(b0,b1),N0=d.hor?Math.min(b0,b1):Math.min(a0,a1),N1=d.hor?Math.max(b0,b1):Math.max(a0,a1);
       for(let i=1;i<=12;i++)for(let j=1;j<=12;j++){const x=dd*Rr*i/12.5,z=o*Rr*j/12.5;if(x*x+z*z>Rr*Rr)continue;const pa=hu+x,pn=n0+z;if(pa>A0&&pa<A1&&pn>N0&&pn<N1)return true}}return false};
    const tries=[[side,df.h],[side,1-df.h],[-side,df.h],[-side,1-df.h]],ok=tries.find(([o,h])=>!hit(o,h));if(ok){df.o=ok[0];df.h=ok[1]}else df.t='slide';dr0.hit=hit}
   if(FAM&&P.r3&&/主臥|孩子房/.test(name))df.t='slide';
   if(P.r3&&/書房|第三房/.test(name)&&(H.R3==='music'||H.R3==='study')){df.t='slide';df.g=1;if(FAM)df.f=side}   /* 我家：門片走書房側、打開時收在行李高櫃背後，客廳看不到 */
   const c=Object.assign({},df,DCFG[key]||{}),W=(d.b-d.a)*s,tw=d.t*s,hh=Math.min(d.h,2.4);
   const A=(a,n)=>{const[x,z]=d.hor?PT(a,n):PT(n,a);return new T.Vector3(x,FY,z)},O=A(d.a,d.c),ex=A(d.a+k,d.c).sub(O).normalize(),ez=A(d.a,d.c+k).sub(O).normalize(),g=new T.Group();
   g.matrixAutoUpdate=false;g.matrix.makeBasis(ex,new T.Vector3(0,1,0),ez).setPosition(O);IG.add(g);
   const op=DST[key]!=null?DST[key]:true,dr={key,base:name,name:same?name+(same+1):name,c,side,W,open:op,t:op?1:0,ap:()=>{},bump:c.t==='swing'&&dr0.hit(c.o,c.h),geom:{hor:d.hor,c:d.c,a:d.a,b:d.b,t:d.t,h:hh}};
   const bx=(w,h,dd,m,x,y,z,to=g,tag)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,dd),m);o.position.set(x,y,z);if(tag)o.userData.dr=dr;to.add(o);return o};
   for(const z of[1,-1]){bx(.05,hh+.05,.012,M.mPanel,-.025,(hh+.05)/2,z*(tw/2+.006));bx(.05,hh+.05,.012,M.mPanel,W+.025,(hh+.05)/2,z*(tw/2+.006));bx(W+.1,.05,.012,M.mPanel,W/2,hh+.025,z*(tw/2+.006))}   // 門套
   if(c.t==='swing'){const hx=c.h?W:0,dd=c.h?-1:1,zf=c.o*(tw/2-.025),L=W-.012,pv=new T.Group();pv.position.set(hx,0,zf);g.add(pv);
    bx(L,hh-.015,.04,mL,dd*(L/2+.004),(hh-.015)/2+.008,0,pv,1);
    for(const z of[1,-1]){bx(.13,.022,.022,M.mGold,dd*(L-.11),1.0,z*.038,pv,1);bx(.05,.07,.01,M.mGold,dd*(L-.065),1.0,z*.024,pv,1)}
    dr.ap=t=>{pv.rotation.y=-c.o*dd*1.57*t};
    {const pts=[new T.Vector3(hx,.03,zf),new T.Vector3(hx+dd*L,.03,zf)];for(let i=0;i<=16;i++){const a=i/16*Math.PI/2;pts.push(new T.Vector3(hx+dd*L*Math.cos(a),.03,zf+c.o*L*Math.sin(a)))}pts.push(new T.Vector3(hx,.03,zf));
     const ln=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xb8862f}));ln.visible=false;g.add(ln);ARCS.push(ln)}
    {const n0=d.c+c.o*(d.t/2),n1=n0+c.o*.68*W*k,hu=c.h?d.b:d.a,h2=hu+(c.h?-1:1)*.68*(d.b-d.a),q=d.hor?[hu,n0,h2,n1]:[n0,hu,n1,h2];FZ.push([...nrm(q),name+'門迴旋'])}}
   else if(c.t==='slide'){const zf=c.f*(tw/2+.035),L=W+.06,lf=new T.Group();lf.position.set(W/2,0,zf);g.add(lf);
    if(c.g){for(const x of[-1,1])bx(.045,hh-.01,.035,mL,x*(L/2-.0225),(hh-.01)/2+.005,0,lf,1);for(const y of[.04,hh-.04])bx(L,.07,.035,mL,0,y,0,lf,1);bx(L-.08,.03,.035,mL,0,1.05,0,lf,1);bx(L-.08,hh-.12,.008,M.mGlass,0,hh/2,0,lf,1)}
    else bx(L,hh-.01,.035,mL,0,(hh-.01)/2+.005,0,lf,1);
    for(const z of[1,-1])bx(.02,.32,.012,M.mGold,-c.p*(L/2-.07),1.0,z*.024,lf,1);
    bx(2*W+.12,.05,.06,M.mPanel,W/2+c.p*W/2,hh+.025,zf);
    dr.ap=t=>{lf.position.x=W/2+c.p*(W-.05)*t};
    {const n0=d.c+c.f*(d.t/2),n1=n0+c.f*.08*k,a0=c.p>0?d.b:d.a-(d.b-d.a),a1=c.p>0?d.b+(d.b-d.a):d.a,q=d.hor?[a0,n0,a1,n1]:[n0,a0,n1,a1];FZ.push([...nrm(q),name+'拉門收納'])}}
   {const ap=(c.t==='swing'?(c.h?-1:1):c.t==='slide'?-c.p:1),xs=ap>0?W+.16:-.16,ok=(d.a+xs*k)>d.lo+4&&(d.a+xs*k)<d.hi-4,x2=ok?xs:(ap>0?-.16:W+.16),zs=side*(tw/2+.006),mSw=M.mSw||(M.mSw=IM.M7(0xfbfbf9,{roughness:.4}));
    bx(.086,.086,.01,mSw,x2,1.2,zs);bx(.03,.04,.004,M.mPanel,x2,1.2,zs+side*.006);bx(.086,.086,.01,mSw,x2+(ap>0?.12:-.12),.3,zs);bx(.012,.024,.004,M.mDark,x2+(ap>0?.12:-.12)-.012,.3,zs+side*.006);bx(.012,.024,.004,M.mDark,x2+(ap>0?.12:-.12)+.012,.3,zs+side*.006)}   // 門把側：開關（1.2 m）＋插座（30 cm）
   dr.ap(dr.t);RDOORS.push(dr)}};
const H={FY,RR,nst,chair,lamp,R,floor,wall,glass,G,box,PT,M7:IM.M7,lab,WH,M,bed,sofa,ward,desk,table,tv,ctab,pend,cyl,toilet,tub,counter,fridge,washer,sink,ih,vanity,shower,cab,mm,s,lift,hcab,scab,DUSTM,ac,fold,DUST,VAC,ST:STOR,DIN,R3:FAM&&P.r3?'study':R3,FAM,INS,MEP:MEPV,MEPC,MEPB,MEPD,MEPK,setMep:g=>{ROOM.mepGrp=g},IG,FY,slide:(ms,dv)=>{SLD=SLD||{t:slOpen?1:0,p:[]};const[a0,b0]=PT(0,0),[a1,b1]=PT(0,-dv);for(const m of ms)SLD.p.push({m,x:m.position.x,z:m.position.z,dx:a1-a0,dz:b1-b0})},dim:(t,u0,v0,u1,v1,u,v)=>lab(`${t}\n${((u1-u0)*s).toFixed(2)}×${((v1-v0)*s).toFixed(2)} m`,u==null?(u0+u1)/2:u,v==null?(v0+v1)/2:v),rug,plant,col,T1:Math.round(.2*k),T2:Math.round(.12*k)};
 Object.assign(ROOM,{ARCS, mkDoors, H});
}
/* 本戶與同層各戶大門 */
function roomEntry(ROOM){
 const{U, PT, P, FY, WH, M}=ROOM;
 // 內開大門＋電子鎖（點門或按「開大門」可開關；開門時電子鎖燈號由紅轉綠）
 /* 大門（Sean 12/22：原本太廉價；同層 8 戶都畫）：官方建材只寫耶魯電子鎖、沒寫門體，這裡依同級新成屋常見的鋼木防火門畫：
    深胡桃木皮門片 6 cm、香檳金內嵌框線、走廊側 1.2 m 長直把手、黑玻璃電子鎖面板、門牌，古銅金屬門套 */
 const mBr=M.mBronze||(M.mBronze=new T.MeshStandardMaterial({color:new T.Color(0x3a3129).convertSRGBToLinear(),roughness:.35,metalness:.85})),
  mDW=M.mDoorW||(M.mDoorW=(()=>{const m=M.mWal.clone();m.color=new T.Color(0xa07a5c);m.roughness=.4;return m})()),
  mLock=M.mLock||(M.mLock=new T.MeshStandardMaterial({color:0x0b0c0e,roughness:.15,metalness:.4}));
 const plate=t=>{const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.fillStyle='#1d1a16';g.fillRect(0,0,128,64);g.strokeStyle='#c8a464';g.lineWidth=3;g.strokeRect(3,3,122,58);g.fillStyle='#d9b878';g.font='600 34px "Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,64,34);const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;return new T.MeshBasicMaterial({map:x})};
 const frontDoor=(D,PTf,C,name,thick)=>{const[hx,hz]=PTf(D[0],D[1]),[ex,ez]=PTf(D[2],D[3]),[cx,cz]=PTf(...C),dx=ex-hx,dz=ez-hz,L=Math.hypot(dx,dz)-.03,base=Math.atan2(-dz,dx);
  const dir=th=>[Math.cos(base+th),-Math.sin(base+th)],sg=(()=>{const[a,b]=dir(Math.PI/2);return a*(cx-hx)+b*(cz-hz)>0?1:-1})(),hs=sg;   /* hs：走廊側在門片本地 z 的正負 */
  const piv=new T.Group();piv.position.set(hx,FY,hz);piv.rotation.y=base;IG.add(piv);const leaf=new T.Group();piv.add(leaf);
  const add=(g,m,x,y,z,to=leaf)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);to.add(o);return o};
  const T0=thick||.06,H=2.08;add(new T.BoxGeometry(L,H,T0),mDW,L/2+.015,H/2,0);
  for(const z of[T0/2+.002,-T0/2-.002]){const sz=Math.sign(z);
   for(const[y,w]of[[.16,L-.16],[H-.16,L-.16]])add(new T.BoxGeometry(w,.012,.004),M.mGold,L/2+.015,y,z);
   for(const x of[.095,L-.065])add(new T.BoxGeometry(.012,H-.32,.004),M.mGold,x,H/2,z);
   add(new T.BoxGeometry(.07,.26,.012),mLock,L-.12,1.1,z+sz*.006);                                         // 電子鎖（黑玻璃）
   add(new T.BoxGeometry(.04,.05,.002),new T.MeshBasicMaterial({color:0x3fa9ff}),L-.12,1.16,z+sz*.013);
   if(sz===hs){for(const y of[.62,1.62])add(new T.BoxGeometry(.03,.03,.06),M.mGold,L-.22,y,z+sz*.03);add(new T.CylinderGeometry(.016,.016,1.2,12),M.mGold,L-.22,1.12,z+sz*.065);   // 走廊側長直把手
    add(new T.CylinderGeometry(.009,.009,.01,12),mBr,L/2+.015,1.55,z+sz*.004).rotation.x=Math.PI/2;                                  // 門眼
    if(name){const pm=add(new T.PlaneGeometry(.2,.1),plate(name),L/2+.015,1.78,z+sz*.004);if(sz<0)pm.rotation.y=Math.PI}}
   else add(new T.BoxGeometry(.14,.022,.022),M.mGold,L-.2,1.0,z+sz*.03)}                                   // 室內側把手
  const led=add(new T.BoxGeometry(.015,.015,T0+.01),new T.MeshBasicMaterial({color:0xff3b30}),L-.12,1.25,0);
  for(const[a,b]of[[-.07,.008],[L+.022,L+.1]])add(new T.BoxGeometry(b-a,2.17,.2),mBr,(a+b)/2,2.17/2,0,piv);   // 古銅門套（內緣比牆口多出 8 mm，和牆口共面會閃爍）
  add(new T.BoxGeometry(L+.17,.08,.2),mBr,L/2+.015,2.13,0,piv);
  return{piv,leaf,s:sg,a:0,open:false,led}};
 {const D=P.door;UD=null;if(D){UD=frontDoor(D,PT,P.c,U);if(typeof setUD==="function")setUD(false)}}
 for(const[u2,[pk2,PT2]]of Object.entries(UPLAN)){if(u2===U)continue;const P2=PLANS[pk2];if(P2&&P2.door){const d=frontDoor(P2.door,PT2,P2.c,u2,.2),Ld=Math.hypot(...[0,1].map(i=>PT2(P2.door[2],P2.door[3])[i]-PT2(P2.door[0],P2.door[1])[i]));for(const[a,b]of[[-.75,-.07],[Ld+.07,Ld+.75]]){const w=new T.Mesh(new T.BoxGeometry(b-a,WH,.16),M.mWall);w.position.set((a+b)/2,WH/2,0);d.piv.add(w)}}}   /* 鄰戶大門兩側補一段牆，門嵌在牆上、不會浮在小梯廳中間 */   // 同層其他 7 戶的大門（關著）
}
