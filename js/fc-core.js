/* ---------- 台北城時間軸（Sean 2026/12/28：「想要繼續弄台北城」）：1875 築城前 → 1884 竣工 → 1895 → 1909 三線路 → 今天 ----------
   這支放年代、座標、城牆、護城河、城門。網格工具沿用 js/gy-core.js、廟宇沿用 js/gy-temple.js；由 js/timeline.js 第一次進入時載入。
   座標：原點＝城的中心（主頁 3685,-792），x 東、z 南。城牆座標系 FC.w(u,y,v)：u 沿南北牆往東、v 沿東西牆往南。
   史實：1882 年開工、1884 年竣工；高 1 丈 5 尺（約 4.8 m）、連垛牆 1 丈 8 尺、頂寬 1 丈 2 尺（約 3.8 m）、周長 1506 丈；牆外有護城河；1900 年起先拆西門與部分城牆，1904 年底拆完；1909 年三線路完成；1966 年東、南、小南門城樓改成北方宮殿式綠琉璃瓦。
   位置依據：北、東、南、小南門用現存位置（OSM 輪廓）。南牆角度由南門與小南門兩點量出，為 15.87°（文獻寫 13° 或 16°）；東牆過東門、北牆過北門，南北 1,245 m（文獻 1,236）；西牆由文獻的北牆長 1,020 m 推回，落在今中華路上，西門取它和衡陽路的交點。
   示意：城門各部尺寸、甕城大小、護城河寬度與離牆距離、角樓樣式（沒有找到實測圖） */
const FC = { OX: 3685, OZ: -792, YR: [1875, 1884, 1895, 1909, 2026], uE: { value: 0, w: { value: 0 }, r: { value: 0 } }, H: GY.H, root: new T.Group(), today: new T.Group(), A: 15.87 * Math.PI / 180, HU: 508.5, HV: 622.5 };
FC.root.position.set(FC.OX, 0, FC.OZ); FC.today.position.copy(FC.root.position); FC.H.add(FC.root); GY.kit(FC);
FC.e = y => { if (y > 2027) return Math.min(5, 4 + (y - 2027) / 9); const q = FC.YR; if (y <= q[0]) return (y - q[0]) / 40; /* 1875 以前是負的：貴陽街看到 1709 時，城這邊也要跟著回到更早 */ for (let i = 0; i < 4; i++) if (y <= q[i + 1]) return i + (y - q[i]) / (q[i + 1] - q[i]); return 4 };
FC.year = e => { if (e > 4) return 2027 + (e - 4) * 9; const q = FC.YR, i = Math.min(3, Math.max(0, Math.floor(e))); return e < 0 ? q[0] + e * 40 : q[i] + (q[i + 1] - q[i]) * (e - i) };
/* 從某年開始蓋、到某年開始拆 */
FC.E = (a, b) => [a == null ? -9 : FC.e(a) + GY.RAMP, b == null ? 9 : FC.e(b)];
/* 短時間內出現或消失的東西：消失值加 40，著色器改用約 1.5 年的過渡（js/gy-core.js GY.patch），到那一年剛好拆完 */
FC.F = (a, b) => [FC.e(a), (b ? FC.e(b) - .012 : 9) + 40];
/* 極短階段緊密切換（北門廣場拆引道／施工／完工四階段）：消失值加 80，rp=rq=0.002 */
FC.S = (a, b) => [FC.e(a), (b ? FC.e(b) : 9) + 80];
FC.w = GY.frame(0, 0, FC.A);
/* 某點（主頁座標）離城牆多遠，牆內為負 */
FC.off = (X, Z) => { const x = X - FC.OX, z = Z - FC.OZ, c = Math.cos(FC.A), s = Math.sin(FC.A); return Math.max(Math.abs(x * c + z * s) - FC.HU, Math.abs(-x * s + z * c) - FC.HV) };
/* 城門：u,v＝城牆座標；face＝城外方向（城牆座標系的角度）；k＝樣式 */
FC.GATES = [
  { n: '北門（承恩門）', u: -382, v: -622.5, face: 0, k: 'fort', w: 15, d: 11.6, bar: true },
  { n: '東門（景福門）', u: 508.5, v: 131, face: 1, k: 'fort', w: 15.5, d: 12, bar: true, re: true, reBig: true, pl: '景福門' },
  { n: '南門（麗正門）', u: 370, v: 622.5, face: 2, k: 'grand', w: 18, d: 13, re: true, reBig: true, pl: '麗正門' },
  { n: '小南門（重熙門）', u: -358, v: 622.5, face: 2, k: 'open', w: 13.5, d: 12.2, re: true, reBig: false, pl: '重熙門' },
  { n: '西門（寶成門）', u: -508.5, v: 52.5, face: 3, k: 'grand', w: 17, d: 12.5, gone: true, pl: '寶成門' }];

