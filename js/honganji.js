/* ---------- 西本願寺（淨土真宗本願寺派臺灣別院，中華路一段 174 號）：從空地、1901 年第一代本堂，到今天的西本願寺廣場（Sean 2027/1/1：「讓西本願寺也有時間軸能回到當初建寺的模樣，還有中間過程」） ----------
   寫法同 js/oldhouses.js：一份建模給今天和歷史兩個場景。這支放共用零件（日式大屋頂、廳堂、欄杆、樹）和 1934 年以前就有的五棟；
   js/honganji-old.js 放第一代本堂、戰後違建、火災、整修；js/honganji-wall.js 放外牆「台灣歷史風貌雕繪」。
   年份：1900/5–1901/9 第一代本堂、集會所；御廟所 1921/10–1923/2；樹心會館 1922/6–1923/2；鐘樓 1922/11–1923/2；1924/1/11 集會所燒掉；輪番所 1924/5–9；
   第二代本堂 1930/6 發包、1931/5 上棟、1931 年底完工（寬約 34 m、高約 23 m）；庫裡 1933/11–1934/4；山門、參道 1934；1975/4/5 火災燒掉本堂木造部分和御廟所；
   2005/7 拆除地上違建、2005/8 樹心會館失火只剩磚牆；2006 公告古蹟；2011/5 動工修復、2013 開放。
   出處：現地解說牌（Sean 的照片）、林小昇之米克斯拼盤〈臺北西本願寺〉、維基百科、內政部臺灣宗教文化地圖。1955 或 1954 年理教進駐、1975 或 1976 年火災，各家說法略有出入，照解說牌。
   位置：中研院 1937 年前後的市街圖、1945／1974／2003 空拍圖、國土測繪中心 2024 正射影像，誤差約 2–4 m。
   推估：第一代本堂拆除年（1930）、山門與庫裡消失的年份、立面細部尺寸、材料顏色、違建的排列和先後；1975 年以後蓋在臺座上的理教堂外形 */
