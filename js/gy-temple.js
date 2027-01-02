/* 夜燈：廟門燈籠、街上燈籠、路燈的暖黃光點（kind 0 面向鏡頭的光暈、1 地上的光）。亮度 GY.uG 由光影模式決定；位置與數量是示意 */
GY.LAMP = []; GY.uG = { value: 0 }; GY.lamp = (p, s, E, k = 0) => GY.LAMP.push([p, s, E, k]);
GY.glow = (sets, O = GY) => {   /* O：燈的座標原點（貴陽街 GY、台北城 FC） */
  const n = GY.LAMP.length, g = new T.InstancedBufferGeometry(), P = new Float32Array(n * 3), A = new Float32Array(n * 4); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); GY.LAMP.forEach(([p, s, E, k], i) => { P.set([p[0] + O.OX, p[1], p[2] + O.OZ], i * 3); A.set([s, k, E[0], E[1] > 60 ? E[1] - 80 : E[1] > 20 ? E[1] - 40 : E[1]], i * 4) }); g.setAttribute('iP', new T.InstancedBufferAttribute(P, 3)); g.setAttribute('iA', new T.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
  const m = new T.ShaderMaterial({ uniforms: { uE: O.uE, uG: GY.uG }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, toneMapped: false,
    vertexShader: `attribute vec3 iP;attribute vec4 iA;uniform float uE;varying vec2 vQ;varying float vK;varying float vF;
#include <common>
#include <logdepthbuf_pars_vertex>
void main(){vQ=position.xy;vK=iA.y;vF=clamp((uE-iA.z+.04)/.06,0.,1.)*clamp((iA.w+.06-uE)/.06,0.,1.);vec4 mv;if(iA.y>.5)mv=viewMatrix*vec4(iP+vec3(position.x,0.,position.y)*iA.x,1.);else{mv=viewMatrix*vec4(iP,1.);mv.xy+=position.xy*iA.x;mv.z+=min(.5,-mv.z*.3);}gl_Position=projectionMatrix*mv;if(vF<.01)gl_Position=vec4(2.,2.,2.,0.);
#include <logdepthbuf_vertex>
}`,
    fragmentShader: `uniform float uG;varying vec2 vQ;varying float vK;varying float vF;
#include <common>
#include <logdepthbuf_pars_fragment>
void main(){
#include <logdepthbuf_fragment>
float d=length(vQ);if(d>1.)discard;float a=vK>.5?pow(1.-d,1.6)*.42:pow(1.-d,2.6)*.6+smoothstep(.2,.06,d)*.75;gl_FragColor=vec4(vec3(1.,.66,.3)*a*uG*vF,1.);}` });
  for (const s of sets) { const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 5; const h = new T.Group(); h.position.set(-O.OX, 0, -O.OZ); h.add(o); s.add(h); o.onBeforeRender = () => { }; (GY.GL = GY.GL || []).push(o); o.visible = false }
};
/* 貴陽街時間軸：廟宇（紅瓦燕尾脊、廟埕、香爐）。
   史實：建成年份、座向、開間（見各廟註解）。示意：柱位、屋脊高度、顏色、廟埕大小；1853 以前的樣子沒有圖面，都用同一種閩南式殿宇表示。
   青山宮現在的前殿是 1938 年改建的重簷歇山，後殿 1979 年改成三層鋼筋混凝土樓閣（文化局、關鍵評論網廟宇專欄） */
{
  const C = GY.col, RD = C('#8d2f22'), GO = C('#c39a4c'), ST = C('#a9a498'), DK = C('#2a1a15'), GL = C('#ffd9a0');
  /* 殿：f 的 u 沿廟面、v 往殿內，v=0 是前簷柱線 */
  GY.hall = (B, f, { w, d = 9, eave = 4.1, H = 2.5, lift = .9, roof = '#98503c', stairs = true, step = .55, hip = false, body = '#8a3b2b' }) => {
    const hw = w / 2, cw = w * .21, RF = C(roof), WD = C(body), ridge = C('#cdb08e'), y0 = .4, vr = d * .42, n0 = B.g;
    B.box(f, 0, d / 2 - 1.1, 0, w + 1.4, d + 3, y0, C('#b3aa99')); if (stairs) B.box(f, 0, -2.9, 0, w * .5, .8, .2, C('#a69d8d'));
    for (const u of [-hw + .35, -cw, cw, hw - .35]) B.box(f, u, 0, y0, .5, .5, eave - y0, ST);
    B.box(f, 0, d / 2 + .9, y0, w - .4, d - 2, eave - y0 + .2, WD); B.box(f, 0, 1.75, y0, w - .5, .2, 1, ST); B.box(f, 0, 0, eave - .5, w - .1, .36, .5, RD); B.box(f, 0, -.06, eave - .75, w - .4, .2, .25, GO);
    B.g = .55; for (const [u, k] of [[0, 1], [-(cw + hw) / 2, .72], [(cw + hw) / 2, .72]]) { const dw = (k > .9 ? cw * 2 : hw - cw) * .56, h = Math.min(eave - 1.3, 2.9) * (k > .9 ? 1 : .88); B.g = 0; B.box(f, u, 1.72, y0, dw + .4, .22, h + .2, RD); B.g = .9; B.box(f, u, 1.66, y0, dw, .22, h, DK) }
    B.g = 1; GY.lamp(f(0, .18, -4.2), w * .8, B.E, 1); for (const u of [-cw * .75, cw * .75, -hw * .8, hw * .8]) GY.lamp(f(u, eave - 1.1, -.95), 1.7, B.E), B.cyl(f, u, -.55, eave - 1.45, .26, .26, .62, C('#c5402c'), 6); B.g = n0;
    /* 山牆 */ for (const s of [-1, 1]) B.tri(f(s * (hw - .05), eave, -.3), f(s * (hw - .05), eave, d - .1), f(s * (hw - .05), eave + H * .93, vr), C('#b0644a'));
    B.g = .12; const o = { rh: .45, n: 8, ridge }; if (hip) { GY.hip(B, f, 0, d / 2, eave, hw + 1.4, d / 2 + 1.5, hw * .8, d * .3, H * .5, .8, RF); B.g = n0; B.box(f, 0, d / 2, eave + H * .42, w * .78, d * .56, H * .4 + .5, RD); B.g = .12; const g = (u, y, v) => f(u, y, v + d / 2); GY.hip(B, g, 0, 0, eave + H * .8 + .5, hw * .96, d * .42, hw * .74, .5, H * .55, .7, RF); GY.gable(B, g, -hw * .82, hw * .82, -1.5, 0, 1.5, eave + H * 1.2 + .5, eave + H * 1.42 + .5, RF, { ...o, lift, tail: 1.6 }) }
    else { GY.gable(B, f, -hw - .3, hw + .3, -1.3, vr, d + .5, eave, eave + H, RF, { ...o, lift, tail: 1.5 }); if (step) { GY.gable(B, f, -cw - .5, cw + .5, -1.5, vr, d * .8, eave + step, eave + H + step, RF, { ...o, n: 4, lift: lift * .55, tail: 1.2 }); B.g = n0; B.box(f, 0, -.9, eave, cw * 2 + .4, .2, step, RD) } }
    B.g = n0
  };
  /* 廟埕上的香爐 */
  GY.incense = (B, f, u, v) => { B.cyl(f, u, v, 0, .5, .4, .4, C('#6d675a'), 8); B.cyl(f, u, v, .4, .4, .7, .6, C('#5e5a4a'), 8); B.g = 1; B.cyl(f, u, v, 1, .45, .3, .12, GL, 8); B.g = 0 };
  /* 廊、護龍：長條硬山 */
  GY.wing = (B, f, u, v0, v1, w, h, roof = '#ab583e') => { const m = (v0 + v1) / 2, L = v1 - v0, k = (a, y, b) => f(u + b, y, m + a); B.box(f, u, m, 0, w - .5, L - .4, h, C('#a2614b')); GY.gable(B, k, -L / 2, L / 2, -w / 2, 0, w / 2, h, h + w * .27, C(roof), { n: 4, lift: .25 }); for (const s of [-1, 1]) B.tri(k(s * (L / 2 - .2), h, -w / 2 + .3), k(s * (L / 2 - .2), h, w / 2 - .3), k(s * (L / 2 - .2), h + w * .25, 0), C('#a2614b')) };
}
/* 全部地標。each：{ n 名稱, y 建成年, E [出現, 消失], at 標籤位置, box 半透明量體 [x,z,寬,深,高], now＝今天場景也要補上（主頁那裡只有方塊） } */
GY.LM = (() => {
  const e = GY.e, G = GY.RAMP;
  return [
    { n: '龍山寺', y: 1738, f: 1, E: [e(1737.5), 9], at: [0, 9, 318], box: [0, 322, 34, 58, 13] },
    { n: '新興宮（媽祖廟）', y: 1746, E: [e(1746) + G, e(1943)], at: [4.6, 11, -20], box: [4.6, -24, 15, 32, 9] },
    { n: '清水巖祖師廟', y: 1787, E: [1, 9], at: [286, 12, -17], box: [292, -14, 40, 32, 10] },
    { n: '青山宮', y: 1856, E: [e(1856) + G, 9], at: [-36, 13, 16], box: [-36, 27, 13, 32, 9] },
    { n: '艋舺謝宅', y: 1890, ys: '約 1890 年', E: [e(1890), 9], at: [66, 6, -87], box: [47, -90, 54, 18, 8] },
    { n: '剝皮寮', y: 1799, ys: '約 1799 年', E: [e(1799) + G, 9], at: [235, 12, 370], box: [235, 362, 130, 50, 7] },
    { n: '萬華林宅', y: 1935, E: [e(1935), 9], at: [-145, 19, 735], box: [-144, 734, 22, 14, 12] },
    { n: '慈惠醫院', y: 1930, ys: '約 1930 年代', E: [e(1930), 9], at: [228, 12, -7], box: [228, -8, 11, 16, 8] },
    { n: '金義合行', y: 1927, E: [e(1927), 9], at: [133, 15, 655], box: [140, 656, 28, 18, 12] },
    { n: '新富町文化市場', y: 1935, E: [e(1935) + G * .4, 9], at: [232, 10, 480], box: [232, 480, 34, 40, 7] },
    { n: '華江橋', y: 1968, E: [e(1968), 9], at: [-1545, 24, 488], box: null },
    { n: '西本願寺', y: 1901, E: [e(1901), 9], at: [695, 24, -12], box: [692, -24, 50, 78, 24] },
    { n: '西門紅樓', y: 1908, E: [e(1908), 9], at: [695, 19, -216], box: [685, -216, 68, 44, 17] }]
})();
/* 分階段興建與增修（js/gy-stages.js）。史實：清水巖 1787 動工、1790 落成、1817 風災後重修、1853 焚毀、1867 重建、1875 完工、1940 後殿火災（維基百科「艋舺清水巖」）；
   新興宮 1813 火災、1825 重修（維基百科「台北天后宮」）；青山宮 1856 動工、1859 落成、1938 前殿重修、1979 後殿改成三層樓閣（維基百科「艋舺青山宮」、關鍵評論網 205137）；新富町食料品小賣市場 1935/6/28 落成、2006 指定市定古蹟、2017 轉型「新富町文化市場」。
   推估：新興宮 1746 年以前動工兩年、1823 年開始重建；青山宮 1937、1978 年開始改建；新富市場 1934 年動工；各廟施工的先後 */
{
  const L = n => GY.LM.find(l => l.n.startsWith(n)), S = GY.staged;
  S(GY, L('新興宮'), 1744.4, 1746); L('新興宮').ph.push([1813.5, '（火災後）'], [1823, '（重建中）'], [1825, '']);
  S(GY, L('清水巖'), 1787, 1790); L('清水巖').ph.push([1817.5, '（風災後整修）'], [1819, ''], [1853.6, '（焚毀）'], [1867, '（重建中）'], [1875, ''], [1940, '（後殿焚毀）'], [1942, '']);
  S(GY, L('青山宮'), 1856, 1859); L('青山宮').ph.push([1937, '（前殿重修中）'], [1938.8, ''], [1977.8, '（後殿改建中）'], [1979.6, '']);
  S(GY, L('西本願寺'), 1900.34, 1901.7); L('西本願寺').ph.push([1930.5, '（第二代本堂興建中）'], [1931.95, ''], [1975.27, '（火災後）'], [1977.2, ''], [2005.56, '（只剩遺構）'], [2011.4, '（修復中）'], [2013.5, '']);   /* 出處：js/honganji.js */
  S(GY, L('新富'), 1934.4, 1935.5); L('新富').ph.push([1935.5, '（新富町食料品小賣市場）'], [2006, '（市定古蹟）'], [2017, ''])
}
