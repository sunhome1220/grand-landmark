/* ---------- 萬華康定路兩個興建中的案子：冠德植心町（萬華直興段）、長虹MVP（Sean 2026/12/25：「先單純預估並一樣有頂樓觀景」） ----------
   先於 surroundings.js 載入（要先拿掉基地上的舊房子），southwest.js 最後呼叫 build()。
   基地：國土測繪中心正射影像判讀（約 1–2 m 誤差）。植心町另以冠德官網工程照核對：臨康定路約 8 m 一柱、西側中段凸出；
   15 樓以上四面內縮、東面兩道凹槽、屋突偏西南，外牆白色與深灰長條磚、屋頂白框加黑色直格柵，都是照工程照（2024/10–2026/11）。
   外牆深灰褐磚配通高白色直柱、三層紅白相間的仿古裙樓，2026/12/25 照報導的完工示意圖（聯合報）改正。低樓層仿古立面照 Sean 描述（「下方是仿古的風格，大稻埕有些建築也是這樣」），做成紅磚、洗石子柱帶、拱窗與山牆；做到幾樓（抓 3 樓）與細節為推估。樓層數：植心町 21F（報導）、長虹MVP 22F（591、PLEX）。
   推估：兩案樓高（一樓約 7 m、其餘每層 3.2 m）、窗與陽台分割；長虹MVP 的外觀沒有資料，全部是示意 */
