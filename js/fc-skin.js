/* 時間軸：背景大樓與中山堂共用的外牆材質（Sean 2026/12/30：「各年代背景建築加窗洞屋頂材質，今天高樓不要白盒子」「正面面磚紋理、窗框玻璃、屋頂銅瓦、夜景投光」）。
   窗、樓板線、屋瓦、面磚都由著色器依公尺算出來，不用貼圖，也不加面數；遠看時平均成一個顏色，不會閃（做法同 js/facades-nb.js）。
   示意：背景大樓的窗戶、屋頂、水塔都不是照片對照，只依年代和高度分四種樣子：0 矮瓦房、1 戰前與戰後初期、2 1960–80 年代、3 近代大樓。
   每個頂點多帶兩組資料：aS＝[沿牆, 高度, 牆長, 牆高]、aT＝[亂數, 樣式, 種類, 投光]。
   種類：0 牆、1 屋頂、2 面磚、3 銅瓦、4 石板、5 玻璃窗、6 青銅、7 素面、8 紅色丸瓦、9 浮雕、10 花格、11 素色大樓的牆、12 素色大樓的屋頂（只為了換年代時照工法蓋，外觀不變）。
   投光：aT 第四個值大於 0 的牆，1999 年廣場整修後才亮（沒有查到中山堂外牆投光的資料，是示意） */
