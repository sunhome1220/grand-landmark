/* 台北城時間軸：1945 年的節點（Sean 2026/12/31：「1945年對台北來說也是個重要節點」「1945 拉不到，空襲損毀沒演，模型跟 1919 一模一樣」）。
   史實：1945/5/31 上午 10 點到下午 1 點臺北大空襲，117 架 B-24（維基百科「臺北大空襲」）。總督府正面被炸出大洞、中央塔樓傾斜，1947/7 開始修復（中央社 2019/3/8）；
     正面左側、門廳、北側中彈，大火燒了三天，1948 年底修好；1912/6/1 動工、1919/3/31 完工（英文維基百科「Presidential Office Building」）。鐵道飯店、總督府圖書館、臺灣銀行、臺北車站、臺大醫院等也受損，程度不一（維基百科）。
     圖書館 1908 年建、二層洋樓、原本預定當彩票局，在今博愛路與寶慶路口、博愛大樓北側（關鍵評論網 88188、NCSU Bodies and Structures 2.0）。1945/10/25 上午 10 點受降典禮在公會堂。
   示意：「左側」照面對大樓的方向畫在南邊；破洞的形狀大小、塔樓傾斜角度（畫 4 度）、屋頂燒掉的範圍、鷹架、瓦礫、飯店與圖書館的平面大小和毀損樣子、殘牆拆除的年份（畫到 1950 年）。臺灣銀行、車站、醫院、學校與民宅的損毀沒有查到可對位的資料，沒有畫。
   滑桿一格約 1.2 年，所以畫面寫「1945」的整年都是空襲後的樣子（FC.RAID），10 月的受降典禮也落在同一格 */
