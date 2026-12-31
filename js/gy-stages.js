/* 時間軸：重要建築分階段興建與增修（Sean 2026/12/31：「創建到動工、完工、增修應該會花很多年」「其他重要建築也一樣」）。
   貴陽街（GY）和台北城（FC）共用；由 js/timeline.js 載入，排在 gy-core.js 後面。
   GY.raise(N, B, y0, y1, fn, o)：N＝GY 或 FC（年代刻度）、B＝目前的 Batch、y0 動工年、y1 完工年（小數＝月份），fn＝原本畫房子的程式。
     每個面依離地高度分到一個出現年份：先地基、再一段一段的牆、最後屋頂；高的牆自動切成幾段。
     消失年份照 B.E[1]：加過 40、80 的（同一棟換樣子）原樣保留；一般的改成從屋頂往下拆，拆 o.down 年（預設 .8）。
     o.by＝(P, 高度比例) => 0–1，自訂先後（例如一進一進往後蓋）。燈在完工後才亮。fn 裡把 B.E[0] 設得比完工年還晚的（後來加蓋的部分）不動；o.next＝[y2, y3]：出現年剛好是 y3 的那一批，也在 y2–y3 間分段蓋。
   GY.raising(同上，沒有 fn)：回傳收尾用的函式，中間照平常畫，畫完呼叫它。
   GY.site(N, B, f, o)：工地。o：u,v 中心、w,d 寬深、h 高、y0,y1 起訖年、k 'timber' 大木構架（柱、樑、桁）／'scaf' 鷹架／''只有圍籬建材。
   GY.staged(N, 地標, y0, y1, 工地說法)：標籤從動工年開始出現，興建期間加註。地標的 ph＝[[從哪一年, 加註文字], …]，之後的增修也寫在這裡。
   年份出處與推估寫在各建築自己的檔案；工地的樣子（鷹架、木架、圍籬、建材）都是示意。 */
