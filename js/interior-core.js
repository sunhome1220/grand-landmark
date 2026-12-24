// 室內獨立場景(IS/IG)、材質庫(IM)、電視畫面(SCR)、家具建構元件、室內設定。蓋房間的步驟在 interior-build.js
/* ---------- 室內格局（依官方傢俱配置參考圖；可切換戶號、樓層） ----------
   A2 圖同時代表 A3（鏡像）、A7（旋轉 180°）、A8（A7 鏡像）；A1、A5、A6、A9 各有自己的圖。
   圖面座標 u（往右）、v（往下），換算成大樓座標（x 往 548 巷側、z 往文化路側）。 */
const IG=new T.Group();IG.position.copy(tower.position);IG.rotation.y=tower.rotation.y;
// 室內獨立一個場景：戶外的太陽與天光不直接照進室內，室內光線只來自窗戶進光（WLP）、室內燈（ILT）與少量環境反射光（IHEMI）
let CSHT=null,CSHM=null;const IS=new T.Scene();IS.add(IG);if(T.RoomEnvironment){const pm=new T.PMREMGenerator(R);IS.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;pm.dispose()}   // 室內反射（大理石、烤漆、金屬才有光澤）
const IHEMI=new T.HemisphereLight(0xf2f6ff,0x9a8f80,.25);IS.add(IHEMI);
const ISUN=new T.DirectionalLight(0xfff4e0,0);ISUN.castShadow=false;ISUN.shadow.mapSize.set(1024,1024);Object.assign(ISUN.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:32});ISUN.shadow.bias=-0.0008;ISUN.shadow.normalBias=0.025;IS.add(ISUN);IS.add(ISUN.target);
const WLP=[...Array(10)].map(()=>{const l=new T.PointLight(0xf3f6ff,0,10,2);l.shadow.mapSize.set(256,256);l.shadow.bias=-0.004;l.shadow.camera.near=0.15;l.shadow.camera.far=9;IG.add(l);return l});
const BLP=[0,1,2,3].map(()=>{const l=new T.PointLight(0xf6f0e6,0,8,2);IG.add(l);return l});
// 材質：比照官方樣品屋（大理石紋地磚、淺色木地板、暖白牆＋香檳灰飾板、金色收邊、深藍絨布沙發、間接照明）
const IM=(()=>{const M7=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.75,metalness:0},o));
 let sd=11;const rn=()=>((sd=sd*16807%2147483647)/2147483647);
 const TX=(draw,n=512)=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');draw(g,n);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
 const marble=(base,vein,grout,nv)=>TX((g,n)=>{g.fillStyle=base;g.fillRect(0,0,n,n);
   for(let i=0;i<nv;i++){g.strokeStyle=vein;g.globalAlpha=.12+rn()*.3;g.lineWidth=.6+rn()*2.2;g.beginPath();let x=rn()*n,y=rn()*n;g.moveTo(x,y);
     for(let j=0;j<5;j++){const nx=x+(rn()*.8-.2)*n*.3,ny=y+(rn()-.5)*n*.22;g.quadraticCurveTo(x+(rn()-.5)*70,y+(rn()-.5)*70,nx,ny);x=nx;y=ny}g.stroke()}
   g.globalAlpha=1;if(grout){g.strokeStyle=grout;g.lineWidth=2;g.strokeRect(1,1,n-2,n-2)}});
 const wood=TX((g,n)=>{const P=6;for(let i=0;i<P;i++){const y=i*n/P;g.fillStyle=`hsl(34,${26+rn()*8}%,${73+rn()*7}%)`;g.fillRect(0,y,n,n/P);
   for(let k=0;k<26;k++){g.strokeStyle=`rgba(125,95,65,${.04+rn()*.07})`;g.lineWidth=1;g.beginPath();const yy=y+rn()*n/P;g.moveTo(0,yy);g.bezierCurveTo(n*.3,yy+rn()*4-2,n*.6,yy+rn()*4-2,n,yy);g.stroke()}
   g.fillStyle='rgba(95,72,50,.3)';g.fillRect(0,y,n,1.5);g.fillRect(rn()*n,y,1.5,n/P)}});
 const tm=(map,tile,o={})=>{const m=M7(0xffffff,Object.assign({map},o));m.userData.tile=tile;return m};
 const noise=(base,amp,lines,n=256)=>TX((g,N)=>{g.fillStyle=base;g.fillRect(0,0,N,N);const d=g.getImageData(0,0,N,N),p=d.data;
   for(let i=0;i<p.length;i+=4){const y=(i/4/N)|0,x=(i/4)%N,v=(rn()-.5)*amp+(lines?((x%4<1?-1:0)+(y%4<1?-1:0))*amp*.35:0);p[i]+=v;p[i+1]+=v;p[i+2]+=v}g.putImageData(d,0,0)},n);
 const veneer=(h,sat,l)=>TX((g,n)=>{g.fillStyle=`hsl(${h},${sat}%,${l}%)`;g.fillRect(0,0,n,n);for(let k=0;k<90;k++){const x=rn()*n;g.strokeStyle=`rgba(40,25,12,${.04+rn()*.1})`;g.lineWidth=.5+rn()*1.6;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rn()*14-7,n*.33,x+rn()*14-7,n*.66,x+rn()*6-3,n);g.stroke()}
   g.fillStyle='rgba(20,12,6,.55)';g.fillRect(0,0,2,n)});
 return{M7,mWall:M7(0xf4f1ec,{side:T.DoubleSide,emissive:0x2e2c29}),mWood:tm(wood,1.2,{roughness:.55}),mWoodD:M7(0xb39a7c,{roughness:.5}),
  mMarble:tm(marble('#ece7df','#857e75','#c9bfb1',22),.8,{roughness:.18}),mTileG:tm(marble('#e2e0dc','#7d7a76','#c9c5bf',22),.6,{roughness:.22}),mTileB:tm(marble('#dcd8d2','#a8a39c','#bdb7ae',8),.45,{roughness:.5}),
  mMarbleW:tm(marble('#f6f4f0','#8f8a84',null,18),1.4,{roughness:.15}),
  mWhite:M7(0xfbfaf7,{roughness:.35}),mFab:M7(0xefe7da,{roughness:1}),mFabG:M7(0x23315c,{roughness:1}),mDark:M7(0x26272b,{roughness:.3,metalness:.3}),mRug:M7(0x9ea6ae,{roughness:1}),
  mGlass:fresnelGlass(new T.MeshStandardMaterial({color:0xcfe3ee,transparent:true,opacity:.1,roughness:.03,metalness:.15,depthWrite:false,side:T.DoubleSide}),{refl:.55,edge:.7}),mFrame:M7(0x3a3a3c,{metalness:.5,roughness:.4}),mWinF:M7(0xddd5c0,{roughness:.4}),
  mPlant:M7(0x5a7d4c,{roughness:.8}),mPink:M7(0xd9a7a0),mDoor:M7(0xa98761),mSteel:M7(0xd8dadc,{metalness:.4,roughness:.3}),mWater:M7(0xbfe0ea,{roughness:.1}),mCeil:M7(0xfdfcfa,{side:T.DoubleSide,emissive:0x3a3835}),
  mUph:M7(0xdacfbd,{roughness:.95}),mUph2:M7(0xcdbfa9,{roughness:.95}),mVel2:M7(0xc8b8a0,{roughness:.9}),mLeath2:M7(0x9b6b45,{roughness:.42,side:T.DoubleSide}),mThrow:M7(0x8e877e,{roughness:1}),mGold:M7(0xc9a35d,{metalness:.65,roughness:.3,emissive:0x2a1f0a}),
  mLac:M7(0xebe5db,{roughness:.3}),mPanel:M7(0xe2d9ca,{roughness:.6}),mQuartz:(()=>{const m=M7(0x64625d,{roughness:.22,map:TX((g,n)=>{g.fillStyle='#fff';g.fillRect(0,0,n,n);for(let i=0;i<2600;i++){const v=rn();g.fillStyle=v<.62?`rgba(40,38,34,${.12+rn()*.4})`:`rgba(255,250,238,${.3+rn()*.5})`;if(v>=.62){g.fillStyle=`rgba(215,212,204,${.3+rn()*.4})`}g.beginPath();g.ellipse(rn()*n,rn()*n,.6+rn()*1.5,.5+rn()*.8,rn()*3,0,7);g.fill()}})});m.userData.tile=.5;return m})(),mCurt:M7(0xdcd5ca,{roughness:1}),mCurtD:M7(0xd8d0c3,{roughness:1,side:T.DoubleSide}),mMirror:M7(0xf4f7f8,{metalness:.55,roughness:.04}),
  mLed:new T.MeshBasicMaterial({color:0xfff1d2}),
  mWal:tm(veneer(26,38,34),.6,{roughness:.45}),mOak:tm(veneer(34,34,62),.6,{roughness:.5}),
  mLinen:tm(noise('#f3f0ea',18,1),.35,{roughness:1}),mLinenG:tm(noise('#9a948b',22,1),.35,{roughness:1}),mWool:tm(noise('#a3aab1',30,0),.5,{roughness:1}),
  mVel:M7(0x22305c,{roughness:.85}),mLeath:M7(0x9b6b45,{roughness:.42}),mCeram:M7(0xe9e4dc,{roughness:.25}),mGlass2:new T.MeshStandardMaterial({color:0xd9e6ea,transparent:true,opacity:.35,roughness:.05,metalness:.3}),
  mShade:new T.MeshStandardMaterial({color:0xfff6e6,emissive:0xffe3b0,emissiveIntensity:.6,roughness:1,side:T.DoubleSide})}})();
