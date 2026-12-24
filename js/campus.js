/* ---------- 附近的國小、國中（Sean 2026/12/23；資料 data/cityfar.js 的 C、K） ----------
   校地、校舍輪廓、跑道、球場照 OpenStreetMap；校舍樓層沒有資料，一般教室 4 層、體育館 2 層、小棟 1 層為推估，外牆顏色為示意 */
{const D=CITYFAR,cl=h=>new T.Color(h).convertSRGBToLinear(),mat=(c,k=.42)=>{const m=new T.MeshStandardMaterial({color:c,roughness:1});dimN(m,k);return m};
 const flat=(list,y,m)=>{const P=[],N=[];for(const rs of list){const v=r=>{const o=[];for(let i=0;i<r.length;i+=2)o.push(new T.Vector2(r[i],r[i+1]));return o},ct=v(rs[0]),hs=rs.slice(1).map(v);
    if(T.ShapeUtils.isClockWise(ct))ct.reverse();hs.forEach(h=>{if(!T.ShapeUtils.isClockWise(h))h.reverse()});const all=ct.concat(...hs);
    for(const t of T.ShapeUtils.triangulateShape(ct,hs))for(const i of[t[0],t[2],t[1]]){P.push(all[i].x,y,all[i].y);N.push(0,1,0)}}
   if(!P.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));const o=new T.Mesh(g,m);o.receiveShadow=true;S.add(o)};
 flat(D.C.map(c=>c.g),.04,mat(0xcdbfa6));flat(D.C.flatMap(c=>c.l),.1,mat(0x86ad5c));flat(D.K,.17,mat(0xb5573f));flat(D.C.flatMap(c=>c.k),.14,mat(0x4f8f86));
 /* 跑道分道線、球場中線 */
 {const v=[],ring=(r,k,y)=>{const c=JNF.cent(r),q=JNF.scale(r,k);for(let i=0;i<q.length;i+=2){const j=(i+2)%q.length;v.push(q[i],y,q[i+1],q[j],y,q[j+1])}};
  for(const t of D.K)if(t[1]&&D.C.some(c=>Math.hypot(t[0][0]-c.c[0],t[0][1]-c.c[1])<220))for(const k of[1.05,1.1,1.15])ring(t[1],k,.22);
  for(const c of D.C)for(const k of c.k){ring(k[0],.92,.2);const e=JNF.edges(k[0]).sort((a,b)=>b.L-a.L)[0],m=JNF.cent(k[0]);if(e){const w=Math.abs((e.mx-m[0])*e.nx+(e.mz-m[1])*e.nz)*.92;v.push(m[0]-e.nx*w,.2,m[1]-e.nz*w,m[0]+e.nx*w,.2,m[1]+e.nz*w)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));const lm=new T.LineBasicMaterial({color:0xf3efe6});dimN(lm,.4);S.add(new T.LineSegments(g,lm))}
 const W=['#eadfcb','#e6d9c6','#e9e2d6','#dfd3c3','#ece3d2'].map(cl),AC=['#c9744f','#4f86a6','#d2a23c','#6f9a6a','#a8584a'],a=[[],[],[],[]],ex={pos:[],nor:[],col:[]},WHT=cl('#f3efe6'),GR=cl('#a9b4b8'),GY=cl('#7fa3b5');
 D.C.forEach((c,ci)=>{const ac=cl(AC[ci%AC.length]);for(const b of c.b){const[h,fl,gym]=b,f=b.slice(3),E=JNF.edges(f),Lm=Math.max(...E.map(e=>e.L)),on=(e,t,y,w,hh,d,col)=>JNF.obox(ex,e.x0+e.ux*t+e.nx*(d/2-.05),y,e.z0+e.uz*t+e.nz*(d/2-.05),e.ux,e.uz,w,hh,d,col);
   JN.prism(f,h,gym?h/2:h/fl,a[0],a[1],a[2],a[3],W[ci%W.length],gym?GY:GR);if(fl<2&&!gym)continue;
   for(const e of E){if(e.L<5)continue;
    if(gym){on(e,e.L/2,h-1.2,e.L,2.2,.5,ac);for(let t=0;t<=e.L;t+=6)on(e,Math.min(Math.max(t,.4),e.L-.4),h/2,.7,h,.45,WHT);continue}
    for(let k=1;k<=fl;k++)on(e,e.L/2,k*h/fl-.45,e.L+.4,.9,e.L>Lm*.5?1.1:.35,WHT);                                             // 走廊女兒牆：每層一條白色水平帶
    if(e.L>Lm*.5)for(let t=4.5;t<e.L-2;t+=9)on(e,t,h/2,.5,h,.9,WHT);                                                         // 走廊柱
    on(e,1.6,h/2+.9,3.2,h+1.8,1.25,ac)}                                                                                     // 端部樓梯間（彩色）
   const e=E.sort((p,q)=>q.L-p.L)[0],[cx,cz]=JNF.cent(f);if(e&&!gym&&e.L>20)JNF.obox(ex,cx+e.ux*e.L*.3,h+1.4,cz+e.uz*e.L*.3,e.ux,e.uz,5,2.8,5,W[ci%W.length])}
  JN.labels.push(['🏫 '+c.n,'sch',[c.c[0],20,c.c[1]],2200])});
 const[t,te]=JN.facTex('#ffffff','#dcdcd8','#5b7078'),m=new T.MeshStandardMaterial({map:t,emissiveMap:te,emissive:0xffffff,emissiveIntensity:0,vertexColors:true,roughness:.85});nightMats.push(m);NP.win(m,4,4);NP.dim(m,[1,.35,.12]);
 const o=new T.Mesh(JN.mk(a[0],a[1],a[2],a[3]),m);o.castShadow=o.receiveShadow=true;S.add(o);
 const x=new T.Mesh(JN.mk(ex.pos,ex.nor,null,ex.col),new T.MeshStandardMaterial({vertexColors:true,roughness:.85}));x.castShadow=x.receiveShadow=true;S.add(x);dimN(x.material,.5);
}
