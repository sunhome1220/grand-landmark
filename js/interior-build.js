// 蓋出一戶的室內：每一步是一個函式，共用的構件與清單放在 ROOM
/* 牆、地板、窗、天花等基本構件 */
function roomShell(ROOM,F,U){
 for(const o of [...IG.children]){if(o.isLight)continue;IG.remove(o);o.traverse(q=>{if(q.geometry&&!q.geometry.userData.keep)q.geometry.dispose()})}
 SLD=null;const OB=window.__OB=[];const WALLS=[],FLRS=[],TALL=[],WINS=[];const CG=new T.Group();IG.add(CG);IG.userData.CG=CG;   // 天花板（降板、間照、嵌燈、吊燈），俯視時隱藏
 const[pk,PT]=UPLAN[U],P=PLANS[pk],s=P.s,k=1/s,FY=PH+(F-5)*FH,WH=2.8,M=IM,R0=[];
 ROOM.mepGrp=null;
 const mCeilIn=M.mCeilIn||(M.mCeilIn=M.mCeil.clone());
 if(!M.mStoneX)M.mStoneX=new T.MeshStandardMaterial({color:new T.Color(0xcfc0a2),roughness:.75});   /* 顏色由後面的材質掃描統一轉線性，這裡不要先轉（會變土黃） */ /* 外牆石材（外牆凹槽旁結構柱、外飾柱） */
 mCeilIn.color.copy(M.mCeil.color);if(mCeilIn.emissive&&M.mCeil.emissive){mCeilIn.emissive.copy(M.mCeil.emissive);mCeilIn.emissiveIntensity=M.mCeil.emissiveIntensity}
 mCeilIn.roughness=M.mCeil.roughness;mCeilIn.__lin=M.mCeil.__lin;
 const MEPV=document.body.classList.contains('airfocus')?MEP:'off';   /* 風管與透視天花只在氣流模擬（airfocus）時出現，平常看裝潢不受干擾（Sean 2026/12/22 選） */
 const xray=(pk==='A2'&&MEPV==='xray');
 mCeilIn.transparent=xray;mCeilIn.opacity=xray?.24:1;mCeilIn.depthWrite=!xray;mCeilIn.needsUpdate=true;
 const box=(w,h,d,m,x,y,z)=>{w=Math.max(w,.01);d=Math.max(d,.01);const g=new T.BoxGeometry(w,h,d),t=m.userData&&m.userData.tile;
   if(t){const uv=g.attributes.uv,F=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]],ox=Math.random(),oy=Math.random();for(let i=0;i<uv.count;i++){const[a,b]=F[(i/4)|0];uv.setXY(i,uv.getX(i)*a/t+ox,uv.getY(i)*b/t+oy)}}
   const o=new T.Mesh(g,m);o.position.set(x,FY+y,z);IG.add(o);return o};
 const rb=(w,h,d,m,x,y,z,r,g=IG)=>{const o=new T.Mesh(rgeo(w,h,d,r),m);o.position.set(x,FY+y,z);g.add(o);return o};
 const R1=(u0,v0,u1,v1,h,m,y=0)=>{const[x0,z0]=PT(u0,v0),[x1,z1]=PT(u1,v1);return box(Math.abs(x1-x0),h,Math.abs(z1-z0),m,(x0+x1)/2,y+h/2,(z0+z1)/2)};
 const RR=(u0,v0,u1,v1,h,m,y=0,r=.04)=>{const[x0,z0]=PT(u0,v0),[x1,z1]=PT(u1,v1);if(y<1&&y+h>.3)OB.push([u0,v0,u1,v1,null,m,h,y]);return rb(Math.abs(x1-x0),h,Math.abs(z1-z0),m,(x0+x1)/2,y+h/2,(z0+z1)/2,r)};
 const cbox=(w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,FY+y,z);CG.add(o);return o};
 const cyl=(r0,r1,h,m,x,y,z,g=IG)=>{const o=new T.Mesh(new T.CylinderGeometry(r0,r1,h,20),m);o.position.set(x,FY+y,z);g.add(o);return o};
 const deco=(u0,v0,u1,v1,room)=>{const[x0,z0]=PT(u0,v0),[x1,z1]=PT(u1,v1),xa=Math.min(x0,x1),xb=Math.max(x0,x1),za=Math.min(z0,z1),zb=Math.max(z0,z1),w=xb-xa,d=zb-za;if(w<.7||d<.7)return;
   const big=room&&w>2.3&&d>2.3,b=big?.38:0;
   if(big){for(const[cx,cz,ww,dd]of[[(xa+xb)/2,za+b/2,w,b],[(xa+xb)/2,zb-b/2,w,b],[xa+b/2,(za+zb)/2,b,d-2*b],[xb-b/2,(za+zb)/2,b,d-2*b]])cbox(ww,.22,dd,mCeilIn,cx,WH-.11,cz).userData.isCeil=1;
     for(const[cx,cz,ww,dd]of[[(xa+xb)/2,za+b+.012,w-2*b,.025],[(xa+xb)/2,zb-b-.012,w-2*b,.025],[xa+b+.012,(za+zb)/2,.025,d-2*b],[xb-b-.012,(za+zb)/2,.025,d-2*b]])cbox(ww,.025,dd,M.mLed,cx,WH-.2,cz)}
   const iw=w-2*b,id=d-2*b,nx=Math.max(1,Math.round(iw/1.5)),nz=Math.max(1,Math.round(id/1.5)),yy=WH-.012;
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const c=new T.Mesh(DLG,M.mLed);c.position.set(xa+b+iw*(i+.5)/nx,FY+yy,za+b+id*(j+.5)/nz);CG.add(c)}};
 const floor=(u0,v0,u1,v1,m)=>{ROOM.FLR.push([Math.min(u0,u1),Math.min(v0,v1),Math.max(u0,u1),Math.max(v0,v1)]);FLRS.push({u0:Math.min(u0,u1),v0:Math.min(v0,v1),u1:Math.max(u0,u1),v1:Math.max(v0,v1),m});const o=ROOM.R(u0,v0,u1,v1,.04,m,.02);
   deco(u0,v0,u1,v1,m===M.mMarble||m===M.mWood);return o};
 const wall0=(u0,v0,u1,v1,t,ops=[])=>{const hor=v0===v1,a0=hor?u0:v0,a1=hor?u1:v1;let segs=[[a0,a1,0,WH]];
   for(const[o0,o1,b,tp]of ops){const n=[];for(const g of segs){if(g[2]>0||g[3]<WH||o1<=g[0]||o0>=g[1]){n.push(g);continue}if(o0>g[0])n.push([g[0],o0,0,WH]);if(o1<g[1])n.push([o1,g[1],0,WH])}segs=n;
     if(b>0)segs.push([o0,o1,0,b]);if(tp<WH)segs.push([o0,o1,tp,WH])}
   for(const[p,q,y0,y1]of segs){if(q-p<1)continue;WALLS.push({hor,u0:hor?p:u0-t/2,v0:hor?v0-t/2:p,u1:hor?q:u0+t/2,v1:hor?v0+t/2:q,y0,y1});if(hor)ROOM.R(p,v0-t/2,q,v0+t/2,y1-y0,M.mWall,y0);else ROOM.R(u0-t/2,p,u0+t/2,q,y1-y0,M.mWall,y0);
     if(y0===0){const e=.012*k,mB=M.mBase||(M.mBase=IM.M7(0xf3f1ec,{roughness:.5}));if(hor){R1(p,v0-t/2-e,q,v0-t/2,.08,mB,0);R1(p,v0+t/2,q,v0+t/2+e,.08,mB,0)}else{R1(u0-t/2-e,p,u0-t/2,q,.08,mB,0);R1(u0+t/2,p,u0+t/2+e,q,.08,mB,0)}}}};   // 踢腳板 8 cm
 const WIN=[];const glass=(u0,v0,u1,v1,y0,y1,bare)=>{{const h=v0===v1;ROOM.GL.push([h,h?v0:u0,Math.min(h?u0:v0,h?u1:v1),Math.max(h?u0:v0,h?u1:v1),y0])}const[x0,z0]=PT(u0,v0),[x1,z1]=PT(u1,v1),hor=v0===v1,L=hor?Math.abs(x1-x0):Math.abs(z1-z0);WIN.push([(u0+u1)/2,(v0+v1)/2,(y0+y1)/2,L*(y1-y0)]);WINS.push({u0,v0,u1,v1,y0,y1,hor,L,H:y1-y0,area:L*(y1-y0)});if(bare)return;   /* bare：只登記窗的位置，窗框玻璃另外做 */
   const g=new T.Mesh(new T.PlaneGeometry(L,y1-y0),M.mGlass);g.position.set((x0+x1)/2,FY+(y0+y1)/2,(z0+z1)/2);if(!hor)g.rotation.y=Math.PI/2;IG.add(g);
   const f=(w,h,d,x,y,z)=>box(w,h,d,M.mWinF,x,y,z);/* 窗框米白（樣品屋照片） */if(hor){f(L,.05,.06,(x0+x1)/2,y0,z0);f(L,.05,.06,(x0+x1)/2,y1,z0);f(.05,y1-y0,.06,x0,(y0+y1)/2,z0);f(.05,y1-y0,.06,x1,(y0+y1)/2,z0)}
   else{f(.06,.05,L,x0,y0,(z0+z1)/2);f(.06,.05,L,x0,y1,(z0+z1)/2);f(.06,y1-y0,.05,x0,(y0+y1)/2,z0);f(.06,y1-y0,.05,x0,(y0+y1)/2,z1)}};
 const WAVY=(()=>{let g=null;return()=>{if(g)return g;g=new T.PlaneGeometry(1,2.55,16,1);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin((p.getX(i)+.5)*Math.PI*5)*.035);g.computeVertexNormals();g.userData.keep=1;return g}})();
 const wavy=(w,x,z,ry)=>{const o=new T.Mesh(WAVY(),M.mCurtD);o.scale.x=w;o.position.set(x,FY+1.3,z);o.rotation.y=ry;IG.add(o)};
 const curt=(u0,v0,u1,v1,t)=>{const hor=v0===v1,[cx,cz]=PT(...P.c),[x0,z0]=PT(u0,v0),[x1,z1]=PT(u1,v1),off=t*s/2+.1,L=hor?Math.abs(x1-x0):Math.abs(z1-z0),cw=Math.min(.32,L*.2);
   if(hor){const z=z0+Math.sign(cz-z0)*off,xa=Math.min(x0,x1),xb=Math.max(x0,x1);for(const x of[xa+cw/2-.05,xb-cw/2+.05])wavy(cw,x,z,0);box(L+.2,.03,.04,M.mGold,(xa+xb)/2,2.6,z)}
   else{const x=x0+Math.sign(cx-x0)*off,za=Math.min(z0,z1),zb=Math.max(z0,z1);for(const z of[za+cw/2-.05,zb-cw/2+.05])wavy(cw,x,z,Math.PI/2);box(.04,.03,L+.2,M.mGold,x,2.6,(za+zb)/2)}};
 const G=(u0,v0,u1,v1,t,ops)=>{ROOM.wall(u0,v0,u1,v1,t,ops);for(const[a,b,y0,y1]of ops){if(v0===v1){glass(a,v0,b,v0,y0,y1);curt(a,v0,b,v0,t)}else{glass(u0,a,u0,b,y0,y1);curt(u0,a,u0,b,t)}}};
 const lab=(t,u,v,y)=>{if(!/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(t))ROOM.LB.push([t,u,v]);/* 機電標籤（🔵🔴⚫💠🛡 開頭）只顯示，不當房名：避免採光房間清單、房門命名抓到風管 */const[x,z]=PT(u,v);R0.push([t,x,z,y])};
 const col=(u0,v0,u1,v1)=>ROOM.R(u0,v0,u1,v1,WH,M.mWall);
 Object.assign(ROOM,{F, U, OB, WALLS, FLRS, TALL, WINS, CG, pk, PT, P, s, k, FY, WH, M, R0, mCeilIn, MEPV, box, R1, RR, cbox, cyl, floor, wall0, WIN, glass, G, lab,
    col});
}
/* 依平面圖擺放，窗光、接地陰影、比例尺 */
function roomAssemble(ROOM){
 const{OB, PT, P, k, FY, WH, M, R1, WIN, lab, LATE, mm, flushMG, mkDoors, H}=ROOM;
 P.build(H);for(const f of LATE)f();mkDoors();flushMG();
 // 窗戶進光：每個窗／落地門內側 0.6 m 放一盞點光，強度隨開窗面積
 {const[cx0,cz0]=PT(...P.c);WLP.forEach((l,i)=>{const w=WIN[i];l.userData.a=0;if(!w)return;const[x,z]=PT(w[0],w[1]),d=Math.hypot(cx0-x,cz0-z)||1;l.position.set(x+(cx0-x)/d*.6,FY+Math.min(w[2],1.6),z+(cz0-z)/d*.6);l.userData.a=Math.min(2.2,w[3])})}try{applyLit()}catch(_){}
 // 家具接地陰影（柔邊）：落地家具底下鋪一層淡淡的暗影，讓家具「坐」在地上
 {const tex=CSHT||(CSHT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.filter='blur(14px)';g.fillStyle='#000';g.fillRect(28,28,72,72);const t=new T.CanvasTexture(c);return t})());
  const mt=CSHM||(CSHM=new T.MeshBasicMaterial({color:0x000000,alphaMap:tex,transparent:true,opacity:.42,depthWrite:false}));
  for(const o of OB){const[u0,v0,u1,v1,,m,h,y]=o;if(y==null||y>.05||m===M.mWall||m===M.mGlass||h>=WH-.05)continue;const[x0,z0]=PT(u0,v0),[x1,z1]=PT(u1,v1),w=Math.abs(x1-x0),d=Math.abs(z1-z0);if(w<.05||d<.05||w*d>6)continue;
   const pl=new T.Mesh(new T.PlaneGeometry(w*1.56+.14,d*1.56+.14),mt);pl.rotation.x=-Math.PI/2;pl.position.set((x0+x1)/2,FY+.006,(z0+z1)/2);pl.renderOrder=1;IG.add(pl)}}
 // 比例尺（只在格局俯視顯示）：1 m 黑白相間、共 3 m，浮在牆頂高度，放在戶外走廊側
 {const g=new T.Group(),v0=P.bb[3]+22,u0=P.bb[0]+20,mB=mm('mSbB',0x1a1a1a,{roughness:.8}),mW=mm('mSbW',0xffffff,{roughness:.8});
  for(let i=0;i<6;i++){const o=R1(u0+i*.5*k,v0,u0+(i+1)*.5*k,v0+.045*k,.02,i%2?mW:mB,WH+.05);IG.remove(o);g.add(o)}
  {const o=R1(u0-.008*k,v0-.008*k,u0+3.008*k,v0+.053*k,.015,mB,WH+.04);IG.remove(o);g.add(o)}
  IG.add(g);g.visible=false;IN.sbar=g;lab('比例尺 每格 50 cm・共 3 m',u0+1.5*k,v0+.22*k,WH+.08)}
}
/* 天花、牆頂線、外牆飾柱、陰影設定與輸出 IN */
function roomFinish(ROOM){
 const{F, U, WALLS, FLRS, TALL, WINS, CG, PT, P, s, FY, WH, M, R0, mCeilIn, LB, R, ARCS}=ROOM;
 const[b0,b1,b2,b3]=P.bb;{const c=R(b0,b1,b2,b3,.05,mCeilIn,WH);c.userData.isCeil=1;IG.remove(c);CG.add(c)}IN.ceil=CG;
 { /* 格局俯視：牆頂加深色壓頂（像平面圖的牆線），房間和牆分得開（Sean 12/22：一片白難以區別）；跟門扇迴旋線一起只在俯視時顯示 */
  const cs=[];IG.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.parameters)return;const g=o.geometry.parameters;if(o.material!==M.mWall&&o.material!==M.mStoneX)return;if(!(g.height>=WH-.06&&g.height<=WH+.3))return;if(Math.min(g.width,g.depth)>.5&&Math.max(g.width,g.depth)>3)return;cs.push([g.width,g.depth,o.position.x,o.position.y+g.height/2,o.position.z])});
  if(cs.length){const im=new T.InstancedMesh(new T.BoxGeometry(1,.03,1),new T.MeshBasicMaterial({color:0x34363b}),cs.length),d=new T.Object3D();cs.forEach(([w,dd,x,y,z],i)=>{d.position.set(x,y+.02,z);d.scale.set(w+.01,1,dd+.01);d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.visible=false;IG.add(im);ARCS.push(im)}}
 { /* 外牆直向飾柱（Sean 12/22：室內也要看到建築外部的柱子）：依 tower.js 位置，只畫本戶外牆線以外的部分，上下各延伸一層 */
  const mS=M.mStoneX;
  const[xa,za]=PT(b0,b1),[xb,zb]=PT(b2,b3),ux0=Math.min(xa,xb),ux1=Math.max(xa,xb),sg=Math.sign(za+zb)||1,uf=Math.max(Math.abs(za),Math.abs(zb));
  const PL=[];for(const s of[-1,1])PL.push([s*TWR.BX,13.42,1.26],[s*TWR.S1,12.72,.94],[s*TWR.S2,12.66,.76],[s*TWR.CX,12.6,1.5]);
  for(const[x,zc,w]of PL){if(x+w/2<ux0-4||x-w/2>ux1+4)continue;const zi=Math.max(TWR.ZW,uf+.01),zo=zc;if(zo<=zi)continue;
   const o=new T.Mesh(new T.BoxGeometry(w-.02,3*FH,zo-zi),mS);o.position.set(x,FY+FH/2,sg*(zi+zo)/2);o.castShadow=true;IG.add(o)}}
 // 俯視格局時隱藏可見天花板，改用隱形遮光代理片避免太陽從正上方直接灌進無窗房
 {const[sx0,sz0]=PT(b0,b1),[sx1,sz1]=PT(b2,b3),sw=Math.abs(sx1-sx0),sd=Math.abs(sz1-sz0);
  const sc=new T.Mesh(new T.BoxGeometry(sw,.04,sd),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}));
  sc.position.set((sx0+sx1)/2,FY+WH+.04,(sz0+sz1)/2);sc.castShadow=true;sc.receiveShadow=false;sc.visible=false;sc.userData.isShadowCeil=1;IG.add(sc);IN.shadowCeil=sc}
 unZ(IG);
 const sbarSet=new Set();if(IN.sbar)IN.sbar.traverse(x=>sbarSet.add(x));const arcSet=new Set(ARCS);
 IG.traverse(o=>{if(!o.isMesh)return;
  if(o===IN.shadowCeil){o.castShadow=true;o.receiveShadow=false;return}
  if(o.userData.isCeil){o.castShadow=true;o.receiveShadow=true;return}
  if(o.userData.mepVis){o.castShadow=false;o.receiveShadow=true;return}
  if(o.userData.mepRaw){o.castShadow=false;o.receiveShadow=false;return}
  if(sbarSet.has(o)||arcSet.has(o)){o.castShadow=false;o.receiveShadow=false;return}
  const mats=[].concat(o.material);
  mats.forEach(m=>{if(m.__lin)return;m.__lin=1;if(m.color)m.color.convertSRGBToLinear();if(m.emissive)m.emissive.convertSRGBToLinear()});
  const isTrans=mats.some(m=>m.transparent||m===CSHM||m===M.mGlass||m===M.mGlass2||m===M.mFrost);
  const isLed=mats.some(m=>m===M.mLed||m===M.mLedB||m===M.mLedC);
  o.receiveShadow=!isTrans;o.castShadow=!isTrans&&!isLed&&!o.userData.noShadow});
 P.lt.forEach(([u,v],i)=>{const[x,z]=PT(u,v);ILT[i].position.set(x,FY+2.5,z)});
 const[cx,cz]=PT(...P.c);
 Object.assign(IN,{U,F,FY,P,PT,R:R0,cx,cz,C:new T.Vector3(...LW(cx,FY+1.5,cz)),win:PT(...P.win),WH,WINS,WALLS,FLRS,TALL,LB,s,shadowCeil:IN.shadowCeil,mep:ROOM.mepGrp});
 if(typeof DAYLIGHT!=='undefined')DAYLIGHT.onRebuild();
 if(typeof AIRFLOW!=='undefined')AIRFLOW.onRebuild();
 if(typeof markShadow==='function')markShadow(false,true);
}
function buildInterior(F,U){const ROOM={};
 roomShell(ROOM,F,U);roomFurniture(ROOM);roomFixtures(ROOM);roomStorage(ROOM);roomDoors(ROOM);roomAssemble(ROOM);roomLobby(ROOM);roomEntry(ROOM);roomFinish(ROOM)
}
buildInterior(24,'A7');
