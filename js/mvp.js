/* ---------- 長虹MVP（康定路、峨眉街口，22F）。Sean 2026/12/25：「遠處從康定路南方往北看好像有一條像晶麒的弧線」 ----------
   外觀照中時新聞網「長虹MVP模擬外觀圖」與長虹建設官網夜景圖：康定路（東）面五道白色弧形立板，約 12 樓以上往西後退到屋頂；峨眉街（北）面白色水平帶、約 15 樓退縮露台；1–3 樓白色框架裙樓（消防隊）。
   柱位：8F 平面配置參考圖（東面五柱、北面四柱）。基地輪廓同 js/kangding.js。推估：樓高（裙樓 12 m、其餘每層 3.3 m）、弧線後退 11 m、南面西段與西面照北面畫；南面東段是整片白牆，2026/12/27 對照實景照 */
const MVPB = (() => {
  const X = 2619.55, Z = -1117.15, AZ = 12.1, U = 17.2, V = 15.8, TOP = 80, Y0 = 38, a = AZ * Math.PI / 180;
  const w = (u, v) => [+(X + Math.sin(a) * u + Math.cos(a) * v).toFixed(2), +(Z - Math.cos(a) * u + Math.sin(a) * v).toFixed(2)], rc = (u0, u1, v0, v1) => [w(u1, v0), w(u1, v1), w(u0, v1), w(u0, v0)].flat();
  const cv = y => y <= Y0 ? 0 : 11 * Math.pow((y - Y0) / (TOP - Y0), 1.8);   /* 弧線在高度 y 往西退多少 */
  const T3 = [[rc(-U, U, -V, V), 4, 15], [rc(-13.6, 13.6, -13.2, 5.4), 16, 22]];
  function build(pts, pc) {
    const C = TPELM.C, ll = [25.0342874 - Z / 111320, 121.4766518 + X / 100890], K = TPELM.kit(...ll, AZ), F = TPELM.kit(...ll, AZ), WH = C('#eceeef'), W2 = C('#d3d7da'), DK = C('#4c4d50'), D2 = C('#2b2d31'), GL = C('#44596a'), RL = C('#9fb2bb'), GN = C('#6d8f55'), RD = C('#a8322a'), LV = C('#3a3b3f');
    const L1 = 12, fh = 3.3, H = L1 + 19 * fh, box = (k, u0, u1, v0, v1, y0, y1, c) => k.box((u0 + u1) / 2, (v0 + v1) / 2, y0, u1 - u0, v1 - v0, y1 - y0, c);
    const lamp = (u, v, y, r) => { const h = Math.abs(Math.sin(u * 12.9 + y * 78.2 + v * 37.7) * 43758.5) % 1; if (h > r) return; pts.push(...K.W(u, y, v)); const b = .5 + h, k = h * 50 % 1 < .7; pc.push(b, b * (k ? .84 : .92), b * (k ? .58 : .95)) };
    /* 裙樓：白色框架、消防車庫、二三樓開窗 */
    box(K, -U + .8, U - .8, -V + .8, V - .8, 0, L1, D2); box(K, -U, U, -V, V, 6.2, 7.4, WH); box(K, -U, U, -V, V, L1 - 1.3, L1, WH);
    const cu = [-16.4, -8.4, 0, 8.4, 16.4], cx = [-15, -5.2, 5, 15];
    for (const u of cu) for (const s of [-1, 1]) box(K, u - .8, u + .8, s * (V - .8) - .8, s * (V - .8) + .8, 0, L1, WH); for (const v of cx) for (const s of [-1, 1]) box(K, s * (U - .8) - .8, s * (U - .8) + .8, v - .8, v + .8, 0, L1, WH);
    for (let i = 0; i < 4; i++) { const m = (cu[i] + cu[i + 1]) / 2; for (const s of [-1, 1]) { box(K, m - 3, m + 3, s * (V - .5) - .1, s * (V - .5) + .1, 7.9, 10.4, GL); for (let k = -2; k < 3; k++) box(K, m + k * 1.2 - .06, m + k * 1.2 + .06, s * (V - .35) - .06, s * (V - .35) + .06, 7.6, 10.6, WH) } if (i < 2) { box(K, m - 2.8, m + 2.8, V - 2, V - 1.7, 0, 5, D2); box(K, m - 1.3, m + 1.3, V - 3.5, V - .6, .5, 3.4, RD) } lamp(m, V, 5, 1) }
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const m = (cx[i] + cx[i + 1]) / 2; box(K, s * (U - .5) - .1, s * (U - .5) + .1, m - 3.6, m + 3.6, 7.9, 10.4, GL); lamp(s * U, m, 4.5, 1); lamp(s * U, m, 9, .5) }
    for (let f = 4; f <= 22; f++) {
      const y = L1 + (f - 4) * fh, up = f > 15, uu = up ? 13.6 : U - 1.2, vw = up ? -13.2 : -V + 1, t = cv(y + fh), ve = V - 1.6 - (t > 0 ? t + .8 : 0);
      box(K, -uu, uu, vw, ve, y, y + fh, f % 2 ? DK : D2);
      /* 東面：灰板陽台與窗交錯 */
      for (let i = 0; i < 4; i++) { const m = (cu[i] + cu[i + 1]) / 2; const a0 = Math.max(cu[i] + .6, -uu), b0 = Math.min(cu[i + 1] - .6, uu), q = (a0 + b0) / 2, s = f % 2 ? 1 : -1, h = (b0 - a0) / 2; box(K, a0, b0, ve, ve + .12, y + 1, y + 2.7, GL); if (f <= 12) { box(K, a0, b0, ve, ve + 1, y - .1, y + .15, DK); box(K, s > 0 ? q - .3 : a0, s > 0 ? b0 : q + .3, ve + .8, ve + 1, y, y + 1.15, DK); box(K, q - h * .16, q + h * .16, ve, ve + .8, y, y + fh, D2) } else { box(K, a0, b0, ve + .1, ve + .7, y + .05, y + 1, f === 13 ? RL : DK); if (f === 13 || f === 16) box(K, a0 + 1, a0 + 2.6, ve + .8, ve + 1.8, y + .1, y + 1.4, GN) } lamp(q, ve + .3, y + 1.8, .4) }
      /* 北、南、西面：白色水平帶、深色窗 */
      for (const s of [-1, 1]) { const vn = s < 0 ? -5 : V - 4.6 - t, u = s * uu, o = s * (up ? .5 : 1.1), lo = Math.min(u, u + o), hi = Math.max(u, u + o); box(K, lo, hi, vw - .4, vn, y - .2, y + 1.05, WH); box(K, Math.min(u, u + s * .12), Math.max(u, u + s * .12), vw + .4, vn, y + 1.05, y + 2.9, GL); for (let v = vw + 3; v < vn - 1; v += 3.4) { box(K, Math.min(u, u + s * .35), Math.max(u, u + s * .35), v - .5, v + .5, y + 1, y + 3.1, D2); lamp(u + s * .5, v + 1.6, y + 1.9, .3) } }
      box(K, -uu, uu, vw - 1, vw, y - .2, y + 1.05, W2); box(K, -uu + .5, uu - .5, vw - .12, vw, y + 1.05, y + 2.9, GL); for (let u = -uu + 3; u < uu - 2; u += 4) lamp(u, vw - .5, y + 1.9, .3)
    }
    { const y = L1 + 12 * fh; for (const s of [-1, 1]) { const o = [s * 13.6, s * U], lo = Math.min(...o), hi = Math.max(...o); box(K, lo, hi, -V, s < 0 ? -5 : V - 6, y - .2, y + .1, W2); box(K, s > 0 ? U - .2 : -U, s > 0 ? U : -U + .2, -V, s < 0 ? -5 : V - 6, y, y + 1.1, RL); for (const v of [-13, -4, 5]) box(K, s * 15.4 - .8, s * 15.4 + .8, v - 1.2, v + 1.2, y, y + 1.5, GN) } }   /* 16 樓退縮露台 */
    /* 屋頂：女兒牆、水箱與機房的深色格柵、北面收頭的白色挑簷 */
    box(K, -13.6, 13.6, -13.2, 5.4, H, H + .1, W2); for (const s of [-1, 1]) box(K, s * 13.5 - .15, s * 13.5 + .15, -13.2, 5.4, H, H + 1, WH); box(K, -13.6, 13.6, -13.3, -13, H, H + 1, WH);
    box(K, -8, 8, -4.5, 3.4, H, TOP + .6, D2); for (let y = H + .4; y < TOP; y += .9) box(K, -8.2, 8.2, -4.7, 3.6, y, y + .3, LV); for (let y = H - 5; y < TOP - .6; y += 1) { const v = V - 1.4 - cv(y); box(K, -16.4, 16.4, v - .5, v - .2, y, y + .28, LV) }
    for (const s of [-1, 1]) box(F, s * 15.2 - 1.9, s * 15.2 + 1.9, -14, V - 4 - cv(TOP - 2.4), TOP - 3.2, TOP - 2.4, WH);
    /* 弧形立板：中間三片薄、兩端是整面收邊牆 */
    const N = 26, ys = Array.from({ length: N + 1 }, (_, i) => i < 2 ? [L1, Y0][i] : Y0 + (TOP - Y0) * (i - 1) / (N - 1));
    for (const [u, t, d] of [[-16.6, 1.2, 5], [-8.4, .9, 1.7], [0, .9, 1.7], [8.4, .9, 1.7], [16.6, 1.2, 5]]) for (let i = 0; i < N; i++) {
      const p = ys[i], q = ys[i + 1], e = y => V + .3 - cv(y), n = y => u < -16 ? -5 : e(y) - (d > 2 ? d - 3 * Math.max(0, (y - Y0) / (TOP - Y0)) : d)   /* 朝南是整片白牆（2026/12/27 對照實景照） */, A = u - t / 2 - (u < -16 ? .25 : 0), B = u + t / 2;
      F.tri([A, p, e(p)], [B, p, e(p)], [B, q, e(q)], WH, [0, .3, 1]); F.tri([A, p, e(p)], [B, q, e(q)], [A, q, e(q)], WH, [0, .3, 1]); F.tri([A, p, n(p)], [B, p, n(p)], [B, q, n(q)], W2, [0, -.3, -1]); F.tri([A, p, n(p)], [B, q, n(q)], [A, q, n(q)], W2, [0, -.3, -1]);
      for (const s of [A, B]) { const m = [s - u, 0, 0]; F.tri([s, p, n(p)], [s, p, e(p)], [s, q, e(q)], WH, m); F.tri([s, p, n(p)], [s, q, e(q)], [s, q, n(q)], WH, m) }
      if (i === N - 1) { F.tri([A, q, n(q)], [B, q, n(q)], [B, q, e(q)], WH, [0, 1, 0]); F.tri([A, q, n(q)], [B, q, e(q)], [A, q, e(q)], WH, [0, 1, 0]) }
    }
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: T.DoubleSide }); dimN(m, .5); const g = K.mesh(m); g.castShadow = true;
    const h = TPELM.glowMat(F, (u, y, v) => v > V - .2 - cv(y) ? .3 + .25 * Math.max(0, (y - 40) / 40) : y > 66 ? .3 : .1, 0xffdfae); h.material.side = T.DoubleSide; h.castShadow = true
  }
  return { build, T: T3, h: 12 + 19 * 3.3 }
})();
