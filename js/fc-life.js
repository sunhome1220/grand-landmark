/* ---------- 台北城與貴陽街時間軸：各年代動態人群與交通工具（2026/12/29） ----------
   使用輕量 InstancedMesh＋vertex colors，隨年代自動淡入淡出：
   - 清代（1709–1895）：長衫行人、斗笠挑夫、城牆守兵、兩人抬官轎、雙輪木板牛車（穿過五門拱洞、甕城彎道、護城河石橋與番薯市街）
   - 日治（1895–1948）：行人、人力車（東洋車）、腳踏車、復古轎車／公車（沿三線路、城內大街與歡慈市街）
   - 戰後與現代（1948–2036）：現代行人、轎車、公車、機車（沿三線路、忠孝西路、北門高架橋與貴陽街）
   座標慣例：模型正面朝 +x，地面 y = 0；旋轉角 ry = -atan2(dz, dx)，右側偏移 (-dz, dx)。 */
FC.life = () => {
  const C = GY.col;
  const FE = (a, b) => [FC.e(a), (b == null ? 9 : FC.e(b) - .01) + 40];
  const GE = (a, b) => [GY.e(a), (b == null ? 9 : GY.e(b) - .01) + 40];
  const r = GY.rand(18841229);
  const pick = a => a[Math.floor(r() * a.length)];

  /* ---------- 路徑採樣工具 ---------- */
  const prepPath = pts => {
    const S = [0];
    for (let i = 1; i < pts.length; i++) {
      S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]));
    }
    const L = Math.max(.001, S[S.length - 1]);
    return {
      pts, S, L,
      sample(dist, laneOff, dir) {
        const w = dir > 0 ? dist : L - dist;
        const c = Math.max(0, Math.min(L, w));
        let i = 1;
        while (i < pts.length - 1 && S[i] < c) i++;
        const a = pts[i - 1], b = pts[i], seg = Math.max(1e-4, S[i] - S[i - 1]), u = (c - S[i - 1]) / seg;
        let dx = (b[0] - a[0]) / seg, dz = (b[2] - a[2]) / seg;
        const dl = Math.hypot(dx, dz) || 1;
        dx = dx / dl * dir; dz = dz / dl * dir;
        const x = a[0] + (b[0] - a[0]) * u - dz * laneOff;
        const y = a[1] + (b[1] - a[1]) * u;
        const z = a[2] + (b[2] - a[2]) * u + dx * laneOff;
        return [x, y, z, dx, dz];
      }
    };
  };
  /* 雙輪輔助（圓柱側面沿 +v / -v） */
  const wheel = (Q, f, u, v, y, rad, th, col) => {
    const n = 8, hv = th / 2;
    for (let i = 0; i < n; i++) {
      const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832;
      const p0 = [u + Math.cos(a0) * rad, y + Math.sin(a0) * rad];
      const p1 = [u + Math.cos(a1) * rad, y + Math.sin(a1) * rad];
      Q.quad(f(p0[0], p0[1], v - hv), f(p1[0], p1[1], v - hv), f(p1[0], p1[1], v + hv), f(p0[0], p0[1], v + hv), col);
      Q.tri(f(u, y, v - hv), f(p1[0], p1[1], v - hv), f(p0[0], p0[1], v - hv), col);
      Q.tri(f(u, y, v + hv), f(p0[0], p0[1], v + hv), f(p1[0], p1[1], v + hv), col);
    }
  };
  /* 簡易人偶輔助 */
  const person = (Q, f, u, v, bodyCol, pantCol, hatCol, hatWide = 0) => {
    const SK = C('#e2c09b');
    Q.box(f, u, v - .11, 0, .18, .15, .66, pantCol);
    Q.box(f, u, v + .11, 0, .18, .15, .66, pantCol);
    Q.box(f, u, v, .62, .34, .46, .74, bodyCol);
    Q.box(f, u, v, 1.36, .28, .28, .3, SK);
    if (hatWide > 0) {
      Q.cyl(f, u, v, 1.62, hatWide, .06, .22, hatCol, 7);
    } else if (hatCol) {
      Q.box(f, u, v, 1.63, .3, .3, .1, hatCol);
    }
  };

  /* ---------- 低多邊形人物與交通工具模型 ---------- */
  const qPed = GY.geo((Q, f) => person(Q, f, 0, 0, C('#344c63'), C('#282e36'), C('#222428'), 0));
  const qPed2 = GY.geo((Q, f) => person(Q, f, 0, 0, C('#6f5846'), C('#2e2b28'), C('#222428'), 0));
  const qCarry = GY.geo((Q, f) => {
    const BAM = C('#b89352'), HAT = C('#cca95e'), BSK = C('#8a653d');
    person(Q, f, 0, 0, C('#7b5f42'), C('#332c26'), HAT, .44);
    Q.box(f, 0, 0, 1.28, 1.9, .08, .08, BAM);
    for (const u of [-.86, .86]) {
      Q.box(f, u, 0, .72, .05, .05, .56, BAM);
      Q.cyl(f, u, 0, .38, .22, .32, .36, BSK, 6);
    }
  });
  const qGuard = GY.geo((Q, f) => {
    person(Q, f, 0, 0, C('#9e3428'), C('#26282e'), C('#c4a04c'), .34);
    Q.box(f, .2, .3, .2, .05, .05, 2.05, C('#6d5036'));
    Q.box(f, .2, .3, 2.25, .08, .04, .34, C('#c8cfd4'));
  });
  const qSedan = GY.geo((Q, f) => {
    const BAM = C('#b89352'), HAT = C('#cca95e'), CAB = C('#2b4662'), GOLD = C('#d4a94c'), RF = C('#23272c');
    /* 前後轎夫 */
    person(Q, f, 1.48, 0, C('#8c3329'), C('#27292e'), HAT, .36);
    person(Q, f, -1.48, 0, C('#8c3329'), C('#27292e'), HAT, .36);
    /* 雙竹槓 */
    for (const v of [-.42, .42]) Q.box(f, 0, v, .92, 3.6, .08, .09, BAM);
    /* 轎廂與頂棚 */
    Q.box(f, 0, 0, .52, 1.38, .92, .44, CAB);
    Q.box(f, 0, 0, .96, 1.32, .88, 1.05, CAB);
    Q.box(f, 0, 0, 1.98, 1.48, 1.04, .18, RF);
    Q.box(f, 0, 0, 2.16, 1.05, .74, .22, RF);
    Q.box(f, 0, 0, 2.38, .18, .18, .18, GOLD);
    for (const s of [-1, 1]) Q.box(f, 0, s * .46, 1.42, .56, .04, .44, GOLD);
  });
  const qOx = GY.geo((Q, f) => {
    const OX = C('#5a524b'), OX2 = C('#453e38'), WD = C('#8c6844'), WH = C('#4a3728'), SACK = C('#d6c6a4'), CRATE = C('#9c7348');
    /* 黃牛／水牛 */
    Q.box(f, 1.25, 0, .62, 1.45, .72, .78, OX);
    Q.box(f, 2.02, 0, .98, .58, .48, .48, OX2);
    for (const v of [-.26, .26]) Q.box(f, 2.16, v, 1.46, .08, .18, .22, C('#dfd5be'));
    for (const u of [.72, 1.78]) for (const v of [-.24, .24]) Q.box(f, u, v, 0, .18, .18, .64, OX2);
    /* 車轅 */
    for (const v of [-.42, .42]) Q.box(f, .45, v, .78, 1.65, .09, .09, WD);
    /* 木板車身與大木輪 */
    Q.box(f, -.72, 0, .58, 1.95, 1.22, .16, WD);
    for (const v of [-.56, .56]) Q.box(f, -.72, v, .74, 1.85, .1, .34, WD);
    wheel(Q, f, -.75, -.68, .6, .6, .14, WH);
    wheel(Q, f, -.75, .68, .6, .6, .14, WH);
    /* 米袋與茶箱 */
    Q.box(f, -.45, -.16, .74, .88, .54, .46, SACK);
    Q.box(f, -.45, .24, .74, .82, .42, .38, SACK);
    Q.box(f, -1.16, 0, .74, .68, .86, .64, CRATE);
  });

  const jPed = GY.geo((Q, f) => person(Q, f, 0, 0, C('#3c4756'), C('#2a2e35'), C('#e2cc8e'), .28));
  const jRick = GY.geo((Q, f) => {
    const DK = C('#252930'), PASS = C('#dfd7c6');
    person(Q, f, 1.12, 0, C('#2f3844'), C('#22262c'), C('#e2cc8e'), .3);
    for (const v of [-.34, .34]) Q.box(f, .42, v, .78, 1.48, .06, .06, DK);
    wheel(Q, f, -.48, -.58, .52, .52, .08, DK);
    wheel(Q, f, -.48, .58, .52, .52, .08, DK);
    Q.box(f, -.52, 0, .52, 1.02, .88, .36, DK);
    Q.box(f, -.88, 0, .88, .34, .88, .78, DK);
    Q.box(f, -.8, 0, 1.56, .68, .9, .32, DK);
    Q.box(f, -.48, 0, .88, .44, .52, .54, PASS);
    Q.box(f, -.46, 0, 1.42, .26, .26, .28, C('#e2c09b'));
  });
  const jBike = GY.geo((Q, f) => {
    const DK = C('#262a2e');
    wheel(Q, f, -.55, 0, .35, .35, .07, DK);
    wheel(Q, f, .55, 0, .35, .35, .07, DK);
    Q.box(f, 0, 0, .58, 1.1, .08, .12, DK);
    Q.box(f, .48, 0, .7, .12, .56, .34, DK);
    Q.box(f, -.08, 0, .42, .24, .3, .48, C('#30353a'));
    Q.box(f, -.04, 0, .9, .32, .38, .62, C('#e6e2d8'));
    Q.box(f, .04, 0, 1.52, .26, .26, .26, C('#e2c09b'));
  });
  const jCar = GY.geo((Q, f) => {
    const BD = C('#2e454d'), DK = C('#22262a'), GL = C('#8ca3b0');
    for (const u of [-1.25, 1.25]) for (const v of [-.86, .86]) wheel(Q, f, u, v, .38, .38, .22, DK);
    Q.box(f, 0, 0, .34, 4.0, 1.72, .54, BD);
    Q.box(f, -.38, 0, .88, 2.25, 1.54, .78, BD);
    Q.box(f, -.38, 0, 1.02, 2.02, 1.58, .44, GL);
    Q.g = .95; for (const v of [-.58, .58]) Q.box(f, 2.02, v, .58, .08, .26, .22, C('#fff2cc'));
    Q.g = .7; for (const v of [-.58, .58]) Q.box(f, -2.02, v, .56, .08, .24, .18, C('#d9382e'));
    Q.g = 0;
  });

  const mPed = GY.geo((Q, f) => person(Q, f, 0, 0, C('#5a788c'), C('#2b313a'), C('#26282b'), 0));
  const mPed2 = GY.geo((Q, f) => person(Q, f, 0, 0, C('#b66852'), C('#363b42'), C('#3a2c24'), 0));
  const mCar = GY.geo((Q, f) => {
    const BD = C('#d8d6cf'), DK = C('#22262a'), GL = C('#3b4b58');
    for (const u of [-1.32, 1.32]) for (const v of [-.88, .88]) wheel(Q, f, u, v, .34, .34, .22, DK);
    Q.box(f, 0, 0, .28, 4.3, 1.78, .56, BD);
    Q.box(f, -.18, 0, .84, 2.28, 1.56, .58, BD);
    Q.box(f, -.18, 0, .92, 2.05, 1.6, .4, GL);
    Q.g = .95; for (const v of [-.6, .6]) Q.box(f, 2.16, v, .5, .08, .28, .18, C('#fff7de'));
    Q.g = .75; for (const v of [-.6, .6]) Q.box(f, -2.16, v, .52, .08, .3, .16, C('#e03b30'));
    Q.g = 0;
  });
  const mCar2 = GY.geo((Q, f) => {
    const BD = C('#5b7382'), DK = C('#22262a'), GL = C('#2b3842');
    for (const u of [-1.32, 1.32]) for (const v of [-.88, .88]) wheel(Q, f, u, v, .34, .34, .22, DK);
    Q.box(f, 0, 0, .28, 4.25, 1.76, .58, BD);
    Q.box(f, -.15, 0, .86, 2.25, 1.54, .58, BD);
    Q.box(f, -.15, 0, .94, 2.02, 1.58, .38, GL);
    Q.g = .95; for (const v of [-.6, .6]) Q.box(f, 2.14, v, .5, .08, .28, .18, C('#fff7de'));
    Q.g = .75; for (const v of [-.6, .6]) Q.box(f, -2.14, v, .52, .08, .3, .16, C('#e03b30'));
    Q.g = 0;
  });
  const mBus = GY.geo((Q, f) => {
    const UP = C('#e4dfd0'), LO = C('#3a7a62'), DK = C('#22262a'), GL = C('#2e3d47');
    for (const u of [-2.8, 2.6]) for (const v of [-1.22, 1.22]) wheel(Q, f, u, v, .48, .48, .28, DK);
    Q.box(f, 0, 0, .42, 8.8, 2.48, 1.05, LO);
    Q.box(f, 0, 0, 1.47, 8.8, 2.48, 1.55, UP);
    Q.g = .75;
    for (const v of [-1.25, 1.25]) Q.box(f, 0, v, 1.62, 8.0, .06, .92, GL);
    Q.box(f, 4.41, 0, 1.62, .06, 2.22, .94, GL);
    Q.g = .95; for (const v of [-.86, .86]) Q.box(f, 4.42, v, .78, .08, .34, .24, C('#fff5d6'));
    Q.g = .75; for (const v of [-.86, .86]) Q.box(f, -4.42, v, .82, .08, .34, .22, C('#e03b30'));
    Q.g = 0;
  });
  const mScoot = GY.geo((Q, f) => {
    const DK = C('#262a2e');
    wheel(Q, f, -.52, 0, .26, .26, .14, DK);
    wheel(Q, f, .58, 0, .26, .26, .14, DK);
    Q.box(f, 0, 0, .28, 1.55, .44, .48, C('#566570'));
    Q.box(f, .52, 0, .74, .28, .6, .42, C('#44525c'));
    Q.box(f, -.12, 0, .7, .34, .42, .68, C('#3b4652'));
    Q.box(f, -.08, 0, 1.38, .28, .28, .28, C('#e6e4de'));
    Q.g = .85; Q.box(f, .7, 0, .96, .06, .18, .12, C('#fff7de'));
    Q.g = 0;
  });

  /* ---------- 建立動態群組 ---------- */
  const groups = [];
  const o = new T.Object3D();
  const makeGroup = (name, geo, items, sets, y0, y1, isGy, bob = 0) => {
    if (!items.length) return;
    const meshes = GY.inst(geo, items, sets);
    for (const m of meshes) m.frustumCulled = false;
    groups.push({ name, items, meshes, y0, y1, isGy, bob });
  };
  const spawn = (paths, count, E, speedMin, speedMax, laneAbs, oneWay = false) => {
    const out = [];
    for (let i = 0; i < count; i++) {
      const p = paths[i % paths.length];
      const dir = oneWay ? 1 : (i & 1 ? -1 : 1);
      const lane = laneAbs * dir + (laneAbs === 0 ? (r() - .5) * .6 : 0);
      out.push({
        p, dir, lane,
        off: r() * p.L,
        v: speedMin + r() * (speedMax - speedMin),
        ph: r() * 6.2832,
        x: 0, z: 0, s: 1, E
      });
    }
    return out;
  };
  const stPts = (names, y, toArr = FC.ST) => names.map(n => {
    const s = toArr.find(q => q[0] === n);
    if (!s) return null;
    const pts = [];
    for (let i = 2; i + 1 < s.length; i += 2) pts.push([s[i], y, s[i + 1]]);
    return prepPath(pts);
  }).filter(Boolean);

  /* ========== 台北城路線（FC 區域座標） ========== */
  const fcSets = [FC.root, FC.today];
  const gatePaths = FC.GATES.map(g => {
    const s0 = FC.side(g.face), t = FC.gt(g);
    const local = g.bar
      ? [[0, .16, -55], [0, .18, 0], [0, .18, 6], [0, .18, 11.5], [2.5, .18, 13.7], [6, .18, 14], [15, .18, 14], [19.5, .16, 14.3], [22, .16, 16.5], [23, .16, 20], [23, .15, 25.6], [23, .52, 28.2], [23, .52, 40.8], [23, .15, 43.4], [23, .15, 115]]
      : [[0, .16, -55], [0, .18, 0], [0, .16, 25.6], [0, .52, 28.2], [0, .52, 40.8], [0, .15, 43.4], [0, .15, 115]];
    return prepPath(local.map(([u, y, v]) => s0(t + u, y, v)));
  });
  const wallGuardPaths = [];
  for (let s = 0; s < 4; s++) {
    const f = FC.side(s), L = s % 2 ? FC.HV : FC.HU;
    wallGuardPaths.push(prepPath([f(-L * .75, 4.82, 0), f(-L * .28, 4.82, 0)]));
    wallGuardPaths.push(prepPath([f(L * .28, 4.82, 0), f(L * .75, 4.82, 0)]));
  }
  const fcInnerQing = stPts(['西門街', '北門街', '府前街', '府後街', '府直街', '東門街', '南門街'], .17);
  const fcQingAll = [...gatePaths, ...fcInnerQing];
  const threeLines = [0, 1, 2, 3].map(s => {
    const f = FC.side(s), L = s % 2 ? FC.HV : FC.HU;
    return prepPath([f(-L + 16, .26, 6), f(L - 16, .26, 6)]);
  });
  const fcInnerMod = stPts(['西門街', '北門街', '府前街', '府後街', '文武廟街'], .24);
  const fcJPPaths = [...threeLines, ...fcInnerMod];
  const overpassPts = FC.path([[-720, -850, 9.7], [-561, -805, 9.5], [-440, -778, 8.1], [-330, -757, 7.7], [-250, -741, 7.7], [-195, -733, 7.7], [-145, -713, 7.7], [-88, -686, 7.5], [-20, -663, 6.1], [60, -640, 3.1], [120, -624, .7]], 16).map(p => [p[0], p[2], p[1]]);
  const overpassPath = [prepPath(overpassPts)];
  const gN = FC.GATES[0], sN = FC.side(gN.face), tN = FC.gt(gN);
  const plazaPaths = [
    prepPath([[-22, .48, -14], [22, .48, -14]].map(([u, y, v]) => sN(tN + u, y, v))),
    prepPath([[-18, .48, 12], [18, .48, 12]].map(([u, y, v]) => sN(tN + u, y, v))),
    prepPath([[-12, .48, -18], [-12, .48, 14]].map(([u, y, v]) => sN(tN + u, y, v)))
  ];

  // 清代台北城（1882–1903 城門人車；1884–1901 城牆守兵）
  makeGroup('fc-q-ped1', qPed, spawn(fcQingAll, 24, FE(1882, 1903), 1.3, 1.8, .9), fcSets, 1882, 1903, false, .08);
  makeGroup('fc-q-ped2', qPed2, spawn(fcQingAll, 20, FE(1882, 1903), 1.25, 1.7, .9), fcSets, 1882, 1903, false, .08);
  makeGroup('fc-q-carry', qCarry, spawn(gatePaths, 15, FE(1882, 1903), 1.2, 1.65, .75), fcSets, 1882, 1903, false, .07);
  makeGroup('fc-q-sedan', qSedan, spawn(gatePaths, 10, FE(1883, 1903), 2.1, 2.7, .75), fcSets, 1883, 1903, false, .05);
  makeGroup('fc-q-ox', qOx, spawn(gatePaths, 10, FE(1883, 1903), 1.7, 2.3, .78), fcSets, 1883, 1903, false, 0);
  makeGroup('fc-q-guard', qGuard, spawn(wallGuardPaths, 16, FE(1884, 1901), .9, 1.3, 0), fcSets, 1884, 1901, false, .05);

  // 日治台北城（1896–1948 三線路與大街）
  makeGroup('fc-j-ped', jPed, spawn(fcJPPaths, 28, FE(1896, 1948), 1.3, 1.8, 3.2), fcSets, 1896, 1948, false, .08);
  makeGroup('fc-j-rick', jRick, spawn(fcJPPaths, 18, FE(1898, 1946), 3.3, 4.4, 2.0), fcSets, 1898, 1946, false, .03);
  makeGroup('fc-j-bike', jBike, spawn(fcJPPaths, 18, FE(1910, 1966), 4.4, 5.8, 2.4), fcSets, 1910, 1966, false, 0);
  makeGroup('fc-j-car', jCar, spawn(threeLines, 14, FE(1922, 1956), 6.2, 9.0, 2.6), fcSets, 1922, 1956, false, 0);
  makeGroup('fc-j-bus', mBus, spawn(threeLines, 8, FE(1928, 1956), 5.6, 7.6, 3.0), fcSets, 1928, 1956, false, 0);

  // 戰後與現代台北城（1948–2036）
  makeGroup('fc-m-ped1', mPed, spawn(fcJPPaths, 24, FE(1948, null), 1.3, 1.8, 4.4), fcSets, 1948, 2040, false, .07);
  makeGroup('fc-m-ped2', mPed2, spawn(plazaPaths, 14, FE(2017.6, null), 1.1, 1.5, .8), fcSets, 2017, 2040, false, .07);
  makeGroup('fc-m-car1', mCar, spawn(threeLines, 24, FE(1956, null), 8.5, 13.5, 3.2), fcSets, 1956, 2040, false, 0);
  makeGroup('fc-m-car2', mCar2, spawn(fcInnerMod, 14, FE(1958, null), 7.2, 11.2, 2.2), fcSets, 1958, 2040, false, 0);
  makeGroup('fc-m-bus', mBus, spawn(threeLines, 12, FE(1955, null), 7.0, 9.8, 4.2), fcSets, 1955, 2040, false, 0);
  makeGroup('fc-m-scoot', mScoot, spawn([...threeLines, ...fcInnerMod], 22, FE(1968, null), 8.0, 12.2, 2.8), fcSets, 1968, 2040, false, 0);
  // 北門高架橋車流（1978.8–2016.08）
  makeGroup('fc-ov-car', mCar, spawn(overpassPath, 16, FE(1978.8, 2016.08), 11.5, 15.5, 3.2), fcSets, 1978, 2016.2, false, 0);
  makeGroup('fc-ov-bus', mBus, spawn(overpassPath, 6, FE(1978.8, 2016.08), 9.5, 12.5, 4.2), fcSets, 1978, 2016.2, false, 0);

  /* ========== 貴陽街／艋舺路線（GY 區域座標） ========== */
  const gySets = [GY.root, GY.today];
  const gyOldPts = [];
  for (let x = -210; x <= 265; x += 15) gyOldPts.push([x, .14, GY.zo(x)]);
  const gyNewPts = [];
  for (let x = -200; x <= 265; x += 15) gyNewPts.push([x, .14, GY.zc(x)]);
  const gyXiyuan = prepPath([[0, .14, -40], [0, .14, 300]]);
  const gyOldPaths = [prepPath(gyOldPts), gyXiyuan];
  const gyNewPaths = [prepPath(gyNewPts), gyXiyuan];

  // 清代番薯市街（1720–1908）
  makeGroup('gy-q-ped', qPed, spawn(gyOldPaths, 18, GE(1720, 1908), 1.25, 1.75, 1.1), gySets, 1715, 1909, true, .08);
  makeGroup('gy-q-carry', qCarry, spawn(gyOldPaths, 14, GE(1720, 1908), 1.15, 1.55, .9), gySets, 1715, 1909, true, .07);
  makeGroup('gy-q-sedan', qSedan, spawn([gyOldPaths[0]], 4, GE(1750, 1908), 2.0, 2.5, .6), gySets, 1745, 1909, true, .05);
  makeGroup('gy-q-ox', qOx, spawn([gyOldPaths[0]], 5, GE(1740, 1908), 1.6, 2.1, .6), gySets, 1735, 1909, true, 0);

  // 日治歡慈市街（1908–1948）
  makeGroup('gy-j-ped', jPed, spawn(gyNewPaths, 16, GE(1908, 1948), 1.3, 1.8, 2.4), gySets, 1907, 1949, true, .08);
  makeGroup('gy-j-rick', jRick, spawn(gyNewPaths, 8, GE(1908, 1946), 3.2, 4.2, 1.3), gySets, 1907, 1947, true, .03);
  makeGroup('gy-j-bike', jBike, spawn(gyNewPaths, 8, GE(1912, 1966), 4.2, 5.5, 1.8), gySets, 1911, 1967, true, 0);
  makeGroup('gy-j-car', jCar, spawn([gyNewPaths[0]], 4, GE(1924, 1956), 5.8, 8.2, 1.4), gySets, 1923, 1957, true, 0);

  // 戰後與現代貴陽街（1948–2036）
  makeGroup('gy-m-ped', mPed2, spawn(gyNewPaths, 16, GE(1948, null), 1.3, 1.75, 3.0), gySets, 1947, 2040, true, .07);
  makeGroup('gy-m-car', mCar, spawn(gyNewPaths, 8, GE(1956, null), 7.0, 10.5, 1.8), gySets, 1955, 2040, true, 0);
  makeGroup('gy-m-scoot', mScoot, spawn(gyNewPaths, 12, GE(1968, null), 7.5, 11.5, 2.3), gySets, 1967, 2040, true, 0);

  /* ---------- 串接每格更新 ---------- */
  FC.lifeStats = groups.map(g => ({ name: g.name, count: g.items.length, y0: g.y0, y1: g.y1 }));
  const prevTick = FC.tick;
  FC.tick = t => {
    if (prevTick) prevTick(t);
    const yFc = FC.year(FC.uE.value), yGy = GY.year(GY.uE.value);
    for (const grp of groups) {
      const y = grp.isGy ? yGy : yFc;
      if (y < grp.y0 - 2 || y > grp.y1 + 2) continue;
      const its = grp.items, bob = grp.bob;
      for (let k = 0; k < its.length; k++) {
        const it = its[k], p = it.p, d = (it.off + t * it.v) % p.L;
        const [x, py, z, dx, dz] = p.sample(d, it.lane, it.dir);
        const by = bob ? Math.abs(Math.sin(t * 5.2 + it.ph)) * bob : 0;
        o.position.set(x, py + by, z);
        o.rotation.set(0, -Math.atan2(dz, dx), 0);
        o.scale.set(1, 1, 1);
        o.updateMatrix();
        for (const m of grp.meshes) m.setMatrixAt(k, o.matrix);
      }
      for (const m of grp.meshes) m.instanceMatrix.needsUpdate = true;
    }
  };
  FC.tick(0);
};
