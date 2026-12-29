/* 台北城時間軸：北門一帶的細節（Sean 2026/12/29：「北門和旁邊的幾棟房子補一下細節，北門上的字也要」「細節先補西、北、南即可」，東側先不細做）。
   依據（照片：維基共享資源「臺北府城北門與舊郵政總局」「臺灣總督府交通局鐵道部」「2021年12月的臺北郵局」；輪廓：OSM；樓高：都發局 LoD1）：
   北門＝灰黑石塊砌的城座、暗紅灰泥牆、兩方一圓小窗、拱門正上方的門額「承恩門」（由右至左，金字黑底，落款光緒 8 年）、橘紅筒瓦、灰黑燕尾脊、側面窄拱窗。
   鐵道部＝1919 年，下磚上木，轉角朝東南對著北門，兩座塔樓夾一面木骨架山牆，一樓拱廊、二樓陽台、灰石板瓦與老虎窗。
   臺北郵局＝1930 年，原本三層，戰後加蓋第四層；入口拱廊 1960 年代末拆除、改成灰色石牆，2021 年復原。撫臺街洋樓 1910 年。citizenM 約 26 層（OSM）。
   示意：各部細部尺寸、北門內側（朝城內那面沒有照片）、石塊大小、郵局加蓋第四層的年份（畫 1965）、台北商業大樓與 citizenM 的完工年（畫 1975、2017）、鐵道部園區其他房子的屋頂與牆 */