const HGJ = (() => {
  const Q = OLDH.hx({ tl: '#4a4d50', t2: '#3f4245', tg: '#6c6f6e', wd: '#4a3527', w2: '#5d4433', w3: '#33261d', wh: '#d9d4c6', w4: '#cbc4b2', st: '#a19d93', s2: '#8d8981', s3: '#b4b0a6', rc: '#8f8d88', r2: '#7c7a75', bk: '#a8644c', b2: '#96533f', gl: '#39434a', gr: '#7c9c4c', g2: '#64853f', g3: '#4f6e37', g4: '#3d5a2e', tr: '#5b4a3a', sl: '#595d61', s4: '#4e5256', pb: '#dcd8cd', so: '#9b8a6b', cp: '#6f8f80', go: '#c2a04c', rd: '#b0493a', bz: '#454a42', da: '#1f1c1a', gs: '#77858c', pv: '#9a968c', cr: '#e8e0cb', rn: '#8d5a3c', gy: '#8a8f92', bl: '#5b7c92', gn: '#5d8a6c' });
  const AX = [-.235, .972];   /* 1920 年代以後各棟共同的軸線：u 沿中華路往南，v 往西（本堂朝東，正面是 −v） */

  /* ---------- 共用零件 ---------- */
  function kit(D) {
    const { B, P } = D, K = { Q };
    /* 座標框：a＝u 的方向（單位向量）；v 是 u 右轉 90° */
    K.at = (x, z, [c, s] = AX) => (u, y, v) => P(x + c * u - s * v, y, z + s * u + c * v);
    K.rot = f => (u, y, v) => f(-v, y, u);            /* 轉 90°：屋脊改成沿 v */
    K.flip = f => (u, y, v) => f(-u, y, -v);
    K.lift = (f, h) => (u, y, v) => f(u, y + h, v);
    const bx = K.bx = (f, u, v, y, lu, lv, h, c) => B.box(f, u, v, y, lu, lv, h, c);
    /* 分段興建：今天的場景直接畫完 */
    K.build = (y0, y1, end, fn, o) => D.era(y1, end, () => { if (D.hist) GY.raise(GY, B, y0, y1, fn, o); else fn() });
    K.site = (f, o) => { if (D.hist) GY.site(GY, B, f, o) };
    /* 日式屋頂。屋脊沿 u；W 寬、Dp 深（含出簷）、y 簷口高、H 到屋脊；g＝下半四坡佔多少（1＝寄棟或寶形，<1＝歇山，0＝切妻）；lift 翹角 */
    K.roof = (f, u, v, y, W, Dp, H, { g = .45, lift = .5, col = Q.tl, nu = 12, nt = 7, wall = Q.wh, bd = Q.w2, under = Q.w2, rw = .45, rh = .55, ks = 1, ov = .7, cv = .42, eave = .26 } = {}) => {
      const hw = W / 2, hd = Dp / 2, h = t => H * ((1 - cv) * t + cv * t * t), w = t => g > 0 ? hw - hd * ks * Math.min(t, g) + (t > g + 1e-6 ? ov : 0) : hw, dk = col.clone().multiplyScalar(.86), T0 = []; for (let i = 0; i <= nt; i++) T0.push(i / nt); if (g > 0 && g < 1) { T0.push(g, g + 2e-6); T0.sort((a, b) => a - b) }
      const up = (s, t) => lift * Math.abs(s) ** 4 * (1 - t) ** 3, F = (s, t, k, e = 0) => f(u + w(t) * s, y + h(t) + up(s, t) - e, v + k * hd * (1 - t)), G = (s, t, k, e = 0) => f(u + k * w(t), y + h(t) + up(s, t) - e, v + s * hd * (1 - t));
      for (const k of [-1, 1]) for (let i = 0; i < T0.length - 1; i++) { const a = T0[i], b = T0[i + 1]; if (b - a < 1e-4) continue; const a1 = Math.abs(a - g) < 1e-5 && g < 1 && g > 0 ? g + 2e-6 : a; for (let j = 0; j < nu; j++) { const s = j / nu * 2 - 1, q = (j + 1) / nu * 2 - 1; B.quad(F(s, a1, k), F(q, a1, k), F(q, b, k), F(s, b, k), j & 1 ? dk : col) } }
      if (g > 0) for (const k of [-1, 1]) { const nv = Math.max(4, Math.round(nu * Dp / W / 2) * 2); for (let i = 0; i < T0.length - 1; i++) { const a = T0[i], b = Math.min(T0[i + 1], g); if (a >= g - 1e-5 || b - a < 1e-4) continue; for (let j = 0; j < nv; j++) { const s = j / nv * 2 - 1, q = (j + 1) / nv * 2 - 1; B.quad(G(s, a, k), G(q, a, k), G(q, b, k), G(s, b, k), j & 1 ? dk : col) } } }
      /* 山牆與破風板 */
      if (g < 1) for (const k of [-1, 1]) { const X = u + k * (w(g * .999) - (g > 0 ? .25 : .5)), E = u + k * w(1), n = 6, yy = t => y + h(t), z = (t, s) => v + s * hd * (1 - t); for (let i = 0; i < n; i++) { const a = g + (1 - g) * i / n, b = g + (1 - g) * (i + 1) / n; B.quad(f(X, yy(a) - .1, z(a, -1)), f(X, yy(a) - .1, z(a, 1)), f(X, yy(b) - .1, z(b, 1)), f(X, yy(b) - .1, z(b, -1)), wall); for (const s of [-1, 1]) { B.quad(f(E, yy(a), z(a, s)), f(E, yy(b), z(b, s)), f(E, yy(b) - rh * .9, z(b, s)), f(E, yy(a) - rh * .9, z(a, s)), bd); D.bar(f(E - k * .15, yy(a) + .1, z(a, s)), f(E - k * .15, yy(b) + .1, z(b, s)), rw * .32, dk) } }
        if (hd * (1 - g) > 2.5) { bx(f, X + k * .06, v, yy(g) + (H - h(g)) * .3, .1, hd * (1 - g) * .9, .22, bd); bx(f, X + k * .06, v, yy(g), .1, .24, (H - h(g)) * .8, bd) } }
      /* 角脊、正脊、鬼瓦 */
      if (g > 0) for (const a of [-1, 1]) for (const b of [-1, 1]) { const m = 5; for (let i = 0; i < m; i++) { const t = g * i / m, q = g * (i + 1) / m, c = t => f(u + a * w(Math.min(t, g - 1e-4)), y + h(t) + up(1, t) + .12, v + b * hd * (1 - t)); D.bar(c(t), c(q), rw * .36, dk) } bx(f, u + a * (hw - .5), v + b * (hd - .5), y + lift * .8 + .05, rw, rw, rw * .9, dk) }
      const L = 2 * w(1); if (L > .6) { bx(f, u, v, y + H - .15, L + .1, rw, rh + .15, dk); bx(f, u, v, y + H + rh, L + .2, rw * 1.3, .1, col); for (const k of [-1, 1]) bx(f, u + k * L / 2, v, y + H - .25, .3, rw * 1.9, rh + .75, dk) }
      /* 簷口與簷底 */
      const ring = (a, b) => { const n = 8; for (const k of [-1, 1]) { for (let j = 0; j < n; j++) { const s = j / n * 2 - 1, q = (j + 1) / n * 2 - 1; for (const R of g > 0 ? [F, G] : [F]) { B.quad(R(s, 0, k), R(q, 0, k), R(q, 0, k, eave), R(s, 0, k, eave), bd); const I = (s, k) => R === F ? f(u + s * a, y + .15, v + k * b) : f(u + k * a, y + .15, v + s * b); B.quad(R(s, 0, k, eave), R(q, 0, k, eave), I(q, k), I(s, k), under) } } } }; ring(g > 0 ? hw * .62 : hw, hd * .62)
    };
    /* 唐破風：中間拱起、兩端翹的門廊頂。沿 v 從 v0 到 v1，中心 u */
    K.kara = (f, u, v0, v1, y, W, H, { col = Q.tl, th = .32, n = 14 } = {}) => { const c = i => { const s = i / n * 2 - 1; return [u + s * W / 2, y + H * (.5 + .5 * Math.cos(Math.PI * s)) + .1 * s * s * s * s * H] }, d2 = col.clone().multiplyScalar(.84); for (let i = 0; i < n; i++) { const [a, p] = c(i), [b, q] = c(i + 1); B.quad(f(a, p, v0), f(b, q, v0), f(b, q, v1), f(a, p, v1), i & 1 ? col : d2); B.quad(f(a, p - th, v0 + .1), f(b, q - th, v0 + .1), f(b, q - th, v1), f(a, p - th, v1), Q.w2); for (const v of [v0, v1]) B.quad(f(a, p, v), f(b, q, v), f(b, q - th, v), f(a, p - th, v), Q.wd) } bx(f, u, (v0 + v1) / 2, y + H - .02, .4, Math.abs(v1 - v0) + .2, .3, d2) };
    /* 廳堂：白牆、木柱、橫木、格子門；open＝正面（−v）不做牆 */
    K.hall = (f, u, v, y, w, d, h, { nu = 7, nv = 5, pw = .28, wall = Q.wh, post = Q.wd, door = Q.w3, low = .62, front = 1, back = 0 } = {}) => {
      bx(f, u, v, y, w - .1, d - .1, h, wall); for (let i = 0; i <= nu; i++) for (const s of [-1, 1]) bx(f, u + w * (i / nu - .5), v + s * d / 2, y, pw, pw, h, post); for (let j = 1; j < nv; j++) for (const s of [-1, 1]) bx(f, u + s * w / 2, v + d * (j / nv - .5), y, pw, pw, h, post);
      for (const k of [0, low, .95]) for (const s of [-1, 1]) { bx(f, u, v + s * d / 2, y + h * k, w + .1, .2, .24, post); bx(f, u + s * w / 2, v, y + h * k, .2, d + .1, .24, post) }
      const dr = (g, t, L) => { const H = h * low - .24; B.g = .22; bx(g, t, 0, y + .24, L * .84, .1, H, Q.cr); B.g = 0; for (const k of [-.42, -.21, 0, .21, .42]) bx(g, t + L * k, .06, y + .24, .09, .1, H, door); for (const k of [0, .33, .66, .96]) bx(g, t, .06, y + .24 + H * k, L * .84, .09, .07, door) };
      if (front) for (let i = 0; i < nu; i++) dr((a, b, c) => f(a, b, v - d / 2 - c), u + w * ((i + .5) / nu - .5), w / nu); if (back) for (let i = 0; i < nu; i++) dr((a, b, c) => f(a, b, v + d / 2 + c), u + w * ((i + .5) / nu - .5), w / nu);
      if (front > 1) for (const s of [-1, 1]) for (let j = 0; j < nv; j++) dr((a, b, c) => f(u + s * (w / 2 + c), b, a), v + d * ((j + .5) / nv - .5), d / nv)
    };
    /* 木欄杆（三道橫木、柱頭有寶珠）：p、q＝[u, v] */
    K.rail = (f, p, q, y, { h = .95, col = Q.w2, n, end = 1 } = {}) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = n || Math.max(1, Math.round(L / 2)), at = (t, k) => f(p[0] + (q[0] - p[0]) * t, y + k, p[1] + (q[1] - p[1]) * t); for (const [k, r] of [[.9, .07], [.55, .045], [.22, .045]]) D.bar(at(0, h * k), at(1, h * k), r, col); for (let i = 0; i <= m; i++) { const t = i / m, e = end && (i === 0 || i === m); D.bar(at(t, 0), at(t, h * (e ? 1.25 : .9)), e ? .11 : .055, col); if (e) { const c = (a, b, d) => { const o = at(t, 0); return [o[0] + a, o[1] + b, o[2] + d] }; D.ball(c, 0, 0, h * 1.25, .13, col) } } };
    /* 石階：往 −v 走下去，頂端在 v、寬 w、共 n 階 */
    K.steps = (f, u, v, y1, w, n, r, run, col, c2) => { for (let i = 0; i < n; i++) bx(f, u, v - run * (i + .5), 0, w, run, y1 - r * (i + 1) + (i === n - 1 ? .02 : 0), i & 1 ? col : c2 || col) };
    /* 樹 */
    K.tree = (x, z, s, k = 0, bare = 0) => { const f = K.at(x, z, [1, 0]), r = i => OLDH.hash(x + i * 3.1, z), L = [Q.g3, Q.g4, Q.g2][k % 3]; D.cyl(f, 0, 0, 0, .2 * s / 6, .12 * s / 6, s * .5, Q.tr, 5); for (let i = 0; i < (bare ? 2 : 5); i++) { const a = i * 1.257 + r(i) * 1.2, d = i ? s * .2 : 0, q = s * (i ? .2 : .25) * (.85 + r(i + 7) * .4); blob(f, Math.cos(a) * d, s * (.36 + r(i + 3) * .2) + (i ? 0 : s * .12), Math.sin(a) * d, q, i & 1 ? L : L.clone().multiplyScalar(.86)) } };
    const blob = (f, u, y, v, r, col) => { const R = [[0, .1], [.72, .28], [1, .55], [.78, 1.1], [.25, 1.5], [0, 1.56]], n = 7; for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < n; j++) { const p = (k, t) => { const a = t / n * 6.2832 + k * .4, [q, h] = R[k]; return f(u + Math.cos(a) * r * q, y + h * r, v + Math.sin(a) * r * q) }; B.quad(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), col) } };
    K.hedge = (f, u0, u1, v, d = .9, h = .8) => { const n = Math.max(1, Math.round((u1 - u0) / 1.6)); for (let i = 0; i < n; i++) bx(f, u0 + (u1 - u0) * (i + .5) / n, v, 0, (u1 - u0) / n + .02, d * (.9 + .2 * OLDH.hash(i, u0)), h * (.88 + .2 * OLDH.hash(i, v)), i & 1 ? Q.g3 : Q.g2) };
    /* 平鋪的地面：點照主頁座標給，一律朝上（全頁防閃爍規則會把背面往後推） */
    K.flat = (p, y, col) => { for (const t of T.ShapeUtils.triangulateShape(p.map(v => new T.Vector2(...v)), [])) { const [a, b, c] = t.map(i => p[i]), up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0; B.tri(...(up ? [a, b, c] : [a, c, b]).map(v => P(v[0], y, v[1])), col) } };
    return K
  }

  /* ---------- 各棟 ---------- */
  const C = { hon: [3027.8, -660.5], bell: [3083, -636.5], gate: [3092, -655], byo: [3030, -626] };
  /* 第二代本堂：臺座（一層樓高的鋼筋混凝土造）、階梯。今天還在 */
  const TY = 4.35, HW = 16, HD = 12.9;
  function base(D, K) {
    const f = K.at(...C.hon), { bx } = K, { B } = D;
    bx(f, 0, 0, 0, HW * 2, HD * 2, TY - .3, Q.rc); bx(f, 0, 0, TY - .3, HW * 2 + .7, HD * 2 + .7, .3, Q.st); bx(f, 0, 0, 0, HW * 2 + .5, HD * 2 + .5, .55, Q.s2);
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const t = -HD + 2 + i * 3.6; bx(f, s * (HW + .02), t, 1.5, .1, 2.2, 1.3, Q.gl); bx(f, s * (HW + .07), t, 2.1, .06, 2.2, .08, Q.w4); bx(f, s * (HW + .07), t, 1.5, .06, .08, 1.3, Q.w4) }
    for (const s of [-1, 1]) for (const u of [11.4, 14.1]) { bx(f, s * u, -HD - .02, 1.5, 1.7, .1, 1.3, Q.gl); bx(f, s * u, -HD - .07, 2.1, 1.7, .06, .08, Q.w4) }
    /* 大階梯：下段 21 階、平台、上段 7 階切進臺座（照 Sean 的照片） */
    const r = TY / 28, run = .33, V = -HD - .35; K.steps(f, 0, V - 1.3, TY - r * 7, 17.6, 21, r, run, Q.st, Q.s2); bx(f, 0, V - .65, 0, 17.6, 1.3, TY - r * 7, Q.st);
    for (let i = 0; i < 7; i++) bx(f, 0, V + .12 - i * .16, 0, 12.4, .34, TY - r * i - .02, i & 1 ? Q.st : Q.s2);
    for (const s of [-1, 1]) { const a = (v, y) => f(s * 9.05, y, v), v0 = V - 1.3, v1 = v0 - 21 * run, y0 = TY - r * 7; B.quad(a(v0, 0), a(v0, y0 + .15), a(v1, .15), a(v1, 0), Q.st); for (const [k, w] of [[.95, .11], [.55, .08]]) D.bar(a(v0, y0 + k), a(v1, k), w, Q.s3); for (let i = 0; i <= 4; i++) { const t = i / 4; D.bar(a(v0 + (v1 - v0) * t, y0 * (1 - t)), a(v0 + (v1 - v0) * t, y0 * (1 - t) + (i % 4 ? .95 : 1.35)), i % 4 ? .1 : .17, Q.s3) } for (const [k, w] of [[.95, .1], [.55, .07]]) D.bar(a(v0, y0 + k), a(V, y0 + k), w, Q.s3); D.bar(a(V, y0), a(V, y0 + 1.3), .15, Q.s3) }
    for (const s of [-1, 1]) { K.rail(f, [s * 6.5, -HD - .1], [s * HW, -HD - .1], TY); K.rail(f, [s * HW, -HD - .1], [s * HW, HD], TY, { n: 9 }) } K.rail(f, [-HW, HD], [HW, HD], TY, { n: 11 })
  }
  /* 第二代本堂木造部分：七開間、正面向拜四柱、大歇山頂 */
  function hondo(D, K) {
    const f = K.at(...C.hon), { bx } = K; K.hall(f, 0, 1, TY, 27, 21, 5.2, { nu: 7, nv: 6, pw: .42, front: 2 }); bx(f, 0, 1, TY + 5, 28, 22, .5, Q.w2);
    for (let i = 0; i <= 7; i++) bx(f, -14.6 + i * 29.2 / 7, -11.9, TY, .46, .46, 5, Q.wd); for (const s of [-1, 1]) for (let j = 1; j < 6; j++) bx(f, s * 14.6, -11.9 + j * 4.6, TY, .46, .46, 5, Q.wd); bx(f, 0, -11.9, TY + 4.4, 29.8, .34, .55, Q.w2); for (const s of [-1, 1]) bx(f, s * 14.6, 0, TY + 4.4, .34, 24.5, .55, Q.w2);
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) bx(f, -14.6 + i * 29.2 / 7, s * 12.3, TY + 5, 1.1, 1.1, .5, Q.wh);
    K.roof(f, 0, 0, TY + 5.5, 38, 31.5, 13.2, { g: .36, lift: 1.3, nu: 30, nt: 10, rw: .8, rh: 1.15, ov: 1.2, cv: .5, eave: .5 });
    /* 向拜：大屋頂往前伸的一段 */
    for (const u of [-6.6, -2.2, 2.2, 6.6]) { bx(f, u, -17.4, TY * .36, .5, .5, TY * .64 + 4.1, Q.wd); bx(f, u, -17.4, TY * .36 - .25, .9, .9, .35, Q.s3) } bx(f, 0, -17.4, TY + 3.5, 14.4, .4, .6, Q.w2);
    { const n = 16, W = 8.6, a = (s, v, y) => f(s * W, y + .7 * s ** 4, v); for (let i = 0; i < n; i++) { const s = i / n * 2 - 1, q = (i + 1) / n * 2 - 1, c = i & 1 ? Q.t2 : Q.tl; D.B.quad(a(s, -19.4, TY + 4.5), a(q, -19.4, TY + 4.5), f(q * W, TY + 7.1, -12.6), f(s * W, TY + 7.1, -12.6), c); D.B.quad(a(s, -19.4, TY + 4.5), a(q, -19.4, TY + 4.5), a(q, -19.4, TY + 4.05), a(s, -19.4, TY + 4.05), Q.w2); D.B.quad(a(s, -19.4, TY + 4.05), a(q, -19.4, TY + 4.05), f(q * W, TY + 5.4, -13), f(s * W, TY + 5.4, -13), Q.w2) } for (const s of [-1, 1]) { D.B.quad(a(s, -19.4, TY + 4.5), f(s * W, TY + 7.1, -12.6), f(s * W, TY + 5.4, -13), a(s, -19.4, TY + 4.05), Q.wd) } }
  }
  /* 御廟所：磚造臺基，重簷寶形頂、相輪，入口唐破風（解說牌：重簷、尖頂四坡水、入口為唐門樣式） */
  const BH = 1.25;
  function byoBase(D, K) { const f = K.at(...C.byo), { bx } = K; bx(f, 0, 0, 0, 15.6, 17, BH, Q.s2); bx(f, 0, 0, BH - .16, 15.8, 17.2, .18, Q.so) }
  function byo(D, K) {
    const f = K.at(...C.byo), { bx } = K, Y = BH + .05; for (let i = 0; i < 6; i++) bx(f, 0, -8.7 - i * .36, 0, 6, .4, BH - i * .2, Q.st);
    K.hall(f, 0, .6, Y, 11, 11, 4.3, { nu: 5, nv: 5, pw: .34 }); K.rail(f, [-7.3, -8], [-3.4, -8], Y, { n: 2 }); K.rail(f, [3.4, -8], [7.3, -8], Y, { n: 2 }); for (const s of [-1, 1]) K.rail(f, [s * 7.3, -8], [s * 7.3, 8], Y, { n: 7 });
    K.roof(f, 0, .6, Y + 4.5, 17.4, 17.4, 4.3, { g: 1, lift: .8, nu: 16, nt: 5, rw: .5 }); bx(f, 0, .6, Y + 6.5, 8.6, 8.6, 2.6, Q.wd); for (let i = 0; i <= 5; i++) for (const s of [-1, 1]) { bx(f, -4.3 + i * 1.72, .6 + s * 4.35, Y + 7, .22, .2, 2.1, Q.w4); bx(f, s * 4.35, .6 - 4.3 + i * 1.72, Y + 7, .2, .22, 2.1, Q.w4) }
    K.roof(f, 0, .6, Y + 9, 14.6, 14.6, 5, { g: 1, lift: .9, nu: 14, nt: 6, rw: .5, cv: .5 }); bx(f, 0, .6, Y + 13.7, 1.5, 1.5, .7, Q.bz); D.cyl(f, 0, .6, Y + 14.4, .16, .1, 5.2, Q.bz, 6); for (let i = 0; i < 9; i++) D.cyl(f, 0, .6, Y + 14.9 + i * .42, .52 - i * .03, .52 - i * .03, .16, Q.bz, 10); D.ball(f, 0, .6, Y + 19.5, .24, Q.bz);
    for (const s of [-1, 1]) for (const v of [-10.2, -6.4]) bx(f, s * 2.9, v, 0, .34, .34, 4.6, Q.wd); bx(f, 0, -10.2, 4, 6.4, .3, .45, Q.w2); K.kara(f, 0, -11.2, -5.4, 4.5, 8.2, 1.9)
  }
  /* 鐘樓：土丘、石座、四柱、歇山頂，屋脊和中華路平行（照 Sean 的照片） */
  const MH = 3.1;
  function mound(D, K, gr = Q.gr, rx = 11.5, rz = 10.5) { const f = K.at(C.bell[0] - 1, C.bell[1]), n = 24, R = [[1, 0], [.9, .34], [.74, .8], [.56, 1]]; for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < n; j++) { const p = (k, t) => { const a = t / n * 6.2832, w = 1 + .05 * Math.sin(a * 3 + 1); return f(Math.cos(a) * rx * R[k][0] * w, R[k][1] * (MH - .05) + .03, Math.sin(a) * rz * R[k][0] * w) }; D.B.quad(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), (j * 7 + i) % 3 ? gr : gr.clone().multiplyScalar(.93)) } for (let j = 0; j < n; j++) { const a = j / n * 6.2832, b = (j + 1) / n * 6.2832, p = a => f(Math.cos(a) * rx * .57, MH, Math.sin(a) * rz * .57); D.B.tri(p(a), p(b), f(0, MH, 0), gr) } }
  function bellBase(D, K) { const f = K.at(...C.bell), { bx } = K; bx(f, 0, 0, MH - .5, 7.6, 7.6, 1.1, Q.s2); bx(f, 0, 0, MH + .5, 7.9, 7.9, .18, Q.s3); const y = MH + .68; for (const s of [-1, 1]) { K.rail(f, [-3.7, s * 3.7], [3.7, s * 3.7], y, { h: .85, n: 4 }); K.rail(f, [s * 3.7, -3.7], [s * 3.7, 3.7], y, { h: .85, n: 4 }) } }
  function bell(D, K, { tile = Q.tl, hang = 1 } = {}) {
    const f = K.at(...C.bell), y = MH + .68, { bx } = K; for (const a of [-1, 1]) for (const b of [-1, 1]) { bx(f, a * 1.95, b * 1.95, y, .75, .75, .25, Q.s3); D.bar(f(a * 1.95, y + .2, b * 1.95), f(a * 1.72, y + 4, b * 1.72), .2, Q.wd) }
    for (const [k, r] of [[2.6, .34], [3.6, .34]]) for (const s of [-1, 1]) { bx(f, 0, s * 1.78, y + k, 4.6, .2, r, Q.w3); bx(f, s * 1.78, 0, y + k, .2, 4.6, r, Q.w3) } bx(f, 0, 0, y + 3.95, 4.3, 4.3, .35, Q.w2); bx(f, 0, 0, y + 4.3, 5, 5, .3, Q.wd);
    if (hang) { bx(f, 0, 0, y + 3.2, 3.6, .3, .36, Q.w3); D.cyl(f, 0, 0, y + 1.5, .62, .58, 1.3, Q.bz, 14); D.cyl(f, 0, 0, y + 2.8, .58, .22, .3, Q.bz, 14) }
    K.roof(f, 0, 0, y + 4.55, 9.4, 8.8, 3.1, { g: .42, lift: .55, nu: 16, nt: 7, rw: .36, rh: .42, ov: .35, wall: Q.wd, col: tile })
  }
  /* 樹心會館：丁字形磚造，木屋架、黑瓦，北面唐破風門廊。shell＝只畫磚牆 */
  const EW = [.972, .235], KA = [3060, -607], KB = [3076, -602];
  function hallWalls(D, K, ruin = 0) {
    const f = K.at(...KA, EW), g = K.at(...KB), { bx } = K, h = 4.5, W = (q, a, b, w, d, nu, nv, sk) => {
      for (const [s, L, al] of [[-1, w, 1], [1, w, 1], [-1, d, 0], [1, d, 0]]) { const n = al ? nu : nv, k = (t, y, o) => al ? q(a + t, y, b + s * (d / 2 + o)) : q(a + s * (w / 2 + o), y, b + t); bx(k, 0, -.2, 0, L, .4, .5, Q.s3); for (let i = 0; i < n; i++) { const t = L * ((i + .5) / n - .5), ww = Math.min(1.1, L / n * .5), x0 = L / n; if (sk && sk(al, s, t)) { bx(k, t, -.2, .5, x0, .4, h - .5, Q.bk); continue } bx(k, t, -.2, .5, x0, .4, .7, Q.bk); for (const e of [-1, 1]) bx(k, t + e * (x0 + ww) / 4, -.2, 1.2, (x0 - ww) / 2, .4, 2.3, e > 0 ? Q.bk : Q.b2); bx(k, t, -.2, 3.5, x0, .4, ruin ? h - 3.5 - .7 * OLDH.hash(i, s + al * 3) : h - 3.5, Q.bk); bx(k, t, -.16, 3.45, ww + .4, .5, .22, Q.s3); bx(k, t, -.16, 1.1, ww + .3, .5, .14, Q.s3); if (!ruin) { B0(k, t, ww) } } }
    }, B0 = (k, t, w) => { D.B.g = .3; bx(k, t, -.3, 1.24, w, .08, 2.2, Q.gl); D.B.g = 0; bx(k, t, -.24, 1.24, .07, .08, 2.2, Q.w3); for (const y of [1.9, 2.7]) bx(k, t, -.24, y, w, .08, .07, Q.w3) };
    W(f, 0, 0, 27, 12.6, 9, 4); W(g, 0, 0, 37, 7.4, 12, 2, (al, s, t) => !al && s < 0);
    /* 北端山牆：木門、門上小雨遮 */
    for (const s of [-1, 1]) { const e = (u, y, v) => g(s * (18.5 + v), y, u); if (!ruin || s < 0) for (let i = 0; i < 6; i++) { const a = h + i * .3, w = 7.4 * (1 - i / 6); bx(e, 0, -.2, a, w, .4, .31, i & 1 ? Q.bk : Q.b2) } } const e = (u, y, v) => g(-18.5 - v, y, u); if (!ruin) { bx(e, .3, .02, .1, 2.3, .1, 2.6, Q.rn); bx(e, .3, .09, .1, .08, .08, 2.6, Q.w3); for (const k of [-.6, .9]) bx(e, .3 + k * .8, .09, 1.5, .7, .06, .8, Q.w3) } bx(e, .3, .55, 2.95, 3.6, 1.1, .16, Q.s2)
  }
  function hallRoof(D, K) { const f = K.at(...KA, EW), g = K.at(...KB); K.roof(f, -.6, 0, 4.5, 30.5, 14.4, 3.6, { g: .7, lift: .1, nu: 26, nt: 5, rw: .36, rh: .3, ov: .2, cv: .1, wall: Q.b2 }); K.roof(g, 0, 0, 4.45, 38.6, 9, 2.5, { g: 0, lift: 0, nu: 30, nt: 4, rw: .32, rh: .26, cv: 0, wall: Q.b2, bd: Q.rn }) }
  function hallPorch(D, K) { const f = K.at(...KA, EW), { bx } = K; for (const s of [-1, 1]) for (const v of [-9.6, -6.6]) { D.cyl(f, 2.6 + s * 2.1, v, .15, .24, .2, 2.9, Q.s3, 10); bx(f, 2.6 + s * 2.1, v, 0, .7, .7, .25, Q.s2) } bx(f, 2.6, -9.6, 2.95, 5, .3, .32, Q.w2); for (const s of [-1, 1]) bx(f, 2.6 + s * 2.1, -8.2, 2.95, .28, 3.4, .32, Q.w2); bx(f, 2.6, -8, 0, 5.2, 3.6, .14, Q.st); bx(f, 2.6, -6.34, .2, 2.4, .1, 2.6, Q.rn); K.kara(f, 2.6, -10.6, -6.2, 3.15, 6.6, 1.15) }
  /* 輪番所：木造宿舍，黑瓦四坡，往北一翼 */
  function rinban(D, K) {
    const f = K.at(3083.4, -681.4, EW), { bx } = K, W = (u, v, w, d, nu, nv) => { bx(f, u, v, 0, w + .3, d + .3, .5, Q.s2); K.hall(f, u, v, .5, w, d, 2.9, { nu, nv, pw: .16, front: 1, back: 1, wall: Q.w2, post: Q.w3, low: .78 }) }; W(0, 0, 13.6, 7.6, 7, 4); W(-4.2, -6.4, 5.2, 6, 3, 3);
    K.roof(f, 0, 0, 3.5, 16, 10, 2.9, { g: .85, lift: .12, nu: 18, nt: 4, rw: .3, rh: .28, cv: .15, ov: .1, wall: Q.w2 }); K.roof(K.rot(f), -6.6, 4.2, 3.45, 9, 7.2, 2.3, { g: .8, lift: .12, nu: 10, nt: 4, rw: .3, rh: .26, cv: .15, ov: .1, wall: Q.w2 }); bx(f, 2.6, 4.6, 0, 3, 1.5, .3, Q.st); for (const s of [-1, 1]) bx(f, 2.6 + s * 1.4, 5.1, .2, .16, .16, 2.7, Q.wd); K.roof(K.rot(f), 4.4, -2.6, 2.8, 3, 4, .9, { g: 0, lift: 0, nu: 6, nt: 3, rw: .2, rh: .16, cv: .1, wall: Q.w2 })
  }
  /* 庫裡：二層木造，和本堂後側相連 */
  function kuri(D, K) { const f = K.at(3055, -686.5, EW), { bx } = K; bx(f, 0, 0, 0, 26.4, 9.4, .6, Q.s2); K.hall(f, 0, 0, .6, 26, 9, 3.1, { nu: 11, nv: 4, pw: .18, back: 1 }); K.roof(f, 0, 0, 3.7, 28.6, 11.6, 1.5, { g: .99, lift: .15, nu: 24, nt: 3, rw: .28, cv: .1 }); K.hall(f, -2, 0, 4.3, 18, 7.2, 2.7, { nu: 8, nv: 3, pw: .16, back: 1 }); K.roof(f, -2, 0, 7, 21, 10, 2.8, { g: .5, lift: .2, nu: 20, nt: 5, rw: .34, rh: .34, cv: .2, ov: .4 }); bx(f, -14.6, 5, 0, 3.4, 7.4, 3, Q.w4); K.roof(K.rot(f), 5, 14.6, 3, 8, 4.4, 1, { g: 0, lift: 0, nu: 8, nt: 2, rw: .2, rh: .2, cv: 0 }) }
  /* 山門：四腳門、歇山頂，兩側接磚牆 */
  function gate(D, K) { const f = K.at(...C.gate), { bx } = K; for (const s of [-1, 1]) { for (const v of [-1.9, 1.9]) { bx(f, s * 2.7, v, .1, .36, .36, 3.9, Q.wd); bx(f, s * 2.7, v, 0, .7, .7, .22, Q.s3) } bx(f, s * 2.7, 0, 0, .55, .55, 4.1, Q.wd); bx(f, s * 2.7, 0, 3.1, .24, 4.4, .34, Q.w2); bx(f, s * 1.4, 0, .15, 2.2, .14, 3, Q.w2); for (let i = 0; i < 4; i++) bx(f, s * (.55 + i * .55), -.1, .2, .1, .1, 2.9, Q.w3); bx(f, s * 4.1, 0, 0, 2.2, .3, 2.5, Q.wh); bx(f, s * 5.2, 0, 0, .3, .3, 2.7, Q.wd); bx(f, s * 4.1, 0, 2.5, 2.6, .9, .18, Q.tl) } bx(f, 0, 0, 3.3, 6.8, .4, .5, Q.w2); for (const v of [-1.9, 1.9]) bx(f, 0, v, 3.7, 6.6, .3, .4, Q.w2); K.roof(f, 0, 0, 4.2, 10, 7.6, 3.1, { g: .4, lift: .55, nu: 16, nt: 6, rw: .38, rh: .44, ov: .35 }); bx(f, 0, 0, 0, 7.4, 4.8, .12, Q.st) }

  /* 範圍：周邊方塊、隨機街屋與樹讓開（主頁座標）。S＝寺地，FAR＝主頁城市輪廓裡的粗略方塊，FCN＝data/cityfc.js 裡由這裡重畫的三塊 */
  const LOT = [3000, 3108, -720, -576], FAR = [[3025, -670], [3023, -661], [3010, -665], [3017, -663], [3081, -682], [3098, -673], [3061, -603]];
  const FRONT = [3105, -695, 3111, -694, 3101.5, -651, 3095, -651];   /* 外牆前面 3.5 m：樹冠會插進牆裡，照片上牆前也沒有樹 */
  const SITE = [3016, -690, 3044, -697, 3104, -699, 3098, -652, 3088, -622, 3071, -578, 3064, -580, 3063, -597, 3044, -599, 3010, -606, 3013, -646, 3006, -676], inP = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c };
  return { Q, AX, EW, C, TY, HW, HD, BH, MH, KA, KB, kit, base, hondo, byoBase, byo, mound, bellBase, bell, hallWalls, hallRoof, hallPorch, rinban, kuri, gate, LOT, FAR, SITE, inP, far: (x, z) => FAR.some(p => p[0] === x && p[1] === z), fcOwn: (x, z) => Math.abs(x - 3079) < 3 && Math.abs(z + 681) < 3 || Math.abs(x - 3096) < 3 && Math.abs(z + 669) < 3 || Math.abs(x - 3066) < 3 && Math.abs(z + 604) < 3, tree: (x, z) => inP(SITE, x, z) || inP(FRONT, x, z), park: (x, z) => x > LOT[0] && x < LOT[1] && z > LOT[2] && z < LOT[3] }
})();
