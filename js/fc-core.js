/* ---------- 台北城時間軸（Sean 2026/12/28：「想要繼續弄台北城」）：1875 築城前 → 1884 竣工 → 1895 → 1909 三線路 → 今天 ----------
   這支放年代、座標、城牆、護城河、城門。網格工具沿用 js/gy-core.js、廟宇沿用 js/gy-temple.js；由 js/timeline.js 第一次進入時載入。
   座標：原點＝城的中心（主頁 3685,-792），x 東、z 南。城牆座標系 FC.w(u,y,v)：u 沿南北牆往東、v 沿東西牆往南。
   史實：1882 年開工、1884 年竣工；高 1 丈 5 尺（約 4.8 m）、連垛牆 1 丈 8 尺、頂寬 1 丈 2 尺（約 3.8 m）、周長 1506 丈；牆外有護城河；1900 年起先拆西門與部分城牆，1904 年底拆完；1909 年三線路完成；1966 年東、南、小南門城樓改成北方宮殿式綠琉璃瓦。
   位置依據：北、東、南、小南門用現存位置（OSM 輪廓）。南牆角度由南門與小南門兩點量出，為 15.87°（文獻寫 13° 或 16°）；東牆過東門、北牆過北門，南北 1,245 m（文獻 1,236）；西牆由文獻的北牆長 1,020 m 推回，落在今中華路上，西門取它和衡陽路的交點。
   示意：城門各部尺寸、甕城大小、護城河寬度與離牆距離、角樓樣式（沒有找到實測圖） */
const FC = { OX: 3685, OZ: -792, YR: [1875, 1884, 1895, 1909, 2026], uE: { value: 0 }, H: GY.H, root: new T.Group(), today: new T.Group(), A: 15.87 * Math.PI / 180, HU: 508.5, HV: 622.5 };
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
  { n: '東門（景福門）', u: 508.5, v: 131, face: 1, k: 'fort', w: 15.5, d: 12, bar: true, re: true },
  { n: '南門（麗正門）', u: 370, v: 622.5, face: 2, k: 'grand', w: 18, d: 13, re: true },
  { n: '小南門（重熙門）', u: -358, v: 622.5, face: 2, k: 'open', w: 13.5, d: 12.2, re: true },
  { n: '西門（寶成門）', u: -508.5, v: 52.5, face: 3, k: 'grand', w: 17, d: 12.5, gone: true }];

