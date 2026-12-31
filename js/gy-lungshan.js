/* 貴陽街時間軸：龍山寺的興建與歷次增修（Sean 2026/12/31：「1738 創建年是空草原，龍山寺沒出現」「1945…空襲損毀沒演」「焦黑正殿觀音倖存」「創建到動工、完工、增修應該會花很多年」）。
   史實（艋舺龍山寺《280 紀念特刊》大事記，old.lungshan.org.tw）：1738/5/18 動土；1740/2/8 中殿竣工安座；1815/6/5 地震，除佛座外全倒，10/18 重修竣工；1867/8/20 颱風暴雨毀四壁，10/8 再修築；
     1920/1/18 起改成宮殿式，1924/2/23 竣工；1945 年空襲正殿與右廂燒毀，觀世音菩薩燻黑倖存，7/10 重修動工、12/30 簡略修好；1952 年正殿重建開工，1957/8/18 竣工（同一本的獻詞寫 1959 年，這裡照大事記）。
   說法不一：大事記寫燒毀「右廂」，維基百科寫「左廊」。廟的左右從神明往外看、從參拜者往裡看剛好相反，兩種說法都可能是東側，這裡畫東側（推估）。
   示意：1920 年以前的規模、格局與外形（1740 年只畫中殿；前殿和護龍何時加建查不到，畫在 1755–1760 年）、工地與鷹架、毀損的細部、1945 年底簡修的樣子。1924 年以後用現在的平面。
   換樣子的地方消失值加 80，照 js/gy-core.js GY.patch 的規則直接換；era 的 build＝[起, 迄, 高]，同一段時間裡由低往高一面一面蓋出來 */
