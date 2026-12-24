// 僑蓮雄鋒主建物（基座、大廳、塔身、頂冠、屋突、RF 頂樓公設）與基地周邊（退縮步道、中庭花園、車道、托嬰中心、文化路標線、資訊公園）
/* ---------- 主角 ---------- */
/* ---------- 主角：僑蓮雄鋒 ---------- */
const tower=new T.Group();S.add(tower);
function tAdd(geo,mat,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;tower.add(m);return m}
const PH=16, FH=3.3, CORE_TOP=PH+31*FH, WING_TOP=CORE_TOP;   // CORE_TOP＝35F 樓頂（RF 樓板）；8 戶都到 35F
// podium（基座四層石材＋挑高 9 米迎賓大廳）
const LOBBY={w:16,d:12,h:9,z0:2,z1:14};
function cv(w,h,f){const[c,g]=cvs(w,h);f(g,w,h);const t=tex(c);return t}
const marbleT=cv(512,512,(g,w,h)=>{g.fillStyle='#e8dcc6';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.strokeStyle=`rgba(${150+rnd0()*40|0},${130+rnd0()*30|0},${100},${.08+rnd0()*.12})`;g.lineWidth=.5+rnd0()*2;g.beginPath();let x=rnd0()*w,y=rnd0()*h;g.moveTo(x,y);for(let k=0;k<6;k++){x+=(rnd0()-.3)*120;y+=(rnd0()-.5)*80;g.lineTo(x,y)}g.stroke()}g.strokeStyle='rgba(120,100,70,.25)';g.lineWidth=2;for(let i=0;i<=w;i+=128){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}});
function rnd0(){return Math.random()}
const medT=cv(1024,1024,(g,w)=>{const c=w/2;g.fillStyle='#e6dccb';g.fillRect(0,0,w,w);
  g.fillStyle='#4a2f22';g.beginPath();g.arc(c,c,c-6,0,7);g.fill();g.fillStyle='#d9c6a5';g.beginPath();g.arc(c,c,c-40,0,7);g.fill();
  for(const[r,n,col]of[[c-60,16,'#5a3a2a'],[c-200,12,'#7a5238'],[c-330,8,'#5a3a2a']]){g.fillStyle=col;for(let i=0;i<n;i++){g.save();g.translate(c,c);g.rotate(i/n*Math.PI*2);g.beginPath();g.ellipse(0,-r*.55,r*.16,r*.45,0,0,7);g.fill();g.restore()}}
  g.strokeStyle='#c7a96a';g.lineWidth=6;for(const r of[c-40,c-190,c-320])[g.beginPath(),g.arc(c,c,r,0,7),g.stroke()];
  g.fillStyle='#c7a96a';g.beginPath();g.arc(c,c,60,0,7);g.fill()});
const scaleT=cv(512,512,(g,w,h)=>{g.fillStyle='#2b241d';g.fillRect(0,0,w,h);const R=32;for(let y=-R;y<h+R;y+=R/2)for(let x=-R;x<w+R;x+=R*2){const ox=((y/(R/2))%2)?R:0;for(let k=4;k>0;k--){g.fillStyle=k%2?'#6b5232':'#3a2f22';g.beginPath();g.arc(x+ox,y+R,R*k/4,Math.PI,0);g.fill()}}});
const latT=cv(256,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='rgba(30,40,45,.35)';g.fillRect(0,0,w,h);g.strokeStyle='#b08a4a';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);g.lineWidth=4;
  for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){g.beginPath();g.moveTo(x+32,y);g.lineTo(x+64,y+32);g.lineTo(x+32,y+64);g.lineTo(x,y+32);g.closePath();g.stroke()}});
