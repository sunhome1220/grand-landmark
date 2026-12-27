/* ---------- 萬華康定路兩個興建中的案子：冠德植心町（萬華直興段）、長虹MVP（Sean 2026/12/25：「先單純預估並一樣有頂樓觀景」） ----------
   先於 surroundings.js 載入（要先拿掉基地上的舊房子），southwest.js 最後呼叫 build()。
   基地：國土測繪中心正射影像判讀（約 1–2 m 誤差）。植心町另以冠德官網工程照核對：臨康定路約 8 m 一柱、西側中段凸出；
   15 樓以上四面內縮、東面兩道凹槽、屋突偏西南，外牆白色與深灰長條磚、屋頂白框加黑色直格柵，都是照工程照（2024/10–2026/11）。
   外牆深灰褐磚配通高白色直柱，2026/12/25 照報導的完工示意圖（聯合報）改正。仿古裙樓 2026/12/27 對照實景照改成兩層樓高的淺褐、白橫條。樓層數：植心町 21F（報導）。
   推估：兩案樓高（一樓約 7 m、其餘每層 3.2 m）、窗與陽台分割。長虹MVP 的外觀在 js/mvp.js */
const KANGD = (() => {
  /* 植心町用沿康定路的座標：t＝從南端往北、d＝往西退。方位 8.9°＝國土測繪中心圖資上原有房子與南鄰的臨路面（2026/12/25 由 6° 改正，原本和路不平行） */
  const kd = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push(+(2567.2 + .1547 * a[i] - .988 * a[i + 1]).toFixed(2), +(-757.8 - .988 * a[i] - .1547 * a[i + 1]).toFixed(2)); return o };
  /* T＝由下往上各段 [輪廓, 起始樓, 最高樓]、L1＝一樓高、top＝屋突輪廓、va＝外觀視角方位 */
  const P = [
    { n: '冠德植心町', a: '冠德建設 萬華直興段 冠德直興案 康定路 內江街', s: '興建中', note: '樓高與立面細節為推估', h: 71, fl: 21, pd: 3, bay: 8.3, va: 1.25, lx: '（興建中）', old: 1, bn: ['15–21 樓', '2–14 樓'],
      T: [[kd([0, 0, 56.6, 0, 56.6, 26, 41, 26, 41, 31, 10, 31, 10, 21, 0, 21]), 4, 14], [kd([1.5, 3, 20, 3, 20, 5.5, 23, 5.5, 23, 3, 34, 3, 34, 5.5, 37, 5.5, 37, 3, 55.1, 3, 55.1, 25, 41, 25, 41, 30, 10, 30, 10, 20, 1.5, 20]), 15, 21]],
      top: kd([4, 8, 27, 8, 27, 28, 11, 28, 11, 18.5, 4, 18.5]), c: ['#ecebe6', '#5e5952', '#2c2f33', '#8d9499'] },
    { n: '長虹MVP', a: '長虹建設 西門MVP 康定路 峨眉街 消防隊 社會住宅', s: '興建中 預計 2028', note: '外觀照建商模擬圖，樓高為推估', h: MVPB.h, fl: 22, va: 1.0, lx: '（興建中，預計 2028）', bn: ['16–22 樓', '2–15 樓'], T: MVPB.T, own: 1 }   /* js/mvp.js */
  ]; P.forEach(p => { p.f = p.T[0][0]; p.top = p.top || JNF.scale(p.f, .5); p.L1 = p.h - (p.own ? 3.3 : 3.2) * (p.fl - 1) });
  const near = (x, z) => P.some(p => { const f = p.f; let c = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if (f[i + 1] > z !== f[j + 1] > z && x < (f[j] - f[i]) * (z - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) c = !c; return c });
  /* 基地上的舊輪廓：中心落在新大樓裡的拿掉 */
  const old = q => near(...JNF.cent(q.slice(2)));
  function tower(p, pts, pc) {
    const C = TPELM.C, [X, Z] = JNF.cent(p.f), K = TPELM.kit(25.0342874 - Z / 111320, 121.4766518 + X / 100890, 0), o = K.o, [wh, gy, dk, rl] = p.c.map(C), gl = C('#3b4d5a'), g2 = C('#50646f'), so = C('#1d2a3e'), sf = C('#c9a878');
    const H = p.h - 1.1, fh = 3.2, L1 = p.L1, y0 = L1 + (p.pd - 1) * fh;
    const ring = (f, y) => { const r = []; for (let i = 0; i < f.length; i += 2) r.push([Z - f[i + 1], y, f[i] - X]); return r }, prism = (f, a, b, c) => K.loft([ring(f, a), ring(f, b)], c, true);
    const on = (e, t, y, w, h, d, c, off = 0) => JNF.obox(o, e.x0 + e.ux * t + e.nx * (d / 2 - .05 + off), y, e.z0 + e.uz * t + e.nz * (d / 2 - .05 + off), e.ux, e.uz, w, h, d, c);
    const lamp = (e, t, y, r) => { const h = Math.abs(Math.sin(t * 12.9 + y * 78.2 + e.x0 * 37.7) * 43758.5) % 1; if (h > r) return; pts.push(e.x0 + e.ux * t + e.nx * .7, y, e.z0 + e.uz * t + e.nz * .7); const b = .5 + h, k = h * 50 % 1 < .7; pc.push(b, b * (k ? .84 : .92), b * (k ? .58 : .95)) };
    /* 裙樓：一樓店面，二、三樓大片窗 */
    const modern = e => {
      const L = e.L, n = Math.max(1, Math.round(L / p.bay)), w = L / n; on(e, L / 2, L1 / 2, L, L1 - 1, .12, dk); on(e, L / 2, L1 - .5, L, 1, .7, wh); on(e, L / 2, y0 - .3, L + .4, .9, .9, wh);
      for (let k = 0; k < n; k++) { if (L > 9) on(e, w * (k + .5), L1 / 2 - .7, w * .7, L1 - 2.4, .2, sf); for (let f = 1; f < p.pd; f++) { on(e, w * (k + .5), L1 + (f - .5) * fh - .1, w * .72, 2.1, .2, gl); lamp(e, w * (k + .5), L1 + (f - .5) * fh, .3) } if (L > 9) lamp(e, w * (k + .5), 2.6, 1) }
      for (let k = 0; k <= n; k++) on(e, w * k, y0 / 2, k % n ? 1 : 1.3, y0, .75, wh)
    };
    /* 仿古裙樓：2026/12/27 對照實景照（北面）。兩層樓高：淺褐與白相間的橫條柱、方形開口、白色女兒牆帶深色菱形與齒狀收頭；三樓是退後的深灰磚。東面還包著帆布，照北面畫 */
    const tn = C('#a3877b'), cr = C('#e4e2dc'), db = C('#403f42');
    const antique = e => {
      const L = e.L, n = Math.max(1, Math.round(L / p.bay)), w = L / n, y2 = L1 + fh; on(e, L / 2, y2 / 2, L, y2, .25, tn); on(e, L / 2, (y2 + y0) / 2, L, y0 - y2, .15, db);
      for (const [y, h, d] of [[L1 - .5, .8, .7], [L1 + .15, .3, .95], [y2 - .1, 1.1, .9], [y2 + .5, .25, 1.15]]) on(e, L / 2, y, L + d, h, d, y === L1 - .5 ? tn : cr); if (L < 6) return;
      /* 橫條柱：寬 q、y 從 a 到 b */
      const pier = (t, q, a, b, d) => { const m = Math.round((b - a) / .42); for (let i = 0; i < m; i++) on(e, t, a + (i + .5) * (b - a) / m, q, (b - a) / m + .01, d + (i % 2 ? 0 : .04), i % 2 ? tn : cr) };
      for (let k = 0; k <= n; k++) { const t = w * k; pier(t, 1.7, 0, L1 - .9, .8); pier(t, 1.5, L1 + .3, y2 - .6, .75); on(e, t, L1 + .45, 1.9, .7, 1.05, cr); on(e, t, .5, 2, 1, .95, cr); on(e, t, y2 + .85, 1.2, .7, 1, cr); { const g = 1.02, q = (a, y) => [Z - e.z0 - e.uz * (t + a) - e.nz * g, y, e.x0 + e.ux * (t + a) + e.nx * g - X], u = [-e.nz, 0, e.nx]; K.tri(q(-.4, y2 - .1), q(0, y2 - .5), q(0, y2 + .3), db, u); K.tri(q(.4, y2 - .1), q(0, y2 - .5), q(0, y2 + .3), db, u) } }
      for (let k = 0; k < n; k++) {
        const m = w * (k + .5); on(e, m, (L1 - 1.1) / 2, w - 2.2, L1 - 1.1, .34, dk); on(e, m, 1.6, w * .55, 2.8, .4, sf); lamp(e, m, 2.6, 1); pier(m, .8, L1 + .3, y2 - .6, .6);
        for (const s of [-1, 1]) { const t = m + s * w * .21; on(e, t, L1 + 1.5, w * .24, 1.9, .34, gl); on(e, t, L1 + 1.5, .1, 1.9, .42, dk); lamp(e, t, L1 + 1.5, .4); on(e, m + s * w * .3, y2 + .85, 1, .55, .9, cr); on(e, m + s * w * .22, y2 + 2, w * .3, 1.6, .24, gl) }
        on(e, m, y2 + 1.8, .9, y0 - y2 - .3, .5, db)
      }
      for (let k = 0; k <= n; k++) on(e, w * k, (y2 + y0) / 2 + .4, 1.4, y0 - y2 - .8, .5, db); on(e, L / 2, y0 - .15, L, .4, .6, db)
    };
    p.T.forEach(([f0, a, b], ti) => {
      const last = ti === p.T.length - 1, B = ti ? L1 + (a - 2) * fh : 0, y1 = L1 + (a - 2) * fh, top = last ? H : L1 + (b - 1) * fh, N = b - a + 1; prism(f0, B, top, gy);
      for (const e of JNF.edges(f0)) {
        const L = e.L, n = Math.max(1, Math.round(L / (p.old ? ti ? 6 : 4.85 : p.bay))), w = L / n; if (!ti) (p.old ? antique : modern)(e);
        for (let k = 0; k <= n; k++) on(e, w * k, (y1 + top + 1.1) / 2, p.old ? .85 : k % n ? 1 : 1.3, top + 1.1 - y1, p.old ? 1.1 : .75, wh);
        /* 標準層：每柱距左窗右陽台，逐跨左右對調 */
        for (let f = 0; f < N; f++) {
          const y = y1 + f * fh; on(e, L / 2, y + .05, L, .45, .35, f % 3 || p.old ? gy : wh);
          for (let k = 0; k < n; k++) { const s = k % 2 ? 1 : -1, m = w * (k + .5); if (w < 4) { on(e, m, y + 1.7, w * .4, 1.6, .14, gl); continue }
            on(e, m + s * w * .22, y + 1.75, w * .27, 1.9, .14, k % 3 ? gl : g2); on(e, m - s * w * .2, y + 1.55, w * .36, 2.4, .12, dk); on(e, m - s * w * .2, y + .75, w * .42, 1.05, 1.2, (f + k) % 4 || p.old ? rl : wh); lamp(e, m + s * w * .22, y + 1.8, .24); lamp(e, m - s * w * .2, y + 2, .16) }
        }
        on(e, L / 2, top + .4, L + .5, 1.4, .6, wh)
      }
    });
    /* 屋突：白框、黑色直格柵，上面太陽能板 */
    const r1 = p.top, T1 = p.h + 6.4; prism(r1, H, T1 - 1, dk);
    for (const e of JNF.edges(r1)) { on(e, e.L / 2, T1 - .5, e.L + .8, 1, .8, wh); for (const t of [0, e.L]) on(e, t, (H + T1) / 2, 1, T1 - H, .8, wh); const n = Math.round(e.L / .8); for (let k = 1; k < n; k++) on(e, e.L * k / n, (H + T1) / 2, .16, T1 - H - 1, .4, dk) }
    prism(JNF.scale(r1, .92), T1 - 1, T1 - .1, so);
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: T.DoubleSide }); dimN(m, .5); const g = K.mesh(m); g.castShadow = true
  }
  function build() {
    const pts = [], pc = []; P.forEach(p => { if (p.own) MVPB.build(pts, pc); else tower(p, pts, pc); const [x, z] = JNF.cent(p.f); SWB.push({ n: p.n, a: p.a, s: p.s, dt: '萬華', note: p.note, h: p.h, fl: p.fl, f: p.f, va: p.va, bn: p.bn, B: [...p.T].reverse().map(([f, a, b]) => [f, b === p.fl ? p.h : p.L1 + (b - 1) * (p.own ? 3.3 : 3.2), b, a > 4 ? a : 2]) }); JN.labels.push([p.n + p.lx, 'jnb', [x, p.h + 10, z], 2600]) });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setAttribute('color', new T.Float32BufferAttribute(pc, 3)); const m = new T.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }), o = new T.Points(g, m); o.visible = false; NP.pts(o); S.add(o); let e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(q) { e = q; o.visible = q > .03; m.opacity = Math.min(1, q * 1.3) } })
  }
  return { P, old, build }
})();
