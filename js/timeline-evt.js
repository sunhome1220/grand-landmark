/* 時間軸的事件動畫（Sean 2026/12/31：「日軍從北門進城、美軍轟炸都做動畫？只有在發生年度可以手動觸發播發一次」）。
   按鈕只在 1895、1945 年出現，按一次播一次，播完停在當年的樣子；拉滑桿、換年代或換地點就停。
   1895/6/7 清晨：辜顯榮等人引路，日軍到北門外，陳法和兒子登上城牆放下梯子，日軍爬上去開門，沒有打仗就進城（天下雜誌 5117197、維基百科「臺北府城北門」）。
   1945/5/31 上午 10 點到下午 1 點：117 架 B-24 三架一組，約 3,800 枚炸彈，約三千多人死亡、數萬人受傷或無家可歸（維基百科「臺北大空襲」）。
   示意：隊伍人數與排列、軍服細節、放梯子的位置（甕城側門旁）、開門的先後；轟炸機的數量（只畫 39 架）、炸彈的大小與數量、高度（實際高很多，壓低才看得到；方向照「從內湖及圓山方向出現」，由北往南）、火與煙的位置（總督府、鐵道飯店、圖書館、龍山寺照模型，其他照臺灣圖書館 www.ntl.edu.tw/public/Attachment/9527935930.pdf 的受損名單，都是大約位置；專賣局度量衡所、總務長官官邸、成淵中學找不到確切位置，沒畫）、時間壓縮成半分鐘。
   做法比照紀錄片：只有機群、遠處的火光和煙，不畫人員傷亡，閃光放得很淡、不連續閃 */