const deskT=cv(512,128,(g,w,h)=>{g.fillStyle='#e9dcc3';g.fillRect(0,0,w,h);g.strokeStyle='#b8924e';g.lineWidth=3;for(let x=-40;x<w+40;x+=40){g.beginPath();g.arc(x,h,60,Math.PI,0);g.stroke();g.beginPath();g.arc(x+20,h,30,Math.PI,0);g.stroke()}});
const LM={
 marble:new T.MeshStandardMaterial({map:marbleT,roughness:.25,metalness:.05}),
 floor:new T.MeshStandardMaterial({map:marbleT.clone(),roughness:.15,metalness:.1}),
 med:new T.MeshStandardMaterial({map:medT,roughness:.15,metalness:.1}),
 scale:new T.MeshStandardMaterial({map:scaleT,roughness:.4,metalness:.5}),
 bronze:new T.MeshStandardMaterial({color:0x8a6a3a,roughness:.3,metalness:.85}),
 glass:fresnelGlass(new T.MeshStandardMaterial({color:0x2a3a44,roughness:.05,metalness:.4,transparent:true,opacity:.16,depthWrite:false}),{refl:1,edge:.85}),
 lattice:new T.MeshStandardMaterial({map:latT,transparent:true,roughness:.3,metalness:.6,side:T.DoubleSide,depthWrite:false}),
 desk:new T.MeshStandardMaterial({map:deskT,roughness:.4}),
 glow:new T.MeshBasicMaterial({color:0xfff0d0}),
 petal:new T.MeshStandardMaterial({color:0xffffff,emissive:0xfff4e6,emissiveIntensity:.35,transparent:true,opacity:.85,side:T.DoubleSide,roughness:.3}),
 ceil:new T.MeshStandardMaterial({color:0xeee6d8,roughness:.8,side:T.DoubleSide}),
 horse:new T.MeshStandardMaterial({color:0xc08a45,roughness:.25,metalness:.9})
};
LM.floor.map.needsUpdate=true;LM.floor.map.repeat.set(3,2.5);LM.marble.map.repeat.set(2,2);
{const L=LOBBY,hw=L.w/2;
 // 基座量體（中央挖出大廳）
 const side=w=>{const b=boxF(PODIUM,w,PH,28,7,PH/2,'pod',M.stone);b.castShadow=b.receiveShadow=true;return b};
 for(const s of[-1,1]){const b=side(17.4-hw);b.position.set(s*(hw+(17.4-hw)/2),PH/2,2);tower.add(b)}
 tAdd(new T.BoxGeometry(L.w,PH,14),M.stone,0,PH/2,-5);                     // 大廳後方
 tAdd(new T.BoxGeometry(L.w,PH-10.4,14),M.stone,0,10.4+(PH-10.4)/2,9);      // 大廳上方
 tAdd(new T.BoxGeometry(L.w,1.4,1.2),M.stone,0,9.7,15.4);                  // 門楣
 tAdd(new T.BoxGeometry(36,1.4,30),M.stone,0,PH,2);                        // 頂部飛簷
 tAdd(new T.BoxGeometry(35.4,.7,29.4),M.stone,0,PH-2.2,2);
 // 立面飾柱、裝飾藝術風燈柱、圓形飾章
 for(const x of[-17,-12.4,12.4,17]){tAdd(new T.BoxGeometry(1.6,PH+1,1.6),M.stone,x,(PH+1)/2,16.3);
   tAdd(new T.BoxGeometry(.8,3.2,.8),M.stone,x,PH+2.6,16.3);for(const dy of[0,.9,1.8])tAdd(new T.BoxGeometry(1,.15,1),M.gold,x,PH+1.6+dy,16.3);
   const md=tAdd(new T.CylinderGeometry(.7,.7,.3,20),M.stone,x,PH-1.2,17.2);md.rotation.x=Math.PI/2}
 // 入口門廊：雙巨柱＋細槽＋雨庇
 for(const s of[-1,1]){const x=s*(hw+1.3);tAdd(new T.BoxGeometry(2.6,PH+3,2),M.stone,x,(PH+3)/2,16.2);
   tAdd(new T.BoxGeometry(.35,PH-3,.2),M.dark,x,(PH-3)/2+1.5,17.25);
   tAdd(new T.BoxGeometry(1,3.6,1),M.stone,x,PH+4.8,16.2);for(const dy of[0,1,2])tAdd(new T.BoxGeometry(1.2,.18,1.2),M.gold,x,PH+3.4+dy,16.2);
   const md=tAdd(new T.CylinderGeometry(.9,.9,.3,24),M.gold,x,PH-.6,17.3);md.rotation.x=Math.PI/2}
 tAdd(new T.BoxGeometry(L.w+2,.7,4.2),M.stone,0,9.1,16.1);                 // 雨庇
 tAdd(new T.BoxGeometry(L.w+2.1,.12,.15),M.gold,0,8.85,18.2);
 for(let x=-6;x<=6;x+=3)tAdd(new T.BoxGeometry(1.2,.05,1.2),LM.glow,x,8.72,16);
 // 玻璃帷幕與銅框
 const gz=L.z1;
 const gl=new T.Mesh(new T.PlaneGeometry(L.w,8.7),LM.glass);gl.position.set(0,4.35,gz);tower.add(gl);
 for(let x=-hw;x<=hw;x+=2)if(Math.abs(x)>2.1||Math.abs(x)<.1){if(Math.abs(x)<.1)continue;tAdd(new T.BoxGeometry(.14,8.7,.25),LM.bronze,x,4.35,gz)}
 for(const y of[3.3,6.2,8.6])tAdd(new T.BoxGeometry(L.w,.14,.25),LM.bronze,0,y,gz);
 for(const x of[-2.1,2.1])tAdd(new T.BoxGeometry(.2,3.3,.3),LM.bronze,x,1.65,gz);
 // 可開關大門（雙開銅框格柵玻璃門）
 window.DOORS=[];
 for(const s of[-1,1]){const piv=new T.Group();piv.position.set(s*2,0,gz+.05);tower.add(piv);
   const leaf=new T.Group();piv.add(leaf);
   const fr=(w,h,x,y)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,.12),LM.bronze);m.position.set(x,y,0);leaf.add(m)};
   const lx=-s*1;fr(2,.12,lx,3.2);fr(2,.12,lx,.06);fr(.12,3.2,-s*.06,1.6);fr(.12,3.2,-s*1.94,1.6);
   const p=new T.Mesh(new T.PlaneGeometry(1.8,3),LM.lattice);p.position.set(lx,1.6,0);leaf.add(p);
   const h=new T.Mesh(new T.BoxGeometry(.06,1.4,.06),M.gold);h.position.set(-s*1.75,1.4,.18);leaf.add(h);
   DOORS.push({piv,s})}
 // ---- 大廳內部 ----
 const fl=new T.Mesh(new T.PlaneGeometry(L.w-.1,L.d),LM.floor);fl.rotation.x=-Math.PI/2;fl.position.set(0,.13,(L.z0+L.z1)/2);fl.receiveShadow=true;tower.add(fl);
 const md=new T.Mesh(new T.CircleGeometry(4.6,64),LM.med);md.rotation.x=-Math.PI/2;md.position.set(0,.15,8);tower.add(md);
 const wall=(mat,w,h,x,y,z,ry)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry;tower.add(m);return m};
 LM.scale.map.repeat.set(3,2.5);
 wall(LM.scale,L.d,L.h,-hw+.05,L.h/2,8,Math.PI/2);
 wall(LM.marble,L.d,L.h,hw-.05,L.h/2,8,-Math.PI/2);
 wall(LM.marble,L.w,L.h,0,L.h/2,L.z0+.05,0);
 // 天花：圓形穹頂開口
 {const sh=new T.Shape([new T.Vector2(-hw,-L.d/2),new T.Vector2(hw,-L.d/2),new T.Vector2(hw,L.d/2),new T.Vector2(-hw,L.d/2)]);const hole=new T.Path();hole.absarc(0,0,4.3,0,Math.PI*2,true);sh.holes.push(hole);
  const c=new T.Mesh(new T.ShapeGeometry(sh,48),LM.ceil);c.rotation.x=Math.PI/2;c.position.set(0,L.h,8);tower.add(c);
  const cyl=new T.Mesh(new T.CylinderGeometry(4.3,4.3,1.3,48,1,true),new T.MeshStandardMaterial({color:0xf3ead8,side:T.BackSide,emissive:0xffe6b8,emissiveIntensity:.25}));cyl.position.set(0,L.h+.65,8);tower.add(cyl);
  const top=new T.Mesh(new T.CircleGeometry(4.3,48),new T.MeshBasicMaterial({color:0xfff4dc}));top.rotation.x=Math.PI/2;top.position.set(0,L.h+1.3,8);tower.add(top);
  const ring=new T.Mesh(new T.TorusGeometry(4.3,.12,8,64),M.gold);ring.rotation.x=Math.PI/2;ring.position.set(0,L.h,8);tower.add(ring);
  for(let i=0;i<20;i++){const a=i/20*Math.PI*2,r=new T.Mesh(new T.TorusGeometry(1.1,.05,6,16,Math.PI),M.gold);r.position.set(Math.cos(a)*4.15,L.h+.2,8+Math.sin(a)*4.15);r.rotation.y=-a+Math.PI/2;tower.add(r)}
  // 間接照明燈槽
  for(const[w,d,x,z]of[[L.w-.6,.15,0,L.z0+.35],[L.w-.6,.15,0,L.z1-.35],[.15,L.d-.6,-hw+.35,8],[.15,L.d-.6,hw-.35,8]]){const m=new T.Mesh(new T.BoxGeometry(w,.08,d),LM.glow);m.position.set(x,L.h-.1,z);tower.add(m)}
  // 白色花瓣吊燈
  const pg=new T.CircleGeometry(.55,12);for(let i=0;i<46;i++){const p=new T.Mesh(pg,LM.petal);const a=rnd0()*Math.PI*2,r=rnd0()*1.8,y=L.h-.6-rnd0()*2.4+(r*.35);p.position.set(Math.cos(a)*r,y,8+Math.sin(a)*r);p.scale.set(1,.55+rnd0()*.6,1);p.rotation.set(rnd0()*3,rnd0()*3,rnd0()*3);tower.add(p)}
  const bulb=new T.Mesh(new T.SphereGeometry(.5,12,8),LM.glow);bulb.position.set(0,L.h-1.6,8);tower.add(bulb)}
 // 接待櫃台、水晶吊燈
 {const d=new T.Mesh(new T.BoxGeometry(3.6,1.1,.9),[LM.marble,LM.marble,LM.marble,LM.marble,LM.desk,LM.marble]);d.position.set(-4.6,.55,5.2);tower.add(d);
  tAdd(new T.BoxGeometry(3.8,.08,1.1),M.gold,-4.6,1.14,5.2);
  for(const x of[-5.8,-3.4]){tAdd(new T.CylinderGeometry(.08,.12,.35,10),M.gold,x,1.35,5);const sh=new T.Mesh(new T.CylinderGeometry(.16,.22,.25,14,1,true),LM.glow);sh.position.set(x,1.6,5);tower.add(sh)}
  const pend=new T.Mesh(new T.BoxGeometry(3.4,.25,.35),new T.MeshStandardMaterial({color:0xffffff,emissive:0xfff2d6,emissiveIntensity:.8,roughness:.1}));pend.position.set(-4.6,4.4,5.2);tower.add(pend);
  for(const x of[-6.1,-3.1])tAdd(new T.BoxGeometry(.02,4.5,.02),M.dark,x,6.7,5.2)}
 // 金色駿馬雕塑（頭頂燈罩）
 {const g=new T.Group();g.position.set(5.2,0,6.4);g.rotation.y=-.6;tower.add(g);const H=LM.horse;
  const part=(geo,x,y,z,rx,rz)=>{const m=new T.Mesh(geo,H);m.position.set(x,y,z);m.rotation.set(rx||0,0,rz||0);m.castShadow=true;g.add(m);return m};
  part(new T.CylinderGeometry(.42,.38,1.9,14),0,1.55,0,0,Math.PI/2);
  part(new T.SphereGeometry(.44,14,10),.92,1.58,0);part(new T.SphereGeometry(.42,14,10),-.92,1.55,0);
  part(new T.CylinderGeometry(.2,.32,1.1,12),1.25,2.2,0,0,-.6);part(new T.BoxGeometry(.75,.3,.3),1.68,2.72,0,0,-.4);
  for(const[x,z]of[[.8,.2],[.8,-.2],[-.8,.2],[-.8,-.2]])part(new T.CylinderGeometry(.09,.07,1.3,8),x,.65,z);
  part(new T.CylinderGeometry(.06,.14,1,8),-1.3,1.3,0,0,.5);
  part(new T.CylinderGeometry(.03,.03,.5,6),1.45,3.05,0);
  const sh=new T.Mesh(new T.CylinderGeometry(.35,.5,.55,18,1,true),new T.MeshStandardMaterial({color:0xfffaf0,emissive:0xfff0d0,emissiveIntensity:.7,side:T.DoubleSide}));sh.position.set(1.45,3.45,0);g.add(sh)}
 // 內側銅格柵門（往電梯廳）與盆栽
 {for(const x of[-1,1]){const p=new T.Mesh(new T.PlaneGeometry(1.8,3.6),LM.lattice);p.position.set(x,1.8,L.z0+.12);tower.add(p)}
  tAdd(new T.BoxGeometry(4.4,.25,.3),LM.bronze,0,3.7,L.z0+.15);for(const x of[-2.1,0,2.1])tAdd(new T.BoxGeometry(.2,3.7,.3),LM.bronze,x,1.85,L.z0+.15);
  for(const x of[-6.6,6.6]){tAdd(new T.CylinderGeometry(.4,.3,.8,14),LM.bronze,x,.4,L.z0+1);const b=new T.Mesh(new T.SphereGeometry(.7,10,8),M.leaf);b.position.set(x,1.4,L.z0+1);tower.add(b)}}
 // 室內燈光
 for(const[x,y,z,i]of[[0,7.5,8,1.6],[-4.6,4,5.5,.8],[4.5,4,6.5,.8]]){const l=new T.PointLight(0xffe2b0,i,16,1.6);l.position.set(x,y,z);tower.add(l)}
}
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
strip(-46,58,13,21.6,M.walk,0.07);                     // 既有人行道
strip(-28,24,21.6,25.6,PAVE,0.09);                    // 4 米退縮人行步道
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
strip(-46,58,12.6,13,new T.MeshStandardMaterial({color:0x9a958c}),0.12); // 路緣石
// 植栽槽與矮籬
for(let du=-40;du<=50;du+=10){if(Math.abs(du)<=10||du===-30)continue;const[x,z]=SW(du,15);add(new T.BoxGeometry(2.2,.5,2.2),M.stone,x,.3,z,{ry:-Math.atan2(RD[1],RD[0])})}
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
 for(let s=sA;s<sB;s+=2){if(inGap(s+1))continue;for(const v of[9.6,-12.7,12.7])mk(s+1,v,2,.15,wM)}                                              // 機慢車道線、路邊線（Sean：雄鋒側 3 車道＋機慢車道，對側 3 車道）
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
strip(-46,46,16.95,17.1,new T.MeshStandardMaterial({color:0x9c7a45,metalness:.4,roughness:.5}),0.1);
strip(-46,46,20.85,21,new T.MeshStandardMaterial({color:0x9c7a45,metalness:.4,roughness:.5}),0.1);
// 路人（比例尺）
{const skin=new T.MeshStandardMaterial({color:0xd9b08c}),cols=[0x2f3a4a,0x8a3b3b,0xd8d2c4,0x3c5a3a,0x5a4a7a,0x1f1f22,0xc49a5c],bg=new T.CylinderGeometry(.24,.2,1.05,10),lg=new T.CylinderGeometry(.16,.12,.6,8),hg=new T.SphereGeometry(.12,10,8),legM=new T.MeshStandardMaterial({color:0x2b2b30});
 [[-28,14.8],[-22,18.6],[-16,15.6],[-9,19.4],[-4,14.6],[3,18.2],[9,15.2],[16,19],[24,14.9],[31,18.4],[-26,-15],[-12,-16],[5,-15.4],[19,-16.2],[-35,15.5],[36,15.8]].forEach(([du,v],i)=>{const[x,z]=SW(du,v);const h=.92+((i*37)%11)/100;
   const b=add(bg,new T.MeshStandardMaterial({color:cols[i%7],roughness:.9}),x,(0.6+.52)*h,z);b.scale.setScalar(h);const l=add(lg,legM,x,.3*h,z);l.scale.setScalar(h);add(hg,skin,x,1.72*h,z).scale.setScalar(h)})}