const KANGD = (() => {
  /* 植心町用沿康定路的座標：t＝從南端往北、d＝往西退。方位 8.9°＝國土測繪中心圖資上原有房子與南鄰的臨路面（2026/12/25 由 6° 改正，原本和路不平行） */
  const kd = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push(+(2567.2 + .1547 * a[i] - .988 * a[i + 1]).toFixed(2), +(-757.8 - .988 * a[i] - .1547 * a[i + 1]).toFixed(2)); return o };
  /* T＝由下往上各段 [輪廓, 起始樓, 最高樓]、L1＝一樓高、top＝屋突輪廓、va＝外觀視角方位 */
  const P = [
    { n: '冠德植心町', a: '冠德建設 萬華直興段 冠德直興案 康定路 內江街', s: '興建中', note: '樓高與立面細節為推估', h: 71, fl: 21, pd: 3, bay: 8.3, va: 1.25, lx: '（興建中）', old: 1, bn: ['15–21 樓', '2–14 樓'],
      T: [[kd([0, 0, 56.6, 0, 56.6, 26, 41, 26, 41, 31, 10, 31, 10, 21, 0, 21]), 4, 14], [kd([1.5, 3, 20, 3, 20, 5.5, 23, 5.5, 23, 3, 34, 3, 34, 5.5, 37, 5.5, 37, 3, 55.1, 3, 55.1, 25, 41, 25, 41, 30, 10, 30, 10, 20, 1.5, 20]), 15, 21]],
      top: kd([4, 8, 27, 8, 27, 28, 11, 28, 11, 18.5, 4, 18.5]), c: ['#ecebe6', '#5e5952', '#2c2f33', '#8d9499'] },
    { n: '長虹MVP', a: '長虹建設 西門MVP 康定路 峨眉街', s: '興建中 預計 2028', note: '樓高與外觀為推估', h: 75, fl: 22, pd: 3, bay: 8, va: 1.25, lx: '（興建中，預計 2028）',
      T: [[[2607.5, -1137, 2638.4, -1130.4, 2631.6, -1096.6, 2600.7, -1104.6], 4, 22]], c: ['#d5cfc4', '#8a8177', '#3a4148', '#a8b0b4'] }
  ]; P.forEach(p => { p.f = p.T[0][0]; p.top = p.top || JNF.scale(p.f, .5); p.L1 = p.h - 3.2 * (p.fl - 1) });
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
    /* 仿古裙樓：騎樓拱圈、紅磚牆、洗石子柱與橫帶、三連拱窗、女兒牆與山牆 */
    const bk = C('#a4553f'), cr = C('#dccfb6'), c2 = C('#c3b498');
    const arc = (e, t, y, r, c, off, sy = 1) => { const q = (a, k) => { const x = Math.cos(a) * r * k; return [Z - e.z0 - e.uz * (t + x) - e.nz * off, y + Math.sin(a) * r * k * sy, e.x0 + e.ux * (t + x) + e.nx * off - X] }, up = [-e.nz, 0, e.nx], m = 10; for (let i = 0; i < m; i++) K.tri(q(0, 0), q(Math.PI * i / m, 1), q(Math.PI * (i + 1) / m, 1), c, up) };
    const antique = e => {
      const L = e.L, n = Math.max(1, Math.round(L / p.bay)), w = L / n; on(e, L / 2, y0 / 2, L, y0, .3, bk); for (let y = 1; y < y0 - .8; y += 1.05) on(e, L / 2, y, L, .5, .34, cr);
      for (const [y, h, d] of [[L1 - .1, .7, .8], [L1 + fh, .4, .6], [y0 - .1, .5, 1], [y0 + .3, .35, 1.3]]) on(e, L / 2, y, L + d, h, d, cr); if (L < 6) return;
      for (let k = 0; k < n; k++) {
        const m = w * (k + .5), r = w * .33, ya = L1 - 1 - r * .8; on(e, m, ya / 2, r * 2 + .7, ya, .36, cr); arc(e, m, ya, r + .35, cr, .33, .85); on(e, m, ya / 2, r * 2, ya, .42, dk); arc(e, m, ya, r, dk, .4, .85); on(e, m, 1.6, r * 1.7, 2.8, .46, sf); on(e, m, L1 - .75, .5, .7, .5, c2); lamp(e, m, 2.6, 1);
        for (let f = 1; f < 3; f++) { const y = L1 + (f - 1) * fh + 1.45; for (const s of [-1, 0, 1]) { const t = m + s * w * .235, a = w * .075; on(e, t, y, a * 2 + .5, 1.8, .4, cr); arc(e, t, y + .9, a + .25, cr, .37); on(e, t, y, a * 2, 1.7, .46, gl); arc(e, t, y + .85, a, gl, .44); on(e, t, y - .95, a * 2 + .7, .2, .6, c2); if (!s) lamp(e, t, y, .5) } }
        /* 女兒牆：隔間作弧形山牆與圓窗，其餘是欄杆 */
        if (k % 2 === (n > 2 ? 1 : 0)) { on(e, m, y0 + 1, w * .74, 1.4, .8, bk, .25); on(e, m, y0 + 1.75, w * .8, .3, 1, cr, .2); arc(e, m, y0 + 1.9, w * .27 + .3, cr, .98, .8); arc(e, m, y0 + 1.9, w * .27, bk, 1.02, .8); arc(e, m, y0 + 2.2, .55, cr, 1.06); on(e, m, y0 + 2.05 + w * .22, .5, .9, .6, cr, .4) }
        else { for (let j = 0; j < 9; j++) on(e, m + (j - 4) * w * .085, y0 + .85, .22, .8, .3, cr, .5); on(e, m, y0 + 1.35, w * .82, .25, .5, cr, .4) }
      }
      for (let k = 0; k <= n; k++) { on(e, w * k, y0 / 2, 1, y0, .7, cr); on(e, w * k, 1, 1.25, 2, .85, c2); on(e, w * k, y0 + 1.2, 1.1, 1.7, 1, cr); on(e, w * k, y0 + 2.2, .7, .4, .7, c2) }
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
    const pts = [], pc = []; P.forEach(p => { tower(p, pts, pc); const [x, z] = JNF.cent(p.f); SWB.push({ n: p.n, a: p.a, s: p.s, dt: '萬華', note: p.note, h: p.h, fl: p.fl, f: p.f, va: p.va, bn: p.bn, B: [...p.T].reverse().map(([f, a, b]) => [f, b === p.fl ? p.h : p.L1 + (b - 1) * 3.2, b, a > 4 ? a : 2]) }); JN.labels.push([p.n + p.lx, 'jnb', [x, p.h + 10, z], 2600]) });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setAttribute('color', new T.Float32BufferAttribute(pc, 3)); const m = new T.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }), o = new T.Points(g, m); o.visible = false; NP.pts(o); S.add(o); let e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(q) { e = q; o.visible = q > .03; m.opacity = Math.min(1, q * 1.3) } })
  }
  return { P, old, build }
})();
