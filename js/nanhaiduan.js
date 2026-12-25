/* ---------- 潤泰南海段（建中舊宿舍公辦都更，南海路／泉州街／重慶南路二段）。Sean 2026/12/25：「國語實小附近、南海路的建案？」 ----------
   基地：國土測繪中心空拍圖（開挖範圍）。棟別、樓層：報導（A 棟 7F 國際學舍、B 棟 27F 公共住宅、C 棟 13F 一般住宅）。
   外觀：潤泰創新 2024 年法人簡報的縮小模擬圖（B 棟白色橫帶＋深灰側牆、A 棟白色水平帶、C 棟紅褐色配白牆與屋頂框架）。
   推估：各棟在基地裡的位置與尺寸（照模擬圖視角判讀）、樓高（一樓 4.5–5 m、其餘每層 3.2–3.4 m）、細部 */
const NHD = (() => {
  const X = 3802, Z = 379, E = [.9703, -.2419], S = [.2419, .9703], q = (e, s) => [+(X + E[0] * e + S[0] * s).toFixed(2), +(Z + E[1] * e + S[1] * s).toFixed(2)], rc = (e0, e1, s0, s1) => [q(e0, s0), q(e1, s0), q(e1, s1), q(e0, s1)].flat();
  const T3 = [
    { k: 'B', f: rc(-9, 13, 8, 29), h: 91.4, fl: 27, L1: 5 }, { k: 'C', f: rc(-15, 21, -29, -10), h: 43.2, fl: 13, L1: 4.8 }, { k: 'A', f: rc(-25, -9, -4, 29), h: 25, fl: 7, L1: 4.6 }
  ];
  /* 基地上已拆的舊房子 */
  const old = (x, z) => { const a = x - X, b = z - Z, e = a * E[0] + b * E[1], s = a * S[0] + b * S[1]; return Math.abs(e) < 33 && Math.abs(s) < 37 };
  function build() {
    const C = TPELM.C, K = TPELM.kit(25.0342874 - Z / 111320, 121.4766518 + X / 100890, 0), pts = [], pc = [], WH = C('#e6e8ea'), W2 = C('#cfd4d8'), DK = C('#3c3a3f'), D2 = C('#2a2c31'), GL = C('#3f5666'), RB = C('#7b4a38'), R2 = C('#8f5a45'), GY = C('#8c8f92'), GR = C('#6d8f55');
    const prism = (f, a, b, c) => { const r = y => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([Z - f[i + 1], y, f[i] - X]); return o }; K.loft([r(a), r(b)], c, true) };
    const on = (e, t, y, w, h, d, c) => JNF.obox(K.o, e.x0 + e.ux * t + e.nx * (d / 2 - .05), y, e.z0 + e.uz * t + e.nz * (d / 2 - .05), e.ux, e.uz, w, h, d, c);
    const lamp = (e, t, y, r) => { const h = Math.abs(Math.sin(t * 12.9 + y * 78.2 + e.x0 * 37.7) * 43758.5) % 1; if (h > r) return; pts.push(e.x0 + e.ux * t + e.nx, y, e.z0 + e.uz * t + e.nz); const b = .5 + h; pc.push(b, b * (h * 50 % 1 < .7 ? .84 : .92), b * (h * 50 % 1 < .7 ? .58 : .95)) };
    for (const { k, f, h, fl, L1 } of T3) {
      const fh = (h - L1) / (fl - 1); prism(f, 0, h, k === 'C' ? RB : k === 'B' ? DK : D2);
      for (const e of JNF.edges(f)) {
        const L = e.L, side = Math.abs(e.nx) < .7; on(e, L / 2, L1 / 2, L * .94, L1 - .8, .15, GL); on(e, L / 2, L1 - .3, L, .7, .6, WH);
        for (let i = 1; i < fl; i++) {
          const y = L1 + (i - 1) * fh;
          if (k === 'A') { on(e, L / 2, y + .5, L, 1.5, .8, WH); lamp(e, L * .3, y + 2, .4); lamp(e, L * .7, y + 2, .4) }                       /* 國際學舍：一層層白色水平帶 */
          else if (k === 'B') {
            if (side) { on(e, L * .16, y + 1.7, L * .16, 1.5, .12, GL); on(e, L * .84, y + 1.7, L * .16, 1.5, .12, GL) }                      /* 南北側：深灰牆，兩側小窗 */
            else { on(e, L * .73, y + .5, L * .5, 1.1, 1.1, WH); on(e, L * .73, y + 1.9, L * .46, 1.6, .14, GL); on(e, L * .43, y + 1.7, L * .08, 1.6, .2, GL) }
            for (const t of [.17, .43, .6, .8]) lamp(e, L * t, y + 1.9, .24)
          } else { const n = Math.max(2, Math.round(L / 5)); for (let j = 0; j < n; j++) { const t = L * (j + .5) / n; on(e, t, y + 1.6, L / n * .55, 1.8, .14, GL); on(e, t, y + .4, L / n * .8, .9, .9, j % 2 ? W2 : R2); lamp(e, t, y + 1.8, .28) } }
        }
        if (k === 'B') { if (!side) { on(e, L * .2, (h + 4) / 2, L * .36, h + 4, .6, WH); for (const t of [.39, .47]) on(e, L * t, (h + 2) / 2, .5, h + 2, 1.2, D2); on(e, L * .99, (h + 1) / 2, .5, h + 1, 1.2, WH) } on(e, L / 2, h + .55, L, 1.1, .4, side ? DK : W2) }
        if (k === 'C') { on(e, L * (side ? .07 : .12), h / 2 + .6, L * (side ? .13 : .22), h + 1.2, .5, WH); on(e, L / 2, h + 4.2, L, .7, .7, WH); for (const t of [0, .33, .66, 1]) on(e, L * t, h + 2.2, .7, 4.4, .7, WH); on(e, L / 2, h + .5, L, 1.1, .4, RB) }
        if (k === 'A') on(e, L / 2, h + .5, L, 1.2, .8, WH)
      }
      prism(JNF.scale(f, .5), h, h + (k === 'B' ? 6.5 : 3.6), k === 'C' ? GY : W2); if (k === 'A') prism(JNF.scale(f, .86), h, h + .3, GR)
    }
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: T.DoubleSide }); dimN(m, .5); const g = K.mesh(m); g.castShadow = true; JN.todo.add(g);
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); G.setAttribute('color', new T.Float32BufferAttribute(pc, 3)); const pm = new T.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }), o = new T.Points(G, pm); o.visible = false; NP.pts(o); JN.todo.add(o); let e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(v) { e = v; o.visible = v > .03; pm.opacity = Math.min(1, v * 1.3) } });
    SWB.push({ n: '潤泰南海段', a: '潤泰創新 建中舊宿舍 公辦都更 南海路 泉州街 重慶南路 國語實小 建國中學', s: '興建中 預計 2028', dt: '中正', note: '配置、樓高為推估；外觀照建商簡報示意圖', h: 91.4, fl: 27, f: T3[0].f, va: 5.1, bn: ['B 棟 27F 公共住宅', 'C 棟 13F 住宅', 'A 棟 7F 國際學舍'], B: T3.map(t => [t.f, t.h, t.fl]) });
    JN.labels.push(['潤泰南海段（興建中，預計 2028）', 'jn', [X, 104, Z], 2600])
  }
  return { T3, old, build }
})();
