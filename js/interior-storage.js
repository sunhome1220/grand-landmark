/* 收納櫃、櫃門、掀床、集塵座 */
function roomStorage(ROOM){
 const{OB, TALL, pk, PT, P, s, k, FY, M, R1, RR, cyl, WL, LATE, CNT, LB, MG, fz, mm, mDrain, mTubIn, mLedB, R, backOf, FR}=ROOM;
 // 收納櫃：系統櫃門片分割、金色長把手、踢腳內縮；tall 的可帶展示層板（niche）
 // 合併小方塊（櫃內層板、衣物、雜物）成一個網格，減少繪製次數
 const B2=(F,a0,a1,d0,d1,h,m,y)=>{const p=F.pt(a0,d0),q=F.pt(a1,d1),[x0,z0]=PT(p[0],p[1]),[x1,z1]=PT(q[0],q[1]),w=Math.max(Math.abs(x1-x0),.004),d=Math.max(Math.abs(z1-z0),.004);
   const g=new T.BoxGeometry(w,h,d).toNonIndexed();g.translate((x0+x1)/2,FY+y+h/2,(z0+z1)/2);if(!MG.has(m))MG.set(m,[]);MG.get(m).push(g)};
 const flushMG=()=>{for(const[m,gs]of MG){let n=0;for(const g of gs)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
   for(const g of gs){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;g.dispose()}
   const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,3));G.setAttribute('uv',new T.BufferAttribute(U,2));IG.add(new T.Mesh(G,m))}MG.clear()};
 const mCabIn=mm('mCabIn',0xf1ece3,{roughness:.85}),CL=[mm('mCl0',0x2f3e55,{roughness:.9}),mm('mCl1',0xd8d2c4,{roughness:.9}),mm('mCl2',0x8a6f55,{roughness:.9}),mm('mCl3',0xb9c4cc,{roughness:.9}),mm('mCl4',0x3d3d40,{roughness:.9}),mm('mCl5',0xa35d4f,{roughness:.9})];
 // 櫃體挖空：背板、側板、頂底板、隔板；衣櫃一格吊掛一格層板，收納櫃放層板與雜物
 const hollow=(F,y0,y1,mat,w)=>{const D=F.dep,lo=Math.min(F.a0,F.a1),hi=Math.max(F.a0,F.a1),e=.018*k,H=y1-y0;
   B2(F,lo,lo+e,0,D,H,mat,y0);B2(F,hi-e,hi,0,D,H,mat,y0);B2(F,lo+e,hi-e,0,.018,H-.036,mat,y0+.018);B2(F,lo+e,hi-e,0,D,.018,mat,y0);B2(F,lo+e,hi-e,0,D,.018,mat,y1-.018);B2(F,lo+e,hi-e,.018,.022,H-.036,mCabIn,y0+.018);
   const L=(hi-lo)*s,ns=Math.max(1,Math.round(L/(w?.9:.6))),sw=(hi-lo)/ns;for(let i=1;i<ns;i++){const a=lo+sw*i;B2(F,a-e/2,a+e/2,.02,D-.03,H-.036,mat,y0+.018)}
   let sd=(Math.abs(Math.round(lo*7+y0*131+hi))%2147483646)+1;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
   for(let i=0;i<ns;i++){const a0=lo+sw*i+e,a1=lo+sw*(i+1)-e;
     if(w&&H>1.6&&i%2===0){const ry=y1-.48;B2(F,a0,a1,.02,D-.03,.018,mat,y1-.4);B2(F,a0,a1,D/2-.01,D/2+.01,.02,M.mSteel,ry);
       let a=a0+.03*k;while(a<a1-.05*k){const t=(.02+rnd()*.025)*k,hh=.75+rnd()*.35;B2(F,a,Math.min(a+t,a1-.01*k),D/2-.22,D/2+.22,hh,CL[(rnd()*CL.length)|0],ry-hh);a+=t+.012*k}
       B2(F,a0+.03*k,a1-.03*k,.06,D-.06,.26,mCabIn,y0+.04)}
     else{const n=Math.max(1,Math.round(H/.36));for(let j=1;j<n;j++)B2(F,a0,a1,.02,D-.03,.018,mat,y0+H*j/n);
       for(let j=0;j<n;j++){const yb=y0+H*j/n+.02,gp=H/n-.06;if(gp<.1)continue;let a=a0+.02*k;while(a<a1-.06*k){if(rnd()<.3){a+=.06*k;continue}const t=(.03+rnd()*.12)*k,hh=Math.min(gp,.1+rnd()*.2),dd=.12+rnd()*Math.max(.02,D-.3);B2(F,a,Math.min(a+t,a1-.01*k),.04,.04+dd,hh,CL[(rnd()*CL.length)|0],yb);a+=t+.015*k}}}}};
 // 櫃門設定：平開／推拉（存 localStorage），開關狀態跨重建保留
 const near=(u,v,any)=>{let b=null,bd=1e9;for(const[t0,a,c]of LB){const t=t0.split('\n')[0];if(/比例尺|外牆凹槽/.test(t)||(!any&&/鞋櫃|＋/.test(t)))continue;const d=Math.hypot(a-u,c-v);if(d<bd){bd=d;b=t}}if(FAM&&P.r3&&b)b=({'第三房':'書房','次臥':'孩子房'})[b]||b;return b||''};
 // 房名：找「看得到」（中間沒有牆）的最近房名標籤
 const nameAt=(u,v,any)=>{const cross=(a,b,c,d)=>WL.some(([o,p,b0,b1])=>{if(o==='h'){if((b-p)*(d-p)>=0)return false;const x=a+(c-a)*(p-b)/(d-b);return x>b0+1&&x<b1-1}if((a-p)*(c-p)>=0)return false;const y=b+(d-b)*(p-a)/(c-a);return y>b0+1&&y<b1-1});
   let b='',bd=1e9;for(const[t0,a,c]of LB){const t=t0.split('\n')[0];if(/比例尺|外牆凹槽/.test(t)||(!any&&/鞋櫃|＋/.test(t)))continue;const d=Math.hypot(a-u,c-v);if(d<bd&&!cross(u,v,a,c)){bd=d;b=t}}
   if(FAM&&P.r3&&b)b=({'第三房':'書房','次臥':'孩子房'})[b]||b;return b};
 const mkCB=(u0,v0,u1,v1,kind,t0)=>{const key=`${pk}:c${Math.round(u0)}_${Math.round(v0)}`,rn=near((u0+u1)/2,(v0+v1)/2,1),rm=/鞋櫃/.test(rn)?rn:(nameAt((u0+u1)/2,(v0+v1)/2)||rn),c=DCFG[key]||{};
   let name=/玄關|鞋櫃/.test(rm)?'鞋櫃':rm+kind;const same=CABS.filter(x=>x.base===name).length;const cb={key,base:name,name:same?name+(same+1):name,ty:c.t||t0,t0,open:!!DST[key],t:DST[key]?1:0,L:[],ap(t){for(const f of this.L)f(t)}};CABS.push(cb);return cb};
 // 櫃門片：每片可轉（平開，成對從中間打開）或平移（推拉，前後兩軌）
 const cdoors=(F,y0,y1,dw,cb,mat)=>{const D=F.dep,lo=Math.min(F.a0,F.a1),hi=Math.max(F.a0,F.a1),L=(hi-lo)*s,sl=cb.ty==='slide';let n=Math.max(1,Math.round(L/dw));if(sl&&n<2)n=2;const lw=L/n,H=y1-y0;
   const W3=q=>{const[x,z]=PT(q[0],q[1]);return new T.Vector3(x,FY,z)},O=W3(F.pt(lo,0)),ex=W3(F.pt(lo+k,0)).sub(O).normalize(),ez=W3(F.pt(lo,1)).sub(O).normalize(),g=new T.Group();
   g.matrixAutoUpdate=false;g.matrix.makeBasis(ex,new T.Vector3(0,1,0),ez).setPosition(O);IG.add(g);
   const bx=(w,h,d,m,x,y,z,to)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.userData.cb=cb;to.add(o);return o};
   for(let i=0;i<n;i++){const x0=i*lw,x1=(i+1)*lw;
     if(!sl){const dd=i%2?-1:1,hx=i%2?x1:x0,pv=new T.Group();pv.position.set(hx,y0,D+.011);g.add(pv);bx(lw-.004,H-.008,.02,mat,dd*lw/2,H/2,0,pv);
       const tall=H>1.2;bx(.016,tall?.35:.016,.025,M.mGold,dd*(lw-.05),tall?Math.min(1.1,H*.5):H-.1,.02,pv);if(!tall)bx(.12,.016,.025,M.mGold,dd*(lw-.1),H-.1,.02,pv);
       cb.L.push(t=>{pv.rotation.y=-dd*1.7*t})}
     else{const fr=i%2===0,z=fr?D+.014:D-.014,mv=fr?(i===n-1?-lw:lw):0,lf=new T.Group();lf.position.set((x0+x1)/2,y0,z);g.add(lf);bx(lw+.01,H-.008,.02,mat,0,H/2,0,lf);
       bx(.016,.35,.006,M.mGold,(mv>0?-1:1)*(lw/2-.04),Math.min(1.1,H*.5),.012,lf);const bx0=(x0+x1)/2;cb.L.push(t=>{lf.position.x=bx0+mv*t})}}
   cb.ap(cb.t)};
 const cab=(u0,v0,u1,v1,h,m,niche,sd0,nm)=>{if(h>1.3)TALL.push({u0:Math.min(u0,u1),v0:Math.min(v0,v1),u1:Math.max(u0,u1),v1:Math.max(v0,v1),y0:0,y1:h,trans:0});LATE.push(()=>{const sd=sd0||backOf(u0,v0,u1,v1,(u1-u0)>=(v1-v0)?['t','b']:['l','r']),F=FR(u0,v0,u1,v1,sd),D=F.dep,mm2=m||M.mLac,cb=mkCB(u0,v0,u1,v1,h>1.5?'高櫃':'矮櫃','swing');if(nm)cb.name=cb.base=nm;
   OB.push([u0,v0,u1,v1,null,mm2,h,0]);fz(F,cb.ty==='slide'?.12:.45,'櫃門');F.B(F.a0,F.a1,0,D-.03,.08,M.mDark,0);
   if(niche==='vac'){const lo=Math.min(F.a0,F.a1),hi=Math.max(F.a0,F.a1);vacDock(F,lo,hi,D,1.3);hollow(F,1.3,h,mm2);cdoors(F,1.3,h,.45,cb,mm2)}
   else if(niche&&h>1.6){hollow(F,.08,.95,mm2);hollow(F,1.25,h,mm2);const lo=Math.min(F.a0,F.a1),hi=Math.max(F.a0,F.a1),e=.018*k;
     B2(F,lo,hi,0,.02,.3,M.mWal,.95);B2(F,lo,lo+e,0,D,.3,mm2,.95);B2(F,hi-e,hi,0,D,.3,mm2,.95);B2(F,lo+e,hi-e,D-.32,D-.31,.01,mLedB,1.235);
     cdoors(F,.08,.95,.45,cb,mm2);cdoors(F,1.25,h,.45,cb,mm2)}
   else{hollow(F,.08,h,mm2);cdoors(F,.08,h,.45,cb,mm2)}})};
 // 掀床：把床墊、枕頭、被子收進一個以床頭為軸的群組，打開時床尾掀起約 45°，露出床箱收納格
 const lift=(i0,u0,v0,u1,v1,hd,name)=>{const ms=IG.children.slice(i0).filter(o=>{if(!o.isMesh)return false;const bb=new T.Box3().setFromObject(o),y=(bb.min.y+bb.max.y)/2-FY;return y>.3&&y<.9&&bb.max.y-bb.min.y<.5});
   const lr=hd==='l'||hd==='r',hu=hd==='l'?u0:hd==='r'?u1:(u0+u1)/2,hv=hd==='t'?v0:hd==='b'?v1:(v0+v1)/2,fu=hd==='l'?u1:hd==='r'?u0:hu,fv=hd==='t'?v1:hd==='b'?v0:hv;
   const[hx,hz]=PT(hu+(lr?(hd==='l'?.1:-.1)*k:0),hv+(lr?0:(hd==='t'?.1:-.1)*k)),[fx,fz]=PT(fu,fv),f=new T.Vector3(fx-hx,0,fz-hz).normalize(),ax=new T.Vector3().crossVectors(f,new T.Vector3(0,1,0)).normalize();
   const pv=new T.Group();pv.position.set(hx,FY+.32,hz);IG.add(pv);for(const m of ms){IG.remove(m);m.position.sub(pv.position);pv.add(m)}
   const key=`${pk}:lift${Math.round(u0)}_${Math.round(v0)}`,cb={key,base:name,name,ty:'lift',open:!!DST[key],t:DST[key]?1:0,L:[t=>pv.quaternion.setFromAxisAngle(ax,.8*t)],ap(t){for(const g of this.L)g(t)}};
   for(const m of ms)m.userData.cb=cb;const c=.06*k,mD=mm('mLiftIn',0x3b3833,{roughness:.9});R1(u0+c,v0+c,u1-c,v1-c,.004,mD,.322);
   const a0=lr?u0+c:v0+c,a1=lr?u1-c:v1-c;for(let i=1;i<3;i++){const a=a0+(a1-a0)*i/3;lr?R1(a-.6,v0+c,a+.6,v1-c,.02,M.mUph,.322):R1(u0+c,a-.6,u1-c,a+.6,.02,M.mUph,.322)}
   {const q=[[.15,.42,mm('mSuit1',0x5a6b7d,{roughness:.6})],[.5,.85,mm('mSuit2',0x9a7b5b,{roughness:.6})]];for(const[t0,t1,mt]of q){const p0=a0+(a1-a0)*t0,p1=a0+(a1-a0)*t1;lr?R1(p0,v0+c*2,p1,(v0+v1)/2,.04,mt,.322):R1(u0+c*2,p0,(u0+u1)/2,p1,.04,mt,.322)}}
   CABS.push(cb);cb.ap(cb.t)};
 // 半穿透高櫃：下段 90 cm 實木門收納，上段霧面玻璃門（Sean：不用全透明）
 /* 吸塵器集塵座開放格：0–yT 不裝門（單手取放、集塵時散熱排氣），左側塔座（以 LG A9X 30×24.5×112、石頭 H60 Hub Pro 29×29×85（插上吸塵器約 107）、伊萊克斯 900 約 25×31×100 為包絡），右側洞洞板掛吸頭配件，下方放集塵袋，背板 22 cm 高插座 */
 const vacDock=(F,lo,hi,D,yT)=>{const mDk=mm('mVacD',0x3a3d42,{roughness:.45}),mVw=mm('mVacW',0xe9ebee,{roughness:.35}),mVg=mm('mVacG',0x8d939b,{roughness:.4,metalness:.3}),mPg=mm('mPeg',0xcfc6b8,{roughness:.8}),mIn=mm('mVacIn',0x5b544b,{roughness:.9}),q=k;
   B2(F,lo,hi,0,.014,yT,mIn,0);B2(F,lo,hi,0,D,.016,M.mLac,yT-.016);B2(F,lo,hi,0,D,.012,M.mLac,0);B2(F,lo,lo+.018*q,0,D,yT,M.mLac,0);B2(F,hi-.018*q,hi,0,D,yT,M.mLac,0);
   const a0=lo+.03*q,a1=a0+.3*q;B2(F,a0,a1,.02,.3,.1,mDk,.012);B2(F,a0+.1*q,a0+.2*q,.02,.12,.9,mDk,.11);B2(F,a0+.04*q,a0+.26*q,.13,.29,.05,mVg,.112);
   B2(F,a0+.135*q,a0+.165*q,.16,.19,.6,mVg,.16);B2(F,a0+.09*q,a0+.21*q,.13,.26,.22,mVw,.76);B2(F,a0+.13*q,a0+.17*q,.2,.27,.14,mDk,.98);B2(F,a0+.12*q,a0+.18*q,.121,.124,.01,mm('mLedB',0x9fd3ff,{emissive:0x5fb0ff}),.9);
   B2(F,a1+.01*q,a1+.09*q,.014,.022,.08,M.mWhite||mVw,.18);
   if(hi-a1>.14*q){const b0=a1+.02*q,b1=hi-.03*q;B2(F,b0,b1,.014,.024,yT-.25,mPg,.2);
     for(const[y,w,h]of[[.95,.1,.07],[.75,.07,.12],[.52,.12,.05]])B2(F,(b0+b1)/2-w/2*q,(b0+b1)/2+w/2*q,.03,.09,h,mVg,y);
     B2(F,b0,b1,.02,.24,.12,mm('mVacBox',0xb9a98f,{roughness:.8}),.012)}};
 const scab=(u0,v0,u1,v1,name,vac)=>{TALL.push({u0:Math.min(u0,u1),v0:Math.min(v0,v1),u1:Math.max(u0,u1),v1:Math.max(v0,v1),y0:0,y1:2.4,trans:.55});LATE.push(()=>{const F=FR(u0,v0,u1,v1,backOf(u0,v0,u1,v1,(u1-u0)>=(v1-v0)?['t','b']:['l','r'])),D=F.dep,lo=Math.min(F.a0,F.a1),hi=Math.max(F.a0,F.a1),e=.02*k,mF=M.mGold,cb=mkCB(u0,v0,u1,v1,'高櫃','swing');cb.name=cb.base=name;
   OB.push([u0,v0,u1,v1,null,M.mLac,.9,0]);fz(F,.45,'櫃門');F.B(F.a0,F.a1,0,D-.03,.08,M.mDark,0);if(vac)vacDock(F,lo,hi,D,1.3);else{hollow(F,.08,.92,M.mLac);cdoors(F,.08,.92,.45,cb,M.mLac)}
   /* 上段（Sean：減少壓迫感）：長虹玻璃門（直紋、半透明）＋朝玄關那一側也改玻璃，內有玻璃層板與擺飾，看得穿但不會一覽無遺 */
   const mFr=M.mFrost||(M.mFrost=(()=>{const c=document.createElement('canvas');c.width=64;c.height=4;const g=c.getContext('2d');for(let i=0;i<64;i++){const t=(i%8)/8;g.fillStyle=`rgb(${Math.round(225+28*Math.sin(t*Math.PI))},${Math.round(228+26*Math.sin(t*Math.PI))},${Math.round(226+26*Math.sin(t*Math.PI))})`;g.fillRect(i,0,1,4)}
     const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.repeat.set(5,1);const m=IM.M7(0xffffff,{map:t,roughness:.18,metalness:.05,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide});return m})());
   {const y0=vac?1.3:.92,y1=2.4,H2=y1-y0,mG=M.mGlass,eB=e*.9,ends=[[lo,lo+eB],[hi-eB,hi]];
    const yA=1.36,yB=1.8,mCl=M.mGlass;for(const[a,b]of ends){if(1){B2(F,a,b,0,D,yA-y0-.015,mFr,y0+.015);B2(F,a,b,0,D,yB-yA,mCl,yA);B2(F,a,b,0,D,y1-.015-yB,mFr,yB);B2(F,a,b,0,D,.015,M.mLac,y0);B2(F,a,b,0,D,.015,M.mLac,y1-.015);B2(F,a,b,D-.015,D,H2,M.mLac,y0);B2(F,a,b,0,.015,H2,M.mLac,y0)}else B2(F,a,b,0,D,H2,M.mLac,y0)}
    B2(F,lo+eB,hi-eB,0,.018,H2-.036,M.mLac,y0+.018);B2(F,lo+eB,hi-eB,.018,.022,H2-.036,mCabIn,y0+.018);B2(F,lo+eB,hi-eB,0,D,.018,M.mLac,y0);B2(F,lo+eB,hi-eB,0,D,.018,M.mLac,y1-.018);
    for(const y of[1.36,1.8])B2(F,lo+eB,hi-eB,.022,D-.03,.01,mG,y);
    B2(F,lo+eB,hi-eB,.03,.034,.006,mm('mLedW',0xfff1d6,{emissive:0xffd9a0}),y1-.03);
    const A=t=>lo+(hi-lo)*t,mV=mm('mVase',0xe8e2d6,{roughness:.4}),mBk=mm('mBook2',0x6f6a62,{roughness:.8}),mBk2=mm('mBook3',0xb9a98f,{roughness:.8});
    if(!vac){B2(F,A(.15),A(.3),.03,.2,.2,mBk,.94);B2(F,A(.31),A(.42),.03,.18,.17,mBk2,.94);B2(F,A(.62),A(.8),.03,.16,.14,mV,.94);}B2(F,A(.6),A(.72),.03,.15,.22,mV,1.81);B2(F,lo+eB,hi-eB,.03,.034,.006,mm('mLedW',0xfff1d6,{emissive:0xffd9a0}),yB-.016)}
   /* 與眼同高 1.36–1.8 m 不裝門（鏤空），兩端清玻，從玄關可直接看穿到客廳窗 */if(!vac)cdoors(F,.92,1.36,.45,cb,mFr);cdoors(F,1.8,2.4,.45,cb,mFr);
   for(const y of[vac?1.3:.92,2.385])B2(F,lo,hi,D,D+.03,.015,M.mWal,y);})};   // 上段改霧面長虹玻璃門：看得到櫃內層次、但不會一覽無遺
 const DUSTM=M.mDust||(M.mDust=(()=>{const m=IM.M7(0xffffff,{map:M.mMarble.map,roughness:.55});m.color.copy(M.mMarble.color).multiplyScalar(.38);m.__lin=1;m.userData.tile=.6;return m})());   /* 落塵區：跟客廳同一款石紋，換成霧面、深一階的色（止滑、耐髒），隨風格變色 */
 // 分離式冷氣室內機（約 80×29×22 cm），掛在離地 2.2 m 以上
 const ac=(u0,v0,u1,v1)=>LATE.push(()=>{const F=FR(u0,v0,u1,v1,backOf(u0,v0,u1,v1)),D=F.dep,mA=mm('mAC',0xf7f7f5,{roughness:.35});
   F.B(F.a0,F.a1,0,D,.29,mA,2.22,.03);F.B(F.a0+.03*k,F.a1-.03*k,D-.02,D+.004,.012,mm('mACv',0x9a9da1,{roughness:.5}),2.25);F.B(F.a0+.02*k,F.a1-.02*k,D-.06,D,.03,mm('mACv',0x9a9da1,{roughness:.5}),2.22);
   const a=F.a0+(F.a1-F.a0)*.85;F.B(a,a+.02*k*Math.sign(F.a1-F.a0),D,D+.003,.012,mLedB,2.42)});
 // 摺疊穿鞋椅：平常收起貼牆，點一下放下（座高 45 cm、深 32 cm）
 const fold=(u0,v0,u1,v1,name)=>LATE.push(()=>{const F=FR(u0,v0,u1,v1,backOf(u0,v0,u1,v1)),lo=Math.min(F.a0,F.a1),hi=Math.max(F.a0,F.a1),L=(hi-lo)*s;
   const W3=q=>{const[x,z]=PT(q[0],q[1]);return new T.Vector3(x,FY,z)},O=W3(F.pt(lo,0)),ex=W3(F.pt(lo+k,0)).sub(O).normalize(),ez=W3(F.pt(lo,1)).sub(O).normalize(),g=new T.Group();g.matrixAutoUpdate=false;g.matrix.makeBasis(ex,new T.Vector3(0,1,0),ez).setPosition(O);IG.add(g);
   const key=`${pk}:fold${Math.round(u0)}_${Math.round(v0)}`,cb={key,base:name,name,ty:'lift',open:!!DST[key],t:DST[key]?1:0,L:[],ap(t){for(const f of this.L)f(t)}};
   const pv=new T.Group();pv.position.set(0,.43,.03);g.add(pv);const bx=(w,h,d,m,x,y,z,to)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.userData.cb=cb;to.add(o);return o};
   bx(L,.32,.03,M.mWal,L/2,.16,.015,pv);bx(L-.04,.3,.02,mm('mSeatC',0x8a7f72,{roughness:.95}),L/2,.16,-.01,pv);
   for(const x of[.06,L-.06]){bx(.03,.3,.03,M.mDark,x,.28,.015,g);bx(.03,.03,.05,M.mDark,x,.43,.035,g)}
   cb.L.push(t=>{pv.rotation.x=1.5708*t});CABS.push(cb);cb.ap(cb.t)});
 // 吊櫃（離地 y0–y1，靠牆那面為背）：挖空櫃體＋可開門片
 const hcab=(u0,v0,u1,v1,y0,y1,sd,name)=>LATE.push(()=>{const F=FR(u0,v0,u1,v1,sd||backOf(u0,v0,u1,v1)),cb=mkCB(u0,v0,u1,v1,'吊櫃','swing');if(name)cb.name=cb.base=name;hollow(F,y0,y1,M.mLac);cdoors(F,y0,y1,.45,cb,M.mLac)});
 const shower=(u0,v0,u1,v1,sd0)=>LATE.push(()=>{const sd=sd0||backOf(u0,v0,u1,v1),F=FR(u0,v0,u1,v1,sd),ac=F.ac,dc=F.dep/2;
   F.B(ac-.012*k,ac+.012*k,0,dc,.02,M.mSteel,2.15);F.Y(ac,dc,.14,.14,.015,M.mSteel,2.12);F.Y(ac+.25*k,.02,.012,.012,1.1,M.mSteel,.95);F.Y(ac+.25*k,.06,.035,.03,.12,M.mSteel,1.45);F.B(ac-.08*k,ac+.12*k,0,.05,.06,M.mSteel,1.05);F.B(ac-.3*k,ac+.3*k,.05,.12,.004,M.mSteel,.001);F.B(ac-.28*k,ac+.28*k,.07,.1,.002,mDrain,.005)});
 const tub=(u0,v0,u1,v1)=>{const e=.08*k,i=[u0+e,v0+e,u1-e,v1-e];R(u0,v0,u1,v1,.14,M.mWhite);
   R(u0,v0,u1,i[1],.41,M.mWhite,.14);R(u0,i[3],u1,v1,.41,M.mWhite,.14);R(u0,i[1],i[0],i[3],.41,M.mWhite,.14);R(i[2],i[1],u1,i[3],.41,M.mWhite,.14);
   /* 浴缸內槽：深約 40 cm、圓角（BackSide 圓角盒），槽底排水孔在靠牆端 */
   const[x0,z0]=PT(i[0],i[1]),[x1,z1]=PT(i[2],i[3]),w=Math.abs(x1-x0),d=Math.abs(z1-z0),m=new T.Mesh(new T.RoundedBoxGeometry(w,.42,d,3,Math.min(.1,w/4,d/4)),mTubIn);m.position.set((x0+x1)/2,FY+.35,(z0+z1)/2);IG.add(m);
   const lu=(u1-u0)>(v1-v0),[px,pz]=PT(lu?i[0]+.14*k:(u0+u1)/2,lu?(v0+v1)/2:i[1]+.14*k);cyl(.035,.035,.005,M.mSteel,px,.142,pz);cyl(.022,.022,.004,mDrain,px,.145,pz)};
 const counter=(u0,v0,u1,v1)=>{const c=[u0,v0,u1,v1];c.holes=[];CNT.push(c);R(u0,v0,u1,v1,.1,M.mDark,0);R(u0,v0,u1,v1,.58,M.mWhite,.1);
  /* 水槽開孔：檯面與櫃體上段挖掉，水槽在 LATE 裡畫成下凹槽體 */
  LATE.unshift(()=>{let P2=[c.slice()];for(const h of c.holes){const nx=[];for(const r of P2){if(h[0]>=r[2]||h[2]<=r[0]||h[1]>=r[3]||h[3]<=r[1]){nx.push(r);continue}
     if(h[1]>r[1])nx.push([r[0],r[1],r[2],h[1]]);if(h[3]<r[3])nx.push([r[0],h[3],r[2],r[3]]);const y0=Math.max(r[1],h[1]),y1=Math.min(r[3],h[3]);
     if(h[0]>r[0])nx.push([r[0],y0,h[0],y1]);if(h[2]<r[2])nx.push([h[2],y0,r[2],y1])}P2=nx}
   for(const r of P2){R(r[0],r[1],r[2],r[3],.18,M.mWhite,.68);R(r[0],r[1],r[2],r[3],.06,M.mQuartz,.86)}})};
 const washer=(u0,v0,u1,v1)=>R(u0,v0,u1,v1,.85,M.mWhite);
 const rug=(u0,v0,u1,v1)=>RR(u0,v0,u1,v1,.014,M.mWool,.062,.006);
 const plant=(u,v)=>{const[x,z]=PT(u,v);if(P.views.some(w=>{const[a,b]=PT(w[1],w[2]);return Math.hypot(a-x,b-z)<1.6}))return;   // 視角鏡頭旁的植栽不放，免得擋住畫面
  const p=new T.Mesh(new T.CylinderGeometry(.12,.09,.3,24),M.mCeram);p.position.set(x,FY+.15,z);IG.add(p);
   for(const[dx,dy,dz,r]of[[0,.55,0,.16],[.08,.44,.04,.12],[-.07,.42,-.05,.11],[.01,.7,-.02,.1]]){const f=new T.Mesh(new T.SphereGeometry(r,14,10),M.mPlant);f.position.set(x+dx,FY+dy,z+dz);IG.add(f)}cyl(.01,.01,.3,M.mWal,x,.38,z)};
 Object.assign(ROOM,{flushMG, hollow, near, nameAt, mkCB, cdoors, cab, lift, scab, DUSTM, ac, fold, hcab, shower, tub, counter, washer, rug, plant});
}