/* 年份 → 著色器用的出現、消失值（+80＝到那一年就換好，見 gy-core.js GY.patch） */
GY.on = (N, y) => N.e(y) + .001;
GY.till = (N, a, b) => [GY.on(N, a), (b == null || b >= 2027 ? 9 : N.e(b) - .001) + 80];
GY.raising = (N, B, y0, y1, o = {}) => {
  const keep = B.E; if (typeof FC !== 'undefined' && FC._isHome) { B.E = [-9, 9]; return () => { B.E = keep } }   /* 一般模式只要今天的樣子 */
  const L = [], KS = ['E', 'g', 'K', 'sd', 'st', 'fl', 'y0', 'loc'], done = GY.on(N, y1); let lo = 1e9, hi = -1e9, lo2 = 1e9, hi2 = -1e9;
  const add = (P, col) => { const s = {}; for (const k of KS) if (k in B) s[k] = B[k]; let a = 1e9, b = -1e9; for (const p of P) { a = Math.min(a, p[1]); b = Math.max(b, p[1]) } if (s.E[0] <= done + 1e-4) { lo = Math.min(lo, a); hi = Math.max(hi, b) } else { lo2 = Math.min(lo2, a); hi2 = Math.max(hi2, b) } L.push([P, col, s, a, b]) };
  const own = Object.prototype.hasOwnProperty.call(B, 'put') ? B.put : null;
  const raw = own || Object.getPrototypeOf(B).put;
  B.put = (P, col) => {
    if (B._site) return raw.call(B, P, col);   /* 工地自己有起訖年 */
    const [a, b, c, d] = P; if (d && Math.abs(a[1] - b[1]) < .4 && Math.abs(c[1] - d[1]) < 1.2 && Math.abs(d[1] - a[1]) > 4) { const n = Math.ceil(Math.abs(d[1] - a[1]) / 3), M = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t); for (let i = 0; i < n; i++) add([M(a, d, i / n), M(b, c, i / n), M(b, c, (i + 1) / n), M(a, d, (i + 1) / n)], col) } else add(P, col)
  };
  B.E = [done, keep[1]];
  return () => {
    if (own) B.put = own; else delete B.put;
    const st = {}; for (const k of KS) if (k in B) st[k] = B[k];
    const H = Math.max(.5, hi - lo), dn = o.down == null ? .8 : o.down;
    for (const [P, col, s, a, b] of L) {
      Object.assign(B, s); let [ea, eb] = s.E; const k = Math.max(0, Math.min(1, ((a + b) / 2 - lo) / H));
      if (ea <= done + 1e-4) { const t = o.by ? o.by(P, k) : k < .02 ? 0 : .1 + .9 * k; ea = GY.on(N, y0 + (y1 - y0) * Math.max(0, Math.min(1, t))) }
      else if (o.next && Math.abs(ea - N.e(o.next[1])) < .004) ea = GY.on(N, o.next[0] + (o.next[1] - o.next[0]) * (.05 + .95 * Math.max(0, Math.min(1, ((a + b) / 2 - lo2) / Math.max(.5, hi2 - lo2)))));
      if (eb < 20) eb = eb >= 9 ? 89 : N.e(N.year(eb) - dn * k) + 80;
      B.E = [ea, eb]; B.put(P, col)
    }
    Object.assign(B, st); B.E = keep
  }
};
GY.raise = (N, B, y0, y1, fn, o) => { const end = GY.raising(N, B, y0, y1, o); try { fn() } finally { end() } };
/* 先後：一進一進往裡蓋。f 的 v 軸方向由 f 本身算；n 進，每進內再依高度 */
GY.byRow = (f, v0, v1, n) => { const a = f(0, 0, 0), b = f(0, 0, 1), dx = b[0] - a[0], dz = b[2] - a[2]; return (P, k) => { let x = 0, z = 0; for (const p of P) { x += p[0] / P.length; z += p[2] / P.length } const v = (x - a[0]) * dx + (z - a[2]) * dz, i = Math.max(0, Math.min(n - 1, Math.floor((v - v0) / (v1 - v0) * n))); return k < .02 ? i / n * .6 : (i + .15 + .85 * k) / n } };
GY.site = (N, B, f, o) => {
  if (typeof FC !== 'undefined' && FC._isHome) return;
  const { u = 0, v = 0, w, d, h, y0, y1, k = 'scaf', fence = true, pile = true } = o, C = GY.col, E0 = B.E, g0 = B.g, D = y1 - y0, S0 = B._site, BM = C('#a58a52'), WD = C('#8a5f3c'), WD2 = C('#6f4a33'), TL = C('#8f5342'), ST = C('#a9a496'), at = (a, b) => { B.E = GY.till(N, y0 + D * a, y0 + D * b) }, hw = w / 2, hd = d / 2, bx = (a, b, y, lu, lv, lh, c) => B.box(f, u + a, v + b, y, lu, lv, lh, c); B.g = 0;
  B._site = 1; at(0, 1);
  if (fence) for (const s of [-1, 1]) { for (const [a, b, L, q] of [[0, s * (hd + 4), w + 8, 1], [s * (hw + 4), 0, d + 8, 0]]) { bx(a, b, .5, q ? L : .08, q ? .08 : L, .12, BM); bx(a, b, 1.3, q ? L : .08, q ? .08 : L, .12, BM); const n = Math.max(2, Math.round(L / 6)); for (let i = 0; i <= n; i++) { const t = L * (i / n - .5); bx(q ? t : a, q ? b : t, 0, .14, .14, 1.7, WD2) } } }
  if (pile) { const p = hw + 1.9; for (let i = 0; i < 4; i++) bx(-p, -hd * .5 + i * .34, .1 + (i % 2) * .3, .3, .3, .3, WD), B.box(f, u - p, v + hd * .2, .1 + i * .28, .9, 5, .24, i & 1 ? WD : WD2); bx(p, -hd * .3, .1, 1.7, 3, 1.1, k === 'timber' ? TL : C('#9a4a38')); bx(p, hd * .25, .1, 1.9, 1.9, .8, ST) }
  if (k === 'timber') {
    /* 大木構架：立柱 → 架樑 → 上桁；牆和瓦蓋好後被包在裡面，完工時收掉 */
    const nu = Math.max(2, Math.round(w / 4)), nv = Math.max(1, Math.round(d / 4)), e = h * .62, U = i => -hw + .4 + (w - .8) * i / nu, V = j => -hd + .4 + (d - .8) * j / nv;
    at(.12, 1); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) bx(U(i), V(j), .3, .32, .32, e, WD);
    at(.28, 1); for (let j = 0; j <= nv; j++) bx(0, V(j), e, w - .6, .26, .34, WD2); for (let i = 0; i <= nu; i++) bx(U(i), 0, e + .3, .26, d - .6, .34, WD);
    at(.4, 1); for (let i = 0; i <= nu; i++) { bx(U(i), 0, e + .6, .26, .26, h - e - .7, WD); for (const s of [-1, 1]) bx(U(i), s * hd * .5, e + .6, .22, .22, (h - e) * .42, WD) } for (const [b, y] of [[0, h - .3], [-hd * .5, e + (h - e) * .48], [hd * .5, e + (h - e) * .48]]) bx(0, b, y, w + .4, .24, .24, WD2)
  } else if (k === 'scaf') {
    const nu = Math.max(2, Math.round(w / 4.4)), nv = Math.max(2, Math.round(d / 4.4)), n = Math.max(1, Math.round(h / 3.4)), q = 1.3;
    for (let l = 0; l < n; l++) { const y = h * l / n, dh = h / n; at(.06 + .8 * l / n, 1); for (const s of [-1, 1]) { for (let i = 0; i <= nu; i++) bx(-hw - q + (w + 2 * q) * i / nu, s * (hd + q), y, .15, .15, dh + .4, BM); for (let j = 1; j < nv; j++) bx(s * (hw + q), -hd - q + (d + 2 * q) * j / nv, y, .15, .15, dh + .4, BM); bx(0, s * (hd + q), y + dh - .1, w + 2 * q, .13, .13, BM); bx(s * (hw + q), 0, y + dh - .1, .13, d + 2 * q, .13, BM); bx(0, s * (hd + q * .6), y + dh - .25, w + 2 * q, .8, .08, WD) } }
  }
  B.E = E0; B.g = g0; B._site = S0
};
GY.staged = (N, l, y0, y1, how = '興建中') => { if (!l.f) { if (l.E[1] < 9) l.E[1] += .14; l.f = 1 } l.E[0] = N.e(y0) + .01; l.y = Math.floor(y1); l.pre = [Math.floor(y0), '此時' + (/中$/.test(how) ? '還在' + how : how)]; l.ph = [[y0, `（${how}）`], [y1, '']].concat(l.ph || []); return l };
/* 標籤此時要加的註 */
GY.phase = (l, y) => { let t = ''; for (const [a, s] of l.ph) if (y + .02 >= a) t = s; return t };
