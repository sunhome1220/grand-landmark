/* ---------- 萬華 貴陽街、長沙街、西昌街、康定路的都更與新建案（Sean 2026/12/25：「附近的都更也查一下」「貴陽、長沙、西昌、康定路的都更或新建案」）。查核日 2026/12/25 ----------
   規劃中的跟著「規劃中」開關：實體時換成新大樓，虛線、隱藏時是原地的舊房子。
   萬華龍山案：久郡建設作品頁（基地圖、日夜透視圖、22F／7F、74.9 m；2026/7/28 公聽會）。
   日健 康定路案、漢中段三小段 218 案：建商案件頁的透視圖；樓層是看圖數的，確切地號範圍沒公布，位置是推估。
   京旺 218 案：公聽會紀錄 18F；位置推估，沒有外觀圖，只畫輪廓。
   貴暘御景 豪景樓：買賣契約書（漢中段二小段 5-1 等 6 筆、349 m²、一樓 4.2 m、其餘 3.05 m）；安家秀、ASTER ONE：空拍圖上的工地。三案沒有取得外觀圖，只畫輪廓。
   橡樹貴麗：建商主視覺（淺灰直柱、深色轉角陽台、種植）；路口的哪一角是推估。
   沒畫：全坤貴陽街二期、首泰 176 案、安家道生 441 案（查不到樓層）、貴暘御景 逸景樓、出雲 771 案（位置不明） */
