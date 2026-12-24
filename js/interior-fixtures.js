/* 廚房與衛浴設備、背牆座標 */
function roomFixtures(ROOM){
 const{OB, TALL, PT, s, k, FY, WH, M, R1, RR, cyl, wall0}=ROOM;
 // ── 廚衛設備（依建案公開配備：Bosch 烤箱／洗碗機、Savgo IH 爐、櫻花倒 T 抽油煙機、V&B 衛浴、Panasonic 免治馬桶座；冰箱選 Panasonic NR-F552YT 65cm 六門）
 const WL=[],LATE=[],CNT=[],FZ=window.__FZ=[],DW=[],LB=[],GL=[],FLR=[],MG=new Map();RDOORS.length=0;CABS.length=0;
 const ovl=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>1,nrm=o=>[Math.min(o[0],o[2]),Math.min(o[1],o[3]),Math.max(o[0],o[2]),Math.max(o[1],o[3])];
 const blocked=(q,obs)=>obs.some(o=>ovl(q,nrm(o)))||WL.some(([o,p,b0,b1,t])=>{const tt=Math.max(t/2,1);return o==='h'?ovl(q,[b0,p-tt,b1,p+tt]):ovl(q,[p-tt,b0,p+tt,b1])});
 // 櫃門／冰箱門前方的開門空間（給動線檢查用）
 const fz=(F,dep,lab)=>{const a=F.pt(F.a0,F.dep+.02),b=F.pt(F.a1,F.dep+dep);FZ.push([...nrm([a[0],a[1],b[0],b[1]]),lab])};
 const mm=(n,c,o)=>M[n]||(M[n]=IM.M7(c,o));
 const mIH=mm('mIH',0x0c0c0e,{roughness:.08,metalness:.35}),mIHr=mm('mIHr3',0xb8bcc2,{roughness:.4,emissive:0x3a3a3a,side:T.DoubleSide}),mLedC=mm('mLedC',0x9fd3ff,{emissive:0x5fb0ff,side:T.DoubleSide}),mSinkIn=mm('mSinkIn',0x9a9ea3,{metalness:.55,roughness:.35}),mSinkBasin=mm('mSinkBasin',0xa4a8ad,{metalness:.5,roughness:.32}),mDrain=mm('mDrain',0x1a1b1d,{roughness:.6}),mTubIn=mm('mTubIn',0xf4f2ee,{roughness:.25,side:T.BackSide}),
   mOven=mm('mOven',0x151518,{roughness:.12,metalness:.3}),mFrg=mm('mFrg',0xd9d2c5,{roughness:.5,metalness:.25}),mGap=mm('mGap',0x2a2826,{roughness:.9}),mLedB=mm('mLedB',0x9fd3ff,{emissive:0x5fb0ff}),
   mWhiteDS=M.mWhiteDS||(M.mWhiteDS=Object.assign(M.mWhite.clone(),{side:T.DoubleSide}));
 const wall=(u0,v0,u1,v1,t,ops)=>{if(ops){const lo=v0===v1?Math.min(u0,u1):Math.min(v0,v1),hi=v0===v1?Math.max(u0,u1):Math.max(v0,v1),need=.8*k;ops=ops.map(o=>{if(o[2]>0||o[3]>2.2||o[1]-o[0]>=need)return o;const c=(o[0]+o[1])/2;let a=c-need/2,b=c+need/2;if(a<lo+2){b+=lo+2-a;a=lo+2}if(b>hi-2){a-=b-(hi-2);b=hi-2}return[Math.max(lo+2,a),b,o[2],o[3]]});for(const o of ops)if(o[2]===0&&o[3]<=2.45)DW.push({hor:v0===v1,c:v0===v1?v0:u0,a:o[0],b:o[1],h:o[3],t,lo,hi})}   // 室內門淨寬至少 80 cm；落地開口記下來裝房門
 WL.push(v0===v1?['h',v0,Math.min(u0,u1),Math.max(u0,u1),t]:['v',u0,Math.min(v0,v1),Math.max(v0,v1),t]);return wall0(u0,v0,u1,v1,t,ops)};
 const R=(u0,v0,u1,v1,h,m,y=0)=>{const ob=y<1&&y+h>.3;if(m===M.mWall&&h>=WH-.05){TALL.push({u0:Math.min(u0,u1),v0:Math.min(v0,v1),u1:Math.max(u0,u1),v1:Math.max(v0,v1),y0:y,y1:y+h,trans:0});if(h>=WH-.01)WL.push(['h',v0,u0,u1,0],['h',v1,u0,u1,0],['v',u0,v0,v1,0],['v',u1,v0,v1,0])}{const o=R1(u0,v0,u1,v1,h,m,y);if(ob)OB.push([u0,v0,u1,v1,o,m,h,y]);return o}};
 // 找矩形哪一邊最靠牆（＝背面）
 const backOf=(u0,v0,u1,v1,only)=>{let best='t',bd=1e9;const ov=(a0,a1,b0,b1)=>Math.min(a1,b1)-Math.max(a0,b0);
   for(const[sd,ax,c,a0,a1]of[['t','h',v0,u0,u1],['b','h',v1,u0,u1],['l','v',u0,v0,v1],['r','v',u1,v0,v1]]){if(only&&!only.includes(sd))continue;
     for(const[o,p,b0,b1,t]of WL){if(o!==ax||ov(a0,a1,b0,b1)<(a1-a0)*.3)continue;const f=p+((sd==='t'||sd==='l')?t/2:-t/2),d=(sd==='t'||sd==='l')?c-f:f-c;if(d>-.08*k&&d<bd){bd=d;best=sd}}}
   return best};
 // 以「背牆」為基準的座標：沿牆方向 a（px）、離背緣深度 d（公尺）
 const FR=(u0,v0,u1,v1,sd)=>{const al=sd==='t'||sd==='b',back={t:v0,b:v1,l:u0,r:u1}[sd],fs=(sd==='t'||sd==='l')?1:-1,a0=al?u0:v0,a1=al?u1:v1,dep=Math.abs(al?v1-v0:u1-u0)*s;
   const C=d=>back+fs*d*k,pt=(a,d)=>al?[a,C(d)]:[C(d),a];
   return{al,a0,a1,ac:(a0+a1)/2,dep,pt,
     B:(a0,a1,d0,d1,h,m,y=0,rr)=>{const c0=C(d0),c1=C(d1),q=[Math.min(a0,a1),Math.max(a0,a1),Math.min(c0,c1),Math.max(c0,c1)];
       return al?(rr?RR(q[0],q[2],q[1],q[3],h,m,y,rr):R(q[0],q[2],q[1],q[3],h,m,y)):(rr?RR(q[2],q[0],q[3],q[1],h,m,y,rr):R(q[2],q[0],q[3],q[1],h,m,y))},
     Y:(a,d,r0,r1,h,m,y)=>{const[x,z]=PT(...pt(a,d));return cyl(r0,r1,h,m,x,y,z)}}};
 const inCnt=(u0,v0,u1,v1)=>CNT.find(c=>u0>=c[0]-1&&u1<=c[2]+1&&v0>=c[1]-1&&v1<=c[3]+1);
 const cside=c=>c.sd||(c.sd=backOf(...c));
 // 檯面下門片分割線與把手
 LATE.push(()=>{for(const c of CNT){const F=FR(...c,cside(c)),L=Math.abs(F.a1-F.a0)*s,n=Math.max(1,Math.round(L/.6)),D=F.dep;
   for(let i=1;i<n;i++){const a=F.a0+(F.a1-F.a0)*i/n;F.B(a-.002*k,a+.002*k,D,D+.004,.74,mGap,.12)}
   F.B(F.a0+.01*k,F.a1-.01*k,D,D+.012,.012,M.mGold,.84)}});
 /* o（選用，水槽靠牆側在 v0）：led＝後緣平台寬、tap＝主龍頭 u、dw＝飲水機龍頭 u（Sean 樣品屋實量 69 cm＋評估位置） */
 const sink=(u0,v0,u1,v1,o)=>{const hv=v0+(o?o.led:2.5),cc=inCnt(u0,v0,u1,v1);if(cc&&cc.holes)cc.holes.push([u0+1.9,hv-.6,u1-1.9,v1-1.9])/* 切口比槽體每邊大約 6 mm（藏在不鏽鋼邊框下），共面會閃爍 */;LATE.push(()=>{const c=inCnt(u0,v0,u1,v1),sd=c?cside(c):backOf(u0,v0,u1,v1),cr=c||[u0,v0,u1,v1],F=FR(...cr,sd),G2=FR(u0,v0,u1,v1,sd);
   const d0=(sd==='t'?v0-cr[1]:sd==='b'?cr[3]-v1:sd==='l'?u0-cr[0]:cr[2]-u1)*s,d1=d0+G2.dep,a0=G2.a0,a1=G2.a1,w=.025*k;
   F.B(a0,a1,d0,d0+.025,.012,M.mSteel,.92);F.B(a0,a1,d1-.025,d1,.012,M.mSteel,.92);F.B(a0,a0+w,d0,d1,.012,M.mSteel,.92);F.B(a1-w,a1,d0,d1,.012,M.mSteel,.92);
   {/* 下凹不鏽鋼槽：深 20 cm、圓角內壁（basinGeo 上方開口的殼），槽底排水孔 */
    const[hx0,hz0]=PT(u0+2.5,hv),[hx1,hz1]=PT(u1-2.5,v1-2.5),bw=Math.abs(hx1-hx0),bdp=Math.abs(hz1-hz0),bx=(hx0+hx1)/2,bz=(hz0+hz1)/2;
    const bm=new T.Mesh(basinGeo(bw,.2,bdp,Math.min(.035,bw/4,bdp/4)),mSinkBasin);bm.position.set(bx,FY+.82,bz);IG.add(bm);
    const dx=(a0+a1)/2+(a1-a0)*.2,[ex,ez]=PT(...F.pt(dx,(d0+d1)/2));cyl(.045,.045,.006,M.mSteel,ex,.721,ez);cyl(.03,.03,.004,mDrain,ex,.724,ez);cyl(.008,.008,.006,M.mSteel,ex,.726,ez)}
   if(o){F.B(a0,a1,d0,d0+(hv-v0)*s,.012,M.mSteel,.92);const wa=o.dw,wd=d0+.032;F.Y(wa,wd,.024,.024,.02,M.mSteel,.942);F.Y(wa,wd,.011,.011,.24,M.mSteel,1.07);F.B(wa-.009*k,wa+.009*k,wd,wd+.16,.018,M.mSteel,1.18);F.Y(wa,wd+.155,.009,.008,.03,M.mSteel,1.17);F.B(wa+.02*k,wa+.05*k,wd-.006,wd+.006,.01,M.mGold,.99)}
   const fa=o?o.tap:(a0+a1)/2,fd=o?d0+.032:Math.max(.03,d0-.04);F.Y(fa,fd,.028,.03,.04,M.mSteel,.94);F.Y(fa,fd,.015,.015,.34,M.mSteel,1.09);
   F.B(fa-.012*k,fa+.012*k,fd,fd+.24,.024,M.mSteel,1.25);F.Y(fa,fd+.23,.016,.014,.08,M.mSteel,1.21);F.B(fa+.03*k,fa+.13*k,fd-.01,fd+.01,.016,M.mSteel,1.02);
   // Bosch 洗碗機（3、4 房配備）：放水槽旁、遠離爐台那側
   if(c){const L=Math.abs(F.a1-F.a0),dir=(c.ih!=null&&Math.abs(c.ih-F.a0)<Math.abs(c.ih-F.a1))?1:-1,st=dir>0?a1+.02*k:a0-.02*k,en=st+dir*.6*k;
     if((dir>0?en<=Math.max(F.a0,F.a1):en>=Math.min(F.a0,F.a1))){const D=F.dep;F.B(st,en,D,D+.02,.7,M.mWhite,.12);F.B(st,en,D+.02,D+.03,.06,M.mSteel,.82);F.B(st+dir*.08*k,en-dir*.08*k,D+.02,D+.045,.018,M.mSteel,.72);F.B(st+dir*.04*k,st+dir*.06*k,D+.03,D+.032,.012,mLedB,.845)}}})};
 const ih=(u0,v0,u1,v1)=>{const c0=inCnt(u0,v0,u1,v1);if(c0)c0.ih=null;LATE.push(()=>{const c=inCnt(u0,v0,u1,v1),sd=c?cside(c):backOf(u0,v0,u1,v1),cr=c||[u0,v0,u1,v1],F=FR(...cr,sd),G2=FR(u0,v0,u1,v1,sd);
   const d0=(sd==='t'?v0-cr[1]:sd==='b'?cr[3]-v1:sd==='l'?u0-cr[0]:cr[2]-u1)*s,d1=d0+G2.dep,a0=G2.a0,a1=G2.a1,ac=(a0+a1)/2,W=Math.abs(a1-a0)*s;if(c)c.ih=ac;
   // Savgo IH 爐：黑色微晶玻璃面板＋加熱圈＋前緣觸控列
   F.B(a0,a1,d0,d1,.008,mIH,.92);const nz=W>.62?3:2;
   for(let i=0;i<nz;i++){const a=a0+(a1-a0)*(i+.5)/nz,r=Math.min(.11,W/nz*.42),[x,z]=PT(...F.pt(a,(d0+d1)/2-.03));
     for(const rr of[r,r*.62]){const g=new T.Mesh(new T.RingGeometry(rr-.009,rr,40),mIHr);g.rotation.x=-Math.PI/2;g.position.set(x,FY+.9295,z);IG.add(g)}}
   for(let i=0;i<5;i++){const a=ac+(i-2)*.05*k,[x,z]=PT(...F.pt(a,d1-.035));const g=new T.Mesh(new T.CircleGeometry(.007,12),i===2?mLedC:mIHr);g.rotation.x=-Math.PI/2;g.position.set(x,FY+.9295,z);IG.add(g)}
   // 櫻花倒 T 抽油煙機（橫向集煙罩＋直筒到天花）
   const hw=Math.max(W+.1,.8)/2*k;F.B(ac-hw,ac+hw,0,.5,.05,M.mSteel,1.62,.01);F.B(ac-hw+.01*k,ac+hw-.01*k,.02,.48,.004,M.mDark,1.618);
   {const p=F.pt(ac-hw,0),q=F.pt(ac+hw,.36),r=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])],F3=FR(...r,sd),cb=ROOM.mkCB(...r,'吊櫃','swing');ROOM.hollow(F3,1.68,WH-.02,M.mWhite);ROOM.cdoors(F3,1.68,WH-.02,.4,cb,M.mWhite)}   // 煙管包進吊櫃，外觀是一排吊櫃＋薄型集煙罩
   F.B(ac+hw-.12*k,ac+hw-.04*k,.49,.502,.012,mLedB,1.64);
   // Bosch 嵌入式烤箱（爐下）
   if(c){const D=F.dep;F.B(ac-.3*k,ac+.3*k,D,D+.01,.6,mOven,.16);F.B(ac-.29*k,ac+.29*k,D+.01,D+.014,.06,M.mSteel,.7);F.B(ac-.05*k,ac+.05*k,D+.014,D+.016,.025,mLedB,.715);
     F.B(ac-.24*k,ac+.24*k,D+.03,D+.05,.02,M.mSteel,.62);for(const e of[-.2,.2])F.B(ac+e*k-.01*k,ac+e*k+.01*k,D+.01,D+.04,.015,M.mSteel,.622)}})};
 // 冰箱＋冰箱高櫃（側板、上方吊櫃與廚具同材質）：Panasonic NR-F552YT 寬 65、高 185、深 70 cm
 const fridge=(u0,v0,u1,v1)=>{TALL.push({u0:Math.min(u0,u1),v0:Math.min(v0,v1),u1:Math.max(u0,u1),v1:Math.max(v0,v1),y0:0,y1:WH,trans:0});LATE.push(()=>{const sd=backOf(u0,v0,u1,v1),F=FR(u0,v0,u1,v1,sd);fz(F,.6,'冰箱門');const W=Math.abs(F.a1-F.a0)*s,cw=Math.max(W,.71),ac=F.ac,h=cw/2*k,D=Math.max(F.dep,.62);
   F.B(ac-h,ac-h+.025*k,0,D+.02,WH-.02,M.mWhite);F.B(ac+h-.025*k,ac+h,0,D+.02,WH-.02,M.mWhite);F.B(ac-h,ac+h,0,D+.02,WH-1.92,M.mWhite,1.92);F.B(ac-.002*k,ac+.002*k,D+.02,D+.024,WH-1.96,mGap,1.94);
   F.B(ac-h,ac+h,D+.02,D+.032,.012,M.mGold,1.925);
   const fw=.65/2*k,fd=Math.min(.68,D),y0=.04;F.B(ac-fw,ac+fw,.02,fd,1.85,mFrg,y0,.01);
   const fz2=fd+.002;for(const[a0,a1,b0,b1]of[[-1,1,.83,.836],[-1,1,.43,.436],[-1,1,1.14,1.146],[-.003,.003,1.146,1.85],[-.003,.003,.836,1.14]])F.B(ac+a0*fw,ac+a1*fw,fz2-.01,fz2,b1-b0,mGap,y0+b0);
   F.B(ac-.06*k,ac+.06*k,fz2-.01,fz2+.002,.014,mLedB,y0+1.4)})};
 const vanity=(u0,v0,u1,v1,sd0)=>{R(u0,v0,u1,v1,.012,M.mDark,.14);LATE.push(()=>{const sd=sd0||backOf(u0,v0,u1,v1),F=FR(u0,v0,u1,v1,sd),D=F.dep,ac=F.ac,W=Math.abs(F.a1-F.a0)*s;
   // V&B 風格：懸吊木作浴櫃＋白色檯面＋檯上圓形盆＋龍頭＋鏡櫃
   F.B(F.a0,F.a1,0,D,.6,M.mOak,.16);F.B(F.a0,F.a1,0,D+.01,.05,M.mWhite,.76);F.B(ac-.002*k,ac+.002*k,D,D+.004,.56,mGap,.18);
   const r=Math.min(.2,W*.4,D*.42),bd=Math.max(r+.04,D*.55);const[x,z]=PT(...F.pt(ac,bd));
   const b=new T.Mesh(new T.CylinderGeometry(r,r*.78,.14,36,1,true),mWhiteDS);b.position.set(x,FY+.88,z);IG.add(b);cyl(r*.78,r*.78,.012,M.mWhite,x,.816,z);
   const tr=new T.Mesh(new T.TorusGeometry(r,.008,8,40),mWhiteDS);tr.rotation.x=-Math.PI/2;tr.position.set(x,FY+.95,z);IG.add(tr);cyl(.025,.025,.004,M.mSteel,x,.824,z);
   const fd=Math.max(.04,bd-r-.06);F.Y(ac,fd,.022,.025,.03,M.mSteel,.825);F.Y(ac,fd,.013,.013,.32,M.mSteel,.99);F.B(ac-.011*k,ac+.011*k,fd,fd+.15,.022,M.mSteel,1.14);F.B(ac+.025*k,ac+.1*k,fd-.008,fd+.008,.014,M.mSteel,1.1);
   const mw=Math.min(W,.8)/2*k;F.B(ac-mw,ac+mw,0,.13,.75,M.mWhite,1.15);F.B(ac-mw+.01*k,ac+mw-.01*k,.13,.134,.71,M.mMirror,1.17);F.B(ac-mw,ac+mw,.13,.14,.012,mLedB,1.14);F.B(ac-.002*k,ac+.002*k,.134,.137,.71,mGap,1.17);F.B(ac-mw,ac+mw,.13,.14,.012,mLedB,1.9)})};   // 鏡櫃：兩片鏡門＋上下間接燈
 // Panasonic 免治馬桶座：壓克力一體式馬桶、側邊操作面板
 const toilet=(u,v)=>LATE.push(()=>{const q=.3*k,sd=backOf(u-q,v-q,u+q,v+q),F=FR(u-q,v-q,u+q,v+q,sd),ac=F.ac,W=x=>x/2*k;
   F.B(ac-W(.42),ac+W(.42),0,.2,.38,M.mWhite,.36,.04);F.B(ac-W(.3),ac+W(.3),.15,.58,.34,M.mWhite,0,.08);F.B(ac-W(.4),ac+W(.4),.12,.7,.06,M.mWhite,.34,.1);
   F.B(ac-W(.42),ac+W(.42),.08,.7,.05,M.mWhite,.4,.12);F.B(ac-W(.4),ac+W(.4),.16,.68,.02,M.mWhite,.45,.12);F.B(ac-W(.42),ac+W(.42),.08,.18,.06,mm('mPanelT',0xe8e6e1,{roughness:.4}),.45,.02);
   F.B(ac+W(.42),ac+W(.42)+.06*k,.12,.32,.06,mm('mPanelT',0xe8e6e1,{roughness:.4}),.4,.015);F.B(ac+W(.42)+.06*k,ac+W(.42)+.062*k,.15,.29,.02,mLedB,.42)});
 Object.assign(ROOM,{WL, LATE, CNT, FZ, DW, LB, GL, FLR, MG, nrm, blocked, fz, mm, mDrain, mTubIn, mGap, mLedB, wall, R, backOf, FR, sink, ih, fridge, vanity,
    toilet});
}
