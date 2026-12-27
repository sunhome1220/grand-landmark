/* ---------- 萬華桂林路、西昌街、龍山寺一帶較新的大樓（Sean 2026/12/27：「較新的社區都建模(外觀)一下」，附實景照；照片沒有放進頁面） ----------
   位置、輪廓、高度＝data/citywh.js（官方實測），這裡在外面加立面；名稱用門牌與 Overture 建物名稱對出來。
   都美艷（桂林路、西昌街，24F）：灰褐石材、左右兩翼、頂部方框。東騰元町（西昌街，18F，2025）：灰白磁磚、深色陽台帶、白色樓板。
   富都新紳（桂林路）：深色窗面、米白直線在中段轉折外擴。榮耀天邑（西園路一段，12F，2019）：白框、灰板、黑窗。
   萬華車站兩棟（凱達大飯店、艋舺大樓）：深色帷幕、白色直線。桂林路口那棟（康定路）：白色樓板線、屋頂兩個方塊。
   推估：照片只拍到朝北的面，其他面用同一種做法；樓層分割、窗寬是照比例估的 */
const WHTW = (() => {
  const A = [2426.6, -516, 2459.2, -514.6, 2458.4, -492.8, 2426.6, -494], A2 = [2422, -491.4, 2449.8, -492.2, 2449.4, -475.8, 2421.6, -472.4], B = [2383.8, -562.6, 2408.3, -559.4, 2407.6, -533.6, 2384, -530.4], C2 = [2235.6, -457.9, 2267, -457.9, 2267, -426.2, 2235.6, -426.2], C = [2239.8, -453.7, 2263.6, -453.7, 2263.6, -425.8, 2239.8, -425.8], D = [2307, 94.8, 2376.4, 89.2, 2378, 110.2, 2308.5, 116], E = [2455.8, 77.6, 2532.6, 72.6, 2539.4, 104.6, 2458.8, 114.2], G = [2346.4, -423, 2363.2, -423, 2363.2, -411.8, 2346.4, -411.8], F = [2550.5, -475.6, 2588.5, -474.6, 2588, -459.4, 2550.5, -460.4];
  function build() {
    const g0 = ZHONGHE.group(2430, -480), { C: H, K, prism, on, lamp, done } = g0, Q = Object.fromEntries(Object.entries({ st: '#a3978b', s2: '#8a7e74', s3: '#6b6059', dk: '#2f3032', gl: '#48535b', wt: '#c9cdce', w2: '#aab0b3', wh: '#e9e9e6', gy: '#7b8085', be: '#dccfae', bd: '#3a3c3a', bg: '#59605f', nv: '#34424f', n2: '#26323d', ln: '#cfd6da', fr: '#8d8a84', br: '#5f544c' }).map(([k, v]) => [k, H(v)]));
    const E4 = f => JNF.edges(f), wall = (e, h, c, y0 = 0) => on(e, e.L / 2, (y0 + h) / 2, e.L, h - y0, .2, c), beam = (e, y, h, d, c) => on(e, e.L / 2, y, e.L + d * .6, h, d, c);
    /* 斜的飾線：沿牆 (t0,y0) 到 (t1,y1) 切成小段 */
    const slant = (e, t0, y0, t1, y1, w, d, c) => { const n = Math.max(2, Math.ceil(Math.abs(y1 - y0) / 1.1)); for (let i = 0; i < n; i++) { const u = (i + .5) / n, s = u * u * (3 - 2 * u); on(e, t0 + (t1 - t0) * s, y0 + (y1 - y0) * u, w, Math.abs(y1 - y0) / n + .2, d, c) } };

    /* 都美艷：高棟 24F、低棟 15F */
    for (const [f, h, fl, top] of [[A, 78.5, 24, 1], [A2, 49.8, 15, 0]]) {
      const y0 = 5.4, s = (h - y0) / (fl - 1), cut = Math.round(fl * .38); if (!top) prism(f, 0, h, Q.st);
      for (const e of E4(f)) {
        const L = e.L, long = L > 24, cw = long ? L * .2 : 0; wall(e, h, Q.st); on(e, L / 2, y0 / 2, L * .92, y0 - .6, .3, Q.dk); beam(e, y0, .7, .9, Q.s2);
        const wing = long ? [[0, (L - cw) / 2], [(L + cw) / 2, L]] : [[0, L]];
        if (long) { on(e, L / 2, (h + y0) / 2, cw, h - y0, .28, Q.s3); for (let i = 0; i < fl - 1; i++) { const y = y0 + s * i; on(e, L / 2, y + s * .58, cw * .8, s * .55, .36, Q.dk); on(e, L / 2, y + .4, cw * .92, .75, .85, Q.s2); lamp(e, L / 2, y + 1.8, .3) } }
        for (const [a, b] of wing) {
          const w = b - a; for (const t of [a + .55, (a + b) / 2, b - .55]) on(e, t, (h + y0) / 2, 1.1, h - y0, .75, Q.st); on(e, (a + b) / 2, y0 + s * cut, w, .7, .95, Q.s2);
          for (let i = 0; i < fl - 1; i++) { const y = y0 + s * i, up = i >= cut; for (const q of [.27, .73]) { const t = a + w * q; if (up) { on(e, t, y + s * .55, w * .37, s * .6, .3, Q.dk); on(e, t, y + .45, w * .4, .8, .95, Q.s2); on(e, t, y + s * .6, .3, s * .6, .4, Q.st) } else for (const v of [-.095, .095]) on(e, t + w * v, y + s * .5, w * .13, s * .5, .3, Q.dk); lamp(e, t, y + s * .55, .34) } }
          if (top) { on(e, (a + b) / 2, h + 6.2, w + .8, 1.1, 1.6, Q.s2); for (const t of [a + .7, a + w * .36, b - .7]) on(e, t, h + 3, 1.2, 6, 1, Q.st) }
        }
      }
      if (top) prism([2437, -512.4, 2449, -512, 2448.6, -499, 2437, -499.4], h, 90, Q.s2); else prism(JNF.scale(f, .4), h, h + 5, Q.s2)
    }

    /* 東騰元町：灰白磁磚、中段深色陽台、側邊玻璃帶、頂部白框 */
    {
      const h = 60.8, fl = 18, y0 = 5.2, s = (h - y0) / (fl - 1);
      for (const e of E4(B)) {
        const L = e.L, r = e.nz < -.5 || e.nx > .5, q = t => r ? L * (1 - t) : L * t; wall(e, h, Q.w2); on(e, L / 2, y0 / 2, L * .94, y0 - .6, .3, Q.dk); beam(e, y0, .6, .9, Q.wt);
        on(e, q(.12), (h + y0) / 2 + 2, L * .22, h - y0 + 3, .35, Q.gl); for (const t of [.005, .12, .235]) on(e, q(t), (h + y0) / 2 + 2.5, .45, h - y0 + 5, .7, Q.wt); for (let i = 4; i < fl; i += 4) on(e, q(.12), y0 + s * i, L * .23, .35, .65, Q.wt);
        on(e, q(.44), (h + y0) / 2, L * .4, h - y0, .3, Q.dk);
        for (let i = 0; i < fl - 1; i++) { const y = y0 + s * i; on(e, q(.44), y + .1, L * .42, .4, 1.9, Q.wt); on(e, q(.44), y + .85, L * .4, 1, 1.6, Q.gl); on(e, q(.44), y + 2.1, L * .36, 1.3, .4, Q.n2); lamp(e, q(.36), y + 2, .35); lamp(e, q(.52), y + 2, .3); for (const t of [.74, .89]) { on(e, q(t), y + s * .55, L * .075, s * .5, .3, Q.dk); lamp(e, q(t), y + s * .55, .25) } if (i % 5 === 3) on(e, q(.815), y + s * .55, L * .22, s * .5, .3, Q.dk) }
        on(e, q(.66), (h + y0) / 2, .5, h - y0, .6, Q.gy); beam(e, h + .4, .9, .6, Q.wt); if (r) { on(e, q(.34), h + 7, L * .68, 1, 1.4, Q.wt); for (const t of [.01, .34, .67]) on(e, q(t), h + 3.6, .7, 6.6, .9, Q.wt) }
      }
      prism(JNF.scale(B, .62), h, h + 6.6, Q.w2);
      /* 東側較低的量體（12F） */
      const f = [2401.5, -559, 2417, -559, 2416.6, -536, 2401.5, -536.6], k = 40.9, s2 = (k - 4.6) / 11; for (const e of E4(f)) { if (e.nx < -.5) continue; const L = e.L, n = Math.max(2, Math.round(L / 5)), w = L / n; wall(e, k, Q.w2); beam(e, k + .3, .8, .5, Q.wt); on(e, L / 2, 2.2, L * .92, 3.8, .3, Q.dk); for (let j = 0; j < n; j++) for (let i = 0; i < 11; i++) { const y = 4.6 + s2 * i; on(e, w * (j + .5), y + s2 * .52, w * .5, s2 * .52, .3, Q.dk); if (j % 2 === 0) on(e, w * (j + .5), y + .35, w * .62, .6, .8, Q.wt); lamp(e, w * (j + .5), y + 1.8, .3) } }
    }

    /* 富都新紳：米白直線從屋頂垂下，中段轉折外擴 */
    {
      const h = 72.5, fl = 21, y0 = 6, s = (h - y0) / (fl - 1);
      for (const e of E4(C)) {
        const L = e.L, n = 5; wall(e, h, Q.bd); on(e, L / 2, y0 / 2, L * .94, y0 - .5, .3, Q.dk); beam(e, y0, .7, 1, Q.be); beam(e, h + 5.6, 1, 1.3, Q.be); beam(e, h, .7, .8, Q.br);
        for (let i = 0; i < fl - 1; i++) { const y = y0 + s * i; on(e, L / 2, y + .1, L, .3, .6, Q.bg); for (let j = 0; j < n; j++) { const t = L * (j + .5) / n; on(e, t, y + s * .55, L / n * .62, s * .52, .3, j % 2 ? Q.gl : Q.n2); on(e, t, y + .6, L / n * .7, .8, .7, Q.bg); lamp(e, t, y + s * .55, .34) } }
        for (let j = 0; j <= n; j++) { const t = Math.min(Math.max(L * j / n, .4), L - .4), a = t + (j === 0 || j === n ? 0 : j < n / 2 ? -1 : 1) * L * .055, m = h * .7, b = h * .56; on(e, t, (h + 6 + m) / 2, .6, h + 6 - m, 1.1, Q.be); slant(e, t, m, a, b, .7, 1.1, Q.be); on(e, a, (b + y0) / 2, .6, b - y0, 1.1, Q.be) }
      }
      prism(JNF.scale(C, .5), h, h + 6.5, Q.br)
      /* 外圈較低的一圈（44 m） */
      const f = C2, k = 44.6; for (const e of E4(f)) { const L = e.L, m = 5; wall(e, k, Q.bd); on(e, L / 2, y0 / 2, L * .94, y0 - .5, .3, Q.dk); beam(e, y0, .7, 1, Q.be); beam(e, k, .8, .9, Q.be); for (let y = y0 + s; y < k - 1; y += s) { on(e, L / 2, y, L, .3, .6, Q.bg); for (let j = 0; j < m; j++) { const t = L * (j + .5) / m; on(e, t, y - s * .45, L / m * .62, s * .52, .3, j % 2 ? Q.gl : Q.n2); lamp(e, t, y - s * .45, .34) } } for (let j = 0; j <= m; j++) on(e, Math.min(Math.max(L * j / m + (j === 0 || j === m ? 0 : j < m / 2 ? -1 : 1) * L * .055, .4), L - .4), (k + y0) / 2, .6, k - y0, 1.1, Q.be) }
    }

    /* 榮耀天邑：白框、灰板、黑窗 */
    {
      const h = 40.4, fl = 12, y0 = 5, s = (h - y0) / (fl - 1); for (const e of E4(G)) {
        const L = e.L; wall(e, h, Q.w2); on(e, L / 2, y0 / 2, L * .92, y0 - .6, .3, Q.dk); for (const [t, y1] of [[.03, 0], [.36, 0], [.62, 0], [.97, .45]]) on(e, L * t, (h + 4 + y0 + (h - y0) * y1) / 2, .6, h + 4 - y0 - (h - y0) * y1, 1, Q.wh); on(e, L * .8, h + 3.8, L * .4, .8, 1.1, Q.wh); on(e, L * .2, h + .6, L * .38, .9, 1.1, Q.wh); on(e, L * .8, (h + y0) / 2, L * .3, h - y0, .3, Q.gy); beam(e, h, .5, .5, Q.wh);
        for (let i = 0; i < fl - 1; i++) { const y = y0 + s * i; for (const [t, w] of [[.12, .13], [.27, .13], [.49, .2]]) { on(e, L * t, y + s * .55, L * w, s * .58, .32, Q.dk); on(e, L * t, y + .25, L * w * 1.15, .35, .8, Q.wh); lamp(e, L * t, y + s * .55, .33) } }
      } prism(JNF.scale(G, .5), h, h + 4.4, Q.w2)
    }

    /* 萬華車站西棟（凱達大飯店）、東棟（艋舺大樓） */
    for (const [f, h, fl, y0, b] of [[D, 106.4, 28, 16, 0], [[2326.2, 86.8, 2355.6, 84.4, 2356.4, 92.4, 2327, 94.8], 107, 28, 16, 0], [E, 74.4, 19, 14, 1]]) { const s = (h - y0) / fl; for (const e of E4(f)) {
      const L = e.L, n = Math.max(3, Math.round(L / 6.4)); on(e, L / 2, (h + y0) / 2, L, h - y0, .3, b ? Q.n2 : Q.nv); for (let i = 1; i < fl; i++) on(e, L / 2, y0 + s * i, L, .55, .36, b ? Q.br : Q.n2); for (let j = 0; j <= n; j++) on(e, Math.min(Math.max(L * j / n, .5), L - .5), (h + y0) / 2 + .8, j === 0 || j === n ? 1.4 : .5, h - y0 + 1.6, 1, j === 0 || j === n ? Q.fr : Q.ln); beam(e, h, 1.6, 1.1, b ? Q.fr : Q.gy); for (let i = 0; i < fl; i += 1) for (let j = 0; j < n; j++) lamp(e, L * (j + .5) / n, y0 + s * (i + .5), .3) } }

    /* 桂林路、康定路口：白色樓板線，屋頂兩個方塊 */
    {
      const h = 42.6, fl = 13, y0 = 5, s = (h - y0) / (fl - 1); for (const e of E4(F)) { wall(e, h, Q.gl); on(e, e.L / 2, y0 / 2, e.L * .94, y0 - .6, .3, Q.dk); for (let i = 0; i < fl; i++) on(e, e.L / 2, y0 + s * i, e.L, 1.15, 1, Q.wh); for (let i = 0; i < fl - 1; i++) for (let t = 2.5; t < e.L; t += 5) { lamp(e, t, y0 + s * (i + .6), .33); on(e, t, y0 + s * (i + .5), .4, s, .5, Q.gy) } }
      prism([2562, -471.5, 2572, -471.2, 2572, -463.5, 2562, -463.8], h, h + 8, Q.gy); prism([2576, -470, 2584, -470, 2584, -464, 2576, -464], h, h + 5, Q.w2)
    }
    /* 屋頂樓板：上面各棟只有外牆，不蓋頂的話從頂樓往下看會看到大樓裡面的窗戶背面（Sean 2026/12/27：黑色方塊） */
    for (const [f, h] of [[A, 78.5], [B, 60.8], [C, 72.5], [C2, 44.6], [G, 40.4], [D, 106.4], [E, 74.4], [F, 42.6], [[2401.5, -559, 2417, -559, 2416.6, -536, 2401.5, -536.6], 40.9]]) prism(f, h - .9, h - .06, Q.gy);
    done();

    /* 搜尋與頂樓視角 */
    const add = (n, a, s, B, bn, note) => { SWB.push({ n, a, s, dt: '萬華', h: B[0][1], fl: B[0][2], f: B[0][0], va: 0, bn, B, note }); const [x, z] = JNF.cent(B[0][0]); JN.labels.push([n, 'jnb', [x, B[0][1] + 8, z], 700]) };
    add('都美艷', '桂林路 西昌街 龍山寺', '已完工', [[A, 78.5, 24], [A2, 49.8, 15]], ['高棟', '低棟'], '外觀照實景照整理');
    add('東騰元町', '東騰開發 西昌街', '已完工 2025', [[B, 60.8, 18]], ['大樓'], '外觀照實景照整理');
    add('富都新紳', '桂林路 華西街', '已完工', [[C, 72.5, 21]], ['大樓'], '外觀照實景照整理；樓層是照高度推估');
    add('榮耀天邑', '榮曜建設 西園路一段', '已完工 2019', [[G, 40.4, 12]], ['大樓'], '外觀照實景照整理');
    add('凱達大飯店', '萬華車站 艋舺大道', '已完工', [[D, 106.4, 28]], ['大樓'], '萬華車站西棟；樓層是照高度推估');
    add('艋舺大樓', '萬華車站 艋舺大道 101 號', '已完工', [[E, 74.4, 19]], ['大樓'], '萬華車站東棟；樓層是照高度推估')
  }
  return { build }
})();