/* 平的面一律朝上：全頁防閃爍規則會把背面往後推，遠看時貼地的路和田會被地面蓋掉 */
FC.Batch = class extends GY.Batch {
  put(P, col) { const [a, b, c] = P, ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2], ny = ez * fx - ex * fz; super.put(ny < 0 && Math.abs(ny) > 4 * Math.hypot(ey * fz - ez * fy, ex * fy - ey * fx) ? [...P].reverse() : P, col) }
};
/* 四面牆：side 0 北 1 東 2 南 3 西；t 沿牆、o 往城外 */
FC.SD = ((U, V) => [[0, -V, 1, 0, 0, -1, U], [U, 0, 0, 1, 1, 0, V], [0, V, -1, 0, 0, 1, U], [-U, 0, 0, -1, -1, 0, V]])(FC.HU, FC.HV);
FC.side = s => { const [cu, cv, tu, tv, ou, ov] = FC.SD[s]; return (t, y, o) => FC.w(cu + tu * t + ou * o, y, cv + tv * t + ov * o) };
FC.gt = g => { const [cu, cv, tu, tv] = FC.SD[g.face]; return (g.u - cu) * tu + (g.v - cv) * tv };
FC.walls = () => {
  const B = new FC.Batch(), G = new FC.Batch(), GRZ = new FC.Batch(), W = new FC.Batch(), C = GY.col, r = GY.rand(1884), U = FC.HU, V = FC.HV, w = FC.w, ST = ['#a7a194', '#9c968a', '#b0aa9c', '#a29b8c'].map(C), TOP = C('#b9b1a0'), WA = C('#5f7f78'), MUD = C('#8f7d5c');
  const SD = FC.SD;
  /* 拆除先後：西牆最早（1900），接著北、南，東牆最後，1904 年底拆完 */
  const OUT = [1901, 1902.4, 1901.8, 1900], mer = [];
  for (let s = 0; s < 4; s++) {
    const f = FC.side(s), L = SD[s][6], gs = FC.GATES.filter(g => g.face === s).map(g => [FC.gt(g) - g.w / 2 + .3, FC.gt(g) + g.w / 2 - .3]).sort((a, b) => a[0] - b[0]), cuts = [-L - 1.9, ...gs.flat(), L + 1.9];
    for (let c = 0; c < cuts.length; c += 2) { const a = cuts[c], b = cuts[c + 1], n = Math.max(1, Math.round((b - a) / 13)); for (let i = 0; i < n; i++) {
      const t0 = a + (b - a) * i / n, t1 = a + (b - a) * (i + 1) / n, q = r() * .1, ws = 1882.3 + (s + (t0 + L) / (2 * L)) / 4 * 1.15 + q, E = [GY.on(FC, ws + .5), FC.e(OUT[s]) + (t0 + L) / (2 * L) * .1 + r() * .05]; B.E = E; const up = GY.raising(FC, B, ws, ws + .5, { down: .3 });   /* 1882/3 動工、1884 竣工：從北牆起一段一段往上砌（先後是推估） */ const c1 = GY.pick(r, ST), c2 = GY.pick(r, ST);
      B.quad(f(t0, 0, 2.35), f(t1, 0, 2.35), f(t1, 2.4, 2.12), f(t0, 2.4, 2.12), c1);
      B.quad(f(t0, 2.4, 2.12), f(t1, 2.4, 2.12), f(t1, 5.1, 1.9), f(t0, 5.1, 1.9), c2);
      B.quad(f(t0, 0, -2.35), f(t1, 0, -2.35), f(t1, 5.55, -1.9), f(t0, 5.55, -1.9), GY.pick(r, ST));
      B.quad(f(t0, 4.8, -1.48), f(t1, 4.8, -1.48), f(t1, 4.8, 1.45), f(t0, 4.8, 1.45), TOP);
      B.quad(f(t0, 5.55, -1.9), f(t1, 5.55, -1.9), f(t1, 5.55, -1.48), f(t0, 5.55, -1.48), c2);
      B.quad(f(t0, 4.8, -1.48), f(t1, 4.8, -1.48), f(t1, 5.55, -1.48), f(t0, 5.55, -1.48), c1);
      B.quad(f(t0, 5.1, 1.9), f(t1, 5.1, 1.9), f(t1, 5.1, 1.45), f(t0, 5.1, 1.45), c1);
      B.quad(f(t0, 4.8, 1.45), f(t1, 4.8, 1.45), f(t1, 5.1, 1.45), f(t0, 5.1, 1.45), c1);
      if (i === 0) { B.quad(f(t0, 0, 2.35), f(t0, 0, -2.35), f(t0, 4.8, -1.9), f(t0, 5.1, 1.9), c1); B.quad(f(t0, 4.8, -1.9), f(t0, 4.8, -1.48), f(t0, 5.55, -1.48), f(t0, 5.55, -1.9), c2) }
      if (i === n - 1) { B.quad(f(t1, 0, 2.35), f(t1, 0, -2.35), f(t1, 4.8, -1.9), f(t1, 5.1, 1.9), c1); B.quad(f(t1, 4.8, -1.9), f(t1, 4.8, -1.48), f(t1, 5.55, -1.48), f(t1, 5.55, -1.9), c2) }
      const m = Math.round((t1 - t0) / 2.6); for (let k = 0; k < m; k++) { const p = f(t0 + (t1 - t0) * (k + .5) / m, 0, 1.68); mer.push({ x: p[0], z: p[2], a: -(FC.A + s * Math.PI / 2), s: 1, E: [E[0], E[1] + 80] }) }
      up();
    } }
    /* 護城河：依史圖呈現寬窄變化（北、西較寬約 11.5–12 m，東、南約 8–8.5 m），橋口與轉角平滑銜接；中央略深水色 */
    W.E = [FC.e(1882.4 + s * .25) + .14, FC.e(1903) + .02 * s]; {
      const MO = [[29.5, 41.5], [30.2, 38.2], [30.2, 38.5], [29.5, 41.0]][s];
      const WA2 = C('#4b6d68');
      const bTs = FC.GATES.filter(g => g.face === s).map(g => FC.gt(g) + (g.bar ? 23 : 0));
      const moatEdge = t => {
        const nb = bTs.reduce((m, bt) => Math.max(m, Math.max(0, 1 - Math.abs(t - bt) / 22)), 0);
        const nc = Math.max(0, 1 - Math.max(0, L - Math.abs(t)) / 24);
        const bl = Math.max(nb, nc * .6);
        const wave = (Math.sin(t * .017 + s * 2.1) * 1.3 + Math.sin(t * .041 + s) * .6) * (1 - nb) * (1 - nc);
        return [MO[0] * (1 - bl) + 30 * bl, (MO[1] + wave) * (1 - bl) + 39 * bl];
      };
      const x = L + 40;
      for (let i = 0; i < 60; i++) {
        const t0 = -x + 2 * x * i / 60, t1 = -x + 2 * x * (i + 1) / 60;
        const [a0, a1] = moatEdge(t0), [b0, b1] = moatEdge(t1);
        const k = (v, o) => Math.max(-L - o, Math.min(L + o, v));
        W.quad(f(k(t0, a0 - 2.2), .05, a0 - 2.2), f(k(t1, b0 - 2.2), .05, b0 - 2.2), f(k(t1, b1 + 2.2), .05, b1 + 2.2), f(k(t0, a1 + 2.2), .05, a1 + 2.2), MUD);
        W.quad(f(k(t0, a0), .1, a0), f(k(t1, b0), .1, b0), f(k(t1, b1), .1, b1), f(k(t0, a1), .1, a1), WA);
        W.quad(f(k(t0, a0 + 1.8), .11, a0 + 1.8), f(k(t1, b0 + 1.8), .11, b0 + 1.8), f(k(t1, b1 - 1.8), .11, b1 - 1.8), f(k(t0, a1 - 1.8), .11, a1 - 1.8), WA2);
      }
    }
    const RD = C('#b39d78'), FLG = C('#a59d8d'), CT = C('#b8ae9c');
    const road = (fn, pts, wd, y, col) => {
      const hw = wd / 2;
      for (let i = 0; i < pts.length - 1; i++) {
        const [u0, v0] = pts[i], [u1, v1] = pts[i + 1], du = u1 - u0, dv = v1 - v0, len = Math.hypot(du, dv) || 1;
        const nu = -dv / len * hw, nv = du / len * hw;
        fn && B.quad(fn(u0 - nu, y, v0 - nv), fn(u0 + nu, y, v0 + nv), fn(u1 + nu, y, v1 + nv), fn(u1 - nu, y, v1 - nv), col);
        if (i > 0) B.cyl(fn, u0, v0, y - .03, hw, hw, .035, col, 8);
      }
    };
    for (const g of FC.GATES) if (g.face === s) {
      const t = FC.gt(g), h = (a, y, b) => f(t + a, y, b), o = g.bar ? 23 : 0;
      /* 護城河石橋與兩端引坡 */
      B.E = [FC.e(1883.3) + .14, FC.e(1903)];
      B.box(h, o, 34.5, .05, 6.4, 13, .45, ST[2]);
      for (const q of [-3.1, 3.1]) B.box(h, o + q, 34.5, .5, .35, 13, .8, ST[0]);
      /* 內側引坡 (v=25.6..28.2) 與外側引坡 (v=40.8..43.4) */
      for (const [va, ya, vb, yb] of [[25.6, .13, 28.2, .50], [40.8, .50, 43.4, .13]]) {
        B.quad(h(o - 3.2, ya, va), h(o + 3.2, ya, va), h(o + 3.2, yb, vb), h(o - 3.2, yb, vb), ST[2]);
        for (const q of [-3.1, 3.1]) {
          B.quad(h(o + q - .17, ya, va), h(o + q - .17, ya + .45, va), h(o + q - .17, yb + .8, vb), h(o + q - .17, yb, vb), ST[0]);
          B.quad(h(o + q + .17, ya, va), h(o + q + .17, ya + .45, va), h(o + q + .17, yb + .8, vb), h(o + q + .17, yb, vb), ST[0]);
          B.quad(h(o + q - .17, ya + .45, va), h(o + q + .17, ya + .45, va), h(o + q + .17, yb + .8, vb), h(o + q - .17, yb + .8, vb), ST[0]);
        }
      }
      /* 城內銜接道路：從門街延伸進城門拱洞 */
      B.E = [.48, FC.e(1908)];
      road(h, [[0, -24], [0, g.bar ? 14 : 26.2]], 5.2, .13, RD);
      road(h, [[0, -24], [0, g.bar ? 14 : 26.2]], 2.2, .17, FLG);
      if (g.bar) {
        /* 甕城內石板廣場＋彎出側門接往護城河石橋的動線 */
        B.E = [.9, FC.e(1902.5)];
        B.box(h, 0, 12.6, 0, 27.6, 20.6, .14, CT);
        const pts = [[0, 5.5], [0, 11.5], [2.5, 13.7], [6, 14], [15, 14], [19.5, 14.3], [22, 16.5], [23, 20], [23, 26.2]];
        B.E = [.9, FC.e(1903)];
        road(h, [[13, 14], [19.5, 14.3], [22, 16.5], [23, 20], [23, 26.2]], 4.8, .14, RD);
        road(h, pts, 2.4, .18, FLG);
      }
      /* 護城河橋外聯外道路 */
      B.E = [.85, FC.e(1903)];
      road(h, [[o, 42.8], [o, 125]], 5.6, .13, RD);
      road(h, [[o, 42.8], [o, 125]], 2.4, .17, FLG);
    }
  }
  {
    /* 西北角河溝口引水道（1882–1903）：自西北角護城河向西引淡水河水入城，建城時兼運石材 */
    const WA2 = C('#4b6d68'), WA_RIV = C('#35565a'), MUD_RIV = C('#5d5b49');
    const intakeCtrl = [[-343, -781], [-420, -786], [-515, -776], [-625, -784], [-735, -790], [-828, -792], [-868, -794]];
    const c = new T.CatmullRomCurve3(intakeCtrl.map(p => new T.Vector3(p[0], 0, p[1])), false, 'centripetal');
    const pts = c.getSpacedPoints(28).map(v => [v.x, v.z]);
    FC.MOAT_INTAKE = pts;
    W.E = [FC.e(1882.3) + .14, FC.e(1903)];
    const normAt = i => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
      return [-dz / len, dx / len];
    };
    const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t) };
    const hwAt = i => 5.8 + 3.7 * (i / (pts.length - 1));
    /* 到河岸才沉進水裡（太早沉下去會被地面蓋住，看起來接不到河） */
    const sink = p => ss(-2, 12, GY.bankD(p[0] + FC.OX - GY.OX, p[1] + FC.OZ - GY.OZ));
    const nSeg = pts.length - 1;
    for (let i = 0; i < nSeg; i++) {
      const [nx0, nz0] = normAt(i), [nx1, nz1] = normAt(i + 1);
      const d0 = sink(pts[i]), d1 = sink(pts[i + 1]), dm = (d0 + d1) * .5;
      const h0 = hwAt(i), h1 = hwAt(i + 1);
      const p0 = pts[i], p1 = pts[i + 1];
      const pt = (p, nx, nz, d, y) => [p[0] + nx * d, y, p[1] + nz * d];
      const cMud = MUD.clone().lerp(MUD_RIV, dm);
      const cWa = WA.clone().lerp(WA_RIV, dm);
      const cWa2 = WA2.clone().lerp(WA_RIV, dm);
      W.quad(pt(p0, nx0, nz0, -(h0 + 2.4), .05 - 1.6 * d0), pt(p1, nx1, nz1, -(h1 + 2.4), .05 - 1.6 * d1), pt(p1, nx1, nz1, h1 + 2.4, .05 - 1.6 * d1), pt(p0, nx0, nz0, h0 + 2.4, .05 - 1.6 * d0), cMud);
      W.quad(pt(p0, nx0, nz0, -h0, .10 - 1.55 * d0), pt(p1, nx1, nz1, -h1, .10 - 1.55 * d1), pt(p1, nx1, nz1, h1, .10 - 1.55 * d1), pt(p0, nx0, nz0, h0, .10 - 1.55 * d0), cWa);
      W.quad(pt(p0, nx0, nz0, -(h0 - 1.8), .11 - 1.55 * d0), pt(p1, nx1, nz1, -(h1 - 1.8), .11 - 1.55 * d1), pt(p1, nx1, nz1, h1 - 1.8, .11 - 1.55 * d1), pt(p0, nx0, nz0, h0 - 1.8, .11 - 1.55 * d0), cWa2);
    }
  }
  /* 引水道出口：淡水河岸淤成泥灘以後，順著泥灘接到水邊（沉到水面下的部分由河水蓋住）；1903 年隨護城河填平 */
  {
    const p = FC.MOAT_INTAKE, e = p[p.length - 1], n = 60, w = 9.5, V = [], A = [], K = [], I = [], cm = C('#5d5b49'), cw = C('#56796f');
    for (let i = 0; i <= n; i++) for (let j = 0; j < 4; j++) { const x = e[0] + 20 - i * 7, z = e[1] + Math.sin(i / 9) * 5 * Math.min(1, i / 9) + [-w - 2.4, -w, w, w + 2.4][j], h = GY.bedAt(x + FC.OX - GY.OX, z + FC.OZ - GY.OZ) || [-9, -9, -9], c = j % 3 ? cw : cm; V.push(x, 0, z); A.push(...h); K.push(c.r, c.g, c.b); if (i && j) { const b = i * 4 + j; I.push(b - 5, b - 1, b - 4, b - 4, b - 1, b) } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(V.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('aH', new T.Float32BufferAttribute(A, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I);
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .4, side: T.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { uA: GY.RU.uA, uB: GY.RU.uB }); s.vertexShader = 'attribute vec3 aH;uniform float uA,uB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y=mix(mix(aH.x,aH.y,uA),aH.z,uB)+.35;') }; m.customProgramCacheKey = () => 'fcout';
    const o = FC.intakeOut = new T.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; FC.root.add(o)
  }
  { const M = GY.geo((Q, f) => { Q.box(f, 0, 0, 5.05, 1.75, .44, .95, ST[1], ST[2]) }); GY.inst(M, mer, [FC.root]) }
  /* 四個角樓：只知道轉角有樓，樣式示意 */
  for (const [a, b, s] of [[-1, -1, 3], [1, -1, 0], [1, 1, 1], [-1, 1, 2]]) { const f = (u, y, v) => w(a * U + u, y, b * V + v); B.E = [0, FC.e(OUT[s])]; const up = GY.raising(FC, B, 1883.2, 1883.95); B.box(f, 0, 0, 0, 8.6, 8.6, 5.55, ST[0], TOP); B.box(f, 0, 0, 5.55, 5.4, 5.4, 2.7, C('#a0644f')); GY.hip(B, f, 0, 0, 8.15, 3.7, 3.7, .7, .3, 2.1, .45, C('#8f5342')); up() }
  B.done([FC.root]); for (const m of W.done([FC.root], false)) m.material = GY.patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .22, side: T.DoubleSide }), FC.uE);
  /* 城門：1882–1884 先砌石座、再蓋城樓；東、南、小南門 1966 年換成宮殿式城樓（1965 年開始改建是推估） */
  for (const g of FC.GATES) {
    const f = FC.side(g.face), t = FC.gt(g), h = (u, y, v) => f(t + u, y, v), top = (u, y, v) => h(u, y + 5.9, v);
    GY.raise(FC, G, 1882.2, 1883.95, () => FC.gate(G, g, GRZ), { down: 1, next: [1965.25, 1966] });
    GY.site(FC, G, h, { w: g.w - 1, d: g.d - 1, h: 5.4, y0: 1882.2, y1: 1883 }); GY.site(FC, G, top, { w: g.w - 2.4, d: g.d - 2.4, h: 7, y0: 1882.95, y1: 1883.95, k: 'timber', fence: false, pile: false });
    if (g.re) GY.site(FC, G, top, { w: g.w - 2, d: g.d - 2, h: g.reBig ? 11 : 8, y0: 1965.1, y1: 1966, fence: false, pile: false })
  }
  G.done([FC.root, FC.today]);
  /* 琉璃綠瓦屋頂專用光滑釉面材質 */
  for (const m of GRZ.done([FC.root, FC.today])) { m.material = GY.patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .14, side: T.DoubleSide }), FC.uE); m.material.customProgramCacheKey = () => 'gyGlaze' }
  /* 東、南、小南門石雕中文匾額 */
  if (FC.plaques) FC.plaques([FC.root, FC.today], true)
};