const RBG=new Map();const rgeo=(w,h,d,r)=>{const q=v=>Math.round(v*100)/100;w=Math.max(q(w),.02);h=Math.max(q(h),.02);d=Math.max(q(d),.02);r=Math.min(r,w/2-.005,h/2-.005,d/2-.005);
 const key=w+'|'+h+'|'+d+'|'+q(r);let g=RBG.get(key);if(!g){g=r>.005?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d);g.userData.keep=1;RBG.set(key,g)}return g};
const DLG=new T.CylinderGeometry(.045,.045,.02,12);DLG.userData.keep=1;
const ILT=[0,1,2].map(i=>{const l=new T.PointLight(0xfff8f0,[.8,.6,.55][i],9,2);IG.add(l);return l});
// 電視螢幕保護程式：幾幅程式繪製的風景，慢慢推移（Ken Burns）並交叉淡入
const SCR=(()=>{const W=512,H=288,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const mk=f=>{const c=document.createElement('canvas');c.width=1024;c.height=576;f(c.getContext('2d'),1024,576);return c};
 const sky=(x,h,stops)=>{const gr=x.createLinearGradient(0,0,0,h);stops.forEach(([o,c])=>gr.addColorStop(o,c));x.fillStyle=gr;x.fillRect(0,0,1024,h)};
 const ridge=(x,y0,amp,col,seed,w=1024,h=576)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=8){const t=i/w*6.28;x.lineTo(i,y0-amp*(.55*Math.sin(t*1.3+seed)+.3*Math.sin(t*3.1+seed*2)+.15*Math.sin(t*7.7+seed*3)))}x.lineTo(w,h);x.fill()};
 const S=[
  mk((x,w,h)=>{sky(x,h,[[0,'#2d4f8e'],[.55,'#f2a65a'],[.72,'#ffd9a0']]);x.fillStyle='#fff3c4';x.beginPath();x.arc(640,330,38,0,7);x.fill();   // 玉山日出雲海
   ridge(x,300,90,'#3b3f63',1);ridge(x,350,60,'#2b2d4a',4);x.fillStyle='rgba(255,240,230,.85)';for(let i=0;i<26;i++){x.beginPath();x.ellipse(i*44,410+Math.sin(i)*14,70,26,0,0,7);x.fill()}x.fillStyle='#fdf2ea';x.fillRect(0,420,w,h)}),
  mk((x,w,h)=>{sky(x,h*.6,[[0,'#0e2b5c'],[.6,'#ff7e5f'],[1,'#ffc371']]);x.fillStyle='#ffe29a';x.beginPath();x.arc(512,330,46,0,7);x.fill();   // 海邊夕陽
   const gr=x.createLinearGradient(0,345,0,h);gr.addColorStop(0,'#ff9a6b');gr.addColorStop(1,'#13315c');x.fillStyle=gr;x.fillRect(0,345,w,h);
   x.fillStyle='rgba(255,226,154,.6)';for(let i=0;i<18;i++)x.fillRect(512-60+Math.random()*120-i*2,360+i*11,40+i*4,3);ridge(x,350,26,'#1d1b2e',2,300)}),
  mk((x,w,h)=>{sky(x,h,[[0,'#020818'],[.7,'#0b2a3a'],[1,'#0e3b3c']]);x.fillStyle='#fff';for(let i=0;i<220;i++)x.fillRect(Math.random()*w,Math.random()*360,1.5,1.5);   // 極光
   for(let k=0;k<3;k++){const gr=x.createLinearGradient(0,80,0,330);gr.addColorStop(0,'rgba(80,255,170,0)');gr.addColorStop(.6,`rgba(${60+k*40},255,${160-k*20},.35)`);gr.addColorStop(1,'rgba(80,255,170,0)');x.fillStyle=gr;
    x.beginPath();x.moveTo(0,300);for(let i=0;i<=w;i+=16)x.lineTo(i,140+k*30+50*Math.sin(i/140+k));for(let i=w;i>=0;i-=16)x.lineTo(i,330+30*Math.sin(i/170+k));x.fill()}
   ridge(x,430,50,'#06121a',3);x.fillStyle='#0a2230';x.fillRect(0,470,w,h)}),
  mk((x,w,h)=>{sky(x,h,[[0,'#7ec8f0'],[.6,'#d9f0ff']]);ridge(x,250,110,'#8fa9c9',5);ridge(x,330,70,'#5f8a6a',1.5);ridge(x,400,40,'#3f7a3c',3.3);   // 湖光山色
   const gr=x.createLinearGradient(0,420,0,h);gr.addColorStop(0,'#5fa3c9');gr.addColorStop(1,'#2e6b8f');x.fillStyle=gr;x.fillRect(0,420,w,h);
   x.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<40;i++)x.fillRect(Math.random()*w,430+Math.random()*140,30+Math.random()*60,2)})];
 const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;const mat=new T.MeshBasicMaterial({map:tex});mat.__lin=1;
 let last=0;const D=9000,F=1500;
 const view=(img,t,a)=>{const z=1.12+.1*t,sw=1024/z,sh=576/z,ox=(1024-sw)*(t),oy=(576-sh)*.5;g.globalAlpha=a;g.drawImage(img,ox,oy,sw,sh,0,0,W,H)};
 function tick(now){if(now-last<80)return;last=now;const i=Math.floor(now/D)%S.length,t=(now%D)/D;g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);
  view(S[i],t,1);if(now%D>D-F){view(S[(i+1)%S.length],0,(now%D-(D-F))/F)}g.globalAlpha=1;
  g.strokeStyle='#0a0a0a';g.lineWidth=10;g.strokeRect(0,0,W,H);tex.needsUpdate=true}
 tick(0);return{mat,tick}})();
