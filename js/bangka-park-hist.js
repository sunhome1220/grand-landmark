/* ---------- 艋舺公園這塊地 2005 年以前的樣子（Sean 2026/12/31：「這公園在更早之前也曾多次改建過」，卡片選「各時期都做」） ----------
   同一份建模給兩個場景用：主頁（看 1965 年以後的年份，或在搜尋面板手動切換）和貴陽街時間軸（js/gy-oldhouses.js 呼叫 gy()）。
   事實：1740 龍山寺完工，寺前有池；1922 年地圖還有池；1927 龍山寺公園，圓形水池、假山、銅龍噴水；1943 銅龍因金屬回收熔掉；1950 年代公園四周是違章商店，1964 拆寺旁約 158 攤；
     1968 龍山（臨時）商場；1993 年底為捷運施工拆除；1995 圍籬內是綠地；1999/2 動工，2005/1 啟用。
     出處：維基百科「艋舺公園」、gymnoisland.blogspot.com 2025/08「龍山鏡石、水池、公園」、國家文化記憶庫 330962、聯合報 7104134、關鍵評論網 151547。
   位置（中研院臺灣百年歷史地圖）：池＝1914、1916、1922 年地圖綜合；公園的三個圓環、步道、管理小屋＝1958、1960 年地形圖；商場的棚子走向、棟數、中央小公園＝1968 年空拍圖；南側房屋範圍＝1945、1968、1974 年空拍圖。舊地圖和今天的座標約有 5–15 m 誤差。
   樣子：銅龍＝李朝北攝影；綠地＝1995/8 照片；商場走道、棚架＝國家文化記憶庫照片。照片沒有放進頁面。
   示意：樹的位置、各棟房子的門面與屋頂、違章商店的間數、所有高度、池岸細節；填池年份只知道在 1922 到 1927 之間，畫成 1924 */
