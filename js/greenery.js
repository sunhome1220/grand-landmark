/* ---------- 新建案的基地綠化、123 木頭公園、文中9（Sean 2026/12/23）----------
   資料 data/jngreen.js（gen-green.py 產生）。久泰宸品、帝景6＋123 木頭公園照建案配置圖描；其他建案是示意（退縮綠帶＋樹）。
   文中9（環翠段 29 地號）＝學校預定地，畫 2026 年現況：西半停車場、其餘草地。未完工建案的綠化跟著「未完工建案」開關 */
{const D=typeof JNGREEN!=='undefined'?JNGREEN:null;
 if(D){
 const mat=(c,r=.95)=>new T.MeshStandardMaterial({color:new T.Color(c),roughness:r});   /* 地面材質跟 core.js 的 M 一樣不轉線性，才和旁邊的草地、路面同調 */
 const MM={pave:mat('#bdb3a1'),lawn:mat('#8fae6c'),path:mat('#d8c9a8'),pool:mat('#4d9bb5',.2),sport:mat('#3f8f63'),lot:mat('#5c5f64'),grass:mat('#8fae60'),line:mat('#e9e7e0')};
 Object.values(MM).forEach(m=>dimN(m,.42));
 const Y={pave:.1,grass:.1,lawn:.17,lot:.17,path:.24,pool:.24,sport:.24};
 const flat=(list,k,G)=>{const P=[],N=[];
   for(const rs of list){const v=r=>{const o=[];for(let i=0;i<r.length;i+=2)o.push(new T.Vector2(r[i],r[i+1]));return o},ct=v(rs[0]),hs=rs.slice(1).map(v);
     if(T.ShapeUtils.isClockWise(ct))ct.reverse();hs.forEach(h=>{if(!T.ShapeUtils.isClockWise(h))h.reverse()});
     const all=ct.concat(...hs);for(const t of T.ShapeUtils.triangulateShape(ct,hs))for(const i of[t[0],t[2],t[1]]){P.push(all[i].x,Y[k],all[i].y);N.push(0,1,0)}}
   if(!P.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));const o=new T.Mesh(g,MM[k]);o.receiveShadow=true;G.add(o)};
 /* 樹：260 m 內用多團葉冠，更遠用單團低面數。顏色 0 綠、1 黃花、2 粉花、3 紅葉、4 深綠 */
 const HS=[[.27,.32,.27],[.14,.5,.42],[.94,.32,.62],[.03,.45,.34],[.33,.35,.2]],o=new T.Object3D(),col=new T.Color(),tg=new T.CylinderGeometry(.18,.26,1,5),geo={round:crownGeo('round'),far:crownGeo('far')};
 let sd=77;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const trees=(L,G)=>{const kd=t=>Math.hypot(t[0]-SITE.x,t[1]-SITE.z)<260?'round':'far',by={round:[],far:[]};L.forEach(t=>by[kd(t)].push(t));
   const Tr=new T.InstancedMesh(tg,M.trunk,Math.max(1,L.length));Tr.count=L.length;let n=0;
   for(const k in by){const a=by[k];if(!a.length)continue;const C=new T.InstancedMesh(geo[k],LEAFV,a.length);C.castShadow=k==='round';
     a.forEach(([x,z,s,,c],i)=>{const y=2+s*.75;o.position.set(x,y,z);o.rotation.set(0,rn()*6.28,0);o.scale.set(s,s*(1+rn()*.25),s);o.updateMatrix();C.setMatrixAt(i,o.matrix);
       const[h,q,l]=HS[c]||HS[0];col.setHSL(h+(rn()-.5)*.04,q+(rn()-.5)*.1,l+(rn()-.5)*.07).convertSRGBToLinear();C.setColorAt(i,col);
       o.rotation.set(0,0,0);o.position.set(x,y/2,z);o.scale.set(1,y,1);o.updateMatrix();Tr.setMatrixAt(n++,o.matrix)});
     C.frustumCulled=false;G.add(C)}
   Tr.frustumCulled=false;G.add(Tr)};
 /* 規劃中建案的綠化跟著「規劃中」開關：看離哪一棟最近 */
 const PLN=JNDATA.B.filter(b=>JNDATA.P[b[0]][1]!=='已完工').map(b=>[...JNF.cent(b[3]),JNDATA.P[b[0]][1]==='規劃中']),pl=(x,z)=>PLN.reduce((m,p)=>{const d=Math.hypot(p[0]-x,p[1]-z);return d<m[0]?[d,p[2]]:m},[1e9,false])[1],plR=r=>pl(...JNF.cent(r[0])),part=(q,on)=>Object.fromEntries(Object.entries(q).map(([k,v])=>[k,v.filter(e=>(k==='T'?pl(e[0],e[1]):Array.isArray(e[0])?plR(e):plR([e]))===on)]));
 for(const[g,q]of[['done',D.done],['todo',part(D.todo,false)],['plan',part(D.todo,true)]]){const G=new T.Group();for(const k of['pave','lawn','path','pool','sport'])flat(q[k],k,G);trees(q.T,G);JN[g].add(G)}
 /* 文中9 */
 const z=D.z9;flat(z.lawn,'grass',S);flat(z.lot,'lot',S);
 {const P=[],N=[],seg=(x,z0,w,d)=>{for(const[a,b]of[[0,0],[0,1],[1,0],[1,0],[0,1],[1,1]]){P.push(x+a*w,.24,z0+b*d);N.push(0,1,0)}};
  z.line.forEach(([x,w])=>{seg(x-.06,w,.12,5);seg(x+2.44,w,.12,5)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));S.add(new T.Mesh(g,MM.line))}
 {const pal=['#e8e8e6','#2f3338','#9aa0a6','#7a2f2c','#2f4a6b'].map(c=>new T.Color(c).convertSRGBToLinear()),b=new T.InstancedMesh(new T.BoxGeometry(1.75,.75,4.3),new T.MeshStandardMaterial({color:0xffffff,roughness:.4,metalness:.2}),z.car.length),t=new T.InstancedMesh(new T.BoxGeometry(1.5,.6,2.2),mat('#1a1e22',.25),z.car.length);
  o.rotation.set(0,0,0);o.scale.set(1,1,1);z.car.forEach(([x,w,c],i)=>{o.position.set(x,.75,w);o.updateMatrix();b.setMatrixAt(i,o.matrix);b.setColorAt(i,pal[c]);o.position.set(x,1.4,w+.2);o.updateMatrix();t.setMatrixAt(i,o.matrix)});
  b.frustumCulled=t.frustumCulled=false;dimN(b.material,.42);S.add(b,t)}
 JN.labels.push(['文中9 學校預定地（現況：草地、停車場）','jnb',[z.c[0],9,z.c[1]],1300]);
}}
