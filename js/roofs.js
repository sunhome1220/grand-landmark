/* 1 公里內老房子的屋頂質感與樓頂雜物（Sean 2026/12/24：「鐵皮屋通常不會是乾淨的素色，常會有髒污或破損，有真實畫面就照實，沒有就模擬」「樓頂也常有水塔、鴿舍之類的雜物」）
   照實：屋頂由哪幾塊不同顏色的板子拼成、每塊多髒多鏽、看得到的水塔位置（data/nearroof.js，由正射影像判讀）。模擬：浪板紋、鏽斑和水痕的形狀、其他雜物 */
window.ROOFS = (() => {
  const D = NEARROOF, lin = h => new T.Color(h).convertSRGBToLinear(), PC = D.C.map(c => lin(c).multiplyScalar(.6));
  /* 可重複拼接的雜訊貼圖：r 大塊、g 中塊、b 細粒。用 mipmap，遠看自動變平，不會閃 */
  const N = 256, px = new Uint8Array(N * N * 4), rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(77);
  [[4, 8, 16], [16, 32, 64], [64, 128, 128]].forEach((oct, ch) => {
    const v = new Float32Array(N * N); let amp = 1;
    for (const f of oct) { const g = Array.from({ length: f * f }, rnd), s = N / f; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / s, Y = y / s, i = X | 0, j = Y | 0, u = X - i, w = Y - j, a = u * u * (3 - 2 * u), b = w * w * (3 - 2 * w), G = (p, q) => g[(q % f) * f + p % f]; v[y * N + x] += amp * ((G(i, j) * (1 - a) + G(i + 1, j) * a) * (1 - b) + (G(i, j + 1) * (1 - a) + G(i + 1, j + 1) * a) * b) } amp *= .55 }
    const so = Float32Array.from(v).sort(), lo = so[N * N * .02 | 0], hi = so[N * N * .98 | 0]; for (let i = 0; i < v.length; i++) px[i * 4 + ch] = Math.max(0, Math.min(255, (v[i] - lo) / (hi - lo) * 255))
  });
  const nt = new T.DataTexture(px, N, N, T.RGBAFormat); nt.wrapS = nt.wrapT = T.RepeatWrapping; nt.minFilter = T.LinearMipmapLinearFilter; nt.magFilter = T.LinearFilter; nt.generateMipmaps = true; nt.anisotropy = 4; nt.needsUpdate = true;
  /* aK＝(種類：0 水泥牆、1 鐵皮、2 水泥平頂；髒污 0–1；鏽 0–1)，aU＝公尺座標（x 橫過浪板、y 順著水流） */
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .88 }); mat.extensions = { derivatives: true };
  mat.onBeforeCompile = sh => {
    sh.uniforms.uNz = { value: nt };
    sh.vertexShader = 'attribute vec3 aK;attribute vec2 aU;varying vec3 vK;varying vec2 vM;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vK=aK;vM=aU;');
    sh.fragmentShader = 'uniform sampler2D uNz;varying vec3 vK;varying vec2 vM;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 {vec3 a=texture2D(uNz,vM/61.).rgb,b=texture2D(uNz,vM/19.+.37).rgb,s=texture2D(uNz,vec2(vM.x/9.,vM.y/64.)).rgb;float d=vK.y,r=vK.z;
  if(vK.x>.5&&vK.x<1.5){float w=fwidth(vM.x),f=clamp(1.-w/.2,0.,1.);
   diffuseColor.rgb*=1.+.2*f*sin(vM.x*15.7)+.07*(fract(sin(floor(vM.x/2.4)*12.99)*437.5)-.5);
   float g=smoothstep(.6-.22*d,1.05-.2*d,s.g*.5+b.r*.5);diffuseColor.rgb*=1.-g*(.2+.36*d);
   float t=.86-.36*r-.1*d,q=smoothstep(t,t+.09,a.g*.4+b.g*.32+s.g*.28);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.062,.032)*(.55+.8*b.b),q*.85);}
  else if(vK.x>1.5){float g=smoothstep(.5-.2*d,.9,a.g*.5+b.r*.5);diffuseColor.rgb*=(1.-g*(.3+.35*d))*(.92+.16*b.b);}
  else{float g=smoothstep(.5,1.,texture2D(uNz,vec2(vM.x/21.,vM.y/110.)).b*.6+a.r*.4);diffuseColor.rgb*=1.-g*(.1+.3*d);}}`)
  };
  mat.customProgramCacheKey = () => 'roofs';
  const clip = (P, ax, at, keep) => { const o = [], s = keep ? 1 : -1; for (let i = 0; i < P.length; i++) { const A = P[i], B = P[(i + 1) % P.length], a = (A[ax] - at) * s, b = (B[ax] - at) * s; if (a >= 0) o.push(A); if (a > 0 && b < 0 || a < 0 && b > 0) { const t = a / (a - b); o.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]) } } return o };
  /* 把屋頂輪廓切成一塊塊：回傳 [世界座標點, 色, 髒, 鏽, 方向]。idx＝NEAR1K.B 的順序，原點＝該棟第一點 */
  const panels = (f, idx, org) => {
    const q = D.B[idx], a = q[0] * Math.PI / 1800, c = Math.cos(a), s = Math.sin(a), O = [org[0] * c + org[1] * s, -org[0] * s + org[1] * c], P = [], out = []; for (let i = 0; i < f.length; i += 2) P.push([f[i] * c + f[i + 1] * s, -f[i] * s + f[i + 1] * c]); let k = 1;
    const go = R => { const v = q[k++]; if (v < 0) { const n = -v - 1; if (R.length > 2) out.push({ uv: R, xz: R.map(([u, w]) => [u * c - w * s, u * s + w * c]), c: PC[n / 100 | 0], d: (n / 10 | 0) % 10 / 9, r: n % 10 / 9 }); return } const t = q[k++] / 10 + O[v]; go(clip(R, v, t, 0)); go(clip(R, v, t, 1)) }; go(P); return out
  };
  const mesh = a => { if (!a[0].length) return null; const g = new T.BufferGeometry(); [['position', 0, 3], ['normal', 1, 3], ['aU', 2, 2], ['color', 3, 3], ['aK', 4, 3]].forEach(([n, i, k]) => g.setAttribute(n, new T.Float32BufferAttribute(a[i], k))); const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m };
  /* 樓頂雜物：每種一個合併好的小模型，一次畫完。place(x,z) 回傳要放進哪個群組 */
  const items = (place, dim) => {
    const C = h => lin(h).multiplyScalar(.75), part = (g, c, x, y, z, o = {}) => { g = g.index ? g.toNonIndexed() : g; if (o.rx) g.rotateX(o.rx); if (o.rz) g.rotateZ(o.rz); g.translate(x, y, z); return [g, C(c)] }, box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10, open) => new T.CylinderGeometry(a, b, h, n, 1, open);
    const join = L => { const p = [], n = [], c = []; for (const [g, k] of L) { p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++)c.push(k.r, k.g, k.b) } const g = new T.BufferGeometry();[['position', p], ['normal', n], ['color', c]].forEach(([k, v]) => g.setAttribute(k, new T.Float32BufferAttribute(v, 3))); return g };
    const tank = [part(cyl(.55, .55, 1.35, 9, true), '#b9c0c4', 0, 1.35, 0), part(cyl(.1, .55, .22, 9, true), '#ccd2d5', 0, 2.13, 0), part(cyl(.57, .57, .06, 9, true), '#8f979b', 0, 1.35, 0), part(box(1.1, .07, 1.1), '#7a6a5c', 0, .64, 0), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => part(cyl(.05, .05, .62, 4, true), '#7a6a5c', a * .48, .3, b * .48))];
    const tankF = [part(cyl(.55, .55, 1.7, 6, true), '#b9c0c4', 0, 1.2, 0), part(cyl(.05, .55, .2, 6, true), '#ccd2d5', 0, 2.13, 0)];   // 300 m 外的水塔用簡化版
    const loft = [part(box(3.2, .12, 2), '#6f6250', 0, .75, 0), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => part(box(.1, .75, .1), '#5f5344', a * 1.45, .37, b * .9)), part(box(3.1, 1.5, .08), '#8c7a5e', 0, 1.55, -.9), part(box(.08, 1.5, 1.9), '#7f8d86', -1.5, 1.55, 0), part(box(.08, 1.5, 1.9), '#7f8d86', 1.5, 1.55, 0), part(box(1.4, 1.5, .08), '#93a39a', -.8, 1.55, .9), ...[.1, .4, .7, 1, 1.3].map(x => part(box(.04, 1.5, .04), '#c9c4b6', x, 1.55, .9)), part(box(1.5, .05, .5), '#a08a66', .75, .85, 1.15), part(box(3.6, .08, 2.6), '#5f8f86', 0, 2.4, 0, { rx: .12 })];
    const ac = [part(box(.85, .65, .35), '#dcdcd4', 0, .5, 0), part(cyl(.24, .24, .03, 8), '#6d7072', -.12, .5, .19, { rx: Math.PI / 2 }), part(box(.8, .16, .3), '#6a6a66', 0, .08, 0)];
    const pots = [part(box(1.3, .3, .4), '#a56a4c', 0, .15, 0), ...[-.42, 0, .42].map((x, i) => part(new T.IcosahedronGeometry(.3, 0), ['#4f7a3a', '#64893f', '#41693a'][i], x, .48, 0))];
    const shed = [part(box(2.2, 1.9, 1.5), '#b9b5a5', 0, .95, 0), part(box(2.45, .06, 1.8), '#7c9a94', 0, 1.98, 0, { rx: .08 }), part(box(.7, 1.6, .05), '#7d6f60', .4, .8, .76)];
    const rack = [...[-1, 1].map(x => part(box(.05, 1.9, .05), '#b8bcbe', x, .95, 0)), part(box(2.1, .04, .04), '#b8bcbe', 0, 1.85, 0), ...[['#d8d4cc', -.6], ['#7f94b0', -.1], ['#c98f86', .45]].map(([c, x]) => part(box(.42, .75, .04), c, x, 1.45, 0))];
    const G = [tank, tankF, loft, ac, pots, shed, rack].map(join), m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), o = new T.Object3D(), by = new Map(); dim(m, .42);
    for (const t of D.T) { const g = place(t[1] / 10, t[2] / 10); if (!g) continue; const k = t[0] > 1 ? t[0] : Math.hypot(t[1], t[2]) > 3000 ? 1 : 0; if (!by.has(g)) by.set(g, {}); (by.get(g)[k] = by.get(g)[k] || []).push(t) }
    for (const [g, s] of by) for (const k in s) { const M = new T.InstancedMesh(G[k], m, s[k].length); s[k].forEach((t, i) => { o.position.set(t[1] / 10, t[3] / 10, t[2] / 10); o.rotation.y = -t[4] * Math.PI / 180; o.scale.setScalar(t[5] / 100); o.updateMatrix(); M.setMatrixAt(i, o.matrix) }); M.frustumCulled = false; M.castShadow = false; M.receiveShadow = true; g.add(M) }
  };
  return { mat, panels, mesh, items }
})();
