// A2/A3/A7/A8 全熱新風／導氣／外排／RC 暗管施工細節（A8 為原圖，A2/A3/A7 經 PT(u,v) 自動鏡像／旋轉）
function buildA2Mep(H){
 if(!H.MEP||H.MEP==='off')return;
 const{PT,FY,s,IG,M,mm,setMep,MEP,MEPC,MEPB,MEPD,MEPK,lab}=H;
 const isGuide=MEPK==='guide';
 const g=new T.Group(),gDuct=new T.Group(),gVis=new T.Group();
 g.add(gDuct,gVis);gDuct.visible=(MEP==='xray');IG.add(g);if(setMep)setMep(g);
 const tag=(o,raw=true)=>{o.userData.noShadow=1;if(raw)o.userData.mepRaw=1;else o.userData.mepVis=1;return o};
 const mBlue=mm('mMepBlue',0x1e78d6,{roughness:.35,metalness:.2});
 const mSky=mm('mMepSky',0x2d96f0,{roughness:.35,metalness:.2});
 const mTeal=mm('mMepTeal',0x14a8b8,{roughness:.35,metalness:.2});
 const mRed=mm('mMepRed',0xd93b3b,{roughness:.35,metalness:.2});
 const mBlk=mm('mMepBlk',0x262a30,{roughness:.45,metalness:.25});
 const mBlkX=M.mMepBlkX||(M.mMepBlkX=Object.assign(new T.MeshStandardMaterial({color:0x2a2f38,roughness:.4,metalness:.25,transparent:true,opacity:.42,depthWrite:false}),{__lin:1}));
 const mSlv=mm('mMepSlv',0xd4a93a,{roughness:.3,metalness:.55});
 const mYel=mm('mMepYel',0xffd24c,{roughness:.4,emissive:0x5a4300});
 const mBeam=M.mMepBeam||(M.mMepBeam=Object.assign(new T.MeshStandardMaterial({color:0x9aa2ad,roughness:.85,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide}),{__lin:1}));
 const mBeamE=M.mMepBeamE||(M.mMepBeamE=Object.assign(new T.LineBasicMaterial({color:0xd8dee6,transparent:true,opacity:.45}),{__lin:1}));
 const mVent=mm('mMepVent',0xf3f1ec,{roughness:.4});
 const mVentIn=mm('mMepVentIn',0x1b1d21,{roughness:.9});
 const mHoodD=mm('mMepHoodD',0x4b5159,{roughness:.45,metalness:.4});
 const mSwW=mm('mMepSwW',0xf8f7f3,{roughness:.35});
 const mSwD=mm('mMepSwD',0x1c1f24,{roughness:.25,metalness:.2});
 const mLedOn=mm('mMepLedOn',0x46b8ff,{emissive:0x2299ff});
 const mLedR=mm('mMepLedR',0xff4d4f,{emissive:0xd93025});
 const mClamp=mm('mMepClamp',0x8d95a0,{roughness:.55,metalness:.3});
 const p3=(u,v,y)=>{const[x,z]=PT(u,v);return new T.Vector3(x,FY+y,z)};
 const UP=new T.Vector3(0,1,0);
 const dirUV=(u0,v0,u1,v1)=>{const a=p3(u0,v0,0),b=p3(u1,v1,0);return b.sub(a).normalize()};
 const addMesh=(geo,mat,pos,parent=gDuct,raw=true)=>{const o=new T.Mesh(geo,mat);if(pos)o.position.copy(pos);tag(o,raw);parent.add(o);return o};
 const cylBetween=(a,b,r,mat,parent=gDuct,raw=true,seg=12)=>{
  const d=new T.Vector3().subVectors(b,a),len=d.length();if(len<.002)return null;
  const o=addMesh(new T.CylinderGeometry(r,r,len,seg),mat,a.clone().addScaledVector(d,.5),parent,raw);
  o.quaternion.setFromUnitVectors(UP,d.normalize());return o};
 const pipe=(pts,r,mat,parent=gDuct,raw=true)=>{
  for(let i=0;i<pts.length-1;i++)cylBetween(p3(...pts[i]),p3(...pts[i+1]),r,mat,parent,raw,12);
  for(let i=1;i<pts.length-1;i++)addMesh(new T.SphereGeometry(r*1.04,10,8),mat,p3(...pts[i]),parent,raw)};
 const arrow=(u0,v0,u1,v1,y,mat,parent=gDuct)=>{
  const a=p3(u0,v0,y),b=p3(u1,v1,y),d=new T.Vector3().subVectors(b,a),len=d.length();if(len<.01)return;
  const c=addMesh(new T.ConeGeometry(.034,.105,10),mat,a.clone().addScaledVector(d,.5),parent,true);
  c.quaternion.setFromUnitVectors(UP,d.normalize())};
 const sleeve=(u,v,y,axis,len=.24)=>{
  const d=axis==='u'?dirUV(u-10,v,u+10,v):dirUV(u,v-10,u,v+10),c=p3(u,v,y);
  const col=addMesh(new T.CylinderGeometry(.058,.058,len,16),mSlv,c,gDuct,true);
  col.quaternion.setFromUnitVectors(UP,d);
  for(const e of[-1,1]){const rg=addMesh(new T.CylinderGeometry(.072,.072,.024,16),mYel,c.clone().addScaledVector(d,e*(len/2-.012)),gDuct,true);rg.quaternion.setFromUnitVectors(UP,d)}};
 const beam=(u0,v0,u1,v1,y0=2.4,y1=2.8)=>{
  const[x0,z0]=PT(u0,v0),[x1,z1]=PT(u1,v1),w=Math.max(.02,Math.abs(x1-x0)),d=Math.max(.02,Math.abs(z1-z0)),h=y1-y0;
  const geo=new T.BoxGeometry(w,h,d),m=addMesh(geo,mBeam,new T.Vector3((x0+x1)/2,FY+(y0+y1)/2,(z0+z1)/2),gDuct,true);
  const eg=new T.LineSegments(new T.EdgesGeometry(geo),mBeamE);eg.position.copy(m.position);tag(eg,true);gDuct.add(eg)};
 const lblMat=(key,txt,bg)=>{if(M[key])return M[key];
  const cv=document.createElement('canvas');cv.width=256;cv.height=96;const c=cv.getContext('2d');
  c.fillStyle=bg;c.fillRect(0,0,256,96);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=4;c.strokeRect(4,4,248,88);
  c.fillStyle='#fff';c.font='700 32px "Noto Sans TC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,128,48);
  const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;return(M[key]=Object.assign(new T.MeshBasicMaterial({map:t}),{__lin:1}))};
 const lcdMat=()=>{if(M.mMepLcd)return M.mMepLcd;
  const cv=document.createElement('canvas');cv.width=256;cv.height=180;const c=cv.getContext('2d');
  c.fillStyle='#0d1b2a';c.fillRect(0,0,256,180);
  c.fillStyle='#1b3a57';c.fillRect(0,0,256,36);
  c.fillStyle='#f3dfb3';c.font='700 18px "Noto Sans TC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('僑蓮雄鋒 新風系統',128,18);
  c.fillStyle='#4fc3f7';c.font='700 22px "Noto Sans TC",sans-serif';c.fillText('進氣 250 CMH',128,66);
  c.fillStyle='#ff7b7b';c.fillText('外排 250 CMH',128,98);
  c.fillStyle='#6be585';c.font='600 17px "Noto Sans TC",sans-serif';c.fillText('PM2.5: 08 優  •  AUTO',128,132);
  c.fillStyle='#2a455e';for(let i=0;i<3;i++){c.fillRect(28+i*72,148,56,22)}
  c.fillStyle='#e6f1ff';c.font='600 13px "Noto Sans TC",sans-serif';['強風','自動','靜音'].forEach((t,i)=>c.fillText(t,56+i*72,159));
  const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;return(M.mMepLcd=Object.assign(new T.MeshBasicMaterial({map:t}),{__lin:1}))};
 const fanBox=(u,v,y,wu,dv,h,mat,key,txt,bg)=>{
  const[x0,z0]=PT(u-wu/2,v-dv/2),[x1,z1]=PT(u+wu/2,v+dv/2),w=Math.abs(x1-x0),d=Math.abs(z1-z0);
  const cx=(x0+x1)/2,cz=(z0+z1)/2;
  addMesh(new T.BoxGeometry(w,h,d),mat,new T.Vector3(cx,FY+y,cz),gDuct,true);
  const dm=lblMat(key,txt,bg),lw=Math.max(.18,Math.min(w,d)*.92),ld=lw*.375;
  const tp=addMesh(new T.PlaneGeometry(lw,ld),dm,new T.Vector3(cx,FY+y+h/2+.004,cz),gDuct,true);tp.rotation.x=-Math.PI/2;
  const bt=addMesh(new T.PlaneGeometry(lw,ld),dm,new T.Vector3(cx,FY+y-h/2-.004,cz),gDuct,true);bt.rotation.x=Math.PI/2};
 const grille=(u,v,y,wu,dv,mode='ceil')=>{
  const[x0,z0]=PT(u-wu/2,v-dv/2),[x1,z1]=PT(u+wu/2,v+dv/2),w=Math.max(.06,Math.abs(x1-x0)),d=Math.max(.06,Math.abs(z1-z0)),cx=(x0+x1)/2,cz=(z0+z1)/2;
  if(mode==='ceil'){
   addMesh(new T.BoxGeometry(w,.02,d),mVent,new T.Vector3(cx,FY+y,cz),gVis,false);
   addMesh(new T.BoxGeometry(w*.84,.008,d*.84),mVentIn,new T.Vector3(cx,FY+y-.008,cz),gVis,false);
   const n=Math.max(2,Math.round((w>=d?d:w)/.035));
   for(let i=1;i<n;i++){const t=-.4+i*.8/n;
    addMesh(new T.BoxGeometry(w>=d?w*.84:.007,.006,w>=d?.007:d*.84),mVent,new T.Vector3(cx+(w>=d?0:t*w),FY+y-.012,cz+(w>=d?t*d:0)),gVis,false)}}
  else{const gh=.10,alongU=mode==='v',span=alongU?w:d;
   addMesh(new T.BoxGeometry(alongU?span:.025,gh,alongU?.025:span),mVent,new T.Vector3(cx,FY+y,cz),gVis,false);
   addMesh(new T.BoxGeometry(alongU?span*.88:.029,gh*.72,alongU?.029:span*.88),mVentIn,new T.Vector3(cx,FY+y,cz),gVis,false);
   for(let i=-1;i<=1;i++)addMesh(new T.BoxGeometry(alongU?span*.88:.031,.006,alongU?.031:span*.88),mVent,new T.Vector3(cx,FY+y+i*.018,cz),gVis,false)}};
 const hood=(u,v,y,mat)=>{
  const c=p3(u,v,y),o=addMesh(new T.SphereGeometry(.088,14,10,0,Math.PI*2,0,Math.PI/2),mat,c,gVis,false);
  o.rotation.z=0;addMesh(new T.CylinderGeometry(.078,.078,.025,14),mHoodD,c.clone().add(new T.Vector3(0,-.01,0)),gVis,false)};
 const rightHandBasis=(u,v,y,ez)=>{
  const ey=UP,ex=new T.Vector3().crossVectors(ey,ez).normalize(),grp=new T.Group();
  grp.matrixAutoUpdate=false;grp.matrix.makeBasis(ex,ey,ez).setPosition(p3(u,v,y));gVis.add(grp);return grp};

 // 1. 半透明結構樑（標示穿樑位置）
 beam(508,345,532,950,2.40,2.80);   // 客廳／主臥＋第三房分戶樑（A、B 穿樑 4"）
 beam(530,122,812,144,2.40,2.80);   // 廚房外牆樑（C 獨立穿樑 4"）
 beam(804,150,820,400,2.40,2.80);   // 廚房／工作陽台牆樑（陽台進氣過牆 4"）

 const VS=(typeof VENT!=='undefined')?VENT.cfg.scheme:'cur';
 if(VS==='cur'){
 // 2. 🔵 陽台進氣新風（250 CMH）
 if(!isGuide){
  hood(824,355,2.54,mBlue);
  sleeve(812,355,2.54,'u');
  pipe([[822,355,2.54],[790,355,2.54],[790,535,2.54],[790,775,2.54],[770,775,2.54]],.052,mBlue);
  arrow(828,355,812,355,2.63,mBlue);
 }else{
  sleeve(812,355,2.54,'u');
  pipe([[812,355,2.54],[975,355,2.54],[975,320,2.54],[975,320,1.60]],.050,mBlue,gVis,false);
  hood(975,320,1.56,mBlue);
  pipe([[812,355,2.54],[790,355,2.54],[790,535,2.54],[790,775,2.54],[770,775,2.54]],.052,mBlue);
  const ic=addMesh(new T.ConeGeometry(.038,.12,10),mBlue,p3(975,320,1.76),gVis,false);
  ic.rotation.x=0;
  const ha=dirUV(920,355,875,355),hCone=addMesh(new T.ConeGeometry(.034,.105,10),mBlue,p3(898,355,2.63),gVis,false);
  hCone.quaternion.setFromUnitVectors(UP,ha);
 }
 fanBox(790,535,2.55,26,42,.20,mBlue,'mMepLF1','250 CMH 進氣','#124e91');
 arrow(790,420,790,465,2.63,mBlue);arrow(790,625,790,670,2.63,mBlue);arrow(765,775,735,775,2.63,mBlue);
 grille(768,765,2.57,14,52,'ceil');

 // 3. 🔵 客廳→主臥導氣 A（130 CMH）
 grille(550,632,2.57,22,22,'ceil');
 fanBox(548,662,2.55,22,26,.16,mSky,'mMepLF2','130 CMH A','#175fa8');
 sleeve(520,688,2.54,'u');
 pipe([[550,632,2.54],[548,688,2.54],[372,688,2.54],[372,664,2.54]],.046,mSky);
 arrow(568,632,550,632,2.63,mSky);arrow(475,688,430,688,2.63,mSky);arrow(372,664,372,638,2.63,mSky);
 grille(372,660,2.52,36,10,'v');

 // 4. 🔵 客廳→第三房／+1 導氣 B（130 CMH，可切換 +1 打通省略）
 if(MEPB==='on'){
  grille(550,804,2.57,22,22,'ceil');
  fanBox(548,782,2.55,22,24,.16,mSky,'mMepLF3','130 CMH B','#175fa8');
  sleeve(520,772,2.54,'u');
  pipe([[550,804,2.54],[548,772,2.54],[448,772,2.54]],.046,mSky);
  arrow(568,804,550,804,2.63,mSky);arrow(490,772,455,772,2.63,mSky);arrow(446,772,422,772,2.63,mSky);
  grille(446,772,2.52,10,32,'u')}

 // 4b. 💠 次臥選配導氣支管 D（由客廳 250 CMH 主管分接）
 if(MEPD==='on'){
  sleeve(812,595,2.54,'u');
  pipe([[790,595,2.54],[848,595,2.54]],.042,mTeal);
  arrow(800,595,826,595,2.63,mTeal);arrow(832,595,856,595,2.63,mTeal);
  grille(850,595,2.57,14,34,'ceil')}

 // 5. 🔴 室內外排系統 C（250 CMH 外排，可切換獨立穿樑／共管＋逆止閥）
 addMesh(new T.CylinderGeometry(.105,.105,.02,20),mVent,p3(665,315,2.57),gVis,false);
 addMesh(new T.CylinderGeometry(.082,.082,.024,20),mVentIn,p3(665,315,2.565),gVis,false);
 for(const[du,dv]of[[24,0],[-24,0],[0,24],[0,-24]])arrow(665+du,315+dv,665+du*.35,315+dv*.35,2.62,mRed);
 fanBox(758,255,2.55,26,34,.20,mRed,'mMepLF4','250 CMH 外排','#961f1f');
 pipe([[665,315,2.54],[758,255,2.54]],.052,mRed);
 if(MEPC==='beam'){
  sleeve(758,132,2.54,'v');
  pipe([[758,255,2.54],[758,122,2.54]],.052,mRed);
  arrow(758,180,758,142,2.63,mRed);arrow(758,118,758,94,2.63,mRed);
  hood(758,118,2.54,mRed)}
 else{
  pipe([[758,255,2.54],[758,215,2.54],[708,215,2.56]],.052,mRed);
  const dc=p3(730,215,2.54),dd=dirUV(758,215,708,215);
  const dm=addMesh(new T.CylinderGeometry(.068,.068,.16,16),mSlv,dc,gDuct,true);dm.quaternion.setFromUnitVectors(UP,dd);
  for(const e of[-1,1]){const fr=addMesh(new T.CylinderGeometry(.08,.08,.02,16),mYel,dc.clone().addScaledVector(dd,e*.075),gDuct,true);fr.quaternion.setFromUnitVectors(UP,dd)}
  arrow(748,215,716,215,2.64,mRed)}

 }else if(VS==='veb'||VS==='vdb'){
 // 2'. 台達新風機（VEB 全熱交換：廚房天花；VDB 陽台型：工作陽台）＋四路送風（Ø150 主幹、4" 支管）
  const isE=VS==='veb',D=VENT.DUCTS,U=VENT.unit(),q0=isE?U.spd.M.q:U.spd.L.q,VP=VENT.cfg.vpos||'bal';
  // VDB 擺法（尺寸依台達 VDB 手冊 202312：VDB40 本體 400×350×厚 232、VDB36 355×350×厚 180；吊掛離樓板 ≥30 mm、離天花 ≥25 mm、機底離地 ≥2.3 m）
  // 樓板下 2.8 m、牆樑 2.40 m 為頁面假設（交屋後實測為準）
  const SLAB=2.8,mSvc=M.mMepSvc||(M.mMepSvc=Object.assign(new T.MeshStandardMaterial({color:0x35c27a,roughness:.8,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide}),{__lin:1})),
   mCeil=M.mMepCeil||(M.mMepCeil=Object.assign(new T.MeshStandardMaterial({color:0xf2efe8,roughness:.9,transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide}),{__lin:1})),
   zone=(u0,v0,u1,v1,y0,y1,mat)=>{const[x0,z0]=PT(u0,v0),[x1,z1]=PT(u1,v1);addMesh(new T.BoxGeometry(Math.abs(x1-x0),y1-y0,Math.abs(z1-z0)),mat,new T.Vector3((x0+x1)/2,FY+(y0+y1)/2,(z0+z1)/2),gDuct,true)},
   ladder=(u,v,h)=>{for(let i=1;i<=3;i++)zone(u-12,v-6+i*4,u+12,v-2+i*4,h*i/3-.03,h*i/3,mSlv);zone(u-13,v-6,u-11,v+10,0,h,mSlv);zone(u+11,v-6,u+13,v+10,0,h,mSlv)};
  let supStart=null;
  if(isE)fanBox(772,330,2.56,63,111,.22,mBlue,'mMepVEB','VEB250 全熱交換','#124e91');
  else if(VP==='bal'){// 陽台吊掛：靠廚房牆與孩子房牆的角落，出風口直接穿廚房牆；濾網檢修蓋朝陽台中間
   const yc=SLAB-.03-.116;fanBox(836,370,yc,41,36,.232,mBlue,'mMepVDB','VDB40AF 陽台型','#124e91');
   zone(815,330,858,352,yc-.116,yc+.116,mSvc);ladder(836,318,.62);supStart=[815,370,yc];
  }else if(VP==='wall'){// 陽台壁掛：直立、離牆 30 mm；機底 2.3 m＋機身 40 cm＋上方出風彎頭 → 頂到約 2.88 m，超過樓板
   fanBox(828,318,2.5,24,36,.40,mRed,'mMepVDBw','壁掛 放不下','#961f1f');
   pipe([[828,318,2.7],[828,318,2.84],[812,318,2.84]],.05,mRed);zone(812,300,860,336,SLAB,SLAB+.01,mRed);supStart=[812,318,2.84];
  }else{// 天花板標準型：廚房通往工作陽台那段走道上方（不在爐台上方），下方 45×45 檢修口，梯子放走道不用搬家具
   const th=VP==='c36'?.18:.232,yc=SLAB-.03-th/2,cy=SLAB-.03-th-.025-.01;
   fanBox(786,230,yc,36,VP==='c36'?36:41,th,mBlue,'mMepVDBc',VP==='c36'?'VDB36AE 天花':'VDB40AG 天花','#124e91');
   pipe([[812,203,yc],[786,203,yc],[786,209,yc]],VP==='c36'?.05:.075,mBlue);hood(824,203,yc,mBlue);sleeve(812,203,yc,'u');
   zone(735,196,804,330,cy-.012,cy,mCeil);zone(763,207,809,253,cy-.016,cy-.012,mSvc);ladder(775,290,.62);supStart=[786,251,yc];
  }
  D.sup.forEach((pth,i)=>{const r=i<2?.075:.052,pp=pth.map(([u,v])=>[u,v,2.52]);if(!isE&&i===0){if(VP==='bal')pp[0]=supStart;else pp.splice(0,3,supStart,[790,supStart[1]+12,2.52]);}pipe(pp,r,mBlue)});
  if(isE)hood(824,370,2.52,mBlue);if(isE||VP==='bal')sleeve(812,370,2.52,'u');for(const[,hu,hv]of D.holes)sleeve(hu,hv,2.52,'u');
  for(const[u,v]of[[690,560],[950,470],[372,560],[400,800]])grille(u,v,2.57,30,30,'ceil');
  arrow(790,400,790,450,2.62,mBlue);arrow(760,560,720,560,2.62,mBlue);arrow(860,470,910,470,2.62,mBlue);if(VENT.cfg.duct==='old'){arrow(470,688,420,688,2.62,mBlue);arrow(470,772,430,772,2.62,mBlue)}else{arrow(700,520,620,520,2.62,mBlue);arrow(470,520,420,520,2.62,mBlue);arrow(540,640,540,700,2.62,mBlue);arrow(480,800,440,800,2.62,mBlue)}
  if(isE){D.exh.forEach(pth=>pipe(pth.map(([u,v])=>[u,v,2.44]),.052,mRed));
   grille(775,862,2.57,30,30,'ceil');sleeve(812,180,2.44,'u');hood(824,180,2.44,mRed);
   arrow(800,820,800,780,2.52,mRed);arrow(800,180,830,180,2.52,mRed)}
  if(MEP==='xray'){
   if(isE){lab('🔵 VEB250 全熱交換機\n厚 218 mm・下方留檢修口',772,330,2.78);lab('🔵 外氣口（陽台）',830,392,2.66)}
   else if(VP==='bal'){lab('🔵 VDB40AFXT2-F 陽台吊掛\n機底約 2.54 m・綠色＝側邊換濾網空間',836,370,2.95);lab('🪜 梯子（2–3 階）',836,318,1.0)}
   else if(VP==='wall')lab('❌ 陽台壁掛放不下\n機底 2.3＋機身 0.4＋彎頭 ≈ 2.88 m＞樓板 2.8 m',828,318,2.95);
   else{const th=VP==='c36'?.18:.232;lab(`🔵 ${VP==='c36'?'VDB36AEXT-F':'VDB40AGXT-F'} 天花板型\n此區天花降到約 ${(SLAB-.03-th-.025-.01).toFixed(2)} m・綠框＝45×45 檢修口`,786,230,2.95);lab('🔵 外氣口（陽台牆）',830,203,2.66);lab('🪜 梯子（走道，不用搬家具）',775,290,1.0)}
   if(isE)lab('🔴 排氣口（距外氣口 1.9 m）',830,160,2.66);
   for(const[h,hu,hv]of D.holes)lab(`⭕ 過樑孔 ${h}（預留 Ø125，假設）`,hu,hv+(hu===812?-28:22),2.42);if(VENT.cfg.duct==='old')lab('⚠ 原路徑主幹經過客廳冷氣上方',790,680,2.62);
   const sp=U.sup;lab(`🔵 主臥 ${Math.round(q0*sp.M)}`,372,600,2.70);lab(`🔵 孩子房 ${Math.round(q0*sp.K)}`,930,500,2.70);lab(`🔵 書房 ${Math.round(q0*sp.S)}`,400,830,2.70);lab(`🔵 客廳 ${Math.round(q0*sp.L)}`,690,590,2.70);
   if(isE)lab(`🔴 回風口 ${Math.round(q0*.9)}（浴室門外走道）`,760,880,2.70)}
 }
 // 6. ⚫ 既有排氣管線（抽油煙機黑管＋浴室 RC 暗管）
 pipe([[565,255,1.67],[565,255,2.56],[708,255,2.56],[708,122,2.56]],.066,mBlkX);
 arrow(605,255,665,255,2.66,mYel);arrow(708,222,708,160,2.66,mYel);
 if(!isGuide){
  hood(708,118,2.56,mHoodD);
 }else{
  // 45° 加壓窄口斜噴導流噴嘴（遠離陽台＋抬高仰角）
  pipe([[708,122,2.56],[686,94,2.68]],.056,mHoodD,gVis,false);
  const jA=p3(686,94,2.68),jB=p3(668,72,2.78),jDir=new T.Vector3().subVectors(jB,jA).normalize();
  const nzl=addMesh(new T.CylinderGeometry(.032,.056,.14,14),mSlv,p3(682,89,2.70),gVis,false);
  nzl.quaternion.setFromUnitVectors(UP,jDir);
  const jArr=addMesh(new T.ConeGeometry(.042,.14,10),mYel,p3(671,76,2.76),gVis,false);
  jArr.quaternion.setFromUnitVectors(UP,jDir);
  // 45cm 實體垂直分流隔板（物理切斷油煙貼牆繞進陽台）
  const mBaf=M.mMepBaf||(M.mMepBaf=Object.assign(new T.MeshStandardMaterial({color:0xd8e0ea,roughness:.28,metalness:.55,transparent:true,opacity:.68,side:T.DoubleSide}),{__lin:1}));
  const[bx0,bz0]=PT(810,82),[bx1,bz1]=PT(814,136),bw=Math.max(.032,Math.abs(bx1-bx0)),bd=Math.max(.032,Math.abs(bz1-bz0));
  const bCx=(bx0+bx1)/2,bCz=(bz0+bz1)/2,bGeo=new T.BoxGeometry(bw,1.40,bd);
  addMesh(bGeo,mBaf,new T.Vector3(bCx,FY+2.10,bCz),gVis,false);
  const bEdge=new T.LineSegments(new T.EdgesGeometry(bGeo),mBeamE);bEdge.position.set(bCx,FY+2.10,bCz);tag(bEdge,false);gVis.add(bEdge);
  addMesh(new T.BoxGeometry(bw+.018,.045,bd+.018),mSlv,new T.Vector3(bCx,FY+2.80,bCz),gVis,false);
  addMesh(new T.BoxGeometry(bw+.018,.045,bd+.018),mSlv,new T.Vector3(bCx,FY+1.40,bCz),gVis,false);
 }
 grille(918,765,2.76,26,26,'ceil');
 pipe([[918,765,2.68],[918,146,2.68]],.052,mBlk);
 {const cd=dirUV(918,765,918,146);for(const vv of[650,540,430,290]){const cl=addMesh(new T.CylinderGeometry(.064,.064,.04,12),mClamp,p3(918,vv,2.68),gDuct,true);cl.quaternion.setFromUnitVectors(UP,cd)}}
 hood(918,142,2.68,mHoodD);

 // 7. 🎛️ 壁掛控制面板＋手持遙控器（全程保留可見，不隨包天花隱藏）
 // 250 CMH 總控觸控面板（電視牆／餐廳交界，朝向客廳 -u）
 {const grp=rightHandBasis(805.5,568,1.35,dirUV(805.5,568,790,568));
  const fr=new T.Mesh(new T.BoxGeometry(.16,.12,.018),mSwD);tag(fr,false);grp.add(fr);
  const sc=new T.Mesh(new T.PlaneGeometry(.14,.098),lcdMat());sc.position.z=.010;tag(sc,false);grp.add(sc);
  const ld=new T.Mesh(new T.BoxGeometry(.018,.006,.004),mLedOn);ld.position.set(.055,-.052,.011);tag(ld,false);grp.add(ld)}
 // 簡易三段風量壁面開關（主臥 A、第三房 B）
 const wallSw=(u,v,ezDir)=>{const grp=rightHandBasis(u,v,1.30,ezDir);
  const pl=new T.Mesh(new T.BoxGeometry(.086,.086,.014),mSwW);tag(pl,false);grp.add(pl);
  for(const i of[-1,0,1]){const bt=new T.Mesh(new T.BoxGeometry(.02,.042,.006),mVentIn);bt.position.set(i*.024,0,.009);tag(bt,false);grp.add(bt)}
  const ld=new T.Mesh(new T.BoxGeometry(.012,.006,.004),mLedOn);ld.position.set(0,.032,.010);tag(ld,false);grp.add(ld)};
 if(VS==='cur'){wallSw(514,518,dirUV(514,518,495,518));
 if(MEPB==='on')wallSw(514,805,dirUV(514,805,495,805))}
 // 客廳茶几手持遙控器
 {const rg=new T.Group();rg.position.copy(p3(690,648,.445));rg.rotation.y=.35;gVis.add(rg);
  const bd=new T.Mesh(new T.BoxGeometry(.045,.012,.13),mSwW);tag(bd,false);rg.add(bd);
  const sc=new T.Mesh(new T.BoxGeometry(.032,.003,.032),mSwD);sc.position.set(0,.007,-.032);tag(sc,false);rg.add(sc);
  const pw=new T.Mesh(new T.BoxGeometry(.012,.004,.012),mLedR);pw.position.set(0,.007,-.006);tag(pw,false);rg.add(pw);
  for(let r=0;r<2;r++)for(const x of[-.01,.01]){const bt=new T.Mesh(new T.BoxGeometry(.01,.004,.01),mLedOn);bt.position.set(x,.007,.014+r*.02);tag(bt,false);rg.add(bt)}}

 // 8. 俯視標籤（僅透視模式顯示）
 if(MEP==='xray'&&VS==='cur'){
  lab('🔵 過牆套管 4"',818,355,2.64);
  lab('🔵 進氣 250 CMH',790,535,2.70);
  lab('🔵 A 130 CMH\n穿樑 4"',520,688,2.70);
  if(MEPB==='on')lab('🔵 B 130 CMH\n穿樑 4"',520,772,2.70);
  if(MEPD==='on')lab('💠 D 次臥支管\n（選配）',852,595,2.70);
  if(MEPC==='beam')lab('🔴 C 外排 250 CMH\n穿樑 4"',758,175,2.70);
  else lab('🔴 C 共管＋逆止閥\n250 CMH',730,215,2.70);
  if(isGuide){lab('🛡 45cm 分流隔板\n＋45° 斜噴導流',748,90,2.76);lab('🔵 遠角低位進氣\n(1.6m)',975,320,1.92)}}
 if(MEP==='xray'){
  lab('⚫ 抽油煙機排煙管',638,255,2.74);
  lab('⚫ 浴室 RC 暗管',918,540,2.76)}
}
