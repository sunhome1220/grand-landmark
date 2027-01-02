/* ---------- 萬華四處老屋：剝皮寮、萬華林宅（星巴克）、慈惠醫院、金義合行（Sean 2026/12/30：「其他兩間也補一下歷史變化」「金義合行也要」） ----------
   做法照艋舺謝宅：同一份建模給兩個場景用。era(起, 迄, fn) 裡的東西只在那段年份出現（迄 = 0 表示一直留到今天）；
   今天的場景只畫還留著的，歷史場景（js/gy-oldhouses.js）全部都畫，由著色器依年代開關。
   這支放共用零件、周邊方塊讓開的範圍、今天的場景；各處的建模在 js/oldhouses-a.js（林宅、金義合行）和 js/oldhouses-b.js（慈惠醫院、剝皮寮）。
   平面輪廓與高度：內政部國土測繪中心三維建物 LoD1；屋頂走向照國土測繪中心空拍圖。照片只拿來對照，沒有放進頁面 */
const OLDH = (() => {
  const SITE = {}, hx = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, new T.Color(v).convertSRGBToLinear()]));
  const Q = hx({ bk: '#b26a50', g2: '#a9b8ba', b2: '#9a5843', bo: '#8d6252', rd: '#b96350', cr: '#d9cfc0', co: '#b3aa9b', wh: '#d8d1c2', st: '#a8a297', s2: '#8b867c', dk: '#282522', gl: '#3e4b52', wd: '#5b2a22', w2: '#6d4c38', tk: '#3d4042', t2: '#4a4d4f', to: '#b4563a', tp: '#a24a33', ta: '#7a4c40', tb: '#6b443a', gy: '#8f9490', ir: '#9aa09e', i2: '#7f8785', gn: '#2f8f74', ng: '#4d8a5c', yl: '#ab8c5b', bn: '#8d9a78', pv: '#a79d8e', gr: '#5f7f43', sg: '#0f6b4a', bm: '#a98a4f', rb: '#c03a2b' });
  /* 決定性的雜湊：同一間房子在各年代、各場景長得一樣 */
  const hash = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v) };

  /* ---------- 建模環境：B＝目前的批次；era 決定要不要畫 ---------- */
  function ctx({ B, era, ox, oz, hist }) {
    const D = { B, era, hist, Q, hash, signs: [], E: () => [0, 0] };
    const P = D.P = (x, y, z) => [x - ox, y, z - oz], q3 = (p, y) => P(p[0], y, p[1]);
    D.glow = (g, fn) => { const o = B.g; B.g = g; fn(); B.g = o };
    /* 牆面：t 沿牆（公尺）、v 往外；(cx,cz) 是房子內側的一點 */
    D.wall = (a, b, c) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, s = (-uz) * (a[0] - c[0]) + ux * (a[1] - c[1]) < 0 ? -1 : 1; return Object.assign((t, y, v) => P(a[0] + ux * t - uz * s * v, y, a[1] + uz * t + ux * s * v), { L }) };
    D.poly = (p, y, col) => { for (const t of T.ShapeUtils.triangulateShape(p.map(v => new T.Vector2(...v)), [])) B.tri(...t.map(i => q3(p[i], y)), col) };
    D.prism = (p, y0, y1, col, top) => { p.forEach((a, i) => { const b = p[(i + 1) % p.length]; B.quad(q3(a, y0), q3(b, y0), q3(b, y1), q3(a, y1), col) }); D.poly(p, y1, top || col); if (y0 > 1) D.poly(p, y0, col) };
    D.cyl = (f, u, v, y, r0, r1, h, col, n = 8) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, p = (t, r, k) => f(u + Math.cos(t) * r, y + k, v + Math.sin(t) * r); B.quad(p(a, r0, 0), p(b, r0, 0), p(b, r1, h), p(a, r1, h), col); if (r1 > .02) B.tri(p(a, r1, h), p(b, r1, h), f(u, y + h, v), col) } };
    D.ball = (f, u, v, y, r, col) => { for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + k * Math.PI / 4, b = a + Math.PI / 4; D.cyl(f, u, v, y + r + Math.sin(a) * r, Math.cos(a) * r + .001, Math.cos(b) * r + .001, (Math.sin(b) - Math.sin(a)) * r, col, 8) } };
    /* 貼在牆上的圓片 */
    D.disc = (f, u, y, v, r, col, a0 = 0, a1 = 6.2832, n = 20) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; B.tri(f(u, y, v), f(u + Math.cos(a) * r, y + Math.sin(a) * r, v), f(u + Math.cos(b) * r, y + Math.sin(b) * r, v), col) } };
    /* 窗：石框、玻璃、窗櫺；arch＝圓拱頂 */
    D.win = (f, t, y, w, h, { v = 0, arch = 0, fr = Q.st, gl = Q.gl, mu = Q.wd, nx = 1, ny = 2, g = 0, fw = .13, hood = 0, sill = 1 } = {}) => {
      const r = w / 2, yt = y + h - (arch ? r * .75 : 0), z = v + .07;
      if (fw) { B.box(f, t, v + .03, y - fw, w + fw * 2, .06, yt - y + fw + (arch ? 0 : fw), fr); if (arch) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI, b = (i + 1) / 8 * Math.PI, R = r + fw; B.tri(f(t, yt, v + .06), f(t + Math.cos(a) * R, yt + Math.sin(a) * (r * .75 + fw), v + .06), f(t + Math.cos(b) * R, yt + Math.sin(b) * (r * .75 + fw), v + .06), fr) } }
      D.glow(g, () => { B.quad(f(t - r, y, z), f(t + r, y, z), f(t + r, yt, z), f(t - r, yt, z), gl); if (arch) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI, b = (i + 1) / 8 * Math.PI; B.tri(f(t, yt, z), f(t + Math.cos(a) * r, yt + Math.sin(a) * r * .75, z), f(t + Math.cos(b) * r, yt + Math.sin(b) * r * .75, z), gl) } });
      for (let i = 0; i <= nx + 1; i++) B.box(f, t - r + w * i / (nx + 1), z + .03, y, .06, .06, yt - y, mu); for (let j = 1; j <= ny; j++) B.box(f, t, z + .03, y + (yt - y) * j / (ny + (arch ? 0 : 1)), w, .06, .05, mu);
      if (sill) B.box(f, t, v + .1, y - .16, w + .3, .22, .12, fr); if (hood) B.box(f, t, v + .16, y + h + .06, w + .4, .32, .14, fr)
    };
    /* 欄杆：上下橫條＋直柱；dia＝實心矮牆上的菱形鏤空 */
    D.rail = (f, a, b, v, y, h, col, { n = Math.round((b - a) / .32), dia = 0, d = .22, dk = Q.dk } = {}) => { const m = (a + b) / 2, L = b - a; if (dia) { B.box(f, m, v, y, L, d, h, col); B.box(f, m, v, y + h - .1, L + .1, d + .12, .1, col); for (let i = 0; i < n; i++) { const t = a + L * (i + .5) / n, z = v + d / 2 + .02; if (dia === 2) B.quad(f(t, y + .16, z), f(t + .09, y + h / 2, z), f(t, y + h - .18, z), f(t - .09, y + h / 2, z), dk); else B.quad(f(t - .06, y + .16, z), f(t + .06, y + .16, z), f(t + .06, y + h - .18, z), f(t - .06, y + h - .18, z), dk) } } else { B.box(f, m, v, y, L, d, .12, col); B.box(f, m, v, y + h - .14, L, d + .06, .14, col); for (let i = 0; i <= n; i++) B.box(f, a + L * i / n, v, y + .1, .12, .12, h - .2, col) } };
    /* 四邊形平面：a→b 前緣、c 在 b 後面、d 在 a 後面；回傳 (s,t) → [x,z] */
    D.patch = (a, b, c, d) => (s, t) => [0, 1].map(i => (a[i] * (1 - s) + b[i] * s) * (1 - t) + (d[i] * (1 - s) + c[i] * s) * t);
    /* 兩坡瓦頂：屋脊和前緣平行 */
    D.gable = (g, ye, yr, c1, c2, wall, { ov = .06, os = 0, k = 3, tr = .5 } = {}) => { const f = (s, t, y) => q3(g(s, t), y), dk = c1.clone().multiplyScalar(.82); for (let i = 0; i < k; i++) { const s0 = -os + (1 + 2 * os) * i / k, s1 = -os + (1 + 2 * os) * (i + 1) / k; B.quad(f(s0, -ov, ye), f(s1, -ov, ye), f(s1, tr, yr), f(s0, tr, yr), i & 1 ? dk : c1); B.quad(f(s0, 1 + ov, ye), f(s1, 1 + ov, ye), f(s1, tr, yr), f(s0, tr, yr), i & 1 ? c2.clone().multiplyScalar(.85) : c2) } for (const s of [0, 1]) B.tri(f(s, 0, ye), f(s, 1, ye), f(s, tr, yr - .05), wall); const a = g(-os, tr), b = g(1 + os, tr), w = D.wall(a, b, g(.5, 1)); B.box(w, w.L / 2, 0, yr - .12, w.L, .3, .3, dk) };
    /* 歇山頂：下半四坡、上半兩坡 */
    D.irimoya = (g, ye, yr, col, wall, o = .1) => { const f = (s, t, y) => q3(g(s, t), y), i = .2, m = ye + (yr - ye) * .45, dk = col.clone().multiplyScalar(.8), R = [[-o, -o], [1 + o, -o], [1 + o, 1 + o], [-o, 1 + o]], N = [[i, i], [1 - i, i], [1 - i, 1 - i], [i, 1 - i]]; for (let e = 0; e < 4; e++) { const j = (e + 1) % 4; B.quad(f(...R[e], ye + .12), f(...R[j], ye + .12), f(...N[j], m), f(...N[e], m), e & 1 ? dk : col); B.quad(f(...R[e], ye - .1), f(...R[j], ye - .1), f(...R[j], ye + .12), f(...R[e], ye + .12), dk) } const p = R.map(r => g(...r)); D.poly(p, ye - .1, wall); D.gable((s, t) => g(i + (1 - 2 * i) * s, i + (1 - 2 * i) * t), m, yr, col, dk, wall, { ov: .1, os: .05 }) };
    /* 細桿、鷹架 */
    D.bar = (p, q, w, col) => { const d = q.map((v, i) => v - p[i]), L = Math.hypot(...d), up = Math.abs(d[1]) > L * .9, a = up ? [w, 0, 0] : [0, w, 0], h = Math.hypot(d[0], d[2]) || 1, b = up ? [0, 0, w] : [-d[2] / h * w, 0, d[0] / h * w], c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => r => r.map((v, k) => v + a[k] * i + b[k] * j)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; B.quad(c[i](p), c[j](p), c[j](q), c[i](q), col) } };
    D.scaffold = (f, h, { a = 0, b = f.L, net = Q.ng, col = Q.ir, v = 1.1, skip = 3 } = {}) => { const n = Math.max(2, Math.round((b - a) / 2)), w = (b - a) / n, m = Math.max(1, Math.round(h / 1.9)), s = h / m; for (let i = 0; i <= n; i++) for (const z of [.35, v]) D.bar(f(a + i * w, 0, z), f(a + i * w, h + .8, z), .04, col); for (let j = 1; j <= m; j++) { D.bar(f(a, j * s, v), f(b, j * s, v), .035, col); B.box(f, (a + b) / 2, (v + .35) / 2, j * s - .05, b - a, v - .35, .05, Q.i2) } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if ((i * 2 + j) % skip) { const t = a + i * w; B.quad(f(t, j * s, v + .06), f(t + w, j * s, v + .06), f(t + w, j * s + s, v + .06), f(t, j * s + s, v + .06), (i + j) & 1 ? net : net.clone().multiplyScalar(.9)) } else D.bar(f(a + i * w, j * s, v), f(a + i * w + w, j * s + s, v), .03, col) };
    /* 招牌：字先記下來，最後排進同一張貼圖。讀的方向自動對著牆外；rev＝老招牌由右往左寫 */
    D.sign = (s, f, u0, u1, y0, y1, v, bg, fg, { vert = 0, lit = 0, rev = 0, two = 0, kai = 0 } = {}) => { if (!D.active()) return; const a = f(0, 0, 0), b = f(1, 0, 0), n = f(0, 0, 1), k = (b[0] - a[0]) * (n[2] - a[2]) - (b[2] - a[2]) * (n[0] - a[0]); if (k < 0) [u0, u1] = [u1, u0]; const put = (p, q, z) => D.signs.push({ s: rev && !vert ? [...s].reverse().join('') : s, bg, fg, vert, lit, kai, E: D.E(), P: [f(p, y0, z), f(q, y0, z), f(q, y1, z), f(p, y1, z)] }); put(u0, u1, v); if (two) put(u1, u0, v - two) };
    D.active = () => true; return D
  }
  /* 招牌貼圖：每個字 64 px，一列一列排 */
  function atlas(list) {
    const S = 64, W = 1024, m = new Map(); let x = 0, y = 0, h = 0; const C = [];
    for (const q of [...list].sort((a, b) => b.vert - a.vert || b.s.length * b.vert - a.s.length * a.vert)) { const k = [q.s, q.bg, q.fg, q.vert, q.kai].join('|'); let c = m.get(k); if (!c) { const n = [...q.s].length, w = q.vert ? S : S * n, t = q.vert ? S * n : S; if (x + w > W) { x = 0; y += h; h = 0 } c = { q, x, y, w, t }; x += w; h = Math.max(h, t); m.set(k, c); C.push(c) } q.c = c }
    let H = 64; while (H < y + h) H *= 2; const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = W; cv.height = H;
    for (const { q, x, y, w, t } of C) { g.fillStyle = q.bg; g.fillRect(x, y, w, t); g.fillStyle = q.fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${S * .74}px ${q.kai ? '"BiauKai","DFKai-SB","Kaiti TC","STKaiti",' : ''}"Noto Serif TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",serif`;[...q.s].forEach((c, i) => g.fillText(c, x + (q.vert ? S / 2 : S * (i + .5)), y + (q.vert ? S * (i + .5) : S / 2) + 2)) }
    const map = new T.CanvasTexture(cv); map.encoding = T.sRGBEncoding; map.anisotropy = 8; const pos = [], uv = [], E = [], I = [];
    for (const { P, c, E: e, lit } of list) { const n = pos.length / 3, a = (c.x + 1) / W, b = (c.x + c.w - 1) / W, d = 1 - (c.y + c.t - 1) / H, t = 1 - (c.y + 1) / H; P.forEach((p, i) => { pos.push(...p); uv.push(i === 1 || i === 2 ? b : a, i > 1 ? t : d); E.push(e[0], e[1], lit * .16) }); I.push(n, n + 1, n + 2, n, n + 2, n + 3) }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setAttribute('aE', new T.Float32BufferAttribute(E, 3)); G.setIndex(I); G.computeVertexNormals(); return { G, map }
  }

  /* ---------- 周邊讓開：這五處的原方塊、隨機街屋、樹不要重疊（含老松國小 U 型校舍與中央草地操場） ---------- */
  const BP = [2512, -320, 2547, -317.5, 2560, -306, 2600, -305, 2632, -300, 2642, -296.5, 2650, -288, 2648.5, -260, 2512, -260], CI = [2568.5, -665.2, 2566.6, -655.4, 2570.5, -649.7, 2577.2, -648.5, 2579.7, -662.3, 2578.8, -662.5, 2578.9, -663.4], CI2 = [2583.4, -661.5, 2583.3, -660.7, 2580.2, -661.2, 2577.7, -648.4, 2586.5, -646.9, 2588.5, -660.6];
  const LS = [2530, -312, 2550, -425, 2717, -391, 2696, -308];
  const RH = [2988, -894, 3060, -894, 3060, -838, 2988, -838];
  const FAR = [[2202, 84], [2486, 5], [2485, 5], [2478, 6], [2493, 7]], inP = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c };
  const laosongTree = (x, z) => inP(LS, x, z) || inP(RH, x, z);
  /* old：主頁的城市輪廓（x,z＝中心）；own：data/citywh.js 的一塊（歷史場景用；主頁的慈惠醫院那兩塊由 js/zushi.js 排除） */
  const old = (x, z) => HGJ.far(x, z) || FAR.some(p => p[0] === x && p[1] === z) || inP(BP, x, z) || inP(LS, x, z) || inP(RH, x, z), own = b => { const [x, z] = JNF.cent(b.slice(2)); return inP(BP, x, z) || inP(LS, x, z) || inP(RH, x, z) || b[2] === CI[0] && b[3] === CI[1] || b[2] === CI2[0] && b[3] === CI2[1] };
  /* 歷史場景的隨機房子和樹：回傳這塊地開始由這裡畫的年份，不在範圍內就是 0（主頁座標，m＝多讓幾公尺） */
  const ZONE = [[2512, 2650, -321, -259, 1799], [2530, 2718, -426, -311, 1896], [2986, 3062, -896, -836, 1908], [2566, 2588, -666, -646, 1860], [2187, 2213, 75, 93, 1870], [2470, 2502, -4, 17, 1880], [3000, 3108, -720, -576, 1900]], since = (x, z, m = 0) => { const q = ZONE.find(q => x > q[0] - m && x < q[1] + m && z > q[2] - m && z < q[3] + m); return q ? q[4] : 0 };

  /* ---------- 今天的場景 ---------- */
  const now = new T.Group(); now.name = 'oldhouses';   /* 時間軸打開時關掉，改由 js/gy-oldhouses.js 的同一份模型畫，1981–2026 淡接時年代才對 */
  function build() {
    for (const [k, s] of Object.entries(SITE)) {
      const grp = new T.Group(), Z = ZHONGHE.group(s.c[0], s.c[1], grp), GK = { pos: [], nor: [], col: [] }, day = XIE.kit(Z.K.o).B, lit = XIE.kit(GK).B; let on = true;
      const B = { g: 0, tri(...a) { if (on) (this.g > .3 ? lit : day).tri(...a) }, quad(...a) { if (on) (this.g > .3 ? lit : day).quad(...a) }, box(...a) { if (on) (this.g > .3 ? lit : day).box(...a) } };
      const D = ctx({ B, ox: 0, oz: 0, hist: false, era: (a, b, fn) => { if (b && b <= 2026) return; const o = on; on = true; fn(); on = o } }); D.active = () => on;
      s.draw(D); Z.done();
      if (GK.pos.length) { const G = new T.BufferGeometry(); for (const [n, v] of [['position', GK.pos], ['normal', GK.nor], ['color', GK.col]]) G.setAttribute(n, new T.Float32BufferAttribute(v, 3)); const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, emissive: 0xffb865, emissiveIntensity: 0, side: T.DoubleSide }); nightMats.push({ get emissiveIntensity() { return m.emissiveIntensity / .55 }, set emissiveIntensity(v) { m.emissiveIntensity = v * .55 } }); const o = new T.Mesh(G, m); o.receiveShadow = true; grp.add(o) }
      if (D.signs.length) { const { G, map } = atlas(D.signs); const m = new T.MeshStandardMaterial({ map, roughness: .7, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 }); nightMats.push({ get emissiveIntensity() { return m.emissiveIntensity / .5 }, set emissiveIntensity(v) { m.emissiveIntensity = v * .5 } }); grp.add(new T.Mesh(G, m)) }
      grp.name = 'oldh-' + k; grp.traverse(o => { o.userData.mix = true }); now.add(grp); LMK.push(s.lmk, ...(s.more || []))
    }
    HGJWALL.add([now], 0, 0, [0, 9]); S.add(now)
  }
  return { SITE, Q, hx, hash, ctx, atlas, old, own, since, laosongTree, CI, CI2, now, build }
})();