const BKHIST = (() => {
  const Y = { fill: 1924, park: 1927, melt: 1943, hut: 1950, clear: 1964, mall: 1968, down: 1993.9, work: 1999.12, open: 2005.06, shut: 2025.5 };
  const Q = OLDH.hx({ wt: '#48655c', w2: '#3f6a68', bk: '#6d6647', gr: '#4f6a30', g2: '#46632c', g3: '#567c31', sd: '#97886a', st: '#a39d90', s2: '#8a857a', rk: '#74736a', bz: '#4d5f4e', b2: '#64785f', wl: '#cfc6b4', w3: '#b9a993', br: '#94604a', dk: '#3a3733', tn: '#8b908f', t2: '#7d8382', t3: '#b98a6a', rt: '#8b5b45', rf: '#4c4f51', r2: '#5d5550', r3: '#6e4a3c', wd: '#6e543e', cc: '#8a867d', sh: '#737c7e', s3: '#747e81', bl: '#2c4a86', mg: '#5d7f6d', lf: '#5f8a3c', l2: '#e0a9b6', pt: '#66803c', yw: '#cdbd1e', y2: '#b0a312', wh: '#e6e4dc', wa: '#bcd3da', pv: '#b0a59b', dc: '#5f5d66' });
  const H = OLDH.hash, KX = x => (x - 2303) * .028;   /* 北側街道往東微微偏南 */
  const BLOCK = [[2299.5, -262], [2402, -258.4], [2400, -121.4], [2303, -124], [2299, -128]];
  const POND = [[2302, -261.6], [2404, -258.2], [2410, -246], [2407, -226], [2397, -213], [2393, -193], [2386, -180], [2372, -176], [2360, -180], [2352, -194], [2347, -209], [2334, -215], [2314, -217], [2304, -224], [2301, -240]];
  const RING = [[2350, -238, 10.5], [2313, -239.4, 7], [2382.6, -237, 7]];

  function draw(D, base, hist) {
    const { B, era } = D, f = (u, y, v) => D.P(u, y + base, v), b = (x, z, y, w, d, h, c, top) => B.box(f, x, z, y, -w, d, h, c, top || c), flat = (P, y, c) => { for (const t of T.ShapeUtils.triangulateShape(P.map(p => new T.Vector2(...p)), [])) { const [a, q, e] = t.map(i => P[i]), o = (q[0] - a[0]) * (e[1] - a[1]) - (q[1] - a[1]) * (e[0] - a[0]) > 0 ? [a, e, q] : [a, q, e]; B.tri(...o.map(p => f(p[0], y, p[1])), c) } }, rect = (x0, z0, x1, z1, y, c) => B.quad(f(x0, y, z0), f(x0, y, z1), f(x1, y, z1), f(x1, y, z0), c);
    const ring = (x, z, r0, r1, y, c, n = 28) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, e = (i + 1) / n * 6.2832, p = (t, r) => f(x + Math.cos(t) * r, y, z + Math.sin(t) * r); r0 ? B.quad(p(a, r1), p(a, r0), p(e, r0), p(e, r1), c) : B.tri(f(x, y, z), p(e, r1), p(a, r1), c) } };
    /* 平面一律朝上：全頁防閃爍規則會把背面往後推，朝下畫會被人行道蓋住 */
    const cyl = (x, z, y, r0, r1, h, c, n = 10) => D.cyl(f, x, z, y, r0, r1, h, c, n);
    /* 順著折線的管子（銅龍、水柱） */
    const tube = (P, R, c, n = 7) => { const V = P.map(p => new T.Vector3(...p)), up = new T.Vector3(0, 0, 1), L = V.map((p, i) => { const d = V[Math.min(V.length - 1, i + 1)].clone().sub(V[Math.max(0, i - 1)]).normalize(), a = d.clone().cross(up).normalize(), q = a.clone().cross(d); return Array.from({ length: n }, (_, k) => { const t = k / n * 6.2832, w = p.clone().addScaledVector(a, Math.cos(t) * R[i]).addScaledVector(q, Math.sin(t) * R[i]); return f(w.x, w.y, w.z) }) }); for (let i = 0; i + 1 < L.length; i++) for (let k = 0; k < n; k++) B.quad(L[i][k], L[i][(k + 1) % n], L[i + 1][(k + 1) % n], L[i + 1][k], c) };
    /* 兩坡屋頂的房子或棚子：ax＝屋脊方向；wall＝0 只有柱子 */
    const gable = (x0, z0, x1, z1, e, r, c1, c2, wall, ax = 'x', sk = 0) => { const k = x => sk ? KX(x) : 0, g = ax === 'x' ? D.patch([x0, z0 + k(x0)], [x1, z0 + k(x1)], [x1, z1 + k(x1)], [x0, z1 + k(x0)]) : D.patch([x0, z0 + k(x0)], [x0, z1 + k(x0)], [x1, z1 + k(x1)], [x1, z0 + k(x1)]), y = (s, t, h) => { const p = g(s, t); return f(p[0], h, p[1]) }, d2 = c1.clone().multiplyScalar(.9); for (let i = 0; i < 4; i++) { const a = i / 4, q = a + .25; B.quad(y(a, -.02, e), y(q, -.02, e), y(q, .5, r), y(a, .5, r), i & 1 ? c1 : d2); B.quad(y(a, 1.02, e), y(q, 1.02, e), y(q, .5, r), y(a, .5, r), i & 1 ? c2 : c2.clone().multiplyScalar(.92)) } if (wall) { const p = [y(.01, .03, 0), y(.99, .03, 0), y(.99, .97, 0), y(.01, .97, 0)], q = p.map(v => [v[0], v[1] + e, v[2]]); for (let i = 0; i < 4; i++) B.quad(p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i], wall); for (const s of [.01, .99]) B.tri(y(s, .03, e), y(s, .97, e), y(s, .5, r - .06), wall) } };
    const T1 = [], T2 = [], tree = (x, z, h, tall) => (tall ? T2 : T1).push([x, z, h, hist ? B.E.slice() : D.active()]);
    /* 蒲葵、大王椰子 */
    const palm = (x, z, h, i) => { cyl(x, z, 0, .2, .13, h, Q.w3, 6); for (let k = 0; k < 9; k++) { const a = k * .698 + i, d = 1.5 + H(i, k) * .5, c = k & 1 ? Q.lf : Q.g2, s = Math.sin(a), o = Math.cos(a), m = [x + o * d * .6, h + .55, z + s * d * .6], t = [x + o * d, h - .55 - H(k, i) * .5, z + s * d], w = .34; B.quad(f(x, h, z), f(m[0] - s * w, m[1], m[2] + o * w), f(...t), f(m[0] + s * w, m[1], m[2] - o * w), c) } };

    /* ---------- 1740–1924 龍山寺池 ---------- */
    era(1738, Y.fill, () => {
      flat(BLOCK, .04, Q.bk); flat(POND.map(([x, z]) => [2355 + (x - 2355) * 1.035, -222 + (z + 222) * 1.03]), .08, Q.gr); flat(POND, .12, Q.wt);
      /* 北岸是石砌的池邊 */
      for (let i = 0; i < 26; i++) { const x = 2303 + i * 3.9; b(x + 1.9, -261.9 + KX(x), .02, 3.8, .7, .34 + H(i, 3) * .08, i & 1 ? Q.st : Q.s2) } for (let i = 0; i < 4; i++) b(2350, -261.2 + i * .45 + KX(2350), .02, 5, .5, .34 - i * .07, Q.st);
      for (let i = 0; i < 90; i++) { const a = H(i, 1) * 6.28, q = 14 + H(i, 2) * 24, x = 2372 + Math.cos(a) * q * .9, z = -205 + Math.sin(a) * q * .9; if (!inPoly(x, z, POND) || z < -236) continue; ring(x, z, 0, .5 + H(i, 4) * .5, .15 + H(i, 5) * .02, i % 3 ? Q.lf : Q.g3, 7); if (i % 4 === 0) cyl(x + .3, z, .15, .05, .2, .5, Q.l2, 5) }
      for (const [x, z, h] of [[2305, -219, 7], [2300.6, -232, 8], [2322, -211, 6], [2398, -205, 7], [2344, -199, 6], [2394, -183, 6], [2367, -171, 5.5]]) tree(x, z, h);
      /* 南岸菜園 */
      for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const x = 2312 + i * 9.4, z = -164 + j * 10.4; if (H(i, j) > .8) continue; for (let k = 0; k < 4; k++) b(x, z - 3.4 + k * 2.2, .03, 8, 1.2, .22, (i + j) & 1 ? Q.pt : Q.g2) }
    });
    /* 西園路邊的民房（1914 年地圖） */
    era(1910, 1941, () => { for (let i = 0; i < 13; i++) { const z = -212 + i * 6.8, w = 6.6; gable(2299.8, z, 2309 + H(i, 7) * 2, z + w, 3.4, 5.1, Q.rf, Q.r2, i % 3 ? Q.br : Q.wl, 'x'); b(2299.7, z + w / 2, 0, .12, 2.6, 2.5, Q.dk) } });
    era(Y.fill, Y.park, () => { flat(BLOCK, .04, Q.sd); for (let i = 0; i < 16; i++) cyl(2306 + H(i, 8) * 90, -256 + H(i, 9) * 74, 0, 1.6 + H(i, 1) * 1.6, .3, .6 + H(i, 2) * .6, Q.sd, 7) });

    /* ---------- 1927–1968 龍山寺公園 ---------- */
    const S0 = -211.6;
    era(Y.park, Y.mall, () => {
      flat(BLOCK, .04, Q.bk); flat([[2301, -261], [2400.5, -257.6], [2400.2, S0], [2301, S0]], .07, Q.gr);
      const P = (...a) => rect(...a, .1, Q.sd); P(2301, -239.6, 2400.4, -236.8); P(2348.7, -259.4, 2351.3, S0); P(2350, -224.4, 2384, -222.4); P(2381.4, -237, 2383.6, -218); for (const [x, z, r] of RING) ring(x, z, 0, r, .115, Q.sd);
      /* 中央圓池 */
      const [cx, cz] = RING[0]; ring(cx, cz, 0, 4.4, .3, Q.w2); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832; B.box((u, y, v) => f(cx + Math.cos(a) * (4.6 + v) - Math.sin(a) * u, y, cz + Math.sin(a) * (4.6 + v) + Math.cos(a) * u), 0, 0, .1, 1.05, .4, .5, i & 1 ? Q.st : Q.wl) }
      for (let i = 0; i < 15; i++) { const a = i * 2.4, q = Math.sqrt(i / 15) * 1.75, h = 1.5 - q * .55 + H(i, 3) * .3; cyl(cx + Math.cos(a) * q, cz + Math.sin(a) * q, .1, .62 + H(i, 4) * .3, .2, h, i % 3 ? Q.rk : Q.s2, 6); if (i > 5) for (let k = 0; k < 5; k++) { const t = k * 1.26 + i; B.tri(f(cx + Math.cos(a) * q, .5 + h * .4, cz + Math.sin(a) * q), f(cx + Math.cos(a) * q + Math.cos(t) * .7, .9 + h * .45, cz + Math.sin(a) * q + Math.sin(t) * .7), f(cx + Math.cos(a) * q + Math.cos(t + .4) * .5, .7 + h * .4, cz + Math.sin(a) * q + Math.sin(t + .4) * .5), k & 1 ? Q.lf : Q.g2) } }
      /* 兩側圓環中間各一棵樹、西南的小圓座、東南的管理小屋 */
      for (const i of [1, 2]) { ring(RING[i][0], RING[i][1], 0, 2.6, .13, Q.g2, 16); tree(RING[i][0], RING[i][1], 7.5) } cyl(2333, -228, .06, 2.6, 2.6, .35, Q.st, 18); cyl(2333, -228, .4, .5, .35, 1.1, Q.wl, 10);
      gable(2379, -221.6, 2387.4, -216.2, 2.9, 4.1, Q.rf, Q.r2, Q.wl, 'x'); b(2383, -216.3, 0, 1.2, .1, 2.1, Q.wd);
      /* 長椅、綠籬 */
      for (let i = 0; i < 12; i++) { const [x, z, r] = RING[i % 3], a = .8 + (i / 3 | 0) * 1.571, X = x + Math.cos(a) * (r - .6), Z = z + Math.sin(a) * (r - .6); B.box((u, y, v) => f(X - Math.sin(a) * u + Math.cos(a) * v, y, Z + Math.cos(a) * u + Math.sin(a) * v), 0, 0, .45, 1.8, .45, .09, Q.wd); for (const s of [-.7, .7]) B.box((u, y, v) => f(X - Math.sin(a) * u, y, Z + Math.cos(a) * u), s, 0, .1, .12, .4, .36, Q.st) }
      b(2325, S0 + .3, .05, 47, .7, .9, Q.g2); b(2376, S0 + .3, .05, 47, .7, .9, Q.g2);
      for (let i = 0; i < 119; i++) { const x = 2304 + (i % 17) * 5.9 + (H(i, 11) - .5) * 3.4, z = -255 + (i / 17 | 0) * 6.6 + (H(i, 12) - .5) * 3.4 + KX(x) * .6; if (z > S0 - 2 || Math.abs(z + 238.2) < 2.6 || Math.abs(x - 2350) < 2.6 || RING.some(r => Math.hypot(x - r[0], z - r[1]) < r[2] + 1) || x > 2376 && z > -226) continue; tree(x, z, 4.6 + H(i, 13) * 4) }
    });
    /* 銅龍：從假山上昂首往西，嘴裡噴水 */
    era(Y.park, Y.melt, () => {
      const [x, z] = RING[0], p = (a, y, c = 0) => [x + a, y, z + c]; tube([p(1.9, 1.35, .3), p(1.35, 1.75, .1), p(.75, 1.65, -.12), p(.2, 1.8, 0), p(-.1, 2.15, .08), p(.02, 2.6, .02), p(-.12, 3, 0), p(-.42, 3.18, 0)], [.05, .13, .22, .27, .25, .19, .17, .16], Q.bz); tube([p(-.3, 3.22), p(-.62, 3.14), p(-.92, 3.02)], [.21, .19, .09], Q.b2); tube([p(-.42, 3), p(-.8, 2.86)], [.1, .05], Q.bz, 5);
      for (const s of [-1, 1]) { tube([p(-.38, 3.34, s * .1), p(-.12, 3.62, s * .16), p(.12, 3.7, s * .2)], [.05, .04, .015], Q.b2, 5); tube([p(.2, 1.7, s * .2), p(-.25, 1.55, s * .42), p(-.5, 1.3, s * .4)], [.1, .08, .05], Q.bz, 5); tube([p(-.85, 3.05, s * .08), p(-1.02, 2.84, s * .22), p(-.92, 2.6, s * .3)], [.025, .02, .01], Q.b2, 4) }
      for (let i = 0; i < 9; i++) { const t = i / 8, a = .16 + Math.sin(t * 5) * .1, y = 3.2 - t * 1.25; B.tri(f(x + a, y + .1, z), f(x + a, y - .12, z), f(x + a + .32, y + .02, z), Q.b2) }
      tube([p(-.95, 3.02), p(-1.6, 3.12), p(-2.3, 2.7), p(-2.9, 1.8), p(-3.3, .35)], [.035, .045, .06, .08, .13], Q.wa, 5)
    });
    /* 公園四周的違章商店 */
    const hut = (x, z, w, d, a, i) => { const n = (u, y, v) => a ? f(x + v, y, z + u) : f(x + u, y, z + v), h = 2.5 + H(i, 21) * .5, c = [Q.tn, Q.t2, Q.t3, Q.rt][i & 3], wl = [Q.wd, Q.w3, Q.sh, Q.wl][H(i, 22) * 4 | 0]; B.box(n, 0, 0, 0, w - .1, d, h - .2, wl); B.quad(n(-w / 2, h - .3, -d / 2 - .8), n(w / 2, h - .3, -d / 2 - .8), n(w / 2, h + .35, d / 2 + .2), n(-w / 2, h + .35, d / 2 + .2), c); const v = -d / 2 - .03; B.quad(n(-w * .4, .1, v), n(w * .4, .1, v), n(w * .4, 2, v), n(-w * .4, 2, v), Q.dk) };
    era(Y.hut, Y.clear, () => { for (let i = 0; i < 25; i++) { const x = 2304 + i * 3.9; if (Math.abs(x - 2350) > 3) hut(x, -259.6 + KX(x), 3.8, 3.6, 0, i) } });
    era(Y.hut, Y.mall, () => { for (let i = 0; i < 11; i++) { const z = -253 + i * 3.9; if (Math.abs(z + 238) < 2.4) continue; hut(2302.6, z, 3.8, 3.4, 1, i + 30) } for (let i = 0; i < 10; i++) { const z = -250 + i * 3.9; b(2399.4, z, 0, 3.4, 3.7, 2.5 + H(i, 5) * .4, i & 1 ? Q.wd : Q.sh, i % 3 ? Q.tn : Q.rt); b(2401.2, z, .1, .06, 2.9, 1.9, Q.dk) } });

    /* ---------- 1968–1993 龍山（臨時）商場 ---------- */
    era(Y.mall, Y.down, () => {
      flat(BLOCK, .04, Q.cc); const e = 3.3, r = 4.7, X0 = 2311.5, PW = 7.53, zs = (x, z) => z + KX(x);
      /* 棚子兩側是一間間鐵捲門，中間走道 */
      const shed = (x0, z0, x1, z1, ax) => { gable(x0, z0, x1, z1, e, r, Q.tn, Q.sh, 0, ax, 1); const w = ax === 'z' ? x1 - x0 : z1 - z0, L = ax === 'z' ? z1 - z0 : x1 - x0, n = Math.max(1, Math.round(L / 3)); for (const s of [.25, .75]) for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = ax === 'z' ? x0 + w * s : x0 + L * t, z = zs(x, ax === 'z' ? z0 + L * t : z0 + w * s), l = L / n - .08, d = w * .26, k = H(i + x0, z0 + s); ax === 'z' ? b(x, z, 0, d, l, 2.75, k < .5 ? Q.s3 : k < .8 ? Q.sh : Q.w3) : b(x, z, 0, l, d, 2.75, k < .5 ? Q.s3 : k < .8 ? Q.sh : Q.w3); if (k > .5) for (const q of [-1, 1]) ax === 'z' ? b(x + q * (d / 2 + .03), z, 0, .05, l * .8, 2.2, Q.dk) : b(x, z + q * (d / 2 + .03), 0, l * .8, .05, 2.2, Q.dk) } };
      for (let i = 0; i < 12; i++) { const x = X0 + i * PW; shed(x, -256 + 0, x + PW, i === 0 ? -249.5 : i === 5 ? -238 : i === 4 ? -218.4 : -217.6, 'z') } for (let j = 0; j < 4; j++) shed(2305.8, -249 + j * 7.5, 2318.8, -241.6 + j * 7.5, 'x');
      shed(2303, -217.3, 2349.6, -211.8, 'x'); shed(2351.4, -217.6, 2402, -212.2, 'x');
      /* 臨街騎樓：斜雨棚、細柱、招牌 */
      const nf = (t, y, v) => f(2303 + t, y, zs(2303 + t, -256.2) - v), wf = (t, y, v) => f(2305.6 - v, y, -254 + t); for (const [g, L] of [[nf, 99], [wf, 41]]) { const n = Math.round(L / 3.3); for (let i = 0; i < n; i++) { const t = L * (i + .5) / n, w = L / n; B.quad(g(t - w / 2, 3.35, 0), g(t + w / 2, 3.35, 0), g(t + w / 2, 2.85, 3.6), g(t - w / 2, 2.85, 3.6), i & 1 ? Q.tn : Q.t2); B.box(g, t - w / 2, 3.5, 0, .1, .1, 2.86, Q.s3); B.box(g, t, -.3, 0, w - .1, .5, 2.6, i % 3 ? Q.s3 : Q.w3); if (H(i, L) > .35) B.quad(g(t - w * .42, .05, .05), g(t + w * .42, .05, .05), g(t + w * .42, 2.3, .05), g(t - w * .42, 2.3, .05), Q.dk) } }
      const SG = [['小吃', '#b33a2a', '#fff3d0'], ['服飾', '#23508a', '#fff'], ['修理皮鞋', '#e6e0cf', '#8a1f1a'], ['日用雜貨', '#2f6d4a', '#fff'], ['五金', '#d9b23a', '#5a1d14'], ['草藥', '#e8e4d6', '#2e6b3d']]; for (let i = 0; i < 18; i++) { const s = SG[i % 6], t = 4 + i * 5.3, w = s[0].length * .62; D.sign(s[0], nf, t - w / 2, t + w / 2, 2.98, 3.62, 3.66, s[1], s[2]) } D.sign('龍山商場', nf, 43, 51, 3.75, 5.6, 2.4, '#a8281e', '#fff3d0', { two: .1 }); for (const t of [43.4, 50.6]) B.box(nf, t, 2.3, 2.9, .12, .12, 1, Q.s3);
      /* 中央的小公園與公廁 */
      rect(2343.4, -236.6, 2354.6, -218.6, .1, Q.gr); b(2349, -221.4, 0, 6, 4, 2.9, Q.wl, Q.cc); b(2349, -223.45, 0, 1, .06, 2, Q.dk); for (let i = 0; i < 7; i++) palm(2345 + (i % 4) * 2.6, -234.4 + (i >> 2) * 4.6 + (i % 2) * 1.6, 3.6 + H(i, 31) * 1.2, i)
    });

    /* ---------- 南側：三水街到和平西路之間的房子，約 1940 年代到 1993 ---------- */
    era(1941, 1950, () => { for (let i = 0; i < 4; i++) for (const [a, c] of [[-208, -184], [-181.5, -156]]) gable(2331 + i * 8.8, a, 2339.4 + i * 8.8, c, 3.6, 5.4, Q.tn, Q.sh, Q.w3, 'z') });
    const homes = mid => { const Z = [[-208.6, -196], [-195, -181.6], [-180.6, -167], [-166, -152.6], [-149.4, -136.4], [-135.8, -122.8]]; Z.forEach(([a, c], j) => { let x = 2300, i = 0; while (x < 2398) { const k = j * 40 + i++, w = 5 + H(k, 41) * 2.6; const x1 = Math.min(2400, x + w), m = (x + x1) / 2, in1 = j < 4 && m > 2330 && m < 2367; if (in1 === mid && !(j > 3 && m > 2371 && m < 2389)) { const two = H(k, 42) > .5, e = two ? 6 : 3.4, d = H(k, 43) * 1.6, ns = H(k, 44) > .35, c1 = [Q.rf, Q.r2, Q.r3, Q.rf, Q.t2][H(k, 45) * 5 | 0]; gable(x + .05, a + d, x1 - .05, c, e, e + (ns ? w : 13) * .19, c1, c1.clone().multiplyScalar(.86), [Q.wl, Q.br, Q.w3, Q.cc][H(k, 46) * 4 | 0], ns ? 'z' : 'x'); for (const [z, s] of [[a + d + .34, -1], [c - .34, 1]]) { b(m, z, 0, (x1 - x) * .62, .1, 2.4, Q.dk); if (two) b(m, z, 3.6, (x1 - x) * .5, .1, 1.3, Q.s3) } } x = x1 } }) };
    era(1941, Y.down, () => { homes(false); /* 萬華戲院：1958 年地圖標在和平西路北側 */ gable(2372, -150.6, 2388, -123, 9, 11.6, Q.t2, Q.r2, Q.wl, 'z'); b(2380, -122.9, 5.2, 13, .2, 3, Q.w3); b(2380, -122.7, 0, 11, .2, 3, Q.dk); D.sign('萬華戲院', (t, y, v) => f(2372 + t, y, -122.7 + v), 4, 12, 5.7, 7.7, .3, '#8e2a20', '#fbeec8') }); era(1950, Y.down, () => homes(true));

    /* ---------- 1993–1999 捷運施工，北半鋪成草地 ---------- */
    era(Y.down, Y.work, () => {
      flat(BLOCK, .04, Q.sd); flat([[2301, -260.6], [2400.8, -257.2], [2400, -166], [2301, -166]], .08, Q.g3); flat([[2301, -205], [2330, -207.5], [2372, -207.4], [2400.4, -204], [2400.4, -202.2], [2372, -205.6], [2330, -205.7], [2301, -203.2]], .11, Q.cc);
      /* 原來商場中央的小公園：矮牆和一叢蒲葵 */
      for (const [x, z, w, d] of [[2349, -236, 13, .3], [2349, -219, 17, .3], [2342.6, -227.4, .3, 17], [2355.6, -227.4, .3, 17], [2349, -228, 13, .3]]) b(x, z, .05, w, d, .42, Q.wl); rect(2342.8, -235.8, 2355.4, -219.2, .1, Q.r3);
      for (let i = 0; i < 19; i++) palm(2344 + (i % 5) * 2.4 + H(i, 51), -234 + (i / 5 | 0) * 4 + H(i, 52) * 1.6, 5 + H(i, 53) * 2.4, i);
      /* 支架撐著的小樹 */
      for (let i = 0; i < 46; i++) { const x = 2305 + (i % 10) * 10 + (H(i, 54) - .5) * 5, z = -252 + (i / 10 | 0) * 19 + (H(i, 55) - .5) * 9; if (x > 2338 && x < 2360 && z > -240 && z < -215 || z > -169) continue; tree(x, z, 3 + H(i, 56) * 1.3); for (let k = 0; k < 3; k++) { const a = k * 2.09; D.bar(f(x + Math.cos(a) * .7, 0, z + Math.sin(a) * .7), f(x, 1.5, z), .03, Q.wd) } }
      const fence = (x0, z0, x1, z1, h, c, c2) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 3); for (let i = 0; i < n; i++) { const t = (i + .5) / n, ux = (x1 - x0) / L, uz = (z1 - z0) / L; B.box((u, y, v) => f(x0 + (x1 - x0) * t + ux * u - uz * v, y, z0 + (z1 - z0) * t + uz * u + ux * v), 0, 0, 0, L / n - .05, .08, h, i & 1 ? c : c2) } };
      fence(2301, -261.4, 2401, -257.9, 1.1, Q.mg, Q.mg); fence(2300.4, -261, 2300.4, -166, 1.1, Q.mg, Q.mg); fence(2401, -257.6, 2400.4, -166, 1.1, Q.mg, Q.mg);
      const B2 = Q.bl.clone().multiplyScalar(.8); fence(2300.4, -165.6, 2400.4, -165.6, 2.8, Q.bl, B2); fence(2301, -125, 2399.6, -122.2, 2.8, Q.bl, B2); fence(2300.2, -165, 2300.4, -127, 2.8, Q.bl, B2); fence(2400.2, -165, 2399.8, -122.4, 2.8, Q.bl, B2);
      for (let i = 0; i < 6; i++) b(2312 + i * 15, -157 + H(i, 57) * 22, 0, 7, 3, 2.6, i & 1 ? Q.sh : Q.t3)
    });

    /* ---------- 2005 年以後：時間軸淡接用的簡單樣子（主頁有完整的 js/bangka-park-old.js） ---------- */
    if (hist) {
      era(Y.work, Y.open, () => { flat(BLOCK, .04, Q.sd); for (let i = 0; i < 4; i++) { const p = BLOCK[i], q = BLOCK[(i + 1) % 5], L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, n = Math.round(L / 4); for (let k = 0; k < n; k++) { const t = (k + .5) * L / n; B.box((u, y, v) => f(p[0] + ux * (t + u) - uz * v, y, p[1] + uz * (t + u) + ux * v), 0, 0, 0, L / n - .05, .1, 2.4, k % 4 ? Q.wh : Q.mg) } } });
      era(Y.open, 0, () => { flat(BLOCK, .04, Q.pv); for (const [x0, z0, x1, z1] of [[2322, -203, 2341, -162], [2350, -203, 2380, -162]]) { rect(x0, z0, x1, z1, .09, Q.gr); for (let i = 0; i < 16; i++) tree(x0 + 2 + H(i, x0) * (x1 - x0 - 4), z0 + 2 + H(i, x1) * 37, 7 + H(i, 3) * 4) } ring(2351, -247, 0, 10.2, .1, Q.dc); ring(2351, -137, 0, 4.3, .1, Q.dc) });
      era(Y.open, Y.shut, () => { for (const [x0, z0, x1, z1, h, up, ax] of BKOLD.ROOF) { gable(x0, z0, x1, z1, h, h + up, Q.yw, Q.y2, 0, ax); const L = ax === 'x' ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(L / 5.4)); for (let i = 0; i <= n; i++) for (const s of [0, 1]) { const t = .8 + (L - 1.6) * i / n; ax === 'x' ? b(x0 + t, s ? z1 - 1.1 : z0 + 1.1, 0, .7, .7, h, Q.cc) : b(s ? x1 - 1.1 : x0 + 1.1, z0 + t, 0, .7, .7, h, Q.cc) } } })
    }
    return { T1, T2 }
  }

  /* 主頁：某一年的樣子 */
  function build(G, y) {
    const Z = ZHONGHE.group(2350, -190, G), day = XIE.kit(Z.K.o).B; let on = true; const B = { g: 0, tri(...a) { if (on) day.tri(...a) }, quad(...a) { if (on) day.quad(...a) }, box(...a) { if (on) day.box(...a) } };
    const D = OLDH.ctx({ B, ox: 0, oz: 0, hist: false, era: (a, b, fn) => { if (y < a || b && y >= b) return; const o = on; on = true; fn(); on = o } }); D.active = () => on; const { T1, T2 } = draw(D, .5, false); Z.done(); if (T1.length + T2.length) BKPARK.trees(G, T1.concat(T2), 211);
    if (D.signs.length) { const { G: g, map } = OLDH.atlas(D.signs), m = new T.MeshStandardMaterial({ map, roughness: .7, side: T.DoubleSide }); dimN(m, .8); G.add(new T.Mesh(g, m)) }
  }
  /* 貴陽街時間軸：各年代一次畫好，由著色器依年代開關 */
  function gy() {
    const B = new GY.Batch(), e = y => y ? GY.e(y) : 9, D = OLDH.ctx({ B, ox: GY.OX, oz: GY.OZ, hist: true, era: (a, b, fn) => { const o = B.E; B.E = [e(a), e(b) + 79.996]; fn(); B.E = o } }); D.E = () => B.E.slice();
    const { T1 } = draw(D, .06, true); B.done([GY.root]).forEach(m => { m.name = 'gy-bangka-park' }); GY.inst(GY.TREE('#5d7a42'), T1.map(([x, z, h, E], i) => ({ x: x - GY.OX, z: z - GY.OZ, s: h * 1.05, a: i, E })), [GY.root]);
    const { G, map } = OLDH.atlas(D.signs); G.setAttribute('color', new T.BufferAttribute(new Float32Array(G.attributes.position.count * 3).fill(1), 3)); const m = GY.patch(new T.MeshStandardMaterial({ map, vertexColors: true, roughness: .7, side: T.DoubleSide }), GY.uE); m.customProgramCacheKey = () => 'gyOldh'; GY.root.add(new T.Mesh(G, m))
  }
  /* 歷史場景原本隨機鋪的房子、實測方塊讓開 */
  const zone = (x, z, m = 0) => x > 2297 - m && x < 2404 + m && z > -264 - m && z < -121 + m || z > -264 - m && z < -205 + m && x > 2297 - m && x < 2412 + m, own = b => { const [x, z] = JNF.cent(b.slice(2)); return x > 2299 && x < 2402 && z > -262 && z < -122 };
  return { Y, build, gy, zone, own }
})();