FC.RAID = 1944.65;   /* 著色器在出現值前 .001 就會出現，換算約 1944.53；js/timeline-evt.js 播放前停在 1944.505，才看得到空襲前的樣子 */
/* 這些東西直接換樣子（消失值加 80，規則在 js/gy-core.js GY.patch） */
FC.era = (a, b) => [FC.e(a), b ? FC.e(b) + 79.998 : 89];
{
  const C = GY.col, CH = ['#2b2623', '#38302b', '#1f1c1a', '#463b34'].map(C), RB = ['#7a4438', '#6b5148', '#8a8076', '#5a4a42'].map(C);
  /* 瓦礫堆、斜倒的鋼樑木樑 */
  const heap = (B, q, u, v, lu, lv, h, n, r, pal = [...RB, ...CH], y = 0) => { for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()), s = .6 + r() * 1.9, U = u + Math.cos(a) * d * lu / 2, V = v + Math.sin(a) * d * lv / 2; B.box(q, U, V, y, s * 1.3, s, Math.max(.2, h * (1 - d) * (.5 + r() * .6)), GY.pick(r, pal)) } };
  const beam = (B, q, u, v, L, a, y0, y1, t, c) => { const x = Math.cos(a) * L / 2, z = Math.sin(a) * L / 2, nx = -Math.sin(a) * t / 2, nz = Math.cos(a) * t / 2, P = (s, k, h) => q(u + s * x + k * nx, (s < 0 ? y0 : y1) + h, v + s * z + k * nz); B.quad(P(-1, -1, t), P(1, -1, t), P(1, 1, t), P(-1, 1, t), c); for (const k of [-1, 1]) B.quad(P(-1, k, 0), P(1, k, 0), P(1, k, t), P(-1, k, t), c) };
  /* 燒空的磚樓：窗洞還在、牆頂參差、裡面是瓦礫 */
  const shell = (B, f, w, d, h, fl, col, r) => {
    const s0 = C('#3b332e'); B.box(f, 0, 0, .1, w + 5, d + 5, .1, C('#4a423b'));
    for (const [L, at] of [[w, (t, o) => [t, -d / 2 + o]], [w, (t, o) => [t, d / 2 - o]], [d, (t, o) => [-w / 2 + o, t]], [d, (t, o) => [w / 2 - o, t]]].map((q, i) => [q[0], q[1], i > 1])) { const side = L === d && at(0, 0)[1] === 0, n = Math.round(L / 3.6), b = L / n; let k = h * .8; for (let i = 0; i < n; i++) { const t = -L / 2 + b * (i + .5); k = Math.max(h * .25, Math.min(h, k + (r() - .5) * h * .5)); const bx = (o, y, lu, hh, c) => { const [u, v] = at(t + o, .25); if (hh > .05) B.box(f, u, v, y, side ? .5 : lu, side ? lu : .5, hh, c) }; bx(-b / 2 + b * .15, 0, b * .3, k, col); bx(b / 2 - b * .15, 0, b * .3, Math.max(1, k - r() * 1.5), col); for (let j = 0; j < fl; j++) { const y = j * h / fl; if (y < k) bx(0, y, b * .42, Math.min(1.1, k - y), col); const y1 = y + h / fl - .9; if (y1 < k) { bx(0, y1, b * .42, Math.min(.9, k - y1), j < fl - 1 ? col : s0); const [u, v] = at(t, -.04); B.box(f, u, v, y1 + .1, side ? .1 : b * .36, side ? b * .36 : .1, Math.min(.8, k - y1), CH[2]) } } } }
    heap(B, f, 0, 0, w - 3, d - 3, h * .3, Math.round(w * d / 9), r); for (let i = 0; i < 16; i++) beam(B, f, (r() - .5) * (w - 6), (r() - .5) * (d - 5), 5 + r() * 6, r() * 3.1, .5, 1 + r() * h * .5, .35, GY.pick(r, CH)); for (const s of [-1, 1]) heap(B, f, (r() - .5) * w * .5, s * (d / 2 + 1.4), w * .6, 4, 1.2, 26, r)
  };

  /* ---------- 總督府（今總統府）：主頁 js/tpelm.js 的模型依年代拆開 ---------- */
  FC.palace = () => {
    let hit = null; const o = GEO(25.03998, 121.51198); S.traverse(m => { if (m.isMesh && !m.isInstancedMesh && m.geometry.attributes.color && !hit) { m.geometry.computeBoundingSphere(); const c = m.geometry.boundingSphere; if (Math.hypot(c.center.x - o[0], c.center.z - o[1]) < 25 && c.radius > 55 && c.radius < 110) hit = m } }); if (!hit) return;
    const K = TPELM.kit(25.03998, 121.51198, 96), O = K.W(0, 0, 0), A = K.W(1, 0, 0), D = K.W(0, 0, 1), U = [A[0] - O[0], A[2] - O[2]], V = [D[0] - O[0], D[2] - O[2]], B = new GY.Batch(), f = (u, y, v) => { const p = K.W(u, y, v); return [p[0] - FC.OX, p[1], p[2] - FC.OZ] }, r = GY.rand(1945);   /* u 正面（東）、v 南 */
    const E = FC.e, X = 79.998, D0 = E(FC.RAID), up = y => E(y < 24 ? 1912.6 + Math.max(0, y) / 24 * 4.6 : 1917.2 + Math.min(1, (y - 24) / 36) * 1.6), fix = y => E(1947.55 + Math.min(1, Math.max(0, y) / 60) * .95);
    /* 破口：[u0,u1,y0,y1,v0,v1]。正面左側（南）往上越開越大、門廳、北側上層與屋頂 */
    const HOLE = [[20.2, 48, 4, 40, 19, 32], [20.2, 48, 9.4, 40, 17.4, 36], [20.2, 48, 16, 40, 16.4, 41.5], [36.6, 52, 3.9, 21, -5.2, 6.2], [20.2, 48, 11, 40, -38, -30], [20.2, 48, 17.5, 40, -41, -27], [18, 41, 23.55, 27, -48.2, -16.4], [18, 41, 23.55, 27, 41.5, 48.2], [-38.5, -19, 23.55, 27, -48.2, -6], [-22, 22, 23.55, 27, -62.5, -44]];
    const cut = (P, a, k, s) => { const I = [], Q = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], dp = (p[a] - k) * s, dq = (q[a] - k) * s; (dp >= 0 ? I : Q).push(p); if (dp >= 0 !== dq >= 0) { const t = dp / (dp - dq), m = p.map((x, j) => x + (q[j] - x) * t); I.push(m); Q.push(m) } } return [I, Q] };   /* I＝留在盒子裡、Q＝盒子外 */
    const emit = (P, c, E1) => { B.E = E1; const w = P.map(p => f(...p)); for (let i = 1; i + 1 < w.length; i++) B.tri(w[0], w[i], w[i + 1], c) };
    const g = hit.geometry.attributes, n = g.position.count, tl = 4 * Math.PI / 180, lean = ([u, y, v]) => [u + (y - 27) * Math.sin(tl) * .35, y - (v + 5) * Math.sin(tl), v + (y - 27) * Math.sin(tl)];
    B.g = .22;
    for (let i = 0; i < n; i += 3) {
      const P = [0, 1, 2].map(k => { const x = g.position.getX(i + k) - O[0], z = g.position.getZ(i + k) - O[2]; return [x * U[0] + z * U[1], g.position.getY(i + k), x * V[0] + z * V[1]] }), c = new T.Color(g.color.getX(i), g.color.getY(i), g.color.getZ(i)), y = Math.max(...P.map(p => p[1])), m = [0, 1, 2].map(a => (P[0][a] + P[1][a] + P[2][a]) / 3);
      if (m[1] > 62 && P.some(p => Math.abs(p[2]) > .3)) { emit(P, c, [E(1948.6), 89]); continue }   /* 國旗：修復以後才掛 */
      if (m[1] > 26.5 && Math.abs(m[2]) < 7.6 && m[0] > 22 && m[0] < 38) { emit(P, c, [up(y), D0 + X]); emit(P.map(lean), c.clone().multiplyScalar(.72), [D0, E(1947.55) + X]); emit(P, c, [fix(y), 89]); continue }
      let out = [P]; const gone = [];
      for (const h of HOLE) { const nx = []; for (const q of out) { let I = q; for (let a = 0; a < 3; a++) for (const s of [0, 1]) { if (I.length < 3) break; const [i1, o1] = cut(I, a, h[a * 2 + s], s ? -1 : 1); if (o1.length > 2) nx.push(o1); I = i1 } if (I.length > 2) gone.push(I) } out = nx }
      if (!gone.length) { emit(P, c, [up(y), 89]); continue }
      for (const q of out) emit(q, c, [up(y), 89]); for (const q of gone) { emit(q, c, [up(y), D0 + X]); emit(q, c, [fix(Math.max(...q.map(p => p[1]))), 89]) }
    }
    B.g = 0;
    /* 破口裡面：樓板斷面、燻黑的隔間；屋頂燒掉後露出的頂樓 */
    B.E = [D0, E(1948.4) + X]; const SL = C('#8a8076'), IN = C('#3a322d'), FL = [[5, 19, 32], [9.4, 17.6, 35.8], [14, 17.6, 35.8], [18.6, 16.6, 41.3]];
    B.box(f, 20.6, 29, 0, .4, 26, 23.4, IN); for (const [y, a, b] of FL) for (let k = 0; k < 6; k++) { const w = (b - a) / 6, L = 5 + r() * 8; B.box(f, 20.8 + L / 2, a + w * (k + .5), y, L, w, .45, SL) } for (const v of [16.5, 24, 32.5, 41.4]) { const L = 6 + r() * 6; B.box(f, 20.8 + L / 2, v, 0, L, .35, v === 24 || v === 32.5 ? 14 + r() * 4 : 23, IN) }
    B.box(f, 20.6, -34, 11, .4, 14, 12, IN); for (const y of [14, 18.6]) B.box(f, 25, -34, y, 9, 10, .4, SL); B.box(f, 36.4, .5, 4, .3, 11.6, 17, IN); for (const v of [-41, -27]) B.box(f, 28, v, 11, 15, .35, 12.4, IN);
    for (const [u, v, lu, lv] of [[28.7, -32, 16.6, 31.6], [-29, -27, 16.6, 42], [0, -53, 41, 16.6]]) { B.box(f, u, v, 23.5, lu, lv, .12, IN); const n = Math.round(lu * lv / 22); for (let i = 0; i < n; i++) beam(B, f, u + (r() - .5) * lu * .8, v + (r() - .5) * lv * .9, 3 + r() * 5, r() * 3.1, 23.7, 23.9 + r() * 2, .28, GY.pick(r, CH)); heap(B, f, u, v, lu * .8, lv * .9, 1, n, r, CH, 23.5) }
    for (let i = 0; i < 14; i++) beam(B, f, 24 + r() * 14, 18 + r() * 20, 6 + r() * 8, r() * 3.1, r() * 5, 3 + r() * 13, .4, GY.pick(r, CH));
    /* 窗上的煙痕 */
    for (let i = 0; i < 21; i++) { const v = -50 + 100 * (i + .5) / 21; for (const y of [8.1, 13.4, 18.1]) if ((v > 0 ? r() < .7 : r() < .85) && Math.abs(v) > 8 && !HOLE.some(h => h[0] < 37.9 && y + 1.8 > h[2] && v > h[4] - 1.6 && v < h[5] + 1.6)) B.box(f, 38.1, v, y, .16, 2 + r(), 1.3 + r() * 1.2, GY.pick(r, CH)) }
    /* 瓦礫先清掉一部分 */
    B.E = [D0, E(1946.6) + X]; heap(B, f, 42, 26, 19, 32, 5.5, 230, r); heap(B, f, 48, 0, 13, 15, 2.6, 70, r); heap(B, f, 42, -34, 9, 15, 2.2, 55, r); B.E = [E(1946.6), E(1947.9) + X]; heap(B, f, 41, 26, 9, 22, 1.8, 60, r);
    /* 修復的竹鷹架 */
    B.E = [E(1946.7), E(1948.5) + X]; const BM = C('#a58a52'); for (const [a, b, h] of [[15.5, 43, 26], [-43, -25, 26]]) { for (let v = a; v <= b; v += 2.5) for (const u of [39.4, 41]) B.box(f, u, v, 0, .16, .16, h, BM); for (let y = 2; y < h; y += 2.2) for (const u of [39.4, 41]) B.box(f, u, (a + b) / 2, y, .13, b - a, .13, BM) } for (const [u, v] of [[23.6, -6.6], [23.6, 6.6], [36.6, -6.6], [36.6, 6.6], [30, -6.6], [30, 6.6], [23.6, 0], [36.6, 0]]) B.box(f, u, v, 24, .16, .16, 36, BM); for (let y = 27; y < 60; y += 2.4) { for (const s of [-1, 1]) { B.box(f, 30, s * 6.6, y, 13.2, .13, .13, BM); B.box(f, 30 + s * 6.6, 0, y, .13, 13.2, .13, BM) } }
    /* 1912–1919 工地 */
    B.E = [E(1911.9), E(1918.8) + X]; for (const v of [-40, -20, 20, 40]) for (const u of [41, 43]) B.box(f, u, v, 0, .2, .2, 22, BM); for (let y = 3; y < 22; y += 3) for (const u of [41, 43]) B.box(f, u, 0, y, .15, 84, .15, BM);
    B.done([FC.root])
  };

  /* 隨機鋪的官舍、農家、樹不要長在這幾棟的位置上：到動工那年為止 */
  FC.keepOff = q => { for (const [x0, x1, z0, z1, y] of [[-195, -38, 78, 238, 1911.5], [-228, -184, 38, 88, 1907], [172, 236, -536, -490, 1908]]) if (q.x > x0 && q.x < x1 && q.z > z0 && q.z < z1) { const e = FC.e(y); if (q.E[0] >= e) return false; q.E = [q.E[0], Math.min(q.E[1], e)] } return true };
  /* ---------- 鐵道飯店、總督府圖書館 ---------- */
  FC.raid = () => {
    const B = new FC.Batch(), r = GY.rand(531), BR = C('#8a5444'), end = 1950;
    B.E = FC.era(FC.RAID, end); shell(B, GY.frame(204, -512, 0), 46, 30, 12, 3, BR, r);
    const f = GY.frame(-206, 62, Math.PI / 2, true), W = C('#c9beab'), T1 = C('#ddd5c6'), DK = C('#3b3f45');   /* 正門朝博愛路（示意） */
    B.E = FC.era(1907.6, FC.RAID); B.box(f, 0, 0, 0, 38, 22, .8, C('#a9a498')); B.box(f, 0, 0, .8, 36, 20, 9.6, W); B.box(f, 0, 0, 5.4, 36.6, 20.6, .4, T1); B.box(f, 0, 0, 10.2, 37.2, 21.2, .7, T1); GY.hip(B, f, 0, 0, 10.9, 18.2, 10.2, 11, 1, 4.2, 0, C('#5f6365'));
    B.box(f, 0, -11.6, .8, 11, 3.6, .3, T1); for (const u of [-4.6, -1.7, 1.7, 4.6]) B.cyl(f, u, -12.4, 1.1, .5, .42, 8.2, T1, 8); B.box(f, 0, -11.4, 9.3, 11.4, 4, 1.4, T1); for (const v of [-13.4, -9.4]) { B.tri(f(-5.7, 10.7, v), f(5.7, 10.7, v), f(0, 13.4, v), W) } for (const s of [-1, 1]) B.quad(f(s * 5.7, 10.7, -13.4), f(s * 5.7, 10.7, -9.4), f(0, 13.4, -9.4), f(0, 13.4, -13.4), C('#6f8478'));
    B.g = .4; for (const v of [-10.08, 10.08]) for (let u = -16; u < 17; u += 3.2) for (const y of [1.8, 6.4]) if (v > 0 || Math.abs(u) > 6 || y > 6) B.box(f, u, v, y, 1.5, .16, 2.8, DK); for (const s of [-1, 1]) for (let v = -7.5; v < 8; v += 3) for (const y of [1.8, 6.4]) B.box(f, s * 18.08, v, y, .16, 1.4, 2.8, DK); B.box(f, 0, -10.1, .9, 2.4, .2, 3.6, DK); B.g = 0;
    B.E = FC.era(FC.RAID, end); shell(B, f, 36, 20, 10.4, 2, C('#978c7c'), r);
    B.done([FC.root])
  }
}
