/* ---------- 艋舺謝宅（西昌街 88 號，長沙街口；1999 年指定的市定古蹟）。Sean 2026/12/30：「謝宅命運剛好相反」「要」 ----------
   這支放位置、兩個場景共用的零件，和「今天」的樣子；1890 年以來的變化在 js/gy-xie.js，2036 年的想像在 js/xie-future.js。
   位置：文化資產局公告座標 25.0408777, 121.5006071，正好落在 data/citywh.js 的轉角老屋；原本 js/wanhua-street.js 那棟「不知名的老屋」就是它。
   外觀依據：2022 年走訪照（eisei86.pixnet.net/blog/posts/15335504745）：轉角兩層騎樓街屋外搭鷹架、鐵皮圍邊與頂棚；正廳紅磚山牆、綠色花磚通氣窗，上面蓋藍綠色鋼棚；長沙街側一排拉下鐵門的矮店面。
   正廳、鋼棚的位置照國土測繪中心 2025 年空拍圖量，扣掉照片裡高處往東偏的量。
   推估：各部分高度（照旁邊樓層比例）、鷹架後面看不清楚的細部、店面分間。照片沒有放進頁面 */
const XIE = (() => {
  /* 中軸：從西昌街往西，v＝往屋內；u＝往南。前緣在 v=0，正廳中心在 v=28.5 */
  const E = [.977, .213], O = [2419, -734.5], CN = [2411, -746.2, 2407.9, -731.4, 2420, -728.7, 2422.1, -738.3, 2420.5, -741.9], VH = 28.5;
  const site = (ox = 0, oz = 0) => {
    const f = (u, y, v) => [O[0] - ox - E[1] * u - E[0] * v, y, O[1] - oz + E[0] * u - E[1] * v];
    /* 牆面：t 沿牆、v 往外 */
    const wall = (x0, z0, x1, z1, nx, nz) => { const L = Math.hypot(x1 - x0, z1 - z0), a = (x1 - x0) / L, b = (z1 - z0) / L, s = -b * nx + a * nz < 0 ? -1 : 1, g = (t, y, v) => [x0 - ox + a * t - b * s * v, y, z0 - oz + b * t + a * s * v]; return Object.assign(g, { L, x0: x0 - ox, z0: z0 - oz, ux: a, uz: b, nx: -b * s, nz: a * s }) };
    const N = wall(2420.5, -741.9, 2411, -746.2, .4, -.9), C = wall(2422.1, -738.3, 2420.5, -741.9, .9, -.4), X = wall(2420, -728.7, 2422.1, -738.3, .9, -.2);
    const poly = []; for (let i = 0; i < CN.length; i += 2) poly.push([CN[i] - ox, CN[i + 1] - oz]);
    return { f, wall, N, C, X, poly, at: (k, v) => (u, y, w) => f(u + k, y, w + v) }
  };
  const hx = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, new T.Color(v).convertSRGBToLinear()]));
  const Q = hx({ bk: '#9a5846', b2: '#a96a54', tl: '#7f5748', t2: '#6d4a3e', rg: '#a9988a', st: '#a39c8f', wh: '#d5cdbd', dk: '#262422', dr: '#5b3a2a', gn: '#3f8a78', ws: '#7d7972', w2: '#8f8a81', rr: '#6b2c27', dg: '#6fae9c', wd: '#4a3a32', pv: '#a79d8e', fl: '#a9a59b', gl: '#53626a', cm: '#8d857b' }), QA = Q;
  const quad4 = (B, f, a, y0, b, y1, v, c) => B.quad(f(a, y0, v), f(b, y0, v), f(b, y1, v), f(a, y1, v), c);

  /* 硬山紅磚屋：u 沿屋脊、v 進深 0..d；三開間、火形山牆頭、花磚通氣窗 */
  function hall(B, f, { w, d, e, r, pal = QA, body = pal.bk, front = pal.wh, vent = true, door = true }) {
    const Q = pal;
    const h = w / 2, m = d / 2, P = t => e + (r - e) * (t * .82 + t * t * .18), S = 3;
    B.box(f, 0, m, 0, w, d, .35, Q.st); B.box(f, 0, m, .35, w, d - .5, e - .35, body); B.box(f, 0, .2, .35, w - .1, .12, e - .5, front);
    for (const s of [-1, 1]) {
      const u = s * h; for (let k = 0; k < S; k++) { const t = k / S, q = (k + 1) / S; for (const g of [0, 1]) { const V = x => g ? d - x * m : x * m; B.quad(f(u, e - .1, V(t)), f(u, e - .1, V(q)), f(u, P(q), V(q)), f(u, P(t), V(t)), body) } }
      for (const g of [0, 1]) for (let k = 0; k < S; k++) { const t = k / S, q = (k + 1) / S, V = x => g ? d + .4 - x * (m + .4) : x * (m + .4) - .4, a = u - s * .25, b = u + s * .14; B.quad(f(a, P(t) + .3, V(t)), f(b, P(t) + .3, V(t)), f(b, P(q) + .3, V(q)), f(a, P(q) + .3, V(q)), Q.t2); B.quad(f(b, P(t) - .08, V(t)), f(b, P(q) - .08, V(q)), f(b, P(q) + .3, V(q)), f(b, P(t) + .3, V(t)), Q.t2) }
      B.box(f, u, m, r + .1, .5, .95, .75, Q.rg); B.box(f, u, m, r + .85, .4, .5, .35, Q.rg);
      if (vent) for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, b = a + Math.PI / 3, y = e + (r - e) * .48, z = u + s * .05; B.tri(f(z, y, m), f(z, y + Math.sin(a) * .42, m + Math.cos(a) * .42), f(z, y + Math.sin(b) * .42, m + Math.cos(b) * .42), Q.gn) }
    }
    for (const g of [0, 1]) for (let k = 0; k < S; k++) { const t = k / S, q = (k + 1) / S, V = x => g ? d + .5 - x * (m + .5) : x * (m + .5) - .5; for (let i = 0; i < 8; i++) { const a = -h + w * i / 8, b = a + w / 8; B.quad(f(a, P(t) + .14, V(t)), f(b, P(t) + .14, V(t)), f(b, P(q) + .14, V(q)), f(a, P(q) + .14, V(q)), i & 1 ? Q.t2 : Q.tl) } }
    B.box(f, 0, m, r + .05, w - .4, .34, .42, Q.rg);
    if (door) { B.box(f, 0, .1, .35, 2.5, .14, 2.9, Q.st); B.box(f, 0, .02, .35, 1.7, .12, 2.5, Q.dr); for (const s of [-1, 1]) { B.box(f, s * w * .33, .1, 1.15, 1.5, .14, 1.6, Q.st); B.box(f, s * w * .33, .02, 1.3, 1.1, .12, 1.3, Q.dk) } }
  }

  /* 日治時期的轉角街屋：兩層，一樓弧拱騎樓、二樓弧拱窗與暗紅欄杆，外牆洗石子。n＝夜裡亮不亮 */
  function corner(B, s, g = 0, Q = QA) {
    const top = 8.5, arch = (f, m, w, y0, ys, v, c) => { quad4(B, f, m - w / 2, y0, m + w / 2, ys, v, c); const k = 8; for (let i = 0; i < k; i++) { const a = i / k * Math.PI, b = (i + 1) / k * Math.PI, R = w / 2, H = Math.min(R, .75); B.tri(f(m, ys, v), f(m - Math.cos(a) * R, ys + Math.sin(a) * H, v), f(m - Math.cos(b) * R, ys + Math.sin(b) * H, v), c) } };
    for (const [f, n] of [[s.N, 3], [s.C, 1], [s.X, 3]]) {
      const w = f.L / n; B.box(f, f.L / 2, .02, .1, f.L, .16, top - .1, Q.ws);
      for (const [y, h, d] of [[3.95, .32, .5], [4.35, .14, .36], [7.9, .22, .4], [8.35, .45, .62]]) B.box(f, f.L / 2, d / 2 - .06, y, f.L + .1, d, h, Q.w2);
      for (let k = 0; k <= n; k++) { const t = Math.min(f.L - .3, Math.max(.3, k * w)); B.box(f, t, .14, .1, .6, .34, 7.9, Q.w2); B.box(f, t, .18, .1, .74, .44, .7, Q.st) }
      for (let k = 0; k < n; k++) {
        const m = w * (k + .5), a = Math.min(w - .95, 2.7); B.g = g * .5; arch(f, m, a, .12, 2.85, .13, Q.dk); B.g = 0;
        const c = Math.min(w - 1.2, 2.1); arch(f, m, c + .3, 4.7, 6.75, .12, Q.st); B.g = g; arch(f, m, c, 4.75, 6.7, .15, Q.dk); B.g = 0;
        for (const q of [-.25, 0, .25]) B.box(f, m + q * c, .18, 4.75, .07, .05, 2.1, Q.w2); B.box(f, m, .18, 6.2, c, .05, .07, Q.w2);
        B.box(f, m, .3, 5.45, c + .1, .06, .08, Q.rr); for (let j = 0; j <= 8; j++) B.box(f, m - c / 2 + c * j / 8, .3, 4.7, .05, .05, .78, Q.rr)
      }
    }
  }
  /* 街屋的瓦頂：從簷口收到南北向的屋脊 */
  function cornerRoof(B, s, Q = QA) { const R = [[2417, -742.6], [2414.4, -731.2]].map(p => [p[0] - 2411 + s.poly[0][0], 10.7, p[1] + 746.2 + s.poly[0][1]]), p = i => [s.poly[i][0], 8.7, s.poly[i][1]]; B.quad(p(0), p(1), R[1], R[0], Q.tl); B.tri(p(1), p(2), R[1], Q.t2); B.quad(p(2), p(3), R[0], R[1], Q.tl); B.tri(p(3), p(4), R[0], Q.t2); B.tri(p(4), p(0), R[0], Q.t2) }

  /* 圓柱：和 GY.Batch.cyl 相同（一般模式沒有載入 gy-core.js，所以這裡自己有一份） */
  function cyl(f, u, v, y, r0, r1, h, col, n = 6) { for (let i = 0; i < n; i++) { const A = i / n * 6.2832, D = (i + 1) / n * 6.2832, P = (t, r, k) => f(u + Math.cos(t) * r, y + k, v + Math.sin(t) * r); this.quad(P(A, r0, 0), P(D, r0, 0), P(D, r1, h), P(A, r1, h), col); if (r1 > .02) this.tri(P(A, r1, h), P(D, r1, h), f(u, y + h, v), col) } }

  /* 往 ZHONGHE.group 的材料裡加面：B 和 js/gy-core.js 的 GY.Batch 用法相同；bar＝細桿 */
  function kit(o) {
    const put = (P, col) => { const [a, b, d] = P, e = b.map((v, i) => v - a[i]), g = d.map((v, i) => v - a[i]), n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]], L = Math.hypot(...n); if (L < 1e-7) return; for (const p of P) { o.pos.push(...p); o.nor.push(n[0] / L, n[1] / L, n[2] / L); o.col.push(col.r, col.g, col.b) } };
    const B = { g: 0, tri: (a, b, d, col) => put([a, b, d], col), quad: (a, b, d, e, col) => { put([a, b, d], col); put([a, d, e], col) }, box(f, u, v, y, lu, lv, h, col) { const P = (a, b, e) => f(u + a * lu / 2, y + e * h, v + b * lv / 2), p = [P(-1, -1, 0), P(1, -1, 0), P(1, 1, 0), P(-1, 1, 0), P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1)]; for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) this.quad(p[i], p[j], p[j + 4], p[i + 4], col); this.quad(p[4], p[5], p[6], p[7], col); this.quad(p[0], p[1], p[2], p[3], col) } };
    B.cyl = cyl;
    const bar = (p, q, w, col) => { const d = q.map((v, i) => v - p[i]), L = Math.hypot(...d), t = d.map(v => v / L), a = Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0], n = [t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]], l = Math.hypot(...n), u = n.map(v => v / l * w), v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], P = (e, i, j) => e.map((x, k) => x + u[k] * i + v[k] * j); for (const [i, j, k, m] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) B.quad(P(p, i, j), P(q, i, j), P(q, k, m), P(p, k, m), col) };
    return { B, bar, put }
  }
  /* 今天／修復後兩組，依年份切換（js/years.js 呼叫）。2035 年只是假設：2022 年 12 月通過修復計畫後，沒有查到公布的完工時程 */
  const FY = 2035, now = new T.Group(), fut = new T.Group(); fut.visible = false; let base = 0;
  const year = Y => { const p = Y !== null && Y >= FY ? 1 : 0; if (p === base) return false; base = p; now.visible = !p; fut.visible = !!p; return true };
  /* 正廳前面和長沙街側的三塊矮房子：修復後會換掉，所以從周邊的大網格拿出來自己畫（js/surroundings.js 呼叫，顏色沿用那邊抽到的） */
  const LOW = [], low = (q, w, r) => { const k = q[2] + ',' + q[3]; if (k !== '2386.3,-754.4' && k !== '2385.9,-752.8' && k !== '2399.1,-745.5') return false; LOW.push([q, w, r]); return true };

  /* ---------- 今天 ---------- */
  function build() {
    const G = ZHONGHE.group(2405, -738, now), { C, K, done } = G, s = site(), c = C, { B, bar } = kit(K.o);
    const TN = c('#d8d7c2'), RB = c('#c3c2b0'), ST = c('#7f8b94'), RS = c('#86694a'), CG = c('#b9bdb8'), TR = c('#cfc6b4'), T2 = c('#b7af9f'), BL = c('#3d7c8c'), B3 = c('#6fae9f'), CN2 = c('#c4cdb8'), C3 = c('#a9b5a4'), SH = c('#6f716e'), S2 = c('#5a6468'), S3 = c('#7a6a5c'), IR = c('#8f8676'), I2 = c('#7a7264'), VN = c('#5f7a3c');

    /* 前棟街屋、鷹架與鐵皮圍邊 */
    corner(B, s);
    for (const f of [s.N, s.C, s.X]) {
      const n = Math.max(2, Math.round(f.L / 1.8)), w = f.L / n; for (let k = 0; k <= n; k++) for (const v of [.75, 1.25]) bar(f(k * w, 0, v), f(k * w, 8.7, v), .035, k % 2 ? RS : CG);
      for (let k = 0; k < n; k++) for (const [a, b] of [[.2, 2], [2, 3.8], [4, 6.1], [6.3, 8.5]]) { bar(f(k * w, a, 1.25), f((k + 1) * w, b, 1.25), .022, RS); bar(f((k + 1) * w, a, 1.27), f(k * w, b, 1.27), .022, k % 3 ? RS : CG) }
      for (const y of [2, 3.9, 6.2, 8.5]) for (const v of [.75, 1.25]) bar(f(0, y, v), f(f.L, y, v), .03, RS); B.box(f, f.L / 2, 1, 3.9, f.L, .5, .05, IR); B.box(f, f.L / 2, 1, 6.2, f.L, .5, .05, IR);
      for (const t of [.1, f.L / 2, f.L - .1]) bar(f(t, 0, 1.55), f(t, 10.9, 1.55), .11, ST)
    }
    { /* 頂棚：南北向屋脊，兩側斜下 */
      const P = [[2405.8, -742.9], [2409.7, -742.6], [2410.4, -747.3], [2424.4, -741.6], [2421.7, -728.1], [2404.1, -733.1]], R = [[2417.7, -744.4], [2415.6, -729.8]], ye = 11, yr = 12.1, v = (p, y) => [p[0], y, p[1]];
      for (const [d, a, b] of [[0, TR, c('#8d99a0')], [-.12, T2, T2]]) { B.quad(v(P[0], ye + d), v(P[1], ye + d), v(R[0], yr + d), v(R[1], yr + d), a); B.tri(v(P[1], ye + d), v(P[2], ye + d), v(R[0], yr + d), a); B.tri(v(P[0], ye + d), v(R[1], yr + d), v(P[5], ye + d), a); B.quad(v(R[0], yr + d), v(P[3], ye + d), v(P[4], ye + d), v(R[1], yr + d), b) }
      /* 圍邊：北面、東面，下緣約在二樓窗頂 */
      for (const [a, b, m] of [[P[2], P[3], R[0]], [P[3], P[4], null]]) { const e = s.wall(a[0], a[1], b[0], b[1], a === P[2] ? .4 : .9, a === P[2] ? -.9 : -.2), tp = t => { if (!m) return ye; const q = Math.hypot(m[0] - a[0], m[1] - a[1]); return t < q ? ye + (yr - ye) * t / q : ye + (yr - ye) * (e.L - t) / (e.L - q) }, n = Math.round(e.L / .5); for (let k = 0; k < n; k++) { const x = e.L * k / n, y = e.L * (k + 1) / n; B.quad(e(x, 8.6, 0), e(y, 8.6, 0), e(y, tp(y), 0), e(x, tp(x), 0), k & 1 ? TN : RB) } B.box(e, e.L / 2, 0, 8.55, e.L, .1, .1, CG) }
    }
    /* 正廳與鋼棚 */
    hall(B, s.at(0, VH - 5.4), { w: 10.6, d: 10.8, e: 3.9, r: 7 });
    { const f = s.at(0, VH), e0 = 7.3, r0 = 8.9, a = 7.6, h = 6.6; for (const [g, c1] of [[-1, CN2], [1, C3]]) { const n = 12; for (let k = 0; k < n; k++) { const u = -h + 2 * h * k / n, w = 2 * h / n; B.quad(f(u, e0, g * a), f(u + w, e0, g * a), f(u + w, r0, 0), f(u, r0, 0), k & 1 ? c1 : c1.clone().multiplyScalar(.93)) } B.box(f, 0, g * a, e0 - .28, 2 * h, .12, .3, B3) }
      for (const u of [-h, -h / 3, h / 3, h]) for (const g of [-1, 1]) { bar(f(u, e0 - .38, g * a), f(u, r0 - .38, 0), .13, Math.abs(u) === h ? B3 : BL); bar(f(u, 0, g * 6.1), f(u, e0 + .1, g * 6.1), .15, BL); bar(f(u, 5.6, g * 6.1), f(u, e0 + .45, g * 4.3), .09, BL) } }
    /* 長沙街側的矮店面：鐵捲門、石棉瓦雨棚、雜草、舊天線 */
    { const e = s.wall(2409, -744.3, 2386.3, -754.4, .4, -.9), n = 7, w = e.L / n; for (let k = 0; k < n; k++) { const t = w * (k + .5), q = [SH, S2, S3, S2][k % 4]; B.box(e, t, .05, .1, w - .35, .14, 2.45, q); for (let y = .3; y < 2.5; y += .2) B.box(e, t, .13, y, w - .4, .03, .04, IR); B.box(e, t, .1, 2.55, w - .3, .1, .45, S2); B.box(e, t - w / 2, .1, 0, .28, .24, 3.05, IR) }
      const m = 22; for (let k = 0; k < m; k++) { const a = e.L * k / m, b = e.L * (k + 1) / m; B.quad(e(a, 2.95, 1), e(b, 2.95, 1), e(b, 3.75, -2.2), e(a, 3.75, -2.2), k & 1 ? IR : I2) } bar(e(0, 2.92, 1.03), e(e.L, 2.92, 1.03), .06, CG); for (const t of [2, 9.4, 12, 17.5, 20.6]) B.box(e, t, .95, 2.95, .9, .35, .12, VN), B.box(e, t + .2, 1.04, 2.4, .14, .06, .6, VN);
      bar(e(11.2, 2.9, .3), e(11.2, 7.4, .3), .06, S3); for (let k = 0; k < 6; k++) bar(e(10.4 + k * .3, 7 + k * .06, -.35 + k * .02), e(10.4 + k * .3, 7 + k * .06, .95 - k * .02), .015, CG); bar(e(10.2, 6.98, .3), e(12.1, 7.32, .3), .015, CG) }
    for (const [q, w, r] of LOW) { const p = []; for (let i = 2; i < q.length; i += 2) p.push([q[i], q[i + 1]]); p.forEach((a, i) => { const b = p[(i + 1) % p.length]; B.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], q[0], b[1]], [a[0], q[0], a[1]], w) }); for (const t of T.ShapeUtils.triangulateShape(p.map(v => new T.Vector2(...v)), [])) B.tri(...t.map(i => [p[i][0], q[0], p[i][1]]), r) }
    XIEW.worn(B, bar, s, now);
    done(); XIEF.build(fut); for (const g of [now, fut]) g.traverse(o => { o.userData.mix = true }); S.add(now, fut);
    LMK.push({ name: '艋舺謝宅', x: 2414, z: -737.5, top: 12.5, y0: .01, r: 16, a: '市定古蹟 星光旅社 月光浴室 建發船頭行 西昌街 88 號 長沙街二段 歐陽長庚 謝溪圳 萬華', va: .75, vd: 34, ch: 6 })
  }
  /* 官方輪廓裡屬於謝宅、歷史場景另外畫的兩塊：轉角街屋、後面的四層公寓（在中軸線上，推估就是第三進改建的那棟） */
  const BATH = [2362.6, -752.8, 2360, -742, 2377.2, -738.3, 2379.4, -748.9], own = b => b[2] === CN[0] && b[3] === CN[1] || b[2] === BATH[0] && b[3] === BATH[1] && b[0] < 14;
  return { site, hall, corner, cornerRoof, quad4, own, BATH, CN, VH, Q, hx, kit, year, low, build }
})();