FC.SKIN = `
varying vec4 vSa;varying vec4 vSb;uniform float uE;vec3 skE=vec3(0.);float skR=-1.;
float skH(vec2 p){p=fract(p*vec2(.1031,.1030)+.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
float skN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(skH(i),skH(i+vec2(1.,0.)),f.x),mix(skH(i+vec2(0.,1.)),skH(i+vec2(1.,1.)),f.x),f.y);}
float skI(float x,float p,float a,float w){return floor(x/p)*w+clamp(mod(x,p)-a,0.,w);}
float skS(float x,float f,float p,float a,float w){return clamp((skI(x+f*.5,p,a,w)-skI(x-f*.5,p,a,w))/f,0.,1.);}
float skB(float x,float f,float a,float b){return clamp((x-a)/f+.5,0.,1.)*clamp((b-x)/f+.5,0.,1.);}
float skQ(){return floor(vSb.x*255.+.5)/255.;}
vec3 skWall(vec3 c,vec2 f){
 float s=skQ(),st=floor(vSb.y+.5),u=vSa.x,y=vSa.y,L=floor(vSa.z*50.+.5)/50.+.0031,H=floor(vSa.w*50.+.5)/50.+.0031,s2=fract(s*7.31),fh=st<.5?2.8:st<1.5?3.6:st<2.5?3.3:3.9,p=st<.5?2.7:st<1.5?2.9:st<2.5?3.7:mix(2.3,4.4,s2),wf=st<.5?.4:st<1.5?.4:st<2.5?.64:s2>.7?1.:.76,wh=st<2.5?.46:.56;
 fh=(H-.6)/max(1.,floor((H-.6)/fh+.013));float n=max(1.,floor((L-.7)/p+.0137)),pw=(L-.7)/n,uu=u-.35,m=skB(u,f.x,.35,L-.35)*skB(y,f.y,0.,H-.6);if(L<2.2){pw=max(L,.1);uu=u;wf=.86;m=skB(y,f.y,0.,H-.6);}
 float wx=skS(uu,f.x,pw,pw*(1.-wf)*.5,pw*wf),wy=skS(y,f.y,fh,fh*.3,fh*wh),w=wx*wy*m,near=1.-smoothstep(.25,.9,max(f.x/pw,f.y/fh));
 vec2 ce=vec2(floor(uu/pw),floor(y/fh));float h=skH(ce+s*91.),hc=mix(.45,h,near);
 c*=1.+.3*wf*wh;c*=mix(1.,mix(.84,1.08,skN(vec2(u*.9+s*40.,y*.16))),1.-smoothstep(.6,2.5,f.x));
 if(st>.5)c*=1.-(st<1.5?-.12:st<2.5?.2:.12)*skS(y,f.y,fh,0.,.16)*m;
 if(st>1.5&&st<2.5&&s2>.4)c*=1.-.09*max(skS(u,f.x,.3,0.,.03),skS(y,f.y,.3,0.,.03));
 if(st>2.5&&s2<.35)c*=1.-.28*skS(uu,f.x,pw,0.,.12);
 vec3 g=mix(vec3(.045,.06,.07),vec3(.17,.235,.28),hc*hc);g*=1.-.55*skS(y,f.y,fh,fh*(.3+wh)-.22,.22);
 g=mix(g,c*.8,.75*max(skS(uu,f.x,pw,pw*.5-.03,.06),st<1.5?skS(y,f.y,fh,fh*(.3+wh*.5)-.03,.06):0.));
 float sill=wx*skS(y,f.y,fh,fh*.3-.13,.13)*m;c*=1.+.16*sill;
 if(st>1.5&&st<2.5){float ac=skS(uu,f.x,pw,pw*.56,.8)*skS(y,f.y,fh,fh*.3-.62,.46)*m*step(.62,h)*near;c=mix(c,vec3(.42,.42,.4),ac*.85);}
 c=mix(c,g,w);
 float lit=mix(.4,step(.6,skH(ce.yx+s*37.)),near)*w;
 if(H>6.&&st>.5){float gy=skB(y,f.y,0.,2.8),gx=skS(uu,f.x,pw,pw*.07,pw*.86)*skB(u,f.x,.35,L-.35);c=mix(c,vec3(.028,.03,.032)*(1.+hc),gy*gx);w*=1.-gy*gx;lit=mix(lit,.7*step(.3,h),gy*gx);
  if(st>1.5){float sg=skB(y,f.y,2.9,3.6)*skB(u,f.x,.4,L-.4);vec3 sc=h<.3?vec3(.42,.1,.07):h<.5?vec3(.07,.16,.3):h<.7?vec3(.5,.42,.2):vec3(.45,.45,.42);c=mix(c,mix(vec3(.3,.27,.23),sc,near*.75),sg);lit=max(lit,sg*.5);}}
 skE=lit*mix(vec3(1.,.62,.3),vec3(.85,.88,1.),st>2.5?step(.5,s2)*.7:0.)*(st<.5?.22:.34);
 skR=mix(.92,.35,w*near);return c;}
vec3 skRoof(vec3 c,vec2 f){
 float s=skQ(),st=floor(vSb.y+.5),s2=fract(s*7.31),fm=max(f.x,f.y);vec2 p=vSa.xy,z=floor(vSa.zw*50.+.5)/50.+.0031;float e=min(min(p.x,z.x-p.x),min(p.y,z.y-p.y));
 if(st<.5||st<2.5&&s2>.62&&min(z.x,z.y)<30.){
  if(z.y>z.x){p=p.yx;z=z.yx;f=f.yx;}float nb=max(1.,floor(z.y/9.+.4037)),w=z.y/nb,q=mod(p.y,w)/w,side=clamp((q-.5)*w/max(f.y,.05)+.5,0.,1.);
  vec3 t=st<.5?(s<.55?vec3(.115,.115,.112):s<.8?vec3(.2,.105,.075):vec3(.24,.225,.2)):(s2<.75?vec3(.22,.12,.09):s2<.88?vec3(.13,.2,.19):vec3(.3,.3,.29));
  t*=mix(1.22,.74,side);float rb=skS(p.x,f.x,st<.5?.42:.9,0.,st<.5?.16:.12);t*=1.-.3*rb+.05;if(st<.5)t*=1.-.14*skS(p.y,f.y,.34,0.,.07);
  t=mix(t,vec3(.36,.34,.3),.6*skB(q*w,f.y,w*.5-.18,w*.5+.18));t*=mix(.78,1.16,skN(p*.7+s*50.));return t;}
 vec3 t=st>1.5&&s2<.22?vec3(.13,.2,.15):mix(vec3(.3,.295,.28),vec3(.42,.41,.39),s);
 t*=mix(.72,1.12,skN(p*.33+s*60.))*mix(.9,1.06,skN(p*1.7+s*20.));
 t*=1.-.35*skB(e,fm,.35,.8);t=mix(t,c*1.08,skB(e,fm,-9.,.35));
 if(min(z.x,z.y)>8.){vec2 o=vec2(.22+.5*skH(vec2(s,3.)),.25+.45*skH(vec2(s,7.)))*z,h=vec2(2.6,2.);
  float sh=skB(p.x,fm,o.x-h.x-1.6,o.x+h.x-.2)*skB(p.y,fm,o.y-h.y-1.6,o.y+h.y-.2),bx=skB(p.x,fm,o.x-h.x,o.x+h.x)*skB(p.y,fm,o.y-h.y,o.y+h.y);t*=1.-.5*sh;t=mix(t,c*1.02,bx);
  vec2 k=o+vec2(5.2,1.);float r=length(p-k);if(k.x<z.x-1.5){t*=1.-.45*skB(length(p-k+.6),fm,-1.,1.25);t=mix(t,mix(vec3(.5,.52,.53),vec3(.25,.27,.28),clamp((r-.2)/1.1,0.,1.)),skB(r,fm,-1.,1.2));}}
 return t;}
vec3 skMat(vec3 c,vec2 f){
 float k=floor(vSb.z+.5);vec2 p=vSa.xy;float fm=max(f.x,f.y);
 if(k<2.5){float a=1.-smoothstep(.05,.22,fm),row=floor(p.y/.075),b=skH(vec2(floor((p.x+.12*mod(row,2.))/.24),row));
  c*=1.+a*(b-.5)*.34;c*=1.-.3*skS(p.y,f.y,.075,0.,.012)*(1.-smoothstep(.03,.09,fm))-.16*skS(p.x+.12*mod(row,2.),f.x,.24,0.,.012)*(1.-smoothstep(.03,.09,fm));
  float gr=skH(vec2(floor(p.y/.3),3.));c*=1.+(gr-.5)*.16*(1.-smoothstep(.15,.5,f.y));
  c=mix(c,c*1.55+.05,.8*skS(p.y,f.y,.6,0.,.07));c*=1.-.3*skS(p.y,f.y,.6,.07,.04);
  c*=mix(.84,1.1,skN(p*vec2(.55,.13)));skR=.78;}
 else if(k<3.5){float r=mod(p.x,.42)/.42,a=1.-smoothstep(.12,.4,f.x);c*=mix(1.,.78+.5*smoothstep(0.,.14,r)*(1.-smoothstep(.14,.32,r))+.2*step(.32,r),a);c*=1.-.24*skS(p.y,f.y,.55,0.,.04);
  float n=skN(p*vec2(.5,.22)),m=skN(p*vec2(2.1,.5)+9.);c=mix(c,vec3(.12,.085,.055),.45*smoothstep(.5,.95,n*m*2.));c*=mix(.82,1.18,m);skR=.55;}
 else if(k<4.5){float row=floor(p.y/.42),x=p.x+.4*mod(row,2.);c*=1.+(skH(vec2(floor(x/.8),row))-.5)*.13*(1.-smoothstep(.3,.8,fm));c*=1.-.3*max(skS(p.y,f.y,.42,0.,.022),skS(x,f.x,.8,0.,.022));c*=mix(.86,1.06,skN(p*vec2(.7,.25)));}
 else if(k<5.5){vec2 z=abs(vSa.zw);float fr;if(vSa.z<0.){vec2 q=p-z*.5;float r=length(q)/(z.x*.5);fr=max(smoothstep(.84,.9,r),skB(q.x,f.x,-.035,.035));}
  else{float nc=max(1.,floor(z.x/.62+.5037)),nr=max(1.,floor(z.y/.62+.3037));fr=1.-skB(p.x,f.x,.07,z.x-.07)*skB(p.y,f.y,.08,z.y-.08);fr=max(fr,max(skS(p.x+.02,f.x,z.x/nc,0.,.045),skS(p.y+.02,f.y,z.y/nr,0.,.045)));}
  float n=skN(p*.9+floor(skQ()*37.+.01));vec3 g=mix(vec3(.03,.04,.045),vec3(.2,.27,.32),(.25+.6*p.y/max(z.y,.1))*n);c=mix(g,vec3(.09,.075,.06),fr);skE=(1.-fr)*vec3(1.,.63,.3)*.55*step(.25,vSb.x);skR=mix(.12,.8,fr);}
 else if(k<6.5){c*=mix(.72,1.35,skN(p*vec2(6.,2.)));skR=.38;}
 else if(k<7.5){}
 else if(k<8.5){float r=mod(p.x,.3)/.3;c*=mix(1.,.6+.62*sin(3.1416*r),1.-smoothstep(.1,.3,f.x));}
 else if(k<9.5){vec2 q=p;float r=length(q),a=atan(q.y,q.x),n=.5+.5*sin(a*9.)*sin(r*17.);c*=mix(.92,mix(.5,1.1,smoothstep(.25,.75,n)),1.-smoothstep(.06,.2,fm));}
 else{vec2 q=vec2(p.x+p.y,p.x-p.y);float a=max(skS(q.x,f.x+f.y,.36,0.,.13),skS(q.y,f.x+f.y,.36,0.,.13));c=mix(vec3(.012),c,a);}
 if(vSb.w>.01){float y=max(p.y-(k<4.5&&k>1.5?vSa.z:0.),0.),z=.5+.5*cos(p.x*1.5),b=exp(-y/7.)*(.45+.55*mix(1.,z,exp(-y/3.)));skE+=c*vec3(1.,.74,.44)*1.3*b*vSb.w*smoothstep(${FC.e(1998.8).toFixed(4)},${FC.e(2000).toFixed(4)},uE);}
 return c;}
vec3 skin(vec3 c){vec2 f=max(fwidth(vSa.xy),vec2(1e-4));float k=vSb.z;return k>10.5?c:k<.5?skWall(c,f):k<1.5?skRoof(c,f):skMat(c,f);}
`;
/* 背景大樓依工法有不同的蓋法（Sean 2026/12/31：「依不同類型建築有不同變化方式？」「或簡單用高度區分工法？」）。
   資料裡沒有每棟的構造，用高度、年代推估，不是查證：
     磚造＝18 m 以下（約五層樓）、1985 年以前：磚牆一皮一皮砌高，再抹成外牆
     RC＝50 m 以下：樓板和柱子一層一層往上，外牆跟著貼
     SRC＝50–100 m（50 m 起是法規的高層建築）：鋼骨先上，包混凝土，再貼外牆
     SC＝100 m 以上：鋼骨先上，再掛帷幕牆
   bld(進度, 還在, 年代, 舊屋高) 決定這一點現在畫什麼：gyB＝0 完工、1 磚、2 混凝土、3 鋼骨；還沒蓋到就不畫 */