/* 平的面一律朝上：全頁防閃爍規則會把背面往後推，遠看時貼地的路和田會被地面蓋掉 */
FC.Batch = class extends GY.Batch {
  put(P, col) { const [a, b, c] = P, ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2], ny = ez * fx - ex * fz; super.put(ny < 0 && Math.abs(ny) > 4 * Math.hypot(ey * fz - ez * fy, ex * fy - ey * fx) ? [...P].reverse() : P, col) }
};
/* 四面牆：side 0 北 1 東 2 南 3 西；t 沿牆、o 往城外 */
FC.SD = ((U, V) => [[0, -V, 1, 0, 0, -1, U], [U, 0, 0, 1, 1, 0, V], [0, V, -1, 0, 0, 1, U], [-U, 0, 0, -1, -1, 0, V]])(FC.HU, FC.HV);
FC.side = s => { const [cu, cv, tu, tv, ou, ov] = FC.SD[s]; return (t, y, o) => FC.w(cu + tu * t + ou * o, y, cv + tv * t + ov * o) };
FC.gt = g => { const [cu, cv, tu, tv] = FC.SD[g.face]; return (g.u - cu) * tu + (g.v - cv) * tv };
FC.walls = () => {
  const B = new FC.Batch(), G = new FC.Batch(), W = new FC.Batch(), C = GY.col, r = GY.rand(1884), U = FC.HU, V = FC.HV, w = FC.w, ST = ['#a7a194', '#9c968a', '#b0aa9c', '#a29b8c'].map(C), TOP = C('#b9b1a0'), WA = C('#5f7f78'), MUD = C('#8f7d5c');
  const SD = FC.SD;
  /* 拆除先後：西牆最早（1900），接著北、南，東牆最後，1904 年底拆完 */
  const OUT = [1901, 1902.4, 1901.8, 1900], mer = [];
  for (let s = 0; s < 4; s++) {
    const f = FC.side(s), L = SD[s][6], gs = FC.GATES.filter(g => g.face === s).map(g => [FC.gt(g) - g.w / 2 + .3, FC.gt(g) + g.w / 2 - .3]).sort((a, b) => a[0] - b[0]), cuts = [-L - 1.9, ...gs.flat(), L + 1.9];
    for (let c = 0; c < cuts.length; c += 2) { const a = cuts[c], b = cuts[c + 1], n = Math.max(1, Math.round((b - a) / 13)); for (let i = 0; i < n; i++) {
      const t0 = a + (b - a) * i / n, t1 = a + (b - a) * (i + 1) / n, q = r() * .1, E = [.88 + q, FC.e(OUT[s]) + (t0 + L) / (2 * L) * .1 + r() * .05]; B.E = E; const c1 = GY.pick(r, ST), c2 = GY.pick(r, ST);
      B.quad(f(t0, 0, 2.35), f(t1, 0, 2.35), f(t1, 2.4, 2.12), f(t0, 2.4, 2.12), c1); B.quad(f(t0, 2.4, 2.12), f(t1, 2.4, 2.12), f(t1, 5.1, 1.9), f(t0, 5.1, 1.9), c2);
      B.quad(f(t0, 0, -2.35), f(t1, 0, -2.35), f(t1, 4.8, -1.9), f(t0, 4.8, -1.9), GY.pick(r, ST)); B.quad(f(t0, 4.8, -1.9), f(t1, 4.8, -1.9), f(t1, 4.8, 1.45), f(t0, 4.8, 1.45), TOP); B.quad(f(t0, 5.1, 1.9), f(t1, 5.1, 1.9), f(t1, 5.1, 1.45), f(t0, 5.1, 1.45), c1); B.quad(f(t0, 4.8, 1.45), f(t1, 4.8, 1.45), f(t1, 5.1, 1.45), f(t0, 5.1, 1.45), c1);
      if (i === 0) B.quad(f(t0, 0, 2.35), f(t0, 0, -2.35), f(t0, 4.8, -1.9), f(t0, 5.1, 1.9), c1); if (i === n - 1) B.quad(f(t1, 0, 2.35), f(t1, 0, -2.35), f(t1, 4.8, -1.9), f(t1, 5.1, 1.9), c1);
      const m = Math.round((t1 - t0) / 2.6); for (let k = 0; k < m; k++) { const p = f(t0 + (t1 - t0) * (k + .5) / m, 0, 1.68); mer.push({ x: p[0], z: p[2], a: -(FC.A + s * Math.PI / 2), s: 1, E }) }
    } }
    /* 護城河：離牆 30–39 m，繞過甕城，城門前留橋；拆城時一起填平 */
    W.E = [.72 + s * .03, FC.e(1903) + .02 * s]; { const o0 = 30, o1 = 39, x = L + o1; for (let t = -x; t < x - .1; t += 2 * x / 60) { const b = t + 2 * x / 60, k = (v, o) => Math.max(-L - o, Math.min(L + o, v)); W.quad(f(k(t, o0 - 2), .05, o0 - 2), f(k(b, o0 - 2), .05, o0 - 2), f(k(b, o1 + 2), .05, o1 + 2), f(k(t, o1 + 2), .05, o1 + 2), MUD); W.quad(f(k(t, o0), .1, o0), f(k(b, o0), .1, o0), f(k(b, o1), .1, o1), f(k(t, o1), .1, o1), WA) } }
    for (const g of FC.GATES) if (g.face === s) { const t = FC.gt(g), h = (a, y, b) => f(t + a, y, b); B.E = [.9, FC.e(1903)]; const o = g.bar ? 23 : 0; B.box(h, o, 34.5, .05, 6.4, 13, .45, ST[2]); for (const q of [-3.1, 3.1]) B.box(h, o + q, 34.5, .5, .35, 13, .8, ST[0]) }
  }
  { const M = GY.geo((Q, f) => { Q.box(f, 0, 0, 5.05, 1.75, .44, .95, ST[1], ST[2]) }); GY.inst(M, mer, [FC.root]) }
  /* 四個角樓：只知道轉角有樓，樣式示意 */
  for (const [a, b, s] of [[-1, -1, 3], [1, -1, 0], [1, 1, 1], [-1, 1, 2]]) { const f = (u, y, v) => w(a * U + u, y, b * V + v); B.E = [.98, FC.e(OUT[s])]; B.box(f, 0, 0, 0, 8.6, 8.6, 5.1, ST[0], TOP); B.box(f, 0, 0, 5.1, 5.4, 5.4, 2.7, C('#a0644f')); GY.hip(B, f, 0, 0, 7.7, 3.7, 3.7, .7, .3, 2.1, .45, C('#8f5342')) }
  B.done([FC.root]); for (const m of W.done([FC.root], false)) m.material = GY.patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .22, side: T.DoubleSide }), FC.uE);
  for (const g of FC.GATES) FC.gate(G, g); G.done([FC.root, FC.today])
};

