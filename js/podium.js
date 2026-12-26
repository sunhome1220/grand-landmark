// 僑蓮雄鋒主建物（基座、大廳、塔身、頂冠、屋突、RF 頂樓公設）與基地周邊（退縮步道、中庭花園、車道、托嬰中心、文化路標線、資訊公園）
/* ---------- 主角 ---------- */
/* ---------- 主角：僑蓮雄鋒 ---------- */
const tower=new T.Group();S.add(tower);
function tAdd(geo,mat,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;tower.add(m);return m}
const PH=16, FH=3.3, CORE_TOP=PH+31*FH, WING_TOP=CORE_TOP;   // CORE_TOP＝35F 樓頂（RF 樓板）；8 戶都到 35F
// podium（基座四層石材＋挑高 9 米迎賓大廳）
/* 大廳寬 12 m、櫃台在 548 巷側（x＋）、駿馬在民治街側：依官方一樓平面圖，兩側是店面 S1～S5（js/shops.js） */
const GSH=4.6;   // 一樓店面高（推估）
const LOBBY={w:12,d:12,h:9,z0:2,z1:14};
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
 const side=w=>{const b=boxF(PODIUM,w,PH-GSH,28,w/2,(PH-GSH)/2,'pod',M.stone);b.castShadow=b.receiveShadow=true;return b};
 for(const s of[-1,1]){const b=side(17.4-hw);b.position.set(s*(hw+(17.4-hw)/2),(PH+GSH)/2,2);tower.add(b);const z0=s<0?-3.4:-12;tAdd(new T.BoxGeometry(17.4-hw,GSH,11-z0),M.stone,s*(hw+(17.4-hw)/2),GSH/2,(11+z0)/2)}   // 一樓前段 4.5 m 留給店面；民治街側後段是停車場坡道（site.js）
 tAdd(new T.BoxGeometry(L.w,PH,14),M.stone,0,PH/2,-5);                     // 大廳後方
 tAdd(new T.BoxGeometry(L.w,PH-10.4,14),M.stone,0,10.4+(PH-10.4)/2,9);      // 大廳上方
 tAdd(new T.BoxGeometry(L.w,1.4,1.2),M.stone,0,9.7,15.4);                  // 門楣
 tAdd(new T.BoxGeometry(36,1.4,30),M.stone,0,PH,2);                        // 頂部飛簷
 tAdd(new T.BoxGeometry(35.4,.7,29.4),M.stone,0,PH-2.2,2);
 // 立面飾柱、裝飾藝術風燈柱、圓形飾章
 for(const x of[-17,-11.9,11.4,17]){tAdd(new T.BoxGeometry(Math.abs(x)>15?1.6:1.1,PH+1,1.6),M.stone,x,(PH+1)/2,16.3);
   tAdd(new T.BoxGeometry(.8,3.2,.8),M.stone,x,PH+2.6,16.3);for(const dy of[0,.9,1.8])tAdd(new T.BoxGeometry(1,.15,1),M.gold,x,PH+1.6+dy,16.3);
   const md=tAdd(new T.CylinderGeometry(.7,.7,.3,20),M.stone,x,PH-1.2,17.2);md.rotation.x=Math.PI/2}
 // 入口門廊：雙巨柱＋細槽＋雨庇
 for(const s of[-1,1]){const x=s*(hw+.95);tAdd(new T.BoxGeometry(1.9,PH+3,2),M.stone,x,(PH+3)/2,16.2);
   tAdd(new T.BoxGeometry(.35,PH-3,.2),M.dark,x,(PH-3)/2+1.5,17.25);
   tAdd(new T.BoxGeometry(1,3.6,1),M.stone,x,PH+4.8,16.2);for(const dy of[0,1,2])tAdd(new T.BoxGeometry(1.2,.18,1.2),M.gold,x,PH+3.4+dy,16.2);
   const md=tAdd(new T.CylinderGeometry(.9,.9,.3,24),M.gold,x,PH-.6,17.3);md.rotation.x=Math.PI/2}
 // 雨庇：照官方外觀圖，兩支巨柱之間一道淺 V 折角的石材雨庇，中央往外凸。高度用圖上樓層間距換算約 4.6–5.4 m，深度與凸出量是推估
 {const w=hw+.02,sh=new T.Shape([[-w,-14.05],[-w,-17.25],[0,-17.85],[w,-17.25],[w,-14.05]].map(p=>new T.Vector2(...p))),slab=(d,y,k,m)=>{const g=new T.ExtrudeGeometry(k?new T.Shape([[-w,-17.2],[-w,-17.25-k],[0,-17.85-k],[w,-17.25-k],[w,-17.2],[0,-17.8]].map(p=>new T.Vector2(...p))):sh,{depth:d,bevelEnabled:false});g.rotateX(-Math.PI/2);const o=tAdd(g,m,0,y,0);return o};
  slab(.8,4.6,0,M.stone);slab(.16,5.26,.12,M.stone);slab(.05,4.68,.03,M.gold);   // 上緣線腳、下緣金線
  for(const x of[-4.2,-1.4,1.4,4.2])tAdd(new T.BoxGeometry(.9,.04,.9),LM.glow,x,4.59,15.9).castShadow=false}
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
 wall(LM.scale,L.d,L.h,hw-.05,L.h/2,8,-Math.PI/2);
 wall(LM.marble,L.d,L.h,-hw+.05,L.h/2,8,Math.PI/2);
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
 {const d=new T.Mesh(new T.BoxGeometry(3.6,1.1,.9),[LM.marble,LM.marble,LM.marble,LM.marble,LM.desk,LM.marble]);d.position.set(3.8,.55,5.2);tower.add(d);
  tAdd(new T.BoxGeometry(3.8,.08,1.1),M.gold,3.8,1.14,5.2);
  for(const x of[2.6,5]){tAdd(new T.CylinderGeometry(.08,.12,.35,10),M.gold,x,1.35,5);const sh=new T.Mesh(new T.CylinderGeometry(.16,.22,.25,14,1,true),LM.glow);sh.position.set(x,1.6,5);tower.add(sh)}
  const pend=new T.Mesh(new T.BoxGeometry(3.4,.25,.35),new T.MeshStandardMaterial({color:0xffffff,emissive:0xfff2d6,emissiveIntensity:.8,roughness:.1}));pend.position.set(3.8,4.4,5.2);tower.add(pend);
  for(const x of[2.3,5.3])tAdd(new T.BoxGeometry(.02,4.5,.02),M.dark,x,6.7,5.2)}
 // 金色駿馬雕塑（頭頂燈罩）
 {const g=new T.Group();g.position.set(-4.1,0,6.4);g.rotation.y=Math.PI+.6;tower.add(g);const H=LM.horse;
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
  for(const x of[-5,5]){tAdd(new T.CylinderGeometry(.4,.3,.8,14),LM.bronze,x,.4,L.z0+1);const b=new T.Mesh(new T.SphereGeometry(.7,10,8),M.leaf);b.position.set(x,1.4,L.z0+1);tower.add(b)}}
 // 室內燈光
 for(const[x,y,z,i]of[[0,7.5,8,1.6],[3.8,4,5.5,.8],[-3.8,4,6.5,.8]]){const l=new T.PointLight(0xffe2b0,i,16,1.6);l.position.set(x,y,z);tower.add(l)}
}
