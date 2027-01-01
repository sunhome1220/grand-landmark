/* ---------- 歷史時間軸的路面（Sean 2027/1/1：「日治、清朝和更古老的時候的路應該也會有…泥土，還是石頭…不是完全空白」） ----------
   位置：清代到日治初期＝data/oldroads.js（1904 年《臺灣堡圖》描線）；城內＝FC.ST 的清代街道和 CITYFC.E 今天的街道中心線（1904 年圖上的街廓大致相同）；艋舺、西門 1938 年以後＝CITYWH.A 今天的車道範圍。
   史實（材質）：
     清代大街：史久龍《憶台雜記》（1892–1895 年在臺）記西門、北門外的路「中實石子，外夾石條」；1895 年日本參謀本部《台灣誌》記大街寬有六間（約 11 m）、窄處二間（約 3.6 m）。皆轉引自中國時報〈台北城的故事（五）〉。
     日治：1926 年以前臺灣的路多是土砂路或砂礫路；臺北廳 1907 年起有焦油黏土鋪面；臺北市 1930–1934 年有 50 條路鋪瀝青，到 1935 年底鋪設率約 31%，其餘仍是砂礫。蔡龍保〈日治時期臺灣道路改良事業之展開（1926–1936）〉。
   示意：艋舺、大稻埕的大街也用石子夾石條；其他街巷畫成土路；哪一條路在哪一年鋪碎石、柏油；路寬；戰後剩下的碎石路在 1950 年代陸續鋪完；車轍、水溝。
   類別 K：0 田間小路、1 土路、2 石子夾石條、3 碎石路、4 柏油路 */
