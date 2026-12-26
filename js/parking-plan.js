// 雄鋒地下停車場的配置與行車路線（只算座標，不畫東西）。座標＝大樓本地座標：x＋ 548 巷側、z＋ 文化路側
// 有根據：地下 6 層、248 個車位且全部平面（建商網站、PLEX）、B1 第二迎賓門廳、車道水瀑（官方情境圖）、一樓車道入口與大柱位置（官方一樓平面圖）
// 推估：各層平面圖沒有公開，樓層高、開挖範圍、車位排列與編號、各層分配（B1 23 個、B2–B6 各 45 個，合計 248）、環狀車道。各層之間的坡道是圓弧型（Sean 2026/12/26），位置與形狀比照一樓圖上的弧形坡道往下疊
const PKP = (() => {
  const LV = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'], H = 3.3, Y = [-5.6, -8.9, -12.2, -15.5, -18.8, -22.1];
  const X0 = -22, X1 = 22.4, Z0 = -31, Z1 = 18.7, RX0 = -9.2, RX1 = 16.4, RZ0 = -11.2, RZ1 = -4.3, XM = -6.3, YM = -2.74;   // R＝中央坡道、XM／YM＝一樓坡道進到大樓下方的位置與高度
  const CORE = [-6, -3.5, 7.4, 5.9], DOOR = [-1, 5.9], HC = .6;
  const COL = []; for (const x of [-15.7, -5.4, 5.4, 15.7]) for (const z of [12.5, 3.5, -3.5, -12.5, -28]) if (!(z === -28 && x === 0)) COL.push([x, z]);
  /* 弧形坡道的橫斷面 [內緣 x, z, 外緣 x, z, 累計長度]：同 site.js 的一樓坡道；後面接直線到 RX1 */
  const ZR = -19.5, SEC = []; for (let i = 0; i <= 8; i++) { const z = ZR + 4.2 * i / 8; SEC.push([-9.2, z, -15.5, z]) } for (let i = 1; i <= 24; i++) { const t = i / 48 * Math.PI, c = Math.cos(t), q = Math.sin(t); SEC.push([XM - 2.9 * c, -15.3 + 4.1 * q, XM - 9.2 * c, -15.3 + 11 * q]) }
  SEC.forEach((r, i) => { const o = SEC[i - 1]; r[4] = o ? o[4] + Math.hypot((r[0] + r[2] - o[0] - o[2]) / 2, (r[1] + r[3] - o[1] - o[3]) / 2) : 0 }); const LS = SEC[32][4], LT = LS + RX1 - XM, rampY = d => H * (1 - d / LT);   // 坡面高（下一層地面起算）
  /* 車位 [中心 x, z, 車頭方向 dx, dz, 哪一排]；依柱子分段，每格寬 2.5、長 5.5 m */
  const S = [], seg = (a, b, n, f) => { const m = (a + b) / 2; for (let i = 0; i < n; i++) S.push(f(m + (i - (n - 1) / 2) * 2.5)) };
  seg(2.9, -2.9, 2, z => [13.65, z, -1, 0, 'c']); seg(2.9, -2.9, 2, z => [-8.75, z, 1, 0, 'c']);
  for (const [a, b, n] of [[16.3, 22.4, 2], [6, 15.1, 3], [-4.8, 4.8, 3], [-15.1, -6, 3]]) seg(a, b, n, x => [x, 15.95, 0, 1, 'f']);
  for (const [a, b, n] of [[4.1, 11.9, 3], [-2.9, 2.9, 2]]) seg(a, b, n, z => [-19.2, z, -1, 0, 'l']);
  for (const [a, b, n] of [[16.3, 22.4, 2], [6, 15.1, 3], [-4.8, 4.8, 3], [-15.1, -6, 3], [-22, -16.3, 2]]) seg(a, b, n, x => [x, -28.2, 0, -1, 'r']);
  seg(16.1, -8.9, 10, x => [x, -16.4, 0, 1, 'i']); seg(-16.3, -22, 2, x => [x, -16.4, 0, 1, 'i']);
  const ord = { c: 0, f: 1, l: 2, i: 3, r: 4 }; S.sort((a, b) => ord[a[4]] - ord[b[4]] || (a[4] === 'c' && a[0] !== b[0] ? b[0] - a[0] : a[4] === 'l' || a[4] === 'c' ? b[1] - a[1] : b[0] - a[0]));
  const inB1 = s => s[4] === 'f' || s[4] === 'l' || s[4] === 'c' || s[4] === 'i' && s[0] > 9, B1 = S.filter(inB1);
  const stalls = l => (l ? S : B1).map((s, i) => ({ l, n: i + 1, x: s[0], z: s[1], dx: s[2], dz: s[3], k: s[4], id: LV[l] + '-' + String(i + 1).padStart(2, '0') }));
  const all = LV.map((_, l) => stalls(l));
  /* 折線倒圓角後每 0.25 m 取一點；h(點, 序號) 給高度 */
  function round(P, step = .25) {
    P = P.map(p => p.slice()); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = (a[3] || 0) + (b[3] || 0); if (q > L) { const k = L / q; if (a[3]) a[3] *= k; if (b[3]) b[3] *= k } }   /* 前後兩個彎不能疊在一起 */
    const Q = []; const add = (x, z, y) => Q.push([x, y, z]);
    for (let i = 0; i < P.length; i++) {
      const p = P[i], a = P[i - 1], b = P[i + 1], r0 = p[3] || 0; if (!a || !b || !r0) { add(p[0], p[1], p[2]); continue }
      const u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), r = Math.min(r0, lu * .98, lv * .98), s = [p[0] + u[0] / lu * r, p[1] + u[1] / lu * r], e = [p[0] + v[0] / lv * r, p[1] + v[1] / lv * r];
      const ox = s[0] + e[0] - p[0], oz = s[1] + e[1] - p[1]; for (let k = 0; k <= 12; k++) { const t = k / 12 * Math.PI / 2, c = 1 - Math.sin(t), d = 1 - Math.cos(t); add(ox + (p[0] - e[0]) * Math.cos(t) + (p[0] - s[0]) * Math.sin(t), oz + (p[1] - e[1]) * Math.cos(t) + (p[1] - s[1]) * Math.sin(t), p[2]) }   /* 直角彎＝四分之一圓 */
    }
    const O = [Q[0]]; let rest = 0; for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (L < 1e-6) continue; let d = step - rest; while (d <= L) { const t = d / L; O.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); d += step } rest = L - (d - step) } O.push(Q[Q.length - 1]); return O
  }
  const LR = 19, LRb = 20.6, LR1 = 18.9 /* B1 右側有水瀑，靠內一點 */, LF = 8.2, LL = -12.6, LB = -23.3, RZ = -6;   // 各車道靠右行駛的位置
  function route(t) {
    const P = [[-46, -35.2, .1], [-13.9, -35.2, .1, 5.5], [-13.9, -19.5, .16]];
    /* 一樓弧形坡道（高度算法同 site.js） */
    const len = 4.2 + 13.4, y = d => { const k = d / len; return .16 - 2.9 * (k * k * (3 - 2 * k) * .35 + k * .65) }; P.push([-13.9, -15.3, y(4.2)]);
    for (let i = 1; i <= 16; i++) { const a = i / 16 * Math.PI / 2; P.push([-6.3 - 7.6 * Math.cos(a), -15.3 + 9.3 * Math.sin(a), y(4.2 + 13.4 * i / 16)]) }
    P.push([RX1, RZ, Y[0]]);
    for (let l = 0; l < t.l; l++) P.push([l ? LRb : LR1, RZ, Y[l], 3], [l ? LRb : LR1, LB, Y[l], 4], [-13.9, LB, Y[l], 3.7], ...SEC.map(r => [r[0] + (r[2] - r[0]) * .746, r[1] + (r[3] - r[1]) * .746, Y[l + 1] + rampY(r[4])]), [RX1, RZ, Y[l + 1]]);
    const y0 = Y[t.l], R = 4.2;
    /* 開到車位前，轉進去停 */
    if (t.k === 'c' && t.x < 0) P.push([LR, RZ, y0, 2.5], [LR, LF, y0, 4], [LL, LF, y0, Math.min(3.6, (LF - t.z) / 2)], [LL, t.z, y0, Math.min(3.6, (LF - t.z) / 2)]);
    else if (t.k === 'c') P.push([LR, RZ, y0, 2.5], [LR, t.z, y0, Math.min(R, Math.abs(t.z - RZ) - .3)]);
    else if (t.k === 'f') { if (t.x > 17) P.push([t.x > 20 ? 20.4 : 18.2, RZ, y0, 1.9], [t.x > 20 ? 20.4 : 18.2, 9, y0], [t.x, 11.8, y0]); else P.push([LR, RZ, y0, 2.5], [LR, LF, y0, 4], [t.x, LF, y0, Math.min(R, (LR - t.x) / 2)]) }
    else if (t.k === 'l') P.push([LR, RZ, y0, 2.5], [LR, LF, y0, 4], ...(t.z > 7 ? [[LL + 1.5, LF, y0, 1.6], [LL - 1.2, t.z, y0, 1.6]] : [[LL, LF, y0, Math.min(4, (LF - t.z) / 2)], [LL, t.z, y0, Math.min(R, (LF - t.z) / 2)]]));
    else { const z = t.k === 'r' ? LB + 1.2 : LB, LRb = t.l ? 20.6 : LR1; if (t.x > 17 && t.k === 'r') P.push([LRb, RZ, y0, 3], [LRb, -20, y0], [t.x, -24.6, y0]); else P.push([LRb, RZ, y0, 3], [LRb, z, y0, Math.min(4, (LRb - t.x) / 2)], [t.x, z, y0, Math.min(R, (LRb - t.x) / 2)]) }
    P.push([t.x + t.dx * .2, t.z + t.dz * .2, y0]); return round(P)
  }
  const walk = t => Math.round((Math.abs(t.x - DOOR[0]) + Math.abs(t.z - (DOOR[1] + 1.5))) * (t.k === 'i' || t.k === 'r' ? 1.15 : 1) + (t.k === 'i' || t.k === 'r' ? 12 : 0));   // 走到梯廳門口的大概公尺數
  return { SEC, LS, LT, rampY, ZR, LV, H, Y, X0, X1, Z0, Z1, RX0, RX1, RZ0, RZ1, XM, YM, CORE, DOOR, COL, HC, all, route, walk, find: id => all.flat().find(s => s.id === id) || null }
})();
if (typeof module !== 'undefined') module.exports = PKP;