/* 一座城門：h 的 u 沿牆、v 往城外；R＝琉璃瓦專用批次（未傳則共用 B） */
FC.gate = (B, g, R = B) => {
  const C = GY.col, s0 = FC.side(g.face), t = FC.gt(g), h = (u, y, v) => s0(t + u, y, v);
  const ST = ['#6c6860', '#79746b', '#605c55', '#858077', '#59564f'].map(C);
  const SA = C('#747068'), SB = C('#5d5952'), VS1 = C('#9c968a'), VS2 = C('#7e786e');
  const RB = C('#a32d22'), RW = C('#8d251c'), DK = C('#1b1614'), GO = C('#dbb44a'), BRG = C('#c79a44');
  const RF = C('#9c5340'), GR1 = C('#226b4a'), GR2 = C('#195338'), OK = C('#d6cfbe'), WH = C('#e4e0d5');
  const BL = C('#1d556b'), TL = C('#277357'), IRON = C('#3b3c3e'), STUD = C('#786c58'), DOOR = C('#2c2019');
  const hw = g.w / 2, hd = g.d / 2, big = g.k === 'grand', big2 = !!(g.reBig || g.k === 'grand'), bh = big ? 6 : 5.6;
  const all = [FC.e(1882.2), g.gone ? FC.e(1901) : 9], old = g.re ? [FC.e(1882.2), FC.e(1965.3)] : all, neu = FC.S(1966, null);
  const fort = g.k === 'fort', aw = 1.9, ah = 2.5, T0 = (u, y, v) => h(u * (1 - y / bh * .035), y, v * (1 - y / bh * .05));

  /* ---------- 石砌城座（所有城門皆採錯縫安山岩／唭哩岸石砌面＋交替拱石＋鐵皮雙扇木門） ---------- */
  B.E = all; R.E = neu;
  for (const s of [-1, 1]) {
    const v = s * hd, N = 10, P = Array.from({ length: N + 1 }, (_, i) => [-Math.cos(Math.PI * i / N) * aw, ah + Math.sin(Math.PI * i / N) * aw]);
    for (const q of [-1, 1]) B.quad(T0(q * hw, 0, v), T0(q * aw, 0, v), T0(q * aw, bh, v), T0(q * hw, bh, v), SA);
    for (let i = 0; i < N; i++) B.quad(T0(P[i][0], P[i][1], v), T0(P[i + 1][0], P[i + 1][1], v), T0(P[i + 1][0], bh, v), T0(P[i][0], bh, v), SA);
    /* 放射狀雙色拱石框＋正中拱心石 */
    for (let i = 0; i < N; i++) {
      const kOut = i === Math.floor(N / 2) - 1 || i === Math.floor(N / 2) ? 1.26 : 1.21;
      const o = p => [p[0] * kOut, ah + (p[1] - ah) * kOut];
      const a = P[i], b = P[i + 1], c = o(a), d = o(b);
      B.quad(T0(a[0], a[1], v + s * .11), T0(b[0], b[1], v + s * .11), T0(d[0], d[1], v + s * .11), T0(c[0], c[1], v + s * .11), i % 2 ? VS1 : VS2);
    }
    /* 敞開的雙扇鐵皮包木門（向內折貼於拱門洞兩側內壁，供人車通行） */
    if (s > 0) {
      const vOut = hd - 3.0, vIn = hd - 4.85;
      for (const sd of [-1, 1]) {
        const uu = sd * (aw - .14), uFace = sd * (aw - .24);
        B.quad(h(uu, 0, vOut), h(uu, 0, vIn), h(uu, ah + .35, vIn), h(uu, ah + .35, vOut), DOOR);
        B.quad(h(uFace, 0, vOut), h(uFace, 0, vIn), h(uFace, ah + .35, vIn), h(uFace, ah + .35, vOut), DOOR);
        for (const iy of [.45, 1.25, 2.05]) {
          B.quad(h(uFace - sd * .02, iy, vOut - .04), h(uFace - sd * .02, iy, vIn + .04), h(uFace - sd * .02, iy + .14, vIn + .04), h(uFace - sd * .02, iy + .14, vOut - .04), IRON);
          for (let j = 0; j < 4; j++) {
            const sv = vOut + (vIn - vOut) * (j + .5) / 4;
            B.box(h, uFace - sd * .05, sv, iy + .04, .05, .09, .08, STUD);
          }
        }
      }
      /* 門洞石板通行路面（與城內外石板街面齊平） */
      B.box(h, 0, 0, 0, aw * 2 + .2, hd * 2 + .4, .18, VS2, C('#a89f8e'));
    }
  }
  /* 側牆與拱券內壁 */
  for (const q of [-1, 1]) {
    B.quad(T0(q * hw, 0, -hd), T0(q * hw, 0, hd), T0(q * hw, bh, hd), T0(q * hw, bh, -hd), SB);
    B.quad(h(q * aw, 0, -hd), h(q * aw, 0, hd), h(q * aw, ah, hd), h(q * aw, ah, -hd), SB);
  }
  { const N = 10, P = i => [-Math.cos(Math.PI * i / N) * aw, ah + Math.sin(Math.PI * i / N) * aw]; for (let i = 0; i < N; i++) { const a = P(i), b = P(i + 1); B.quad(h(a[0], a[1], -hd), h(b[0], b[1], -hd), h(b[0], b[1], hd), h(a[0], a[1], hd), SB) } }
  /* 錯縫砌石（所有城門適用，含北門） */
  {
    const rs = GY.rand(1882 + g.face * 37), rows = 13, rh = bh / rows, R0 = aw * 1.24;
    const course = (P, L, k, cut) => {
      const y = k * rh + .03, y1 = (k + 1) * rh - .02;
      const ym = Math.min(Math.max(y, ah), y1), dy = Math.max(0, Math.abs(ym - ah));
      const ex = cut ? (y1 < ah ? R0 : (dy < R0 ? Math.sqrt(R0 * R0 - dy * dy) : 0)) : 0;
      for (const [a, b] of ex ? [[-L, -ex], [ex, L]] : [[-L, L]]) {
        let u = a - (k & 1 ? .38 : 0);
        while (u < b - .05) {
          const bw = .58 + rs() * .78, p = Math.max(a, u) + .02, q = Math.min(b, u + bw) - .02;
          if (q - p > .08) B.quad(P(p, y), P(q, y), P(q, y1), P(p, y1), GY.pick(rs, ST));
          u += bw;
        }
      }
    };
    for (let k = 0; k < rows; k++) for (const s of [-1, 1]) {
      course((u, y) => T0(u, y, s * (hd + .04)), hw, k, true);
      course((u, y) => T0(s * (hw + .04), y, u), hd, k, false);
    }
  }
  /* 城座頂部石壓頂板 */
  B.box(h, 0, 0, bh - .02, g.w * .985, g.d * .965, .32, SB, C('#b6afa0'));

  /* 城樓：改建前、改建後的外觀與內部都在 js/fc-gatehouse.js；北門外觀在 js/fc-north.js */
  const y0 = bh + .30; B.E = old;
  if (g.face === 0) { FC.FORT(B, g, h, [all, old], T0, bh, aw, ah); FC.GH.inner84(B, h, y0, hw * .965, hd * .95, 4.1) }
  else if (g.k === 'open') FC.GH.pav84(B, g, h, y0, hw, hd);
  else FC.GH.fort84(B, g, h, y0, hw, hd);
  if (g.re) { B.E = neu; R.E = neu; FC.GH.hall66(B, R, g, h, y0, hw, hd) }

  /* 甕城（外郭）：北門、東門才有；緊接主城牆，三面牆皆有外側垛口＋內側宇牆，右側開石拱側門＋門頂垛口＋敞開木門 */
  if (g.bar) {
    B.E = [FC.e(1882.2), FC.e(1901.5)];
    const a = 15, d = 24, th = 2.8, ht = th / 2, wh = 4.5, v0 = 1.8, v1 = d + ht, vg = 14.0, gw = 2.2, gah = 2.3, gr = 1.35;
    const CAP = C('#b9b1a0'), MCAP = C('#c2bab0');
    const merlons = (u0, v0m, len, alongU, outDir) => {
      const n = Math.max(2, Math.round(len / 2.6));
      for (let i = 0; i < n; i++) {
        const q = -len / 2 + len * (i + .5) / n;
        const u = alongU ? u0 + q : u0 + outDir * (ht - .24);
        const v = alongU ? v0m + outDir * (ht - .24) : v0m + q;
        B.box(h, u, v, wh + .35, alongU ? 1.7 : .46, alongU ? .46 : 1.7, .8, SB, MCAP);
      }
    };
    const bWallTop = (u, v, lu, lv, outDir) => {
      const alongU = lu > lv;
      /* 外側壓頂與垛口 */
      if (alongU) {
        B.box(h, u, v + outDir * (ht - .24), wh, lu, .46, .35, SA, CAP);
        merlons(u, v, lu, true, outDir);
      } else {
        B.box(h, u + outDir * (ht - .24), v, wh, .46, lv, .35, SA, CAP);
        merlons(u, v, lv, false, outDir);
      }
    };
    /* 1. 前牆（朝城外） */
    B.box(h, 0, d, 0, a * 2 + th, th, wh, SA, CAP);
    bWallTop(0, d, a * 2 + th, th, 1);
    B.box(h, 0, d - ht + .22, wh, a * 2 - th, .42, .65, SA, CAP);
    /* 2. 左側實牆（緊接主城牆 v=1.8 到前牆 v=25.4） */
    const sLen = v1 - v0, sMid = (v0 + v1) / 2;
    B.box(h, -a, sMid, 0, th, sLen, wh, SA, CAP);
    bWallTop(-a, sMid, th, sLen, -1);
    B.box(h, -a + ht - .22, (v0 + d - ht) / 2, wh, .42, d - ht - v0, .65, SA, CAP);
    /* 3. 右側牆（含石拱側門洞，左右兩側牆墩皆接主城牆與前牆） */
    const p1Len = (vg - gw) - v0, p2Len = v1 - (vg + gw);
    B.box(h, a, v0 + p1Len / 2, 0, th, p1Len, wh, SA, CAP);
    B.box(h, a, vg + gw + p2Len / 2, 0, th, p2Len, wh, SA, CAP);
    /* 側門石拱洞：門洞上方實牆、拱券、內壁、雙色拱石、石額匾框與敞開木門 */
    const N = 8, GP = i => [vg - Math.cos(Math.PI * i / N) * gw, gah + Math.sin(Math.PI * i / N) * gr];
    for (const s of [-1, 1]) {
      const uu = a + s * ht;
      for (let i = 0; i < N; i++) {
        const p0 = GP(i), p1 = GP(i + 1);
        B.quad(h(uu, p0[1], p0[0]), h(uu, p1[1], p1[0]), h(uu, wh, p1[0]), h(uu, wh, p0[0]), SA);
        if (s > 0) {
          const o = p => [vg + (p[0] - vg) * 1.18, gah + (p[1] - gah) * 1.24];
          const c0 = o(p0), c1 = o(p1);
          B.quad(h(uu + .06, p0[1], p0[0]), h(uu + .06, p1[1], p1[0]), h(uu + .06, c1[1], c1[0]), h(uu + .06, c0[1], c0[0]), i % 2 ? VS1 : VS2);
        }
      }
    }
    /* 拱券內壁與門洞側壁 */
    for (let i = 0; i < N; i++) {
      const p0 = GP(i), p1 = GP(i + 1);
      B.quad(h(a - ht, p0[1], p0[0]), h(a - ht, p1[1], p1[0]), h(a + ht, p1[1], p1[0]), h(a + ht, p0[1], p0[0]), SB);
    }
    for (const sv of [-1, 1]) {
      const vv = vg + sv * gw;
      B.quad(h(a - ht, 0, vv), h(a + ht, 0, vv), h(a + ht, gah, vv), h(a - ht, gah, vv), SB);
    }
    /* 門頂走道壓頂＋外側額匾框＋內側敞開木門 */
    B.box(h, a, vg, wh - .22, th, gw * 2, .22, SA, CAP);
    B.box(h, a + ht + .08, vg, wh - .82, .16, 2.2, .56, VS1);
    for (const sv of [-1, 1]) {
      const vv = vg + sv * (gw - .14);
      B.quad(h(a - ht + .2, 0, vv), h(a - ht - 1.5, 0, vv), h(a - ht - 1.5, gah - .1, vv), h(a - ht + .2, gah - .1, vv), DOOR);
      for (const iy of [.45, 1.2, 1.9]) {
        B.quad(h(a - ht + .18, iy, vv - sv * .03), h(a - ht - 1.48, iy, vv - sv * .03), h(a - ht - 1.48, iy + .12, vv - sv * .03), h(a - ht + .18, iy + .12, vv - sv * .03), IRON);
      }
    }
    /* 右牆完整外側垛口（含側門正上方）＋內側宇牆 */
    bWallTop(a, sMid, th, sLen, 1);
    B.box(h, a - ht + .22, (v0 + d - ht) / 2, wh, .42, d - ht - v0, .65, SA, CAP);
  }
};