const IN={R:[],V:[]};

let UD=null;let R3=(()=>{try{return localStorage.getItem('qiaolian-r3')||'bed'}catch(_){return'bed'}})(),INS=(()=>{try{return localStorage.getItem('qiaolian-ins')||'piano'}catch(_){return'piano'}})(),SLD=null,slOpen=false;if(['piano','yq','ep'].includes(R3)){INS=R3;R3='music'}let DIN=(()=>{try{return localStorage.getItem('qiaolian-dining')||((localStorage.getItem('qiaolian-plan')||'fam')==='fam'?'bar4':'table')}catch(_){return'table'}})();let BARH=(()=>{try{return localStorage.getItem('qiaolian-barh')||'flat'}catch(_){return'flat'}})(),FRD=(()=>{try{return localStorage.getItem('qiaolian-frd')||'std'}catch(_){return'std'}})();let FAM=(()=>{try{return localStorage.getItem('qiaolian-plan')||'fam'}catch(_){return'fam'}})()==='fam';
/* 各戶位置（12/23 依標準層 key plan 重新對位，跟 tower.js 的 TWR 同一套尺寸）：A7／A8 的分戶牆在 x=0，廚房窗外牆 |z|=13.25、主臥窗 |z|≈11.1；四個邊間以大門對齊走廊兩端 */
const UPLAN=(()=>{const s=.0098,X=u=>-7.43+(u-262)*s,Z=v=>-13.25+(v-128)*s,K=(p,ua,va,xa,za)=>{const s=PLANS[p].s;return(u,v)=>[xa-(u-ua)*s,za-(v-va)*s]};
 return{A7:['A2',(u,v)=>[X(u),Z(v)]],A8:['A2',(u,v)=>[-X(u),Z(v)]],A2:['A2',(u,v)=>[-X(u),-Z(v)]],A3:['A2',(u,v)=>[X(u),-Z(v)]],
  A1:['A1',K('A1',354,225,15.08,12.2)],A5:['A5',K('A5',1402,292,-15.64,11.5)],A9:['A9',K('A9',269,814,15.34,-11.95)],A6:['A6',K('A6',1378,829,-15.4,-12.3)]}})();
