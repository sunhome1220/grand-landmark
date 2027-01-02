/* ---------- 三重、蘆洲、新莊、板橋外圍與台北市西側的城市輪廓、實際河面、公園綠地（Sean 2026/12/23；資料 data/cityfar.js） ----------
   遠處只要輪廓：每棟一個單色方塊，一次繪製；夜景用燈點。公園的樹近處用葉團，遠處用低面數 */
{const D=CITYFAR,bin=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new DataView(u.buffer)};
 let sd=31;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,lin=h=>new T.Color(h).convertSRGBToLinear();
 /* 平面：河面、草地、樹林、溼地、球場、步道。顏色跟 core.js 的 M 一樣不轉線性 */
 const mat=(c,k=.42)=>{const m=new T.MeshStandardMaterial({color:c,roughness:1});dimN(m,k);return m};
 const flat=(list,y,m)=>{const P=[],N=[];for(const rs of list){const v=r=>{const o=[];for(let i=0;i<r.length;i+=2)o.push(new T.Vector2(r[i],r[i+1]));return o},ct=v(rs[0]),hs=rs.slice(1).map(v);
    if(T.ShapeUtils.isClockWise(ct))ct.reverse();hs.forEach(h=>{if(!T.ShapeUtils.isClockWise(h))h.reverse()});const all=ct.concat(...hs);
    for(const t of T.ShapeUtils.triangulateShape(ct,hs))for(const i of[t[0],t[2],t[1]]){P.push(all[i].x,y,all[i].y);N.push(0,1,0)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));const o=new T.Mesh(g,m);o.receiveShadow=true;S.add(o);return o};
 flat(D.W,.03,M.water).receiveShadow=false;
 flat(D.G.lawn,.02,M.grass);flat(D.G.wood,.02,mat(0x5f8a48));flat(D.G.wet,.02,mat(0x86a06a));flat(D.S,.12,mat(0x9cb86e));
 {const P=[],N=[],y=.085;for(const p of D.P){const w=p[0]/2;for(let i=1;i+3<p.length;i+=2){const a=p[i],b=p[i+1],c=p[i+2],d=p[i+3],L=Math.hypot(c-a,d-b)||1,nx=-(d-b)/L*w,nz=(c-a)/L*w;
    for(const[x,z]of[[a+nx,b+nz],[c+nx,d+nz],[a-nx,b-nz],[a-nx,b-nz],[c+nx,d+nz],[c-nx,d-nz]]){P.push(x,y,z);N.push(0,1,0)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));const m=mat(0xd6cdb8);m.side=T.DoubleSide;const o=new T.Mesh(g,m);o.receiveShadow=true;S.add(o)}
 /* 建物 */
 const v=bin(D.B),n=v.byteLength/8,bg=new T.BoxGeometry(1,1,1);bg.translate(0,.5,0);{const ix=[...bg.index.array];ix.splice(18,6);bg.setIndex(ix);bg.clearGroups()}      // 拿掉看不到的底面
 const bm=new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),im=new T.InstancedMesh(bg,bm,n),FC=['#cdc8be','#bfbbb2','#b3b1ab','#c4baac','#adb0b1','#bda791','#a89d93'].map(lin),pts=[],pc=[],LC=[[1,.78,.47],[1,.87,.67],[.86,.9,1]],A=im.instanceMatrix.array;
 for(let i=0;i<n;i++){const x=v.getInt16(i*8,true),z=v.getInt16(i*8+2,true),w=v.getUint8(i*8+4),d=v.getUint8(i*8+5),a=-v.getUint8(i*8+6)*Math.PI/180,h=v.getUint8(i*8+7),c=Math.cos(a),s=Math.sin(a),k=i*16;
  A[k]=c*w;A[k+2]=-s*w;A[k+5]=h+2.5;A[k+8]=s*d;A[k+10]=c*d;A[k+12]=x;A[k+13]=-2.5;A[k+14]=z;A[k+15]=1;im.setColorAt(i,FC[(rn()*FC.length)|0]);
  for(let q=Math.min(LITE?1:5,Math.ceil((w+d)*h/1300));q--;){const e=(rn()*4)|0,u=rn()-.5,lx=e<2?u*w:(e===2?.5:-.5)*w+(e===2?.5:-.5),lz=e<2?(e?.5:-.5)*d+(e?.5:-.5):u*d,b=.35+rn()*.5,l=LC[(rn()*3)|0];pts.push(x+lx*c+lz*s,2+rn()*Math.max(1,h-3),z-lx*s+lz*c);pc.push(l[0]*b,l[1]*b,l[2]*b)}}
 im.frustumCulled=false;S.add(im);dimN(bm,.42);
 {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(pc,3));const pm=new T.PointsMaterial({size:1.6,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false}),P0=new T.Points(g,pm);P0.visible=false;NP.pts(P0);S.add(P0);let e=0;
  nightMats.push({get emissiveIntensity(){return e},set emissiveIntensity(q){e=q;P0.visible=q>.03;pm.opacity=Math.min(1,q*1.3)}})}
 /* 樹（資料由近到遠）：550 m 內用葉團、有樹幹 */
 {const t=bin(D.T),N=Math.min(t.byteLength/4,LITE?4000:IOS?11000:1e9);let near=0;while(near<N&&Math.hypot(t.getInt16(near*4,true)-SITE.x,t.getInt16(near*4+2,true)-SITE.z)<550)near++;
  const o=new T.Object3D(),c=new T.Color(),low=new T.IcosahedronGeometry(1,0);low.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(low.attributes.position.count*3).fill(1),3));
  const K=[[crownGeo('far'),0,near],[low,near,N]],tr=new T.InstancedMesh(new T.CylinderGeometry(.18,.26,1,5),M.trunk,Math.max(1,near));
  for(const[g,a,b]of K){if(b<=a)continue;const C=new T.InstancedMesh(g,LEAFV,b-a);for(let i=a;i<b;i++){const x=t.getInt16(i*4,true),z=t.getInt16(i*4+2,true),s=(a?3.4:2.1)*(.75+rn()*.6),y=1.8+s*.8;
     o.position.set(x,!a&&inPoly(x,z,[[-70,-46],[-3,-74],[1,-66],[-42,-9]])||HGJ.tree(x,z)||(typeof OLDH!=='undefined'&&OLDH.laosongTree&&OLDH.laosongTree(x,z))?-40:y,z);/* 西本願寺的樹在 js/honganji-old.js *//* 老松國小操場中央無樹 *//* 資訊公園的樹改由 js/infopark.js 畫 */o.rotation.set(0,rn()*6.28,0);o.scale.set(s,s*(1+rn()*.25),s);o.updateMatrix();C.setMatrixAt(i-a,o.matrix);C.setColorAt(i-a,c.setHSL(.27+(rn()-.5)*.05,.33+(rn()-.5)*.1,.27+(rn()-.5)*.08).convertSRGBToLinear());
     if(!a){o.rotation.set(0,0,0);o.position.y-=y/2;o.scale.set(1,y,1);o.updateMatrix();tr.setMatrixAt(i,o.matrix)}}
   C.frustumCulled=false;S.add(C)}
  tr.frustumCulled=false;S.add(tr)}
 /* 公園標籤：附近的小公園走近才出現，大公園遠遠就看得到 */
 for(const[t,x,z,r]of[['新北大都會公園（二重疏洪道）',420,-2150,9000],['疏洪荷花公園',-204,-3255,4500],['疏洪中央公園',-1569,-4046,5000],['江子翠河濱公園',-181,-252,2200],['三重環保河濱公園',-205,-986,2600],['華江雁鴨自然公園',1439,-323,3200],['雙園河濱公園',1110,90,2400],['江翠礫間水岸公園',875,919,1900],['光復河濱公園',1016,1450,2400],['新莊運動公園',-2724,-780,4500],['溪頭河濱公園',-874,135,1500],['時光公園',318,-282,1000],['稚匯公園',-433,-106,1000],['音樂公園',380,739,1200],['農村公園',-570,471,900],['石雕公園',-683,546,1100],['八德公園',-90,1073,1300],['懷石公園',459,390,800]])JN.labels.push(['🌳 '+t,'pk',[x,10,z],r]);
}