FC.BLD = `
int gyB=0;float gyU=1.;varying float vGe;
void bld(float t,float o,float ol){
 float k=vSb.z;if(k>10.5)k-=11.;if(k>1.5){if(!gyS(min(t,o)))discard;return;}
 if(t>.9999&&o>.9999)return;
 bool rf=k>.5;float H=max(rf?vGh:vSa.w,.5),y=rf?H:clamp(vSa.y,0.,H),L=max(vSa.z,.1);
 bool br=H<=18.&&vGe<3.65;float n=br?max(2.,floor(H/.9)):clamp(floor(H/3.3+.5),2.,40.),q=min(floor(y/H*n+1e-4),n-1.)/n;
 if(o<.9999&&o<.04+.9*(rf?1.:q))discard;
 if(t>.9999)return;
 float a,b,c;if(br){a=b=.02+.55*q;c=.42+.53*q;}else if(H<=50.){a=b=.02+.6*q;c=.32+.63*q;}else if(H<=100.){a=.02+.45*q;b=.2+.52*q;c=.4+.55*q;}else{a=.02+.52*q;b=2.;c=.38+.57*q;}
 if(t>=(rf?.95:c))return;
 if(t<(rf?1.:a)){if(y<=ol)return;discard;}
 gyB=t<b?3:br?1:2;if(br)return;
 vec2 f=max(fwidth(vSa.xy),vec2(1e-4));float fh=H/n,p=L/max(1.,floor(L/6.+.5)),w=gyB==3?.32:.55,u=mod(vSa.x+w*.5,p),z=mod(y,fh);
 if(f.x>p*.3||f.y>fh*.45)gyU=.35;else if(u>w&&z>w)discard;   /* 太遠、太斜看不清格子時不挖洞，只淡淡上色，免得閃 */
}
vec3 bldC(vec3 c){if(gyB==0)return c;skE=vec3(0.);skR=.9;float y=vSa.y;if(gyB==1){float r=floor(y/.3);return vec3(.30,.145,.095)*(.86+.28*skH(vec2(floor((vSa.x+.3*mod(r,2.))/.6),r)));}
 return mix(c,gyB==2?vec3(.36,.35,.33)*(.9+.2*skN(vec2(vSa.x,y)*.7)):vec3(.27,.095,.06),gyU);}
`;
/* uSk＝主頁的方塊要不要畫窗（只有時間軸開） */
FC.uSk = { value: 0 };
FC.skFrag = (s, on) => { s.uniforms.uN = GY.uN; const GEB = s.fragmentShader.includes('/*bld*/'), bd = s.fragmentShader.includes(GY.CUT) || GEB; if (bd) { s.vertexShader = 'varying float vGe;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vGe=' + (GEB ? 'vGk.y>.003?aE.y:aE.x;' : 'aE.x;')); s.fragmentShader = s.fragmentShader.replace(GY.CUT, 'bld(vGk.x,vGk.y,-1.);') } if (on) s.uniforms.uSk = FC.uSk; let f = s.fragmentShader; if (!/uniform float uN;/.test(f)) f = 'uniform float uN;\n' + f; const G = on ? 'if(uSk>.5)' : '';
  s.fragmentShader = f.replace('#include <common>', '#include <common>\n' + (on ? 'uniform float uSk;' : '') + FC.SKIN + (bd ? FC.BLD : '')).replace('#include <color_fragment>', `#include <color_fragment>\n ${G}diffuseColor.rgb=skin(diffuseColor.rgb);${bd ? 'diffuseColor.rgb=bldC(diffuseColor.rgb);' : ''}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n if(skR>=0.)roughnessFactor=skR;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=skE*uN;') };
FC.skMat = N => N.skin = N.skin || (() => { const m = GY.patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: T.DoubleSide }), N.uE), was = m.onBeforeCompile; m.onBeforeCompile = s => { was(s); FC.skFrag(s); s.vertexShader = 'attribute vec4 aS;attribute vec4 aT;varying vec4 vSa;varying vec4 vSb;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vSa=aS;vSb=vec4(aT.x/255.,aT.y,aT.z,aT.w/255.);') }; m.customProgramCacheKey = () => 'fcskin'; return m })();
/* 方塊（InstancedMesh）：直接用實例的長寬高算公尺，不用多帶資料。b＝方塊底面的 y、low＝埋進地面多少 */
FC.skBox = (m, key, { b = 0, low = 0, hist = '', gate = false } = {}) => { if (m.userData.sk) return; m.userData.sk = 1; const was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { if (was) was.call(m, s, r); if (!s.uniforms.uE) s.uniforms.uE = GY.uE; FC.skFrag(s, gate);
  s.vertexShader = 'varying vec4 vSa;varying vec4 vSb;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
 {float skK=1.;${hist === 'far' ? 'skK=vGk.y>.003?1.:aE.z;' : ''}
 vec3 q=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz)*skK,length(instanceMatrix[2].xyz)),o=floor((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz+.5);float H=q.y-${low.toFixed(1)},y=(position.y-(${b.toFixed(1)}))*q.y-${low.toFixed(1)},s=floor(fract(sin(dot(o.xz,vec2(12.9898,78.233)))*4375.5453)*255.)/255.,
 st=H<6.6?0.:H>45.||fract(s*3.7)>.72&&H>20.?3.:${hist === 'out' ? `aE.x<${GY.e(1958).toFixed(3)}?1.:` : ''}2.;
 vSb=vec4(s,st,0.,0.);if(abs(normal.y)>.5){vSa=vec4((position.x+.5)*q.x,(position.z+.5)*q.z,q.x,q.z);vSb.z=1.;}else if(abs(normal.z)>.5)vSa=vec4((position.x+.5)*q.x,y,q.x,H);else vSa=vec4((position.z+.5)*q.z,y,q.z,H);}`) }; m.customProgramCacheKey = () => 'fcsk' + key; m.needsUpdate = true };