FC.FORT = (B, g, h, E, T0, bh, aw, ah) => {
  const C = GY.col, hw = g.w / 2, hd = g.d / 2, r = GY.rand(1882 + g.face), ST = ['#6f6c66', '#7b7770', '#646159', '#858079', '#5c5a55'].map(C), RD = C('#96382d'), RD2 = C('#8a3328'), GY1 = C('#8d8a82'), DK = C('#191513'), WH = C('#d8d3c6'), RF = C('#bf5a36'), RC = C('#55524e'), GO = C('#e0b54a'), BK = C('#26211d');
  /* 石塊：一層一層錯縫，避開拱門 */
  B.E = E[0]; const rows = 13, rh = bh / rows, R = aw * 1.2;
  const row = (P, L, k, cut) => { const y = k * rh + .03, y1 = (k + 1) * rh - .02, ym = Math.min(Math.max(y, ah), y1), dy = Math.max(0, Math.abs(ym - ah)), ex = cut ? y1 < ah ? R : dy < R ? Math.sqrt(R * R - dy * dy) : 0 : 0; for (const [a, b] of ex ? [[-L, -ex], [ex, L]] : [[-L, L]]) { let u = a - (k & 1 ? .35 : 0); while (u < b - .05) { const w = .55 + r() * .75, p = Math.max(a, u) + .02, q = Math.min(b, u + w) - .02; if (q - p > .08) B.quad(P(p, y), P(q, y), P(q, y1), P(p, y1), GY.pick(r, ST)); u += w } } };
  for (let k = 0; k < rows; k++) for (const s of [-1, 1]) { row((u, y) => T0(u, y, s * (hd + .05)), hw, k, true); row((u, y) => T0(s * (hw + .05), y, u), hd, k, false) }
  /* 紅牆：接著石座往上收，牆頂跟著屋簷往兩端翹 */
  const a0 = hw * .965, b0 = hd * .95, H = 4.6, k1 = .975, lift = .75, N = 10, top = t => bh + H - .15 + lift * .92 * Math.pow(Math.abs(t), 3); B.E = E[1];
  const wall = (P, L) => { for (let i = 0; i < N; i++) { const a = -1 + 2 * i / N, b = -1 + 2 * (i + 1) / N; B.quad(P(a * L, bh, 1), P(b * L, bh, 1), P(b * L, top(b), k1), P(a * L, top(a), k1), RD); B.quad(P(a * L, top(a) - .16, k1 * 1.008), P(b * L, top(b) - .16, k1 * 1.008), P(b * L, top(b) + .04, k1 * 1.012), P(a * L, top(a) + .04, k1 * 1.012), WH) } };
  for (const s of [-1, 1]) { wall((u, y, k) => h(u * k, y, s * b0 * k), a0); wall((u, y, k) => h(s * a0 * k, y, u * k), b0) }
  /* 屋頂：下圈四坡、上面人字脊，燕尾翹起 */
  const y = bh + H, a = a0 + .55, b = b0 + .55; GY.hip(B, h, 0, 0, y, a, b, a * .74, b * .5, 1.75, lift, RF, RC);
  GY.gable(B, h, -a * .8, a * .8, -b * .58, 0, b * .58, y + 1.35, y + 3.7, RF, { lift: .8, rh: .5, n: 22, ridge: RC, tail: 1.5 });
  for (const q of [-1, 1]) { B.tri(h(q * a * .77, y + 1.4, -b * .52), h(q * a * .77, y + 1.4, b * .52), h(q * a * .77, y + 3.6, 0), RD2); /* 垂脊：從正脊兩端往下，尾端翹起 */ for (const s of [-1, 1]) for (const uu of [a * .79, a * .42]) { const p = t => { const v = s * b * (.03 + .6 * t), e = 1 - t; return [q * uu, y + 1.35 + 2.35 * (e * .8 + e * e * .2) + .8 * Math.pow(uu / (a * .8), 3) + (t > .8 ? (t - .8) * 2.6 : 0), v] }; for (let i = 0; i < 6; i++) { const m = p(i / 6), n = p((i + 1) / 6); for (const d of [-.14, .14]) B.quad(h(m[0] + d, m[1], m[2]), h(n[0] + d, n[1], n[2]), h(n[0] + d, n[1] + .4, n[2]), h(m[0] + d, m[1] + .4, m[2]), RC); B.quad(h(m[0] - .14, m[1] + .4, m[2]), h(n[0] - .14, n[1] + .4, n[2]), h(n[0] + .14, n[1] + .4, n[2]), h(m[0] + .14, m[1] + .4, m[2]), RC) } } }
  /* 四角翹起的脊尾 */ for (const q of [-1, 1]) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = (t, e) => h(q * (a * 1.03 + t * .75), y + lift + .1 + t * t * 1 + e, s * (b * 1.03 + t * .55)); B.quad(p(i / 3, 0), p((i + 1) / 3, 0), p((i + 1) / 3, .3 * (1 - (i + 1) / 3)), p(i / 3, .3 * (1 - i / 3)), RC) }
  /* 窗：外側兩方一圓，側面窄拱窗 */
  const v = b0 * .99 + .06, box = (u, yy, w, t, c, o) => B.quad(h(u - w / 2, yy, v + o), h(u + w / 2, yy, v + o), h(u + w / 2, yy + t, v + o), h(u - w / 2, yy + t, v + o), c), y0 = bh;
  B.g = .7; for (const u of [-a0 * .5, a0 * .5]) { B.g = 0; box(u, y0 + 1.5, 1.34, 1.5, GY1, .03); B.g = .7; box(u, y0 + 1.65, 1, 1.2, DK, .06) }
  for (const [q, c, o] of [[.74, GY1, .03], [.62, DK, .06]]) { B.g = c === DK ? .7 : 0; for (let i = 0; i < 18; i++) { const A = i / 18 * 6.2832, D = (i + 1) / 18 * 6.2832; B.tri(h(0, y0 + 2.45, v + o), h(Math.cos(A) * q, y0 + 2.45 + Math.sin(A) * q, v + o), h(Math.cos(D) * q, y0 + 2.45 + Math.sin(D) * q, v + o), c) } }
  for (const s of [-1, 1]) { const w = a0 * .99 + .06, P = [[-.32, .1], [.32, .1], [.32, 2.3], [.22, 2.62], [0, 2.85], [-.22, 2.62], [-.32, 2.3]]; for (let i = 1; i < P.length - 1; i++) B.tri(h(s * w, y0 + P[0][1], P[0][0]), h(s * w, y0 + P[i][1], P[i][0]), h(s * w, y0 + P[i + 1][1], P[i + 1][0]), DK) }
  /* 內側（示意）：中間一道門、兩邊方窗 */
  for (const [u, w, t, yy] of [[0, 1.7, 2.6, 0], [-a0 * .5, 1, 1.2, 1.6], [a0 * .5, 1, 1.2, 1.6]]) B.quad(h(u - w / 2, y0 + yy, -v - .05), h(u + w / 2, y0 + yy, -v - .05), h(u + w / 2, y0 + yy + t, -v - .05), h(u - w / 2, y0 + yy + t, -v - .05), DK); B.g = 0;
  /* 門額：灰石雕邊、黑底、金字（只有北門有照片可以對） */
  if (g.face === 0) {
    const y1 = y0 + .02, z = b0 + .1; B.box(h, 0, z, y1, 2.9, .3, 1.32, GY1); B.box(h, 0, z + .16, y1 + .2, 2.34, .06, .92, BK); for (const q of [y1 + .04, y1 + 1.16]) B.box(h, 0, z + .17, q, 2.7, .08, .12, WH);
    /* 從城外看，u 往左 */ const s = .0062; B.g = .5; FCNORTH.T.forEach((t, i) => { for (let k = 0; k < t.length; k += 6) { const p = j => h((i - 1) * .7 - t[k + j] * s, y1 + .66 + t[k + j + 1] * s, z + .215); B.tri(p(0), p(4), p(2), GO) } }); for (const q of [-1, 1]) B.box(h, q * 1.07, z + .2, y1 + .36, .035, .02, .6, GO); B.g = 0
  }
};

