/* 床、沙發、桌椅、燈、電視 */
function roomFurniture(ROOM){
 const{OB, TALL, CG, PT, s, k, FY, WH, M, R1, RR, cyl}=ROOM;
 // 依床頭方向切出一段（公尺）
 const sl=(u0,v0,u1,v1,hd,d0,d1,ins=0)=>{const i=ins*k;return hd==='l'?[u0+d0*k,v0+i,u0+d1*k,v1-i]:hd==='r'?[u1-d1*k,v0+i,u1-d0*k,v1-i]:hd==='t'?[u0+i,v0+d0*k,u1-i,v0+d1*k]:[u0+i,v1-d1*k,u1-i,v1-d0*k]};
 const bed=(u0,v0,u1,v1,hd)=>{const S=(...a)=>sl(u0,v0,u1,v1,hd,...a),L=hd==='l'||hd==='r'?(u1-u0)*s:(v1-v0)*s,lr=hd==='l'||hd==='r';
   RR(u0,v0,u1,v1,.28,M.mUph,.04,.04);RR(u0+.03*k,v0+.03*k,u1-.03*k,v1-.03*k,.22,M.mLinen,.3,.07);
   RR(...S(.1,.62,.1),.26,M.mLinen,.47,.05);RR(...S(L*.3,L*.95,-.01),.06,M.mLinen,.49,.05);RR(...S(L*.68,L*.92,-.03),.05,M.mLinenG,.53,.025);
   {const r=S(.12,.48,.14),lr2=lr,a=lr2?r[1]:r[0],b=lr2?r[3]:r[2],m=(a+b)/2,g=.03*k;
    for(const[p,q]of[[a,m-g/2],[m+g/2,b]])if(lr2)RR(r[0],p,r[2],q,.16,M.mLinen,.53,.07);else RR(p,r[1],q,r[3],.16,M.mLinen,.53,.07);
    const c=lr2?S(.4,.56,.32):S(.4,.56,.32);RR(...c,.14,M.mPink,.53,.06)}
   {const r=S(-.04,.08,-.12),a=lr?r[1]:r[0],b=lr?r[3]:r[2],n=Math.max(4,Math.round((b-a)*s/.24)),st=(b-a)/n;
    for(let i=0;i<n;i++){const p=a+st*i+.008*k,q=a+st*(i+1)-.008*k;if(lr)RR(r[0],p,r[2],q,1.15,M.mVel2,.12,.05);else RR(p,r[1],q,r[3],1.15,M.mVel2,.12,.05)}
    ROOM.R(...S(-.04,.09,-.13),.035,M.mGold,1.27);ROOM.R(...S(-.045,-.035,-.13),1.3,M.mWal,0)}};
 const nst=(u0,v0,u1,v1)=>{RR(u0,v0,u1,v1,.48,M.mWal,.04,.03);ROOM.R(u0+.02*k,v0+.02*k,u1-.02*k,v1-.02*k,.04,M.mGold,0);const[x0,z0]=PT(u0,v0),[x1,z1]=PT(u1,v1),x=(x0+x1)/2,z=(z0+z1)/2;
   const b=new T.Mesh(new T.SphereGeometry(.07,16,12),M.mCeram);b.position.set(x,FY+.6,z);IG.add(b);cyl(.008,.008,.12,M.mGold,x,.72,z);cyl(.09,.13,.18,M.mShade,x,.85,z).material=M.mShade};
 const sofa=(u0,v0,u1,v1,bk)=>{const S=(...a)=>sl(u0,v0,u1,v1,bk,...a),lr=bk==='l'||bk==='r',c=.05*k;
   for(const[u,v]of[[u0+c,v0+c],[u1-c,v0+c],[u0+c,v1-c],[u1-c,v1-c]]){const[x,z]=PT(u,v);cyl(.018,.012,.14,M.mGold,x,.07,z)}
   RR(u0,v0,u1,v1,.2,M.mVel,.14,.05);
   const A0=lr?v0:u0,B0=lr?v1:u1,ar=.17*k,A=A0+ar,B=B0-ar,span=(r,p,q,h,m,y,rd)=>lr?RR(r[0],p,r[2],q,h,m,y,rd):RR(p,r[1],q,r[3],h,m,y,rd);
   span(S(0,.24),A-.01*k,B+.01*k,.5,M.mVel,.3,.09);                                   // 靠背：只在兩側扶手之間，上緣不再超出
   for(const[p,q]of[[A0,A],[B,B0]])span(S(0,1),p,q,.38,M.mVel,.22,.08);              // 兩側圓弧扶手
   const n=Math.max(2,Math.floor(((B-A)*s)/.6));   /* 每個座位至少 60 cm */
   for(let i=0;i<n;i++){const p=A+(B-A)*i/n+.01*k,q=A+(B-A)*(i+1)/n-.01*k,r=S(.2,.98);if(lr)RR(r[0],p,r[2],q,.13,M.mVel,.33,.06);else RR(p,r[1],q,r[3],.13,M.mVel,.33,.06);
     const h=.2*k,mm=(p+q)/2,rr=S(.24,.4);if(lr)RR(rr[0],mm-h,rr[2],mm+h,.36,i%2?M.mPink:M.mLinen,.45,.08);else RR(mm-h,rr[1],mm+h,rr[3],.36,i%2?M.mPink:M.mLinen,.45,.08)}};
 const chair=(u0,v0,u1,v1,bk)=>{OB.push([u0,v0,u1,v1,null,'chair']);const[x0,z0]=PT(u0,v0),[x1,z1]=PT(u1,v1),x=(x0+x1)/2,z=(z0+z1)/2,[bx,bz]=PT(...(bk==='t'?[(u0+u1)/2,v0]:bk==='b'?[(u0+u1)/2,v1]:bk==='l'?[u0,(v0+v1)/2]:[u1,(v0+v1)/2]));
   // 單椅：皮革扶手單椅（座墊、傾斜靠背與靠墊、兩側扶手、金屬細腳），背面朝 bk 那側
   const a=Math.atan2(bx-x,bz-z),g=new T.Group();g.position.set(x,FY,z);g.rotation.y=a;IG.add(g);
   const pc=(w,h,d,m,px,py,pz,r=.03,rx=0)=>{const o=new T.Mesh(rgeo(w,h,d,r),m);o.position.set(px,py,pz);o.rotation.x=rx;g.add(o);return o};
   pc(.7,.12,.68,M.mLeath2,0,.33,0,.03);pc(.56,.1,.54,M.mLeath,0,.44,-.04,.045);
   pc(.68,.5,.09,M.mLeath2,0,.66,.3,.035,.16);pc(.52,.36,.08,M.mLeath,0,.66,.22,.04,.16);
   for(const sx of[-1,1])pc(.08,.24,.66,M.mLeath2,sx*.31,.5,.01,.035);
   pc(.3,.24,.08,M.mThrow||M.mLeath,.08,.6,.14,.035,.3);
   for(const sx of[-1,1])for(const sz of[-1,1]){const l=new T.Mesh(new T.CylinderGeometry(.018,.011,.28,10),M.mGold);l.position.set(sx*.29,.13,sz*.27);l.rotation.set(-sz*.12,0,sx*.12);g.add(l)}};
 const lamp=(u,v,tu,tv)=>{const[x,z]=PT(u,v),[a,b]=PT(tu,tv);cyl(.17,.19,.06,M.mMarbleW,x,.03,z);
   const tx=x+(a-x)*.8,tz=z+(b-z)*.8,cv=new T.QuadraticBezierCurve3(new T.Vector3(x,FY+.06,z),new T.Vector3(x,FY+2.35,z),new T.Vector3(tx,FY+1.85,tz));
   const tb=new T.Mesh(new T.TubeGeometry(cv,24,.014,6,false),M.mGold);IG.add(tb);const sh=new T.Mesh(new T.SphereGeometry(.19,20,10,0,Math.PI*2,0,Math.PI/2),M.mShade);sh.position.set(tx,FY+1.72,tz);IG.add(sh)};
 const ctab=(u0,v0,u1,v1)=>{const[x0,z0]=PT(u0,v0),[x1,z1]=PT(u1,v1),r=Math.min(Math.abs(x1-x0),Math.abs(z1-z0))/2,x=(x0+x1)/2,z=(z0+z1)/2;
   cyl(r,r,.035,M.mMarbleW,x,.42,z);cyl(r*.98,r*.98,.012,M.mGold,x,.4,z);cyl(.05,.14,.38,M.mGold,x,.2,z);
   cyl(r*.5,r*.5,.012,M.mGlass2,x+r*.8,.52,z+r*.35);cyl(r*.52,r*.52,.012,M.mGold,x+r*.8,.51,z+r*.35);cyl(.012,.012,.5,M.mGold,x+r*.8,.25,z+r*.35)};
 const ward=(u0,v0,u1,v1,sl)=>{OB.push([u0,v0,u1,v1,null,M.mOak,2.35,0]);TALL.push({u0:Math.min(u0,u1),v0:Math.min(v0,v1),u1:Math.max(u0,u1),v1:Math.max(v0,v1),y0:0,y1:2.35,trans:0});R1(u0,v0,u1,v1,.03,M.mGold,2.35);ROOM.LATE.push(()=>{const F=ROOM.FR(u0,v0,u1,v1,ROOM.backOf(u0,v0,u1,v1,(u1-u0)>=(v1-v0)?['t','b']:['l','r'])),cb=ROOM.mkCB(u0,v0,u1,v1,'衣櫃',sl?'slide':'swing');
   ROOM.hollow(F,.02,2.35,M.mOak,1);ROOM.cdoors(F,.02,2.35,cb.ty==='slide'?.8:.5,cb,M.mOak);if(cb.ty==='slide')F.B(F.a0,F.a1,F.dep,F.dep+.03,.03,M.mGold,2.3);ROOM.fz(F,cb.ty==='slide'?.12:.5,'衣櫃門')})};   // 衣櫃：內部吊桿＋層板，門片可開（平開／推拉）
 const desk=(u0,v0,u1,v1)=>{RR(u0,v0,u1,v1,.035,M.mWal,.72,.012);const c=.03*k;for(const[u,v]of[[u0+c,v0+c],[u1-c,v0+c],[u0+c,v1-c],[u1-c,v1-c]]){const[x,z]=PT(u,v);cyl(.012,.012,.72,M.mGold,x,.36,z)}};
 // 吊燈：吧台用乳白玻璃球燈（細線吊、金色吸頂座）；餐桌用細長線型燈（跟桌子同方向）
 const pend=(u,v,big,rot)=>{const[x,z]=PT(u,v);
   if(!big){const hy=1.95,r=.11;cyl(.045,.045,.025,M.mGold,x,WH-.012,z,CG);cyl(.003,.003,WH-hy-r,M.mDark,x,(WH+hy+r)/2,z,CG);cyl(.022,.03,.05,M.mGold,x,hy+r+.015,z,CG);
     const g=new T.Mesh(new T.SphereGeometry(r,24,16),M.mShade);g.position.set(x,FY+hy,z);CG.add(g);return}
   const hy=1.55,L=1.1,g=new T.Group();g.position.set(x,FY,z);g.rotation.y=rot||0;CG.add(g);
   const bx=(w,h,d,m,y)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.y=y;g.add(o);return o};
   bx(L,.035,.06,M.mDark,hy+.02);bx(L-.02,.006,.045,M.mShade,hy);for(const e of[-1,1]){const c=new T.Mesh(new T.CylinderGeometry(.0025,.0025,WH-hy),M.mDark);c.position.set(e*L*.4,(WH+hy)/2,0);g.add(c);const cp=new T.Mesh(new T.CylinderGeometry(.03,.03,.015,16),M.mDark);cp.position.set(e*L*.4,WH-.008,0);g.add(cp)}};
 // 餐廳：四人餐桌 或 中島吧台（右下「餐桌」按鈕切換，DIN）
 const dchair=(m,c,al,sd)=>{const w=.44*k,bt=.06*k,o=.22*k;   // 沿 al 軸位置 m、桌邊座標 c、sd=-1/1 在哪一側
   const p=c+sd*o,pb=sd<0?p-w/2:p+w/2-bt;
   if(al){RR(m-w/2,p-w/2,m+w/2,p+w/2,.1,M.mLinen,.38,.04);RR(m-w/2,pb,m+w/2,pb+bt,.46,M.mLinen,.5,.03);ROOM.R(m-.02*k,p-.02*k,m+.02*k,p+.02*k,.38,M.mGold)}
   else{RR(p-w/2,m-w/2,p+w/2,m+w/2,.1,M.mLinen,.38,.04);RR(pb,m-w/2,pb+bt,m+w/2,.46,M.mLinen,.5,.03);ROOM.R(p-.02*k,m-.02*k,p+.02*k,m+.02*k,.38,M.mGold)}};
 const table=(u0,v0,u1,v1,only)=>{const al=(u1-u0)>=(v1-v0),cu=(u0+u1)/2,cv=(v0+v1)/2,h=k/2;
   if(DIN==='bar4'){ROOM.LATE.push(()=>{const Lm=Math.max(1.2,Math.min(1.6,(al?u1-u0:v1-v0)*s)),Dq=.9,F=ROOM.FR(...(al?[cu-Lm*h,cv-Dq*h,cu+Lm*h,cv+Dq*h]:[cu-Dq*h,cv-Lm*h,cu+Dq*h,cv+Lm*h]),al?'t':'l'),a0=F.a0,a1=F.a1,ac=F.ac;
     /* 兩側坐吧台：90 cm 深、檯面 97 cm，兩邊各外伸 30 cm 放膝蓋，中間 30 cm 是兩面都打得開的薄櫃（放餐具、餐墊）；兩側各 2 張高腳椅＝4 人，每人 60 cm */
     for(const a of[a0,a1-.03*k])F.B(a,a+.03*k,0,Dq,.92,M.mMarbleW,0);F.B(a0,a1,0,Dq,.05,M.mMarbleW,.92);
     F.B(a0+.03*k,a1-.03*k,.3,.6,.1,M.mDark,0);F.B(a0+.03*k,a1-.03*k,.3,.6,.8,M.mWhite,.1);
     for(const d of[.298,.602]){F.B(ac-.002*k,ac+.002*k,d-.002,d+.002,.7,ROOM.mGap,.15);F.B(a0+.08*k,a1-.08*k,d-.006,d+.006,.012,M.mGold,.84)}
     for(const side of[-1,1])for(let i=0;i<2;i++){const a=a0+(a1-a0)*(i+.5)/2,d=side<0?-.13:Dq+.13,[x,z]=PT(...F.pt(a,d));{const[pu,pv]=F.pt(a,d);OB.push([pu-.2*k,pv-.2*k,pu+.2*k,pv+.2*k])}
       cyl(.19,.18,.07,M.mLinen,x,.68,z);cyl(.2,.2,.012,M.mGold,x,.64,z);cyl(.022,.03,.63,M.mGold,x,.32,z);cyl(.2,.22,.02,M.mGold,x,.01,z);
       const ring=new T.Mesh(new T.TorusGeometry(.15,.008,6,24),M.mGold);ring.rotation.x=-Math.PI/2;ring.position.set(x,FY+.25,z);IG.add(ring);
       const bd=side<0?-.17:Dq+.17;F.B(a-.16*k,a+.16*k,Math.min(bd,bd+side*.04),Math.max(bd,bd+side*.04),.22,M.mLinen,.74,.03)}
     for(const e of[-.4,.4]){const[pu,pv]=F.pt(ac+e*Lm*k*.6,Dq/2);pend(pu,pv,false)}});return}
   if(DIN==='bar'){ROOM.LATE.push(()=>{const sd=ROOM.backOf(u0,v0,u1,v1,al?['t','b']:['l','r']),Lm=Math.max(1.2,Math.min(1.6,(al?u1-u0:v1-v0)*s)),F=ROOM.FR(...(al?[cu-Lm*h,v0,cu+Lm*h,v1]:[u0,cv-Lm*h,u1,cv+Lm*h]),sd),a0=F.a0,a1=F.a1,ac=F.ac;
     // 中島吧台：靠牆側是收納櫃，另一側檯面外伸 30 cm 放三張高腳椅；大理石瀑布檯面
     F.B(a0+.03*k,a1-.03*k,0,.4,.1,M.mDark,0);F.B(a0+.03*k,a1-.03*k,0,.4,.8,M.mWhite,.1);
     const st=BARH==='step',Dt=st?.68:.65,sy=st?.07:0,sp=st?.03:0;   // 高低檯：廚房側 92 cm 工作檯，客廳側加 105 cm 擋板檯面（擋住檯面上的碗盤與水槽方向的視線）
     if(!st){for(const a of[a0,a1-.03*k])F.B(a,a+.03*k,0,.65,.92,M.mMarbleW,0);F.B(a0,a1,0,.65,.05,M.mMarbleW,.92)}
     else{for(const a of[a0,a1-.03*k]){F.B(a,a+.03*k,0,.4,.92,M.mMarbleW,0);F.B(a,a+.03*k,.4,Dt,1.05,M.mMarbleW,0)}
      F.B(a0,a1,0,.4,.05,M.mMarbleW,.92);F.B(a0,a1,.4,.45,.13,M.mMarbleW,.92);F.B(a0,a1,.4,Dt,.04,M.mMarbleW,1.01)}
     F.B(a0+.03*k,a1-.03*k,.4,.405,.85,M.mWal,.05);
     F.B(a0+.04*k,a1-.04*k,Dt-.03,Dt-.01,.02,M.mGold,.22);
     const n=Lm<1.4?2:3;for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n,[x,z]=PT(...F.pt(a,.78+sp));{const[pu,pv]=F.pt(a,.78+sp);OB.push([pu-.2*k,pv-.2*k,pu+.2*k,pv+.2*k])}
       cyl(.19,.18,.07,M.mLinen,x,.68+sy,z);cyl(.2,.2,.012,M.mGold,x,.64+sy,z);cyl(.022,.03,.63+sy,M.mGold,x,.32+sy/2,z);cyl(.2,.22,.02,M.mGold,x,.01,z);
       const ring=new T.Mesh(new T.TorusGeometry(.15,.008,6,24),M.mGold);ring.rotation.x=-Math.PI/2;ring.position.set(x,FY+.25+sy,z);IG.add(ring);
       const bk=F.B(a-.16*k,a+.16*k,.92+sp,.96+sp,.22,M.mLinen,.74+sy,.03)}
     for(const e of[-.4,.4]){const[pu,pv]=F.pt(ac+e*Lm*k*.6,.33);pend(pu,pv,false)}});return}
   // 四人餐桌：約 140×80 cm，長邊兩側各兩張椅
   const Lm=Math.max(1.2,Math.min(1.5,(al?u1-u0:v1-v0)*s)),Dm=Math.max(.6,Math.min(.85,(al?v1-v0:u1-u0)*s)),a0=(al?cu:cv)-Lm*h,a1=(al?cu:cv)+Lm*h,b0=(al?cv:cu)-Dm*h,b1=(al?cv:cu)+Dm*h;
   if(al)RR(a0,b0,a1,b1,.04,M.mMarbleW,.72,.018);else RR(b0,a0,b1,a1,.04,M.mMarbleW,.72,.018);
   const c=.05*k;for(const[a,b]of[[a0+c,b0+c],[a1-2*c,b0+c],[a0+c,b1-2*c],[a1-2*c,b1-2*c]])al?ROOM.R(a,b,a+c,b+c,.72,M.mGold):ROOM.R(b,a,b+c,a+c,.72,M.mGold);
   // 餐椅：半收進桌下；會撞牆或撞到其他家具的位置就不放（例如靠牆、旁邊已有長凳）
   const n0=OB.length;ROOM.LATE.push(()=>{for(const f of[.27,.73])for(const sdd of[-1,1]){if(only&&sdd!==only)continue;const m=a0+(a1-a0)*f,c2=(sdd<0?b0:b1)+sdd*.22*k,w=.24*k,q=al?[m-w,c2-w,m+w,c2+w]:[c2-w,m-w,c2+w,m+w];if(!ROOM.blocked(q,OB.slice(0,n0-5)))dchair(m,sdd<0?b0:b1,al,sdd)}});
   {const[ax,az]=PT(u0,v0),[bx2,bz2]=PT(u1,v1);pend(cu,cv,true,Math.abs(bx2-ax)>=Math.abs(bz2-az)?0:Math.PI/2)}};
 // 電視只有大面是螢幕，四邊與上下是黑色邊框（避免整台都在發光）
 const tvFace=o=>{const g=o.geometry.parameters,D=M.mDark,S=SCR.mat;o.material=g.width<g.depth?[S,S,D,D,D,D]:[D,D,D,D,S,S]};
 const tv=(u0,v0,u1,v1,side='l')=>{const vert=(v1-v0)>(u1-u0),c=vert?(v0+v1)/2:(u0+u1)/2,h=.65*k,d=.04*k,P2=.45*k,L2=(vert?v1-v0:u1-u0)/2+.4*k;RR(u0,v0,u1,v1,.32,M.mWal,.14,.02);
   if(vert){const w=side==='l'?u0:u1-d,wp=side==='l'?u0-.06*k:u1+.02*k;tvFace(ROOM.R(w,c-h,w+d,c+h,.72,M.mDark,.95));ROOM.R(wp,c-L2,wp+.04*k,c+L2,2.4,M.mPanel);for(const e of[-1,1])ROOM.R(wp+(side==='l'?.03*k:-.01*k),c+e*L2-.015*k,wp+(side==='l'?.05*k:.01*k),c+e*L2+.015*k,2.4,M.mGold)}
   else{const w=side==='t'?v0:v1-d,wp=side==='t'?v0-.06*k:v1+.02*k;tvFace(ROOM.R(c-h,w,c+h,w+d,.72,M.mDark,.95));ROOM.R(c-L2,wp,c+L2,wp+.04*k,2.4,M.mPanel)}};
 Object.assign(ROOM,{bed, nst, sofa, chair, lamp, ctab, ward, desk, pend, table, tv});
}