/* 主頁「今天」的遠近方塊：進時間軸才加窗，離開就關，一般模式的畫面不變 */
FC.skMain = on => { FC.uSk.value = on ? 1 : 0; if (on) S.traverse(m => { if (!m.isInstancedMesh || m.geometry.type !== 'BoxGeometry' || !m.material.isMeshStandardMaterial || m.material.userData.sk || m.material.map || m.material.transparent || !m.instanceColor || m.count < 60) return; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const y = g.boundingBox; if (Math.abs(y.max.y - y.min.y - 1) > .01 || Math.abs(y.max.x - .5) > .01) return; const c = y.min.y < -.4; FC.skBox(m.material, 'main' + (c ? 1 : 0), { b: c ? -.5 : 0, low: c ? 1.2 : 0, gate: true }) }) };

/* 素色大樓：外觀和一般合併網格一樣，只多帶牆長、樓高 */
FC.plain = () => { const B = new FC.SkBatch(); B.prism = (p, y0, h, col, top) => { p.forEach((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < .01) return; B.K = 11; B.loc = q => [((q[0] - a[0]) * dx + (q[2] - a[1]) * dz) / L, q[1] - y0, L, h]; B.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y0 + h, b[1]], [a[0], y0 + h, a[1]], col) }); B.K = 12; B.loc = null; B.poly(p, y0 + h, top || col) }; return B };
/* 帶材質資料的合併網格。K＝種類、sd＝亂數、st＝樣式、fl＝投光、y0＝投光燈的高度；loc(點)＝自訂座標 */
FC.SkBatch = class extends FC.Batch {
  constructor() { super(); this.s = []; this.t = []; this.K = 7; this.sd = 0; this.st = 0; this.fl = 0; this.y0 = 0; this.loc = null }
  put(P, col) {
    super.put(P, col); const p = this.p, n = this.n;
    for (let i = this.s.length / 4 * 3; i < p.length; i += 3) { const q = [p[i], p[i + 1], p[i + 2]]; let a; if (this.loc) a = this.loc(q); else { const x = n[i], z = n[i + 2], L = Math.hypot(x, z); a = L < 6 ? [q[0], q[2], this.y0, 0] : [(q[2] * x - q[0] * z) / L, q[1], this.y0, 0] } this.s.push(a[0], a[1], a[2], a[3]); this.t.push(this.sd * 255, this.st, this.K, this.fl * 255) }
  }
  /* 大樓：一圈外牆＋屋頂，窗由著色器畫 */
  tower(p, y0, h, col, top, sd, st) {
    const K = this.K; this.sd = sd; this.st = st; let bi = 0, bl = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L > bl) { bl = L; bi = i } if (L < .05) return; this.K = 0; this.loc = q => [((q[0] - a[0]) * dx + (q[2] - a[1]) * dz) / L, q[1] - y0, L, h]; this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y0 + h, b[1]], [a[0], y0 + h, a[1]], col) });
    const a = p[bi], b = p[(bi + 1) % p.length], c = (b[0] - a[0]) / bl, s = (b[1] - a[1]) / bl, U = p.map(v => v[0] * c + v[1] * s), V = p.map(v => -v[0] * s + v[1] * c), u0 = Math.min(...U), v0 = Math.min(...V), W = Math.max(...U) - u0, D = Math.max(...V) - v0; this.K = 1; this.loc = q => [q[0] * c + q[2] * s - u0, -q[0] * s + q[2] * c - v0, W, D]; this.poly(p, y0 + h, top); this.loc = null; this.K = K
  }
  /* 一片玻璃窗：四個角左下、右下、右上、左上；round＝圓窗 */
  glass(a, b, c, d, sd = 1) { const K = this.K, F = this.fl, w = Math.hypot(b[0] - a[0], b[2] - a[2]), h = d[1] - a[1]; this.K = 5; this.sd = sd; this.fl = 0; this.loc = q => [Math.hypot(q[0] - a[0], q[2] - a[2]), q[1] - a[1], w, h]; this.quad(a, b, c, d, GY.col('#46535a')); this.loc = null; this.K = K; this.fl = F }
  /* 面上有洞的牆：f 座標系，out＝外框 [u,y]，holes＝洞，v＝牆面、d＝洞往裡多深、rv＝洞側面的顏色與種類 */
  plate(f, out, holes, v, d, col, rv = col, rk = this.K) { const all = out.concat(...holes), V = q => new T.Vector2(q[0], q[1]); for (const t of T.ShapeUtils.triangulateShape(out.map(V), holes.map(h => h.map(V)))) this.tri(...t.map(i => f(all[i][0], all[i][1], v)), col); if (!d) return; const K = this.K; this.K = rk; for (const h of holes) h.forEach((a, i) => { const b = h[(i + 1) % h.length]; this.quad(f(a[0], a[1], v), f(b[0], b[1], v), f(b[0], b[1], v + d), f(a[0], a[1], v + d), rv) }); this.K = K }
  done(sets, cast) { const s = new Float32Array(this.s), t = new Uint8Array(this.t); this.s = []; this.t = []; const M = super.done(sets, cast); for (const m of M) { m.geometry.setAttribute('aS', new T.BufferAttribute(s, 4)); m.geometry.setAttribute('aT', new T.BufferAttribute(t, 4)); m.material = FC.skMat(m.parent.userData.N) } return M }
};