FC.north = Q => {
  const B = Q || new FC.Batch(), C = GY.col, F = FC.F, fr = (x, z, a) => GY.frame(x - FC.OX, z - FC.OZ, a), sh = (f, du, dv) => (u, y, v) => f(u + du, y, v + dv), DK = C('#22282b'), GL = C('#4e5f66');
  /* 一面牆的座標：從 a 走到 b（主頁座標），t 沿牆、o 往外（out＝1 或 -1 選邊） */
  const face = (a, b, out) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz * out, nz = ux * out, X = a[0] - FC.OX, Z = a[1] - FC.OZ, f = (t, y, o) => [X + ux * t + nx * o, y, Z + uz * t + nz * o]; f.L = L; return f };
  const rect = (f, t, y, w, h, o, c, g = 0) => { B.g = g; B.quad(f(t - w / 2, y, o), f(t + w / 2, y, o), f(t + w / 2, y + h, o), f(t - w / 2, y + h, o), c); B.g = 0 };
  const arch = (f, t, y, w, h, o, c, g = 0) => { rect(f, t, y, w, h - w / 2, o, c, g); B.g = g; const n = 8, Y = y + h - w / 2; for (let i = 0; i < n; i++) { const A = Math.PI * i / n, D = Math.PI * (i + 1) / n; B.tri(f(t, Y, o), f(t + Math.cos(A) * w / 2, Y + Math.sin(A) * w / 2, o), f(t + Math.cos(D) * w / 2, Y + Math.sin(D) * w / 2, o), c) } B.g = 0 };
  const inn = (f, t, o, y, w, d, h, c, top) => B.box((u, yy, v) => f(t + u, yy, o + v), 0, 0, y, w, d, h, c, top);

  /* ---------- 鐵道部廳舍 ---------- */
  {
    B.E = F(1919); const BR = C('#96463a'), BD = C('#7c3a2e'), ST = C('#cfc9bb'), SL = C('#5d646b'), WD = C('#3f2c25'), WH = C('#e4e0d5'), TL = C('#2f6d6c'), y2 = 4.9, y3 = 9;
    /* 兩翼：外牆線照 OSM 輪廓，南翼 (3459,-1584)–(3497,-1598)、東翼 (3504,-1606)–(3518,-1653) */
    for (const [a, b, out, D] of [[[3452, -1581.5], [3496, -1597.6], -1, 21], [[3518, -1653], [3504, -1606.5], -1, 21]]) {
      const cx = (a[0] + b[0]) / 2 - 3478, cz = (a[1] + b[1]) / 2 + 1628; let f = face(a, b, 1); { const p = f(0, 0, 1), q = f(0, 0, -1), c = [3478 - FC.OX, -1628 - FC.OZ]; if (Math.hypot(p[0] - c[0], p[2] - c[1]) < Math.hypot(q[0] - c[0], q[2] - c[1])) f = face(a, b, -1) }
      const L = f.L, d = 14, n = Math.round(L / 4.6), w = L / n;
      inn(f, L / 2, -d / 2 - 1.6, 0, L, d - 3.2, y3, BD); inn(f, L / 2, -d / 2, 0, L, d, .9, ST);   /* 退在後面的牆、石基 */
      for (let i = 0; i <= n; i++) inn(f, i * w, -.35, .9, 1, .7, y2 - .9, BR); inn(f, L / 2, -.35, y2 - 1, L, .7, 1.1, BR); inn(f, L / 2, -.1, y2 + .1, L, .5, 1, ST);   /* 拱廊柱、二樓陽台欄杆 */
      for (let i = 0; i < n; i++) { const t = (i + .5) * w; rect(f, t, .9, w - 1, y2 - 1.6, -1.55, DK, .35); { const k = 8, R = (w - 1) / 2, Y = y2 - 1 - R * .55; for (let j = 0; j < k; j++) { const A = Math.PI * j / k, D2 = Math.PI * (j + 1) / k, P = x => [t + Math.cos(x) * R, Y + Math.sin(x) * R * .55]; const p = P(A), q = P(D2); B.quad(f(p[0], p[1], .01), f(q[0], q[1], .01), f(q[0], y2 - .9, .01), f(p[0], y2 - .9, .01), BR) } } for (const s of [-.7, .7]) { inn(f, i * w + w / 2 + s * (w / 2 - .35), -.3, y2 + 1, .28, .28, y3 - y2 - 1.3, WH) } rect(f, t, y2 + .6, 1.7, 2.7, -1.5, TL, .35) }
      inn(f, L / 2, .1, y3 - .35, L + .6, 1.2, .35, WD);
      { const g = (u, y, v) => f(u + L / 2, y, v - d / 2); GY.hip(B, g, 0, 0, y3, L / 2 + 1, d / 2 + 1, L / 2 - 4, .4, 5.4, 0, SL, C('#474d52')); B.box(g, 0, 0, y3 + 5.3, L - 7.6, .95, .3, C('#474d52')); for (let i = 0; i < 3; i++) { const u = (i - 1) * L * .27; B.box(g, u, d / 2 - 2.6, y3 + 1.35, 2.6, 2.4, 1.1, WD, SL); B.g = .4; B.box(g, u, d / 2 - 1.38, y3 + 1.6, 2.1, .08, .7, WH); B.g = 0 } }
    }
    /* 轉角：兩座塔樓、木骨架山牆、入口拱門。正面朝東南，中心約 (3500,-1600.5) */
    const f0 = face([3489.5, -1595], [3508.5, -1612.5], 1), chk = f0(0, 0, 5), f = Math.hypot(chk[0] - (3515 - FC.OX), chk[2] - (-1588 - FC.OZ)) < Math.hypot(f0(0, 0, -5)[0] - (3515 - FC.OX), f0(0, 0, -5)[2] - (-1588 - FC.OZ)) ? f0 : face([3489.5, -1595], [3508.5, -1612.5], -1), L = f.L, m = L / 2;
    inn(f, m, -2.5, 0, L - 8, 8, y3 - .2, BR); inn(f, m, 1.9, 0, 15, 3.2, y2 - .2, BR); inn(f, m, 1.9, y2 - .2, 15.4, 3.5, .35, ST); inn(f, m, 3.5, y2 + .1, 15, .4, .9, BR); inn(f, m, 1.9, 0, 15.3, 3.5, .9, ST);
    arch(f, m, .3, 4.6, 4, 3.55, BD); arch(f, m, .3, 3.7, 3.5, 3.6, DK, .5); for (const s of [-1, 1]) { rect(f, m + s * 5, 1.2, 3, 2.4, 3.55, DK, .4); for (let i = -1; i < 2; i++) inn(f, m + s * 5 + i * 1.35, 3.6, 1.2, .3, .3, 2.4, WH); inn(f, m + s * 5, 3.62, 3.6, 3.8, .3, .35, WH); inn(f, m + s * 5, 3.62, 1, 3.8, .3, .2, WH) } inn(f, m, 3.6, 4.05, 2.4, .15, .55, ST); for (let i = 0; i < 4; i++) inn(f, m, 4 + i * .4, 0, 9, .4, .8 - i * .2, ST);
    /* 山牆：白牆黑木條，中間凸窗 */
    { const w = 13, y4 = y3 + .4, yt = y3 + 6; rect(f, m, y2, w, y4 - y2, 1.55, BR); B.tri(f(m - w / 2 - .6, y4, 1.6), f(m + w / 2 + .6, y4, 1.6), f(m, yt, 1.6), WH); for (const s of [-1, 1]) { const e = (o, k) => [f(m + s * (w / 2 + .9), y4 - .4 + k, o), f(m, yt + .15 + k, o)]; const [a, b] = e(1.95, 0), [c, d] = e(1.95, .5); B.quad(a, b, d, c, WD); const [p, q] = e(1.95, .5), [p2, q2] = e(-10, .5); B.quad(p, q, q2, p2, SL) }
      for (const u of [-4.8, -3.4, -1.8, 0, 1.8, 3.4, 4.8]) { const t = yt - (yt - y4) * Math.abs(u) / (w / 2 + .6); rect(f, m + u, y4, .26, Math.max(.2, t - y4), 1.66, WD) } rect(f, m, y4 - .15, w + .8, .3, 1.68, WD); rect(f, m, y4 + 2.7, 6, .22, 1.67, WD);
      for (const s of [-1, 1]) rect(f, m + s * 5, y2 + 1, .9, 4.2, 1.6, WH); inn(f, m, 2, y2 + .9, 5.4, 1.4, 4, WH); inn(f, m, 2, y2 + 4.9, 6, 1.9, .5, C('#7c8078')); for (const u of [-1.9, 0, 1.9]) { rect(f, m + u, y2 + 1.1, 1.5, 2.5, 2.74, TL, .5); rect(f, m + u, y2 + 3.8, 1.5, .8, 2.74, GL, .5) } for (const u of [-2.6, -.95, .95, 2.6]) rect(f, m + u, y2 + .9, .2, 4, 2.77, WD) }
    /* 塔樓：八角形，紅磚到二樓，頂上一圈白牆黑木窗 */
    for (const t of [1.2, L - 1.2]) { const o = f(t, 0, .2), g = GY.frame(o[0], o[2], 0); B.cyl(g, 0, 0, 0, 3.1, 3.1, 9.6, BR, 8); B.cyl(g, 0, 0, 0, 3.25, 3.25, .9, ST, 8); B.cyl(g, 0, 0, 4.7, 3.2, 3.2, .3, ST, 8); B.cyl(g, 0, 0, 9.6, 3.15, 3.15, 2.3, WH, 8); B.cyl(g, 0, 0, 9.5, 3.25, 3.25, .22, WD, 8); B.cyl(g, 0, 0, 11.6, 3.25, 3.9, .3, WD, 8); B.cyl(g, 0, 0, 11.9, 4, .15, 2.1, SL, 8);
      for (let i = 0; i < 8; i++) { const A = (i + .5) / 8 * 6.2832, q = 3.1 * Math.cos(Math.PI / 8), P = (s, y, e) => g(Math.cos(A) * (q + e) - Math.sin(A) * s, y, Math.sin(A) * (q + e) + Math.cos(A) * s), W = (y, w, h, c, e, k) => { B.g = k; B.quad(P(-w / 2, y, e), P(w / 2, y, e), P(w / 2, y + h, e), P(-w / 2, y + h, e), c); B.g = 0 }; W(9.8, 1.4, 1.7, WD, .1, 0); W(9.95, 1.15, 1.4, GL, .13, .5); W(5.6, 1.35, 3.6, WD, .04, 0); W(6.5, 1.1, 1.9, TL, .08, .5); W(8.6, 1.1, .5, WH, .08, 0); W(5.7, 1.1, .6, WH, .08, 0); W(1.7, 1, 1.5, TL, .05, .4) } }
    /* 園區其他房子：輪廓照 OSM，白牆深色木板、灰瓦四坡（工務室照照片，其餘比照） */
    for (const [x, z, l, d, a, h, k] of [[3432, -1633, 40, 11.5, 88, 6.2, 0], [3417.5, -1654, 16, 6, 78, 3.6, 0], [3423, -1681.5, 23, 8, 75, 4, 0], [3445.5, -1663, 19.5, 9.5, -2, 4, 0], [3473, -1658.5, 26, 9, -8, 4.2, 0], [3440.5, -1718, 31, 31, 77, 9, 1]]) { const g = fr(x, z, a * Math.PI / 180), W = k ? BR : WH; B.box(g, 0, 0, 0, l, d, h, W); if (!k) B.box(g, 0, 0, .3, l + .1, d + .1, 1.1, C('#6b3f2a')); B.g = .3; for (const s of [-1, 1]) for (let i = 0, n = Math.round(l / 3.4); i < n; i++) B.box(g, (i + .5) * l / n - l / 2, s * d / 2, 1.5, 1.8, .16, k ? 4 : 1.5, k ? TL : C('#4a3a31')); B.g = 0; GY.hip(B, g, 0, 0, h, l / 2 + .9, d / 2 + .9, k ? l / 2 - .3 : Math.max(.4, l / 2 - d / 2), .3, k ? 5 : d * .3, 0, k ? C('#8d8f8c') : C('#54585b')) }
    { const g = fr(3455, -1638, 0); B.cyl(g, 0, 0, 0, 4.9, 4.9, 3.6, BR, 8); B.cyl(g, 0, 0, 2.6, 4.98, 4.98, .3, WH, 8); B.cyl(g, 0, 0, 3.6, 5.4, .6, 2, SL, 8); B.cyl(g, 0, 0, 5.4, .8, .8, .9, WH, 8); B.cyl(g, 0, 0, 6.3, 1.1, .1, .6, SL, 8) }
  }

  /* ---------- 臺北郵局：西北角是正面（弧形轉角夾著中間平的一段） ---------- */
  {
    const O = [[3502, -1389], [3499, -1428], [3497.5, -1436], [3500.5, -1444.5], [3518, -1459], [3527, -1460], [3589, -1443], [3585, -1427], [3539, -1440], [3530, -1438], [3518, -1429], [3515, -1424], [3518, -1390]].map(p => [p[0] - FC.OX, p[1] - FC.OZ]), TN = C('#a79c88'), TL = C('#b5aa95'), LT = C('#c4b9a3'), TOP = C('#8f8879'), H3 = 16.4, H4 = 21.2, wn = C('#35424a'), GN = C('#8b8f90');
    const E3 = F(1930), E4 = F(1965); B.E = E3; B.prism(O, 0, H3, TN, TOP); B.E = E4; B.prism(O, H3, H4 - H3, TN, TOP); const c = O.reduce((s, p) => [s[0] + p[0] / O.length, s[1] + p[1] / O.length], [0, 0]);
    const ar = O.reduce((s, p, i) => { const q = O[(i + 1) % O.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0);
    for (let i = 0; i < O.length; i++) { const a = O[i], b = O[(i + 1) % O.length], f = face([a[0] + FC.OX, a[1] + FC.OZ], [b[0] + FC.OX, b[1] + FC.OZ], ar > 0 ? -1 : 1), L = f.L; const main = i === 3; if (L < 3) continue;
      B.E = E3; inn(f, L / 2, .05, 5, L + .2, .5, .45, LT); inn(f, L / 2, .05, 14.6, L + .3, .7, .5, LT); inn(f, L / 2, .05, 15.4, L + .3, .5, .35, TL); B.E = E4; inn(f, L / 2, .05, 20, L + .3, .6, .5, LT); inn(f, L / 2, .02, H4, L + .2, .4, .7, TL);
      const n = main ? 3 : Math.max(1, Math.round(L / 5.4)), w = L / n, W = main ? 5.2 : w; for (let k = 0; k < n; k++) { const t = main ? L / 2 + (k - 1) * 6.1 : (k + .5) * w, g = Math.min(3, W * .62), long = L > 30; B.E = E3; if (!main) { if (long) arch(f, t, 1.2, g, 3.2, .06, wn, .35); else rect(f, t, 1.3, g, 2.6, .06, wn, .35) } for (const [y, h, A] of [[6.4, 2.7], [10.4, 3.3, long]]) { rect(f, t, y - .2, g + .5, .2, .1, LT); if (A) arch(f, t, y, g, h + .5, .06, wn, .35); else rect(f, t, y, g, h, .06, wn, .35); for (const s of [-1, 1]) rect(f, t + s * g / 6, y, .22, h, .12, LT) } B.E = E4; rect(f, t, 17.1, g, 2.1, .06, wn, .35); for (const s of [-1, 1]) rect(f, t + s * g / 6, 17.1, .3, 2.1, .1, TN) }
      if (!main) continue;
      /* 正面：四組成對的柱子、時鐘山牆；入口先是五連拱，1968 年改灰石牆，2021 年復原 */
      for (const u of [-1.5, -.5, .5, 1.5]) for (const s of [-.42, .42]) { const q = f(L / 2 + u * 6.1 + s, 0, .55), g = GY.frame(q[0], q[2], 0); B.E = E3; B.cyl(g, 0, 0, 5.4, .36, .3, 8.7, LT, 8); inn(f, L / 2 + u * 6.1 + s, .5, 14, .85, .9, .6, LT); B.E = E4; B.cyl(g, 0, 0, 16.9, .28, .25, 2.8, LT, 8); inn(f, L / 2 + u * 6.1 + s, .4, 16, .95, .95, .95, TL) }
      B.E = E4; inn(f, L / 2, .1, H4 + .7, 6.6, .6, .7, TL); B.tri(f(L / 2 - 3.6, H4 + 1.4, .45), f(L / 2 + 3.6, H4 + 1.4, .45), f(L / 2, H4 + 2.4, .45), TL); { const P = (q, A) => f(L / 2 + Math.cos(A) * q, H4 + 1.15 + Math.sin(A) * q, .5); B.g = .6; for (let k = 0; k < 14; k++) B.tri(f(L / 2, H4 + 1.15, .5), P(.72, k / 14 * 6.2832), P(.72, (k + 1) / 14 * 6.2832), C('#eceae2')); B.g = 0; rect(f, L / 2, H4 + 1.15, .1, .5, .54, DK); rect(f, L / 2 + .18, H4 + 1.1, .4, .1, .54, DK) }
      const PW = 23, pd = 4.6; for (const e of [F(1930, 1968), F(2021.6)]) { B.E = e; inn(f, L / 2, pd / 2, 4.3, PW, pd, 1.3, LT); inn(f, L / 2, pd / 2, 5.5, PW + .5, pd + .5, .35, TL); for (let k = 0; k <= 5; k++) inn(f, L / 2 + (k - 2.5) * (PW - 1) / 5, pd - .5, 0, .95, .95, 2.8, LT); for (let k = 0; k < 5; k++) { const t = L / 2 + (k - 2) * (PW - 1) / 5, R = (PW - 1) / 10 - .45, P = A => [t + Math.cos(A) * R, 2.7 + Math.sin(A) * R * .9]; for (let j = 0; j < 8; j++) { const p = P(Math.PI * j / 8), q = P(Math.PI * (j + 1) / 8); B.quad(f(p[0], p[1], pd), f(q[0], q[1], pd), f(q[0], 4.4, pd), f(p[0], 4.4, pd), LT) } inn(f, t + (PW - 1) / 10, pd - .1, 2.8, .92, .2, 1.6, LT); rect(f, t, 0, 2.6, 3.6, .1, DK, .5) } inn(f, L / 2 - PW / 2 + .45, pd - .1, 2.8, .92, .2, 1.6, LT) }
      B.E = F(1968, 2020.6); inn(f, L / 2, 1.1, 0, PW - 1, 2.2, 5.5, GN); for (const u of [-6.6, 0, 6.6]) rect(f, L / 2 + u, 0, 4, 3.5, 2.26, C('#3b2c27'), .4)
    }
  }

  /* ---------- 南側：台北商業大樓（灰水泥）、citizenM（深灰格子）、撫臺街洋樓 ---------- */
  const slab = (P, y0, y1, st, c, wc, gap, vf) => { const O = P.map(p => [p[0] - FC.OX, p[1] - FC.OZ]), ar = O.reduce((s, p, i) => { const q = O[(i + 1) % O.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0); B.prism(O, y0, y1 - y0, c, C('#77756f')); for (let i = 0; i < P.length; i++) { const f = face(P[i], P[(i + 1) % P.length], ar > 0 ? -1 : 1), L = f.L; if (L < 3) continue; const n = Math.max(1, Math.round(L / gap)); for (let y = y0; y + st <= y1 + .1; y += st) for (let k = 0; k < n; k++) rect(f, (k + .5) * L / n, y + st * vf[0], L / n * vf[1], st * vf[2], .07, wc[(k * 7 + Math.round(y) * 3) % wc.length], .3) } };
  B.E = F(1975); { const P = [[3455, -1466], [3450, -1455], [3453, -1454], [3453, -1449], [3468, -1445], [3470, -1451], [3467, -1457]], CO = C('#8a867c'); slab(P, 0, 6.8, 3.4, C('#6f6d67'), [C('#2c4a5a'), C('#39424a')], 5, [.1, .86, .7]); slab(P, 6.8, 34.6, 3.1, CO, ['#7d929a', '#56666d', '#a9b7ba', '#48545a'].map(C), 4.4, [.3, .84, .42]); const g = fr(3460, -1453, .3); B.box(g, 0, 0, 34.6, 8, 6, 3.4, C('#7b7870')); B.box(g, -5, -4, 34.6, 7, 4, 2, C('#6d3f38')) }
  B.E = F(2017.4); { const D1 = C('#2f3235'), W = ['#5b6f7a', '#7e939d', '#48565f'].map(C); slab([[3436, -1464], [3433, -1467], [3403, -1438], [3406, -1434], [3412, -1435], [3418, -1441], [3421, -1438], [3425, -1441], [3438, -1442]], 0, 52, 3.5, D1, W, 3.6, [.14, .8, .7]); slab([[3436, -1464], [3433, -1467], [3417, -1451], [3425, -1441], [3438, -1442]], 52, 90, 3.5, C('#34373a'), W, 3.6, [.14, .8, .7]); const f = face([3417, -1451], [3433, -1467], 1), q = f(11, 0, 1), k = Math.hypot(q[0] - (3420 - FC.OX), q[2] - (-1465 - FC.OZ)) < 12 ? 1 : -1; const g = face([3417, -1451], [3433, -1467], k); rect(g, g.L - 5, 83, 3.4, 3.4, .14, C('#c2143f'), .8) }
  B.E = F(1910); { const P = [[3444, -1392], [3441, -1380], [3451, -1377], [3454, -1389]], g = fr(3447.5, -1384.5, -.27), ST = C('#b3ab9b'), WD = C('#d8d2c2'), GN2 = C('#566259'); B.box(g, 0, 0, 0, 10.2, 12, 4.4, ST); B.box(g, 0, 0, 4.4, 9.8, 11.6, 3.2, WD); GY.hip(B, g, 0, 0, 7.6, 5.6, 6.5, 4, 4.8, 2.6, 0, GN2); GY.hip(B, g, 0, 0, 10.2, 4.1, 4.9, 1.2, 2, 1.2, 0, GN2); for (const s of [-1, 1]) for (let i = -1; i < 2; i++) { B.g = .35; B.box(g, s * 5.1, i * 3.6, 0, .14, 2.3, 3.4, DK); B.box(g, i * 3, s * 6, 0, 1.9, .14, 3.4, DK); B.box(g, s * 4.92, i * 3.4, 5.1, .12, 1.4, 1.8, GL); B.box(g, i * 3, s * 5.82, 5.1, 1.4, .12, 1.8, GL); B.g = 0; B.box(g, s * 5.1, i * 3.4, 8.3, 1.6, 1.3, 1.3, WD, GN2) } }
  if (!Q) B.done([FC.root, FC.today])
};
/* 這支畫過的房子（城內座標），js/fc-today.js 的粗略大樓要跳過；FC.nIn＝主頁粗略方塊要藏的範圍 */
FC.OWN = [[3435, -1437, 3403, -1467, 1], [3471, -1444, 3449, -1467], [3454, -1377, 3441, -1392], [3590, -1389, 3497, -1461], [3519, -1583, 3449, -1661], [3440, -1612, 3412, -1695], [3487, -1650, 3435, -1670], [3460, -1698, 3421, -1738]];
FC.mine = (x, z, h) => { const X = x + FC.OX, Z = z + FC.OZ; return FC.OWN.some(o => X < o[0] && X > o[2] && Z < o[1] && Z > o[3] && !(o[4] && Z > -1433)) && !(X > 3540 && Z > -1425) && !(X > 3519 && X < 3590 && Z > -1428) };
FC.nIn = (x, z) => { const f = FCNORTH.H; let q = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if (f[i + 1] > z !== f[j + 1] > z && x < (f[j] - f[i]) * (z - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) q = !q; return q };

/* ---------- 一般（完整）模式也要有城門（Sean 2026/12/29：東門「跑台北城時有，一般模式時沒」） ----------
   把四座城門和上面這些房子「今天」的樣子做成一份普通網格放進主頁場景，同位置的粗略方塊收起來；進時間軸時換成 FC.today 那一份 */
FC.home = () => {
  const B = new FC.Batch(), o = new T.Group(); for (const g of FC.GATES) if (!g.gone) FC.gate(B, g); FC.north(B);
  const alive = e => e[0] <= 4 && (e[1] > 20 ? e[1] - 40 : e[1]) > 4, P = [[], []], K = [[], []]; let sd = 7; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647, lit = new Map();
  for (let i = 0; i < B.i.length; i += 3) { const k = B.i[i], e = [B.e[k * 3], B.e[k * 3 + 1]]; if (!alive(e)) continue; if (B.e[k * 3 + 2] > .2 && !lit.has(k)) lit.set(k, rn() < .5); const w = lit.get(k) ? 1 : 0; for (let j = 0; j < 3; j++) { const v = B.i[i + j] * 3; P[w].push(B.p[v], B.p[v + 1], B.p[v + 2]); K[w].push(B.c[v] / 255, B.c[v + 1] / 255, B.c[v + 2] / 255) } }
  P.forEach((p, w) => { const g = new T.BufferGeometry(), m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: T.DoubleSide }); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K[w], 3)); g.computeVertexNormals(); if (w) { m.emissive.set(0xffc27a); m.emissiveIntensity = 0; nightMats.push(m) } else dimN(m, .5); if (night) m.emissiveIntensity = w ? .75 : 0; const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; o.add(q) });
  o.position.copy(FC.root.position); o.name = 'fc-today'; S.add(o); FC.homeG = o;
  const at = FC.GATES.filter(g => !g.gone).map(g => { const p = FC.w(g.u, 0, g.v); return [p[0] + FC.OX, p[2] + FC.OZ] });
  /* 年代滑桿把方塊寫回原位時，js/years.js 會再叫一次 */
  FC.homeHide = m => { if (!m.isInstancedMesh || m.geometry.type !== 'BoxGeometry' || m.count < 400 || m.parent !== S) return; const A = m.instanceMatrix.array; let n = 0; for (let i = 0; i < m.count; i++) { const x = A[i * 16 + 12], z = A[i * 16 + 14]; if (A[i * 16 + 13] > -800 && (at.some(p => Math.hypot(p[0] - x, p[1] - z) < 15) || FC.mine(x - FC.OX, z - FC.OZ))) { A[i * 16 + 13] = -900; n++ } } if (n) { m.instanceMatrix.needsUpdate = true; FC.homeN = (FC.homeN || 0) + n } };
  S.children.forEach(FC.homeHide); markShadow(true, true)
};