const TLEV = (() => {
  const EV = {
    gate: { y: 1895, k: 'fc', btn: '▶ 日軍進城', dur: 49, cap: [[0, '1895 年 6 月 7 日清晨，日軍由辜顯榮等人引路來到北門外'], [10, '陳法和兒子登上城牆，放下梯子'], [17.5, '城門從裡面打開'], [22, '日軍沒有遇到抵抗，從北門進城'], [39, '10 天後的 6 月 17 日，城內舉行始政式']] },
    raid: { y: 1945, btn: '▶ 台北大空襲', dur: 42, cap: [[0, '1945 年 5 月 31 日上午 10 點，美軍 117 架 B-24 轟炸台北'], [11, '轟炸持續到下午 1 點，一般記載投彈約 3,800 枚'], [18, { fc: '總督府正面中彈，大火燒了三天', gy: '龍山寺正殿燒毀，觀音像倖存' }], [26.5, '官廳集中的城內、艋舺和大稻埕都被炸'], [33.5, '三千多人死亡，數萬人受傷或無家可歸']] }
  };
  let on = null, t = 0, camOn = true, e0 = 0, wasMin = false, K = null, box = null, hidden = [];
  const V = a => new T.Vector3(...a), cl = v => Math.max(0, Math.min(1, v)), sm = (a, b, v) => { const q = cl((v - a) / (b - a)); return q * q * (3 - 2 * q) };
  const yr = () => Math.round(TL.G.year(TL.st.e)), avail = () => { if (!TL.on || typeof GY === 'undefined' || !FC.raid) return null; const y = yr(); return Object.keys(EV).find(k => EV[k].y === y) || null };

  /* ---------- 鏡頭：[秒, 位置, 注視點]，中間平滑相接，不會衝過頭 ---------- */
  const path = (P, s) => {
    let i = 0; while (i < P.length - 2 && s > P[i + 1][0]) i++; const A = P[i], B = P[i + 1], h = B[0] - A[0], u = cl((s - A[0]) / h), out = [];
    for (const c of [1, 2]) { const m = (j, k) => { const a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)]; if (j === 0 || j === P.length - 1) return 0; const s1 = (P[j][c][k] - a[c][k]) / (P[j][0] - a[0]), s2 = (b[c][k] - P[j][c][k]) / (b[0] - P[j][0]); return s1 * s2 <= 0 ? 0 : Math.sign(s1) * Math.min(Math.abs(b[c][k] - a[c][k]) / (b[0] - a[0]), 3 * Math.abs(s1), 3 * Math.abs(s2)) }; out.push([0, 1, 2].map(k => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * A[c][k] + (u3 - 2 * u2 + u) * h * m(i, k) + (3 * u2 - 2 * u3) * B[c][k] + (u3 - u2) * h * m(i + 1, k) })) } return out
  };
  const aim = (P, s, N) => { if (!camOn) return; const [p, g] = path(P, s).map(V); if (R.domElement.clientWidth < R.domElement.clientHeight) { const y = p.y; p.sub(g).multiplyScalar(1.3).add(g); p.y = Math.max(p.y, y) }   /* 往上看時不要把鏡頭壓到地面 */
    const o = V([N.OX, 0, N.OZ]); TL.st.cam = null; cam.position.copy(p.add(o)); ctl.target.copy(g.add(o)) };

  /* ---------- 共用：自己的一組網格，平常藏起來 ---------- */
  const group = () => { const g = new T.Group(); g.userData.N = FC; g.position.set(FC.OX, 0, FC.OZ); g.visible = false; FC.H.add(g); return g };
  const crew = (g, geo, n) => { const L = Array.from({ length: n }, () => ({ x: 0, y: -90, z: 0, s: 1, E: [-9, 9] })), [a] = GY.inst(geo, L, [g]), [b] = GY.inst(geo, L, [g]); a.material = FC.KIT.walkMats.fc.mat; a.customDepthMaterial = FC.KIT.walkMats.fc.depth; for (const m of [a, b]) m.frustumCulled = false; const o = new T.Object3D(); let i = 0, j = 0; return { reset() { i = j = 0 }, put(p, dx, dz, walk) { o.position.set(...p); o.rotation.set(0, -Math.atan2(dz, dx), 0); o.updateMatrix(); walk ? a.setMatrixAt(i++, o.matrix) : b.setMatrixAt(j++, o.matrix) }, done() { a.count = i; b.count = j; a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = true } } };

  /* ---------- 1895 北門 ---------- */
  function mkGate() {
    const C = GY.col, G = group(), { person, geoLimb, prepPath } = FC.KIT, gt = FC.GATES[0], s0 = FC.side(gt.face), tc = FC.gt(gt), L = (u, y, v) => s0(tc + u, y, v), NV = C('#26304a'), WD = C('#5f4030');
    const sol = geoLimb((Q, f) => { person(Q, f, 0, 0, { body: NV, pant: C('#2c3650'), hatType: 'cap', hat: C('#222b42'), bag: 'pack', bagCol: C('#4a3a2c') }); Q.cyl(f, 0, 0, 1.6, .126, .124, .035, C('#c9a53e'), 8); for (const v of [-.1, .1]) Q.cyl(f, 0, v, .08, .075, .072, .3, C('#d8d4c8'), 6); Q.box(f, -.03, .2, 1.05, .06, .05, .85, WD); Q.box(f, -.03, .2, 1.9, .03, .03, .3, C('#8d9296')) });
    const off = geoLimb((Q, f) => { person(Q, f, 0, 0, { body: C('#1b2236'), pant: C('#1b2236'), hatType: 'cap', hat: C('#1b2236') }); Q.cyl(f, 0, 0, 1.6, .126, .124, .035, C('#c9a53e'), 8); Q.box(f, -.1, -.24, .3, .5, .03, .05, C('#9a9ea2')) });
    const gd = geoLimb((Q, f) => person(Q, f, 0, 0, { body: C('#3c4a5c'), pant: C('#232830'), hatType: 'braid', robe: true })), wm = geoLimb((Q, f) => person(Q, f, 0, 0, { body: C('#6b5a6e'), pant: C('#2d2925'), robe: true, hair: C('#8a857d') }));
    const A = crew(G, sol, 80), O = crew(G, off, 2), D = crew(G, gd, 2), W = crew(G, wm, 1);
    const way = prepPath([[23, .16, 178], [23, .16, 43.4], [23, .54, 40.8], [23, .54, 28.2], [23, .17, 25.6], [23, .18, 20], [22, .18, 16.5], [19.5, .18, 14.3], [15, .2, 14], [6, .2, 14], [2.5, .2, 13.4], [0, .2, 11], [0, .2, 5.8], [0, .19, 0], [0, .18, -70]].map(p => L(...p)));
    /* 梯子：靠在甕城側牆外側，門的北邊 */
    const lad = group(), lb = new GY.Batch(), BM = C('#b08a4e'), hL = 5.6; for (const s of [-.32, .32]) lb.box((u, y, v) => [u, y, v], 0, s, 0, .09, .09, hL, BM); for (let y = .35; y < hL; y += .38) lb.box((u, y2, v) => [u, y2, v], 0, 0, y, .06, .64, .06, BM); lb.done([lad]); const foot = L(18.4, .1, 21), head = L(16.4, 5.1, 21);
    /* 側門的門板：關著，之後往內開 */
    const leaf = [-1, 1].map(s => { const g = group(), b = new GY.Batch(), I = (u, y, v) => [u, y, v]; b.box(I, 0, -s * 1.08, .1, .16, 2.14, 3.1, WD); for (const y of [.6, 1.7, 2.7]) b.box(I, .1, -s * 1.08, y, .06, 2.1, .14, C('#3b332e')); b.done([g]); const p = L(16.2, 0, 14 + s * 2.16); g.position.set(FC.OX + p[0], 0, FC.OZ + p[2]); return g });
    const cams = [[0, [64, 30, 104], [20, 0, 62]], [9, [45, 11, 56], [20, 2, 36]], [16, [38, 8, 36], [16, 2.6, 20]], [21, [44, 13, 44], [16, -2, 20]], [29, [47, 19, 44], [16, -4, 21]], [36, [38, 28, 30], [8, -5, 11]], [43, [36, 30, 0], [2, -5, 1]], [49, [30, 25, -34], [0, -4, -14]]].map(([s, a, b]) => [s, L(...a), L(...b)]);
    const head0 = 178 - 66, halt = 178 - 44.8;   /* 隊伍最前面沿路線走了幾公尺 */
    const lead = s => s < 9 ? head0 + (halt - head0) * (s / 9) : s < 20 ? halt : halt + (s - 20) * 2.9;
    return {
      show(v) { for (const g of [G, lad, ...leaf]) g.visible = v },
      tick(s) {
        for (const c of [A, O, D, W]) c.reset(); const d0 = lead(s), go = s < 9 || s > 20;
        const at = (d, lane, dy = 0) => { const q = way.sample(d, lane, 1); return [[q[0], q[1] + dy, q[2]], q[3], q[4]] };
        /* 爬梯子的四個人：從隊伍跑到梯腳、爬上牆、在牆上看著門打開 */
        const CL = 4; for (let i = 0; i < CL; i++) { const a = 11 + i * 1.15, q = at(halt - .6 - Math.floor(i / 2) * 1.4, i % 2 ? .55 : -.55); if (s < a) { const w = at(d0 - .6 - Math.floor(i / 2) * 1.4, i % 2 ? .55 : -.55); A.put(...w, go) } else { const r1 = cl((s - a) / 2.4), r2 = cl((s - a - 2.4) / 2.6), r3 = cl((s - a - 5) / 2), top = L(15.2, 4.6, 21), end = L(15.2, 4.6, 19.8 - i * .9 - 1), mix = (x, y, k) => x.map((n, j) => n + (y[j] - n) * k), p = r3 > 0 ? mix(top, end, r3) : r2 > 0 ? r2 > .92 ? mix(head, top, (r2 - .92) / .08) : mix(foot, head, r2 / .92) : mix(q[0], foot, r1), dir = r3 > 0 ? [end[0] - top[0], end[2] - top[2]] : [L(0, 0, 21)[0] - foot[0], L(0, 0, 21)[2] - foot[2]]; if (r2 > 0 && r2 < 1) p[0] += .001; A.put(p, dir[0], dir[1], r1 < 1 || r2 < 1 || r3 < 1) } }
        for (let i = 0; i < 76; i++) { const row = Math.floor(i / 2) + 2, d = d0 - .6 - row * 1.4; if (d < 0 || d > way.L) continue; A.put(...at(d, i % 2 ? .55 : -.55, go ? Math.abs(Math.sin(t * 5.2 + row)) * .02 : 0), go) }
        O.put(...at(d0 + 1.2, -.7), go); O.put(...at(d0 - .6 - 40.5 * 1.4, .1), go); D.put(...at(d0 + 2.6, .5), go); D.put(...at(d0 + 2.2, -.5), go);
        /* 牆上：陳法母子。先從牆裡走到梯子旁 */
        const w = sm(5, 9, s); if (s < 30) { const p1 = L(15.1, 4.6, 5 + 14.6 * w), p2 = L(15.1, 4.6, 3.4 + 19 * w), dv = L(20, 0, 21), k = w < 1 ? [L(15, 0, 20), L(15, 0, 5)] : [dv, L(15, 0, 21)]; W.put(s > 13 ? L(15.1, 4.6, 24 - 1.2) : p1, k[0][0] - k[1][0], k[0][2] - k[1][2], w > 0 && w < 1); D.put(s > 13 ? L(15.6, 4.6, 23.6) : p2, k[0][0] - k[1][0], k[0][2] - k[1][2], w > 0 && w < 1) }
        for (const c of [A, O, D, W]) c.done();
        const l = sm(9.5, 11.5, s); lad.visible = s > 9.4 && s < 40; { const p = foot.map((n, j) => n + (head[j] - n) * 0), up = (1 - l) * 4.9; lad.position.set(FC.OX + p[0] + (head[0] - p[0]) * (1 - l) * .8, .1 + up, FC.OZ + p[2] + (head[2] - p[2]) * (1 - l) * .8); lad.rotation.set(0, 0, 0); lad.rotateY(-FC.A); lad.rotateZ(Math.atan2(2, 5)) }
        const op = sm(17.5, 20, s) * 1.45; leaf.forEach((g, i) => { g.rotation.set(0, -FC.A + (i ? 1 : -1) * op, 0) });
        aim(cams, s, FC)
      }
    }
  }

  /* ---------- 1945 空襲 ---------- */
  function mkRaid() {
    const C = GY.col, G = group(), r = GY.rand(19450531), pl = GY.geo((B, f) => {   /* B-24：長而細的高單翼、四具引擎、雙垂直尾翼；機頭朝 -v */
      const A = C('#7d8486'), D = C('#5b6163'); B.cyl(f, 0, 0, 0, 0, 0, 0, A, 6); B.box(f, 0, -.5, -1.6, 2.3, 15, 3, A); B.box(f, 0, -8.8, -1.2, 1.7, 2.4, 2.1, D); B.box(f, 0, 8.6, -.8, 1.3, 4.4, 1.8, A); B.box(f, 0, -1.8, 1.1, 33.5, 3.1, .45, A); for (const u of [-7.8, -3.9, 3.9, 7.8]) B.box(f, u, -3.6, .4, 1.4, 3.8, 1.4, D); B.box(f, 0, 9.8, .8, 8, 2.2, .3, A); for (const u of [-4, 4]) B.box(f, u, 9.9, -.9, .35, 2.7, 3.6, D)
    });
    const P = []; for (let v = 0; v < 13; v++) { const x = (v % 4 - 1.5) * 125 + (r() - .5) * 26, z = Math.floor(v / 4) * 175 + (v % 2) * 62, y = (r() - .5) * 34; for (const [a, b] of [[0, 0], [-34, 30], [34, 30]]) P.push([x + a, y, z + b]) }
    const [M] = GY.inst(pl, P.map(() => ({ x: 0, y: 0, z: 0, s: 1, E: [-9, 9] })), [G]); M.frustumCulled = false; M.castShadow = false; const o = new T.Object3D();
    /* 炸彈（Sean 2026/12/31：「大轟炸沒看到炸彈？」）：每架投一串，另有幾串落在下面 HIT 的位置，落地的時間對上爆炸。畫得比實物大（實物約 1.5 公尺，這裡 4 公尺），不然看不到 */
    const bomb = GY.geo((B, f) => { const A = C('#3d4436'), D = C('#2b2f28'); B.cyl(f, 0, 0, -2, .12, .5, .7, A, 8); B.cyl(f, 0, 0, -1.3, .5, .5, 1.7, A, 8); B.cyl(f, 0, 0, .4, .5, .2, 1, A, 8); B.box(f, 0, 0, 1.1, 1.3, .1, .9, D); B.box(f, 0, 0, 1.1, .1, 1.3, .9, D) }), FALL = 6.2, VZ = 48, dn = new T.Vector3(0, -1, 0), vel = new T.Vector3(), org = k => k === 'fc' ? [-430, -130] : [ls(-330, 0, 0)[0], ls(0, 0, -330)[2]];
    const ls = (x, y, z) => [x + GY.OX - FC.OX, y, z + GY.OZ - FC.OZ], NB = 6, rel = (i, j) => 2.6 + Math.floor(i / 12) * .7 + i % 3 * .12 + j * .2;
    /* 煙與火：每一團是面向鏡頭的圓片，位置完全由時間算出來 */
    const q = TPELM.kit(25.03998, 121.51198, 96), pw = (u, y, v) => { const p = q.W(u, y, v); return [p[0] - FC.OX, y, p[2] - FC.OZ] };
    /* [位置, 開始秒, 大小, 有火] */
    const HIT = [[pw(36, 6, 27), 12.6, 1.5, 1], [pw(38, 8, 0), 13, .9, 1], [pw(28, 22, -34), 13.2, 1.2, 1], [[204, 5, -512], 12.4, 1.2, 1], [[-206, 5, 62], 12.8, 1.1, 1], [ls(0, 4, 317), 12.7, 1.15, 1], [ls(20.5, 2, 322), 13.1, .8, 1],
      /* 範圍（Sean 2026/12/31：「轟炸範圍應該比動畫裡多？」）。全毀到半毀：新舞臺、蓬萊町天主堂、臺灣電力、第一師範、中央研究所、第一中學、第二高女；其他受損：車站、新公園、第一高女、遞信部、臺灣銀行、軍司令部、高等法院、臺北醫院；艋舺、大稻埕的街區是大約位置 */
      [[262, 4, -985], 10.4, 1.1, 1], [[202, 4, -1761], 9.2, 1.1, 1], [[-262, 4, 112], 13.6, 1, 1], [[50, 4, 579], 13.9, 1.1, 1], [[524, 4, 125], 12, 1.1, 1], [[-51, 4, 1089], 14.6, 1.1, 1], [[635, 4, -319], 11.2, 1.1, 1],
      [[250, 4, -690], 10.6, 1, 0], [[250, 2, 20], 9.6, .9, 0], [[0, 4, 412], 10.2, .8, 0], [[-300, 4, 215], 14.2, .8, 0], [[-152, 4, -9], 11.6, .8, 0], [[-250, 4, 335], 14.8, .8, 0], [[-125, 8, 382], 13.7, .7, 0], [[500, 4, 60], 11.4, .9, 0],
      [[333, 4, -1539], 9.5, .9, 0], [[-620, 3, -1250], 8.8, 1.3, 0], [[-430, 3, -1010], 10, 1, 0], [[-330, 3, -390], 11.9, .8, 0], [[-980, 3, 180], 9.8, 1, 0], [[-1130, 3, 640], 14.4, 1, 0], [[-1480, 3, 330], 13.8, .9, 0]];
    const AIM = HIT.slice(); for (const k of ['fc', 'gy']) { const [bx, z] = org(k); for (let i = 0; i < P.length; i += 3) { const t0 = rel(i, 3); HIT.push([[bx + P[i][0], 3, z + t0 * 66 - P[i][2] + VZ * FALL], t0 + FALL, .55, 0]) } }
    const [BM] = GY.inst(bomb, Array.from({ length: P.length * NB + AIM.length * 6 }, () => ({ x: 0, y: -90, z: 0, s: 1, E: [-9, 9] })), [G]); BM.frustumCulled = false; BM.castShadow = false;
    const drop = (k, s) => { let n = 0; const [bx, z] = org(k), put = (x, y0, y1, z1, q) => { if (q <= 0 || q >= 1) return; o.position.set(x, y0 + (y1 - y0) * q * q, z1 - VZ * FALL * (1 - q)); vel.set(0, 2 * (y1 - y0) * q / FALL, VZ).normalize(); o.quaternion.setFromUnitVectors(dn, vel); o.updateMatrix(); BM.setMatrixAt(n++, o.matrix) };
      P.forEach((p, i) => { for (let j = 0; j < NB; j++) { const t0 = rel(i, j); put(bx + p[0], 326 + p[1], 2, z + t0 * 66 - p[2] + VZ * FALL, (s - t0) / FALL) } });
      AIM.forEach(([c, ts], i) => { for (let j = 0; j < 6; j++) put(c[0] + ((j * 7 + i) % 5 - 2) * 5, 330, c[1], c[2] + (j - 2.5) * 7, 1 - (ts + (j - 1) * .12 - s) / FALL) }); BM.count = n; BM.visible = n > 0; BM.instanceMatrix.needsUpdate = true; o.rotation.set(0, 0, 0) };
    const p = [], a = [], k = []; for (const [c, ts, sz, fire] of HIT) { const add = (n, kd) => { for (let i = 0; i < n; i++) { p.push(c[0] + (r() - .5) * 13 * sz, c[1] + r() * 3, c[2] + (r() - .5) * 13 * sz); a.push(ts + (kd === 2 ? r() * .5 : 0), i / n, sz * (.75 + r() * .5), kd); k.push(r(), r()) } }; add(sz < .6 ? 9 : fire ? 26 : 18, 0); add(sz < .6 ? 7 : 12, 2); if (fire) add(9, 1) }
    const n = a.length / 4, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('iP', new T.InstancedBufferAttribute(new Float32Array(p), 3)); g.setAttribute('iA', new T.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute('iR', new T.InstancedBufferAttribute(new Float32Array(k), 2)); g.instanceCount = n;
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; { const c = cv.getContext('2d'); for (let i = 0; i < 46; i++) { const A = r() * 6.28, d = Math.sqrt(r()) * 34, x = 64 + Math.cos(A) * d, y = 64 + Math.sin(A) * d, R0 = 12 + r() * 16, h = c.createRadialGradient(x, y, 0, x, y, R0); h.addColorStop(0, 'rgba(255,255,255,.2)'); h.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = h; c.fillRect(0, 0, 128, 128) } }
    const m = new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uF: { value: 0 }, uL: { value: 1 }, uS: { value: 1 }, tM: { value: new T.CanvasTexture(cv) } }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, side: T.DoubleSide, fog: false, toneMapped: false,
      vertexShader: `attribute vec3 iP;attribute vec4 iA;attribute vec2 iR;uniform float uT,uS;varying vec2 vQ;varying vec3 vK;
#include <common>
#include <logdepthbuf_pars_vertex>
void main(){float kd=iA.w,s=iA.z*(kd>1.5?1.:kd>.5?mix(1.,uS,.4):uS),L=kd>1.5?6.:kd>.5?1.5:9.,q=uT-iA.x-(kd>1.5?0.:iA.y*L),a=q<0.?-1.:kd>1.5?q/L:fract(q/L);
vec3 P=iP;float R=0.,al=0.;if(a>=0.&&a<1.){if(kd>1.5){float g=1.-pow(1.-a,3.);P+=vec3((iR.x-.5)*42.,4.+iR.y*22.,(iR.y*iR.x*2.-.5)*34.)*s*g;R=s*(6.+20.*g);al=pow(1.-a,1.5)*.85;}
else if(kd>.5){P.y+=a*9.*s;R=s*(3.6+2.*iR.x)*(1.-a*.55);al=smoothstep(0.,.2,a)*(1.-a);}
else{P+=vec3(26.*a*a+(iR.x-.5)*16.*a,pow(a,.85)*95.,-34.*a*a+(iR.y-.5)*16.*a)*s;R=s*(6.+22.*a);al=smoothstep(0.,.08,a)*pow(1.-a,1.15)*.62;}}
vK=vec3(al,kd,a);float c=cos(iR.x*6.28+a),n=sin(iR.x*6.28+a);vQ=mat2(c,n,-n,c)*position.xy;vec4 mvPosition=viewMatrix*modelMatrix*vec4(P,1.);if(kd>.5&&kd<1.5)vK.x*=mix(.3,1.,smoothstep(20.,110.,-mvPosition.z));mvPosition.xy+=position.xy*R;gl_Position=projectionMatrix*mvPosition;if(al<.004)gl_Position=vec4(2.,2.,2.,0.);
#include <logdepthbuf_vertex>
}`,
      fragmentShader: `uniform sampler2D tM;uniform float uF,uL;varying vec2 vQ;varying vec3 vK;
#include <common>
#include <logdepthbuf_pars_fragment>
void main(){
#include <logdepthbuf_fragment>
float d=length(vQ),a=texture2D(tM,vQ*.5+.5).a*smoothstep(1.,.55,d)*vK.x*uF;if(a<.004)discard;
if(vK.y>.5&&vK.y<1.5){gl_FragColor=vec4(mix(vec3(1.,.52,.16),vec3(.75,.2,.06),vK.z)*a*1.25,a*.25);}
else{float w=vK.y>1.5?smoothstep(.14,0.,vK.z):0.;vec3 c=mix(vec3(.13,.12,.115),vec3(.36,.35,.34),vK.y>1.5?.55:vK.z*.8)*uL+vec3(.9,.45,.15)*w*.7;gl_FragColor=vec4(c*a,a);}
}` });
    const smoke = new T.Mesh(g, m); smoke.frustumCulled = false; smoke.renderOrder = 6; G.add(smoke);
    const cams = { fc: [[0, [96, 30, 262], [-160, 128, 90]], [7, [92, 30, 258], [-160, 112, 96]], [12, [84, 32, 250], [-110, 34, 150]], [18, [80, 36, 244], [-104, 20, 162]], [23, [62, 40, 232], [-96, 14, 166]], [31, [420, 330, 980], [-60, 0, -120]], [42, [500, 360, 1060], [-80, 0, -160]]], gy: [[0, [-46, 24, 432], [-120, 92, 210]], [7, [-44, 25, 430], [-116, 84, 214]], [12, [-40, 27, 424], [-6, 12, 326]], [18, [-36, 28, 416], [0, 4, 324]], [22.5, [-3.6, 7, 330], [0, 2.4, 317]], [26.5, [-2.8, 6.6, 329.4], [0, 2.4, 317]], [32, [-330, 300, 860], [560, 0, -120]], [42, [-400, 330, 930], [600, 0, -160]]] };
    return {
      show(v) { G.visible = v },
      tick(s) {
        const k = TL.place, N = TL.G, [bx, zs] = org(k), z0 = zs + s * 66 + 9 * Math.max(0, s - 14) ** 2, far = 1 - sm(25, 34, s); /* 投完彈加速飛遠、慢慢變小，不要突然不見（Sean 2026/12/31：「飛機不要突然消失」） */ P.forEach((p, i) => { o.scale.setScalar(Math.max(.001, far)); o.position.set(bx + p[0], 330 + p[1] + Math.sin(s * .7 + i) * 1.2, z0 - p[2]); o.rotation.set(0, Math.PI, 0); o.updateMatrix(); M.setMatrixAt(i, o.matrix) }); M.instanceMatrix.needsUpdate = true; M.visible = far > .001; o.scale.setScalar(1); drop(k, s);
        m.uniforms.uT.value = s; m.uniforms.uS.value = 1 + 1.3 * sm(23, 31, s);   /* 拉高看全城時煙放大，遠看才看得到範圍 */ m.uniforms.uF.value = 1 - sm(37, 42, s); m.uniforms.uL.value = TLSUN.k === 'night' ? .3 : TLSUN.k === 'dusk' ? .75 : 1; const e = N.e(s < 13.2 ? 1944.505 : 1945); if (TL.st.e !== e) { TL.st.e = e; TL.st.sh = true } e0 = e;   /* 受損的樣子在煙塵最濃時換上 */
        aim(cams[k], s, N)
      }
    }
  }

  /* ---------- 播放 ---------- */
  function caption(s) {
    if (!box) { box = document.createElement('div'); box.id = 'tl-evt'; box.hidden = true; box.innerHTML = '<p role="status"></p><small>動畫為示意，時間經過壓縮</small><button type="button">■ 停止</button>'; box.lastChild.addEventListener('click', () => stop()); document.getElementById('tlui').appendChild(box) }
    let c = ''; for (const q of EV[on].cap) if (s >= q[0]) c = q[1]; if (typeof c === 'object') c = c[TL.place]; const p = box.firstChild; if (p.textContent !== c) p.textContent = c; box.hidden = false
  }
  function play(k = avail()) {
    if (on) { stop(); return } if (!k || !EV[k] || yr() !== EV[k].y) return;
    if (EV[k].k && EV[k].k !== TL.place) { TL.swap(EV[k].k, true); TL.st.tw = null; TL.st.e = TL.G.e(EV[k].y) }
    K = K || {}; K[k] = K[k] || (k === 'gate' ? mkGate() : mkRaid()); on = k; t = 0; camOn = true; TL.st.tw = TL.st.cam = null; TL.st.e = e0 = TL.G.e(EV[k].y);
    /* 平常來來去去的行人車輛先收起來 */
    hidden = (FC.lifeGroups || []).filter(g => k === 'raid' ? /-j-/.test(g.name) : /^fc-q-(ped|carry|sedan|ox|guard)/.test(g.name)).flatMap(g => g.meshes).filter(m => m.visible); hidden.forEach(m => { m.visible = false });
    K[k].show(true); const b = document.getElementById('tlp'); wasMin = b.classList.contains('min'); b.classList.add('min'); document.body.classList.add('tlevt'); caption(0); TL.flags()
  }
  function stop() {
    if (!on) return; const k = on; on = null; K[k].show(false); hidden.forEach(m => { m.visible = true }); hidden = []; if (box) box.hidden = true; document.body.classList.remove('tlevt'); if (!wasMin && !TL.st.min) document.getElementById('tlp').classList.remove('min');
    if (k === 'raid' && Math.abs(TL.st.e - e0) < 1e-7) TL.st.e = TL.G.e(1945); TL.st.sh = true; TL.st.shown = null; TL.flags()
  }
  function tick(dt) {
    if (!on) return; if (!TL.on || TL.st.tw || Math.abs(TL.st.e - e0) > 1e-7 || EV[on].k && EV[on].k !== TL.place) { stop(); return }
    if (TL.st.cam) camOn = false; t += Math.min(dt || 0, .1); if (t >= EV[on].dur) { stop(); return } K[on].tick(t); caption(t); TL.st.sh = true
  }
  R.domElement.addEventListener('pointerdown', () => { if (on) camOn = false });   /* 手指一碰就把鏡頭交還，動畫繼續 */
  return { avail, play, stop, tick, label: k => EV[k].btn, get on() { return on }, get t() { return t }, seek(s) { t = s } }
})();
