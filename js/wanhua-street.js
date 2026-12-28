/* ---------- 萬華街角的實景（2026/12/27 對照實景照），照片沒有放進頁面 ----------
   喜福匯（長沙街二段、西昌街口，一樓是郵局）、長沙街西昌街口搭鷹架與鐵皮頂棚的老屋、對面的轉角公寓、康定路內江街口的紅磚街屋與後面的大樓。
   樓的位置、輪廓、高度沿用 data/citywh.js（官方實測），這裡只在原本的量體外面加立面。
   推估：每一格的寬度與層高、照片沒拍到的面（維持素面）、老屋頂棚高度（約 11 m，照旁邊公寓的樓層比例估） */
const WHST2 = (() => {
  function build() {
    const G = ZHONGHE.group(2490, -770), { C, K, prism, on, lamp, done } = G, c = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, C(v)]));
    const Q = c({ bk: '#756b63', gn: '#67645f', sl: '#8b8781', dk: '#24262a', gl: '#43525d', lg: '#a9b8bd', rl: '#35363a', lp: '#e2c56e', mt: '#979da3', m2: '#5c6167', wh: '#e2e1dc', gr: '#1f7a4a', cm: '#8d857b', c2: '#9c948a', cg: '#c9ccc8', rs: '#b08a4e', st: '#8c949b', tn: '#d8d7c2', tr: '#7f705f', rd: '#8a4b3e', wb: '#dad6ca', sn: '#6b675f', br: '#5d5550', b2: '#8a7f76', ts: '#aaa69f', wn: '#7fa3c4', dg: '#3f5a4e', rr: '#5a2a25', ws: '#6f6b64', wd: '#4a3a32' });
    const edge = (x0, z0, x1, z1, nx, nz) => { const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, s = -uz * nx + ux * nz < 0 ? -1 : 1; return { x0, z0, L, ux, uz, nx: -uz * s, nz: ux * s } };   /* 從 (x0,z0) 起算的牆，外側朝 (nx,nz) */
    /* 斜撐：牆外 off 公尺處，從 (t0,y0) 到 (t1,y1) 的細桿 */
    const bar = (e, t0, y0, t1, y1, off, col, w = .07) => { const L = Math.hypot(t1 - t0, y1 - y0), a = -(y1 - y0) / L * w, b = (t1 - t0) / L * w, p = (t, y) => [e.x0 + e.ux * t + e.nx * off, y, e.z0 + e.uz * t + e.nz * off], v = [p(t0 - a, y0 - b), p(t1 - a, y1 - b), p(t1 + a, y1 + b), p(t0 + a, y0 + b)]; for (const i of [0, 1, 2, 0, 2, 3]) { K.o.pos.push(...v[i]); K.o.nor.push(e.nx, .3, e.nz); K.o.col.push(col.r, col.g, col.b) } };
    /* 招牌字：直排或橫排 */
    const sign = (s, e, t, y, w, h, off, bg, fg, vert) => { const m = new T.MeshStandardMaterial({ map: cv(vert ? 128 : 128 * s.length, vert ? 128 * s.length : 128, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.font = '700 96px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...s].forEach((q, i) => g.fillText(q, vert ? 64 : 64 + 128 * i, vert ? 68 + 128 * i : 68)) }), roughness: .7 }), o = new T.Mesh(new T.PlaneGeometry(w, h), m); dimN(m, .7); o.position.set(e.x0 + e.ux * t + e.nx * off, y, e.z0 + e.uz * t + e.nz * off); o.rotation.y = Math.atan2(e.nx, e.nz); S.add(o) };

    /* ---- 喜福匯：兩層樓高的騎樓立面、灰褐磚大樓、西側金屬外牆的塔 ---- */
    {
      const N = edge(2440.8, -731.7, 2480, -713.6, -.4, -.9), W = edge(2440.8, -731.7, 2434.8, -718.5, -.9, .4), H = 9.1;
      for (const [e, a] of [[N, 6], [W, 2]]) {
        const s0 = e === N ? 4.6 : 5, w = (e.L - s0) / a; on(e, e.L / 2, H / 2, e.L, H, .4, Q.bk); on(e, e.L / 2, H + .25, e.L + 1.4, .4, 1.9, Q.sl); on(e, e.L / 2, H - .15, e.L, .4, 1.1, Q.rl); on(e, s0 / 2, 1.1, s0, 2.2, .5, Q.gn);
        for (let y = 2.6; y < H - .6; y += .42) on(e, e.L / 2, y, e.L, .05, .43, Q.gn);   /* 橫向溝縫 */
        for (let k = 0; k < a; k++) {
          const m = s0 + w * (k + .5), b = w * .78; on(e, m, 3.95, b + .5, 7.9, .5, Q.gn); on(e, m, 1.9, b, 3.8, .56, Q.dk); on(e, m, 4.35, b, .95, .62, Q.bk); for (const y of [4.1, 4.45]) on(e, m, y, b, .1, .7, Q.rl);
          for (const s of [-1, 1]) { on(e, m + s * b * .27, 6.3, b * .42, 2.7, .58, Q.dk); on(e, m + s * b * .27, 6.02, b * .42, .07, .74, Q.rl); for (let j = -4; j < 5; j++) on(e, m + s * b * .27 + j * b * .046, 5.45, .06, 1.15, .72, Q.rl) }
          for (const d of [-.22, 0, .22]) on(e, m + d, 6.2, .1, 3.2, .8, Q.gn); on(e, m - w / 2 + (k ? 0 : -.6), 4, .38, 1.7, .85, Q.lp); lamp(e, m - w / 2, 4, 1); lamp(e, m, 3, .6)
        }
      }
      on(W, 3.4, 6, 1.5, 3.4, .5, Q.dk); on(W, .5, 5.2, 1.3, 10.4, .95, Q.mt); on(W, .5, 7.4, 1.34, .06, .98, Q.m2); on(W, .5, 4, 1.34, .06, .98, Q.m2);
      sign('喜福匯', W, .5, 7, .95, 2.9, .95, '#979da3', '#2c2e31', 1); sign('郵局', N, 4.6 + (N.L - 4.6) / 12, 3.1, 2.6, .95, .6, '#e9ebe6', '#1f7a4a');
      /* 大樓：北面 14 層，窗、玻璃凸窗、陽台交錯；轉角整片磚牆 */
      const B = edge(2451.9, -722.9, 2478.5, -710.7, -.4, -.9), h = 49.5, y0 = 6.9, n = 13, f = (h - y0) / n; on(B, B.L / 2, (h + y0) / 2, B.L, h - y0, .35, Q.bk); on(B, B.L / 2, h + .3, B.L + 1.6, .5, 1.8, Q.rl);
      for (const e of [edge(2451.2, -721.4, 2448.5, -715.2, -.9, .4)]) { on(e, e.L / 2, (h + y0) / 2, e.L, h - y0, .35, Q.bk); on(e, e.L / 2, h + .3, e.L + 1.2, .5, 1.6, Q.rl); for (let i = 0; i < n; i++) { on(e, e.L * .62, y0 + f * (i + .55), 1.5, 1.6, .45, Q.gl); on(e, e.L * .62, y0 + f * (i + .3), 1.6, .8, .75, Q.rl); lamp(e, e.L * .62, y0 + f * (i + .6), .25) } }
      for (let i = 0; i < n; i++) { const y = y0 + f * (i + .55), q = t => B.L * t;
        on(B, q(.12), y, .6, 1.3, .42, Q.dk); on(B, q(.21), y, .7, 1.4, .42, Q.gl); on(B, q(.31), y - .1, 2, 2.1, 1, i % 3 ? Q.lg : Q.gl); on(B, q(.31), y - 1.35, 2.2, .35, 1.1, Q.rl);
        for (const t of [.47, .69]) { on(B, q(t), y + .1, 3.2, 2.3, .42, Q.dk); on(B, q(t), y - 1.4, 3.8, .3, 1.7, Q.rl); on(B, q(t), y - .8, 3.8, .85, 1.55, Q.gn) } on(B, q(.58), y, 1.1, 1.5, .5, Q.gl); on(B, q(.83), y - .1, 2, 2.1, 1, (i + 1) % 3 ? Q.lg : Q.gl); on(B, q(.83), y - 1.35, 2.2, .35, 1.1, Q.rl); on(B, q(.94), y, 1, 1.4, .42, Q.gl); lamp(B, q(.31), y, .35); lamp(B, q(.83), y, .35); lamp(B, q(.47), y, .3); lamp(B, q(.69), y, .3) }
      /* 金屬外牆的塔：銀灰板、橫縫、上段四道深色百葉、斜屋簷 */
      const tw = [2441.1, -717.3, 2436.8, -707.9, 2444.7, -705.1, 2449.4, -713.5], th = 49.7; for (const e of JNF.edges(tw)) { on(e, e.L / 2, (th + 6.7) / 2, e.L, th - 6.7, .3, Q.mt); for (let y = 9; y < th; y += 1.9) on(e, e.L / 2, y, e.L, .07, .34, Q.m2); for (const t of [.33, .72]) on(e, e.L * t, (th + 6.7) / 2, .06, th - 6.7, .34, Q.m2); for (let k = 0; k < 4; k++) on(e, e.L * .66, th - 5 - k * 3.2, e.L * .6, .45, .4, Q.rl) }
      const r = (k, y, u) => { const p = JNF.scale(tw, k), o = []; for (let i = 0; i < p.length; i += 2) o.push([-770 - p[i + 1], y + (i === 0 || i === 6 ? u : 0), p[i] - 2490]); return o }; K.loft([r(1.02, th - .2, 0), r(1.34, th + .5, 1.6), r(1.34, th + .9, 1.6)], Q.m2, true);
      /* 東邊鄰棟：淺灰白直框 */
      { const e = edge(2514.9, -735.2, 2523.9, -731, -.4, -.9), w = edge(2514.9, -735.2, 2509.8, -723.7, -.9, .4), t = 45.7; for (const q of [e, w]) { on(q, q.L / 2, t / 2, q.L, t, .3, Q.ts); for (const k of [.02, .3, .64, .98]) on(q, q.L * k, (t + 2) / 2, .7, t + 2, .9, Q.wh); on(q, q.L / 2, t + 1.6, q.L, .8, .9, Q.wh); for (let i = 1; i < 14; i++) for (const k of [.16, .47, .81]) { on(q, q.L * k, i * 3.25 + 1.7, q.L * .2, 1.7, .4, Q.gl); on(q, q.L * k, i * 3.25 + .35, q.L * .26, .8, .8, Q.sl); lamp(q, q.L * k, i * 3.25 + 1.8, .3) } } }
    }

    /* ---- 長沙街、西昌街口：鷹架與鐵皮頂棚罩住的老屋 ---- */
    {
      const f = [2411, -746.2, 2407.9, -731.4, 2420, -728.7, 2422.1, -738.3, 2420.5, -741.9], E = [edge(2420.5, -741.9, 2411, -746.2, .4, -.9), edge(2422.1, -738.3, 2420.5, -741.9, .9, -.4), edge(2420, -728.7, 2422.1, -738.3, .9, -.2)], y1 = 8.7, y2 = 11.2;
      for (const e of E) {
        /* 2026/12/28 影片：灰色洗石子牆、二樓弧拱開口與暗紅欄杆、一樓舊木門與鐵拱 */
        const n = Math.max(1, Math.round(e.L / 3.2)), w = e.L / n; on(e, e.L / 2, 4.4, e.L, 8.8, .2, Q.ws); for (const y of [4.1, 8.2]) on(e, e.L / 2, y, e.L, .35, .45, Q.gn);
        for (let k = 0; k < n; k++) { const m = w * (k + .5); on(e, m, 1.75, w * .62, 3.5, .26, Q.dk); on(e, m, 6, w * .46, 2.3, .26, Q.dk); on(e, m - w / 2, 4.3, .5, 8.6, .4, Q.gn); on(e, m, 7.25, w * .34, .3, .26, Q.dk); on(e, m, 3.6, w * .5, .25, .26, Q.dk); on(e, m, 5.3, w * .5, .85, .3, Q.rr); on(e, m - w * .13, 1.4, w * .2, 2.6, .29, Q.dg); on(e, m + w * .13, 1.4, w * .2, 2.6, .29, Q.wd); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI, b = (i + 1) / 8 * Math.PI; bar(e, m - Math.cos(a) * w * .46, 2.7 + Math.sin(a) * .75, m - Math.cos(b) * w * .46, 2.7 + Math.sin(b) * .75, 1.32, Q.cg, .035) } if (e === E[2] && k === 0) on(e, m, .65, w * .36, .75, .5, Q.rd, .5) }
        /* 鋼柱、橫桿、生鏽的鷹架 */
        const O = 1.3, L = e.L + 1; for (let k = 0; k <= n; k++) on(e, e.L * k / n, y1 / 2, .22, y1, .22, Q.st, O); for (const y of [3.6, 6.2, 8.5]) on(e, e.L / 2, y, L, .16, .16, Q.st, O);
        const m = Math.max(2, Math.round(e.L / 1.7)), d = e.L / m; for (let k = 0; k <= m; k++) on(e, d * k, y1 / 2, .06, y1, .06, k % 2 ? Q.rs : Q.cg, .8); for (let k = 0; k < m; k++) for (const [a, b] of [[.2, 1.9], [1.9, 3.6], [3.9, 6], [6.3, 8.4]]) { bar(e, d * k, a, d * (k + 1), b, .85, k % 3 ? Q.rs : Q.cg, .025); bar(e, d * (k + 1), a, d * k, b, .87, Q.rs, .025) } for (const y of [1.9, 5, 7.3]) on(e, e.L / 2, y, e.L, .05, .05, Q.rs, .8);
        on(e, e.L / 2, (y1 + y2) / 2, L + .3, y2 - y1, .08, Q.tn, O + .15); for (let t = .3; t < L; t += .45) on(e, t - .5, (y1 + y2) / 2, .05, y2 - y1, .05, Q.cg, O + .24)
      }
      prism(JNF.scale(f, 1.32), y2, y2 + .18, Q.tr)
    }
    /* ---- 對面的轉角公寓：水泥外牆、鐵窗、一樓雨棚 ---- */
    {
      for (const [e, h, nf] of [[edge(2413, -757.8, 2420.5, -754.7, -.4, .9), 19.1, 6], [edge(2420.5, -754.7, 2425.5, -756.5, .4, .9), 19.1, 6], [edge(2425.5, -756.5, 2426.7, -761.1, .9, .2), 19.1, 6], [edge(2426.7, -761.1, 2428.1, -766.3, .9, .2), 16.5, 5]]) {
        const fh = h / nf, n = Math.max(1, Math.round(e.L / 2.9)), w = e.L / n; on(e, e.L / 2, h / 2, e.L, h, .2, h > 18 ? Q.cm : Q.tr); on(e, e.L / 2, 3.1, e.L + .2, .16, 1.6, Q.sl); on(e, e.L / 2, 1.5, e.L * .92, 2.8, .26, Q.m2);
        for (let i = 1; i < nf; i++) for (let k = 0; k < n; k++) { const m = w * (k + .5), y = fh * i + 1.7; on(e, m, y, w * .62, 1.4, .26, Q.dk); lamp(e, m, y, .35); const o = (i + k) % 2 ? .75 : .3; for (const s of [-.8, -.3, .2, .75]) on(e, m, y + s, w * .8, .05, .05, Q.cg, o); for (let j = -3; j < 4; j++) on(e, m + j * w * .125, y, .04, 1.6, .04, Q.cg, o); if (o > .5) on(e, m, y - .85, w * .84, .08, .8, Q.cg) }
        on(e, e.L / 2, h + 1.9, e.L + .6, .16, 1.4, Q.tr)
      }
      const e = edge(2420.5, -754.7, 2425.5, -756.5, .4, .9); sign('建材行', e, e.L / 2, 3.9, 4.2, 1, .5, '#1d5b3c', '#f0dc8a')
    }

    /* ---- 康定路、內江街口：兩層樓紅磚街屋，轉角一間貼白磚 ---- */
    {
      const unit = (e, t0, w, white) => {
        const m = t0 + w / 2, a = white ? Q.wb : Q.rd, n = white ? 3 : 2; on(e, m, 4.4, w, 8.8, .2, a); on(e, m, 1.8, w - .9, 3.6, .3, Q.dk); on(e, m, 3.85, w, .6, .5, Q.wb); on(e, m, 7.75, w, .35, .6, Q.wb); on(e, m, 8.45, w, 1, .4, Q.sn);
        for (const s of [t0, t0 + w]) { on(e, s, 1.9, .75, 3.8, .55, Q.rd); on(e, s, 6.6, .7, 5.8, .5, a); on(e, s, 9.6, .95, .3, .8, Q.sn); on(e, s, 9.95, .55, .45, .5, Q.sn) }
        for (let k = 0; k < n; k++) { const t = t0 + .5 + (w - 1) * (k + .5) / n; on(e, t, 5.75, Math.min(1.45, w / n * .66), 2.4, .28, Q.dk); on(e, t, 7.05, Math.min(1.7, w / n * .78), .25, .4, Q.wb); on(e, t, 4.5, Math.min(1.7, w / n * .78), .18, .42, Q.wb); on(e, t, 5.9, .08, 2.3, .34, Q.sn); lamp(e, t, 5.8, .4) } lamp(e, m, 2.6, .8)
      };
      const a = edge(2578.8, -835.9, 2582.6, -860.5, .9, .1), b = edge(2578.8, -835.9, 2573.7, -831.8, .6, .8), d = edge(2573.7, -831.8, 2546.6, -834.4, 0, 1);
      unit(a, 0, 6.6, 1); for (let k = 0; k < 4; k++) unit(a, 6.6 + k * (a.L - 6.6) / 4, (a.L - 6.6) / 4); unit(b, 0, b.L, 1); unit(d, 0, 5.4, 1); for (let k = 0; k < 5; k++) unit(d, 5.4 + k * (d.L - 5.4) / 5, (d.L - 5.4) / 5)
    }
    /* ---- 街屋後面的大樓：深色格子陽台、淺灰石板、白框窗 ---- */
    {
      const T1 = [[edge(2583.3, -860.3, 2586.4, -880.2, .98, .1), 50.9], [edge(2583.3, -860.3, 2573.5, -861.9, 0, 1), 50.9], [edge(2573.5, -861.8, 2566.1, -863, 0, 1), 58.7], [edge(2566.1, -863, 2560.3, -864, 0, 1), 50.9]];
      T1.forEach(([e, h], j) => {
        const nf = Math.round(h / 3.2), fh = h / nf, st = j < 2, s = st ? 4.6 : 0; on(e, e.L / 2, h / 2, e.L, h, .2, Q.br); on(e, e.L / 2, h + .4, e.L, 1, .5, Q.b2); if (st) { on(e, s / 2, h / 2, s, h, .5, Q.ts); for (let y = 1.6; y < h; y += 1.6) on(e, s / 2, y, s, .05, .54, Q.sl) }
        const n = Math.max(1, Math.round((e.L - s) / 3.4)), w = (e.L - s) / n; for (let k = 0; k < n; k++) { const m = s + w * (k + .5); for (let i = 1; i < nf; i++) { const y = fh * i + 1.6; if (j) { on(e, m, y + .2, w * .78, 2.1, .26, Q.dk); on(e, m, y - 1.35, w * .9, .5, .7, Q.b2) } else { on(e, m, y, w * .6, 1.7, .3, Q.wh); on(e, m, y, w * .52, 1.45, .36, Q.wn); on(e, m + w / 2, y, w * .22, fh, .26, Q.rl) } lamp(e, m, y, .3) } if (j) on(e, m + w / 2, h / 2, .5, h, .7, Q.b2) }
      })
    }
    done()
  }
  return { build }
})();
