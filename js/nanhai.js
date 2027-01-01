/* ---------- 南海學園：歷史博物館、舊科學館、南海劇場 ----------
   位置、平面與樓高：臺北市都發局 114 年 LoD1 建物模型；造型、顏色、各層比例照實景照片，看不到的背面照正面推估。
   先於 skyline.js 載入，只定義函式。單位公尺；u＝朝南海路（正面，方位 164.5°）、v＝往西 */
const NANHAI = (() => {
  const C = TPELM.C, AZ = 164.5, ll = (x, z) => [25.0342874 - z / 111320, 121.4766518 + x / 100890];
  const Gn = C('#2f655c'), Gd = C('#244f48'), Gm = C('#5f8375'), Rd = C('#7c2426'), Rl = C('#9a2f2c'), Or = C('#b4492a'), Wh = C('#e4e1d9'), Fl = C('#b9b5ab'), Dk = C('#3a3634'), Nv = C('#27304a'), Go = C('#c79a45');
  /* 歇山頂：y＝屋簷高、H＝到正脊、a/b＝屋簷半寬（正脊沿 v 方向）；瓦壟用深淺相間的直條表示 */
  function xie(K, cu, cv, y, a, b, H, c, cd, big) {
    const a1 = a * .5, b1 = b - a * .34, y1 = y + H * .34, yr = y + H, bo = b1 + .5;
    K.roof(cu, cv, y, a, b, a1, b1, H * .34, H * .07, c, cd);
    const n = Math.round(b1 * 2 / .9), mu = a1 * .46, my = y1 + (yr - y1) * .44;
    for (const s of [-1, 1]) {
      for (let i = 0; i < n; i++) { const v0 = cv - bo + 2 * bo * i / n, v1 = cv - bo + 2 * bo * (i + 1) / n, q = i % 2 ? c : cd; for (const [p, r] of [[[a1, y1], [mu, my]], [[mu, my], [0, yr]]]) { const A = [cu + s * p[0], p[1], v0], B = [cu + s * p[0], p[1], v1], D = [cu + s * r[0], r[1], v1], E = [cu + s * r[0], r[1], v0]; K.tri(A, B, D, q, [s, 1.2, 0]); K.tri(A, D, E, q, [s, 1.2, 0]) } }
      /* 山花：深藍底、金色卷草、橘紅博風板 */
      const v = cv + s * b1, w = cv + s * (bo + .02), up = [0, 0, s]; K.tri([cu - a1, y1, v], [cu, yr, v], [cu + a1, y1, v], big ? Nv : Rd, up); K.tri([cu - a1, y1, v], [cu - mu, my, v], [cu, yr, v], big ? Nv : Rd, up); K.tri([cu + a1, y1, v], [cu + mu, my, v], [cu, yr, v], big ? Nv : Rd, up);
      for (const t of [-1, 1]) { const f = (p, r) => { const k = a * .075; K.tri([cu + t * p[0], p[1], w], [cu + t * r[0], r[1], w], [cu + t * r[0], r[1] - k * 1.5, w], Or, up); K.tri([cu + t * p[0], p[1], w], [cu + t * r[0], r[1] - k * 1.5, w], [cu + t * Math.max(0, p[0] - k * 1.6), p[1], w], Or, up) }; f([a1, y1], [mu, my]); f([mu, my], [0, yr]) }
      if (big) { const gy = y1 + (yr - y1) * .1, e = v + s * .06; for (let i = -3; i <= 3; i++) { const h = (yr - y1) * (.5 - Math.abs(i) * .12), x = cu + i * a1 * .19; K.tri([x - a1 * .08, gy, e], [x + a1 * .08, gy, e], [x, gy + h, e], Go, up); K.tri([x - a1 * .06, gy + h * .55, e], [x + a1 * .06, gy + h * .55, e], [x, gy + h * .1, e], Go, up) } }
    }
    K.box(cu, cv, yr - .15, .7, bo * 2, .75, cd); for (const s of [-1, 1]) K.box(cu, cv + s * bo, yr - .1, .9, .8, big ? 1.7 : 1.2, cd);
    /* 垂脊 */
    for (const s of [-1, 1]) for (const t of [-1, 1]) { const L = [[a1, y1, b1], [a * .74, y + H * .13, b - a * .16], [a * 1.02, y + H * .07, b * 1.01]]; for (let i = 0; i < 2; i++) { const p = L[i], q = L[i + 1], A = [cu + s * p[0], p[1] + .1, cv + t * p[2]], B = [cu + s * q[0], q[1] + .1, cv + t * q[2]], k = .3; K.tri([A[0], A[1] + .35, A[2]], [B[0] - s * k, B[1], B[2] + t * k], [B[0], B[1] + .35, B[2]], cd, [s, 1, t]); K.tri([A[0], A[1] + .35, A[2]], [B[0] + s * k, B[1], B[2] - t * k], [B[0], B[1] + .35, B[2]], cd, [s, 1, t]) } }
  }
  /* 平頂量體＋一圈小披簷（歷史博物館下方兩層露台） */
  const terrace = (K, u0, u1, v0, v1, h, wall) => {
    const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, a = (u1 - u0) / 2, b = (v1 - v0) / 2; K.box(cu, cv, 0, a * 2, b * 2, h - .4, wall);
    K.fr(cu, cv, h - 1.7, a + .9, b + .9, a - .5, b - .5, 1.7, Gm, false); K.fr(cu, cv, h - 1.9, a + .3, b + .3, a + .9, b + .9, .2, Gd, false); K.box(cu, cv, h - .2, a * 2 - 1, b * 2 - 1, .2, Fl);
    for (const s of [-1, 1]) { K.box(cu + s * (a - .8), cv, h + .85, .08, b * 2 - 1.6, .08, Wh); K.box(cu, cv + s * (b - .8), h + .85, a * 2 - 1.6, .08, .08, Wh) }
  };
  function museum() {
    const K = TPELM.kit(...ll(3479.4, 302.9), AZ);
    terrace(K, -6, 16.2, 13, 39.5, 9.5, Rd); terrace(K, 3, 16.2, -46, -13, 9.7, Rd); terrace(K, -13.5, 13.5, -19.5, 19.5, 11.8, Rl);
    for (const [v0, v1] of [[13, 39.5], [-46, -13]]) for (let v = v0 + 2; v < v1 - 1; v += 3.6) K.box(16.25, v + .9, 5.6, .12, 2.6, .5, C('#5c1a1d'));
    /* 主樓：內牆、紅柱、白欄杆、重簷 */
    K.box(0, 0, 11.6, 18, 29, 7, C('#8f8d86')); for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) K.box(s * 9.05, -12.4 + i * 3.54, 12.2, .12, 2.5, 2.3, Dk); for (let i = 0; i < 5; i++) K.box(-7 + i * 3.5, s * 14.55, 12.2, 2.4, .12, 2.3, Dk); K.box(s * 9.1, 0, 17, .2, 29.4, 1, C('#4a6a63')); K.box(0, s * 14.6, 17, 18.4, .2, 1, C('#4a6a63')) }
    for (const s of [-1, 1]) { for (let i = 0; i <= 8; i++) K.box(s * 11.2, -16.6 + i * 4.15, 11.6, .55, .55, 3.4, Rl); for (let i = 1; i < 6; i++) K.box(-11.2 + i * 3.73, s * 16.6, 11.6, .55, .55, 3.4, Rl); K.box(s * 11.4, 0, 11.7, .16, 33.4, 1.15, Wh); K.box(0, s * 16.8, 11.7, 22.8, .16, 1.15, Wh) }
    K.roof(0, 0, 14.7, 12.9, 18.5, 9.4, 15, 2.5, .7, Gn, Gd); xie(K, 0, 0, 18.3, 11.9, 17.4, 8, Gn, Gd, true);
    /* 兩翼 */
    K.box(3, 26.4, 9.4, 13.5, 16.5, 3.6, Rd); xie(K, 3, 26.4, 12.6, 8, 9.6, 4.3, Gn, Gd); K.box(3.3, -32, 9, 11.4, 27, 4, Rd); xie(K, 3.3, -32, 12.8, 7, 14.8, 4.3, Gn, Gd);
    for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) K.box(3.3 + s * 5.75, -43.5 + i * 3.3, 9.8, .3, .4, 3, Rl); for (let i = 0; i < 5; i++) K.box(3 + s * 6.8, 19.4 + i * 3.5, 9.8, .3, .4, 3, Rl) }
    /* 正面門樓：兩側白墩、中間紅柱與白欄杆 */
    K.box(14.5, 0, 0, 5, 25, 9.4, C('#5a1c1e')); for (const s of [-1, 1]) { K.box(16.6, s * 10.8, 0, 7, 4.2, 9.4, Wh); for (const o of [-1.1, 1.1]) K.box(20.12, s * 10.8 + o, 4.6, .1, .55, 3.2, Dk) }
    for (let i = 0; i < 6; i++) K.box(19.6, -8 + i * 3.2, 0, .75, .75, 9, Rl); K.box(18.6, 0, 4, 3, 17.4, .4, Fl); K.box(20, 0, 4.4, .16, 17, 1.1, Wh); K.box(19.6, 0, 8.4, .5, 17, .7, Wh); K.box(21.6, 0, 0, 4, 17, .5, Fl);
    xie(K, 15.5, 0, 9.5, 5.9, 14.4, 4.6, Gn, Gd);
    /* 夜間（Sean 2026/12/25 實拍）：只有屋簷下的迴廊是暖黃光，綠瓦屋頂是暗的 */
    const green = c => c[1] > c[0] * 1.25; TPELM.glowMat(K, (u, y, v, c) => { if (green(c)) return y > 14 && y < 14.8 ? .1 : 0; const a = Math.abs(u), b = Math.abs(v); if (a < 11.9 && b < 17.3) return y > 11.5 && y < 15.2 ? 1.1 : y >= 15.2 && y < 18.7 ? .25 : 0; return y > 9.55 && y < 13.7 && a < 17 ? .22 : 0 }, 0xffb45e).castShadow = true; return { x: K.X, z: K.Z, top: 27 }
  }
  const ring = (r, y, n = 36) => Array.from({ length: n }, (_, k) => [Math.cos(k / n * 2 * Math.PI) * r, y, Math.sin(k / n * 2 * Math.PI) * r]);
  const poly = (f, y, k = 1, cu = 0, cv = 0) => { const r = []; for (let i = 0; i < f.length; i += 2) r.push([cu + (f[i] - cu) * k, y, cv + (f[i + 1] - cv) * k]); return r };
  /* 舊科學館（1957，盧毓駿）：多角形基座 15.6 m、上面仿天壇的圓樓、外牆繞一圈上升的斜坡道 */
  const SB = [-18.3,-12.3,-18.9,-6.7,-17.4,-5.9,-20.2,-2.4,-17.7,2.7,-18.3,8.3,-1.0,20.7,3.9,18.4,9.6,19.2,12.9,14.4,18.2,12.1,18.4,8.2,20.5,8.8,21.8,-5.0,19.7,-5.2,20.2,-8.8,15.7,-12.0,13.5,-17.4,7.8,-17.7,3.1,-21.0,-16.5,-12.2];
  function science() {
    const K = TPELM.kit(...ll(3596.2, 261.2), AZ), Gy = C('#a19c92'), G2 = C('#55705a'), G3 = C('#3f5545'), Pk = C('#875559'), Pd = C('#6d3f45'), Wd = C('#5b2a31'), Lt = C('#c3beb4');
    K.loft([poly(SB, 0), poly(SB, 14.2)], Gy); K.loft([poly(SB, 14, 1.0), poly(SB, 14.2, 1.045), poly(SB, 15.2, .985)], G3); K.loft([poly(SB, 15.2, .985), poly(SB, 15.5, .985)], Fl, true); K.loft([poly(SB, 15.4, .97), poly(SB, 16.5, .97)], C('#8b8a80'));
    /* 基座的暗紅窗 */
    { const f = SB, n = f.length / 2; for (let i = 0; i < n; i++) { const a = [f[2 * i], f[2 * i + 1]], j = (i + 1) % n, b = [f[2 * j], f[2 * j + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 11) continue; const e = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], o = [e[1], -e[0]], s = o[0] * (a[0] + b[0]) + o[1] * (a[1] + b[1]) > 0 ? 1 : -1;
      for (const y of [4.6, 8.8]) for (const t of [.36, .64]) { const p = (d, h) => [a[0] + e[0] * (L * t + d) + o[0] * s * .12, h, a[1] + e[1] * (L * t + d) + o[1] * s * .12]; K.tri(p(-1.7, y), p(1.7, y), p(1.7, y + 2.6), Wd, [o[0] * s, 0, o[1] * s]); K.tri(p(-1.7, y), p(1.7, y + 2.6), p(-1.7, y + 2.6), Wd, [o[0] * s, 0, o[1] * s]) } } }
    /* 圓樓 */
    const col = (r, y, h, n, w, c) => { for (let k = 0; k < n; k++) { const a = k / n * 2 * Math.PI; K.box(Math.cos(a) * r, Math.sin(a) * r, y, w, w, h, c) } };
    K.loft([ring(11.6, 15.4), ring(11.6, 24)], Dk); col(12.6, 15.4, 8, 18, .55, Lt); K.loft([ring(13.6, 19.6), ring(13.6, 20)], Lt, true); K.loft([ring(14.2, 23.2), ring(14.2, 23.5)], Lt, true);
    K.loft([ring(11.8, 23.4), ring(11.8, 26.2)], Dk); col(12.4, 23.4, 2.8, 20, .5, Lt);
    { const n = 48, at = t => { const a = Math.PI * (1.5 - 2 * t); return [Math.cos(a), Math.sin(a)] }; for (let i = 0; i < n; i++) { const p = at(i / n), q = at((i + 1) / n), y0 = 18.1 + 2.7 * i / n, y1 = 18.1 + 2.7 * (i + 1) / n, r = 14.6, up = [p[0], 0, p[1]], Q = (d, e, c, rr) => { const A = [p[0] * rr, y0 + d, p[1] * rr], B = [q[0] * rr, y1 + d, q[1] * rr], D = [q[0] * rr, y1 + e, q[1] * rr], E = [p[0] * rr, y0 + e, p[1] * rr]; for (const s of [1, -1]) { K.tri(A, B, D, c, [up[0] * s, 0, up[2] * s]); K.tri(A, D, E, c, [up[0] * s, 0, up[2] * s]) } };
      Q(0, .9, Pd, r); Q(.9, 2.9, i % 2 ? Pk : C('#93646a'), r); Q(2.9, 3.05, Lt, r); Q(3.05, 3.8, i % 2 ? Lt : Gy, r - .5); K.box((p[0] + q[0]) / 2 * r, (p[1] + q[1]) / 2 * r, y0 + 1.9, .5, .5, .35, C('#d3b9b4')) } }
    K.loft([ring(15.1, 26), ring(15.1, 26.25), ring(12.6, 27.2), ring(10.7, 28)], G2); K.loft([ring(15.1, 26), ring(12, 26.2)], G3); K.loft([ring(10.9, 28), ring(10.9, 28.3)], Lt, true);
    K.loft([ring(9.6, 28.2), ring(9.6, 29.6)], Dk); col(10.1, 28.2, 1.4, 20, .45, Lt);
    K.loft([ring(13.4, 29.3), ring(13.4, 29.55), ring(10.2, 30.9), ring(7, 32.2)], G2); K.loft([ring(13.4, 29.3), ring(9.8, 29.6)], G3); K.loft([ring(7, 32.1), ring(5.9, 33)], C('#a9ada6'));
    K.loft([ring(5.9, 33), ring(3.4, 34.2), ring(1.5, 35.4), ring(.8, 35.9)], G2, true); K.loft([ring(.75, 35.8, 12), ring(.7, 36.9, 12), ring(.95, 37.3, 12), ring(.8, 38.1, 12), ring(.2, 38.5, 12)], G3, true);
    /* 南側門廳小樓、西側電梯塔 */
    K.box(17.3, 1.6, 0, 6.6, 6.6, 14.6, C('#8d8b84')); K.box(20.7, 1.6, 7.5, .15, 5.2, 5, Wd); xie(K, 17.3, 1.6, 14.8, 5, 5.2, 2.6, G2, G3); K.box(17.3, 1.6, 16.8, 3.4, 3.4, 2.2, Dk); K.roof(17.3, 1.6, 18.6, 3.5, 3.5, 1.9, 1.9, .9, .3, G2, G3); K.box(17.3, 1.6, 19.4, 2.4, 2.4, 1, Dk); K.roof(17.3, 1.6, 20.2, 2.5, 2.5, .2, .2, 1.5, .3, G2, G3);
    K.box(-13.2, 0, 15.4, 4.6, 5, 15.8, C('#8f918f')); for (const a of [-18.4, -15.8]) for (const b of [-1.8, 2.2]) K.box(a, b, 14, .45, .45, 15.6, Dk); for (let y = 17; y < 30; y += 3.1) K.box(-17.1, .2, y, 3.4, 4.6, .25, Dk); K.box(-17.1, .2, 29.6, 6, 6.6, .4, Dk);
    /* 夜間（同一張實拍）：圓樓各層簷下和環狀外牆打燈，屋頂與基座是暗的 */
    TPELM.glowMat(K, (u, y, v, c) => { const r = Math.hypot(u, v), g = c[1] > c[0] * 1.15; if (r > 15.6 || y < 15.4) return 0; if (g) return y > 25.9 && y < 26.1 || y > 29.2 && y < 29.4 ? .5 : 0; if (y > 28.1 && y < 29.7) return 1.1; if (y > 23 && y < 26.3) return .9; return y < 24 ? .5 : 0 }, 0xffe2a0).castShadow = true; return { x: K.X, z: K.Z, top: 38.5 }
  }
  /* 南海劇場（藝術教育館）：六角形量體、白色尖頂 */
  const HB = [-16.9,-5.4,-12.7,6.5,-14.6,15.3,7.3,20.3,8.8,12.3,17.5,2.2,13.8,-10.1,9.2,-11.1,10.4,-16.3,-2.8,-19.2,-3.8,-14.0,-8.3,-14.9];
  function theater() {
    const K = TPELM.kit(...ll(3541.9, 283.3), AZ), W = C('#efeeea'), W2 = C('#d9d7d1'), hx = (r, y) => ring(r, y, 6);
    K.loft([poly(HB, 0), poly(HB, 8)], C('#a7685c')); K.loft([poly(HB, 7.9, 1.02), poly(HB, 8.7, 1.02)], W2, true);
    const P = [[16.4, 8.7], [12.6, 9.9], [9, 11.3], [5.4, 13], [2.2, 14.6], [.7, 15.2]]; for (let i = 0; i < 5; i++) { const n = 3; for (let k = 0; k < n; k++) { const g = t => hx(P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t); K.loft([g(k / n), g((k + 1) / n)], k % 2 ? W2 : W) } }
    K.loft([ring(.7, 15.1, 10), ring(.6, 15.6, 10), ring(1.1, 16.1, 10), ring(.9, 16.7, 10), ring(.2, 17, 10)], W, true);
    K.mesh(TPELM.litMat(.03)).castShadow = true; return { x: K.X, z: K.Z, top: 17 }
  }
  /* 周圍的房子：只要輪廓，[樓高, x-3500, z-250, …]，同一份官方模型 */
  const NB = [[3.6,-17,-94,-22,-93,-21,-91,-35,-88,-35,-89,-40,-88,-39,-87,-44,-86,-42,-79,-10,-86,-12,-93,-17,-92],[3.9,10,-99,3,-97,3,-98,-2,-97,-2,-95,-6,-95,-5,-87,-1,-88,0,-85,9,-87,8,-90,12,-91],[3.9,21,-102,16,-101,16,-100,10,-99,12,-91,27,-94,26,-97,30,-97,28,-102,21,-101],[3.5,10,-86,3,-85,3,-80,10,-81],[10.4,2,-83,-7,-82,-5,-57,3,-58,2,-71,10,-72,9,-81,2,-80],[5.7,-20,-68,-28,-66,-25,-50,-17,-52],[7.6,40,-61,31,-61,31,-57,20,-57,20,-61,11,-61,11,-47,40,-47],[5.9,5,-71,2,-71,4,-57,6,-57],[12.5,3,-58,-5,-57,-4,-49,4,-49,4,-51,7,-52,7,-57,4,-57],[14.1,38,-90,32,-90,32,-86,32,-87,30,-87,30,-86,29,-87,27,-87,27,-86,26,-87,24,-87,24,-86,24,-87,22,-87,22,-86,21,-87,19,-87,19,-86,16,-86,16,-81,13,-81,13,-75,18,-75,19,-77,19,-75,21,-75,22,-77,22,-75,24,-75,24,-77,24,-75,26,-75,26,-77,27,-77,27,-75,29,-75,29,-77,30,-75,32,-75,32,-77,33,-75,38,-75,38,-82,35,-82,35,-86,38,-86],[3.9,68,-112,61,-110,61,-112,56,-110,56,-109,43,-106,43,-108,38,-106,39,-105,34,-103,35,-96,70,-105],[9.8,61,-93,42,-93,42,-85,48,-85,48,-87,61,-87],[7.9,61,-91,61,-76,67,-76,67,-86,71,-86,78,-86,78,-76,83,-76,83,-91],[7.9,77,-75,67,-75,66,-69,67,-69,67,-68,77,-68,78,-70,77,-70],[6.5,96,-97,61,-97,61,-91,96,-91],[3.8,39,-70,32,-70,32,-61,39,-61],[7.7,48,-85,42,-85,42,-28,62,-28,62,-35,50,-34,49,-43,56,-43,56,-46,58,-46,58,-49,59,-49,59,-55,58,-55,58,-58,56,-58,56,-61,48,-61,48,-71,61,-71,61,-79,58,-79,57,-83,48,-83],[11.7,67,-76,61,-76,61,-70,67,-70],[9.8,73,-86,68,-85,66,-81,68,-76,72,-74,76,-76,78,-79,77,-84],[11.7,83,-76,77,-76,77,-70,83,-70],[7.7,102,-86,96,-86,96,-84,87,-84,87,-80,83,-80,83,-71,96,-72,97,-61,95,-61,94,-69,89,-69,89,-58,87,-58,87,-55,85,-55,85,-49,87,-49,87,-46,89,-46,89,-43,95,-43,96,-35,83,-35,83,-28,103,-28],[6.4,83,-37,62,-37,62,-25,83,-25],[3.5,118,-81,104,-81,104,-70,118,-71],[3.2,126,-78,118,-78,118,-72,126,-72],[3.6,110,-8,106,-5,115,6,118,2],[7.7,136,-43,128,-43,128,-38,105,-38,105,-20,116,-20,116,-26,137,-26],[7.2,21,26,17,27,18,36,22,35],[4.4,23,23,16,24,17,27,21,26,22,35,24,35],[3.5,121,7,117,8,118,12,128,46,145,41,136,14,124,18],[4.8,140,-1,124,4,126,11,142,6],[3.5,149,-2,141,0,146,20,154,18],[3.5,101,87,92,89,93,94,95,94,97,98,105,96],[3.5,118,81,106,84,107,90,114,88,115,92,120,90]];
  function around() {
    const K = TPELM.kit(...ll(3500, 250), 180), F = ['#cdc8be', '#bfbbb2', '#c4baac', '#b9b0a6'].map(h => C(h));   /* 方位 180°：u＝z、v＝−x */
    NB.forEach((b, k) => { const r = y => { const o = []; for (let i = 1; i < b.length; i += 2) o.push([b[i + 1], y, -b[i]]); return o }; K.loft([r(0), r(b[0])], F[k % 4], true) });
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }); dimN(m, .42); K.mesh(m)
  }
  /* 國語實小操場：跑道、草地與球場的位置照國土測繪中心空拍圖（2024），跑道略縮小 */
  function field() {
    const G = TPELM.kit(...ll(3429.5, 428.5), 165), Tr = C('#a4523f'), Gs = C('#7c9c55'), Ct = C('#4f8468'), Ln = C('#e9e4d8');
    const oval = (h, r, y) => Array.from({ length: 48 }, (_, k) => { const a = (k + .5) / 48 * 2 * Math.PI, c = Math.cos(a); return [Math.sin(a) * r, y, Math.sign(c) * h + c * r] });
    const flat = (r, c) => { for (let i = 1; i < r.length - 1; i++) G.tri(r[0], r[i], r[i + 1], c, [0, 1, 0]) }, band = (h, r, w, y, c) => { const a = oval(h, r, y), b = oval(h, r + w, y); a.forEach((p, i) => { const j = (i + 1) % a.length; G.tri(p, a[j], b[j], c, [0, 1, 0]); G.tri(p, b[j], b[i], c, [0, 1, 0]) }) };
    flat(oval(10, 13.6, .1), Tr); flat(oval(10, 10.4, .16), Gs); flat([[-10, .22, -10.5], [-10, .22, 10.5], [10, .22, 10.5], [10, .22, -10.5]], Ct); for (const r of [10.4, 11.4, 12.4, 13.4]) band(10, r, .14, .2, Ln);
    for (const t of [-1, 1]) { G.box(t * 9.6, 0, .2, .14, 20, .08, Ln); G.box(0, t * 10, .2, 19.3, .14, .08, Ln) }
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }); dimN(m, .42); G.mesh(m).receiveShadow = true;
  }
  /* 國語實小校舍：輪廓 OpenStreetMap，樓高沿用原本的城市資料、樂學樓樓層照 OSM；窗、顏色照空拍圖示意。
     取代 data/cityfar.js 在這裡的 6 個方塊（位置偏了約 10 m，會蓋到操場北側） */
  const OLD = [[3472, 425], [3460, 469], [3458, 419], [3426, 400], [3376, 425], [3420, 465]], old = (x, z) => OLD.some(p => Math.hypot(x - p[0], z - p[1]) < 2.5);
  const SCH = [   /* [樓高, 樓層, 屋頂, x,z…] */
    [13, 4, '#7ba0c4', 3459.7,402.6,3475.5,459.2,3479.8,458,3478.7,454,3485.3,452.2,3470.6,399.6,3468.9,400.1,3466.5,391.4,3458.5,393.7,3460.9,402.2],
    [13, 4, '#9aa39a', 3405.6,450,3401.5,461,3425.8,475.2,3429.8,468.2,3434,470.7,3438.8,469.3],
    [13, 4, '#cfc6b6', 3430.2,471.7,3434,470.7,3438.8,469.3,3475.5,459.2,3479.8,458,3486.5,456,3489.6,467.2,3436.8,481.9,3435.9,478.7,3432.5,479.7]];
  function school() {   /* 北棟、樂學樓、校門在 js/nanhai-road.js */
    const K = TPELM.kit(...ll(3500, 250), 180), Wl = C('#d2c5bb'), Wb = C('#e4dcd3'), Gl = C('#5f7680');
    for (const [h, fl, rf, ...f] of SCH) {
      const r = y => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i + 1] - 250, y, 3500 - f[i]]); return o }; K.loft([r(0), r(h - .05)], Wl); K.loft([r(h - .05), r(h)], C(rf), true);
      const on = (e, t, y, w, hh, d, c) => JNF.obox(K.o, e.x0 + e.ux * t + e.nx * (d / 2 - .05), y, e.z0 + e.uz * t + e.nz * (d / 2 - .05), e.ux, e.uz, w, hh, d, c);
      for (const e of JNF.edges(f)) { if (e.L < 6) continue; const n = Math.round(e.L / 4.2), fh = h / fl; for (let k = 0; k < fl; k++) { on(e, e.L / 2, (k + 1) * fh - .3, e.L, .5, .35, Wb); for (let i = 0; i < n; i++) on(e, e.L * (i + .5) / n, k * fh + 1.75, e.L / n * .7, 1.5, .12, Gl) } on(e, e.L / 2, h + .4, e.L, .9, .2, Wb) }
    }
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 }); dimN(m, .42); const g = K.mesh(m); g.castShadow = g.receiveShadow = true
  }
  /* 司令台：北棟朝操場凸出的那一塊（輪廓 OSM，空拍圖看得到正面是開口的柱列）；台高、挑高、細部為推估 */
  function stand() {
    const G = TPELM.kit(...ll(3428.6, 410.45), 165), Wl = C('#e6d9b4'), Wb = C('#f1ead6'), Gl = C('#5f7680'), Fr = C('#b9a88c'), Ed = C('#a4523f'), H = .9;
    G.box(-3.35, 0, 0, 8.7, 9.78, H, Fr); G.box(.95, 0, H - .16, .14, 9.8, .17, Ed); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) G.box(.3, s * (5.05 + i * .3), 0, 1.4, .32, H - (i + 1) * .18, Fr);
    G.box(-7.6, 0, H, .12, 9.6, 3.5, Wb); for (const s of [-1, 1]) { for (const u of [-.3, -3.9, -7.3]) G.box(u, s * 4.6, H, .5, .5, 3.6, Wb) }
    G.box(-3.85, 0, 4.4, 7.7, 9.78, 8, Wl); G.box(-3.8, 0, 12.4, 7.9, 9.98, .5, Wb); G.box(.02, 0, 4.3, .3, 9.9, .8, Wb);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) G.box(.04, -3.1 + i * 3.1, 6.1 + k * 3.1, .12, 2.3, 1.6, Gl);
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 }); dimN(m, .5); const g = G.mesh(m); g.castShadow = g.receiveShadow = true;
    { const c = G.W(-1.2, H, 0); TPELM.gsAt = { x: c[0], y: H, z: c[2] } }
    /* 揚琴長邊應朝向演奏者（舞台內側）、短邊朝操場觀眾，故方位轉 180°（165 → 345），後方各擺一張演奏椅 */
    [[-.75, -2.5, 12], [-.45, 0, 0], [-.75, 2.5, -12]].forEach(([u, v, r]) => prop(G.W(u, 0, v), 345 + r, H))
  }
  function prop([x, , z], az, y0) {
    const K = TPELM.kit(...ll(x, z), az), Y = y => y0 + (y - .07) * 1.15, Fr = C('#5a2418'), F2 = C('#7a3524'), Tp = C('#d9b078'), Br = C('#f0e6cf'), Bk = C('#33201a'), St = C('#b98f56'), Mt = C('#c9ccd0'), Bm = C('#e2c98e');
    const b = (u, v, y, lu, lv, h, c) => K.box(u, v, Y(y), lu, lv, h * 1.15, c), hw = u => .53 + u * .36, q = (g, y) => [[.28 + g, y, -hw(.28) - g], [.28 + g, y, hw(.28) + g], [-.28 - g, y, hw(-.28) + g], [-.28 - g, y, -hw(-.28) - g]].map(p => [p[0], Y(p[1]), p[2]]);
    /* 架子 */
    for (const s of [-1, 1]) { for (const t of [-1, 1]) b(t * .2, s * .36, .07, .045, .045, .5, Fr); b(0, s * .36, .07, .56, .06, .05, Fr); b(0, s * .36, .5, .44, .05, .06, Fr) } b(0, 0, .26, .04, .72, .05, Fr);
    /* 箱體與面板 */
    K.loft([q(0, .56), q(.012, .58), q(.012, .67), q(0, .69)], Fr, true); K.loft([q(-.03, .688), q(-.03, .697)], Tp, true); K.loft([q(.014, .615), q(.014, .63)], St);
    const disc = (u, v, r, y, c) => { const n = 20, p = i => [u + Math.cos(i / n * 2 * Math.PI) * r, Y(y), v + Math.sin(i / n * 2 * Math.PI) * r]; for (let i = 0; i < n; i++) K.tri([u, Y(y), v], p(i), p(i + 1), c, [0, 1, 0]) };
    for (const s of [-1, 1]) { disc(.02, s * .27, .062, .699, Bk); disc(.02, s * .27, .046, .701, St); disc(.02, s * .27, .03, .703, Bk); disc(.02, s * .27, .014, .705, St) }
    /* 兩側斜木條與成排金屬小柱 */
    for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const u = -.235 + i * .036, v = s * (hw(u) - .075); b(u, v, .695, .038, .07, .022, F2); for (const d of [-.018, .018]) b(u, v + d, .717, .011, .011, .02, Mt) }
    /* 五排立柱與橫線 */
    for (const f of [-.74, -.4, 0, .4, .74]) for (let i = 0; i < 9; i++) { const u = -.22 + i * .055, v = f * (hw(u) - .1); b(u, v, .697, .02, .026, .034, Br); b(u, v, .731, .036, .014, .008, Bk) }
    for (let i = 0; i < 18; i++) { const u = -.23 + i * .0272; b(u, 0, .737, .0045, (hw(u) - .08) * 2, .003, i % 2 ? Mt : Bm) }
    /* 兩支細竹棒 */
    for (const s of [-1, 1]) { const A = [.3, .752, s * .1], B = [-.06, .77, s * .19], w = .007; for (const [d, e] of [[w, 0], [0, w]]) { const p = [A[0], A[1] + d, A[2] + e], r = [A[0], A[1] - d, A[2] - e], o = [B[0], B[1] + d, B[2] + e], n = [B[0], B[1] - d, B[2] - e]; for (const g of [1, -1]) { const up = d ? [0, 0, g] : [0, g, 0], S3 = t => [t[0], Y(t[1]), t[2]]; K.tri(S3(p), S3(r), S3(n), Bm, up); K.tri(S3(p), S3(n), S3(o), Bm, up) } } b(B[0] - .01, B[2], B[1] - .012, .045, .016, .022, Bk) }
    /* 演奏椅（放在揚琴長邊後方 u = +0.62，面向琴身與操場） */
    for (const su of [-1, 1]) for (const sv of [-1, 1]) b(.62 + su * .16, sv * .18, .07, .038, .038, .35, Fr);
    for (const sv of [-1, 1]) b(.62, sv * .18, .19, .34, .028, .028, Fr);
    b(.62, 0, .41, .40, .44, .032, Fr);
    b(.62, 0, .442, .38, .42, .052, Bk);
    for (const sv of [-1, 1]) b(.79, sv * .18, .44, .034, .034, .34, Fr);
    b(.79, 0, .64, .038, .40, .14, Fr);
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5 }); dimN(m, .5); const g = K.mesh(m); g.castShadow = g.receiveShadow = true
  }
  function build() {
    around(); school(); field(); stand();
    const m = museum(), s = science(), t = theater();
    LMK.push({ name: '國立歷史博物館', x: m.x, z: m.z, top: m.top, r: 26, a: '史博館 南海學園 南海路', mx: 1500 }, { name: '舊科學館（臺北當代工藝設計分館）', x: s.x, z: s.z, top: s.top, r: 18, a: '科學教育館 工藝中心 南海學園 南海路', mx: 1500 }, { name: '南海劇場（藝術教育館）', x: t.x, z: t.z, top: t.top, r: 17, a: '藝教館 南海學園 南海路', mx: 700 })
  }
  return { build, old }
})();