const WHR = (() => {
  const rc = (x0, z0, x1, z1) => [x0, z0, x1, z0, x1, z1, x0, z1];
  const P = [
    { n: '萬華龍山案', a: '久郡建設 都市更新 西昌街 康定路 龍山寺 艋舺', s: '規劃中', note: '2026/7/28 公聽會；樓高照建商公布，配置照基地圖推估', va: 1.6, bn: ['A 棟 22F', 'B 棟 7F'], site: [2420.5, -388.9, 2463, -388.5, 2463, -392, 2514.3, -389.9, 2512.3, -379.7, 2483, -380.8, 2486.2, -361.4, 2420.5, -363.4],
      B: [[rc(2435.5, -386.6, 2481, -366.2), 74.9, 22, 'ls'], [rc(2488, -389, 2512, -380.6), 24.6, 7, 'lb']], X: [[rc(2421.5, -386.6, 2435.5, -365), 38, 11, 'lw']] },
    { n: '日健康定路案', a: '日健建設 都市更新 康定路 長沙街 隆昌街 內江街 漢中段二小段', s: '規劃中', note: '審查中；樓層照透視圖數，位置與樓高為推估', va: 1.5, bn: ['大樓'], site: [2584, -777, 2611, -771, 2619, -743, 2579, -741], B: [[[2588, -771, 2609, -767.5, 2612.5, -747, 2584, -745.5], 60, 18, 'dg']] },
    { n: '日健貴陽街案', a: '日健建設 都市更新 貴陽街 昆明街 漢中段三小段 218', s: '規劃中', note: '事業計畫 2019 年核定，沒查到開工；樓層照透視圖數，位置與樓高為推估', va: 1.5, bn: ['高棟', '低棟'], site: [2798, -603, 2852, -594, 2848, -566, 2794, -574], B: [[[2801, -598.5, 2828, -594, 2824.5, -573, 2797.5, -577.5], 66, 20, 'dw'], [[2834, -592, 2849, -589.5, 2846, -571, 2831, -573.5], 44, 13, 'dw']] },
    { n: '京旺貴陽街案', a: '京旺建設 都市更新 貴陽街 西寧南路 漢中段二小段 218', s: '規劃中', note: '審查中，18F；外觀沒公布只有輪廓，位置與樓高為推估', va: 1.5, bn: ['大樓'], site: [2926, -647, 2958, -643, 2961, -612, 2930, -609], B: [[[2931, -640, 2954, -637, 2956.5, -616, 2934, -614], 60.6, 18, 'ln']] },
    { n: '安家秀', a: '安家道生 貴陽街二段 華江 都更', s: '興建中 預計 2031', note: '23F；外觀沒取得只有輪廓，樓高為推估', va: 1.5, bn: ['大樓'], site: rc(2146, -634, 2175, -596), B: [[rc(2150, -629, 2171, -601), 75, 23, 'ln']] },
    { n: '貴暘御景 豪景樓', a: '貴陽街二段 西本願寺 中華路', s: '興建中 預計 2027', note: '基地與樓高照買賣契約書；外觀沒取得只有輪廓', va: 1.5, bn: ['大樓'], site: [3041, -590.5, 3061, -586.5, 3057, -567, 3037.5, -571], B: [[[3043, -588, 3058, -585, 3055.5, -571, 3040, -574], 46.9, 15, 'ln']] },
    { n: 'ASTER ONE（皇翔）', a: '皇翔建設 中華路一段 長沙街二段 西門', s: '興建中 預計 2027', note: '15F；外觀沒取得只有輪廓，樓高為推估', va: 1.5, bn: ['大樓'], site: [3092, -750, 3120, -746, 3113, -706, 3084, -710], B: [[[3095, -746, 3115, -742.5, 3110, -711, 3089, -713.5], 53, 15, 'ln']] },
    { n: '橡樹貴麗', a: '橡樹建設 貴陽街二段 西寧南路', s: '預售 預計 2029', note: '外觀照建商主視覺，路口的哪一角與樓高為推估', va: 1.5, bn: ['大樓'], site: [2989, -565, 3017, -559, 3013, -533, 2986, -537], B: [[[2992, -560.5, 3014, -556.5, 3010.5, -537, 2989, -540.5], 50.7, 15, 'ok']] }
  ];
  P.push(...JZC.P);   /* 雄鋒到江子翠站之間：js/jzc-renew.js */
  const inP = (f, x, z) => { let c = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if (f[i + 1] > z !== f[j + 1] > z && x < (f[j] - f[i]) * (z - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) c = !c; return c };
  const plan = p => p.s === '規劃中', OLDB = [];
  /* 基地上的舊房子：興建中的已拆，直接拿掉；規劃中的留著，新大樓沒顯示時才看得到 */
  const old = (x, z, q) => { const p = P.find(p => inP(p.site, x, z)); if (p && q && plan(p)) OLDB.push(q); return !!p };
  /* 一般房子（js/surroundings.js）用：0 不在基地上、1 興建中（已拆）、2 規劃中（留給虛線、隱藏時看） */
  const at = (x, z) => { const p = JZC.P.find(p => inP(p.site, x, z)); return p ? plan(p) ? 2 : 1 : 0 };
  function draw(ps, dest) {
    const G = ZHONGHE.group(2700, -600, dest), { C, prism, on, lamp, done } = G, WH = C('#e9e8e4'), W2 = C('#d5d4cf'), BR = C('#6a4334'), GN = C('#7f8886'), G1 = C('#a7a8a4'), GL = C('#39444c'), DK = C('#3b3d41'), D2 = C('#53565b'), D3 = C('#2b2d31'), OK = C('#c3c2be'), LF = C('#5f8a4c'), LN = C('#c4bdb1'), L2 = C('#b3aca0');
    const side = e => Math.abs(e.nx) > .7;
    for (const p of ps) for (const [f, h, fl, k] of [...p.B, ...(p.X || [])]) {
      const L1 = k === 'ls' || k === 'lb' ? 4.6 : k === 'ln' && fl === 15 && h < 50 ? 4.2 : 5, fh = (h - L1) / (fl - 1), E = JNF.edges(f), Y = i => L1 + (i - 1) * fh;
      if (JZC.sty[k]) { JZC.sty[k](G, f, h, fl, L1, fh, Y); continue }
      if (k === 'ln') { prism(f, 0, h, LN); prism(JNF.scale(f, .45), h, h + 5, L2); for (const e of E) { on(e, e.L / 2, h + .5, e.L, 1, .3, L2); for (let i = 1; i < fl; i++) for (let t = 3; t < e.L; t += 5.5) lamp(e, t, Y(i) + 1.8, .16) } continue }
      if (k === 'ls') {   /* 白框、咖啡色直條、圓角白陽台 */
        prism(f, 0, h, GN); prism(JNF.scale(f, .5), h, h + 6, W2);
        for (const e of E) {
          const L = e.L, s = side(e); for (const t of [.6, L - .6]) on(e, t, (h + 1.6) / 2, 1.3, h + 1.6, 1.5, WH); on(e, L / 2, h + 1, L, 1.2, 1.5, WH); on(e, L / 2, L1 / 2, L, L1 - .6, .3, GL);
          for (let t = 2; t < L - 1.5; t += .55) on(e, t, h - 1.2, .16, 2.8, 1, BR);
          if (s) for (let i = 1; i < fl - 1; i++) { on(e, L / 2, Y(i) + .55, L - 2.4, 1, 1.2, WH); on(e, L / 2, Y(i) + 2, L - 3, 1.7, .2, GL); for (const t of [.27, .5, .73]) on(e, L * t, Y(i) + 1.9, .45, 2.4, .9, BR); lamp(e, L * .38, Y(i) + 2, .4); lamp(e, L * .84, Y(i) + 2, .3) }
          else { const n = 4, w = L / n; for (let j = 0; j < n; j++) { const c = w * (j + .5); for (const d of [-.36, .36]) on(e, c + w * d, (L1 + h - 3) / 2, .5, h - L1 - 3, .8, BR); for (let i = 1; i < fl - 1; i++) { on(e, c, Y(i) + .55, w * .56, 1.05, 1.9, WH); on(e, c, Y(i) + .55, w * .66, 1.05, 1.4, WH); on(e, c, Y(i) + 2, w * .6, 1.7, .2, GL); on(e, c + w / 2, Y(i) + 1.7, w * .16, 1.5, .15, GL); lamp(e, c - 1, Y(i) + 2, .35); lamp(e, c + w * .45, Y(i) + 1.8, .15) } } }
        }
      } else if (k === 'lw' || k === 'lb') {   /* 西昌街側 11F：下四層淺灰石材基座，上面白框格 */
        prism(f, 0, h, GN); const b = k === 'lw' ? 4 : 1;
        for (const e of E) { const L = e.L, m = Math.max(1, Math.round(L / 6)), yb = Y(b + 1) - .3; on(e, L / 2, yb, L, .7, .9, BR); on(e, L / 2, h + .3, L, 1.4, 1, WH);
          for (let j = 0; j <= m; j++) on(e, Math.min(L - .5, Math.max(.5, L * j / m)), h / 2, j % m ? .7 : 1.1, h, .9, WH);
          for (let i = 1; i < fl; i++) { on(e, L / 2, Y(i) + .4, L, i < b + 1 ? .9 : 1.1, i < b + 1 ? .35 : .8, i < b + 1 ? G1 : WH); for (let j = 0; j < m; j++) { const t = L * (j + .5) / m; on(e, t, Y(i) + 1.9, L / m * .55, 1.8, .15, GL); if (i > b) on(e, t + L / m * .3, Y(i) + 1.8, .4, 2.2, .6, BR); lamp(e, t, Y(i) + 1.9, .35) } } }
      } else if (k === 'dg') {   /* 深灰、上段退縮，白色框線 */
        const hc = Y(15), g = JNF.scale(f, .84), g2 = JNF.scale(f, .5); prism(f, 0, hc, DK); prism(g, hc, h, D2); prism(g2, h, h + 6, D3);
        for (const [q, a, b] of [[f, 1, 15], [g, 15, 18]]) for (const e of JNF.edges(q)) { const L = e.L, m = Math.max(2, Math.round(L / 4)); for (let i = a; i < b; i++) { on(e, L / 2, Y(i) + .3, L + .4, .45, .9, D2); for (let j = 0; j < m; j++) { const t = L * (j + .5) / m; on(e, t, Y(i) + 1.8, L / m * .6, 1.8, .15, GL); if (j % 2) on(e, t, Y(i) + .7, L / m * .8, .9, 1.2, W2); lamp(e, t, Y(i) + 1.9, .28) } } on(e, L / 2, Y(b) + .5, L + .4, 1, .9, W2); for (const t of [.3, L - .3]) on(e, t, (Y(a) + Y(b)) / 2, .7, Y(b) - Y(a), 1, a > 1 ? W2 : D3) }
        for (const e of JNF.edges(g)) { on(e, e.L / 2, h + 3.4, e.L, .5, .5, W2); for (const t of [.3, e.L / 2, e.L - .3]) on(e, t, h + 1.8, .5, 3.6, .5, W2) }
      } else if (k === 'dw') {   /* 深色大樓、白色波折直框 */
        prism(f, 0, h, DK); prism(JNF.scale(f, .5), h, h + 6, D2);
        for (const e of E) { const L = e.L, m = Math.max(2, Math.round(L / 6)); on(e, L / 2, L1 * 1.6, L, 1.1, 1.6, WH); on(e, L / 2, L1 / 2, L, L1 - .8, .2, GL);
          for (let i = 1; i < fl; i++) { on(e, L / 2, Y(i) + .3, L, .5, .6, D2); for (let j = 0; j < m; j++) { const c = L * (j + .5) / m, o = Math.sin(i * .75 + j * 1.3) * L / m * .16; on(e, c, Y(i) + 1.9, L / m * .62, 1.8, .15, GL); if (i > 1 && j % 1 === 0) on(e, c - L / m * .34 + o, Y(i) + fh / 2, .75, fh + .1, 1.3, WH); lamp(e, c, Y(i) + 1.9, .28) } }
          for (let j = 0; j < m; j += 2) on(e, L * (j + .5) / m, h + 1.8, L / m, .7, 1.2, WH) }
      } else {   /* 淺灰直柱高出屋頂、深色轉角陽台種植 */
        prism(f, 0, h, D3); prism(JNF.scale(f, .5), h, h + 5, D2);
        for (const e of E) { const L = e.L, m = 5; for (let j = 0; j <= m; j++) if (j !== 0 && j !== m) on(e, L * j / m, (h + 3) / 2, .9, h + 3, 1.5, OK); on(e, L * .5, h + 2.6, L * .62, .8, 1.3, OK);
          for (let i = 1; i < fl; i++) { for (const j of [0, m - 1]) { const t = L * (j + .5) / m; on(e, t + (j ? .7 : -.7), Y(i) + .55, L / m + 1.4, 1.15, 1.9, D2); if ((i + j) % 2) on(e, t, Y(i) + 1.25, L / m * .7, .35, 1.7, LF); lamp(e, t, Y(i) + 2, .4) } for (let j = 1; j < m - 1; j++) { const t = L * (j + .5) / m; on(e, t, Y(i) + 1.8, L / m * .6, 2.2, .3, GL); on(e, t, Y(i) + .25, L / m * .75, .5, .6, OK); lamp(e, t, Y(i) + 1.9, .28) } } }
      }
    }
    const t = ps.filter(p => p.dt).flatMap(JZC.trees); if (t.length) ZHONGHE.trees(t, dest);
    done()
  }
  function build() {
    draw(P.filter(plan), JN.plan); draw(P.filter(p => !plan(p)), JN.todo);
    if (OLDB.length) { const a = [[], [], [], []], c = new T.Color('#d3cfc9').convertSRGBToLinear().multiplyScalar(.66), r = new T.Color('#a9a69f').convertSRGBToLinear().multiplyScalar(1.15); OLDB.forEach(q => JN.prism(q.slice(2), q[0], 3, a[0], a[1], null, a[3], c, r)); const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }); dimN(m, .42); const o = new T.Mesh(JN.mk(a[0], a[1], null, a[3]), m); o.castShadow = o.receiveShadow = true; JN.d8.old.add(o) }
    const v = []; for (const p of P) {
      const B = p.B, f = B[0][0], [x, z] = JNF.cent(f), t = p.s.replace(' ', '，');
      if (plan(p)) for (const [q, h] of [...B, ...(p.X || [])]) { const n = q.length, w = (i, y) => [q[i % n], y, q[(i + 1) % n]]; for (let i = 0; i < n; i += 2) { v.push(...w(i, .2), ...w(i, h)); for (let k = 0; k <= 4; k++) v.push(...w(i, .2 + h * k / 4), ...w(i + 2, .2 + h * k / 4)) } }
      SWB.push({ n: p.n, a: p.a, s: p.s, dt: p.dt || '萬華', note: p.note, h: B[0][1], fl: B[0][2], f, va: p.va, bn: p.bn, B: B.map(b => b.slice(0, 3)) });
      JN.labels.push([`${p.n.replace(/（.*/, '')}（${t}）`, plan(p) ? 'jn jp' : 'jn', [x, B[0][1] + 9, z], 1300])
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(v, 3)); const l = new T.LineSegments(G, new T.LineDashedMaterial({ color: 0xc8452e, dashSize: 1.6, gapSize: 1.2 })); l.computeLineDistances(); JN.d8.dash.add(l)
  }
  return { P, old, at, build }
})();
