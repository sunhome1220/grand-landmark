/* ---------- 台北市興建中／規劃中的高樓（資料在 data/futuretw.js）。跟著「未完工建案」開關。
   造型照各案公開模擬圖簡化；寶豐隆敦南、南山 A26 沒找到清楚的外觀圖，只畫一般玻璃量體 ---------- */
{const G1=new T.Group(),G2=new T.Group();JN.todo.add(G1);JN.plan.add(G2);let grp=G1;   /* G1 興建中、G2 規劃中 */
 const at=Object.fromEntries(FUTW.map(o=>[o.k,o]));
 const put=(g,m,x=0,y=0,z=0,ry=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry;grp.add(o);return o};
 /* 帷幕牆貼圖：一格＝4 層樓高 × 6 m 寬 */
 const wall=(c0,c1,frame,vs,hs,lit)=>{const mk=night=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
    if(night){g.fillStyle='#000';g.fillRect(0,0,64,64);for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i*7+j*5+(i^j))%7<2){g.fillStyle=lit;g.fillRect(i*16+2,j*16+4,12,8)}}
    else{g.fillStyle=c1;g.fillRect(0,0,64,64);g.fillStyle=c0;if(hs)for(let i=0;i<4;i++)g.fillRect(0,i*16+8,64,8);else for(let i=0;i<4;i++)g.fillRect(i*16+8,0,8,64);g.fillStyle=frame;for(let i=0;i<4;i++){if(vs)g.fillRect(i*16,0,vs,64);if(hs)g.fillRect(0,i*16,64,hs)}}
    const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
   const m=fresnelGlass(new T.MeshStandardMaterial({map:mk(0),roughness:.3,metalness:.1,side:T.DoubleSide,emissive:0xffffff,emissiveMap:mk(1),emissiveIntensity:0}),{refl:.7,edge:.2});nightMats.push(m);return NP.win(m,4,4,'office')};
 const flat=(c,k=.5)=>{const m=new T.MeshStandardMaterial({color:c,roughness:.6,side:T.DoubleSide});dimN(m,k);return m};
 const roof=flat(0xaeb6ba),dark=flat(0x34373c),steel=flat(0xe3e6e6),orange=flat(0xd98a2b),stone=flat(0xcdb98f),leaf=flat(0x6f9a52);
 /* 斷面放樣：f(t,a) 回傳 [x,z,y]，t＝0–1 由下往上，a＝第幾個角點；最上圈加頂蓋 */
 const loft=(n,m,f,mat,cap=roof)=>{const P=[],U=[],I=[];let per=0;const ac=[0];for(let i=0;i<n;i++){const a=f(0,i),b=f(0,(i+1)%n);per+=Math.hypot(b[0]-a[0],b[1]-a[1]);ac.push(per)}const q=Math.max(1,Math.round(per/6))/per;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const v=f(j/m,i%n);P.push(v[0],v[2],v[1]);U.push(ac[i]*q,v[2]/14)}
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){const p=j*(n+1)+i,r=p+n+1;I.push(p,r,p+1,p+1,r,r+1)}
   const mk=(p,u,i,mt)=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(u)g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(i);if(n<9)g=g.toNonIndexed();g.computeVertexNormals();put(g,mt)};
   mk(P,U,I,mat);
   if(cap){const p=[],ix=[];let x=0,y=0,z=0;for(let i=0;i<n;i++){const v=f(1,i);p.push(v[0],v[2],v[1]);x+=v[0]/n;y+=v[2]/n;z+=v[1]/n}p.push(x,y,z);for(let i=0;i<n;i++)ix.push(n,(i+1)%n,i);mk(p,null,ix,cap)}};
 /* 切角矩形；角點依角度遞增（材質雙面，不必管繞行方向） */
 const oct=(w,d,c)=>[[w-c,-d],[w,-d+c],[w,d-c],[w-c,d],[-w+c,d],[-w,d-c],[-w,-d+c],[-w+c,-d]];
 const box=(o,w,d,h,mat,dx=0,dz=0,y=0,c=1.5)=>{const r=oct(w/2,d/2,c);loft(8,1,(t,i)=>[o.x+dx+r[i][0],o.z+dz+r[i][1],y+h*t],mat)};

 {/* 台北天空塔：細長綠玻璃，四角內切，頂部斜切成竹筍尖，尖端是透空鋼構；旁邊 14 層左右的裙樓 */
  const o=at.sky,g=wall('#5f9d8c','#86bfae','#3f7567',2,3,'#ffdf9e'),r=oct(20,21,6),top=(x,z)=>236+(z+21)/42*22+(x+20)/40*4;
  loft(8,1,(t,i)=>[o.x+r[i][0],o.z+r[i][1],top(...r[i])*t],g,null);
  loft(8,6,(t,i)=>{const k=1-t,e=Math.pow(k,.8),b=top(...r[i]);return[o.x+r[i][0]*e+8*(1-e),o.z+r[i][1]*e+14*(1-e),b+(o.h-b)*t]},fresnelGlass(new T.MeshStandardMaterial({color:0xa9cfc4,roughness:.3,transparent:true,opacity:.75,side:T.DoubleSide}),{refl:.6,edge:.2}),null);
  box(o,37,42,62,g,-1,49)}
 {/* 金仁寶：八角斷面、四面中央凸出，直線條玻璃，頂部圓冠；低層往水岸退階的木色平台 */
  const o=at.kin,g=wall('#7fb0ac','#a9d0c8','#dfeae6',3,2,'#ffe2a8'),r=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2,c=Math.cos(a),s=Math.sin(a),k=27/Math.max(Math.abs(c),Math.abs(s),.8*(Math.abs(c)+Math.abs(s))),e=i%6===0||i%6===1||i%6===5?1:.93;r.push([c*k*e,s*k*e])}
  loft(24,10,(t,i)=>{const k=1-.1*t;return[o.x+r[i][0]*k,o.z+r[i][1]*k,250*t]},g);
  put(new T.CylinderGeometry(20,22,12,24,1,true),steel,o.x,256,o.z);put(new T.CylinderGeometry(17,17,o.h-250,24),g,o.x,250+(o.h-250)/2,o.z);
  box(o,120,70,10,stone,0,12);box(o,84,58,7,stone,0,12,10)}
 {/* 中華郵政塔：蘭花瓣般的三束直線外框，底部收、往上展開，三束頂端高低不同；前方保留舊臺北郵局 */
  grp=G2;const o=at.post,g=wall('#a8b6c2','#d3dde4','#ffffff',5,0,'#ffe9bf'),N=48;
  [[0,0,29,20,245.9,.15],[-15,-3,19,19,236,1.1],[16,3,18,19,227,2.2]].forEach(([dx,dz,a,b,h,ph])=>loft(N,16,(t,i)=>{const q=i/N*Math.PI*2,c=Math.cos(q),s=Math.sin(q),e=.42,x=Math.sign(c)*Math.pow(Math.abs(c),e)*a,z=Math.sign(s)*Math.pow(Math.abs(s),e)*b,k=(.8+.2*Math.min(1,t/.3)**.6)*(1-.05*Math.max(0,t-.6)/.4)*(1-.05*(i%4===0));return[o.x+dx*(.75+.25*t)+x*k,o.z+dz+z*k,16+(h-16-(i%8<4?0:3*(t>.99)))*t]},g))}
 {/* 南山 A21 綠環塔：圓形玻璃塔，約三成高處整圈內縮成空中露臺 */
  grp=G1;const o=at.ring,g=wall('#5a7fae','#88a9cf','#c4d6e8',1,3,'#ffe2a8'),cy=(r0,r1,y0,y1,m)=>loft(48,1,(t,i)=>{const a=i/48*Math.PI*2,r=r0+(r1-r0)*t;return[o.x+Math.cos(a)*r,o.z+Math.sin(a)*r,y0+(y1-y0)*t]},m);
  cy(40,36,0,13,steel);cy(28,28,13,68,g);cy(28,30.5,68,70,steel);cy(24,24,70,77,dark);cy(27,28.5,76.5,79,steel);cy(28.5,28.5,79,224,g);cy(28.5,26,224,o.h,g);
  for(let i=0;i<20;i++){const a=i/20*Math.PI*2;put(new T.SphereGeometry(1.9,6,5),leaf,o.x+Math.cos(a)*27,71.6,o.z+Math.sin(a)*27)}}
 {/* 元利四季酒店（RSHP）：橘色外露梯間、灰藍玻璃板樓、深色裙樓，屋頂一片往上翹的格柵大棚 */
  const o=at.four,g=wall('#6f7f92','#9babbd','#e6e2da',2,2,'#ffd48a'),d=wall('#3a3f48','#59616d','#23262b',3,2,'#ffc879');
  box(o,66,44,34,d,4,0);box(o,46,27,o.h-34-20,g,4,0,34);box(o,7,22,o.h-6,orange,-24,0);
  loft(4,1,(t,i)=>{const p=[[-18,-14],[28,-14],[28,14],[-18,14]][i];return[o.x+p[0],o.z+p[1],o.h-20+(t*(p[0]+18)/46*2)]},dark);
  for(let i=0;i<11;i++){const b=put(new T.BoxGeometry(1.4,1,36),steel,o.x-20+i*5.4,o.h-14+i*1.35,o.z);b.rotation.z=.24}
  for(const s of[-1,1]){const b=put(new T.BoxGeometry(58,1.2,1.2),steel,o.x+7,o.h-7.5,o.z+s*15);b.rotation.z=.245}}
 {/* 南港雙塔（MVRDV）：黑框格窗兩棟，面對面的下半部斜切，中間讓出廣場通道 */
  grp=G2;const o=at.pair,g=wall('#6d625c','#9b8a7c','#1c1a1b',2,5,'#ffc27a');
  for(const[s,h]of[[-1,165],[1,140]]){const cx=o.x+s*29,r=[[-24,-19],[24,-19],[24,19],[-24,19]];loft(4,10,(t,i)=>{const inn=(s<0)===(i===1||i===2),c=inn?Math.max(0,1-t/.45)*(i>1?22:10):0;return[cx+r[i][0]+s*c,o.z+r[i][1],(h-7)*t]},g,dark);
   put(new T.BoxGeometry(28,7,16),dark,cx,h-3.5,o.z)}}
 {const g=wall('#8fa3b0','#b7c6cf','#dfe4e5',2,2,'#ffe2a8'),a=at.dun,b=at.a26;box(a,36,34,a.h-8,g);box(a,24,22,8,roof,0,0,a.h-8);grp=G1;box(b,42,34,b.h-6,g);box(b,28,22,6,roof,0,0,b.h-6)}
 /* 信義計畫區幾棟靠得很近：標籤高低、左右錯開，免得互相擠掉 */
 const OFF={sky:[-14,46],ring:[-14,14],four:[30,6],post:[-34,14]};
 FUTW.forEach(o=>{const[dx,gap]=OFF[o.k]||[12,14];JN.labels.push([o.n,/規劃中/.test(o.n)?'jn jp':'jn',[o.x,o.h+5,o.z],22000,{dx,gap}])});
}
