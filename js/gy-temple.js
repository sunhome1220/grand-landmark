/* 貴陽街時間軸：廟宇（紅瓦燕尾脊、廟埕、香爐）。
   史實：建成年份、座向、開間（見各廟註解）。示意：柱位、屋脊高度、顏色、廟埕大小；1853 以前的樣子沒有圖面，都用同一種閩南式殿宇表示。
   青山宮現在的前殿是 1938 年改建的重簷歇山，後殿 1979 年改成三層鋼筋混凝土樓閣（文化局、關鍵評論網廟宇專欄） */
{
  const C = GY.col, RD = C('#8d2f22'), GO = C('#c39a4c'), ST = C('#a9a498'), DK = C('#2a1a15'), GL = C('#ffd9a0');
  /* 殿：f 的 u 沿廟面、v 往殿內，v=0 是前簷柱線 */
  GY.hall = (B, f, { w, d = 9, eave = 4.1, H = 2.5, lift = .9, roof = '#98503c', stairs = true, step = .55, hip = false, body = '#8a3b2b' }) => {
    const hw = w / 2, cw = w * .21, RF = C(roof), WD = C(body), ridge = C('#cdb08e'), y0 = .4, vr = d * .42, n0 = B.g;
    B.box(f, 0, d / 2 - 1.1, 0, w + 1.4, d + 3, y0, C('#b3aa99')); if (stairs) B.box(f, 0, -2.9, 0, w * .5, .8, .2, C('#a69d8d'));
    for (const u of [-hw + .35, -cw, cw, hw - .35]) B.box(f, u, 0, y0, .5, .5, eave - y0, ST);
    B.box(f, 0, d / 2 + .9, y0, w - .4, d - 2, eave - y0 + .2, WD); B.box(f, 0, 1.75, y0, w - .5, .2, 1, ST); B.box(f, 0, 0, eave - .5, w - .1, .36, .5, RD); B.box(f, 0, -.06, eave - .75, w - .4, .2, .25, GO);
    B.g = .55; for (const [u, k] of [[0, 1], [-(cw + hw) / 2, .72], [(cw + hw) / 2, .72]]) { const dw = (k > .9 ? cw * 2 : hw - cw) * .56, h = Math.min(eave - 1.3, 2.9) * (k > .9 ? 1 : .88); B.g = 0; B.box(f, u, 1.72, y0, dw + .4, .22, h + .2, RD); B.g = .9; B.box(f, u, 1.66, y0, dw, .22, h, DK) }
    B.g = 1; for (const u of [-cw * .75, cw * .75, -hw * .8, hw * .8]) B.cyl(f, u, -.55, eave - 1.45, .26, .26, .62, C('#c5402c'), 6); B.g = n0;
    /* 山牆 */ for (const s of [-1, 1]) B.tri(f(s * (hw - .05), eave, -.3), f(s * (hw - .05), eave, d - .1), f(s * (hw - .05), eave + H * .93, vr), C('#b0644a'));
    B.g = .12; const o = { rh: .45, n: 8, ridge }; if (hip) { GY.hip(B, f, 0, d / 2, eave, hw + 1.4, d / 2 + 1.5, hw * .8, d * .3, H * .5, .8, RF); B.g = n0; B.box(f, 0, d / 2, eave + H * .42, w * .78, d * .56, H * .4 + .5, RD); B.g = .12; const g = (u, y, v) => f(u, y, v + d / 2); GY.hip(B, g, 0, 0, eave + H * .8 + .5, hw * .96, d * .42, hw * .74, .5, H * .55, .7, RF); GY.gable(B, g, -hw * .82, hw * .82, -1.5, 0, 1.5, eave + H * 1.2 + .5, eave + H * 1.42 + .5, RF, { ...o, lift, tail: 1.6 }) }
    else { GY.gable(B, f, -hw - .3, hw + .3, -1.3, vr, d + .5, eave, eave + H, RF, { ...o, lift, tail: 1.5 }); if (step) { GY.gable(B, f, -cw - .5, cw + .5, -1.5, vr, d * .8, eave + step, eave + H + step, RF, { ...o, n: 4, lift: lift * .55, tail: 1.2 }); B.g = n0; B.box(f, 0, -.9, eave, cw * 2 + .4, .2, step, RD) } }
    B.g = n0
  };
  /* 廟埕上的香爐 */
  GY.incense = (B, f, u, v) => { B.cyl(f, u, v, 0, .5, .4, .4, C('#6d675a'), 8); B.cyl(f, u, v, .4, .4, .7, .6, C('#5e5a4a'), 8); B.g = 1; B.cyl(f, u, v, 1, .45, .3, .12, GL, 8); B.g = 0 };
  /* 廊、護龍：長條硬山 */
  GY.wing = (B, f, u, v0, v1, w, h, roof = '#ab583e') => { const m = (v0 + v1) / 2, L = v1 - v0, k = (a, y, b) => f(u + b, y, m + a); B.box(f, u, m, 0, w - .5, L - .4, h, C('#a2614b')); GY.gable(B, k, -L / 2, L / 2, -w / 2, 0, w / 2, h, h + w * .27, C(roof), { n: 4, lift: .25 }); for (const s of [-1, 1]) B.tri(k(s * (L / 2 - .2), h, -w / 2 + .3), k(s * (L / 2 - .2), h, w / 2 - .3), k(s * (L / 2 - .2), h + w * .25, 0), C('#a2614b')) };
}
/* 全部地標。each：{ n 名稱, y 建成年, E [出現, 消失], at 標籤位置, box 半透明量體 [x,z,寬,深,高], now＝今天場景也要補上（主頁那裡只有方塊） } */
GY.LM = (() => {
  const e = GY.e, G = GY.RAMP;
  return [
    { n: '龍山寺', y: 1738, E: [e(1738) + G, 9], at: [0, 17, 316], box: [0, 322, 34, 58, 13] },
    { n: '新興宮（媽祖廟）', y: 1746, E: [e(1746) + G, e(1943)], at: [4.6, 11, -20], box: [4.6, -24, 15, 32, 9] },
    { n: '清水巖祖師廟', y: 1787, E: [1, 9], at: [286, 12, -17], box: [292, -14, 40, 32, 10] },
    { n: '青山宮', y: 1856, E: [e(1856) + G, 9], at: [-36, 13, 16], box: [-36, 27, 13, 32, 9] },
    { n: '剝皮寮街屋', y: 1880, ys: '清末至日治', E: [2.9, 9], at: [226, 11, 368], box: [226, 371, 96, 16, 8] },
    { n: '新富市場', y: 1935, E: [e(1935) + G * .4, 9], at: [232, 10, 480], box: [232, 480, 34, 40, 7] },
    { n: '華江橋', y: 1968, E: [e(1968), 9], at: [-1545, 24, 488], box: null },
    { n: '新碩鼎和', y: 2019, E: [3.62, 9], at: [159, 72, -33], box: [159, -33, 26, 30, 65] }]
})();
