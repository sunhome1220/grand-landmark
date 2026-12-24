/* ---------- 文化路上的兩棟老地標（Sean 2026/12/23 用街景照圈出）：三輝玳門、昇陽立都 ----------
   位置與輪廓：OpenStreetMap。外觀：三輝玳門依都更顧問公開的完工照與剖面圖；昇陽立都依街景照與社區照片，細部開窗為示意 */
{const C=JNF.col,o={pos:[],nor:[],col:[]},lit={pos:[],nor:[],col:[]};let sd=31;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;   /* lit：夜裡亮燈的窗格 */
 const body=(f,h,fh,c0,c1,gl)=>{const p=[[],[],[]];JN.prism(f,h,fh,p[0],p[1],p[2]);const[t,te]=JN.facTex(c0,c1,gl),m=new T.MeshStandardMaterial({map:t,emissiveMap:te,emissive:0xffffff,emissiveIntensity:0,roughness:.6});nightMats.push(m);NP.win(m,4,4);
   const b=new T.Mesh(JN.mk(p[0],p[1],p[2]),m);b.castShadow=b.receiveShadow=true;S.add(b)};
 /* ===== 三輝玳門：地上 32 層、2020 完工。窄面朝文化路兩端，白色石材外框，上下兩段「回」字框，頂部開大方口 ===== */
 {const cx=-472.15,cz=584.85,ux=-.595,uz=.8037,vx=-uz,vz=ux,LA=49.6,LB=22,FH=3.3,TOP=108,WT='#eceae5',W2='#d9d8d3',DK='#39434c';
  const B=(a,y,b,la,h,lb,c)=>JNF.obox(o,cx+ux*a+vx*b,y+h/2,cz+uz*a+vz*b,ux,uz,la,h,lb,C(c));
  const q=[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([s,t])=>{const a=s*(LA/2-1.9),b=t*(LB/2-1.7);return[cx+ux*a+vx*b,cz+uz*a+vz*b]});
  body(q,97,FH,'#3f4a54','#48545e','#2a3844');
  for(let k=5;k<=29;k++)for(const s of[-1,1])B(0,k*FH-.55,s*(LB/2-.75),LA-3.4,1.15,1.5,WT);                        // 長面：每層白色橫帶（陽台邊梁）
  for(let i=0;i<=6;i++)for(const s of[-1,1])B(-LA/2+2.4+i*(LA-4.8)/6,15,s*(LB/2-1.1),.7,82,1,W2);                      // 長面內退的柱
  for(let i=0;i<7;i++)for(const s of[-1,1])B(0,97.2+i*1.45,s*(LB/2-.8-i*.12),LA-3.4,.45,.8,WT);                        // 屋頂兩側百葉
  for(const e of[-1,1]){const A=(d)=>e*(LA/2+d),low=57,mid=60;                                                        // 兩個窄面
   for(const s of[-1,1]){B(A(-1.1),0,s*(LB/2-.95),2.4,TOP,1.9,WT);B(A(-.35),0,s*(LB/2-.35),2.6,low+2,1.2,WT)}            // 外框兩側（下段再往外一層）
   B(A(-1.1),TOP-2.2,0,2.4,2.2,LB,WT);B(A(-1.1),94.6,0,2.4,2.6,LB,WT);B(A(-.7),low,0,2.8,3.4,LB+.6,WT);B(A(-.7),12.6,0,2.6,1.6,LB,WT);
   for(const[y0,y1]of[[16.2,low-1.8],[mid+2.2,92.6]]){const w=14.6,n=Math.round((y1-y0)/FH);                              // 上下兩個內框＋樓層橫帶
    for(const s of[-1,1])B(A(-.9),y0,s*w/2,1.3,y1-y0,.9,WT);
    for(let k=0;k<=n;k++)B(A(-.9),y0+(y1-y0-1.1)*k/n,0,1.3,1.1,w,WT);
    for(const s of[-1,1])B(A(-1.5),y0,s*2.3,.6,y1-y0,.9,'#59646d')}
   B(A(-4.5),97.2,0,.5,6,9,'#8fa9b8')}                                                                                  // 方口後方的機房玻璃
  for(let i=-2;i<=2;i++)B(i*9.5,TOP-1.4,0,.7,1,LB-3,WT);B(0,97,0,16,14,10,'#c3c6c6');                                  // 頂部格柵梁、屋突
  for(const s of[-1,1]){B(0,0,s*(LB/2-1),LA-4,13,1.6,'#5d676f');B(0,4.6,s*(LB/2-.8),LA-3,.9,1.8,W2);B(0,12.4,s*(LB/2-.7),LA-2,1.2,2,WT)}   // 1–4 樓店面
  JN.labels.push(['三輝玳門（32F）','jnb',[cx,TOP+10,cz],1900])}
 /* ===== 昇陽立都：1997 完工，35F 一棟＋27F 雙併一棟。棕色面磚、藍玻璃長窗帶、內凹陽台、頂部成排方口 ===== */
 {const T1='#6f625a',T2='#5f544d',GL='#7fb4cf',SP='#b9c0c2',DK='#2b2a2b';
  /* 沿牆面的開間：b 磚、g 玻璃長窗帶、r 內凹陽台、w 小窗（貼圖） */
  const face=(e,seq,h,fh,y0)=>{const sum=seq.reduce((a,q)=>a+q[1],0),k=e.L/sum,n=Math.floor((h-y0-4)/fh);let t=0;
   for(const[ty,w0]of seq){const w=w0*k,m=t+w/2;t+=w;const ON=(y,ww,hh,d,c)=>JNF.obox(o,e.x0+e.ux*m+e.nx*(d/2-.05),y+hh/2,e.z0+e.uz*m+e.nz*(d/2-.05),e.ux,e.uz,ww,hh,d,C(c));
    if(ty==='b')ON(0,w,h,.45,T1);
    if(ty==='g'){ON(y0,w,h-y0-4.4,.3,GL);for(let i=0;i<=n;i++){ON(y0+i*fh,w,.75,.4,SP);if(i<n&&rn()<.36)JNF.obox(lit,e.x0+e.ux*m+e.nx*.12,y0+i*fh+2,e.z0+e.uz*m+e.nz*.12,e.ux,e.uz,w,2.5,.46,C(GL))}}
    if(ty==='r'){ON(y0,w,h-y0-4.4,.12,DK);for(let i=0;i<=n;i++)ON(y0+i*fh,w,1.45,.42,i%2?T1:T2)}
    if(ty!=='b'){ON(h-4.2,w,4.2,.45,T2);if(w>1.8)ON(h-3.4,w*.72,2.5,.55,'#e6ecee')}}};
  const f35=[-532.8,532.3,-553.1,557.5,-535.7,571.5,-515.4,546.2,-500.7,528,-511.5,519.3,-526.2,537.6],f27=[-546.7,516.2,-527,532.4,-514.4,517.1,-521.7,511.1,-516.3,504.6,-509.6,510.2,-495.2,492.7,-514.4,476.9];
  body(f35,119,3.25,T1,T2,'#33404a');body(f27,91,3.2,'#766a61','#665b53','#33404a');
  const S1=[['b',1],['g',2.6],['b',1.3],['r',2.4],['b',1.3],['g',2.6],['b',1]],S2=[['b',.9],['r',2.2],['b',1.2],['g',2.8],['b',1.6]];
  const run=(f,h,fh)=>JNF.edges(f).forEach(e=>{if(e.L<7.5)return;const n=Math.max(1,Math.round(e.L/12.2)),q=[];if(e.L<10)q.push(...S2);else for(let i=0;i<n;i++)q.push(...S1);face(e,q,h,fh,9)});
  run(f35,119,3.25);run(f27,91,3.2);
  const cap=(x,z,y,L,H,W,c)=>JNF.obox(o,x,y+H/2,z,-.627,.779,L,H,W,C(c));cap(-535,551,119,15,6.5,9,T2);cap(-535,551,125.5,8,3.5,6,'#9c8f86');cap(-508,527,119,9,3,7,T2);cap(-528,512,91,11,5.5,8,T2);cap(-505,490,91,10,5.5,8,T2);
  JNF.edges(f35).concat(JNF.edges(f27)).forEach((e,i)=>{JNF.obox(o,e.mx+e.nx*.5,8.3,e.mz+e.nz*.5,e.ux,e.uz,e.L+.8,1.2,1.4,C('#cfc6ba'))});
  JN.labels.push(['昇陽立都（35F）','jnb',[-530,134,549],1900])}
 const m=new T.Mesh(JN.mk(o.pos,o.nor,null,o.col),new T.MeshStandardMaterial({vertexColors:true,roughness:.7}));m.castShadow=m.receiveShadow=true;S.add(m);
 const lm=new T.MeshStandardMaterial({vertexColors:true,roughness:.4,emissive:0xffdca8,emissiveIntensity:0});nightMats.push(lm);S.add(NP.boxes(new T.Mesh(JN.mk(lit.pos,lit.nor,null,lit.col),lm),36))}
