/* 台北城：城樓（石座以上）的外觀與內部。由 js/fc-core.js 的 FC.gate() 呼叫，一般模式和時間軸共用；北門外觀在 js/fc-north.js，內部在這裡。
   依據（照片：維基共享資源）：「臺北府城東門正面照」「South Gate of Taipei City 2009」「臺北府城小南門正面照」＝1966 年改建後；「台北東門」「臺北城大南門1945以前」「臺北小南門1945以前」「台北西門」＝改建前。
   東門：二樓是「回」字形雙層牆，內室四根大柱撐單簷歇山頂，簷下一圈綠釉花磚；1966 年改成水泥構造給憲警駐守（維基百科〈臺北府城東門〉）。
   南門、西門：重簷歇山，上下簷之間是綠釉花窗。小南門：柱廊式，正面雉堞、背面紅磚雙喜欄杆，斗栱帶垂花；1966 年以水泥取代木料（〈臺北府城小南門〉）。北門：同樣有內壁，成「回」字形。
   1966 年後三座都是單簷歇山、綠琉璃瓦、橘黃屋脊、白色階梯狀垛口，匾額嵌在垛口中間。
   示意：各部尺寸由照片量比例；磚的顏色（舊照是黑白）；南、西門內部比照東門的「回」字形；1966 年後的室內沒有找到照片，照水泥構造和駐守用途畫；樑架接法、樓梯口位置 */
