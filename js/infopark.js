/* ---------- 資訊公園與文化路二段 505 巷口（2026/12/27 對照實景照與國土測繪中心 113 年正射影像），照片沒有放進頁面 ----------
   公園：西南角一叢大樹、沿長江路一排大王椰子、弧形矮牆與草坪、白欄杆與黃黑路緣；505 巷是往文化路的單行三車道，巷口有斑馬線。
   房子：位置、輪廓、高度沿用 data/near1k.js（官方實測），這裡在外面加立面：巷口深褐色大樓、長江路紅褐色公寓、紅招牌的水族寵物店。
   推估：樹的確切位置與高度、每格窗寬、照片沒拍到的面。店招只寫行業，不寫店名 */
const IPARK = (() => {
  function build() {
    const G = ZHONGHE.group(-60, -45), { C, K, prism, on, lamp, done } = G, c = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, C(v)]));
    const Q = c({ rb: '#5f3027', r2: '#46241e', dk: '#25272a', gl: '#3f5560', gy: '#9b9891', wh: '#e8e7e2', gr: '#3f7a5c', br: '#392d27', b2: '#2c2420', pl: '#a3967f', cn: '#a7a39a', yl: '#e2b53a', bk: '#26282b', st: '#8d9297', rd: '#c22f2b', wl: '#a9a9a4', hd: '#4d7038', ln: '#eceae4', as: '#4a4d52', ln2: '#7f9a4c' });
    const edge = (x0, z0, x1, z1, nx, nz) => { const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, s = -uz * nx + ux * nz < 0 ? -1 : 1; return { x0, z0, L, ux, uz, nx: -uz * s, nz: ux * s } };
    const sign = (s, e, t, y, w, h, off, bg, fg) => { const n = s.length, m = new T.MeshStandardMaterial({ map: cv(110 * n + 60, 128, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.font = '700 88px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, W / 2, 68) }), roughness: .7 }), o = new T.Mesh(new T.PlaneGeometry(w, h), m); dimN(m, .75); o.position.set(e.x0 + e.ux * t + e.nx * off, y, e.z0 + e.uz * t + e.nz * off); o.rotation.y = Math.atan2(e.nx, e.nz); S.add(o) };
    /* 地面上的一條：中心線兩點、寬、高度 */
    const flat = (x0, z0, x1, z1, w, y, col, h = .02) => { const L = Math.hypot(x1 - x0, z1 - z0); JNF.obox(K.o, (x0 + x1) / 2, y, (z0 + z1) / 2, (x1 - x0) / L, (z1 - z0) / L, L, h, w, col) };

    /* ---- 505 巷路面與標線（往文化路單行） ---- */
    const A = [-47.5, -17.3], B = [-66.5, -45.5], P0 = [-59.4, -8.6], P1 = [-82, -40.5], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], at5 = (t, w) => mix(mix(P0, P1, t), mix(A, B, t), w);   /* t：巷口→長江路，w：大樓側→公園側 */
    shapeMesh([[-55.6, -3.4], [-44.4, -15.6], A, B, [-7, -67], [-9, -71], [-70, -52.2], [-86, -45.8], P1, P0], M.road, .1);
    for (const w of [.3, .53, .76]) for (let t = .2; t < .72; t += w === .3 ? .12 : .1) flat(...at5(t, w), ...at5(t + (w === .3 ? .12 : .06), w), .13, .118, Q.ln);
    flat(...at5(.17, .28), ...at5(.17, .97), .4, .118, Q.ln);
    for (let i = 0; i < 12; i++) { const w = .06 + i * .08; flat(...at5(.005, w), ...at5(.11, w), .5, .118, Q.ln) }   /* 斑馬線 */
    for (const w of [.42, .65, .87]) { const a = at5(.36, w), b = at5(.27, w), d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uz = (b[1] - a[1]) / d; flat(...a, ...b, .16, .118, Q.ln); flat(b[0], b[1], b[0] + uz * 1.3, b[1] - ux * 1.3, .16, .118, Q.ln); for (const s of [-1, 1]) flat(b[0] + uz * 1.9, b[1] - ux * 1.9, b[0] + uz * 1.1 + ux * s * .45, b[1] - ux * 1.1 + uz * s * .45, .16, .118, Q.ln) }   /* 左轉箭頭 */
    { const a = at5(.8, .35), b = at5(.8, .62), d = at5(.72, .35), e = at5(.72, .62); shapeMesh([a, b, e, d], new T.MeshStandardMaterial({ color: 0x9a4a40, roughness: .9 }), .115) }   /* 機車停等區 */

    /* ---- 公園周邊：黃黑路緣、白欄杆、綠籬 ---- */
    const kerb = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / .9); for (let i = 0; i < n; i++) flat(...mix(a, b, i / n), ...mix(a, b, (i + 1) / n), .3, .15, i % 2 ? Q.yl : Q.bk, .3) };
    const inn = p => mix(p, [-42, -43], .045), A2 = inn(A), B2 = inn(B), Ct = mix(A, [-7, -67], .5), C2 = inn(Ct);
    kerb(A, B); kerb(A, Ct);
    for (const [a, b] of [[A2, B2], [A2, C2]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 2); for (const y of [.55, .95]) flat(...a, ...b, .08, y, Q.wh, .1); for (let i = 0; i <= n; i++) { const p = mix(a, b, i / n); JNF.obox(K.o, p[0], .55, p[1], 1, 0, .12, 1.1, .12, Q.wh) } }
    { const h = p => mix(p, [-42, -43], .1); flat(...h(A), ...h(B), .9, .4, Q.hd, .8); flat(...h(A), ...h(mix(A, [-7, -67], .28)), .9, .4, Q.hd, .8) }
    /* 弧形矮牆、草坪 */
    const W = [[-41.5, -31.5], [-41.6, -37.5], [-39.6, -43.3], [-35.6, -47], [-26, -51.4]]; for (let i = 1; i < W.length; i++) flat(...W[i - 1], ...W[i], .35, .75, Q.wl, 1.5);
    shapeMesh([...W, [-21, -51.2], [-29, -41.5], [-36, -33]], new T.MeshStandardMaterial({ color: 0x7f9f52, roughness: 1 }), .13);
    { const e = edge(...W[3], ...W[4], .4, .9), m = new T.MeshStandardMaterial({ map: cv(1024, 100, (g, w, h) => { g.fillStyle = '#a9a9a4'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a6b69'; g.font = '700 62px Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WELCOME TO NEW TAIPEI CITY', w / 2, 54) }), roughness: .8 }), o = new T.Mesh(new T.PlaneGeometry(9.6, .95), m); dimN(m, .6); o.position.set(e.x0 + e.ux * e.L / 2 + e.nx * .22, .85, e.z0 + e.uz * e.L / 2 + e.nz * .22); o.rotation.y = Math.atan2(e.nx, e.nz); S.add(o) }
    { const p = [-50.6, -25.4], e = edge(p[0] - 1, p[1] + 1, p[0] + 1, p[1] - 1, .7, .7); for (const t of [.2, 2.6]) on(e, t, 1.2, .1, 2.4, .1, Q.st); sign('資訊公園', e, 1.4, 2, 2.5, .8, .1, '#2c6b8f', '#ffffff') }

    /* ---- 巷口深褐色大樓：米色直柱、一樓店面、屋頂廣告架 ---- */
    {
      const H = 16.6, F = [[edge(-76.1, -24.8, -67.3, -12.5, .8, -.6), 16.2], [edge(-67.3, -12.5, -61.9, -4.9, .8, -.6), H], [edge(-61.9, -4.9, -67.1, 1.5, .8, .6), H], [edge(-67.1, 1.5, -70.3, 4.1, .6, .8), 15.9]];
      F.forEach(([e, h], j) => {
        const n = Math.max(1, Math.round(e.L / 3.1)), w = e.L / n, f = (h - 4.4) / 4; on(e, e.L / 2, h / 2, e.L, h, .2, Q.br); on(e, e.L / 2, h - .4, e.L + .3, 1.5, .6, Q.cn); on(e, e.L / 2, 1.8, e.L * .94, 3.4, .28, Q.dk); on(e, e.L / 2, 4, e.L + .4, 1, 1, Q.b2);
        for (let k = 0; k <= n; k++) on(e, Math.min(Math.max(w * k, .2), e.L - .2), (h + 4.4) / 2, .38, h - 4.4, .6, Q.pl);
        for (let i = 0; i < 4; i++) for (let k = 0; k < n; k++) { const y = 4.4 + f * (i + .5); on(e, w * (k + .5), y, w * .8, f * .56, .3, Q.gl); on(e, w * (k + .5), y, .08, f * .56, .36, Q.gy); if ((i * 3 + k + j) % 4 === 0) on(e, w * (k + .3), y - f * .36, .8, .55, .75, Q.wh); lamp(e, w * (k + .5), y, .35) }
        for (let k = 0; k < n; k++) lamp(e, w * (k + .5), 2.4, .8)
      });
      sign('寵物用品', F[1][0], F[1][0].L / 2, 4, 5, .85, 1.06, '#2b231f', '#8fd08a'); sign('生活館', F[2][0], F[2][0].L / 2, 4, 3.6, .85, 1.06, '#2b231f', '#8fd08a');
      /* 屋頂廣告鐵架 */
      const e = edge(-72.5, -10.5, -65.5, -1.2, .8, -.6); for (const o of [0, -2.2]) { for (let k = 0; k <= 4; k++) on(e, e.L * k / 4, H + 5, .16, 10, .16, Q.st, o - 1); for (const y of [.6, 3.4, 6.4, 9.6]) on(e, e.L / 2, H + y, e.L, .14, .14, Q.st, o - 1) } for (let k = 0; k <= 4; k++) for (const y of [3.4, 6.4, 9.6]) on(e, e.L * k / 4, H + y, .12, .12, 2.4, Q.st, -3.2); on(e, e.L / 2, H + 6.4, e.L + .4, 6.6, .12, Q.cn, -.8)
    }
    /* ---- 長江路紅褐色公寓：每層鐵窗、一樓店面與招牌 ---- */
    {
      const R = edge(-114.2, -41.9, -59.2, -61.1, .33, .94), n = 13, w = R.L / n, h = 16.2, f = (h - 4.2) / 4, SG = [['機車行', '#e9e7e0', '#2f5d8a'], ['汽車美容', '#b5342c', '#f4e3b0'], ['保養廠', '#e8e6df', '#26292c'], ['安全帽', '#c99a3a', '#3a2a18'], ['小吃', '#b5342c', '#ffffff'], ['五金', '#2f6b4c', '#ffffff']];
      on(R, R.L / 2, h / 2, R.L, h, .2, Q.rb); for (let i = 0; i <= 4; i++) on(R, R.L / 2, 4.2 + f * i, R.L, .45, .5, i === 4 ? Q.r2 : Q.rb);
      for (let k = 0; k < n; k++) {
        const m = w * (k + .5); on(R, w * (k + 1), h / 2 + 2, .3, h - 4, .45, Q.r2); on(R, m, 1.6, w * .84, 3.2, .3, Q.dk); lamp(R, m, 2.4, .8);
        const s = SG[k % SG.length]; if (k % 3 !== 1 || k > 9) { sign(s[0], R, m, 3.7, w * .92, .95, .95, s[1], s[2]); on(R, m, 3.7, w * .92, .95, .92, Q.gy) } else on(R, m, 4.1, w * .95, .2, 1.8, Q.gr);
        for (let i = 0; i < 4; i++) for (const s of [-.24, .24]) { const y = 4.2 + f * (i + .55), t = m + s * w, cage = (i * 5 + k * 3 + (s > 0 ? 1 : 0)) % 7; on(R, t, y, w * .38, 1.45, .28, cage % 3 ? Q.gl : Q.dk); on(R, t, y, .06, 1.45, .34, Q.wh); lamp(R, t, y, .35); if (cage < 3) { for (const q of [-.7, -.25, .2, .65]) on(R, t, y + q, w * .4, .05, .7, Q.gy); on(R, t, y + .85, w * .42, .08, .95, cage ? Q.gy : Q.gr) } else if (cage === 4) on(R, t + .5, y - .95, .8, .5, .6, Q.wh) }
      }
      /* 紅招牌的水族寵物店（鐵皮屋） */
      const S1 = edge(-59.2, -61.1, -32.3, -71.3, .33, .94), S2 = edge(-32.3, -71.2, 2.3, -86.5, .4, .9); on(S1, S1.L / 2, 1.8, S1.L * .97, 3.5, .25, Q.dk); for (let t = 0; t <= S1.L; t += 4.45) on(S1, Math.min(S1.L - .3, t + .3), 1.8, .5, 3.6, .5, Q.wh); on(S1, S1.L / 2, 4.9, S1.L, 2.4, .5, Q.rd); sign('水族・寵物', S1, S1.L * .7, 4.9, 11, 2, .56, '#c22f2b', '#ffffff'); sign('水族館', S1, S1.L * .22, 7.2, 7.5, 1.9, .56, '#c22f2b', '#ffffff'); on(S1, S1.L * .22, 7.2, 7.8, 2.2, .5, Q.rd);
      on(S2, S2.L * .4, 1.6, S2.L * .72, 2.6, .25, Q.dk); on(S2, S2.L * .4, 3.5, S2.L * .8, 1, .45, Q.rd); for (let t = 2; t < S2.L * .75; t += 4) { lamp(S2, t, 2, 1); on(S2, t, 1.8, .3, 3.2, .4, Q.wh) } for (let t = 2; t < S1.L; t += 3) lamp(S1, t, 2.4, 1)
    }
    done(); trees()
  }

  /* 樹：大樹叢、大王椰子、分隔島上的小葉欖仁 */
  function trees() {
    let sd = 91; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, o = new T.Object3D(), col = new T.Color(), trunk = (L, r0, r1, m) => { const I = new T.InstancedMesh(new T.CylinderGeometry(r0, r1, 1, 7), m, L.length); L.forEach(([x, z, h, , r = 1], i) => { o.position.set(x, h / 2, z); o.rotation.set(0, 0, 0); o.scale.set(r, h, r); o.updateMatrix(); I.setMatrixAt(i, o.matrix) }); I.castShadow = true; I.frustumCulled = false; S.add(I) };
    const crowns = (L, kind, f) => { const I = new T.InstancedMesh(crownGeo(kind), LEAFV, L.length); L.forEach((p, i) => { const [y, s, sy] = f(p); o.position.set(p[0], y, p[1]); o.rotation.set(0, p[3] * 6.28, 0); o.scale.set(s, sy, s); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, col.setHSL(.27 + p[3] * .05, .34, .2 + p[3] * .07).convertSRGBToLinear()) }); I.castShadow = true; I.frustumCulled = false; S.add(I) };
    const Z = [[-50, -23], [-63.5, -44.5], [-52, -49.6], [-43.5, -45], [-43.6, -30]], big = []; for (let n = 0; n < 900 && big.length < 21; n++) { const x = -64 + rn() * 21, z = -50 + rn() * 27; if (inPoly(x, z, Z) && big.every(p => Math.hypot(x - p[0], z - p[1]) > 3)) big.push([x, z, 6 + rn() * 1.6, rn()]) }
    trunk(big, .16, .24, M.trunk); crowns(big, 'round', p => [p[2] + 1.6, 3 + p[3] * .9, 3.6 + p[3]]);
    /* 大王椰子：灰白直幹、羽狀葉往外垂 */
    const pal = []; for (let i = 0; i < 24; i++) { const r = i % 2, t = i / 23, x = -51 + t * 37.5 + (rn() - .5), z = -52.2 - t * 11.6 + (r ? 2.6 * (1 - t * .7) : 0) + (rn() - .5) * .6; pal.push([x, z, 10.4 + rn() * 1.8 - t * 1.2, rn()]) } pal.push([-49, -46, 14.2, .4]);
    trunk(pal, .15, .23, new T.MeshStandardMaterial({ color: 0x8f8b7f, roughness: 1 }));
    const v = [], nr = [], ix = []; for (let k = 0; k < 13; k++) { const a = k * 2.4, up = .95 - (k % 3) * .42, R = 3.4 - (k % 3) * .2, ca = Math.cos(a), sa = Math.sin(a), b0 = v.length / 3; for (let j = 0; j <= 6; j++) { const u = j / 6, r = R * u * (1 - .12 * u), y = .5 + up * 2.3 * u - (1.7 + up * 1.5) * u * u, w = .62 * Math.sin(Math.PI * Math.min(1, .16 + u * .84)) + .05; for (const [s, d] of [[-1, -.32], [0, 0], [1, -.32]]) { v.push(ca * r - sa * s * w, y + d * w, sa * r + ca * s * w); nr.push(ca * .2 - sa * s * .35, .9, sa * .2 + ca * s * .35) } if (j < 6) for (const q of [0, 1]) { const i = b0 + j * 3 + q; ix.push(i, i + 1, i + 3, i + 1, i + 4, i + 3) } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nr, 3)); g.setIndex(ix);
    const pm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .85, side: T.DoubleSide }), I = new T.InstancedMesh(g, pm, pal.length); dimN(pm, .5); pal.forEach(([x, z, h, r], i) => { o.position.set(x, h, z); o.rotation.set(0, r * 6.28, 0); o.scale.setScalar(.95 + r * .25); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, col.setHSL(.29 + r * .03, .36, .24 + r * .06).convertSRGBToLinear()) }); I.castShadow = true; I.frustumCulled = false; S.add(I);
    /* 小葉欖仁：細直幹、三層扁平的枝葉 */
    const tm = (window.__TERM || []).map(([x, z]) => [x, z, 6.6, rn(), .8]); if (tm.length) { trunk(tm, .13, .2, M.trunk); const lay = []; tm.forEach(p => { for (const [y, s] of [[5, 2.1], [6.3, 2.2], [7.6, 1.8], [8.8, 1.1]]) lay.push([p[0] + (rn() - .5) * .5, p[1] + (rn() - .5) * .5, y, rn(), s]) }); crowns(lay, 'far', p => [p[2], p[4], .6]) }
  }
  return { build }
})();
