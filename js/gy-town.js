/* 貴陽街時間軸：街道、街屋、廟宇、其他街區。
   史實：街道走向（今貴陽街二段）、1709 年起漢人在大溪口一帶與平埔族交易番薯、市街往東延伸到祖師廟前、1908 年市區改正拓寬並改名歡慈市街、廟宇年份與位置、新興宮 1943 年為防空道路拆除。
   示意：街寬（清代約 5 m、1908 約 11 m，沒有找到當年的實測圖）、每間房子的面寬與樣式、彎折程度、市街擴張的範圍、田與樹。今天的量體＝data/citywh.js（官方實測輪廓與高度） */
GY.town = () => {
  const B = new GY.Batch(), W = new GY.Batch(), C = GY.col, r = GY.rand(1859), pick = a => GY.pick(r, a), pal = a => a.map(C);   /* B 只在歷史場景；W 今天的場景也要 */
  const ROOF = pal(['#9a5b46', '#8f5342', '#854d3f', '#9e6750', '#7c493c']), BRICK = pal(['#a0644f', '#955b49', '#a87059']), PLAS = pal(['#d3c6ae', '#c7b89c', '#dacfba']), WOOD = pal(['#6f4a33', '#7c553a', '#5f4030']), THATCH = pal(['#a8925f', '#99845a', '#b39c68']), DK = C('#2c211b'), ST = C('#aaa294'), LI = C('#d8a868'), SIG = pal(['#8a4a3c', '#6d7a68', '#a5895a', '#5f6b78', '#93705a']);
  /* 草屋（1709）：竹木、茅草頂 */
  const hut = (f, w, d) => { B.box(f, 0, 0, 0, w - .8, d - .8, 2.1, C('#9b7f58')); B.box(f, 0, -d / 2 + .38, 0, 1, .1, 1.7, DK); GY.gable(B, f, -w / 2, w / 2, -d / 2, 0, d / 2, 2, 3.9, pick(THATCH), { rh: 0 }); for (const s of [-1, 1]) B.tri(f(s * (w / 2 - .4), 2, -d / 2 + .4), f(s * (w / 2 - .4), 2, d / 2 - .4), f(s * (w / 2 - .4), 3.7, 0), C('#8d744f')) };
  /* 街屋：u＝0..w 沿街、v 往屋內，v=0 是亭仔腳柱線。k 1 平房、2 帶半樓、3 市區改正後的兩層磚造 */
  function shop(f, w, k) {
    const rf = pick(ROOF), wd = pick(WOOD), wl = r() < .55 ? pick(BRICK) : pick(PLAS), arc = k === 3 ? 3 : 2.1, D = 9 + r() * 2.5, e = k === 1 ? 3 + r() * .3 : k === 2 ? 5 + r() * .5 : 6.6 + r() * .5, H = k === 3 ? 1.9 : k === 2 ? 2.1 : 2.7, vr = D / 2 + .3, P = (u, y, v) => f(u, y, v);
    const box = (v0, v1, y0, y1, c) => { B.quad(P(0, y0, v0), P(w, y0, v0), P(w, y1, v0), P(0, y1, v0), c); for (const u of [0.05, w - .05]) B.quad(P(u, y0, v0), P(u, y0, v1), P(u, y1, v1), P(u, y1, v0), c); B.quad(P(0, y0, v1), P(w, y0, v1), P(w, y1, v1), P(0, y1, v1), c) };
    if (k === 3) { box(arc, D, 0, 3.3, wl); box(0, D, 3.3, e, pick(BRICK)); B.quad(P(0, 3.3, 0), P(w, 3.3, 0), P(w, 3.3, arc), P(0, 3.3, arc), wd); for (const u of [.3, w - .3]) B.box(f, u, .25, 0, .55, .5, 3.3, BRICK[1]); B.box(f, w / 2, -.04, e, w, .3, .7 + r() * .5, PLAS[0]); B.box(f, w / 2, -.08, 3.25, w, .25, .3, PLAS[1]); const n = w > 4.9 ? 3 : 2; B.g = .5; for (let i = 0; i < n; i++) B.box(f, w * (i + .5) / n, -.03, 4.2, .95, .12, 1.6, DK); B.g = 0 }
    else {
      box(arc, D, 0, k === 2 ? e : e + .5, wl); for (const u of [.25, w - .25]) B.box(f, u, .1, 0, .3, .3, 2.7, r() < .5 ? BRICK[0] : wd); if (k === 2) { B.quad(P(0, 2.7, -.5), P(w, 2.7, -.5), P(w, 3.6, arc), P(0, 3.6, arc), rf); B.g = .4; for (const u of [w * .3, w * .7]) B.box(f, u, arc - .03, 4, .8, .1, .75, DK); B.g = 0 }
    }
    GY.gable(B, f, 0, w, k === 1 ? -.55 : k === 2 ? arc - .5 : .2, vr, D + .35, e, e + H, rf, { ridge: PLAS[1], lift: .18, n: 2 }); for (const u of [.06, w - .06]) B.tri(P(u, e, k === 1 ? 0 : arc), P(u, e, D), P(u, e + H * .97, vr), wl);
    /* 店面、低飽和的招牌色塊（不寫店名） */
    B.g = .8; B.box(f, w / 2, arc - .04, .15, w - 1, .1, 2.2, r() < .75 ? DK : wd); B.g = 0; if (r() < .6) B.box(f, w / 2, arc - .12, 2.4, w * .55, .1, .42, pick(SIG)); if (r() < .35) B.box(f, r() < .5 ? .5 : w - .5, -.35, 1.7, .08, .4, .95, pick(SIG)); if (r() < .3) { B.g = 1; GY.lamp(f(w * .5, 2.2, -.3), 1.1, B.E); B.cyl(f, w * .5, -.2, 2, .17, .17, .4, C('#b5483a'), 5); B.g = 0 }
    /* 後落 */
    if (k !== 1 || r() < .7) { const v = D + 3.6, c = pick(ROOF); B.box(f, w / 2, v + 3, 0, w - .2, 5.4, 2.8, wl); GY.gable(B, f, 0, w, v, v + 3, v + 6, 2.8, 4.8, c, { ridge: PLAS[1] }); for (const u of [.1, w - .1]) B.tri(P(u, 2.8, v + .3), P(u, 2.8, v + 5.7), P(u, 4.7, v + 3), wl) }
  }
  /* 一塊店面在不同年代的房子：1792 平房；到 1853 約一半改成帶半樓；1908 拓寬後退縮重蓋 */
  const lots = (x0, x1, fn) => { let x = x0; while (x < x1 - 2) { let w = 4.4 + r() * 1.5; if (x1 - x - w < 3) w = x1 - x; fn(x, w); x += w } };
  function row(x0, x1, side, end = 9) {
    const F = (x, w, zf, off) => { const a0 = zf(x), a1 = zf(x + w), a = Math.atan2(a1 - a0, w); return [GY.frame(x, a0 + side * off, a, side < 0), w / Math.cos(a)] };
    lots(x0, x1, (x, w) => { const [f, q] = F(x, w, GY.zo, 2.75), t = r() * .22, two = r() < .5; if (r() < .93) { B.E = [1 - t, Math.min(end, two ? 1.42 + t : 2.3 + t)]; shop(f, q, 1) } if (two && end > 2) { B.E = [2 - t * .4, 2.3 + t]; shop(f, q, 2) } });
    if (end > 3) lots(x0, x1, (x, w) => { const [f, q] = F(x, w, GY.zc, 5.6), t = r() * .16; B.E = [3 - t, 3.2 + t * 1.5]; shop(f, q, 3) })
  }
  /* 街口：今華西街 −145、西園路 0（舊街，往南）、西昌街 78、164 巷 127。青山宮的位置在 1856 年以前先是街屋 */
  row(-172, -149, -1); row(-172, -146, 1); row(-141, -5.5, -1); row(-141, -44.5, 1); row(-44, -28.8, 1, 1.9); row(-28.3, -.8, 1); row(14.8, 75, -1); row(5.2, 75, 1); row(80.5, 196, -1); row(80.5, 125, 1); row(129, 196, 1);
  /* 南北向街巷：舊街（今西園路）往龍山寺，1792 已成街 */
  const EX = GY.e(GY.XIE_Y.b) + 40, OY = (x, z) => OLDH.since(x + GY.OX, z + GY.OZ, 5), xq = (x, z, E) => { if (BKHIST.zone(x + GY.OX, z + GY.OZ, 5)) return [60, 9]; if (GY.xieIn(x, z, 5)) return [E[0], EX]; const y = OY(x, z); return y ? [E[0], Math.min(E[1], GY.e(y)) + 40] : E };   /* 謝宅約 1890 年蓋起來，那塊地上原本隨機鋪的房子和樹到那時為止 */
  const lane = (xc, z0, z1, off, s0) => { for (const s of [-1, 1]) lots(z0, z1, (z, w) => { const f = GY.frame(xc + s * off, z, Math.PI / 2, s > 0), t = r() * .2; B.E = [s0 - t, 3.2 + t]; if (xc === 78) { if (s < 0 && [z, z + w].some(q => GY.xieIn(xc - off - 4, q))) B.E[1] = EX; else if (z > -120 && z < -70) B.E[1] = GY.e(GY.XIE_Y.w) + 40 }   /* 謝宅的位置；路口這一段在拓寬時退掉，現在是西昌街和長沙街的路面 */ shop(f, w, r() < .3 + s0 * .1 ? 2 : 1) }) };
  lane(2, 30, 235, 2.7, 1); lane(78, 24, 150, 2.5, 1.95); lane(78, -190, -34, 2.5, 1.95); lane(-143.5, 38, 130, 2.3, 1.95); lane(-62, 38, 150, 2.3, 2.95); lane(127, 24, 130, 2.3, 2.95);
  for (const [x0, x1, z, side] of [[199, 262, -41, -1], [199, 268, 14, 1]]) lots(x0, x1, (x, w) => { const f = GY.frame(x, z, 0, side < 0), t = r() * .15; B.E = [1 - t, 3.2 + t]; shop(f, w, r() < .4 ? 2 : 1) });
  /* 祖師廟後街（1787–1908）：廟後土路與面向後殿的清代低矮街屋、橫街南側延伸 */
  {
    const e87 = GY.e(1787);
    B.E = [e87, 2.92 + 40];
    B.box(GY.frame(340, -8, 0), 0, 0, -.05, 8.2, 54, .19, C('#b09a76'));
    lots(-32, 16, (z, w) => { const f = GY.frame(344, z, Math.PI / 2, true), t = r() * .14; B.E = [e87 - t, 3.12 + t]; shop(f, w, 1) });
    lots(268, 342, (x, w) => { const a0 = GY.zc(x), a1 = GY.zc(x + w), a = Math.atan2(a1 - a0, w), f = GY.frame(x, a0 + 2.75, a, false), t = r() * .14; B.E = [e87 - t, 3.12 + t]; shop(f, w / Math.cos(a), r() < .35 ? 2 : 1) });
  }

  /* ---------- 地標 ---------- */
  const LM = Object.fromEntries(GY.LM.map(l => [l.n.slice(0, 3), l]));
  GY.lungshan(W);   /* 龍山寺：1738 年動土到今天的歷次增修，js/gy-lungshan.js */
  { /* 新興宮：1746 年創建、1813 年火災、1825 年重修，建坪 127 坪；1943 年為防空道路拆除。座向沒有直接記載，依「路衝、廟門正對舊街」畫成朝南。火災後的殘跡是示意 */
    const f = GY.frame(4.6, -11.2, 0, true), g = (u, y, v) => f(u, y, v + 16), R = GY.byRow(f, -5, 28, 2);
    const go = (y0, y1, end) => {
      B.E = [0, GY.e(end)]; GY.raise(GY, B, y0, y1, () => { B.box(f, 0, 14, 0, 16, 36, .12, C('#b5ab99')); GY.hall(B, f, { w: 14, d: 9, eave: 4.4, H: 2.7 }); GY.hall(B, g, { w: 14, d: 11, eave: 5.2, H: 3.2, stairs: false, step: 0 }); GY.incense(B, f, 0, -4.6) }, { by: R });
      const m = (y0 + y1) / 2, z = { k: 'timber', fence: false, pile: false }; GY.site(GY, B, f, { v: 4.5, w: 13.4, d: 8, h: 6.6, y0, y1: m + .1, ...z }); GY.site(GY, B, f, { v: 22, w: 13.4, d: 9.6, h: 7.8, y0: m - .1, y1, ...z }); GY.site(GY, B, f, { v: -4, w: 5, d: 3, y0, y1, k: '', fence: false })
    };
    go(1744.4, 1746, 1813.5); go(1823, 1825, 1943.6);
    B.E = GY.till(GY, 1813.3, 1823); B.box(f, 0, 14, 0, 15, 30, .2, C('#4a443e')); for (const [u, v, w, d, h] of [[-6.6, 5, .6, 8, 2.4], [6.6, 4, .6, 6, 1.6], [0, 9, 9, .6, 1.3], [-6.6, 21, .6, 9, 3], [6.6, 22, .6, 7, 2.1], [0, 27, 12, .6, 2.6]]) B.box(f, u, v, .2, w, d, h, C(h > 2 ? '#5d4136' : '#2d2723')); for (let i = 0; i < 14; i++) B.box(f, (i * 5.3) % 12 - 6, (i * 7.1) % 24 + 1, .2, 1 + i % 3 * .5, .7, .3 + i % 4 * .15, C(i % 3 ? '#6b483a' : '#2d2723')) }
  { /* 清水巖祖師廟六大歷史時期重建（依文獻與老照片考證）：
       +v＝東（往殿內）、+u＝北（長沙街二段側，右護龍）、-u＝南（貴陽街二段側，左護龍）。
       1) 1787–1853 乾隆初建三殿原貌（三川殿、正殿、後殿＋左右護龍與後側二層閣樓）
       2) 1853–1867 頂下郊拚焚毀焦黑殘垣與瓦礫
       3) 1867–1940 同治重建三進全盛期（含日治國語學校／圖書館／成功高中借用時期）
       4) 1940–1952 後殿大火焚毀留焦土石基
       5) 1952–1995 戰後違建佔據後殿空地與廟口；1971 長沙街拓寬切除北側右護龍 3/10，改補白灰泥／紅磚北牆
       6) 1995–2026 後殿清整空地與康定路牌樓；3.62–3.95 淡接主頁 js/zushi.js 實景 */
    const a = 9.5 * Math.PI / 180, f = GY.frame(276.8, -15.9, a - Math.PI / 2);
    const e1787 = GY.e(1787), e1853 = GY.e(1853), e1867 = GY.e(1867), e1940 = GY.e(1940), e1952 = GY.e(1952), e1971 = GY.e(1971), e1975 = GY.e(1975), e1995 = GY.e(1995);
    const PL = C('#b5ab99'), PL2 = C('#9c9588'), ASH = C('#4a443e'), CH = C('#2d2723'), BK1 = C('#7d4332'), BK2 = C('#a45138'), WH = C('#dad6cc'), RF1 = '#a6513a', RF2 = '#8e4532', TIN = C('#7f8a82'), TIN2 = C('#6a706d'), RD = C('#8d2f22');
    const offV = d => (u, y, v) => f(u, y, v + d);
    const loft2 = (u, v0, v1, w, h1 = 3.5, h2 = 6.2, rf = RF2) => {
      GY.wing(B, f, u, v0, v1, w, h1, rf);
      const mv = (v0 + v1) / 2, L = Math.min(11, v1 - v0);
      B.box(f, u, mv, h1 - .1, w - .6, L - .6, h2 - h1, BK1);
      const k = (x, y, z) => f(u + z, y, mv + x);
      GY.gable(B, k, -L / 2, L / 2, -w / 2, 0, w / 2, h2 - .1, h2 + w * .24, C(rf), { n: 4, lift: .22 });
    };
    const corr = (u, v0, v1, w = 2.2, h = 3.1) => {
      B.box(f, u, (v0 + v1) / 2, 0, w, v1 - v0, h, C('#6e3628'));
      const k = (x, y, z) => f(u + z, y, (v0 + v1) / 2 + x);
      GY.gable(B, k, -(v1 - v0) / 2, (v1 - v0) / 2, -w / 2 - .2, 0, w / 2 + .2, h, h + .85, C(RF2), { n: 3 });
    };

    /* 時期 1：1787–1853 乾隆初建・三殿原貌 */
    B.E = [e1787, e1853 + 80]; let up = GY.raising(GY, B, 1787, 1790, { by: GY.byRow(f, -12, 50, 3) });   /* 一進一進往後蓋（先後是推估） */
    B.box(f, 1.2, 19.5, 0, 38.5, 71, .14, PL);
    GY.incense(B, f, 0, -10);
    GY.hall(B, f, { w: 15.5, d: 9.2, eave: 4.3, H: 2.7, lift: .95 });
    for (const s of [-1, 1]) corr(s * 6.7, 9, 18.5);
    GY.hall(B, offV(19), { w: 15.5, d: 13.5, eave: 5.2, H: 3.4, lift: 1.05, stairs: false, step: 0 });
    for (const s of [-1, 1]) corr(s * 6.7, 33, 40.5);
    GY.hall(B, offV(41), { w: 15.5, d: 9.8, eave: 4.6, H: 2.8, lift: .95, stairs: false, step: 0 });
    GY.wing(B, f, -12.4, -4, 36, 6.8, 3.5, RF1); loft2(-12.4, 36, 48, 6.8, 3.5, 6.1, RF1);
    GY.wing(B, f, 14.2, -4, 36, 9.6, 3.5, RF1); loft2(14.2, 36, 48, 9.6, 3.5, 6.1, RF1); up();
    [[4.6, 9, 7], [26, 13, 8.4], [46, 9.4, 7.2]].forEach(([v, d, h], i) => GY.site(GY, B, f, { v, w: 15, d, h, y0: 1787 + i, y1: 1788.05 + i, k: 'timber', fence: false, pile: false })); GY.site(GY, B, f, { v: 19, w: 32, d: 64, y0: 1787, y1: 1790, k: '' });
    GY.site(GY, B, f, { v: 5, w: 17, d: 13, h: 7.5, y0: 1817.5, y1: 1819, fence: false }); GY.site(GY, B, f, { v: 26, w: 17, d: 15, h: 9, y0: 1817.5, y1: 1819, fence: false, pile: false });   /* 1817 年 6 月颱風後募款重修 */

    /* 時期 2：1853–1867 頂下郊拚焚毀・焦黑殘垣與瓦礫 */
    B.E = [e1853, e1867 + 80];
    B.box(f, 1.2, 19.5, 0, 37, 68, .18, ASH);
    for (const [u, v, w, d, h] of [
      [-5.5, 0, 4.2, .9, 2.3], [5.8, 0, 3.8, .9, 1.9], [0, 19, 13.5, .9, 2.6],
      [-7.2, 24, .9, 9.2, 2.1], [7.2, 22, .9, 7.6, 1.7], [0, 41, 12.2, .9, 2.2],
      [-12.6, 14, 1.1, 20, 1.5], [14.5, 16, 1.1, 24, 1.6], [14.5, 42, 6.2, .9, 2.8], [-12.6, 42, 5.8, .9, 2.5]
    ]) B.box(f, u, v, .18, w, d, h, u % 2 ? CH : C('#5d4136'));
    for (const [u, v, l, d, ang] of [
      [-1, 5, 6.5, .45, .4], [2.4, 21, 7.2, .5, -.5], [-3.2, 39, 5.8, .42, .8],
      [4.5, 12, 4.8, .4, -.3], [9.5, 29, 5.2, .45, .6], [-8.5, 31, 4.6, .4, -.7]
    ]) B.box(GY.frame(...f(u, 0, v).filter((_, i) => i !== 1), ang), 0, 0, .2, l, d, .38, CH);
    for (let i = 0; i < 24; i++) {
      const ru = -13 + ((i * 7.3) % 29), rv = -2 + ((i * 11.7) % 48);
      B.box(f, ru, rv, .18, .9 + (i % 3) * .5, .7 + (i % 2) * .6, .35 + (i % 4) * .22, i % 3 ? C('#6b483a') : ASH);
    }

    /* 時期 3–6 主體（1867 同治重建留存至今） */
    B.E = [e1867, 9 + 40]; up = GY.raising(GY, B, 1867, 1872.5, { by: GY.byRow(f, -12, 35, 2) });   /* 1867 年重建、1875 年才完工：先前殿和正殿，再護龍外段、後殿（先後是推估） */
    { const e = [3.8, 9]; for (const z of [-6.2, -2.1, 2.1, 6.2]) GY.lamp([274.9, 3.6, -15.9 + z], 1.8, e); GY.lamp([269, .3, -15], 14, e, 1) }
    B.box(f, -.5, 10.5, 0, 34, 53, .14, PL);
    GY.hall(B, f, { w: 16, d: 9.5, eave: 4.5, H: 2.8, lift: 1.05 });
    for (const s of [-1, 1]) corr(s * 6.8, 9.5, 18.5);
    GY.hall(B, offV(19), { w: 16, d: 14, eave: 5.4, H: 3.6, lift: 1.1, stairs: false, step: 0 });
    GY.wing(B, f, -12.4, -4, 26, 7, 3.6, RF1); loft2(-12.4, 26, 34, 7, 3.6, 6.2, RF1);
    GY.wing(B, f, 12.4, -4, 26, 7, 3.6, RF1); loft2(12.4, 26, 34, 7, 3.6, 6.2, RF1);
    GY.incense(B, f, 0, -9); up();
    GY.site(GY, B, f, { v: 4.7, w: 15.4, d: 9, h: 7.2, y0: 1867, y1: 1869.8, k: 'timber', fence: false, pile: false }); GY.site(GY, B, f, { v: 26, w: 15.4, d: 13.4, h: 9, y0: 1869.6, y1: 1872.6, k: 'timber', fence: false, pile: false }); GY.site(GY, B, f, { v: 46, w: 15.4, d: 9.6, h: 7.8, y0: 1872, y1: 1875, k: 'timber', fence: false, pile: false }); GY.site(GY, B, f, { v: 19, w: 32, d: 64, y0: 1867, y1: 1875, k: '' });

    /* 右護龍北側外段（1867–1971：長沙街拓寬前寬度，1971 年切除 3/10） */
    B.E = [e1867, e1971 + 80]; up = GY.raising(GY, B, 1872, 1874);
    B.box(f, 17.8, 16, 0, 4.4, 40, .14, PL);
    GY.wing(B, f, 17.7, -3, 35, 4.2, 3.5, RF1); up();

    /* 1971 切除後之白灰泥／紅磚修補北牆面 */
    B.E = [e1971, 9 + 80];
    B.box(f, 15.85, 5, .14, .28, 18, 3.45, WH);
    B.box(f, 15.85, 24, .14, .28, 20, 3.45, BK2);

    /* 後殿（1867 同治重建 → 1940 大火焚毀消失） */
    B.E = [e1867, e1940 + 80]; up = GY.raising(GY, B, 1872, 1875);
    B.box(f, 1.0, 46, 0, 37, 18, .14, PL);
    for (const s of [-1, 1]) corr(s * 7.0, 33, 41);
    GY.hall(B, offV(41), { w: 16, d: 10.2, eave: 4.8, H: 3.1, lift: 1.0, stairs: false, step: 0 });
    GY.wing(B, f, -12.4, 34, 49, 7, 3.6, RF1);
    GY.wing(B, f, 14.2, 34, 49, 9.2, 3.6, RF1); up();

    /* 時期 4：1940–1952 後殿火毀後焦土與石基 */
    B.E = [e1940, e1952 + 80];
    B.box(f, 0.5, 45.5, 0, 32, 15, .16, ASH);
    for (const [u, v, w, d, h] of [[-5, 42, 6, .7, 1.4], [4.5, 46, 7.5, .7, 1.2], [0, 50, 14, .8, 1.1]]) B.box(f, u, v, .16, w, d, h, CH);

    /* 時期 5：1952–1995 戰後違建佔據後殿空地與廟口前緣 */
    B.E = [e1952, e1995 + 40];
    for (const [u, v, w, d, h, c] of [
      [-8, 46, 11, 8, 3.3, TIN], [4, 47, 12, 7.5, 3.6, TIN2], [11.5, 45, 5.5, 9, 3.2, TIN],
      [-10, -28, 13, 12, 3.9, TIN2], [10, -29, 13, 11, 3.8, TIN], [-11, -41, 10, 8, 4.1, C('#b9b1a1')], [11, -41, 10, 8, 4.0, C('#aba8a0')]
    ]) B.box(f, u, v, 0, w, d, h, c, c.clone().multiplyScalar(.9));

    /* 時期 6：1995–2026 後殿清整碎石空地與考古基座輪廓 */
    B.E = [e1995, 9 + 40];
    B.box(f, 0.5, 45.5, 0, 32, 15, .12, PL2);
    B.box(f, 0.5, 52.8, .12, 32, .45, 1.3, PL2);
    for (const [u, v, w, d] of [[0, 41.5, 16, .55], [0, 49.5, 16, .55], [-8, 45.5, .55, 8], [8, 45.5, .55, 8]]) B.box(f, u, v, .12, w, d, .22, C('#7e776c'));

    /* 戰後康定路口牌樓剪影（1975 起） */
    B.E = [e1975, 9 + 40];
    for (const u of [-4.0, -2.0, 2.0, 4.0]) B.box(f, u, -52, 0, .52, .52, Math.abs(u) > 3 ? 3.8 : 4.6, C('#b4afa5'));
    B.box(f, 0, -52, 3.5, 4.1, .6, .95, RD);
    GY.gable(B, offV(-52), -4.5, 4.5, -1.2, 0, 1.2, 4.6, 5.8, C(RF1), { lift: .6, tail: 1.0 });
  }
  { /* 青山宮：1856 年動工、1859 年落成，三開間、三進、座南朝北；1938 年前殿重修成重簷歇山，1979 年後殿改成三層樓閣，正殿一直都在。出處見 js/gy-temple.js 檔尾；正殿、後殿的深度是示意 */
    const a = GY.frame(-36.1, 11.4, Math.PI + .06, true), b = GY.frame(-36.1, 7.6, Math.PI + .06, true), at = k => (u, y, v) => b(u, y, v + k), z = { fence: false, pile: false };
    B.E = [0, GY.e(1937.6)]; GY.raise(GY, B, 1856, 1857.2, () => { GY.hall(B, a, { w: 12.6, d: 8, eave: 4.3, H: 2.6 }); GY.incense(B, a, 0, -3.6) });
    W.E = [0, 9]; GY.raise(GY, W, 1857, 1858.4, () => GY.hall(W, at(15), { w: 12.4, d: 8.4, eave: 5, H: 3.1, stairs: false, step: 0 }));
    B.E = [0, GY.e(1978.4)]; GY.raise(GY, B, 1858.2, 1859, () => GY.hall(B, at(28), { w: 12.4, d: 7, eave: 4.6, H: 2.7, stairs: false, step: 0 }));
    GY.site(GY, B, a, { v: 4, w: 12, d: 7.4, h: 6.6, y0: 1856, y1: 1857.4, k: 'timber', ...z }); GY.site(GY, B, at(19), { w: 12, d: 7.8, h: 7.8, y0: 1857, y1: 1858.6, k: 'timber', ...z }); GY.site(GY, B, at(31.5), { w: 12, d: 6.4, h: 7, y0: 1858.2, y1: 1859.05, k: 'timber', ...z }); GY.site(GY, B, a, { v: -3.4, w: 5, d: 2.4, y0: 1856, y1: 1859, k: '', fence: false });
    W.E = [0, 9]; GY.raise(GY, W, 1937.6, 1938.8, () => GY.hall(W, b, { w: 12.8, d: 9.5, eave: 5.6, H: 3.4, hip: true, roof: '#a3583c' })); GY.site(GY, B, b, { v: 4.6, w: 12.4, d: 9, h: 10, y0: 1937.4, y1: 1938.9, ...z });
    const g = at(31.6); GY.raise(GY, W, 1978.4, 1979.6, () => { W.box(g, 0, 0, 0, 13, 10.4, 15.5, C('#b98d6c')); W.g = .35; for (const y of [2, 6.6, 11.2]) W.box(g, 0, -5.3, y, 10, .3, 2.6, C('#6d3428')); W.g = 0; GY.hip(W, g, 0, 0, 15.6, 7.8, 6.6, 5.6, .6, 3.6, .8, C('#a3583c')) }); GY.site(GY, B, g, { w: 12.6, d: 10, h: 17, y0: 1978.2, y1: 1979.7, ...z }) }
  { /* 剝皮寮：廣州街、康定路口的街屋，清末到日治陸續蓋成；排數與面寬示意 */
    const W = new GY.Batch(); /* 改由 js/oldhouses-b.js 照真實輪廓畫；這裡只把亂數抽完，後面的房子才不會變 */ let x = 180; while (x < 272) { const w = 4.6 + r() * 1.2, f = GY.frame(x, 379, 0, true), wl = pick(BRICK), c = pick(ROOF); W.box(f, w / 2, 8, 0, w, 10, 3.2, wl); W.box(f, w / 2, 6.6, 3.2, w, 13, 3, wl); for (const u of [.25, w - .25]) W.box(f, u, .3, 0, .5, .5, 3.2, wl); W.g = .6; W.box(f, w / 2, 2.95, .1, w - 1, .1, 2.3, DK); for (const u of [w * .3, w * .7]) W.box(f, u, .06, 4, .8, .1, 1.4, DK); W.g = 0; W.box(f, w / 2, .1, 6.2, w, .3, .7, PLAS[0]); GY.gable(W, f, 0, w, .3, 6.6, 13, 6.3, 8.2, c, { ridge: PLAS[1] }); for (const u of [.05, w - .05]) W.tri(f(u, 6.2, .3), f(u, 6.2, 13), f(u, 8.1, 6.6), wl); x += w } }
  { /* 新富町文化市場（新富市場）：1935 年馬蹄形平面、洗石子雙層深凹木框窗、紅棕落水管與碎石溝天井、東北角木造辦公室、2017 B 棟清水模新樓、北側東三水街彩繪牌樓與周邊萬華鄰房 */
    const f = GY.frame(232, 480, 0), P = (a, y) => f(a[0], y, a[1]), n = 28;
    const ST = C('#c7cacb'), ST2 = C('#a8adb0'), BASE = C('#8b9094'), CAP = C('#d9dcde'), RF = C('#5c6366'), RF2 = C('#464c4f'), GL = C('#30393e'), WOODW = C('#8c5832'), PIPE = C('#6e3d30'), GRVL = C('#596064'), CONCP = C('#bfc3c7'), BR = C('#9c4a38'), BR2 = C('#843b2c'), WOODC = C('#6d5039'), GRN = C('#2d6b4e'), CONC = C('#c0c2be'), CONC2 = C('#9fa39f'), PLZ = C('#d2cec4'), LITE = C('#ffe19c');
    /* 1. 基地鋪面與 1935 馬蹄形洗石子主體（開口朝 +v 南側，圓弧面朝 -v 北側三水街） */
    W.E = [0, 9];
    const up = GY.raising(GY, W, 1934.4, 1935.5);
    W.box(f, 0, 2, 0, 44, 48, .18, PLZ, PLZ);
    const q = [], p = [];
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * i / n;
      q.push([Math.cos(a) * 16.4, -Math.sin(a) * 16.4 - 2.5]);
      /* 依 Google 空拍圖：中央天井為更修長的狹長橢圓縫 */
      p.push([Math.cos(a) * 5.6, -Math.sin(a) * 10.2 - 2.5]);
    }
    q.unshift([16.4, 15.5]); p.unshift([5.6, 15.5]);
    q.push([-16.4, 15.5]); p.push([-5.6, 15.5]);
    const outPt = (a, k) => [a[0] * k, a[1] + (k - 1) * (a[1] < -2 ? -1.4 : 0)];
    for (let i = 0; i < q.length - 1; i++) {
      const q0 = q[i], q1 = q[i + 1], p0 = p[i], p1 = p[i + 1];
      /* 內外洗石子主牆（外牆保留歷史米灰，天井內牆採實景冷灰洗石子＋踢腳帶） */
      W.quad(P(q0, .18), P(q1, .18), P(q1, 6.2), P(q0, 6.2), ST);
      W.quad(P(p0, .18), P(p1, .18), P(p1, 1.35), P(p0, 1.35), BASE);
      W.quad(P(p0, 1.35), P(p1, 1.35), P(p1, 6.2), P(p0, 6.2), ST2);
      /* 實心平緩屋頂與女兒牆壓頂（防空心） */
      W.quad(P(q0, 6.2), P(q1, 6.2), P(p1, 6.2), P(p0, 6.2), RF);
      W.quad(P(q0, 6.2), P(q1, 6.2), P(q1, 6.75), P(q0, 6.75), ST2);
      W.quad(P(p0, 6.2), P(p1, 6.2), P(p1, 6.65), P(p0, 6.65), ST2);
      W.quad(P(q0, 6.75), P(q1, 6.75), P(p1, 6.65), P(p0, 6.65), CAP);
      /* 屋頂中央凸起通風氣窗帶 */
      const v0 = [(q0[0] * .7 + p0[0] * .3), (q0[1] * .7 + p0[1] * .3)], v1 = [(q1[0] * .7 + p1[0] * .3), (q1[1] * .7 + p1[1] * .3)];
      const w0 = [(q0[0] * .3 + p0[0] * .7), (q0[1] * .3 + p0[1] * .7)], w1 = [(q1[0] * .3 + p1[0] * .7), (q1[1] * .3 + p1[1] * .7)];
      W.quad(P(v0, 6.22), P(v1, 6.22), P(v1, 7.2), P(v0, 7.2), ST2);
      W.quad(P(w0, 6.22), P(w1, 6.22), P(w1, 7.2), P(w0, 7.2), ST2);
      W.quad(P(v0, 7.2), P(v1, 7.2), P(w1, 7.2), P(w0, 7.2), RF2);
      /* 外環連續水平採光高窗與遮雨挑簷 */
      W.g = .3;
      W.quad(P(outPt(q0, 1.012), 2.75), P(outPt(q1, 1.012), 2.75), P(outPt(q1, 1.012), 4.25), P(outPt(q0, 1.012), 4.25), GL);
      W.g = 0;
      W.quad(P(outPt(q0, 1.028), 4.25), P(outPt(q1, 1.028), 4.25), P(outPt(q1, 1.028), 4.55), P(outPt(q0, 1.028), 4.55), CAP);
      /* 內天井：三道厚實混凝土水平凸出遮簷帶（對應實景照片深凹層次） */
      for (const ry of [2.55, 4.15, 5.75]) {
        const pi0 = outPt(p0, .93), pi1 = outPt(p1, .93);
        W.quad(P(p0, ry), P(p1, ry), P(pi1, ry), P(pi0, ry), CAP);
        W.quad(P(pi0, ry), P(pi1, ry), P(pi1, ry + .26), P(pi0, ry + .26), ST2);
        W.quad(P(pi0, ry + .26), P(pi1, ry + .26), P(p1, ry + .26), P(p0, ry + .26), ST);
      }
      /* 內天井：雙層深內凹木框方窗（每隔一段開窗，分隔垂直混凝土翼牆） */
      if (i % 2 === 1 && i < q.length - 2) {
        const wp0 = [(p0[0] * .85 + p1[0] * .15), (p0[1] * .85 + p1[1] * .15)];
        const wp1 = [(p0[0] * .15 + p1[0] * .85), (p0[1] * .15 + p1[1] * .85)];
        for (const wy of [2.88, 4.48]) {
          /* 木窗框外沿 */
          W.quad(P(outPt(wp0, .988), wy), P(outPt(wp1, .988), wy), P(outPt(wp1, .988), wy + 1.18), P(outPt(wp0, .988), wy + 1.18), WOODW);
          /* 深色窗玻 */
          const gp0 = [(wp0[0] * .84 + wp1[0] * .16), (wp0[1] * .84 + wp1[1] * .16)];
          const gp1 = [(wp0[0] * .16 + wp1[0] * .84), (wp0[1] * .16 + wp1[1] * .84)];
          W.g = .25;
          W.quad(P(outPt(gp0, .982), wy + .14), P(outPt(gp1, .982), wy + .14), P(outPt(gp1, .982), wy + 1.04), P(outPt(gp0, .982), wy + 1.04), GL);
          W.g = 0;
        }
      }
    }
    for (const s of [-1, 1]) {
      W.quad(P([s * 16.4, 15.5], .18), P([s * 8.2, 15.5], .18), P([s * 8.2, 15.5], 6.75), P([s * 16.4, 15.5], 6.75), ST);
      W.box(f, s * 12.3, 15.65, 2.75, 6.4, .22, 1.45, GL);
      W.box(f, s * 12.3, 15.75, 4.25, 7.2, .55, .32, CAP);
    }
    /* 天井實景靈魂：弧壁正中央＋兩側共三條紅棕色直立排水落水管＋頂部集水斗＋極簡混凝土鋪面與環繞碎石排水溝 */
    for (const [px, pz] of [[0, -10.35], [-7.92, -1.6], [7.92, -1.6]]) {
      W.cyl(f, px, pz, .28, .12, .12, 6.0, PIPE, 8);
      W.box(f, px, pz, 5.95, .44, .34, .38, PIPE, PIPE);
    }
    /* 左右兩側敞開的暖棕木格紋門（呼應仰拍實景照：上格玻璃、下實木板） */
    for (const sx of [-1, 1]) {
      const dx = sx * 8.18, dz = 1.6;
      // 深色門洞
      W.box(f, dx, dz, .28, .16, 1.55, 2.38, C('#212628'));
      // 向天井內敞開的門片（微斜角度）
      const df = (u, y, v) => f(sx * (7.9 - u * .92), y, dz + .75 - v * .36);
      W.box(df, .65, 0, .28, 1.35, .10, 1.15, WOODW, WOODW); // 下半實木板
      W.box(df, .65, 0, 1.43, 1.35, .10, 1.18, WOODW, WOODW); // 上半窗框外邊
      W.g = .25;
      W.box(df, .65, 0, 1.52, 1.05, .14, .98, GL); // 門上玻璃
      W.g = 0;
      for (const gy of [1.85, 2.18]) W.box(df, .65, 0, gy, 1.15, .16, .06, WOODW);
      W.box(df, .65, 0, 1.48, .06, .16, 1.05, WOODW);
    }
    W.box(f, 0, 5.2, .18, 16.2, 23.0, .06, GRVL, GRVL); // 環繞邊緣深灰碎石排水溝
    W.cyl(f, 0, -2.5, .24, 7.25, 7.25, .08, CONCP, 26); // 弧形平整混凝土鋪面
    W.box(f, 0, 6.6, .24, 14.5, 18.2, .08, CONCP, CONCP);
    /* 北側主入口山牆、紅色斜頂雨棚（空拍圖顯著特徵）與臺北市公有市場綠色「北」字圓徽 */
    W.box(f, 0, -19.2, .18, 9.2, 1.8, 8.2, ST, CAP);
    W.box(f, 0, -20.15, .18, 4.6, .35, 3.8, C('#2f3638'));
    W.box(f, 0, -20.4, 4.0, 5.4, 1.1, .28, CAP, RF2);
    W.box(f, 0, -20.2, 5.4, 1.9, .24, 1.9, GRN, GRN);
    W.box(f, 0, -19.6, 8.4, 9.6, 2.2, .42, CAP, CAP);
    GY.gable(W, f, -6.2, 6.2, -22.8, -19.6, -16.4, 6.85, 8.15, C('#a84238'), { ridge: C('#86322a') });
    /* 屋頂白色空調配管與機組（依空拍圖） */
    W.box(f, -10.5, -2.0, 6.25, .42, 16.0, .38, C('#e6e6e2'));
    W.box(f, 9.8, 2.0, 6.25, .42, 14.0, .38, C('#e6e6e2'));
    W.box(f, -3.5, 11.2, 6.25, 12.0, .42, .38, C('#e6e6e2'));
    W.box(f, -12.0, 5.5, 6.25, 1.8, 2.2, .95, C('#d4d6d2'));
    W.box(f, 11.6, -5.0, 6.25, 1.6, 2.0, .9, C('#d4d6d2'));
    /* 四周 1.6 m 紅磚圍牆與東北角木造管理員辦公室 */
    for (const sx of [-1, 1]) W.box(f, sx * 21.2, 2.0, .18, .55, 46, 1.55, BR2, CAP);
    W.box(f, 0, 24.8, .18, 43, .55, 1.55, BR2, CAP);
    /* 東北角木造管理員辦公室（1935 年興建；含基座、木格柵窗、黑瓦四坡頂） */
    W.box(f, 15.0, -19.2, .18, 9.8, 6.4, .48, BASE, CONCP);
    W.box(f, 15.0, -19.2, .66, 9.6, 6.2, 3.12, C('#7d4f2e'), RF2);
    /* 南面左側木格柵窗與深色室內開口 */
    W.box(f, 12.1, -16.05, 1.45, 2.2, .14, 1.45, C('#2c2420'));
    for (let lx = -1.0; lx <= 1.0; lx += .33) W.box(f, 12.1 + lx, -15.96, 1.45, .05, .08, 1.45, WOODW);
    for (let ly = 1.65; ly <= 2.75; ly += .36) W.box(f, 12.1, -15.96, ly, 2.2, .08, .05, WOODW);
    W.box(f, 16.4, -16.04, .66, 5.2, .14, 2.28, C('#261f1c'));
    GY.hip(W, f, 15.0, -19.2, 3.8, 5.5, 3.9, 3.2, .9, 2.0, 0, C('#42464a'), C('#565b60'));
    up();
    GY.site(GY, B, f, { v: -1, w: 34, d: 38, h: 6.7, y0: 1934.4, y1: 1935.5 });

    /* 2017 修復活化後：木造事務所門口四片灰褐長暖簾與階前盆栽（依 2025/2 街景照） */
    W.E = [GY.e(2017.2), 9];
    for (let ni = 0; ni < 4; ni++) {
      W.box(f, 14.35 + ni * 1.28, -15.92, 1.18, 1.12, .05, 1.78, ni % 2 ? C('#786a62') : C('#6a5d55'));
    }
    for (let pi = 0; pi < 4; pi++) {
      W.box(f, 13.6 + pi * 1.9, -15.5, .66, .42, .42, .38, C('#9c8b78'));
      W.cyl(f, 13.6 + pi * 1.9, -15.5, 1.04, .34, .18, .55, C('#4e753d'), 6);
    }
    /* 走廊暖黃紙燈籠（2017 後） */
    W.g = 1.1;
    for (let li = 0; li < 4; li++) W.cyl(f, 8.8, -15.8 - li * 1.6, 2.75, .24, .24, .38, LITE, 7);
    W.g = 0;

    /* 2. 戰後鐵皮攤販與「半樓仔」夾層時期（1955–2016.2，重現市場一度被加蓋包圍的歷史變化） */
    W.E = [GY.e(1955), GY.e(2016.2) + 80];
    const TIN1 = C('#7f8a8e'), TIN2 = C('#9c715c'), TIN3 = C('#5d6e73');
    W.box(f, -18.5, 4.0, .18, 4.2, 24.0, 3.2, TIN2, TIN1);
    W.box(f, 18.5, 6.0, .18, 4.2, 20.0, 3.0, TIN3, TIN1);
    W.box(f, 0, 19.2, .18, 24.0, 6.8, 3.1, TIN1, TIN2);
    W.box(f, 0, 19.4, 3.28, 25.0, 7.6, .35, TIN3, TIN1);

    /* 3. 2017 修復活化「合建築」：拆除鐵皮，南側空地增建清水混凝土 B 棟新樓＋木格柵立面 */
    W.E = [GY.e(2017.2), 9];
    const upB = GY.raising(GY, W, 2016.3, 2017.2);
    W.box(f, 0, 19.8, .18, 18.4, 5.8, 7.2, CONC, CONC2);
    W.box(f, 0, 19.8, 7.38, 19.0, 6.2, .42, CONC2, CAP);
    W.g = .55;
    W.box(f, 0, 22.75, 4.2, 13.6, .16, 2.1, LITE);
    W.box(f, 0, 16.85, 4.2, 13.6, .16, 2.1, LITE);
    W.g = 0;
    for (let lu = -6.0; lu <= 6.0; lu += 1.5) {
      W.box(f, lu, 22.88, 3.9, .18, .16, 3.1, WOODW, WOODW);
      W.box(f, lu, 16.72, 3.9, .18, .16, 3.1, WOODW, WOODW);
    }
    W.box(f, 0, 19.8, 3.6, 18.9, 6.3, .38, CAP, CONC2);
    upB();

    /* 4. 北側「東三水街市場」傳統菜市場（1950 起至今仍熱鬧賣菜；+80 緊密切換確保 1935 年完全不露邊） */
    W.E = [GY.e(1950), 9 + 80];
    const fM = GY.frame(232, 449, 0);
    const ASPH = C('#5d6164'), SHED = C('#6c747a'), AWNS = [C('#d44b3c'), C('#2f78b4'), C('#4b9c5c'), C('#e3a73b'), C('#d96e3a')];
    const VEG = [C('#5fa64a'), C('#df7c35'), C('#e8cb4e'), C('#c83e37')];
    W.box(fM, 0, 0, 0, 74, 15.5, .18, ASPH, ASPH);
    /* 連續遮雨棚架與鋼柱 */
    for (const sz of [-1, 1]) {
      W.box(fM, 0, sz * 5.1, 4.2, 72, 4.8, .32, SHED, C('#535a5f'));
      for (let xu = -34; xu <= 34; xu += 6.8) W.box(fM, xu, sz * 3.1, .18, .22, .22, 4.05, C('#444a4e'));
      /* 彩色帆布遮陽攤位與菜籃蔬果堆 */
      for (let i = 0; i < 12; i++) {
        const tx = -33 + i * 6.0;
        const aw = AWNS[(i + (sz > 0 ? 2 : 0)) % AWNS.length];
        W.box(fM, tx, sz * 4.5, 2.7, 5.2, 3.2, .18, aw, aw);
        W.box(fM, tx, sz * 4.9, .18, 4.8, 2.2, .95, WOODC, WOODC);
        for (let vi = -1; vi <= 1; vi++) W.box(fM, tx + vi * 1.45, sz * 4.6, 1.13, 1.1, 1.2, .45, VEG[(i + vi + 4) % VEG.length]);
      }
      /* 暖黃吊燈 */
      W.g = 1.4;
      for (let xu = -30; xu <= 30; xu += 10) W.box(fM, xu, sz * 4.0, 3.7, .35, .35, .28, LITE, LITE);
      W.g = 0;
    }
    /* 中央挑高透光頂棚 */
    W.box(fM, 0, 0, 5.0, 72, 5.6, .22, C('#9cb2ba'), C('#b3c7ce'));
    /* 東三水街入口：U 型不鏽鋼防機車欄杆、左側蒸汽小吃攤＋棕色雨庇、右側水果攤 */
    for (const bx of [-1.4, 1.4]) W.box(fM, -36.8, bx, .18, .12, .75, .95, C('#c8cdd0'));
    W.box(fM, -36.5, -5.2, 2.8, 2.4, 5.4, .22, C('#5c463c'), C('#4b3830'));
    W.box(fM, -36.2, -5.0, .18, 1.6, 3.8, .92, C('#a8adb0'));
    W.box(fM, -36.2, 5.0, .18, 2.2, 4.6, .95, WOODC);
    for (let vi = -1; vi <= 1; vi++) W.box(fM, -36.4, 5.0 + vi * 1.35, 1.13, 1.4, 1.15, .52, VEG[(vi + 4) % VEG.length]);
    /* 東三水街市場／新富市場黑色金字彩繪半圓大牌樓（CanvasTexture，面向西側巷口） */
    {
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320;
      const g = cv.getContext('2d');
      g.clearRect(0, 0, 512, 320);
      // 半圓弧形深藍黑主體
      g.beginPath(); g.arc(256, 250, 212, Math.PI, 0, false); g.closePath();
      g.fillStyle = '#151924'; g.fill();
      g.lineWidth = 5; g.strokeStyle = '#d7ad53'; g.stroke();
      // 彩繪浮雕意象：五花肉、鮮魚、鳳梨、藍衣、紅花、湯麵碗
      g.fillStyle = '#cf6d56'; g.beginPath(); g.ellipse(98, 222, 42, 20, .35, 0, 6.28); g.fill();
      g.fillStyle = '#7ea3bd'; g.beginPath(); g.ellipse(158, 118, 18, 42, -.35, 0, 6.28); g.fill();
      g.fillStyle = '#e0b84c'; g.beginPath(); g.ellipse(212, 72, 20, 28, -.1, 0, 6.28); g.fill();
      g.fillStyle = '#538c4e'; g.fillRect(204, 34, 16, 22);
      g.fillStyle = '#6db8d1'; g.beginPath(); g.ellipse(298, 86, 26, 22, 0, 0, 6.28); g.fill();
      g.fillStyle = '#c8503f'; g.beginPath(); g.ellipse(348, 118, 28, 24, .2, 0, 6.28); g.fill();
      g.fillStyle = '#d7c99f'; g.beginPath(); g.ellipse(408, 215, 34, 24, 0, 0, 6.28); g.fill();
      // 中央金色倒三角飾片
      g.fillStyle = '#d9b355'; g.beginPath(); g.moveTo(240, 48); g.lineTo(272, 48); g.lineTo(256, 138); g.closePath(); g.fill();
      // 金色大字標題
      g.fillStyle = '#f2ce74'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '700 32px "Noto Sans TC", sans-serif'; g.fillText('東三水街市場', 256, 178);
      g.font = '700 30px "Noto Sans TC", sans-serif'; g.fillText('新富市場', 256, 214);
      g.fillStyle = '#d8c9a8'; g.font = '500 13px sans-serif'; g.fillText('Dongsanshui Street Market / Xinfu Market', 256, 238);
      // 下方黑色 LED 跑馬燈看板
      g.fillStyle = '#0c1014'; g.fillRect(108, 254, 296, 48);
      g.strokeStyle = '#384048'; g.lineWidth = 3; g.strokeRect(108, 254, 296, 48);
      g.fillStyle = '#6fe6ff'; g.font = '700 20px "Noto Sans TC", sans-serif'; g.fillText('歡迎光臨萬華東三水街市場', 256, 278);
      const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding;
      /* 東三水街入口意象彩繪牌樓與 LED 跑馬燈：2015 年「市場小學／入口意象微改造」後才出現（不可在 1947 年等早期年份出現） */
      const archM = GY.patch(new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .15, side: T.DoubleSide, fog: true }), GY.uE);
      archM.customProgramCacheKey = () => 'gyArch';
      const archG = new T.PlaneGeometry(12.8, 8.0);
      const ae = []; for (let i = 0; i < archG.attributes.position.count; i++) ae.push(GY.e(2015), 89, 0);
      archG.setAttribute('aE', new T.Float32BufferAttribute(ae, 3));
      /* 2017 B 棟（合建築）屋頂鋸齒狀斜肋天窗（依 Google 空拍圖） */
      const oldE = W.E; W.E = [GY.e(2017.2), 9];
      for (let si = -6; si <= 6; si += 3) {
        W.box(f, si, 19.6, 7.82, 1.6, 5.0, .48, C('#d4d6d2'), C('#bfc2be'));
      }
      W.E = oldE;
      const arch = new T.Mesh(archG, archM);
      /* 東三水街市場／新富市場牌樓實際位於「康定路 × 三水街口」（308 康定路，往西對齊康定路東緣） */
      arch.position.set(175.0, 5.8, 449.0);
      arch.rotation.y = -Math.PI / 2;
      arch.renderOrder = 3;
      GY.root.add(arch);
      if (typeof GY.today !== 'undefined') { const a2 = arch.clone(); GY.today.add(a2); }
    }

    /* 5. 周邊萬華鄰房與巷弄街屋（呼應入口照片：右側深灰直格柵大樓＋7-ELEVEN、左側米灰老宅＋鐵皮斜頂、兩側連棟街屋） */
    const mkHouse = (cx, cz, w, d, h, wallC, roofC, winC = GL, stripes = false, has711 = false) => {
      const fh = GY.frame(cx, cz, 0);
      W.box(fh, 0, 0, 0, w, d, h, wallC, roofC);
      W.box(fh, 0, 0, h, w + .5, d + .5, .45, roofC, roofC);
      W.g = .28;
      for (let fy = 3.6; fy < h - 1.2; fy += 3.1) {
        const nw = Math.max(1, Math.floor(w / 4.2));
        for (let wi = 0; wi < nw; wi++) {
          const wu = -w / 2 + (wi + .5) * (w / nw);
          W.box(fh, wu, d / 2 + .08, fy, 1.5, .12, 1.35, winC);
          W.box(fh, wu, -d / 2 - .08, fy, 1.5, .12, 1.35, winC);
        }
        const nd = Math.max(1, Math.floor(d / 4.2));
        for (let di = 0; di < nd; di++) {
          const dv = -d / 2 + (di + .5) * (d / nd);
          W.box(fh, w / 2 + .08, dv, fy, .12, 1.5, 1.35, winC);
          W.box(fh, -w / 2 - .08, dv, fy, .12, 1.5, 1.35, winC);
        }
      }
      W.g = 0;
      if (stripes) {
        for (let su = -w / 2 + 1.0; su < w / 2 - .5; su += 1.6) {
          W.box(fh, su, -d / 2 - .12, 3.6, .35, .22, h - 3.8, C('#2c3135'));
          W.box(fh, su, d / 2 + .12, 3.6, .35, .22, h - 3.8, C('#2c3135'));
        }
      }
      if (has711) {
        // 一樓便利商店橘綠紅三色招牌帶
        W.box(fh, -w / 2 - .18, 0, 2.75, .22, d * .85, .36, C('#f28522'));
        W.box(fh, -w / 2 - .18, 0, 3.11, .22, d * .85, .36, C('#1b874b'));
        W.box(fh, -w / 2 - .18, 0, 3.47, .22, d * .85, .30, C('#e03a2d'));
      }
    };
    /* 康定路 × 三水街口右側深灰直條紋格柵大樓＋7-ELEVEN（1990 後）與左側米灰老宅＋鐵皮斜頂（1960 後） */
    W.E = [GY.e(1990), 89];
    mkHouse(182.5, 466, 12.5, 13.5, 17.5, C('#4a4e52'), C('#3c4044'), GL, true, true);
    W.E = [GY.e(1960), 89];
    mkHouse(182.5, 432, 13.0, 10.5, 10.5, C('#c7c0b3'), C('#6c747a'), GL, false, false);
    GY.hip(W, GY.frame(182.5, 432, 0), 0, 0, 10.95, 6.8, 5.5, 4.0, 1.8, 2.0, 0, C('#5d6569'), C('#7a8286'));
    /* 新富町東西南三側萬華緊密鐵皮加蓋街屋（依空拍圖紅／綠／米／灰鐵皮屋頂） */
    mkHouse(198, 486, 11.5, 18.0, 9.6, C('#b9a796'), C('#708876'));
    mkHouse(198, 502, 11.0, 12.0, 12.2, C('#c9c3b8'), C('#b85240'));
    mkHouse(266, 466, 12.0, 14.0, 11.0, C('#c4bdb0'), C('#6a8272'));
    mkHouse(266, 482, 12.5, 16.0, 13.8, C('#a89b8d'), C('#d2cbb6'));
    mkHouse(266, 498, 11.8, 13.0, 8.8, C('#c9b8a4'), C('#727d82'));
  }

  /* ---------- 1709：河邊的草屋、市集 ---------- */
  B.E = [-9, .45]; for (const [x, z, a] of [[-186, -9, .1], [-172, 24, 3], [-160, -7, .2], [-148, 25, 3.1], [-134, -5, 0], [-118, 24, 3.2], [-104, -6, .1], [-82, 20, 3], [-66, -9, .3], [-40, 16, 3.1], [-14, -13, 0], [18, 10, 3], [50, -17, .2], [-176, 52, 1.5], [-150, 58, 1.4], [-120, 60, 1.6], [-168, -34, .4]]) hut(GY.frame(x, z, a + (r() - .5) * .2), 5.5 + r() * 2.5, 4.4 + r() * 1.2);
  const YAM = pal(['#a5644a', '#94533f']), BK = pal(['#b08a54', '#9c7a48']); for (let i = 0; i < 34; i++) { const x = -204 + r() * 74, z = GY.zo(x) + (r() < .5 ? -1 : 1) * (2 + r() * 2.4), f = GY.frame(x, z, r() * 3); B.E = [-9, x < -150 ? 2.35 : .5]; if (r() < .2) { for (const u of [-1.1, 1.1]) for (const v of [-.8, .8]) B.box(f, u, v, 0, .1, .1, 2, WOOD[1]); B.quad(f(-1.4, 2, -1.1), f(1.4, 2, -1.1), f(1.4, 2.4, 1.1), f(-1.4, 2.4, 1.1), pick(THATCH)) } B.cyl(f, 0, 0, 0, .28, .4, .36, pick(BK), 6); B.cyl(f, 0, 0, .36, .36, .1, .2, pick(YAM), 6); B.cyl(f, .9, .2, 0, .26, .36, .34, pick(BK), 6) }

  /* ---------- 清領時期祖師廟周邊水文地貌：蓮花池沼澤、西門外水田水塘與荒塚（1709–1908 前） ---------- */
  const tr = [], QEND = 2.92 + 40;
  /* 保證朝上 (+y) 法線的多邊形水面／泥岸，避免背面受光變暗或被吃掉 */
  const cap = (pts, y, col) => {
    for (const t of T.ShapeUtils.triangulateShape(pts.map(p => new T.Vector2(p[0], p[1])), [])) {
      const a = pts[t[0]], b = pts[t[1]], c = pts[t[2]];
      const ey = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (ey > 0) B.tri([a[0], y, a[1]], [c[0], y, c[1]], [b[0], y, b[1]], col);
      else B.tri([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], col);
    }
  };
  const pond = (cx, cz, rx, rz, seed, E, lotus) => {
    const pr = GY.rand(seed), n = 14, bank = [], wat = [];
    for (let i = 0; i < n; i++) {
      const th = i / n * Math.PI * 2, k = .82 + .22 * Math.sin(th * 3 + seed) + .12 * (pr() - .5);
      bank.push([cx + Math.cos(th) * rx * k, cz + Math.sin(th) * rz * k]);
      wat.push([cx + Math.cos(th) * rx * k * .84, cz + Math.sin(th) * rz * k * .84]);
    }
    B.E = E;
    cap(bank, .15, C('#7d7154'));
    cap(wat, .22, C(lotus ? '#426f72' : '#4b7a82'));
    /* 岸邊蘆葦與沼澤草叢 */
    const REED = pal(['#566f3d', '#687d44', '#4a6234']);
    for (let i = 0; i < n; i++) {
      if (pr() < .3) continue;
      const p = bank[i], q = wat[i], mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
      const rf = GY.frame(mx, mz, pr() * 3.14);
      B.box(rf, 0, 0, .15, 1.4 + pr() * 1.4, 1.1 + pr(), .5 + pr() * .6, GY.pick(pr, REED));
    }
    if (lotus) {
      const PAD = C('#3f7339'), FLW = C('#e6a3b0');
      for (let i = 0; i < Math.round(rx * rz / 38); i++) {
        const th = pr() * Math.PI * 2, rr = Math.sqrt(pr()) * .68;
        const lx = cx + Math.cos(th) * rx * rr, lz = cz + Math.sin(th) * rz * rr;
        const lf = GY.frame(lx, lz, 0);
        B.cyl(lf, 0, 0, .24, .85 + pr() * .45, .85 + pr() * .45, .04, PAD, 6);
        if (pr() < .32) B.cyl(lf, (pr() - .5) * .6, (pr() - .5) * .6, .28, .24, .09, .24, FLW, 5);
      }
    }
  };
  /* 蓮花池與低濕沼澤（祖師廟南側，龍山寺東北與八甲庄之間） */
  pond(186, 212, 34, 23, 1853, [-9, QEND], true);
  pond(152, 248, 22, 16, 1854, [-9, QEND], true);
  pond(224, 182, 15, 11, 1855, [-9, QEND], false);

  /* 西門外水田（含田埂）與水塘（1709–1908 前） */
  {
    const PADDY = pal(['#5e826c', '#698a5b', '#527874', '#748f56']), BUND = C('#7c864b');
    const paddyBlock = (x0, z0, x1, z1, cw, cd) => {
      B.E = [-9, QEND];
      for (let px = x0; px < x1 - 4; px += cw) for (let pz = z0; pz < z1 - 4; pz += cd) {
        const w = Math.min(cw, x1 - px), d = Math.min(cd, z1 - pz), cx = px + w / 2, cz = pz + d / 2;
        if (Math.hypot(cx - 318, cz + 88) < 19 || Math.hypot(cx - 405, cz + 62) < 21 || Math.hypot(cx - 412, cz - 34) < 18) continue;
        if (cx > 390 && cz < -90) continue;
        const pf = GY.frame(cx, cz, 0);
        B.box(pf, 0, 0, -.04, w - 1.2, d - 1.2, .2, pick(PADDY));
        B.box(pf, 0, -d / 2 + .5, 0, w, 1, .38, BUND);
        B.box(pf, -w / 2 + .5, 0, 0, 1, d, .38, BUND);
      }
    };
    paddyBlock(290, -142, 455, -52, 26, 22);
    paddyBlock(372, 12, 448, 62, 24, 22);
    pond(318, -88, 16, 11, 1871, [-9, QEND], false);
    pond(405, -62, 18, 13, 1872, [-9, QEND], false);
    pond(412, 34, 15, 11, 1873, [-9, QEND], false);
  }

  /* 外圍荒塚／墓埔（東北側低地邊緣，1908 市區改正前遷葬） */
  {
    const gr = GY.rand(1895), MOUND = pal(['#7a874f', '#8f7e62']), STONE = C('#8f908a');
    B.E = [-9, QEND];
    for (let i = 0; i < 10; i++) {
      const gx = 394 + (i % 5) * 13 + (gr() - .5) * 6, gz = -128 + Math.floor(i / 5) * 18 + (gr() - .5) * 7;
      const gf = GY.frame(gx, gz, (gr() - .5) * .3);
      B.cyl(gf, 0, 0, 0, 2.4 + gr() * .8, 1, .85 + gr() * .3, GY.pick(gr, MOUND), 7);
      B.box(gf, 0, 1.75, 0, .42, .14, .72, STONE);
    }
  }

  /* 祖師廟北側巷弄與後院竹榕樹 */
  for (const [x, z, h] of [[282, -46, 7.5], [306, -46, 8.2], [328, -45, 7], [360, -24, 8], [362, -6, 7.5], [359, 10, 8.5]]) tr.push({ x, z, s: h, a: r() * 6, E: [-9, QEND] });

  /* ---------- 其他街區（只求疏密） ---------- */
  const snap = GY.RD.snapper(), onRd = (q, m) => { const o = GY.RD.near(q.x + GY.OX, q.z + GY.OZ, 1600, 1938); return o && o.d < m };   /* 房子沿路排、樹不長在路上（js/gy-roads.js） */
  const used = [[-220, 276, -32, 42], [195, 334, -48, 22], [330, 368, -42, 26], [120, 252, 160, 276], [285, 465, -148, -46], [368, 456, 8, 66], [-26, 30, 20, 240], [50, 106, -194, 152], [-170, -116, 30, 134], [-88, -36, 26, 154], [100, 154, 14, 134], [-16, 26, -54, 0], [-34, 34, 284, 378], [170, 282, 352, 388], [206, 258, 450, 505]];
  for (let gx = -560; gx < 760; gx += 17) for (let gz = -760; gz < 760; gz += 15) {
    const x = gx + r() * 6, z = gz + r() * 5; if (GY.bankD(x, z) > -14 || FC.off(x + GY.OX, z + GY.OZ) < 58 || FC.railD(x + GY.OX - FC.OX, z + GY.OZ - FC.OZ) < 20 || used.some(b => x > b[0] - 7 && x < b[1] + 7 && z > b[2] - 6 && z < b[3] + 6)) continue;
    /* 市街擴張（示意）：先沿貴陽街與往龍山寺的舊街，1853 填滿兩者之間，1908 往外 */
    const d = Math.min(Math.hypot(Math.max(0, Math.abs(x - 40) - 190), z), Math.hypot(x, Math.max(0, Math.abs(z - 170) - 170))), s = d < 46 ? 1 : d < 125 ? 2 : d < 300 ? 3 : 0, q = r();
    if (s && q < (s === 3 ? .62 : .82)) { const ew = r() < .7, w = 9 + r() * 6, dd = 7 + r() * 2, a0 = (ew ? 0 : Math.PI / 2) + (r() - .5) * .12, k = snap(x + GY.OX + Math.cos(a0) * w / 2 - Math.sin(a0) * dd / 2, z + GY.OZ + Math.sin(a0) * w / 2 + Math.cos(a0) * dd / 2, 1600, 1932, w / 2, dd), a1 = k ? Math.atan2(-k.n[0], k.n[1]) : a0, hx = k ? k.x - GY.OX - Math.cos(a1) * w / 2 : x, hz = k ? k.z - GY.OZ - Math.sin(a1) * w / 2 : z, f = GY.frame(hx, hz, a1), e = 2.7 + r() * .8, wl = r() < .5 ? pick(BRICK) : pick(PLAS), t = r() * .22; B.E = xq(hx, hz, [s - t, 3.44 + r() * .16 + 40]); if (k === false || k && used.some(b => k.x - GY.OX > b[0] - 5 && k.x - GY.OX < b[1] + 5 && k.z - GY.OZ > b[2] - 5 && k.z - GY.OZ < b[3] + 5)) B.E = [99, 99]; B.box(f, w / 2, dd / 2, 0, w - .5, dd - .8, e, wl); GY.gable(B, f, 0, w, 0, dd / 2, dd, e, e + 2 + r() * .5, pick(ROOF), { ridge: pick(PLAS) }); for (const u of [.25, w - .25]) B.tri(f(u, e, .4), f(u, e, dd - .4), f(u, e + 1.9, dd / 2), wl); if (r() < .5) tr.push({ x: x + 8, z: z + 7, s: 5 + r() * 4, E: xq(x + 8, z + 7, [-9, s - .1]) }) }
    else if (r() < (s ? .8 : .34)) tr.push({ x, z, s: 5 + r() * 6, a: r() * 6, E: xq(x, z, [-9, s ? s - .1 + r() * .1 : 3.3]) }); else if (!s && r() < .5) { const f = GY.frame(x, z, .15); B.E = [d < 420 ? .8 : 1.8, 3.25]; B.box(f, 0, 0, -.6, 14, 12, .72 + r() * .05, pick(pal(['#98a35c', '#86984f', '#aaa766', '#7a9050']))) }
  }
  for (const [x, z, h] of [[-52, 34, 9], [214, -28, 9], [256, 2, 8], [-198, -14, 9], [-196, 24, 8], [18, -58, 8]]) tr.push({ x, z, s: h, E: [-9, 3.25] });
  for (let i = 0; i < 26; i++) { const x = -190 + r() * 380, z = GY.zc(x) + (r() < .5 ? -1 : 1) * (7 + r() * 14); tr.push({ x, z, s: 5 + r() * 5, a: r() * 6, E: [-9, .62] }) }
  { const k = tr.filter((q, i) => i % 3 && !onRd(q, .8)), m = tr.filter((q, i) => i % 3 === 0 && !onRd(q, .8)); GY.inst(GY.TREE('#5d7a42'), k, [GY.root]); GY.inst(GY.TREE('#6f8a45', true), m, [GY.root]) }

  /* ---------- 1908 → 今天：官方實測的量體，換年代時照工法蓋（js/fc-skin.js） ---------- */
  const SB = FC.plain(), BE = GY.bE = new Map();   /* bE＝每塊輪廓蓋好的 e，js/gy-today.js 的窗戶、招牌要等牆蓋好 */
  { const FC = pal(['#cdc8be', '#bfbbb2', '#b3b1ab', '#c4baac', '#adb0b1', '#bda791', '#a89d93']), D = CITYWH.N, YR = GY.yrs('wh'), KP = SB, NIL = new GY.Batch(); let qi = -1; for (const b of D) { qi++; if (GYG.old(b.slice(2))) continue; const [zmx, zmz] = JNF.cent(b.slice(2)); if (zmx > 2619 && zmx < 2678 && zmz > -686 && zmz < -645) continue; const shinfuIn = (zmx > 2553 && zmx < 2601 && zmz > -193 && zmz < -144) || (zmx > 2539 && zmx < 2615 && zmz > -211 && zmz < -191); const p = []; for (let i = 2; i < b.length; i += 2) p.push([b[i] - GY.OX, b[i + 1] - GY.OZ]); if (p.length < 3) continue; const B = shinfuIn || XIE.own(b) || OLDH.own(b) || BKHIST.own(b) || GY.lungIn(b) ? NIL : KP;   /* 謝宅與新富町文化市場／東三水街市場另外細畫；亂數照抽，其他房子的顏色和年份才不會跟著變 */ const c = pick(FC); const m = p.reduce((s, v) => [s[0] + v[0] / p.length, s[1] + v[1] / p.length], [0, 0]); B.E = GY.built(GY, 'wh', YR(qi), b[0], r, B, y => B.prism(p.map(v => [m[0] + (v[0] - m[0]) * .97, m[1] + (v[1] - m[1]) * .97]), 0, y, c, c.clone().multiplyScalar(1.08))); BE.set(b, B.E[0]); B.prism(p, 0, b[0], c, c.clone().multiplyScalar(1.08)) } }
  B.done([GY.root]); SB.done([GY.root]); W.done([GY.root, GY.today])
};