let STOR=(()=>{try{const v=localStorage.getItem('qiaolian-stor');return new Set(v==null?['lift','tvc']:v.split(',').filter(x=>x&&x!=='ovh'))}catch(_){return new Set(['lift','tvc'])}})();
try{if(!localStorage.getItem('qiaolian-stor2')){STOR.add('bath');STOR.add('wash');localStorage.setItem('qiaolian-stor2','1');localStorage.setItem('qiaolian-stor',[...STOR].join(','))}}catch(_){STOR.add('bath');STOR.add('wash')}   /* 新增收納項目預設打開（Sean 12/22 要小宅收納絕招） */
let DUST=(()=>{try{return localStorage.getItem('qiaolian-dust')||'line'}catch(_){return'line'}})();
let VAC=(()=>{try{return localStorage.getItem('qiaolian-vac')||'tvc'}catch(_){return'tvc'}})();   /* 無線吸塵器自動集塵座：tvc 電視旁高櫃下段／shoe 鞋櫃左段下方／none */
let MEP=(()=>{try{return localStorage.getItem('qiaolian-mep')||'xray'}catch(_){return'xray'}})();
let MEPC=(()=>{try{return localStorage.getItem('qiaolian-mepc')||'beam'}catch(_){return'beam'}})();
let MEPB=(()=>{try{return localStorage.getItem('qiaolian-mepb')||'on'}catch(_){return'on'}})();
let MEPD=(()=>{try{return localStorage.getItem('qiaolian-mepd')||'off'}catch(_){return'off'}})();
let MEPK=(()=>{try{return localStorage.getItem('qiaolian-mepk')||'orig'}catch(_){return'orig'}})();
let DCFG=(()=>{try{return JSON.parse(localStorage.getItem('qiaolian-doors')||'{}')}catch(_){return{}}})(),DST={},DSEL=null;const RDOORS=[],CABS=[];
function saveDC(){try{localStorage.setItem('qiaolian-doors',JSON.stringify(DCFG))}catch(_){}}
/* 上方開口的圓角槽殼：只有內面（法線朝內），中心在原點；w×h×d、圓角 r */
function basinGeo(w,h,d,r){
 const N=5,ring=(rr,y)=>{const o=[];for(let c=0;c<4;c++)for(let i=0;i<=N;i++){const a=(c+i/N)*Math.PI/2,sx=c===0||c===3?1:-1,sz=c<2?1:-1;o.push([sx*(w/2-r)+rr*Math.cos(a),y,sz*(d/2-r)+rr*Math.sin(a)])}return o};
 const rings=[ring(r,h/2)];for(let i=0;i<=N;i++){const a=i/N*Math.PI/2;rings.push(ring(r*Math.cos(a),-h/2+r-r*Math.sin(a)))}
 const n=rings[0].length,pos=rings.flat(2),idx=[];
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;idx.push(a,a+n,b,b,a+n,b+n)}
 const c0=pos.length/3,L=(rings.length-1)*n;pos.push(0,-h/2,0);for(let i=0;i<n;i++)idx.push(c0,L+(i+1)%n,L+i);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(idx);g.computeVertexNormals();return g}