// 尺寸標示（「路寬與退縮」視角才顯示）
const DIM=new T.Group();DIM.visible=false;S.add(DIM);
{const lm=new T.MeshBasicMaterial({color:0xffd27a,depthTest:false}),dl=(du,v0,v1,y,txt,sz=1)=>{const[x0,z0]=SW(du,v0),[x1,z1]=SW(du,v1),L=Math.hypot(x1-x0,z1-z0);
   const bar=new T.Mesh(new T.BoxGeometry(L,.12,.12),lm);bar.position.set((x0+x1)/2,y,(z0+z1)/2);bar.rotation.y=-Math.atan2(z1-z0,x1-x0);bar.renderOrder=9;DIM.add(bar);
   for(const[x,z]of[[x0,z0],[x1,z1]]){const t=new T.Mesh(new T.BoxGeometry(.12,y+.6,.12),lm);t.position.set(x,(y+.6)/2,z);t.renderOrder=9;DIM.add(t)}
   const fnt='bold 54px "Noto Sans TC",sans-serif',m0=cvs(8,8)[1];m0.font=fnt;const W=Math.ceil(m0.measureText(txt).width/2)*2+80;const[c,g]=cvs(W,128);g.fillStyle='rgba(20,22,28,.82)';g.beginPath();g.roundRect?g.roundRect(4,8,W-8,112,56):g.rect(4,8,W-8,112);g.fill();g.fillStyle='#ffe2a6';g.font=fnt;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W/2,66);
   const sp=new T.Sprite(new T.SpriteMaterial({map:tex(c),depthTest:false,transparent:true}));sp.scale.set(3.25*sz*W/128,3.25*sz,1);sp.position.set((x0+x1)/2,y+2.4*sz,(z0+z1)/2);sp.renderOrder=10;DIM.add(sp)};
 dl(-12,-13,13,.4,'文化路 約 26 m（雄鋒側 3＋機慢車道、對側 3 車道）',.9);dl(-16,13,17,.4,'人行道 4 m',1);dl(-8,17,21,.4,'退縮步道 4 m',1);dl(-24,-21,21,9,'兩側建築相距約 42 m',1)}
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