GY.RD = (() => {
  const S = [], A = (k, a, b, w, p, y = 0) => { if (b > a && p.length > 3) S.push({ k, a, b, w, p, y }) };
  /* 一條路從土路（或石子路）→ 碎石 → 柏油 */
  const life = (c, y0, y1, y2, end, w0, w1, p) => { A(c === 'm' ? 2 : c === 'e' ? 1 : 0, y0, Math.min(y1, end), w0, p); A(3, Math.max(y0, y1), Math.min(y2, end), w1, p); A(4, y2, end, w1, p) };
  for (const r of OLDROADS) life(...r.slice(0, 7), r.slice(7));
  /* 貴陽街：中心線和 js/gy-river.js 那條連續變寬的路面相同，這裡加上材質 */
  { const a = [], b = []; for (let x = -205; x <= 415; x += 5) { a.push(x + GY.OX, GY.zo(x) + GY.OZ); b.push(x + GY.OX, GY.zc(x) + GY.OZ) } A(1, 1600, 1792, 3, a); A(2, 1792, 1908, 5.2, a); A(3, 1908, 1932, 11, b); A(4, 1932, 1960, 12, b) }
  const ab = (p, s = 1) => p.map((v, i) => v * s + (i % 2 ? FC.OZ : FC.OX));
  /* 城內清代街道 [名稱, 碎石年, 柏油年, 消失年]；1909 年市區改正後的寬度和兩側磚樓一致 */
  const Q = { 府前街: [1908, 1931], 府後街: [1908, 1931], 府直街: [1908, 1935], 西門街: [1908, 1930], 北門街: [1908, 1931], 撫臺街: [1909, 1935], 文武廟街: [1908, 1934], 東門街: [1909, 1909, 1909], 南門街: [1910, 1910, 1910], 小南門街: [1909, 1909, 1909], 漢口街: [1909, 1936], 武昌街: [1909, 1936] };
  FC.ST.forEach((s, i) => { const [g, t, end = 1999] = Q[s[0]]; life(i < 5 ? 'm' : 'e', [1880, 1880, 1881, 1879.5, 1879.5, 1882, 1881, 1882, 1882, 1882, 1883, 1883][i], g, t, end, s[1], Math.max(12, s[1] * 2), ab(s.slice(2))) });
  /* 日治時期開的街道：今天的中心線，[名稱, 開闢年, 柏油年, 寬]。和上面重複的不列 */
  const J = { 懷寧街: [1902, 1936, 10], 公園路: [1905, 1934, 13], 襄陽路: [1905, 1932, 12], 寶慶路: [1905, 1934, 12], 貴陽街一段: [1900, 1934, 13], 延平南路: [1909, 1950, 10], 長沙街一段: [1904, 1950, 9], 桃源街: [1906, 1950, 8], 沅陵街: [1908, 1950, 6], 青島西路: [1908, 1950, 9], 許昌街: [1910, 1950, 8], 南陽街: [1910, 1950, 7], 信陽街: [1910, 1950, 8], 常德街: [1908, 1950, 9], 凱達格蘭大道: [1919, 1933, 20], 仁愛路一段: [1919, 1955, 14], 信義路一段: [1909, 1955, 12], 秀山街: [1933, 1936, 8] };
  for (const e of CITYFC.E) { const j = J[e[0]]; if (!j) continue; const p = ab(e.slice(2), .5), south = e[0] !== '延平南路' || e[3] / 2 > -100 || e[3] / 2 < -600, y = south ? j[0] : 1933; A(3, y, j[1], j[2], p); A(4, j[1], 1999, j[2], p) }
  /* 拆城後沿著城牆的三線路（1909 年完成）；安全島在 js/fc-town.js */
  for (let s = 0; s < 4; s++) { const f = FC.side(s), L = (s % 2 ? FC.HV : FC.HU) + 26, a = f(-L, 0, 6), b = f(L, 0, 6); A(3, 1909, 1932, 43, ab([a[0], a[2], b[0], b[2]]), .07); A(4, 1932, 1999, 43, ab([a[0], a[2], b[0], b[2]]), .07) }

  /* 離路多遠：給房子、樹讓路用。回傳最近的 {d 離路邊幾公尺（路上為負）, x, z 路中心, n 從路指向那一點的方向, w}；y0–y1 年之間存在的路才算 */
  const CELL = 60, GRID = new Map(); S.forEach(r => { for (let i = 0; i + 3 < r.p.length; i += 2) { const [x0, z0, x1, z1] = r.p.slice(i, i + 4), q = [r, x0, z0, x1 - x0, z1 - z0]; for (let a = Math.floor((Math.min(x0, x1) - 40) / CELL); a <= Math.floor((Math.max(x0, x1) + 40) / CELL); a++) for (let b = Math.floor((Math.min(z0, z1) - 40) / CELL); b <= Math.floor((Math.max(z0, z1) + 40) / CELL); b++) { const k = a * 1e4 + b; GRID.has(k) ? GRID.get(k).push(q) : GRID.set(k, [q]) } } });
  const near = (x, z, y0 = -1e9, y1 = 1e9) => { let o = null; for (const [r, ax, az, dx, dz] of GRID.get(Math.floor(x / CELL) * 1e4 + Math.floor(z / CELL)) || []) { if (r.b <= y0 || r.a >= y1) continue; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz), e = d - r.w / 2; if (!o || e < o.d) o = { d: e, x: px, z: pz, n: d > .01 ? [(x - px) / d, (z - pz) / d] : [-dz / Math.hypot(dx, dz), dx / Math.hypot(dx, dz)], w: r.w } } return o };
  /* 靠近路的房子搬到路邊、門面朝路；路邊那一格已經有房子就不放。回傳 null＝離路還遠，照原來的位置；false＝不放 */
  const snapper = () => { const T = [], f = (x, z, y0, y1, hw, dep) => { const q = near(x, z, y0, y1); if (!q || q.d > dep * .8) return null; const k = q.w / 2 + .9, X = q.x + q.n[0] * k, Z = q.z + q.n[1] * k, cx = X + q.n[0] * dep / 2, cz = Z + q.n[1] * dep / 2, o = near(cx, cz, y0, y1); if (o && o.d < Math.min(hw, dep / 2) - .6 || T.some(t => Math.hypot(t[0] - cx, t[1] - cz) < hw + t[2] + .2)) return false; T.push([cx, cz, hw]); return { x: X, z: Z, n: q.n } }; f.near = (x, z, m) => T.some(t => Math.hypot(t[0] - x, t[1] - z) < m); return f };
  return { S, near, snapper }
})();

