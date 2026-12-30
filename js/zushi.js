/* ---------- 艋舺清水巖祖師廟（康定路 81 號）與廟口。Sean 2026/12/25：「祖師廟周邊整修，現況及未來完工後樣子」 ----------
   2026/12/30 依 Sean 實景照升級周邊街景：長沙街二段低石牆、綠鐵皮小屋、轉角看板與變電箱、對面萬華區史展示中心；
   貴陽街二段拆除中鋼骨門架與塗鴉白浪板圍籬、Unmanned Store 老闆不在家（藍白雲朵綠樹護欄）、建德單車、115巷口紅磚騎樓老宅與巨型老榕樹、廟體北牆馬背山牆與古蹟解說牌。
   廟：座東朝西，三川殿、中庭、正殿與左右護龍，硬山屋頂、燕尾脊；後殿 1940 年燒毀未重建（維基百科、文化資產局）。位置與屋頂配置照國土測繪中心空拍圖，樓高用臺北市都發局 114 年模型。
   完工後（模擬）：保留廟埕打開模擬，但周圍不拆的建德單車、115巷紅磚老宅、萬華區史展示中心與廟體古蹟牌照常顯示。 */
const ZUSHI = (() => {
  const X = 2638.2, Z = -663.1, AZ = 9.5;
  /* 排除 CITYWH.N 素面方塊，避免與重建之祖師廟與實景街屋重疊閃爍 */
  const GX = [
    [2643, -676], [2634, -651], [2636, -664],
    [2582, -682], [2599, -680], [2618, -676], [2600.5, -657.2],
    [2625.1, -644.0], /* i:1515 建德單車＋115巷西角小麵店 */
    [2651.1, -640.9], /* i:1557 115巷口紅磚騎樓老宅＋老榕樹 */
    [2574.3, -658.1], /* i:1488 康定路×貴陽街口 胖妞妞 */
    [2583.3, -656.6], /* i:1508 Unmanned Store 老闆不在家 */
    [2592.6, -653.1]  /* i:1509 淺綠鐵皮牆＋圓招牌小店 */
  ];
  const T2 = 2027.7, T3 = 2028.9; let ph = 1, base = 1;
  const phase = p => { ph = p; mode = p === 3 ? 1 : 0; now.visible = p < 2; pre.visible = p === 0; dem.visible = p === 1; clr.visible = p === 2; fut.visible = p === 3 };
  const year = Y => { const p = Y === null ? 1 : Y >= T3 ? 3 : Y >= T2 ? 2 : Y < 2026.96 ? 0 : 1; if (p === base) return false; base = p; phase(p); return true };
  const alt = {
    names: ['現況（拆除中）', '完工後（模擬）'],
    get: () => mode,
    set(v) { phase(v ? 3 : base === 3 ? 1 : base) },
    note: () => ph === 2
      ? '推估：廟口店面約 2027 年秋天拆完。廟方沒有公布時程'
      : ph === 0
        ? '2026 年 12 月開拆以前，廟口被店家圍住；牛肉麵店的樣子是示意'
        : mode
          ? '模擬：廟口店面拆除、廟埕打開，周圍保留建德單車、115巷榕樹老宅與長沙街對面萬華區史展示中心；範圍、鋪面、樹都是推估'
          : '2026 年 12 月底實景：貴陽街側店面拆除剩鋼骨門架與塗鴉白浪板圍籬，老闆不在家前設藍白雲朵護欄；旁為建德單車、115巷紅磚榕樹老宅，北側對面為萬華區史展示中心'
  };
  const old = (x, z) => GX.some(p => Math.hypot(x - p[0], z - p[1]) < 3.6);
  const SHOP = [
    [5.1, '#6d5148', 2578.5, -686.9, 2590.6, -686, 2588.8, -675.7, 2573.5, -678.3, 2574.1, -683.4],
    [5.45, '#a9b08e', 2590.4, -685.9, 2609.1, -684.5, 2607.2, -673, 2597.7, -673.8, 2588.7, -675.6],
    [3.18, '#8b8a80', 2582.5, -669.8, 2605.3, -665.6, 2603.8, -656.9, 2580.8, -661.2],
    [3.18, '#8f8d84', 2601.4, -644.7, 2605, -664.1, 2608.6, -663.4, 2605, -644.1],
    [3.18, '#7f8d86', 2611.5, -643, 2615.1, -662.1, 2619, -661.2, 2615.1, -642.3]
  ];
  const GONE = [2605.2, -644.1, 2608.8, -663.3, 2615, -662, 2611.4, -643.1];
  const SQ = [2574.6, -684, 2578.5, -687, 2616, -684.6, 2620.6, -661.6, 2616.4, -642.4, 2601.6, -644.9, 2603.8, -657.2, 2582.8, -660.9, 2582.4, -670.2, 2572.8, -671.6];

  const FP_JIANDE = [2616.7, -649.2, 2615.3, -642.2, 2633.7, -638.9, 2634.8, -645.8];
  const FP_115 = [2648.5, -646.5, 2647.8, -643.5, 2640, -644.9, 2638.7, -638, 2647.3, -636.5, 2648.5, -642.8, 2655.9, -641.2, 2654.8, -635.1, 2659.6, -634.3, 2660.7, -641.1, 2655.7, -642, 2656.2, -645];
  const FP_115_SW = [2638.7, -638, 2647.3, -636.5, 2648.5, -642.8, 2640, -644.9];
  const FP_1488 = [2568.5, -665.2, 2566.6, -655.4, 2570.5, -649.7, 2577.2, -648.5, 2579.7, -662.3, 2578.8, -662.5, 2578.9, -663.4];
  const FP_1508 = [2583.4, -661.5, 2583.3, -660.7, 2580.2, -661.2, 2577.7, -648.4, 2586.5, -646.9, 2588.5, -660.6];
  const FP_1509 = [2589.8, -660.4, 2589.4, -658.3, 2588.5, -658.4, 2586.5, -647.3, 2587.7, -647, 2588.1, -649.5, 2596.3, -648, 2596.9, -652.2, 2600.9, -651.4, 2602.1, -658.1];

  const now = new T.Group(), fut = new T.Group(), pre = new T.Group(), dem = new T.Group(), clr = new T.Group(), perm = new T.Group();
  let mode = 0; fut.visible = pre.visible = clr.visible = false;

  const mkTex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); draw(g, w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  };
  const mkMat = (tex, opt = {}) => {
    const m = new T.MeshStandardMaterial(Object.assign({ map: tex, roughness: .82, metalness: .04 }, opt));
    dimN(m, opt.dim !== undefined ? opt.dim : .85);
    return m;
  };
  const addBoard = (grp, x, y, z, w, h, d, nx, nz, frontMat, backCol = 0x565450, pitch = 0) => {
    const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L;
    const bodyM = new T.MeshStandardMaterial({ color: backCol, roughness: .85 }); dimN(bodyM, .75);
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), [bodyM, bodyM, bodyM, bodyM, frontMat, bodyM]);
    m.position.set(x, y, z); m.rotation.y = Math.atan2(nx, nz);
    if (pitch) m.rotation.x = pitch;
    m.castShadow = m.receiveShadow = true; grp.add(m); return m;
  };
  const edgeDir = (x0, z0, x1, z1, outX, outZ) => {
    const L = Math.hypot(x1 - x0, z1 - z0) || 1, ux = (x1 - x0) / L, uz = (z1 - z0) / L;
    const s = (-uz * outX + ux * outZ) < 0 ? -1 : 1;
    return { x0, z0, x1, z1, L, ux, uz, nx: -uz * s, nz: ux * s, mx: (x0 + x1) / 2, mz: (z0 + z1) / 2 };
  };
  const onEdge = (grp, e, t, y, w, h, d, off, frontMat, backCol = 0x565450, pitch = 0) =>
    addBoard(grp, e.x0 + e.ux * t + e.nx * (off + d / 2), y, e.z0 + e.uz * t + e.nz * (off + d / 2), w, h, d, e.nx, e.nz, frontMat, backCol, pitch);

  const texBrick = () => mkTex(256, 128, (g, W, H) => {
    g.fillStyle = '#92452f'; g.fillRect(0, 0, W, H);
    let sd = 115; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const cols = ['#a84f34', '#8e402c', '#b35c3e', '#7c3928', '#9c4c34'];
    for (let r = 0; r < 10; r++) {
      const y = r * 13, off = (r & 1) ? 16 : 0;
      for (let x = -16; x < W + 16; x += 32) {
        g.fillStyle = cols[(rn() * cols.length) | 0];
        g.fillRect(x + off + 1, y + 1, 29, 10);
      }
      g.fillStyle = 'rgba(72,62,52,.42)'; g.fillRect(0, y + 11, W, 2);
    }
    g.fillStyle = 'rgba(42,36,30,.24)'; g.fillRect(0, H - 16, W, 16);
  });
  const texPlaque = () => mkTex(256, 360, (g, W) => {
    g.fillStyle = '#47433e'; g.fillRect(0, 0, W, 360);
    g.strokeStyle = '#c88038'; g.lineWidth = 6; g.strokeRect(10, 10, W - 20, 340);
    g.fillStyle = '#d97a2c'; g.font = 'bold 20px "Noto Sans TC",sans-serif'; g.fillText('Wanhua District', 26, 44);
    g.fillStyle = '#d46c24'; g.fillRect(26, 54, 48, 48);
    g.fillStyle = '#2d2622'; g.beginPath(); g.arc(50, 78, 18, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e08b3c'; g.font = 'bold 40px "Noto Serif TC",serif'; g.fillText('清水巖', 84, 92);
    g.font = 'bold 14px sans-serif'; g.fillStyle = '#e3b27d'; g.fillText('Qingshui Temple, Mengjia', 86, 114);
    g.fillStyle = '#c8bfb2'; g.font = '12px "Noto Sans TC",sans-serif';
    ['【等級】第三級', '【類別】祠廟', '【位置】臺北市萬華區康定路八十一號', '【創建】清乾隆五十二年（1787）'].forEach((t, i) => g.fillText(t, 26, 144 + i * 17));
    g.fillStyle = '#b4aa9c'; for (let i = 0; i < 9; i++) g.fillRect(26, 224 + i * 12, W - 52 - (i % 3) * 18, 5);
  });
  const texMuseum = () => mkTex(1024, 340, (g, W, H) => {
    g.fillStyle = '#f2efe7'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#6f6c64'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4);
    g.fillStyle = '#2b2a28'; g.font = 'bold 94px "Noto Sans TC",sans-serif'; g.fillText('萬華', 36, 108);
    g.font = 'bold 30px "Noto Sans TC",sans-serif'; g.fillText('區史展示中心', 38, 152);
    g.font = 'bold 44px sans-serif'; g.fillText('Wanhua', 36, 200);
    g.font = 'bold 42px sans-serif'; g.fillText('History Exhibition Center', 278, 66);
    g.fillStyle = '#dcebf5'; g.fillRect(278, 86, 706, 134);
    g.fillStyle = '#8cc248'; g.beginPath(); g.moveTo(740, 220); g.quadraticCurveTo(830, 120, 984, 86); g.lineTo(984, 220); g.closePath(); g.fill();
    g.strokeStyle = '#2f5f24'; g.lineWidth = 3;
    const ship = (x, y, s) => {
      g.fillStyle = '#8a623c'; g.beginPath(); g.moveTo(x - 42 * s, y); g.lineTo(x + 42 * s, y); g.lineTo(x + 28 * s, y + 26 * s); g.lineTo(x - 28 * s, y + 26 * s); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#a87c4a'; g.fillRect(x - 10 * s, y - 52 * s, 32 * s, 46 * s); g.strokeRect(x - 10 * s, y - 52 * s, 32 * s, 46 * s);
    };
    ship(405, 162, 1.05); ship(560, 132, .65); ship(700, 168, .82);
    g.fillStyle = '#ffffff'; g.fillRect(895, 100, 56, 92); g.strokeRect(895, 100, 56, 92);
    g.fillStyle = '#2b2a28'; g.font = 'bold 28px "Noto Sans TC",sans-serif'; g.fillText('艋', 909, 138); g.fillText('舺', 909, 174);
    g.fillStyle = '#6f6960'; g.fillRect(36, 224, 198, 96); g.strokeStyle = '#2d2b27'; g.strokeRect(36, 224, 198, 96);
    g.fillStyle = '#a39988'; g.fillRect(50, 240, 170, 64);
    ['#54483e', '#6f5c4c', '#4a5d66', '#8d8476'].forEach((c, i) => {
      const x = 278 + i * 178; g.fillStyle = c; g.fillRect(x, 232, 168, 86); g.strokeRect(x, 232, 168, 86);
      g.fillStyle = '#cce374'; g.beginPath(); g.ellipse(x + 42 + i * 26, 276, 13, 18, .2, 0, Math.PI * 2); g.fill();
    });
  });
  const texJiande = () => mkTex(512, 148, (g, W, H) => {
    g.fillStyle = '#f2bf24'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#c4221c'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
    g.fillStyle = '#c91f1a'; g.font = '900 96px "Noto Sans TC","PingFang TC",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('建德單車', W / 2, H / 2 + 4);
  });
  const texJiandeSub = () => mkTex(512, 88, (g, W, H) => {
    g.fillStyle = '#cb281c'; g.fillRect(0, 0, W, H);
    g.lineWidth = 6; g.strokeStyle = '#1b1a18'; g.font = '900 50px "Noto Sans TC",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.strokeText('單車修理 零件銷售', W / 2, H / 2 + 2);
    g.fillStyle = '#f7d83e'; g.fillText('單車修理 零件銷售', W / 2, H / 2 + 2);
  });
  const texUnmanned = () => mkTex(512, 172, (g, W, H) => {
    g.fillStyle = '#25272b'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#e8e8e6'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
    g.fillStyle = '#3b3e44'; for (let i = 0; i < 6; i++) { g.fillRect(10, 20 + i * 24, 24, 10); g.fillRect(W - 34, 20 + i * 24, 24, 10); }
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 46px sans-serif'; g.fillText('Unmanned Store', W / 2, 54);
    g.font = 'bold 34px sans-serif'; g.fillText('무인 정직 상점', W / 2, 104);
    g.fillStyle = '#f0efe9'; g.fillRect(W / 2 - 74, 128, 148, 30);
    g.fillStyle = '#1d1e20'; g.font = 'bold 20px "Noto Sans TC",sans-serif'; g.fillText('老闆不在家', W / 2, 144);
  });
  const texGraffitiFence = () => mkTex(512, 192, (g, W, H) => {
    g.fillStyle = '#dfddd4'; g.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 12) { g.fillStyle = x % 24 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.18)'; g.fillRect(x, 0, 6, H); }
    g.lineWidth = 9; g.strokeStyle = '#1e2022'; g.fillStyle = '#eae8e2'; g.font = '900 102px Impact,sans-serif';
    g.strokeText('WHD', 24, 128); g.fillText('WHD', 24, 128);
    g.fillStyle = '#b43e25'; g.fillRect(236, 76, 56, 68);
    g.strokeStyle = '#1c1d20'; g.fillStyle = '#f5f4ef'; g.strokeText('BIKE', 298, 134); g.fillText('BIKE', 298, 134);
    g.fillStyle = '#8b2f24'; g.fillRect(464, 106, 28, 42);
    g.fillStyle = 'rgba(65,58,48,.18)'; g.fillRect(0, H - 18, W, 18);
  });
  const texCloudBarrier = () => mkTex(256, 128, (g, W) => {
    g.fillStyle = 'rgba(30,90,46,.32)'; g.fillRect(0, 0, W, 62);
    g.strokeStyle = '#2d9e48'; g.lineWidth = 3;
    for (let x = 0; x < W; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 62); g.stroke(); }
    for (let y = 0; y < 62; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = '#1f70bd'; g.fillRect(0, 62, W, 66);
    g.fillStyle = '#5eb6e8'; g.fillRect(0, 66, W, 44);
    g.fillStyle = '#ffffff';
    for (const [cx, cy, r] of [[42, 82, 16], [58, 78, 18], [74, 84, 14], [176, 86, 16], [194, 80, 18], [210, 86, 14]]) { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#389e3c';
    for (const tx of [28, 128, 224]) { g.beginPath(); g.arc(tx, 98, 20, 0, Math.PI * 2); g.fill(); g.fillStyle = '#6c4d2e'; g.fillRect(tx - 3, 108, 6, 18); g.fillStyle = '#389e3c'; }
    g.strokeStyle = '#e8c426'; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 26); g.lineTo(W, 40); g.stroke();
    g.strokeStyle = '#cf3024'; g.setLineDash([16, 18]); g.beginPath(); g.moveTo(0, 26); g.lineTo(W, 40); g.stroke();
  });
  const texBlueTarp = () => mkTex(128, 128, (g, W, H) => { for (let x = 0; x < W; x += 16) { g.fillStyle = (x / 16) % 2 ? '#eef3f6' : '#2d7ab8'; g.fillRect(x, 0, 16, H); } });
  const texStreet115 = () => mkTex(256, 140, (g, W, H) => {
    g.fillStyle = '#0e6a4b'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#f2f2ee'; g.lineWidth = 7; g.strokeRect(6, 6, W - 12, H - 12);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 34px "Noto Sans TC",sans-serif'; g.fillText('貴陽街二段', W / 2, 38);
    g.font = 'bold 46px "Noto Sans TC",sans-serif'; g.fillText('115巷', W / 2, 86);
    g.font = 'bold 18px sans-serif'; g.fillText('Lane 115, Guiyang St. Sec.2', W / 2, 120);
  });
  const texGraffitiDoor = () => mkTex(256, 256, (g, W, H) => {
    g.fillStyle = '#2f3d32'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 10) { g.fillStyle = y % 20 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.06)'; g.fillRect(0, y, W, 5); }
    g.lineWidth = 8; g.strokeStyle = '#191a1b'; g.fillStyle = '#d4d6d2'; g.font = '900 84px Impact,sans-serif';
    g.strokeText('SLA', 22, 130); g.fillText('SLA', 22, 130);
    g.strokeText('EVO', 26, 212); g.fillText('EVO', 26, 212);
  });
  const texWoodGreen = () => mkTex(256, 128, (g, W, H) => {
    g.fillStyle = '#3f5f4d'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 12) { g.fillStyle = y % 24 ? '#355041' : '#4a6e59'; g.fillRect(0, y, W, 10); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, y + 10, W, 2); }
  });
  const texCornerBill = () => mkTex(512, 176, (g, W, H) => {
    g.fillStyle = '#d9ddd6'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#92b886'; g.fillRect(0, 0, 210, H);
    g.fillStyle = '#2c3034'; g.fillRect(216, 0, 296, H);
    g.fillStyle = '#eef2ea'; g.font = 'bold 34px "Noto Sans TC",sans-serif'; g.fillText('艋舺老街', 26, 76);
    g.fillStyle = '#cdd3cc'; g.font = 'bold 28px "Noto Sans TC",sans-serif'; g.fillText('清水巖周邊', 240, 86);
    g.strokeStyle = '#5f615d'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
  });
  const texVertSign = (txt, bg, fg) => mkTex(96, 320, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#6d4a26'; g.lineWidth = 5; g.strokeRect(3, 3, W - 6, H - 6);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = txt.length, step = (H - 36) / n;
    g.font = `900 ${Math.min(62, Math.floor(step * .82))}px "Noto Sans TC",sans-serif`;
    [...txt].forEach((ch, i) => g.fillText(ch, W / 2, 22 + step * (i + .5)));
  });
  const texNoodle = () => mkTex(256, 128, (g, W, H) => {
    g.fillStyle = '#efe6da'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#b4483a'; g.lineWidth = 6; g.strokeRect(4, 4, W - 8, H - 8);
    g.fillStyle = '#b4483a'; g.font = 'bold 54px "Noto Sans TC",sans-serif'; g.fillText('115', 22, 68);
    g.fillStyle = '#8b4e2a'; g.beginPath(); g.ellipse(178, 72, 46, 26, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d9b25f'; g.beginPath(); g.ellipse(178, 66, 38, 16, 0, 0, Math.PI * 2); g.fill();
  });
  const texNoPark = () => mkTex(128, 128, g => {
    g.clearRect(0, 0, 128, 128);
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#c82b24'; g.lineWidth = 14; g.beginPath(); g.arc(64, 64, 48, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(28, 28); g.lineTo(100, 100); g.stroke();
  });
  const texRoundLogo = () => mkTex(128, 128, g => {
    g.fillStyle = '#f2f0ea'; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2d2b29'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#2d2b29'; g.beginPath(); g.arc(46, 56, 7, 0, Math.PI * 2); g.arc(82, 56, 7, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(64, 72, 18, 0.2, Math.PI - 0.2); g.stroke();
  });
  function gable(K, cu, cv, y, a, b, H, c, cd, wall, along, tk = 1, hk = tk < 1 ? tk * .65 : 1) {
    const P = (s, y1, t) => along ? [cu + s, y1, cv + t] : [cu + t, y1, cv + s], N = Math.max(4, Math.round(a * 2 / .9)), lift = s => H * .16 * Math.pow(Math.abs(s) / a, 3), hy = t => { const k = Math.abs(t) / b; return y + H * (1 - k) * (1 - .22 * k) };
    for (let i = 0; i < N; i++) {
      const s0 = -a + 2 * a * i / N, s1 = -a + 2 * a * (i + 1) / N;
      for (const g of [-1, 1]) for (const [p, q] of [[1, .5], [.5, 0]]) {
        const A = P(s0, hy(p * b) + lift(s0) * (1 - p * .5), g * p * b), B = P(s1, hy(p * b) + lift(s1) * (1 - p * .5), g * p * b), D = P(s1, hy(q * b) + lift(s1) * (1 - q * .5), g * q * b), E = P(s0, hy(q * b) + lift(s0) * (1 - q * .5), g * q * b), n = along ? [0, 1, g * .5] : [g * .5, 1, 0], w = i % 2 ? c : cd;
        K.tri(A, B, D, w, n); K.tri(A, D, E, w, n);
      }
    }
    for (const s of [-1, 1]) { const w = s * (a - .5), n = along ? [s, 0, 0] : [0, 0, s]; K.tri(P(w, y - .05, -b * .96), P(w, y - .05, b * .96), P(w, y + H * .98, 0), wall, n) }
    const M = 14;
    for (let i = 0; i < M; i++) { const s = -a + 2 * a * (i + .5) / M, L = 2 * a / M + .05; along ? K.box(cu + s, cv, y + H + lift(s) - .1, L, .42 * tk, .75 * tk, RD) : K.box(cu, cv + s, y + H + lift(s) - .1, .42, L, .75, RD) }
    for (const s of [-1, 1]) { const p = P(s * a, y + H * 1.16 + .1 * tk, 0), q = P(s * a, y + H * 1.16 + .75 * tk, 0); for (const d of [-.35 * tk, .35 * tk]) { const r = P(s * (a + 1.7 * hk), y + H * 1.16 + 1.7 * hk, d), m = along ? [0, 0, Math.sign(d)] : [Math.sign(d), 0, 0]; K.tri(p, q, r, RD, m); K.tri(p, q, r, RD, m.map(v => -v)) } }
  }
  let RD;

  function gate(ll) {
    const C = TPELM.C, K = TPELM.kit(...ll, AZ), V = -68.9, ST = C('#b4afa5'), S2 = C('#9d988f'), GO = C('#c9972f'), G2 = C('#8f5f1f'), RT = C('#b0563c'), R2 = C('#8f3f2b'), DR = C('#7a2a20'), BL = C('#2c5f9e'), GR = C('#3f8f5a'), YL = C('#d8b13f'), rd = RD;
    for (const u of [-4.05, -2.15, 2.15, 4.05]) { const o = Math.abs(u) > 3, h = o ? 3.7 : 4.4; K.box(u, V, .16, .78, .78, .42, S2); K.box(u, V, .5, o ? .44 : .5, o ? .44 : .5, h - .34, ST); for (let k = 0; k < 9; k++) for (const s of [-1, 1]) K.box(u, V + s * (o ? .225 : .255), 1.05 + k * .24, .13, .02, .15, GO) }
    K.box(0, V, 3.35, 3.85, .42, 1, ST); for (const s of [-1, 1]) { K.box(s * 3.1, V, 3, 1.5, .24, .16, GO); K.box(s * 3.1, V, 3.62, 1.6, .36, .3, ST); for (const [d, h] of [[.5, .3], [.95, .18]]) K.box(s * (2.15 - d + .1), V, 3.35 - h, .5, .2, h, GO) }
    for (const [c, w, y, n] of [[0, 5.2, 4.42, 6], [-3.55, 2.6, 3.92, 3], [3.55, 2.6, 3.92, 3]]) { K.box(c, V, y, w, .5, .22, G2); K.box(c, V, y + .22, w + .3, .95, .2, DR); K.box(c, V, y + .42, w + .5, 1.35, .16, GO); for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const u = c - w / 2 + w * (k + .5) / n; K.box(u, V + s * .62, y - .16, .2, .2, .42, GO); K.box(u, V + s * .36, y + .1, .14, .5, .16, GO) } }
    RD = BL; gable(K, -3.95, V, 4.5, 1.75, 1.15, .8, RT, R2, GR, true, .55); gable(K, 3.95, V, 4.5, 1.75, 1.15, .8, RT, R2, GR, true, .55); gable(K, 0, V, 5.02, 3.15, 1.35, 1, RT, R2, GR, true, .75); RD = rd;
    for (const [c, a, b, y, H] of [[0, 3, 1.35, 5.02, 1], [-3.95, 1.65, 1.15, 4.5, .8], [3.95, 1.65, 1.15, 4.5, .8]]) { const n = Math.round(a * 2 / .34); for (let i = 0; i <= n; i++) { const u = c - a + 2 * a * i / n; for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const t = (k + .5) / 4; K.box(u, V + s * b * t, y + H * (1 - t) * (1 - .22 * t) + .02, .13, b / 4 + .03, .09, k & 1 ? R2 : RT) } K.box(u, V - b, y - .04, .16, .06, .16, R2); K.box(u, V + b, y - .04, .16, .06, .16, R2) } }
    for (const s of [-1, 1]) { for (let k = 0; k < 11; k++) { const t = k / 10, u = s * (.65 + t * 1.9), y = 6.55 + Math.sin(t * 9) * .13 + t * .1; K.box(u, V, y, .24, .22 - t * .08, .28 - t * .1, [BL, GR, BL, YL][k % 4]); if (k % 2) K.box(u, V, y + .26, .07, .06, .16, DR) } K.box(s * .6, V, 6.78, .3, .26, .28, BL); K.box(s * .5, V, 7.02, .1, .3, .16, YL); for (let k = 0; k < 4; k++) { K.box(s * (2.9 + k * .18), V, 6.1 + k * .16, .2, .2, .3, [YL, GR, DR, BL][k]); K.box(s * (5.1 + k * .15), V, 5.35 + k * .13, .17, .17, .26, [GR, YL, DR, YL][k]) } }
    K.box(0, V, 6.45, .3, .24, .4, DR); K.box(0, V, 6.85, .42, .3, .4, C('#d0452f')); for (const [u, y] of [[0, 7.3], [-.28, 7.18], [.28, 7.18]]) K.box(u, V, y, .1, .1, .26, YL);
    { const u = 3.45, v = V + 2.7, D1 = C('#5d6365'), D2 = C('#4c5254'), D3 = C('#6d7375'); K.box(u, v, .16, 1.5, .95, .26, D3); K.box(u, v, .42, 1.25, .75, .24, D1); K.box(u, v, .66, 1.05, .55, .16, D3); K.box(u, v, .82, .92, .36, 1.35, D2); K.box(u, v, 2.17, 1.08, .5, .14, D1); K.box(u, v, 2.31, .8, .36, .12, D3); for (let i = 0; i < 5; i++) K.box(u - .3 + i * .15, v + .185, 1, .05, .02, .98, C('#8f9698')) }
    const [o0, , o2] = K.W(0, 0, 0), [q0, , q2] = K.W(1, 0, 0), ux = q0 - o0, uz = q2 - o2, fit = p => { for (let i = 0; i < p.length; i += 3) { const u = (p[i] - o0) * ux + (p[i + 2] - o2) * uz, d = .35 - .12 * u; p[i] += ux * d; p[i + 2] += uz * d } return p }; fit(K.o.pos);
    const m = TPELM.glowMat(K, (a, y, v, c) => y > 3.3 && y < 5.1 && v < V + 1.6 ? .5 : 0, 0xffc070); m.material.side = T.DoubleSide; m.castShadow = m.receiveShadow = true;
    for (const [t, s] of [['艋舺清水巖祖師廟', -1], ['清水祖師', 1]]) {
      const c = document.createElement('canvas'); c.width = 1024; c.height = 240; const g = c.getContext('2d'); g.fillStyle = '#b4afa5'; g.fillRect(0, 0, 1024, 240); g.fillStyle = '#b98a22'; g.font = '700 ' + (t.length > 5 ? 104 : 116) + 'px "Noto Serif TC","Songti TC","PMingLiU",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = t.length, w = t.length > 5 ? 116 : 190; [...t].forEach((k, i) => g.fillText(k, 512 + (n - 1) / 2 * w - i * w, 124));
      const x = new T.CanvasTexture(c); x.anisotropy = 4; x.encoding = T.sRGBEncoding; const mt = new T.MeshStandardMaterial({ map: x, roughness: .8 }); dimN(mt, .9); const G = new T.BufferGeometry(), P = [], v = V + s * .222, uu = s < 0 ? 1.85 : -1.85;
      for (const [a, y] of [[uu, 3.42], [-uu, 3.42], [-uu, 4.28], [uu, 4.28]]) P.push(...fit(K.W(a, y, v))); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); G.setIndex([0, 1, 2, 0, 2, 3]); G.computeVertexNormals(); S.add(new T.Mesh(G, mt));
    }
  }

  function build() {
    const C = TPELM.C, ll = [25.0342874 - Z / 111320, 121.4766518 + X / 100890], K = TPELM.kit(...ll, AZ);
    const R1 = C('#b5563a'), R2 = C('#9a452f'), BR = C('#8d4a37'), BR2 = C('#a65339'), ST = C('#b9b3a6'), ST2 = C('#8e8980'), WD = C('#5a2f22'), DR = C('#7d1f1a'), GO = C('#c79a4a'), FL = C('#a7a297'), WL = C('#dad6cc'), GRR = C('#3c6e58');
    RD = C('#a8412c');

    /* 祖師廟本體 */
    K.box(0, -.5, 0, 34, 41, .3, FL);
    K.box(13, 4, .3, 7.6, 39, 3.3, BR2);
    K.box(13, -15.6, .3, 7.8, .35, 3.3, WL);
    K.box(13, -15.82, 1.45, 2.0, .14, 1.5, WD);
    K.box(16.82, -11.5, .3, .14, 8.2, 3.3, WL);
    for (let k = -1; k <= 1; k++) K.box(16.92, -11.5 + k * 2.2, 1.45, .1, 1.1, 1.45, C('#4a433d'));
    K.box(16.82, -2.5, .3, .18, 9.6, 3.3, BR2);
    K.box(16.95, 1, 1.35, .12, 1.4, 1.6, WD);
    gable(K, 13, 4, 3.4, 20, 4.3, 2.2, R1, R2, BR2, false);
    K.box(16.88, -15.6, 3.35, .28, .6, 2.1, GRR);
    K.box(-11.6, -1.5, .3, 7, 32, 3.3, BR);
    gable(K, -11.6, -1.5, 3.4, 16.5, 4, 2.2, R1, R2, WL, false);
    K.box(0, -12, .3, 15.4, 5.6, 4, WD); K.box(0, -14.85, .3, 15.4, .25, 1.4, ST);
    for (const u of [-5.2, 0, 5.2]) { K.box(u, -14.95, .3, 2.2, .3, 3, DR); for (const d of [-.95, .95]) K.box(u + d, -15.1, 1.6, .5, .1, .5, GO) }
    for (const u of [-7.4, -2.6, 2.6, 7.4]) K.box(u, -16.6, .3, .55, .55, 4.1, ST);
    K.box(0, -15.7, 3.7, 15.6, 2.2, .5, GO); K.box(0, -16.6, 4, 15.6, .3, .5, DR);
    gable(K, 0, -13, 4.5, 8.3, 4.9, 2.8, R1, R2, WL, true);
    for (const s of [-1, 1]) { K.box(s * 6.4, -4.6, .3, 2.4, 7.4, 3, WD); K.box(s * 6.3, -4.6, 3.3, 3.2, 7.6, .35, R2) }
    K.box(0, 7.6, .3, 15.4, 13.6, 4.6, BR);
    for (const u of [-5.6, -1.9, 1.9, 5.6]) K.box(u, -.2, .3, .6, .6, 4.6, ST);
    K.box(0, .7, .3, 13, .2, 3.8, DR); K.box(0, .1, 4.3, 15.4, .3, .6, GO);
    gable(K, 0, 7.4, 4.9, 8.6, 8.8, 4.2, R1, R2, WL, true);
    const gT = TPELM.glowMat(K, (u, y, v) => v < -14 && v > -17.5 && Math.abs(u) < 8.5 && y < 4.6 ? .75 : v > -9 && v < 1.2 && Math.abs(u) < 8 && y < 4.9 ? .5 : 0, 0xffb060);
    gT.material.side = T.DoubleSide; gT.castShadow = gT.receiveShadow = true;

    // 清水巖古蹟解說牌
    {
      const pMat = mkMat(texPlaque(), { roughness: .55, metalness: .3 });
      const wp = K.W(10.6, 1.75, -15.86), q = K.W(10.6, 1.75, -16.86);
      addBoard(perm, wp[0], wp[1], wp[2], .95, 1.32, .08, q[0] - wp[0], q[2] - wp[2], pMat, 0x3a3632);
    }

    const pr = (Q, f, a, b, c) => { const r = y => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([Z - f[i + 1], y, f[i] - X]); return o }; Q.loft([r(a), r(b)], c, true) };
    const at = (Q, x, z, y, w, d, h, c) => Q.box(Z - z, x - X, y, d, w, h, c);
    const A = TPELM.kit(...ll, 0), F = TPELM.kit(...ll, 0), P0 = TPELM.kit(...ll, 0), D0 = TPELM.kit(...ll, 0), E0 = TPELM.kit(...ll, 0), PM = TPELM.kit(...ll, 0);
    const WS = [C('#cfc6b6'), C('#c2bdb2'), C('#b7b3a9')], GD = C('#4b5057'), SG = [C('#b8332b'), C('#d9b23c'), C('#2f6f8f'), C('#e3e0d8')];
    const DK = C('#26282c'), DKB = C('#173a5e'), IRON = C('#3a3632'), MTW = C('#c7cac6'), MTG = C('#7f9d7d'), TRK = C('#685645');
    const blob = (Q, x, y, z, r, c) => {
      const n = 10, q = [[-.75, .55], [-.2, 1], [.35, .9], [.8, .5], [1, .05]].map(([h, k]) =>
        Array.from({ length: n }, (_, i) => {
          const a = i / n * 2 * Math.PI, d = r * k * (1 + .15 * Math.sin(i * 2.7 + h * 9 + x));
          return [Z - z + Math.sin(a) * d, y + h * r * .82, x - X + Math.cos(a) * d];
        })
      );
      Q.loft(q, c, true);
    };

    /* 1. 廟口北側既有店家（now） */
    {
      const [h, rc, ...f] = SHOP[0];
      pr(A, f, 0, h, C('#c7c4bc')); pr(A, JNF.scale(f, 1.03), h, h + .25, C(rc));
      const eN = edgeDir(2578.5, -686.9, 2590.6, -686.0, 0, -1);
      JNF.obox(A.o, eN.mx + eN.nx * .25, 1.5, eN.mz + eN.nz * .25, eN.ux, eN.uz, eN.L - .8, 2.8, .3, DK);
      JNF.obox(A.o, eN.mx + eN.nx * .9, 2.95, eN.mz + eN.nz * .9, eN.ux, eN.uz, eN.L + .2, .16, 1.4, C('#5d6268'));
      onEdge(now, eN, eN.L * .48, 4.15, eN.L * .88, 2.15, .14, .18, mkMat(texCornerBill()), 0x4b4e52);
      onEdge(now, eN, eN.L * .14, 3.6, .85, 2.8, .18, .9, mkMat(texVertSign('清粥小菜', '#ebe1c4', '#a83424')), 0x5c5346);
      const eW = edgeDir(2573.5, -678.3, 2578.5, -686.9, -1, 0);
      for (const [t, c] of [[.25, '#c43a2e'], [.55, '#2b7a4b'], [.82, '#e3e0d6']]) onEdge(now, eW, eW.L * t, 3.7, 1.5, 2.2, .16, .45, new T.MeshStandardMaterial({ color: c, roughness: .7 }), 0x484846);
      at(A, 2583.8, -687.7, 0, 2.3, 1.15, 1.55, C('#8c9298'));
      at(A, 2583.8, -687.7, 1.55, 2.42, 1.25, .12, C('#6c7176'));
      at(A, 2586.0, -687.6, 0, .9, .85, 1.15, C('#9aa0a6'));
    }
    {
      const eW = edgeDir(2590.4, -685.9, 2609.1, -684.5, 0, -1);
      JNF.obox(A.o, 2599.8, .85, -684.9, eW.ux, eW.uz, 18.8, 1.7, .35, ST2);
      JNF.obox(A.o, 2599.8, 1.75, -684.9, eW.ux, eW.uz, 19.0, .14, .48, ST);
      for (const px of [2591.2, 2600.2, 2608.8, 2616.0]) at(A, px, -684.8, 0, .55, .55, 2.45, ST2);
      JNF.obox(A.o, 2593.5, 1.25, -684.2, eW.ux, eW.uz, 5.2, 2.5, .12, MTW);
      const fc = [2596.5, -680.8, 2604.2, -679.8, 2603.4, -674.0, 2595.7, -675.0];
      pr(A, fc, 0, 5.2, MTG); pr(A, JNF.scale(fc, 1.05), 5.2, 5.45, C('#536355'));
      at(A, 2599.2, -680.5, 3.6, 1.5, .25, 1.0, DK);
      JNF.obox(A.o, 2614.8, .85, -683.8, .99, .08, 11.4, 1.7, .35, ST2);
      JNF.obox(A.o, 2614.8, 1.75, -683.8, .99, .08, 11.6, .14, .46, ST);
    }
    {
      const [h, c, ...f] = SHOP[2];
      pr(A, f, 0, h, WS[2]); pr(A, JNF.scale(f, 1.03), h, h + .22, C(c));
      for (const e of JNF.edges(f)) for (let t = 2.2, k = 2; t < e.L - 1.5; t += 4, k++) {
        const on = (y, w, hh, d, cc) => JNF.obox(A.o, e.x0 + e.ux * t + e.nx * d / 2, y, e.z0 + e.uz * t + e.nz * d / 2, e.ux, e.uz, w, hh, d, cc);
        on(1.45, 3.1, 2.5, .12, GD); on(3, 3.7, .75, .35, SG[k % 4]);
      }
    }
    [SHOP[3], SHOP[4]].forEach(([h, c, ...f], idx) => { pr(P0, f, 0, h, WS[idx % 3]); pr(P0, JNF.scale(f, 1.03), h, h + .22, C(c)) });
    pr(P0, GONE, 0, 3.18, WS[1]); pr(P0, JNF.scale(GONE, 1.03), 3.18, 3.4, C('#86897f'));
    for (const e of JNF.edges(GONE)) for (let t = 2.2, k = 1; t < e.L - 1.5; t += 4, k++) {
      const on = (y, w, hh, d, cc) => JNF.obox(P0.o, e.x0 + e.ux * t + e.nx * d / 2, y, e.z0 + e.uz * t + e.nz * d / 2, e.ux, e.uz, w, hh, d, cc);
      on(1.45, 3.1, 2.5, .12, GD); on(3, 3.7, .75, .35, SG[k % 4]);
    }

    /* 2. 拆除中實景（dem） */
    {
      const gFenceM = mkMat(texGraffitiFence(), { roughness: .78 });
      const eG = edgeDir(2601.5, -644.6, 2616.0, -642.1, 0, 1);
      pr(D0, GONE, 0, .32, C('#948473'));
      pr(D0, [2611.5, -643, 2615.1, -662.1, 2619, -661.2, 2615.1, -642.3], 0, .32, C('#948473'));
      const RB = [C('#a4553f'), C('#8f8377'), C('#b8ab9a'), C('#6f655c')], rn = k => Math.abs(Math.sin(k * 12.9898) * 43758.5) % 1;
      for (let k = 0; k < 85; k++) {
        const x = 2602.5 + rn(k) * 12.5, z = -645.2 - rn(k + 300) * 15, t = rn(k + 600) * 3;
        JNF.obox(D0.o, x, .42 + rn(k + 50) * .45, z, Math.cos(t), Math.sin(t), .3 + rn(k + 900) * 1.1, .22 + rn(k + 1200) * .4, .3 + rn(k + 1500) * .6, RB[k % 4]);
      }
      onEdge(dem, eG, eG.L * .27, 1.33, eG.L * .54, 2.66, .14, .05, gFenceM, 0x99968c);
      onEdge(dem, eG, eG.L * .77, 1.33, eG.L * .46, 2.66, .14, .05, gFenceM, 0x99968c);
      for (let i = 0; i < 4; i++) {
        const t = 1.8 + i * 3.85, fx = eG.x0 + eG.ux * t, fz = eG.z0 + eG.uz * t;
        const bx = fx - eG.nx * 5.8, bz = fz - eG.nz * 5.8;
        JNF.obox(D0.o, fx, 2.35, fz, eG.ux, eG.uz, .24, 4.7, .24, IRON);
        JNF.obox(D0.o, bx, 2.35, bz, eG.ux, eG.uz, .24, 4.7, .24, IRON);
        JNF.obox(D0.o, (fx + bx) / 2, 4.65, (fz + bz) / 2, -eG.nx, -eG.nz, 6.0, .28, .22, IRON);
        if (i < 3) {
          const nx = eG.x0 + eG.ux * (t + 3.85), nz = eG.z0 + eG.uz * (t + 3.85);
          JNF.obox(D0.o, (fx + nx) / 2, 4.15, (fz + nz) / 2, eG.ux, eG.uz, 3.9, .18, .18, IRON);
          JNF.obox(D0.o, (fx + nx) / 2, 3.15, (fz + nz) / 2, eG.ux, eG.uz, 3.9, .14, .14, IRON);
        }
      }
      const wireMat = new T.LineBasicMaterial({ color: 0x1a1c1f });
      for (let w = 0; w < 3; w++) {
        const pts = [];
        for (let s = 0; s <= 12; s++) {
          const u = s / 12, x = 2594 + u * 22, z = -646.5 + u * 4.2 + w * .35;
          pts.push(new T.Vector3(x, 4.55 + w * .22 - Math.sin(u * Math.PI) * (.55 + w * .15), z));
        }
        dem.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), wireMat));
      }
      const tarpM = mkMat(texBlueTarp(), { roughness: .75, side: T.DoubleSide });
      onEdge(dem, eG, .8, 1.35, 3.1, 2.5, .08, -.25, tarpM, 0x2d7ab8);
      const barM = mkMat(texCloudBarrier(), { transparent: true, alphaTest: .05, side: T.DoubleSide, roughness: .75 });
      const eU = edgeDir(2577.7, -648.4, 2586.5, -646.9, 0, 1);
      onEdge(dem, eU, eU.L * .28, .85, eU.L * .46, 1.65, .08, .2, barM, 0x2a8844);
      onEdge(dem, eU, eU.L * .74, .85, eU.L * .46, 1.65, .08, .2, barM, 0x2a8844);
      const bt = new T.Mesh(new T.BoxGeometry(3.8, 1.4, .18), tarpM);
      bt.position.set(2613.8, 1.1, -682.2); bt.rotation.y = .08; bt.rotation.x = -.18; dem.add(bt);
    }

    /* 3. 永久保留的實景周邊（perm） */
    // (a) 萬華區史展示中心（長沙街二段 171 號，i:1492 南牆）
    {
      const eM = edgeDir(2579.1, -703.2, 2624.3, -699.8, 0, 1);
      onEdge(perm, eM, eM.L * .50, 5.75, 14.4, 4.6, .2, .38, mkMat(texMuseum(), { roughness: .72 }), 0x524f49);
      for (let i = 0; i <= 6; i++) {
        const t = eM.L * .50 - 7.1 + i * 2.36;
        at(PM, eM.x0 + eM.ux * t + eM.nx * .48, eM.z0 + eM.uz * t + eM.nz * .48, 8.05, .14, .14, 1.65, C('#d9682a'));
      }
      JNF.obox(PM.o, eM.mx + eM.nx * .48, 8.85, eM.mz + eM.nz * .48, eM.ux, eM.uz, 14.4, .16, .18, C('#d9682a'));
      JNF.obox(PM.o, eM.mx + eM.nx * .48, 9.65, eM.mz + eM.nz * .48, eM.ux, eM.uz, 14.4, .16, .18, C('#d9682a'));
      JNF.obox(PM.o, eM.mx + eM.nx * .22, 1.7, eM.mz + eM.nz * .22, eM.ux, eM.uz, 15.0, 3.2, .24, DK);
    }

    // (b) 建德單車 + 115巷西角小麵店
    {
      pr(PM, FP_JIANDE, 0, 6.9, C('#d4cfc2'));
      pr(PM, JNF.scale(FP_JIANDE, 1.015), 6.9, 7.12, C('#7e786e'));
      const eS = edgeDir(2615.3, -642.2, 2633.7, -638.9, 0, 1);
      JNF.obox(PM.o, eS.x0 + eS.ux * 3.8 + eS.nx * .15, 1.5, eS.z0 + eS.uz * 3.8 + eS.nz * .15, eS.ux, eS.uz, 6.6, 2.8, .22, DKB);
      for (const t of [.3, 7.2]) JNF.obox(PM.o, eS.x0 + eS.ux * t + eS.nx * .35, 1.65, eS.z0 + eS.uz * t + eS.nz * .35, eS.ux, eS.uz, .55, 3.3, .55, ST2);
      onEdge(perm, eS, 3.8, 4.25, 7.2, 1.85, .18, .22, mkMat(texJiande()), 0x4b4228);
      onEdge(perm, eS, 3.8, 2.95, 6.2, .85, .08, .38, mkMat(texJiandeSub(), { side: T.DoubleSide }), 0x8b241c);
      for (let k = 0; k < 6; k++) JNF.obox(PM.o, eS.x0 + eS.ux * (1.2 + k * 1.05) + eS.nx * .22, 6.0, eS.z0 + eS.uz * (1.2 + k * 1.05) + eS.nz * .22, eS.ux, eS.uz, .08, 1.6, .08, IRON);
      JNF.obox(PM.o, eS.x0 + eS.ux * 3.8 + eS.nx * .22, 6.0, eS.z0 + eS.uz * 3.8 + eS.nz * .22, eS.ux, eS.uz, 6.2, .08, .08, IRON);
      JNF.obox(PM.o, eS.x0 + eS.ux * 13.0 + eS.nx * .15, 1.5, eS.z0 + eS.uz * 13.0 + eS.nz * .15, eS.ux, eS.uz, 9.8, 2.8, .2, DK);
      JNF.obox(PM.o, eS.x0 + eS.ux * 13.0 + eS.nx * .85, 2.95, eS.z0 + eS.uz * 13.0 + eS.nz * .85, eS.ux, eS.uz, 10.2, .16, 1.4, C('#2a7852'));
      onEdge(perm, eS, 13.5, 4.1, 4.6, 1.75, .14, .18, mkMat(texNoodle()), 0x6f6860);
      const eE = edgeDir(2633.7, -638.9, 2634.8, -645.8, 1, 0);
      onEdge(perm, eE, eE.L * .45, 5.1, 1.8, 1.4, .08, .08, new T.MeshStandardMaterial({ color: 0x3b4d4f, roughness: .3 }), 0x555555);
    }

    // (c) 貴陽街二段 115巷口 紅磚騎樓老宅＋巨型老榕樹
    {
      pr(PM, FP_115, 0, 6.1, C('#c8b6a2'));
      pr(PM, JNF.scale(FP_115, 1.01), 6.1, 6.32, C('#6c5e54'));
      pr(PM, JNF.scale(FP_115_SW, 1.022), 3.15, 6.05, BR2);
      pr(PM, JNF.scale(FP_115_SW, 1.032), 3.0, 3.3, ST2);
      pr(PM, JNF.scale(FP_115_SW, 1.032), 6.0, 6.26, ST2);
      const eW = edgeDir(2638.7, -638.0, 2640.0, -644.9, -1, 0);
      const eS = edgeDir(2638.7, -638.0, 2647.3, -636.5, 0, 1);
      const brM = mkMat(texBrick(), { roughness: .92 });
      onEdge(perm, eW, eW.L * .5, 4.65, eW.L * .98, 2.85, .08, .08, brM, 0x8e402c);
      onEdge(perm, eS, eS.L * .5, 4.65, eS.L * .98, 2.85, .08, .08, brM, 0x8e402c);
      JNF.obox(PM.o, 2639.0, 1.5, -638.2, 1, 0, .62, 3.0, .62, ST2);
      JNF.obox(PM.o, 2643.0, 1.5, -637.4, 1, 0, .55, 3.0, .55, ST2);
      JNF.obox(PM.o, 2646.9, 1.5, -636.7, 1, 0, .55, 3.0, .55, ST2);
      onEdge(perm, eW, 2.3, 1.45, 3.2, 2.6, .16, -.28, mkMat(texGraffitiDoor()), 0x263228);
      onEdge(perm, eW, 2.5, 4.65, 1.6, 1.5, .12, .16, new T.MeshStandardMaterial({ color: 0x323438, roughness: .5 }), 0x333333);
      onEdge(perm, eS, 3.4, 4.65, 1.8, 1.5, .12, .16, new T.MeshStandardMaterial({ color: 0x323438, roughness: .5 }), 0x333333);
      addBoard(perm, 2638.75, 2.45, -637.82, .92, .52, .05, -0.5, 0.85, mkMat(texStreet115()), 0x2d4d3a);
      at(PM, 2637.75, -637.65, 0, .1, .1, 2.65, C('#8c9296'));
      at(PM, 2638.42, -637.55, 0, .12, .12, 1.55, C('#d9b226'));
      const np = new T.Mesh(new T.PlaneGeometry(.62, .62), mkMat(texNoPark(), { transparent: true, alphaTest: .1, side: T.DoubleSide }));
      np.position.set(2637.75, 2.75, -637.58); np.rotation.y = Math.atan2(-0.5, 0.85); perm.add(np);
      const RGN = [C('#2f4f26'), C('#436b32'), C('#58823c'), C('#3a5e2b')];
      for (const [rx, rz, ry, rad, ci] of [[2640.5, -639.0, 9.2, 3.4, 0], [2642.8, -638.6, 8.6, 2.8, 1], [2639.2, -640.6, 8.2, 2.4, 2], [2641.2, -639.5, 11.4, 2.9, 1], [2643.8, -640.5, 7.8, 2.2, 3], [2640.8, -637.8, 8.0, 2.1, 2]]) blob(PM, rx, ry, rz, rad, RGN[ci]);
      for (let i = 0; i < 8; i++) {
        const ang = i * .78;
        JNF.obox(PM.o, 2639.15 + Math.cos(ang) * .36, 3.3, -638.1 + Math.sin(ang) * .36, Math.cos(ang), Math.sin(ang), .11 + (i % 3) * .04, 6.0, .1, TRK);
      }
      for (let i = 0; i < 5; i++) {
        const ang = .2 + i * .95, r0 = .22 + (i % 2) * .18;
        JNF.obox(PM.o, 2639.22 + Math.cos(ang) * r0, 5.75 + (i % 2) * .35, -638.18 + Math.sin(ang) * r0, Math.cos(ang), Math.sin(ang), .18, 2.5, .14, TRK);
      }
    }

    // (d) 貴陽街二段西側：胖妞妞(1488)、Unmanned Store 老闆不在家(1508)、淺綠鐵皮小店(1509)
    {
      pr(PM, FP_1488, 0, 8.2, C('#b9b4a8')); pr(PM, JNF.scale(FP_1488, 1.015), 8.2, 8.45, C('#6f6a60'));
      const e1 = edgeDir(2570.5, -649.7, 2577.2, -648.5, 0, 1);
      onEdge(perm, e1, 1.2, 5.2, 1.05, 3.2, .22, .65, mkMat(texVertSign('胖妞妞', '#c99848', '#422a14')), 0x5c4628);
      pr(PM, FP_1508, 0, 8.5, C('#3a483f')); pr(PM, JNF.scale(FP_1508, 1.015), 8.5, 8.75, C('#4f4a44'));
      const eU = edgeDir(2577.7, -648.4, 2586.5, -646.9, 0, 1);
      onEdge(perm, eU, eU.L * .5, 6.2, eU.L * .98, 4.4, .18, .06, mkMat(texWoodGreen()), 0x2d4235);
      JNF.obox(PM.o, eU.mx + eU.nx * .08, 1.85, eU.mz + eU.nz * .08, eU.ux, eU.uz, eU.L - .9, 3.6, .22, DK);
      for (const t of [.3, eU.L - .3]) JNF.obox(PM.o, eU.x0 + eU.ux * t + eU.nx * .35, 1.9, eU.z0 + eU.uz * t + eU.nz * .35, eU.ux, eU.uz, .58, 3.8, .58, ST2);
      JNF.obox(PM.o, eU.x0 + eU.ux * 5.6 + eU.nx * .3, .95, eU.z0 + eU.uz * 5.6 + eU.nz * .3, eU.ux, eU.uz, 2.2, 1.5, .8, C('#dfdfd8'));
      onEdge(perm, eU, eU.L * .58, 4.05, 4.2, 1.45, .16, .62, mkMat(texUnmanned()), 0x25272b);
      pr(PM, FP_1509, 0, 6.6, MTG); pr(PM, JNF.scale(FP_1509, 1.015), 6.6, 6.84, C('#5d6e5f'));
      const eP = edgeDir(2587.7, -647.0, 2596.3, -648.0, 0, 1);
      JNF.obox(PM.o, eP.x0 + eP.ux * 2.2 + eP.nx * .14, 1.65, eP.z0 + eP.uz * 2.2 + eP.nz * .14, eP.ux, eP.uz, 3.2, 3.1, .16, C('#c9c4a8'));
      const rLog = new T.Mesh(new T.CylinderGeometry(.65, .65, .16, 18), mkMat(texRoundLogo()));
      rLog.position.set(eP.x0 + eP.ux * 7.2 + eP.nx * .75, 3.85, eP.z0 + eP.uz * 7.2 + eP.nz * .75);
      rLog.rotation.z = Math.PI / 2; perm.add(rLog);
    }

    gate(ll);

    /* 4. 廟埕打開（fut）＆ 整地（clr） */
    const PV = C('#c4beb2'), P2 = C('#b1aa9d'), P3 = C('#8f887d'), GN = [C('#5d7f46'), C('#6f9152'), C('#547440')], TK = C('#6a5644'), LP = C('#e9dcc0');
    pr(F, SQ, 0, .56, PV);
    const inP = (x, z) => { let r = false; for (let i = 0, n = SQ.length / 2, j = n - 1; i < n; j = i++) { const a = SQ[2 * i], b = SQ[2 * i + 1], c = SQ[2 * j], d = SQ[2 * j + 1]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) r = !r } return r };
    const cs = Math.cos(AZ * Math.PI / 180), sn = Math.sin(AZ * Math.PI / 180), w = (u, v) => [X + sn * u + cs * v, Z - cs * u + sn * v];
    for (let v = -66; v < -18; v += 3) for (let u = -25; u < 22; u += 3) {
      const [x, z] = w(u, v);
      if ([[1.5, 1.5], [-1.5, 1.5], [1.5, -1.5], [-1.5, -1.5]].every(([a, b]) => inP(x + a, z + b)))
        JNF.obox(F.o, x, .57, z, cs, sn, 2.86, .06, 2.86, Math.abs(u) < 2.5 ? P3 : (u + v) / 3 & 1 ? P2 : PV);
    }
    for (const [x, z, r] of [[2580.5, -682.6, 2.5], [2589.5, -682, 2.7], [2598.5, -681.4, 2.6], [2607.5, -680.8, 2.4], [2587.5, -663.6, 2.4], [2597, -662, 2.4], [2609, -652.5, 2.6], [2612.5, -657, 2.3]]) {
      at(F, x, z, .56, 2.4, 2.4, .42, ST); at(F, x, z, .9, .3, .3, 3.2, TK);
      [[0, 0, 0, 1], [.8, .7, .5, .72], [-.9, .5, -.5, .7]].forEach(([a, b, c, k], i) => blob(F, x + a * r * .6, 4.6 + b, z + c * r * .6, r * k, GN[i]));
    }
    for (const [x, z] of [[2576.5, -674.3], [2585.5, -675.4], [2594.5, -678.6], [2603.5, -677.4], [2603, -667.4], [2612.5, -679.6]]) {
      at(F, x, z, .56, .22, .22, 3, GD); at(F, x, z, 3.5, .5, .5, .6, LP);
    }
    pr(E0, SQ, 0, .5, C('#a3998a'));
    for (const e of JNF.edges(SQ)) {
      const n = Math.max(1, Math.round(e.L / 2.4));
      for (let i = 0; i < n; i++) { const t = e.L * (i + .5) / n; JNF.obox(E0.o, e.x0 + e.ux * t - e.nx * .3, 1.55, e.z0 + e.uz * t - e.nz * .3, e.ux, e.uz, e.L / n - .08, 2.1, .1, C('#2f7d57')) }
    }

    const mk = (Q, G) => {
      const o = TPELM.glowMat(Q, (u, y, v, c) => c[0] > .7 && y > 3.3 && y < 4.3 && Q === F ? 1.4 : Q === A && y > 2.55 && y < 3.45 && Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]) > .22 ? .5 : 0, 0xffd9a0);
      o.material.side = T.DoubleSide; o.castShadow = o.receiveShadow = true; G.add(o);
    };
    mk(A, now); mk(F, fut); mk(P0, pre); mk(D0, dem); mk(E0, clr); mk(PM, perm);
    S.add(now, fut, pre, dem, clr, perm);
    LMK.push({ name: '艋舺清水巖祖師廟', x: 2622, z: -668, top: 11, y0: .01, r: 26, a: '祖師廟 清水祖師 康定路81號 一甲子 建德單車 老闆不在家 區史展示中心 廟埕 廟口 萬華', va: -1.42, vd: 82, ch: 62, alt });
  }
  return { old, build, alt, year, get phase() { return ph }, gable: (rd, ...a) => { const o = RD; RD = rd; gable(...a); RD = o } };
})();