/* 一座城門：h 的 u 沿牆、v 往城外 */
FC.gate = (B, g) => {
  const C = GY.col, s0 = FC.side(g.face), t = FC.gt(g), h = (u, y, v) => s0(t + u, y, v), SA = C(g.k === 'fort' ? '#a09b90' : '#a8a193'), SB = C(g.k === 'fort' ? '#8a867d' : '#96907f'), RB = C('#a4523f'), RW = C('#b8614a'), DK = C('#1f1a17'), GO = C('#c8a35a'), RF = C('#9c5340'), GR = C('#4b7a5f'), OK = C('#c7b48c'), hw = g.w / 2, hd = g.d / 2, big = g.k === 'grand', bh = big ? 6 : 5.6;
  const all = [FC.e(1882) + GY.RAMP, g.gone ? FC.e(1900) : 9], old = [all[0], g.re ? FC.e(1966) - GY.RAMP * .5 : all[1]], neu = [FC.e(1966) + GY.RAMP * .5, 9];
  /* 石砌城座：下寬上窄，中間拱門洞貫穿 */
  const fort = g.k === 'fort'; B.E = all; const aw = 1.9, ah = 2.5, T0 = (u, y, v) => h(u * (1 - y / bh * .035), y, v * (1 - y / bh * .05));
  for (const s of [-1, 1]) {
    const v = s * hd, N = 8, P = Array.from({ length: N + 1 }, (_, i) => [-Math.cos(Math.PI * i / N) * aw, ah + Math.sin(Math.PI * i / N) * aw]);
    for (const q of [-1, 1]) B.quad(T0(q * hw, 0, v), T0(q * aw, 0, v), T0(q * aw, bh, v), T0(q * hw, bh, v), SA);
    for (let i = 0; i < N; i++) B.quad(T0(P[i][0], P[i][1], v), T0(P[i + 1][0], P[i + 1][1], v), T0(P[i + 1][0], bh, v), T0(P[i][0], bh, v), SA);
    /* 拱邊石框 */ for (let i = 0; i < N; i++) { const o = p => [p[0] * 1.18, ah + (p[1] - ah) * 1.18]; const a = P[i], b = P[i + 1], c = o(a), d = o(b); B.quad(T0(a[0], a[1], v + s * .1), T0(b[0], b[1], v + s * .1), T0(d[0], d[1], v + s * .1), T0(c[0], c[1], v + s * .1), SB) }
    if (!fort) for (const y of [1.5, 3, 4.5]) for (const q of [-1, 1]) B.quad(T0(q * hw, y, v + s * .03), T0(q * aw * 1.2, y, v + s * .03), T0(q * aw * 1.2, y + .09, v + s * .03), T0(q * hw, y + .09, v + s * .03), SB);
    /* 門額 */ if (!fort) B.box(h, 0, s * (hd * .955 + .05), 4.72, 2.8, .16, .72, OK);
    if (s > 0) for (let i = 0; i < N; i++) B.quad(h(P[i][0], P[i][1], hd - 3.2), h(P[i + 1][0], P[i + 1][1], hd - 3.2), h(P[i + 1][0], 0, hd - 3.2), h(P[i][0], 0, hd - 3.2), s ? DK : DK);
  }
  for (const q of [-1, 1]) { B.quad(T0(q * hw, 0, -hd), T0(q * hw, 0, hd), T0(q * hw, bh, hd), T0(q * hw, bh, -hd), SB); B.quad(h(q * aw, 0, -hd), h(q * aw, 0, hd), h(q * aw, ah, hd), h(q * aw, ah, -hd), SB) }
  { const N = 8, P = i => [-Math.cos(Math.PI * i / N) * aw, ah + Math.sin(Math.PI * i / N) * aw]; for (let i = 0; i < N; i++) { const a = P(i), b = P(i + 1); B.quad(h(a[0], a[1], -hd), h(b[0], b[1], -hd), h(b[0], b[1], hd), h(a[0], a[1], hd), SB) } }
  B.box(h, 0, 0, bh - .02, g.w * .965, g.d * .95, .3, SB, C('#b3aa98'));
  const y0 = bh + .28, roof = (f, y, a, b, H, col, rc, tail) => { B.g = .1; GY.hip(B, f, 0, 0, y, a, b, a * .78, b * .5, H * .5, .75, col, rc); GY.gable(B, f, -a * .84, a * .84, -b * .56, 0, b * .56, y + H * .42, y + H, col, { lift: .75, rh: .42, n: 8, ridge: rc, tail }); for (const q of [-1, 1]) B.tri(f(q * a * .8, y + H * .44, -b * .5), f(q * a * .8, y + H * .44, b * .5), f(q * a * .8, y + H * .95, 0), rc); B.g = 0 }, RC = C('#cdb08e');
  B.E = old;
  if (fort) FC.FORT(B, g, h, [all, old], T0, bh, aw, ah);   /* js/fc-north.js */
  else if (g.k === 'open') {
    /* 小南門：四面迴廊，中間一間小室 */
    const a = hw - 1, b = hd - 1; for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { B.box(h, -a + 2 * a * i / 3, q * b, y0, .38, .38, 3.6, RB); if (i && i < 3) B.box(h, q * a, -b + 2 * b * i / 3, y0, .38, .38, 3.6, RB) } for (const q of [-1, 1]) { B.box(h, 0, q * b, y0, a * 2, .16, .8, OK); B.box(h, q * a, 0, y0, .16, b * 2, .8, OK) }
    B.box(h, 0, 0, y0, a * 1.15, b * 1.1, 3.8, RW); B.g = .8; for (const q of [-1, 1]) B.box(h, 0, q * b * .56, y0, 1.9, .14, 2.5, DK); B.g = 0; roof(h, y0 + 3.6, a + 1.2, b + 1.2, 3.6, RF, RC, 1.1)
  } else {
    /* 碉堡式：磚牆封閉，對外只有二方一圓的小窗 */
    const a = hw - .9, b = hd - .9, H = big ? 4.4 : 4.7; B.box(h, 0, 0, y0, a * 2, b * 2, H, RW); B.box(h, 0, 0, y0, a * 2 + .16, b * 2 + .16, .5, SA); B.box(h, 0, 0, y0 + H - .5, a * 2 + .2, b * 2 + .2, .5, OK);
    const win = (q, u, y, k) => { B.g = .7; if (k) B.box(h, u, q * (b + .06), y - .5, 1, .14, 1, DK); else for (const [rr, c, o] of [[.82, OK, .06], [.6, DK, .1]]) { B.g = c === DK ? .7 : 0; for (let i = 0; i < 12; i++) { const A = i / 12 * 6.2832, D = (i + 1) / 12 * 6.2832; B.tri(h(u, y, q * (b + o)), h(u + Math.cos(A) * rr, y + Math.sin(A) * rr, q * (b + o)), h(u + Math.cos(D) * rr, y + Math.sin(D) * rr, q * (b + o)), c) } } B.g = 0 };
    for (const u of [-a * .56, a * .56]) { B.box(h, u, b + .03, y0 + 1.75, 1.5, .1, 1.5, OK); win(1, u, y0 + 2.5, 1) } win(1, 0, y0 + 2.5, 0); B.g = .7; B.box(h, 0, -b - .05, y0, 2, .14, 2.5, DK); B.g = 0; for (const u of [-a * .56, a * .56]) win(-1, u, y0 + 2.3, 1);
    if (big) { B.g = .1; GY.hip(B, h, 0, 0, y0 + H, a + 1.3, b + 1.3, a * .84, b * .82, 1.5, .7, RF, RC); B.g = 0; B.box(h, 0, 0, y0 + H + 1.1, a * 1.62, b * 1.56, 2, C('#6f8f72')); roof(h, y0 + H + 3, a * .84 + 1.2, b * .82 + 1.2, 3.5, RF, RC, 1.2) } else roof(h, y0 + H, a + 1.1, b + 1.1, 3.7, RF, RC, 1.1)
  }
  if (g.re) {
    /* 1966 年以後：紅柱、綠琉璃瓦、白石欄杆 */
    B.E = neu; const a = hw - 1.3, b = hd - 1.3, WH = C('#dcd8cc'); for (const q of [-1, 1]) { B.box(h, 0, q * (hd - .5), y0, hw * 1.88, .16, .95, WH); B.box(h, q * (hw - .55), 0, y0, .16, hd * 1.82, .95, WH) } for (let i = 0; i < 5; i++) for (const q of [-1, 1]) { B.box(h, -a + a * i / 2, q * b, y0, .42, .42, 3.7, C('#9c3328')); if (i && i < 4) B.box(h, q * a, -b + b * i / 2, y0, .42, .42, 3.7, C('#9c3328')) }
    B.g = .5; B.box(h, 0, 0, y0, a * 1.55, b * 1.5, 3.7, C('#a5493a')); B.g = 0; B.box(h, 0, 0, y0 + 3.4, a * 2 + .5, b * 2 + .5, .6, C('#3f6f86')); if (big) { GY.hip(B, h, 0, 0, y0 + 4, a + 1.5, b + 1.5, a * .8, b * .78, 1.4, .5, GR, GO); B.box(h, 0, 0, y0 + 5, a * 1.55, b * 1.5, 1.7, C('#9c3328')); roof(h, y0 + 6.5, a * .8 + 1.3, b * .78 + 1.3, 3.1, GR, GO, 0) } else roof(h, y0 + 4, a + 1.5, b + 1.5, 3.4, GR, GO, 0)
  }
  /* 甕城（外郭）：北門、東門才有；方形，門開在側面 */
  if (g.bar) { B.E = [1, FC.e(1901.5)]; const a = 15, d = 24, k = (u, v, lu, lv) => { B.box(h, u, v, 0, lu, lv, 4.5, SA, C('#b9b1a0')); const L = Math.max(lu, lv), n = Math.round(L / 2.6), x = lu > lv; for (let i = 0; i < n; i++) { const q = -L / 2 + L * (i + .5) / n; B.box(h, u + (x ? q : Math.sign(u) * .9), v + (x ? .9 : q), 4.5, x ? 1.7 : .4, x ? .4 : 1.7, .9, SB) } }; k(0, d, a * 2 + 2.6, 2.6); k(-a, hd + (d - hd) / 2, 2.6, d - hd); k(a, hd + 2.5, 2.6, 5); k(a, d - 3.2, 2.6, 4); B.box(h, a, 14.4, 3.4, 2.6, 8, 1.1, SB) }
};
