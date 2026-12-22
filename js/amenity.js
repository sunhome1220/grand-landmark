/* ---------- 2F／3F 公設（依 Sean 2026/12/22 提供的官方公設規劃圖，示意） ----------
   只在按「2F 公設」「3F 公設」時才建模型（第一次進入才建，之後重用），平常不佔 GPU 記憶體。
   座標：公設圖上量的像素 → 塔樓座標（x 往 548 巷為正、z 往文化路為正；公設集中在背側那一排）。
   俯視剖面：進入時藏起塔樓外殼，只顯示這一層。 */
const AMEN = (() => {
  const FLOOR = { 1: .12, 2: PH + (2 - 5) * FH, 3: PH + (3 - 5) * FH };   // 與住戶樓層同一套樓高推算（2F≈6.1 m、3F≈9.4 m）
  const CONV = { 1: { cx: 897, sx: .0914, y0: 165, sz: .068, z0: 14 }, 2: { cx: 970, sx: .0468, y0: 365, sz: .0475 }, 3: { cx: 970, sx: .0458, y0: 335, sz: .0466 } };
  const built = {}, root = new T.Group(); root.visible = false; S.add(root);
  const sync = () => { tower.updateMatrixWorld(true); root.position.copy(tower.position); root.quaternion.copy(tower.quaternion); root.scale.copy(tower.scale) };
  const lin = c => new T.Color(c).convertSRGBToLinear();
  /* 室內沒有額外光源（加光源會讓全場 shader 重編），改用自發光把材質「照亮」 */
  const mat = (c, o = {}) => { const { glow = .2, ...r } = o, m = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, r)); m.emissive = lin(c).multiplyScalar(glow); return m };
  const MT = {};
  const getM = () => {
    if (MT.wall) return MT;
    Object.assign(MT, {
      floor: mat(0xd9d6d0, { roughness: .35 }), marble: mat(0xa9a39a, { roughness: .25 }), wood: mat(0xc9a06a, { roughness: .4 }), rubber: mat(0x3a3d42, { roughness: .9, glow: .3 }),
      turf: mat(0x4f9a46, { roughness: 1 }), wall: mat(0xe6e1d6, { roughness: .9 }), dark: mat(0x2b2d31, { roughness: .5, glow: .25 }), metal: mat(0x9aa0a6, { metalness: .6, roughness: .3 }),
      gold: mat(0xc9a24e, { metalness: .7, roughness: .3 }), red: mat(0xc8332b), blue: mat(0x3f8fd8), purple: mat(0xa45fd0), green: mat(0x8dc25a), sofa: mat(0x6b6f78, { roughness: .9 }),
      cream: mat(0xe9e0cf, { roughness: .9 }), screen: new T.MeshBasicMaterial({ color: 0x2c4a6e }), led: new T.MeshBasicMaterial({ color: 0xfff6e0 }),
      glass: fresnelGlass(new T.MeshStandardMaterial({ color: 0xcfe3ee, transparent: true, opacity: .14, roughness: .05, metalness: .2, depthWrite: false, side: T.DoubleSide }), { refl: .12, edge: .25 })
    }); return MT
  };
  function build(f) {
    const M = getM(), g = new T.Group(), Y = FLOOR[f], C = CONV[f], X = px => -(px - C.cx) * C.sx, Z = py => (C.z0 != null ? C.z0 : 12) - (py - C.y0) * C.sz;
    /* 以公設圖像素擺放：B(px0,py0,px1,py1,高,材質,離地) */
    const B = (a, b, c, d, h, m, y = 0) => { const x0 = X(a), x1 = X(c), z0 = Z(b), z1 = Z(d), o = new T.Mesh(new T.BoxGeometry(Math.max(.02, Math.abs(x1 - x0)), h, Math.max(.02, Math.abs(z1 - z0))), m); o.position.set((x0 + x1) / 2, Y + y + h / 2, (z0 + z1) / 2); g.add(o); return o };
    const Cy = (px, py, r, h, m, y = 0, seg = 16) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, seg), m); o.position.set(X(px), Y + y + h / 2, Z(py)); g.add(o); return o };
    const chairs = (px, py, n, R = .62) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, o = new T.Mesh(new T.BoxGeometry(.42, .45, .42), M.cream); o.position.set(X(px) + Math.cos(a) * R, Y + .225, Z(py) + Math.sin(a) * R); g.add(o) } };
    const lab = (t, px, py, h = 2.6, big) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const x = cv.getContext('2d'); x.fillStyle = big ? 'rgba(120,80,20,.9)' : 'rgba(20,22,26,.78)'; x.beginPath(); x.roundRect ? x.roundRect(4, 8, 504, 80, 40) : x.rect(4, 8, 504, 80); x.fill(); x.font = `600 ${big ? 40 : 44}px "Noto Sans TC",sans-serif`; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 256, 50);
      const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; const s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, transparent: true, sizeAttenuation: false })); s.scale.set(big ? .34 : .21, big ? .064 : .039, 1); s.position.set(X(px), Y + h, Z(py)); s.renderOrder = 9; g.add(s); return s };
    const WH = 3.2;
    if (f === 1) {
      /* 1F：大廳（③櫃台 ④貴賓交誼廳）→ 中間走道（左安全梯、右電梯廳＋⑤物流包裹）→ 背側 ⑧鋒 lounge ⑨藝術端景 ⑦電子信箱 ⑥觀景休憩 */
      B(810, 165, 985, 320, .06, M.marble, -.06); B(860, 320, 985, 420, .06, M.marble, -.06); B(680, 420, 985, 545, .06, M.wood, -.06); B(676, 160, 992, 550, .02, M.dark, -.1);
      B(806, 165, 812, 320, 4.5, M.wall); B(983, 165, 989, 320, 4.5, M.wall); B(810, 163, 985, 167, 4.2, M.glass, .2);
      B(812, 212, 845, 260, 1.1, M.wood); B(810, 210, 847, 262, .04, M.marble, 1.1);   // ③ 迎賓櫃台
      { const r = new T.Mesh(new T.TorusGeometry(2.6, .09, 8, 40), M.gold); r.rotation.x = Math.PI / 2; r.position.set(X(900), 6.5, Z(235)); g.add(r) }   // 大廳花瓣吊燈（示意）
      B(925, 240, 975, 255, .42, M.sofa); B(925, 280, 975, 295, .42, M.sofa); Cy(950, 268, .45, .45, M.marble);   // ④ 貴賓交誼廳
      B(770, 320, 860, 412, 3.4, M.dark);   // 安全梯（不開放）
      B(905, 315, 980, 330, 3.4, M.wall); B(905, 395, 980, 410, 3.4, M.wall); for (const px of [920, 955]) { B(px - 8, 329, px + 8, 331, 2.2, M.gold); B(px - 8, 394, px + 8, 396, 2.2, M.gold) }   // 電梯 4 部、兩排門對門
      B(940, 296, 985, 312, 2.0, M.metal);   // ⑤ 物流包裹櫃
      B(680, 543, 985, 547, 3.6, M.glass, .2); B(676, 420, 682, 545, 4.2, M.wall);
      for (const [px, py] of [[740, 455], [800, 455], [740, 510], [800, 510]]) { Cy(px, py, .45, .45, M.marble); B(px - 28, py - 6, px - 12, py + 6, .42, M.sofa); B(px + 12, py - 6, px + 28, py + 6, .42, M.sofa) }   // ⑧ 鋒 lounge
      B(700, 430, 860, 438, 2.2, M.wood);   // 書牆
      Cy(890, 470, 2.4, .1, M.marble, 0, 40); Cy(890, 470, 1.6, .35, M.dark, .1, 40); { const s = new T.Mesh(new T.TorusKnotGeometry(.55, .16, 64, 8), M.gold); s.position.set(X(890), 1.6, Z(470)); g.add(s) }   // ⑨ 藝術端景
      B(930, 505, 985, 520, 1.9, M.metal);   // ⑦ 電子信箱
      B(960, 440, 980, 485, .42, M.sofa); B(930, 450, 950, 475, .45, M.wood);   // ⑥ 觀景休憩（朝車道水瀑）
      for (const [t, px, py] of [['③ 迎賓櫃台', 830, 236], ['④ 貴賓交誼廳', 950, 268], ['⑤ 物流包裹', 962, 300], ['電梯 4 部', 942, 362], ['安全梯', 815, 366], ['⑧ 鋒 lounge', 770, 482], ['⑨ 藝術端景', 890, 470], ['⑦ 電子信箱', 958, 512], ['⑥ 觀景休憩', 960, 462]]) lab(t, px, py);
      lab('1F 公設・依官方公設圖示意', 830, 560, .3, 1);
    } else if (f === 2) {
      /* 地坪與外牆（背側整排落地窗） */
      B(555, 595, 1405, 815, .06, M.marble, -.06); B(1290, 598, 1400, 812, .02, M.turf); B(555, 735, 880, 815, .02, M.wood);
      B(555, 590, 1405, 597, WH, M.wall); B(550, 590, 557, 815, WH, M.wall); B(1403, 590, 1410, 815, WH, M.wall);
      B(555, 813, 1405, 817, WH - .4, M.glass, .2); for (let px = 580; px < 1400; px += 60) B(px, 812, px + 4, 818, WH, M.dark);
      /* ②③ 影音室：兩間，各一組 L 型沙發＋大螢幕 */
      for (const [a, b] of [[557, 638], [642, 720]]) { B(b, 600, b + 3, 700, WH, M.wall); B(a, 698, b, 702, WH, M.glass); B(a + 6, 604, b - 6, 607, 1.5, M.screen, .7); B(a + 10, 650, b - 10, 690, .42, M.sofa); B(a + 10, 680, b - 10, 692, .8, M.sofa); B(a + 30, 640, b - 30, 660, .38, M.wood) }
      /* ① KTV 電話亭 ×2（玻璃亭） */
      for (const [b, d] of [[605, 632], [636, 663]]) { B(728, b, 770, d, 2.3, M.glass); B(730, b + 2, 768, b + 4, 2.3, M.dark); B(740, b + 6, 760, d - 4, .45, M.red); B(732, d - 6, 766, d - 4, .5, M.screen, 1.2) }
      /* ④ 兒童保齡球：兩道球道＋球瓶＋回球機 */
      for (const [b, d] of [[745, 772], [785, 812]]) { B(575, b, 875, d, .05, M.wood); B(575, b - 2, 875, b, .12, M.dark); B(575, d, 875, d + 2, .12, M.dark); for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) Cy(585 + i * 4, (b + d) / 2 + (j - i / 2) * 4, .05, .38, M.cream, .05, 8) }
      B(820, 772, 875, 785, .55, M.dark); B(860, 740, 880, 815, 1.1, M.dark); lab('④ 兒童保齡球', 700, 778);
      /* ⑬ 吧台 */
      B(840, 618, 940, 640, 1.05, M.wood); B(838, 616, 942, 642, .04, M.marble, 1.05); for (let px = 852; px < 935; px += 20) Cy(px, 652, .2, .68, M.dark);
      /* ⑮ 動漫歡樂區：沙發與展示台 */
      B(860, 672, 960, 692, .42, M.sofa); B(980, 672, 1060, 692, .42, M.sofa); Cy(962, 660, .35, .9, M.gold); Cy(1000, 700, .45, .02, M.red, .02);
      /* ⑤ 親子歡樂空間：3 張圓桌 */
      for (const px of [920, 975, 1040]) { Cy(px, 778, .55, .72, M.cream); chairs(px, 778, 4) }
      /* ⑥ 投籃機 ⑦ 跳舞機 ⑧ 飛鏢機 */
      B(1082, 742, 1112, 805, .9, M.blue); B(1082, 800, 1112, 808, 2.4, M.dark); Cy(1097, 790, .22, .03, M.red, 2.1);
      B(1118, 755, 1158, 800, .15, M.purple); B(1120, 800, 1156, 808, 2.1, M.dark); B(1126, 798, 1150, 800, .7, M.screen, 1.3);
      B(1165, 795, 1225, 808, 2.2, M.dark); Cy(1195, 793, .28, .02, M.red, 1.6, 20);
      /* ⑪ 電競賽車：兩座模擬器 */
      for (const px of [1160, 1205]) { B(px, 610, px + 30, 650, .5, M.red); B(px, 645, px + 30, 655, 1.0, M.red); B(px - 2, 600, px + 32, 604, .8, M.screen, .9) }
      /* ⑨ 高爾夫揮桿（模擬器螢幕）⑩ 果嶺 */
      B(1292, 690, 1296, 800, 2.8, M.screen, .1); B(1330, 725, 1370, 760, .02, M.green, .02); Cy(1350, 640, 1.6, .02, M.green, .02, 28); Cy(1360, 630, .02, 1.4, M.metal); B(1360, 627, 1362, 633, .25, M.red, 1.15);
      /* ⑫ 洗手間 */
      B(1000, 575, 1110, 612, WH, M.wall);
      for (const [t, px, py] of [['② 影音室', 600, 650], ['③ 影音室', 682, 650], ['① KTV 電話亭', 749, 625], ['⑬ 吧台', 890, 630], ['⑮ 動漫歡樂區', 960, 682], ['⑤ 親子歡樂空間', 975, 778], ['⑥⑦⑧ 投籃・跳舞・飛鏢', 1150, 780], ['⑪ 電競賽車', 1195, 630], ['⑨ 高爾夫揮桿', 1345, 740], ['⑩ 推桿果嶺', 1345, 640], ['⑫ 洗手間', 1055, 593]]) lab(t, px, py);
      lab('2F 公設・依官方公設圖示意', 980, 850, .3, 1);
    } else {
      B(548, 560, 1400, 790, .06, M.marble, -.06); B(548, 590, 738, 690, .02, M.rubber); B(880, 640, 1100, 778, .02, M.rubber); B(1105, 625, 1272, 772, .02, M.wood);
      B(548, 556, 1400, 563, WH, M.wall); B(543, 556, 550, 790, WH, M.wall); B(1398, 556, 1405, 790, WH, M.wall);
      B(548, 788, 1400, 792, WH - .4, M.glass, .2); for (let px = 575; px < 1400; px += 60) B(px, 787, px + 4, 793, WH, M.dark);
      /* ① 吧台 */
      B(770, 566, 832, 582, 1.05, M.wood); B(768, 564, 834, 584, .04, M.marble, 1.05); B(740, 563, 830, 566, 2.2, M.dark, .2);
      /* ② 熱血重訓區：綜合訓練機、臥推椅、啞鈴架 */
      B(585, 612, 655, 650, 2.1, M.dark); B(600, 625, 640, 640, .45, M.red); B(560, 566, 640, 580, .8, M.metal); for (let px = 565; px < 640; px += 8) Cy(px, 573, .07, .12, M.dark, .8, 8); B(680, 600, 700, 690, .45, M.dark);
      /* ③ 拳擊擂台：藍色台面＋角柱＋三道圍繩 */
      B(552, 692, 662, 788, .6, M.blue); for (const [a, b] of [[552, 692], [662, 692], [552, 788], [662, 788]]) Cy(a, b, .07, 1.5, M.metal, .6, 8);
      for (const h of [.95, 1.3, 1.65]) { B(552, 691, 662, 693, .025, M.red, h); B(552, 787, 662, 789, .025, M.red, h); B(551, 692, 553, 788, .025, M.red, h); B(661, 692, 663, 788, .025, M.red, h) }
      Cy(712, 752, .18, 1.6, M.red, .2);   // 沙包
      /* 玻璃隔間（重訓／運動交流） */
      B(736, 590, 740, 785, WH, M.glass);
      /* ④ 運動交流區：兩張圓桌＋長凳 */
      for (const py of [665, 750]) { Cy(775, py, .5, .72, M.cream); chairs(775, py, 4) } B(722, 640, 732, 700, .45, M.wood);
      /* ⑤ 健身區：上排器材、下排跑步機 */
      for (let i = 0; i < 6; i++) { const px = 895 + i * 30; B(px, 655, px + 16, 680, 1.4, M.dark); B(px + 3, 668, px + 13, 676, .45, M.red) }
      for (let i = 0; i < 4; i++) { const px = 905 + i * 45; B(px, 720, px + 22, 770, .25, M.dark); B(px, 718, px + 22, 724, 1.3, M.dark); B(px + 2, 717, px + 20, 719, .3, M.screen, 1.1) }
      B(1085, 650, 1097, 720, .45, M.wood);
      /* ⑥ 兒童遊戲區：彎曲隧道、彈跳床、小桌椅、球 */
      for (let i = 0; i < 9; i++) { const t = i / 8, px = 1135 + t * 75, py = 720 - Math.sin(t * Math.PI) * 45; Cy(px, py, .38, .76, M.green, 0, 14) }
      Cy(1250, 640, .75, .35, M.purple, 0, 24); Cy(1250, 640, .6, .02, M.dark, .35, 24); Cy(1225, 748, .45, .45, M.cream); chairs(1225, 748, 3, .55);
      for (const [px, py, m] of [[1175, 660, M.red], [1210, 700, M.blue], [1195, 745, M.red], [1160, 760, M.purple]]) { const s = new T.Mesh(new T.SphereGeometry(.18, 10, 8), m); s.position.set(X(px), Y + .18, Z(py)); g.add(s) }
      /* ⑦ 洗手間、消防中繼機房（不開放） */
      B(1000, 548, 1110, 590, WH, M.wall); B(1282, 560, 1400, 768, WH, M.dark);
      for (const [t, px, py] of [['① 吧台', 800, 574], ['② 熱血重訓區', 640, 640], ['③ 拳擊擂台', 607, 740], ['④ 運動交流區', 790, 710], ['⑤ 健身區', 990, 700], ['⑥ 兒童遊戲區', 1190, 700], ['⑦ 洗手間', 1055, 570], ['消防中繼機房（不開放）', 1340, 660]]) lab(t, px, py);
      lab('3F 公設・依官方公設圖示意', 980, 825, .3, 1);
    }
    /* 天花燈（只有俯視時看得到燈點，增加室內感） */
    if (f > 1) for (let px = 600; px < 1380; px += 90) for (const py of f === 2 ? [650, 760] : [620, 730]) B(px, py, px + 12, py + 6, .03, M.led, WH - .05);
    g.traverse(o => { o.castShadow = false; o.receiveShadow = false; o.matrixAutoUpdate = true });
    return g;
  }
  return {
    FLOOR,
    show(f) {
      if (!f) { root.visible = false; return }
      sync(); if (!built[f]) { built[f] = build(f); root.add(built[f]) }
      for (const k in built) built[k].visible = +k === f; root.visible = true;
    },
    view(f) { if (f === 1) { const a = Math.max(.45, cam.aspect || 1), hf = Math.atan(Math.tan(cam.fov * Math.PI / 360) * a), D = Math.min(75, 17 / Math.tan(hf)); return { p: LW(5.5, D * .97, 1 - D * .3), t: LW(5.5, 0, 1) } } const y = FLOOR[f], a = Math.max(.45, cam.aspect || 1), hf = Math.atan(Math.tan(cam.fov * Math.PI / 360) * a), D = Math.min(85, 26 / Math.tan(hf)); return { p: LW(0, y + D * .97, -4.5 - D * .22), t: LW(0, y, -4.5) } }   /* 依螢幕比例拉遠，手機直式也看得到整排 */
  };
})();