/* 官方輪廓資料裡龍山寺自己的幾塊素色量體：這裡已經有模型，不再畫，否則會像一堆白盒子蓋在廟上 */
GY.RAID = 1944.65;   /* 和 js/fc-1945.js 的 FC.RAID 相同 */
GY.lungIn = b => { const [x, z] = JNF.cent(b.slice(2)), u = x - GY.OX, v = z - GY.OZ; return Math.abs(u) < 25 && v > 287 && v < 372 };
GY.lungshan = W => {
  const B = new GY.Batch(), C = GY.col, e = GY.e, r = GY.rand(1738), f = GY.frame(0, 352, 0, true), g = (k, u0 = 0) => (u, y, v) => f(u + u0, y, v + k), PV = C('#b5ab99'), ST = C('#a9a498'), CH = ['#2b2623', '#38302b', '#1f1c1a', '#463b34'].map(C), TL = ['#8a4a38', '#754032', '#5c3a30'].map(C), WD = ['#9b7347', '#86613b', '#a9824f'].map(C), BM = C('#a58a52');
  const era = (Q, a, b, fn, build) => {
    const E0 = Q.E, n = GY.LAMP.length, own = Object.prototype.hasOwnProperty.call(Q, 'put'), put = Q.put; Q.E = [e(a), b ? e(b) + 79.998 : 89];
    if (build) Q.put = function (P, col) { const k = this.E, h = Math.min(1, Math.max(...P.map(p => p[1])) / build[2]); this.E = [e(build[0] + (build[1] - build[0]) * h), k[1]]; GY.Batch.prototype.put.call(this, P, col); this.E = k };
    fn(Q); if (own) Q.put = put; else delete Q.put; Q.E = E0;
    for (let i = n; i < GY.LAMP.length; i++) GY.LAMP[i][2] = [e(build ? build[1] : a), b ? e(b) : 9]   /* 燈沒有加 80 的規則 */
  };
  const heap = (Q, q, u, v, lu, lv, h, n, pal) => { for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()), s = .4 + r() * 1.3, k = GY.frame(...(p => [p[0], p[2]])(q(u + Math.cos(a) * d * lu / 2, 0, v + Math.sin(a) * d * lv / 2)), r() * 3); Q.box(k, 0, 0, 0, s * 1.5, s, Math.max(.32, h * (1 - d) * (.5 + r() * .6)), GY.pick(r, pal)) } };
  /* 斜倒的樑柱 */
  const beam = (Q, q, u, v, L, a, y0, y1, t, c) => { const x = Math.cos(a) * L / 2, z = Math.sin(a) * L / 2, nx = -Math.sin(a) * t / 2, nz = Math.cos(a) * t / 2, P = (s, k, h) => q(u + s * x + k * nx, (s < 0 ? y0 : y1) + h, v + s * z + k * nz); Q.quad(P(-1, -1, t), P(1, -1, t), P(1, 1, t), P(-1, 1, t), c); for (const k of [-1, 1]) Q.quad(P(-1, k, 0), P(1, k, 0), P(1, k, t), P(-1, k, t), c); for (const s of [-1, 1]) Q.quad(P(s, -1, 0), P(s, 1, 0), P(s, 1, t), P(s, -1, t), c) };
  const scaf = (Q, q, w, d, h) => { for (const s of [-1, 1]) for (let u = -w / 2; u <= w / 2 + .1; u += w / Math.round(w / 3)) Q.box(q, u, s * d / 2, 0, .14, .14, h, BM); for (const s of [-1, 1]) for (let v = -d / 2; v <= d / 2 + .1; v += d / Math.round(d / 3)) Q.box(q, s * w / 2, v, 0, .14, .14, h, BM); for (let y = 2; y < h; y += 2) { for (const s of [-1, 1]) { Q.box(q, 0, s * d / 2, y, w, .12, .12, BM); Q.box(q, s * w / 2, 0, y, .12, d, .12, BM) } } };
  const stock = (Q, u, v) => { for (let i = 0; i < 9; i++) Q.box(f, u, v + (i % 5 - 2) * .5, (i > 4 ? .5 : 0) + .02, 6, .42, .42, GY.pick(r, WD)); Q.box(f, u + 6, v, 0, 2.6, 1.8, 1.1, C('#a0644f')); Q.box(f, u + 9, v + .4, 0, 1.8, 1.6, .8, ST) };
  /* 觀音像：照實際尺寸，像連蓮座高 1.92 公尺、連火焰背光 2.65 公尺，基座寬 1.30、深 1.05 公尺（世界宗教博物館「艋舺龍山寺」頁 www.mwr.org.tw/2009rs/ch/4_3.htm；192 公分含不含基座，原文沒寫明，這裡當作含）。
     像約塑於同治年間（同頁），更早的樣子與 1945 年背光是否留下都查不到，畫成一樣是示意。面南（−v） */
  const guanyin = (Q, q, v, y, soot) => {
    const M = C(soot ? '#54432c' : '#b28a3c'), D = C(soot ? '#332b22' : '#8d6a2c'), L = C(soot ? '#6a5333' : '#cfa64e'), F = C(soot ? '#3e3123' : '#c0702c'), cy = (y0, r0, r1, h, c, n = 14, dv = 0, kx = 1, kz = 1) => Q.cyl((u, yy, w) => q(u * kx, yy, v + dv + w * kz), 0, 0, y + y0, r0, r1, h, c, n);
    Q.box(q, 0, v, 0, 3, 2.4, y, C(soot ? '#5d564e' : '#a9a498'));
    cy(0, .65, .56, .16, D, 14, 0, 1, .81); cy(.16, .5, .64, .14, M, 14, 0, 1, .81); cy(.3, .62, .5, .22, M, 14, 0, 1, .81);   /* 基座、盤腿 */
    cy(.52, .34, .36, .5, M, 12, .04, 1, .8); cy(1.02, .36, .12, .16, M, 12, .04, 1, .8); cy(1.18, .1, .1, .06, L, 8, .02); cy(1.24, .14, .18, .16, L, 10, .02); cy(1.4, .18, .15, .16, L, 10, .02); cy(1.56, .17, .15, .1, D, 10, .02); cy(1.66, .11, .04, .26, D, 8, .02);   /* 身、頭、寶冠，頂高 1.92 */
    for (const s of [-1, 1]) Q.box(q, s * .4, v - .06, y + .5, .16, .26, .5, M); Q.box(q, 0, v - .34, y + .5, .44, .2, .13, L);
    /* 火焰背光：上尖的一片，正反兩面 */
    const P = [[.34, .3], [.62, .75], [.74, 1.3], [.6, 1.85], [.34, 2.3], [0, 2.65]], w = v + .36; for (let i = 0; i < 5; i++) { const [a, h] = P[i], [b, k] = P[i + 1]; for (const [d, z] of [[-.03, 1], [.03, -1]]) { const X = [q(-a * z, y + h, w + d), q(a * z, y + h, w + d), q(b * z, y + k, w + d), q(-b * z, y + k, w + d)]; Q.quad(...X, F) } for (const s of [-1, 1]) Q.quad(q(s * a * .72, y + h + .06, w - .07), q(s * a, y + h, w - .07), q(s * b, y + k, w - .07), q(s * b * .72, y + k - .03, w - .07), L) }
  };

  /* ---------- 1738–1740 動土、立架、中殿竣工 ---------- */
  const yard = (Q, w, d, v) => Q.box(f, 0, v, 0, w, d, .12, PV);
  era(B, 1737.5, 1740.3, Q => { Q.box(f, 0, 22, 0, 34, 42, .08, C('#a58d63')); stock(Q, -9, 6); stock(Q, 5, 9); heap(Q, f, 12, 34, 7, 6, 1.6, 16, [C('#9c8055'), C('#8a7048')]); for (let u = -16; u < 17; u += 2.2) for (const v of [2, 43]) if (Math.abs(u) > 3 || v > 9) Q.box(f, u, v, 0, .12, .12, 1.3, BM); for (const v of [2, 43]) for (const s of [-1, 1]) Q.box(f, s * 10, v, .9, 13, .08, .1, BM) });
  era(B, 1737.5, 1740.3, Q => { const q = g(23); Q.box(q, 0, 6, 0, 17.4, 14, .42, ST); for (const u of [-7, -3.3, 3.3, 7]) for (const v of [.3, 4.2, 8, 11.6]) Q.box(q, u, v, .4, .42, .42, 4.6 + (v > 3 && v < 9 ? 2 : 0), GY.pick(r, WD)); for (const v of [.3, 11.6]) Q.box(q, 0, v, 4.7, 15, .36, .36, WD[0]); for (const v of [4.2, 8]) Q.box(q, 0, v, 6.7, 15, .36, .36, WD[1]) });
  const old1 = Q => { const q = g(23); yard(Q, 34, 42, 22); GY.incense(Q, f, 0, 15); GY.hall(Q, q, { w: 15, d: 12, eave: 4.7, H: 3.3, lift: .9, roof: '#96543f' }); guanyin(Q, q, 9, 1, false) };
  era(B, 1738.4, 1814.5, old1, [1738.4, 1739.9, 9]);
  /* ---------- 前殿、護龍（年份推估） ---------- */
  const old2 = Q => { GY.hall(Q, f, { w: 22, d: 8, eave: 4.2, H: 2.6, lift: .9, roof: '#96543f' }); for (const s of [-1, 1]) GY.wing(Q, f, s * 14.5, 2, 38, 5.6, 3.3, '#a1573f') };
  era(B, 1755, 1814.5, old2, [1755, 1760, 7]);
  /* ---------- 1815 地震：除佛座外全倒，當年重修 ---------- */
  era(B, 1814.5, 1815.5, Q => { yard(Q, 34, 42, 22); const q = g(23); Q.box(q, 0, 6, 0, 17.4, 14, .42, ST); heap(Q, g(29), 0, 0, 17, 13, 1.7, 90, [...TL, ...WD, C('#a0644f')]); heap(Q, g(4), 0, 0, 22, 8, 1.4, 70, [...TL, ...WD, C('#a0644f')]); for (const s of [-1, 1]) heap(Q, g(20), s * 14.5, 0, 6, 36, 1.2, 60, [...TL, C('#a0644f')]); for (let i = 0; i < 14; i++) beam(Q, g(27), -7 + r() * 14, -5 + r() * 10, 4 + r() * 4, r() * 3, .3, .6 + r() * 2.2, .34, GY.pick(r, WD)); guanyin(Q, q, 9, 1.4, false) });
  const old3 = Q => { yard(Q, 38, 44, 22); GY.incense(Q, f, 0, 14); GY.hall(Q, g(22), { w: 18, d: 14, eave: 5.4, H: 3.8, lift: 1, roof: '#9b5540' }); GY.hall(Q, f, { w: 26, d: 9, eave: 4.5, H: 2.8, lift: 1, roof: '#9b5540' }); for (const s of [-1, 1]) GY.wing(Q, f, s * 16.5, 2, 42, 6, 3.4, '#a4583f') };
  era(B, 1815.5, 1866.5, old3, [1815.5, 1816, 10]);
  /* ---------- 1867 颱風毀四壁，當年再修築 ---------- */
  era(B, 1866.5, 1867.45, Q => { yard(Q, 38, 44, 22); GY.incense(Q, f, 0, 14); const RF = C('#9b5540'); for (const [q, w, d, ev, H] of [[g(22), 18, 14, 5.4, 3.8], [g(0), 26, 9, 4.5, 2.8]]) { Q.box(q, 0, d / 2 - .8, 0, w + 1.4, d + 3, .4, ST); for (let i = 0; i <= 5; i++) for (const v of [0, d * .42, d - .6]) Q.box(q, -w / 2 + .5 + (w - 1) * i / 5, v, .4, .46, .46, v === d * .42 ? ev + H - .6 : ev - .4, C('#8a3b2b')); for (let i = 0; i < 6; i++) { const a = -w / 2 + w * i / 6; if (i === 1 || i === 4) { for (const s of [.25, .75]) for (const [v0, v1, a0, a1] of [[-1, d * .42, ev, ev + H], [d * .42, d, ev + H, ev]]) beam(Q, q, a + w / 6 * s, (v0 + v1) / 2, v1 - v0, Math.PI / 2, a0 - .3, a1 - .3, .2, WD[1]); continue } GY.gable(Q, q, a, a + w / 6, -1.2, d * .42, d + .5, ev, ev + H, RF, { rh: .4 }) } for (let i = 0; i < 5; i++) if (r() < .6) Q.box(q, -w / 2 + w * (i + .5) / 5, d - .4, .4, w / 5 - .5, .3, .6 + r() * 2.2, C('#b0846a')); heap(Q, q, 0, d + 1, w, 4, 1, 26, [C('#b0846a'), ...TL]); heap(Q, q, 0, -2.6, w, 3, .7, 18, [C('#b0846a'), ...TL]) } for (const s of [-1, 1]) GY.wing(Q, f, s * 16.5, 2, s < 0 ? 42 : 24, 6, 3.4, '#a4583f'); heap(Q, g(33), 16.5, 0, 6, 17, 1.1, 30, [C('#b0846a'), ...TL]) });
  era(B, 1867.45, 1920.05, old3, [1867.45, 1867.95, 10]);

  /* ---------- 1920–1924 改成宮殿式，現在的規模 ---------- */
  const U = [1920.2, 1924];
  era(B, 1920.05, 1924.15, Q => { yard(Q, 46, 66, 27); scaf(Q, g(34), 27, 24, 11); scaf(Q, g(5), 35, 13, 7.5); scaf(Q, g(57), 35, 13, 8); stock(Q, -8, 16); stock(Q, 6, 18) });
  const front = Q => { Q.box(f, 0, -12, 0, 44, 22, .14, PV); Q.box(f, 0, 22, 0, 40, 40, .12, PV); GY.incense(Q, f, 0, -9); GY.incense(Q, f, 0, 17); GY.hall(Q, f, { w: 32, d: 10, eave: 4.8, H: 3, lift: 1 }); GY.hall(Q, g(52), { w: 32, d: 10, eave: 6, H: 3.2, stairs: false }) }, wing = s => Q => GY.wing(Q, f, s * 20.5, 1, 58, 7, 3.8), main = Q => GY.hall(Q, g(24), { w: 23, d: 20, eave: 7.2, H: 5, hip: true, stairs: false });
  era(W, U[0], 0, front, [...U, 9]); era(W, U[0], 0, wing(-1), [...U, 6]);
  era(B, U[0], GY.RAID, main, [...U, 15]); era(B, U[0], GY.RAID, wing(1), [...U, 6]);

  /* ---------- 1945 空襲：正殿、東側護龍燒毀，觀音像倖存 ---------- */
  era(B, GY.RAID, 1945.5, Q => {
    const q = g(24); Q.box(q, 0, 9, .1, 29, 28, .1, C('#2f2b28')); Q.box(q, 0, 8.9, 0, 24.4, 23, .4, C('#6a635b'));
    /* 石柱燻黑還立著，木造的屋架全塌 */
    for (const u of [-10.8, -6.6, -3.4, 3.4, 6.6, 10.8]) for (const v of [0, 5, 13, 18.4]) { const h = 1.4 + r() * 5; Q.box(q, u, v, .4, .62, .62, h, GY.pick(r, [C('#4b443e'), C('#5b534b'), CH[1]])) }
    for (const s of [-1, 1]) for (let v = 1.5; v < 19; v += 2.4) Q.box(q, s * 11.3, v, .4, .5, 2.4, 1 + r() * 3.4, GY.pick(r, [C('#6b4a40'), C('#4a3832'), CH[3]]));
    for (let u = -10; u < 11; u += 2.5) Q.box(q, u, 19.3, .4, 2.5, .5, .8 + r() * 3, GY.pick(r, [C('#6b4a40'), C('#4a3832'), CH[3]]));
    for (let i = 0; i < 34; i++) { const u = -10 + r() * 20, v = 1 + r() * 17; if (Math.abs(u) < 4 && v < 14) continue; beam(Q, q, u, v, 3.5 + r() * 5, r() * 3.1, .4, .6 + r() * 3.2, .3 + r() * .2, GY.pick(r, CH)) }
    for (const s of [-1, 1]) heap(Q, q, s * 7.4, 9, 7.5, 18, 1.7, 80, [...CH, ...TL, C('#6d645b')]); heap(Q, q, 0, 17, 14, 4, 1.4, 34, [...CH, ...TL]); heap(Q, q, 0, -3.5, 22, 3, .6, 26, [...CH, ...TL]);
    guanyin(Q, q, 11, 1.7, true);
    /* 東側護龍 */
    const k = g(29.5, 20.5); Q.box(k, 0, 0, .1, 9, 58, .1, C('#2f2b28')); for (let v = -28; v < 28; v += 2.6) for (const s of [-1, 1]) if (r() < .85) Q.box(k, s * 3.1, v + 1.3, 0, .45, 2.6, .5 + r() * 2.9, GY.pick(r, [C('#6b4a40'), C('#54403a'), CH[3]])); for (let i = 0; i < 22; i++) beam(Q, k, -2 + r() * 4, -26 + r() * 52, 2.5 + r() * 3, r() * 3.1, .2, .4 + r() * 1.8, .26, GY.pick(r, CH)); heap(Q, k, 0, 0, 6, 54, 1, 110, [...CH, ...TL])
  });
  /* 1945 年底簡修：較矮、較素的硬山頂；護龍恢復的年份是推估 */
  era(B, 1945.5, 1952.1, Q => { const q = g(24); Q.box(q, 0, 8.9, 0, 24.4, 23, .4, C('#8a8278')); GY.hall(Q, g(27), { w: 20, d: 14, eave: 5, H: 3.2, lift: .2, roof: '#6d6a64', step: 0, stairs: false, body: '#7a6a58' }) }, [1945.5, 1945.9, 9]);
  era(W, 1945.5, 0, wing(1), [1945.6, 1946.4, 6]);
  /* ---------- 1952–1957 重建正殿 ---------- */
  era(B, 1952.1, 1957.6, Q => { scaf(Q, g(34), 27, 24, 11); stock(Q, -8, 14); stock(Q, 5, 16); Q.box(g(24), 0, 8.9, 0, 24.4, 23, .4, ST) });
  era(W, 1952.5, 0, main, [1952.6, 1957.4, 15]);
  B.done([GY.root])
};