FC.GH = (() => {
  const C = GY.col, abs = Math.abs;
  /* 沿一串點長出的脊：w 寬、t 高 */
  const strip = (B, h, P, w, t, c, top = c) => { for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, x = -(b[2] - a[2]) / L * w / 2, z = (b[0] - a[0]) / L * w / 2, q = (p, s, e) => h(p[0] + s * x, p[1] + e, p[2] + s * z); for (const s of [-1, 1]) B.quad(q(a, s, 0), q(b, s, 0), q(b, s, t), q(a, s, t), c); B.quad(q(a, -1, t), q(b, -1, t), q(b, 1, t), q(a, 1, t), top); if (!i) B.quad(q(a, -1, 0), q(a, 1, 0), q(a, 1, t), q(a, -1, t), c); if (i === P.length - 2) B.quad(q(b, -1, 0), q(b, 1, 0), q(b, 1, t), q(b, -1, t), c) } };
  /* 四個立面：第 i 面上的 (t 沿牆, y, o 往外) */
  const sides = (a, b) => [[a, (t, y, o) => [t, y, b + o], 1], [a, (t, y, o) => [-t, y, -b - o], -1], [b, (t, y, o) => [a + o, y, -t], 0], [b, (t, y, o) => [-a - o, y, t], 0]];

  /* ---------- 1884 年的城樓內部：紅尺磚地、內壁、四根大柱、抬樑、桁與椽 ---------- */
  function inner84(B, h, y, a, b, H) {
    const TL = ['#9c4a36', '#8f4231', '#a5543e'].map(C), BR = ['#8e4636', '#994e3c', '#84402f'].map(C), WD = C('#6b3a28'), WD2 = C('#7d4731'), RF = C('#b58a63'), ST = C('#8f897d'), r = GY.rand(41), ia = a * .66, ib = b * .66, nu = Math.round(a * 1.6), nv = Math.round(b * 1.6);
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u0 = -a + .1 + (2 * a - .2) * i / nu, u1 = -a + .1 + (2 * a - .2) * (i + 1) / nu, v0 = -b + .1 + (2 * b - .2) * j / nv, v1 = -b + .1 + (2 * b - .2) * (j + 1) / nv; B.quad(h(u0, y + .04, v0), h(u1, y + .04, v0), h(u1, y + .04, v1), h(u0, y + .04, v1), GY.pick(r, TL)) }
    /* 內壁：朝城內那面完整，其他三面留門 */
    const t = .34, dr = .85, dh = 2.5, wl = (u, v, lu, lv, yy, hh) => B.box(h, u, v, yy, lu, lv, hh, BR[0]); wl(0, -ib, ia * 2 + t, t, y, H);
    for (const q of [-1, 1]) { wl(q * (ia + dr) / 2, ib, ia - dr + t, t, y, H); for (const s of [-1, 1]) wl(q * ia, s * (ib + dr) / 2, t, ib - dr, y, H); wl(q * ia, 0, t, dr * 2, y + dh, H - dh) } wl(0, ib, dr * 2, t, y + dh, H - dh);
    /* 磚縫：室內三面 */
    const cr = (P, L) => { for (let k = 0; k < Math.floor(H / .3); k++) { let u = -L - (k & 1 ? .3 : 0); while (u < L) { const p = Math.max(-L, u) + .015, q = Math.min(L, u + .62) - .015; if (q > p + .05 && r() < .55) B.quad(P(p, y + k * .3 + .02), P(q, y + k * .3 + .02), P(q, y + k * .3 + .28), P(p, y + k * .3 + .28), GY.pick(r, BR)); u += .62 } } }; cr((u, yy) => h(u, yy, -ib + t / 2 + .02), ia - .2);
    const cu = ia * .76, cv = ib * .62; for (const q of [-1, 1]) for (const s of [-1, 1]) { B.cyl(h, q * cu, s * cv, y + .04, .4, .36, .28, ST, 8); B.cyl(h, q * cu, s * cv, y + .3, .24, .22, H - .1, WD, 8) }
    /* 抬樑：大樑、瓜柱、二樑、脊瓜柱；桁沿面寬，椽往前後斜 */
    const yb = y + H - .15; for (const q of [-1, 1]) { B.box(h, q * cu, 0, yb, .34, ib * 2, .42, WD2); for (const s of [-1, 1]) B.cyl(h, q * cu, s * cv * .62, yb + .42, .2, .15, .5, WD, 6); B.box(h, q * cu, 0, yb + .92, .28, cv * 1.5, .34, WD2); B.cyl(h, q * cu, 0, yb + 1.26, .2, .14, .55, WD, 6) }
    for (const s of [-1, 1]) B.box(h, 0, s * cv, yb - .5, cu * 2, .2, .34, WD); for (const [v, yy] of [[0, yb + 1.8], [cv * .72, yb + 1.26], [-cv * .72, yb + 1.26], [cv, yb + .5], [-cv, yb + .5]]) B.box(h, 0, v, yy, ia * 2, .2, .2, WD);
    for (let i = 0; i < 14; i++) { const u = -ia + ia * 2 * (i + .5) / 14; for (const s of [-1, 1]) B.quad(h(u - .07, yb + 2.02, 0), h(u + .07, yb + 2.02, 0), h(u + .07, yb + .55, s * ib), h(u - .07, yb + .55, s * ib), RF) }
  }

  /* ---------- 閩南屋頂：四坡下簷＋歇山上頂、筒瓦、燕尾脊 ---------- */
  const T1 = C('#a65a3e'), T2 = C('#8c4630'), RG = C('#cdc6b6'), RG2 = C('#77726a');
  const ribs = (B, h, y, a, b, ta, tb, H, lift) => { const f = (L, X) => { const n = Math.round(L * 2 / .55); for (let i = 0; i < n; i++) { const t0 = -1 + 2 * (i + .25) / n, t1 = -1 + 2 * (i + .75) / n, l0 = lift * abs(t0) ** 3, l1 = lift * abs(t1) ** 3; for (let k = 0; k < 3; k++) { const p = k / 3, q = (k + 1) / 3, z = e => H * (.5 * e + .5 * e * e) + .09, w = e => (1 - e) ** 2; B.quad(h(...X(t0, p, y + z(p) + l0 * w(p))), h(...X(t1, p, y + z(p) + l1 * w(p))), h(...X(t1, q, y + z(q) + l1 * w(q))), h(...X(t0, q, y + z(q) + l0 * w(q))), T2) } } }; for (const s of [-1, 1]) { f(a, (t, e, yy) => [t * (a + (ta - a) * e), yy, s * (b + (tb - b) * e + .03)]); f(b, (t, e, yy) => [s * (a + (ta - a) * e + .03), yy, t * (b + (tb - b) * e)]) } };
  const tips = (B, h, a, b, y, lift) => { for (const q of [-1, 1]) for (const s of [-1, 1]) strip(B, h, [0, .35, .7, 1].map(t => [q * (a * 1.02 + t * .75), y + lift + .05 + t * t * .95, s * (b * 1.02 + t * .55)]), .26, .22, RG) };
  function roof84(B, h, y, a, b, H, lift) {
    const hs = H * .42; GY.hip(B, h, 0, 0, y, a, b, a * .74, b * .5, hs, lift, T1, RG2); ribs(B, h, y, a, b, a * .74, b * .5, hs, lift); tips(B, h, a, b, y, lift);
    const g = a * .78, vb = b * .56, y0 = y + H * .34, y1 = y + H * .9; GY.gable(B, h, -g, g, -vb, 0, vb, y0, y1, T1, { lift: lift * .9, rh: .5, n: 18, ridge: RG, tail: 1.5 });
    for (const q of [-1, 1]) { B.tri(h(q * g * .97, y0, -vb * .92), h(q * g * .97, y0, vb * .92), h(q * g * .97, y1 - .05, 0), C('#8f4a39')); for (const s of [-1, 1]) for (const uu of [g, g * .52]) { const L = lift * .9 * (uu / g) ** 3; strip(B, h, [[0, 0], [.35, 0], [.7, 0], [1, .12], [1.14, .55], [1.22, 1.05]].map(([t, e]) => [q * uu, y1 + L + (y0 - y1) * Math.min(1, t * .8 + .2 * t * t) + e, s * vb * t]), .28, .3, RG, RG2) } }
  }

  /* ---------- 1884–1966 的東、南、西門：碉堡式磚牆，一圓兩方窗，簷下花磚 ---------- */
  function fort84(B, g, h, y, hw, hd) {
    const big = g.k === 'grand', a = hw * .97, b = hd * .95, H = 4.5, lift = .8, r = GY.rand(1884 + g.face), BR = ['#a55540', '#9b4d3a', '#b0644c', '#93483a', '#ad7259', '#b98b70'].map(C), WH = C('#ded6c4'), ST = C('#a39c8d'), ST2 = C('#c3bbaa'), DK = C('#1b1614'), WD = C('#5c4635'), GN = C('#3f7d60'), GN2 = C('#1f4636'), top = t => y + H - .1 + (big ? .25 : lift * .9) * abs(t) ** 3;
    for (const [L, F, k] of sides(a, b)) {
      const P = (t, yy, o = 0) => h(...F(t, yy, o)), rc = (u, y0, w, t, c, o) => B.quad(P(u - w / 2, y0, o), P(u + w / 2, y0, o), P(u + w / 2, y0 + t, o), P(u - w / 2, y0 + t, o), c), N = 12;
      for (let i = 0; i < N; i++) { const p = -1 + 2 * i / N, q = -1 + 2 * (i + 1) / N; B.quad(P(p * L, y), P(q * L, y), P(q * L, top(q)), P(p * L, top(p)), BR[1]) }
      /* 磚牆：錯縫，局部留有灰泥 */
      for (let j = 0; j < 11; j++) { let u = -L + .5 - (j & 1 ? .45 : 0); while (u < L - .5) { const w = .7 + r() * .7, p = Math.max(-L + .5, u) + .02, q = Math.min(L - .5, u + w) - .02; if (q > p + .1) rc((p + q) / 2, y + .5 + j * .32, q - p, .29, GY.pick(r, BR), .04); u += w } }
      rc(0, y, L * 2, .48, ST, .06);
      /* 轉角石 */
      for (const s of [-1, 1]) for (let j = 0; j < 9; j++) { const w = j & 1 ? .85 : .55; rc(s * (L - w / 2), y + .02 + j * .46, w, .44, j % 3 ? ST2 : ST, .07) }
      /* 簷下白灰帶與綠釉花磚：東門在簷下一整圈，南、西門在上下簷之間 */
      const ty = (t, e) => top(t) - .72 + e; if (!big) for (let i = 0; i < 40; i++) { const p = -1 + i / 20, q = p + .05, m = abs(p + .025), pn = m < .4 || m > .52 && m < .84; B.quad(P(p * L, ty(p, 0), .09), P(q * L, ty(q, 0), .09), P(q * L, ty(q, .72), .09), P(p * L, ty(p, .72), .09), WH); if (pn) { const z = (q - p) * .08; B.quad(P((p + z) * L, ty(p, .12), .13), P((q - z) * L, ty(q, .12), .13), P((q - z) * L, ty(q, .6), .13), P((p + z) * L, ty(p, .6), .13), i & 1 ? GN : GN2); B.quad(P((p + .017) * L, ty(p, .27), .16), P((q - .017) * L, ty(q, .27), .16), P((q - .017) * L, ty(q, .45), .16), P((p + .017) * L, ty(p, .45), .16), i & 1 ? GN2 : GN) } }
      const win = (u, y0, w, t) => { rc(u, y0 - .3, w + .75, t + .6, ST2, .1); rc(u, y0, w, t, DK, .14); B.g = .7; for (const s of [-1, 1]) rc(u + s * w * .25, y0 + .05, w * .42, t - .1, WD, .17); B.g = 0 };
      if (k === 1) {
        for (const s of [-1, 1]) win(s * L * .47, y + .62, .95, 2.15);
        for (const [q, c, o] of [[.95, ST2, .1], [.66, DK, .15]]) { B.g = c === DK ? .7 : 0; for (let i = 0; i < 20; i++) { const A = i / 20 * 6.2832, D = (i + 1) / 20 * 6.2832; B.tri(P(0, y + 2.45, o), P(Math.cos(A) * q, y + 2.45 + Math.sin(A) * q, o), P(Math.cos(D) * q, y + 2.45 + Math.sin(D) * q, o), c) } } B.g = 0; rc(0, y, 3.6, 1.42, ST2, .12)
      } else if (k === -1) { win(0, y + .1, 1.7, 2.5); for (const s of [-1, 1]) win(s * L * .5, y + 1.2, .95, 1.3) }
      else { win(0, y + .8, .8, 2); for (const s of [-1, 1]) if (g.face === 1) win(s * L * .55, y + 1.5, .55, .8) }
    }
    inner84(B, h, y, a, b, H - .3);
    if (!big) { roof84(B, h, y + H, a + .7, b + .7, 4.2, lift); return }
    /* 重簷：下簷、花窗帶、上頂 */
    const A = a + .85, D = b + .85, a2 = a * .76, b2 = b * .7, y1 = y + H; GY.hip(B, h, 0, 0, y1, A, D, a2, b2, 1.6, lift, T1, RG2); ribs(B, h, y1, A, D, a2, b2, 1.6, lift); tips(B, h, A, D, y1, lift);
    for (const [L, F] of sides(a2, b2)) { const rc = (u, y0, w, t, c, o) => B.quad(h(...F(u - w / 2, y0, o)), h(...F(u + w / 2, y0, o)), h(...F(u + w / 2, y0 + t, o)), h(...F(u - w / 2, y0 + t, o)), c); rc(0, y1 + 1.4, L * 2, 1.5, WH, .02); for (const [m, w] of [[0, .82], [-.7, .4], [.7, .4]]) { rc(m * L, y1 + 1.78, w * L, .62, GN2, .06); const n = Math.round(w * L / .45); for (let i = 0; i < n; i++) { rc(m * L + (i + .5 - n / 2) * w * L / n, y1 + 1.86, .3, .46, GN, .1); rc(m * L + (i + .5 - n / 2) * w * L / n, y1 + 2, .13, .18, GN2, .13) } } }
    roof84(B, h, y1 + 2.8, a2 + .75, b2 + .75, 3.6, lift)
  }

  /* ---------- 1884–1966 的小南門：四面開敞的柱廊 ---------- */
  function pav84(B, g, h, y, hw, hd) {
    const a = hw * .97, b = hd * .95, ST = C('#b9b1a0'), ST2 = C('#a29a8a'), BR = C('#a4513c'), BR2 = C('#7f3a2b'), WD = C('#6b3526'), DK = C('#1b1614'), TLE = C('#9c4a36'), H = 3.7;
    B.quad(h(-a, y + .03, -b), h(a, y + .03, -b), h(a, y + .03, b), h(-a, y + .03, b), TLE);
    /* 正面雉堞：兩端和匾額處較高，開小槍孔 */
    B.box(h, 0, b - .2, y, a * 2, .45, 1.25, ST); for (const [u, w, t] of [[0, 3.9, .6], [-a + 1.1, 2.2, .75], [a - 1.1, 2.2, .75]]) B.box(h, u, b - .2, y + 1.25, w, .45, t, ST); B.box(h, 0, b + .04, y - .02, a * 2 + .1, .14, .2, ST2); for (const s of [-1, 1]) for (const m of [.42, .84]) B.box(h, s * a * m, b + .03, y + .85, .32, .06, .32, DK);
    /* 背面、兩側：紅磚砌雙喜花樣欄杆 */
    for (const [L, F, k] of sides(a - .15, b - .15)) { if (k === 1) continue; const n = Math.round(L * 2 / .95); for (let i = 0; i < n; i++) { const c = -L + L * 2 * (i + .5) / n, w = L * 2 / n, bx = (u, y0, lu, t, cc) => { const p = F(u, 0, 0); B.box(h, p[0], p[2], y + y0, k ? lu : .2, k ? .2 : lu, t, cc) }; bx(c, 0, w, .16, BR); bx(c, .92, w, .14, BR); bx(c - w / 2 + .05, .16, .1, .76, BR2); for (const s of [-1, 1]) { bx(c + s * w * .22, .16, .08, .76, BR); for (const yy of [.3, .52, .74]) bx(c + s * w * .22, yy, w * .3, .07, BR) } } }
    /* 柱、樑、斗栱、垂花 */
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const u = -a + 1 + (2 * a - 2) * i / 3, v = -b + 1 + (2 * b - 2) * j / 3; B.cyl(h, u, v, y, .3, .28, .22, ST2, 8); B.cyl(h, u, v, y + .2, .18, .17, H - .2, WD, 8); if (i % 3 && j % 3) continue; for (const [k, w] of [[0, .5], [1, .85], [2, 1.2]]) { B.box(h, u, v, y + H - .75 + k * .24, w, .18, .16, BR2); B.box(h, u, v, y + H - .75 + k * .24, .18, w, .16, BR2) } }
    for (const s of [-1, 1]) { for (const m of [1, 1 / 3]) { B.box(h, 0, s * (b - 1) * m, y + H - .3, a * 2 - 1.6, .24, .34, WD); B.box(h, s * (a - 1) * m, 0, y + H - .3, .24, b * 2 - 1.6, .34, WD) } for (let i = 0; i < 6; i++) B.cyl(h, -a + 1.6 + (2 * a - 3.2) * i / 5, s * (b - .55), y + H - .62, .05, .13, .4, C('#b98a3c'), 6) }
    roof84(B, h, y + H, a + 1.05, b + 1.05, 4, .8)
  }

  /* ---------- 1966 年以後：白色階梯狀垛口、朱柱、水泥仿木斗栱、單簷歇山綠琉璃瓦 ---------- */
  function hall66(B, R, g, h, y, hw, hd) {
    const WH = C('#eeece4'), WH2 = C('#d6d3c9'), RED = C('#8f2a22'), RED2 = C('#6e211b'), BG = C('#b8a47c'), BG2 = C('#ab9670'), BLU = C('#4c6b78'), BLU2 = C('#8fa9ad'), PW = C('#d9ded8'), DK = C('#232222'), GLD = C('#c98b32'), GLD2 = C('#a96f22'), G1 = C('#3f9463'), G2 = C('#2a7049'), r = GY.rand(1966 + g.face);
    /* 垛口：下緣出線腳，凸出的「山」字開小槍孔 */
    const yb = y - .3, pr = .32; B.box(h, 0, 0, yb, hw * 2 + pr * 2, hd * 2 + pr * 2, .3, WH, WH2);
    for (const [L, F, k] of sides(hw, hd)) {
      const bx = (t, y0, w, tt, o = -.2, d = .4, c = WH) => { const p = F(t, 0, o); B.box(h, p[0], p[2], y0, k ? w : d, k ? d : w, tt, c) }; bx(0, y, L * 2, .78);
      const n = k ? 3 : 2, S = k ? 2.25 : L; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const m = k ? S + .25 + (L - S - 1.1) * i / (n - 1) + .3 : (i + .5) * (L - .7) / n + .1, c = s * Math.min(m, L - .72); bx(c, y + .78, 1.55, .36); bx(c, y + 1.14, .75, .36); bx(c, y + .82, .5, .16, .012, .03, DK) } if (!k) bx(0, y + .78, .9, .36);
      if (k) { bx(0, y, 3.75, 1.62, -.14, .56); bx(0, y + .16, 3.35, 1.36, .16, .06, C('#8e2d22')) }
    }
    /* 迴廊柱：正面六根 */
    const cv = hd - 1.55, cu = hw * .8, U = [-.8, -.6, -.21, .21, .6, .8].map(q => q * hw), V = [-cv, -cv * .62, cv * .62, cv], Hc = 3.35, col = (u, v) => { B.cyl(h, u, v, y, .3, .28, .2, C('#a9a599'), 10); B.cyl(h, u, v, y + .2, .2, .19, Hc, RED, 10) }; for (const u of U) for (const s of [-1, 1]) col(u, s * cv); for (const v of [V[1], V[2]]) for (const s of [-1, 1]) col(s * cu, v);
    B.quad(h(-hw + .4, y + .02, -hd + .4), h(hw - .4, y + .02, -hd + .4), h(hw - .4, y + .02, hd - .4), h(-hw + .4, y + .02, hd - .4), C('#a7a398'));
    /* 內室外牆：米黃仿磚，中間一間朱紅隔扇門，兩側實牆 */
    const ra = hw * .585, rb = cv - 1.45, Hr = 3.7, dw = hw * .2;
    for (const [L, F, k] of sides(ra, rb)) { const P = (t, yy, o) => h(...F(t, yy, o)), rc = (u, y0, w, t, c, o) => B.quad(P(u - w / 2, y0, o), P(u + w / 2, y0, o), P(u + w / 2, y0 + t, o), P(u - w / 2, y0 + t, o), c); rc(0, y, L * 2, Hr, BG2, 0);
      for (let j = 0; j < 9; j++) { let u = -L - (j & 1 ? .5 : 0); while (u < L) { const p = Math.max(-L, u) + .015, q = Math.min(L, u + 1) - .015; if (q > p + .05) rc((p + q) / 2, y + j * .41, q - p, .385, r() < .5 ? BG : BG2, .03); u += 1 } }
      if (k) { rc(0, y, dw * 2 + .3, 3.3, RED2, .06); for (let i = 0; i < 4; i++) { const u = (i - 1.5) * dw / 2, w = dw / 2 - .08; rc(u, y + .1, w, 3, RED, .1); rc(u, y + 1.35, w - .14, 1.55, C('#3a2a20'), .13); B.g = .4; for (let m = 0; m < 3; m++) rc(u, y + 1.5 + m * .5, w - .14, .06, GLD, .16); for (const s of [-1, 1]) rc(u + s * w * .2, y + 1.35, .05, 1.55, GLD, .16); B.g = 0; rc(u, y + .3, w - .16, .8, RED2, .13) } } else { rc(0, y + 1.5, 1.3, 1.2, RED2, .06); B.g = .5; rc(0, y + 1.6, 1.1, 1, DK, .09); B.g = 0; for (let m = -2; m < 3; m++) rc(m * .2, y + 1.6, .05, 1, WH2, .12) }
    }
    /* 額枋：青綠底、白框、棋盤心；雀替 */
    const y1 = y + Hc - .05; for (const [L, F, k] of sides(cu, cv)) { const P = (t, yy, o) => h(...F(t, yy, o)), rc = (u, y0, w, t, c, o) => B.quad(P(u - w / 2, y0, o), P(u + w / 2, y0, o), P(u + w / 2, y0 + t, o), P(u - w / 2, y0 + t, o), c), p0 = F(0, 0, 0); B.box(h, p0[0], p0[2], y1, k ? L * 2 + .4 : .34, k ? .34 : L * 2 + .4, .62, BLU);
      const X = k ? U : V; for (let i = 0; i < X.length - 1; i++) { const c = (X[i] + X[i + 1]) / 2, w = X[i + 1] - X[i] - .5; rc(c, y1 + .06, w, .5, PW, .2); rc(c, y1 + .1, w - .1, .42, BLU, .22); if (w > 1) { rc(c, y1 + .15, w * .55, .32, PW, .24); rc(c, y1 + .19, w * .55 - .12, .24, C('#6f6a55'), .26); for (const s of [-1, 1]) for (const e of [.33, .4]) rc(c + s * w * e, y1 + .1, .07, .42, BLU2, .25) } for (const s of [-1, 1]) { const u = c + s * (w / 2 + .1); B.tri(P(u, y1, .1), P(u - s * Math.min(.75, w * .35), y1, .1), P(u, y1 - .38, .1), BLU2) } } for (const x of X) rc(x, y1 - .06, .34, .74, PW, .24) }
    /* 屋面形狀：A,D 簷半寬深；L 正脊半長；t 由簷到脊 */
    const A = hw * 1.22, D = hd + hw * .22, L = hw * .54, H = 3.15, ye = y + 4.75, t1 = .46, lf = 1, Y = t => ye + H * (.38 * t + .62 * t * t), X = t => t < t1 ? A + (L - A) * (t / t1) ** .86 : L, Z = t => D * (1 - t), W = (q, t) => t < t1 ? lf * Math.min(1, abs(q)) ** 4 * (1 - t / t1) ** 2 : 0;
    /* 斗栱：每朵三跳，青白相間，朵間綠底花板 */
    const y2 = y1 + .62; for (const [Q, F, k] of sides(cu, cv)) { const n = Math.max(4, Math.round(Q * 2 / 1.02)); const P = (t, yy, o) => h(...F(t, yy, o)); B.quad(P(-Q, y2, .02), P(Q, y2, .02), P(Q, y2 + 1.05, .02), P(-Q, y2 + 1.05, .02), C('#35483f')); for (let i = 0; i <= n; i++) { const t = -Q + 2 * Q * i / n, bx = (o, y0, along, out, tt, c) => { const p = F(t, 0, o); B.box(h, p[0], p[2], y0, k ? along : out, k ? out : along, tt, c) }; bx(.05, y2, .3, .34, .2, PW); for (let m = 0; m < 3; m++) { bx(.2 + m * .3, y2 + .2 + m * .28, .2, .5 + m * .26, .15, m & 1 ? PW : BLU2); bx(.24 + m * .36, y2 + .2 + m * .28, .52 + m * .1, .16, .15, m & 1 ? BLU2 : BLU); for (const s of [-1, 1]) { const p = F(t + s * (.24 + m * .05), 0, .24 + m * .36); B.box(h, p[0], p[2], y2 + .35 + m * .28, .15, .15, .12, PW) } } if (i < n) { const c = t + Q / n, w = Q / n * .55; B.tri(P(c - w, y2 + .12, .06), P(c + w, y2 + .12, .06), P(c, y2 + .85, .06), PW); B.tri(P(c - w * .7, y2 + .17, .09), P(c + w * .7, y2 + .17, .09), P(c, y2 + .7, .09), C('#7c3b30')) } } }
    /* 簷底：白色椽列；簷口白椽頭、綠滴水 */
    for (const [Q, F] of sides(A, D)) { const q = Q === A ? cu : cv, G = (t, e, dy = 0) => { const p = F(t * (Q + (q - Q) * e), 0, -(A - cu) * e); return h(p[0], ye - .3 + W(t, 0) * (1 - e) ** 1.5 + (.12 + dy) * e + dy, p[2]) }, n = Math.round(Q * 2 / .4); for (let i = 0; i < n; i++) { const t = -1 + 2 * i / n, u = t + 2 / n, m = t + 1.1 / n; for (const [e, f] of [[0, .5], [.5, 1]]) { B.quad(G(t, e), G(u, e), G(u, f), G(t, f), C('#8b918a')); B.quad(G(t, e, -.05), G(m, e, -.05), G(m, f, -.05), G(t, f, -.05), PW) }
        const E = (x, y0) => { const p = F(x * Q, 0, .02); return h(p[0], ye + W(x, 0) + y0, p[2]) }; B.quad(E(t, -.32), E(u, -.32), E(u, -.12), E(t, -.12), i & 1 ? PW : WH); R.quad(E(t, -.14), E(u, -.14), E(u, .06), E(t, .06), i & 1 ? G1 : G2) } }
    /* 琉璃瓦：一壟仰瓦、一壟筒瓦（較高） */
    const slope = (Q, pos, lim, mx) => { const n = Math.round(Q * 2 / .4); for (let i = 0; i < n; i++) for (const [e0, e1, up, c] of [[0, 1, 0, G2], [.22, .78, .1, G1]]) { const u0 = -Q + 2 * Q * (i + e0) / n, u1 = -Q + 2 * Q * (i + e1) / n; for (let k = 0; k < 6; k++) { const a = mx * k / 6, b = mx * (k + 1) / 6, f = (u, t) => { const x = lim(t), w = Math.max(-x, Math.min(x, u)); return pos(w, t, Y(t) + W(w / x, t) + up) }; if (Math.min(abs(u0), abs(u1)) > lim(a)) break; R.quad(f(u0, a), f(u1, a), f(u1, b), f(u0, b), c) } } };
    for (const s of [-1, 1]) { slope(A, (u, t, yy) => h(u, yy, s * Z(t)), X, 1); slope(D, (v, t, yy) => h(s * X(t), yy, v), Z, t1) }
    /* 山花、正脊、垂脊、戧脊、鴟吻、走獸 */
    for (const s of [-1, 1]) {
      for (let k = 0; k < 6; k++) { const a = t1 + (1 - t1) * k / 6, b = t1 + (1 - t1) * (k + 1) / 6; B.quad(h(s * L * .97, Y(a), -Z(a)), h(s * L * .97, Y(a), Z(a)), h(s * L * .97, Y(b), Z(b)), h(s * L * .97, Y(b), -Z(b)), C('#79b092')) }
      for (const q of [-1, 1]) { strip(R, h, [1, .85, .7, .55, .42, .32].map(t => [s * L, Y(t) + .02, q * Z(t)]), .36, .34, GLD, GLD2); const E = [.46, .34, .23, .12, 0].map(t => [s * X(t), Y(t) + W(1, t) + .02, q * Z(t)]); strip(R, h, E, .32, .3, GLD, GLD2); R.box(h, s * L, q * Z(.3), Y(.3) + .1, .4, .4, .55, GLD2);
        for (let i = 0; i < 6; i++) { const t = .2 - i * .036, k = i ? 1 : 1.7; R.box(h, s * X(t), q * Z(t), Y(t) + W(1, t) + .3, .15 * k, .15 * k, .3 * k, i ? GLD : GLD2) } }
      R.box(h, s * L, 0, Y(1) + .1, .5, .42, 1, GLD); R.box(h, s * (L + .12), 0, Y(1) + 1.1, .18, .3, .4, GLD2); for (let i = 0; i < 9; i++) { const w = 2.6 - i * .62, q = .34 - i * .022; R.box(h, s * (L - .42 - Math.cos(w) * q), 0, Y(1) + 1.02 + Math.sin(w) * q, .19, .3, .19, i & 1 ? GLD2 : GLD) }
    }
    strip(R, h, [[-L, Y(1), 0], [L, Y(1), 0]], .4, .5, GLD, GLD2); R.box(h, 0, 0, Y(1) + .16, L * 2, .46, .1, GLD2);
    hall66in(B, h, y, ra - .06, rb - .06, Hr);
    /* 夜間由石座往上打的燈 */
    B.g = 1.15; for (const q of [-1, 1]) for (const u of [-hw * .62, hw * .62]) B.box(h, u, q * (hd + .18), .22, .32, .24, .18, C('#f4dfb0')); B.g = 0
  }
  /* 1966 年後的內室：粉刷牆、磨石子地、水泥樑、日光燈、樓梯口（示意） */
  function hall66in(B, h, y, a, b, H) {
    const PL = C('#d8d2c2'), GN = C('#8fa394'), CN = C('#bdb8ab'), CN2 = C('#a8a397'), FL = ['#a9a497', '#b3ae9f'].map(C), DK = C('#22211f'), IR = C('#4b5558'), WD = C('#7a5236');
    const nu = Math.round(a * 2 / .9), nv = Math.round(b * 2 / .9); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const f = (p, q) => h(-a + 2 * a * p / nu, y + .05, -b + 2 * b * q / nv); B.quad(f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1), FL[(i + j) & 1]) }
    for (const [L, F, k] of sides(a, b)) { const rc = (u, y0, w, t, c, o) => B.quad(h(...F(u - w / 2, y0, -o)), h(...F(u + w / 2, y0, -o)), h(...F(u + w / 2, y0 + t, -o)), h(...F(u - w / 2, y0 + t, -o)), c); rc(0, y, L * 2, H, PL, 0); rc(0, y, L * 2, .16, CN2, .04); if (k === 1) { rc(0, y, 2.4, 2.9, CN2, .03); for (const s of [-1, 1]) { rc(s * .56, y, 1.06, 2.75, WD, .06); rc(s * .56, y + 1.3, .8, 1.2, GN, .09) } } if (!k) { rc(0, y + 1.5, 1.3, 1.2, CN2, .03); rc(0, y + 1.6, 1.1, 1, DK, .06); for (let m = -2; m < 3; m++) rc(m * .2, y + 1.6, .05, 1, IR, .09) } }
    B.quad(h(-a, y + H, -b), h(a, y + H, -b), h(a, y + H, b), h(-a, y + H, b), PL); for (const s of [-1, 1]) for (const q of [-1, 1]) B.box(h, s * (a - .16), q * (b - .16), y, .34, .34, H, CN);
    for (const u of [-a * .5, 0, a * .5]) B.box(h, u, 0, y + H - .42, .3, b * 2, .42, CN); B.box(h, 0, 0, y + H - .34, a * 2, .26, .34, CN2);
    for (const u of [-a * .25, a * .25]) { B.box(h, u, b * .35, y + H - .2, 1.3, .2, .1, CN2); B.g = 1; B.box(h, u, b * .35, y + H - .26, 1.2, .07, .06, C('#f4f2e6')); B.g = 0 }
    /* 樓梯口與鐵欄杆、長凳 */
    const su = -a + 1.15, sv = b - .8; B.box(h, su, sv, y + .02, 1.6, 1, .06, DK); for (let i = 0; i < 5; i++) B.box(h, su - .7 + i * .35, sv - .55, y, .05, .05, .95, IR); B.box(h, su, sv - .55, y + .93, 1.45, .06, .06, IR); B.box(h, a - 1.3, b - .4, y + .4, 1.7, .4, .07, WD); for (const s of [-1, 1]) B.box(h, a - 1.3 + s * .7, b - .4, y, .07, .36, .4, IR)
  }
  /* 城樓裡朝城內那面牆的位置：離城門中心多遠、離地多高、多寬。old＝1884 年的構造 */
  const wall = (g, old) => { const hw = g.w / 2, hd = g.d / 2; if (!old) return { v: -(hd - 1.55 - 1.45 - .06 - .12), y: 5.6 + (g.k === 'grand' ? .4 : 0) + .3 + 1.66, w: Math.min(8.4, hw * 1.1) }; const n = g.face === 0; return { v: -(hd * .95 * .66 - .17 - .1), y: (g.k === 'grand' ? 6 : 5.6) + .3 + 2.05, w: 8.2 } };
  return { inner84, fort84, pav84, hall66, wall }
})();