/* 不同材質、同一方向又落在同一平面的方塊，轉動視角時會互搶顯示（閃爍）：面積小的那塊往外多 1.2 mm。
   只處理和室內座標軸平行（含轉 90°/180°）的方塊。 */
function unZ(G){
 const E=.0012,L=[];
 G.updateMatrixWorld(true);const inv=G.matrixWorld.clone().invert(),M4=new T.Matrix4();
 G.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.children.length||o.geometry.type!=='BoxGeometry'||o.scale.x!==1||o.scale.y!==1||o.scale.z!==1)return;
  const e=M4.multiplyMatrices(inv,o.matrixWorld).elements,ax=[],sg=[];   /* 本地軸 i 對到室內座標的哪一軸、正負 */
  for(let i=0;i<3;i++){for(let a=0;a<3;a++)if(Math.abs(e[i*4+a])>.99999){ax[i]=a;sg[i]=Math.sign(e[i*4+a])}if(ax[i]===undefined)return}
  const gm=o.geometry;if(!gm.boundingBox)gm.computeBoundingBox();const bb=gm.boundingBox,hl=[bb.max.x,bb.max.y,bb.max.z],h=[];if(Math.abs(bb.min.x+hl[0])+Math.abs(bb.min.y+hl[1])+Math.abs(bb.min.z+hl[2])>1e-4)return   /* 圓角盒的 parameters 都是 1，尺寸一律看外框 */
  for(let i=0;i<3;i++)h[ax[i]]=hl[i];const c=[e[12],e[13],e[14]];
  L.push({o,ax,sg,hl,h0:h,lo:c.map((v,i)=>v-h[i]),hi:c.map((v,i)=>v+h[i]),c})});
 for(let x=0;x<3;x++){const p=(x+1)%3,r=(x+2)%3,ar=b=>b.h0[p]*b.h0[r];
  for(const k of['lo','hi']){const d=k==='hi'?1:-1,S=L.slice().sort((a,b)=>a[k][x]-b[k][x]);
   for(let i=0;i<S.length;){let j=i+1;while(j<S.length&&S[j][k][x]-S[j-1][k][x]<.0006)j++;
    if(j-i>1){const g=S.slice(i,j).sort((a,b)=>ar(b)-ar(a));
     for(let n=1;n<g.length;n++){const b=g[n];let m=null;for(let t=0;t<n;t++){const a=g[t];if(a.o.material===b.o.material)continue;
       if(Math.min(a.hi[p],b.hi[p])-Math.max(a.lo[p],b.lo[p])<.002||Math.min(a.hi[r],b.hi[r])-Math.max(a.lo[r],b.lo[r])<.002)continue;m=m===null?a[k][x]*d:Math.max(m,a[k][x]*d)}
      if(m!==null&&b[k][x]*d<m+E)b[k][x]=(m+E)*d}}
    i=j}}}
 const K=['x','y','z'],v=new T.Vector3();
 for(const b of L)for(let i=0;i<3;i++){const a=b.ax[i],w=b.hi[a]-b.lo[a],w0=b.hl[i]*2;if(Math.abs(w-w0)<1e-6)continue;
  b.o.scale[K[i]]=w/w0;v.set(0,0,0);v[K[i]]=((b.hi[a]+b.lo[a])/2-b.c[a])*b.sg[i];b.o.position.add(v.applyQuaternion(b.o.quaternion))}}