GY.roads = () => {
  const P = [], U = [], K = [], I = [], dry = (x, z) => GY.onLand(x, z) && (Math.abs(x - GY.OX) > 900 || Math.abs(z - GY.OZ) > 1300 || GY.bankD(x - GY.OX, z - GY.OZ) < -2), LV = [.115, .12, .125, .19, .215];
  const vert = (x, y, z, u, v, h, k, a, b, j, e = 1) => { P.push(x - GY.OX, y, z - GY.OZ); U.push(u, v, h, e); K.push(k, a, b, j); return P.length / 3 - 1 };
  const big = GY.RD.S.filter(r => r.w > 4.2);
  /* 由低到高畫；同一層的先細後寬 */
  const L = GY.RD.S.map((r, i) => ({ ...r, i })).sort((a, b) => a.k - b.k || a.w - b.w);
  for (const r of L) {
    /* 每 8 m 左右切一段，轉彎處兩邊對齊 */
    const q = []; for (let i = 0; i + 3 < r.p.length; i += 2) { const [x0, z0, x1, z1] = r.p.slice(i, i + 4), n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 8)); for (let k = i ? 1 : 0; k <= n; k++) q.push([x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n]) }
    /* 土路的轉角磨圓 */
    if (r.k < 3) for (let t = 0; t < 2; t++) for (let i = 1; i < q.length - 1; i++) q[i] = [(q[i - 1][0] + q[i][0] * 2 + q[i + 1][0]) / 4, (q[i - 1][1] + q[i][1] * 2 + q[i + 1][1]) / 4];
    /* 泥土、石子路兩端多伸出半個路寬再淡掉，接到另一條路時才不會有一道直線 */
    if (r.k < 3) { const ext = (a, b) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, k = r.w / 2 + 1; return [a[0] + (a[0] - b[0]) / l * k, a[1] + (a[1] - b[1]) / l * k] }; q.unshift(ext(q[0], q[1])); q.push(ext(q[q.length - 1], q[q.length - 2])) }
    let u = 0, was = -1; const y = LV[r.k] + r.y, N = q.length, h = r.w / 2, H = h + (r.k < 3 ? .5 : 0);
    for (let i = 0; i < N; i++) {
      const a = q[Math.max(0, i - 1)], c = q[i], b = q[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; if (i) u += Math.hypot(c[0] - a[0], c[1] - a[1]);
      /* 靠近路口：不畫路邊的石條和水溝，不然會橫過另一條路 */
      let j = 0; if (r.k > 1) for (const o of big) { if (o.p === r.p || o.b <= r.a || o.a >= r.b) continue; for (let m = 0; m + 3 < o.p.length && !j; m += 2) { const dx = o.p[m + 2] - o.p[m], dz = o.p[m + 3] - o.p[m + 1], t = Math.max(0, Math.min(1, ((c[0] - o.p[m]) * dx + (c[1] - o.p[m + 1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(c[0] - o.p[m] - dx * t, c[1] - o.p[m + 1] - dz * t) < h + o.w / 2 + 1) j = 1 } if (j) break }
      if (!dry(c[0], c[1])) { was = -1; continue }
      const E = r.k < 3 && (!i || i === N - 1) ? 0 : 1, s = vert(c[0] - nx * H, y, c[1] - nz * H, u, -H, h, r.k, r.a, r.b, j, E); vert(c[0] + nx * H, y, c[1] + nz * H, u, H, h, r.k, r.a, r.b, j, E);
      /* 三角形正面朝上，防閃爍規則才不會把它往後推 */
      if (was >= 0) I.push(was, was + 1, s, was + 1, s + 1, s); was = s
    }
  }
  /* 艋舺、西門：1938 年起陸續換成今天的車道範圍，和同時出現的近代房子對得起來 */
  const r = GY.rand(1938); for (const k of [3, 4]) for (const g of CITYWH.A) {
    const V = f => { const o = []; for (let i = 0; i < f.length; i += 2) o.push(new T.Vector2(f[i] / 2, f[i + 1] / 2)); return o }, ct = V(g[0]), hs = g.slice(1).map(V); if (T.ShapeUtils.isClockWise(ct)) ct.reverse(); hs.forEach(h => { if (!T.ShapeUtils.isClockWise(h)) h.reverse() });
    const al = ct.concat(...hs), q = Math.abs(Math.sin(ct[0].x * 12.9 + ct[0].y * 78.2) * 43758.5) % 1, y0 = 1938 + q * 9, y1 = 1952 + q * 8;
    for (const t of T.ShapeUtils.triangulateShape(ct, hs)) { const p = t.map(i => al[i]), cx = (p[0].x + p[1].x + p[2].x) / 3, cz = (p[0].y + p[1].y + p[2].y) / 3; if (FC.off(cx, cz) < 30 || !dry(cx, cz)) continue; const s = p.map(v => vert(v.x, k > 3 ? .225 : .2, v.y, v.x, 0, 99, k, k > 3 ? y1 : y0, k > 3 ? 9999 : y1 + 1, 1)); I.push(s[0], s[2], s[1]) }
  }
  const g = new T.BufferGeometry(), n = P.length / 3; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(n * 3).map((_, i) => i % 3 === 1 ? 127 : 0), 3, true)); g.setAttribute('aU', new T.Float32BufferAttribute(U, 4)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 4)); g.setIndex(new T.BufferAttribute(new Uint32Array(I), 1));
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, depthWrite: false }); m.onBeforeCompile = s => {
    s.uniforms.uKL = GY.uKL;
    s.vertexShader = 'attribute vec4 aU;attribute vec4 aK;uniform float uKL;varying vec4 vU;varying vec3 vK;varying vec2 vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 /* 前後各約 1 年淡入淡出；不在這個年代的整片收掉，不佔算圖 */
 {float y=uKL+1900.,a=smoothstep(aK.y-1.,aK.y+.6,y)*(1.-smoothstep(aK.z-.2,aK.z+1.2,y));vU=aU;vK=vec3(aK.x,a,aK.w);vQ=transformed.xz;if(a<.004)transformed=vec3(0.,-60.,0.);}`);
    s.fragmentShader = 'varying vec4 vU;varying vec3 vK;varying vec2 vQ;\n' + GY.NOI + `vec2 rdC(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=vec2(gH(i+g),gH(i+g+37.));float d=length(g+o*.8+.1-f);if(d<a){a=d;b=gH(i+g+71.);}}return vec2(a,b);}
