/* 頂樓拍照時間：任一建案頂樓都能用（台灣時間）。無相依套件，瀏覽器與 node 都可用。
   太陽、月亮位置用 Meeus《Astronomical Algorithms》的截短級數；月亮已含視差，兩者都含大氣折射。
   方位角：北 0、東 90、南 180、西 270。高度角與方位角單位都是度。 */
(function(root){
const R=Math.PI/180,S=x=>Math.sin(x*R),C=x=>Math.cos(x*R),M=x=>((x%360)+360)%360;
// [經度係數 1e-6 度, D, M, M', F]
const ML=[[6288774,0,0,1,0],[1274027,2,0,-1,0],[658314,2,0,0,0],[213618,0,0,2,0],[-185116,0,1,0,0],[-114332,0,0,0,2],[58793,2,0,-2,0],[57066,2,-1,-1,0],[53322,2,0,1,0],[45758,2,-1,0,0],[-40923,0,1,-1,0],[-34720,1,0,0,0],[-30383,0,1,1,0],[15327,2,0,0,-2],[-12528,0,0,1,2],[10980,0,0,1,-2],[10675,4,0,-1,0],[10034,0,0,3,0],[8548,4,0,-2,0],[-7888,2,1,-1,0],[-6766,2,1,0,0],[-5163,1,0,-1,0],[4987,1,1,0,0],[4036,2,-1,1,0],[3994,2,0,2,0],[3861,4,0,0,0],[3665,2,0,-3,0]];
const MB=[[5128122,0,0,0,1],[280602,0,0,1,1],[277693,0,0,1,-1],[173237,2,0,0,-1],[55413,2,0,-1,1],[46271,2,0,-1,-1],[32573,2,0,0,1],[17198,0,0,2,1],[9266,2,0,1,-1],[8822,0,0,2,-1],[8216,2,-1,0,-1],[4324,2,0,-2,-1],[4200,2,0,1,1]];
const MR=[[-20905355,0,0,1,0],[-3699111,2,0,-1,0],[-2955968,2,0,0,0],[-569925,0,0,2,0],[246158,2,0,-2,0],[-204586,2,-1,0,0],[-170733,2,0,1,0],[-152138,2,-1,-1,0],[-129620,0,1,-1,0],[108743,1,0,0,0],[104755,0,1,1,0],[79661,0,0,1,-2],[48888,0,1,0,0]];
function ecl(ms){                       // 黃經、黃緯、月距
  const jd=ms/864e5+2440587.5,T=(jd+71/86400-2451545)/36525;
  const L0=280.46646+36000.76983*T,m=357.52911+35999.05029*T;
  const Cc=(1.914602-.004817*T)*S(m)+(.019993-.000101*T)*S(2*m)+.000289*S(3*m),om=125.04-1934.136*T;
  const nut=-.00478*S(om),eps=23.439291-.0130042*T+.00256*C(om);
  const Lp=218.3164477+481267.88123421*T,D=297.8501921+445267.1114034*T,Mp=134.9633964+477198.8675055*T,F=93.272095+483202.0175233*T,E=1-.002516*T;
  const f=(A,g)=>A.reduce((s,a)=>s+a[0]*(a[2]?E:1)*g(a[1]*D+a[2]*m+a[3]*Mp+a[4]*F),0);
  const A1=119.75+131.849*T,A2=53.09+479264.29*T,A3=313.45+481266.484*T;
  return{jd,eps,nut,sun:M(L0+Cc-.00569+nut),
    lon:M(Lp+(f(ML,S)+3958*S(A1)+1962*S(Lp-F)+318*S(A2))/1e6+nut),
    lat:(f(MB,S)-2235*S(Lp)+382*S(A3)+175*S(A1-F)+175*S(A1+F)+127*S(Lp-Mp)-115*S(Lp+Mp))/1e6,
    dist:385000.56+f(MR,C)/1000};
}
function hor(e,lon,lat,par,la,lo){
  const T=(e.jd-2451545)/36525,ra=Math.atan2(S(lon)*C(e.eps)-Math.tan(lat*R)*S(e.eps),C(lon))/R;
  const de=Math.asin(S(lat)*C(e.eps)+C(lat)*S(e.eps)*S(lon))/R;
  const H=280.46061837+360.98564736629*(e.jd-2451545)+.000387933*T*T+e.nut*C(e.eps)+lo-ra;
  let alt=Math.asin(S(la)*S(de)+C(la)*C(de)*C(H))/R;
  const az=M(Math.atan2(S(H),C(H)*S(la)-Math.tan(de*R)*C(la))/R+180);
  alt-=Math.atan2(par*C(alt),1-par*S(alt))/R;                      // 視差
  if(alt>-1.5)alt+=.95/60/Math.tan((alt+10.3/(alt+5.11))*R)*1.02;   // 折射（Saemundsson，暖濕空氣約 -5%）
  return{az,alt};
}
const sun=(ms,la,lo)=>{const e=ecl(ms);return hor(e,e.sun,0,6378.14/149597870,la,lo)};
const moon=(ms,la,lo)=>{const e=ecl(ms),r=hor(e,e.lon,e.lat,6378.14/e.dist,la,lo);
  const el=Math.acos(C(e.lat)*C(e.lon-e.sun))/R;                    // 日月角距
  r.lit=(1-Math.cos(el*R))/2;r.size=2*Math.asin(1737.4/e.dist)/R;r.waxing=M(e.lon-e.sun)<180;return r};
/* 從 (la,lo) 眼睛海拔 eye（公尺）看目標的方位與頂端仰角；top＝目標頂端海拔。含地球曲率與折射 */
function aim(la,lo,eye,tla,tlo,top){
  const x=(tlo-lo)*111412*C((la+tla)/2),y=(tla-la)*110774,d=Math.hypot(x,y);
  return{az:M(Math.atan2(x,y)/R),dist:d,alt:Math.atan2(top-eye-d*d*.87/12742000,d)/R};
}
/* 月亮由左往右經過目標方位的時刻。回傳 ms、alt、gap（月心比塔尖高幾度，負值＝被塔身擋到一部分或全部）、lit、sunAlt。
   floor＝目標旁邊的山和樓頂到幾度，低於它看不到 */
function moonPass(la,lo,t,from,days,floor=1.1,above=4){
  const o=[],st=5*6e4;let p=null;
  for(let ms=from;ms<from+days*864e5;ms+=st){
    const m=moon(ms,la,lo);
    if(p!==null&&p<t.az&&m.az>=t.az&&m.az-p<5&&m.alt>-1){
      let a=ms-st,b=ms;for(let i=0;i<18;i++){const c=(a+b)/2;moon(c,la,lo).az<t.az?a=c:b=c}
      const q=moon(b,la,lo),s=sun(b,la,lo);
      if(q.alt>floor&&q.alt<t.alt+above&&s.alt<0)o.push({ms:b,alt:q.alt,gap:q.alt-t.alt,lit:q.lit,size:q.size,waxing:q.waxing,sunAlt:s.alt});
    }p=m.az}
  return o;
}
/* 某天（台灣日期 y,m,d）夕陽：倒影最亮的時段（太陽高 4°→1°）、落到遠山 ridge 度的時刻與方位、暮光最藍（-4°→-6°） */
function sunset(la,lo,y,m,d,ridge=.9){
  const t0=Date.UTC(y,m-1,d,7),at=v=>{let a=t0,b=t0+5*36e5;for(let i=0;i<20;i++){const c=(a+b)/2;sun(c,la,lo).alt>v?a=c:b=c}return b};
  const k=at(ridge);return{glitter:[at(4),at(1)],down:k,az:sun(k,la,lo).az,blue:[at(-4),at(-6)]};
}
const api={sun,moon,aim,moonPass,sunset};
if(typeof module!=='undefined')module.exports=api;else root.SKYCALC=api;
})(typeof window!=='undefined'?window:globalThis);