` + s.fragmentShader.replace('#include <color_fragment>', `{float v=abs(vU.y),h=vU.z,k=vK.x,ed=h-v,fw=length(fwidth(vQ)),nr=1.-smoothstep(.12,.55,fw),md=1.-smoothstep(.5,2.6,fw);
 float n1=gN(vQ*.16),n2=gN(vQ*.9),n3=mix(.5,gN(vQ*5.),nr),al=1.;vec3 c;
 /* 車轍：牛車輪距約 1.5 m，沿著路微微擺動 */
 float wb=(gN(vec2(vU.x*.06,3.))-.5)*.5,rt=exp(-pow((abs(vU.y+wb)-.72)/.17,2.))*md;
 if(k<2.5){
  vec3 so=mix(vec3(.255,.165,.092),vec3(.345,.235,.138),n1)*(.84+.2*n2+.14*n3);
  al=smoothstep(-.1,.55+fw*.5,ed+(n2-.5)*1.1*md+(n1-.5)*.4)*smoothstep(.1,.8,vU.w+(n2-.5)*.4);
  c=so*(1.-.2*rt);
  if(k<.5)c=mix(c,vec3(.25,.31,.12),exp(-pow(vU.y/.3,2.))*.45*md);
  if(k>1.5){vec2 q=rdC(vQ*3.2);vec3 pb=mix(vec3(.30,.285,.25),vec3(.52,.49,.43),q.y)*(1.-.55*smoothstep(.28,.62,q.x));pb=mix(vec3(.37,.34,.285)*(.9+.2*n2),pb,nr);
   float mi=smoothstep(.25,.75,h-1.05-v+(n2-.5)*.5);c=mix(so*.95,pb,mi*(.72+.28*n1));
   /* 兩邊的石條：寬約 0.5 m、長約 1.5 m，中間有縫 */
   float sl=smoothstep(.28+fw*.5,.24,abs(ed-.78))*(1.-vK.z),id=floor(vU.x/1.5),jo=mix(1.,smoothstep(.0,.05,abs(fract(vU.x/1.5)-.5)*-1.+.49),nr);c=mix(c,vec3(.47,.455,.41)*(.86+.24*gH(vec2(id,sign(vU.y)*3.)))*(.55+.45*jo),sl*.92);}
 }else if(k<3.5){
  vec2 q=rdC(vQ*17.);float nf=1.-smoothstep(.02,.07,fw);vec3 st=mix(vec3(.33,.30,.25),vec3(.50,.47,.41),q.y)*(1.-.22*smoothstep(.3,.8,q.x));c=mix(vec3(.405,.373,.315)*(.9+.2*n3),st,nf)*(.88+.16*n1+.08*n2);
  float w2=exp(-pow((mod(v,3.2)-1.3)/.42,2.))*md;c=mix(c,vec3(.47,.44,.38)*(.94+.1*n2),w2*.5*step(h,60.));
  float gt=smoothstep(.2+fw*.4,.12,abs(ed-.3))*(1.-vK.z)*step(4.,h)*step(h,60.);c=mix(c,vec3(.15,.14,.12),gt*.75);al=smoothstep(0.,.1+fw*.5,ed);
 }else{c=vec3(.155,.158,.16)*(.9+.14*n1+.1*n3);float pt=smoothstep(.62,.66,gN(vQ*.07+9.));c*=1.-.1*pt;al=smoothstep(0.,.1+fw*.5,ed);
  float gt=smoothstep(.24+fw*.4,.16,abs(ed-.26))*(1.-vK.z)*step(4.,h)*step(h,60.);c=mix(c,vec3(.36,.355,.335),gt*.8);}
 diffuseColor.rgb=c;diffuseColor.a*=al*vK.y;}
#include <color_fragment>`) }; m.customProgramCacheKey = () => 'gyroad';
  const o = new T.Mesh(g, m); o.receiveShadow = true; o.frustumCulled = false; o.renderOrder = -1; o.name = 'gy-roads'; GY.root.add(o); GY.roadM = o
};
