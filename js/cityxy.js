/* ---------- 台北 101 周邊的實際城市輪廓（Sean 2026/12/23：「可以去101的觀景台看景？」；資料 data/cityxy.js） ----------
   頁面閒下來才載入。離 101 遠時只畫 25 m 以上的樓（資料由高到低排），靠近才全部畫出來 */
const CITYNEAR = (() => {
  const st = { ready: null, on: false }; let near = [], im = null, tall = 0, all = 0;

  /* 歷史農田／四四兵工廠／四四南村（隨年份自動出現與退場，支援 S 與歷史場景 GY.H 同步） */
  function makeFarmSet() {
    const grp = new T.Group();
    const sd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(1960);
    const col = h => new T.Color(h).convertSRGBToLinear();
    const mkMat = (c, r = .95) => { const m = new T.MeshStandardMaterial({ color: c, roughness: r, side: T.DoubleSide }); dimN(m, .45); return m };
    const mkVMat = () => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: T.DoubleSide }); dimN(m, .45); return m };
    const pushBox = (out, x, z, y0, w, d, h, c) => {
      const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y0 + h;
      const Q = (a, b, e, f, nx, ny, nz) => {
        for (const v of [a, b, e, a, e, f]) { out.p.push(...v); out.n.push(nx, ny, nz); out.c.push(c.r, c.g, c.b) }
      };
      Q([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], 0, 1, 0);
      Q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1);
      Q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0, 0, -1);
      Q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0);
      Q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0);
    };
    const pushQuad = (out, x0, z0, x1, z1, y, c) => {
      for (const v of [[x0, y, z0], [x0, y, z1], [x1, y, z1], [x0, y, z0], [x1, y, z1], [x1, y, z0]]) {
        out.p.push(...v); out.n.push(0, 1, 0); out.c.push(c.r, c.g, c.b);
      }
    };
    const toMesh = (out, cast = false) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(out.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(out.n, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(out.c, 3));
      const m = new T.Mesh(g, mkVMat()); m.castShadow = cast; m.receiveShadow = true; return m;
    };
    /* 水圳中線（data/canals.js）：農舍和樹讓開，不要蓋在水上 */
    const CN = typeof CANALS === 'undefined' ? [] : CANALS.map(c => c.pts.map(q => GEO(q[0], q[1])));
    const nearCanal = (x, z, d) => CN.some(L => { for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], dx = L[i][0] - ax, dz = L[i][1] - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - ax - k * dx, z - az - k * dz) < d) return true } return false });
    const buildPaddy = (x0, x1, z0, z1, y, step, skipFn) => {
      const g = new T.Group(), o = { p: [], n: [], c: [] }, h = { p: [], n: [], c: [] };
      const PADDY = ['#829e50', '#96ad5a', '#6d8a45', '#a9b366', '#728d5c', '#b7a96f'].map(col);
      const DITCH = col('#6c8982'), BUND = col('#786c52'), WALL = col('#c8bda6'), ROOF = col('#9c4c34'), TR = col('#4c6b39');
      for (let x = x0; x < x1; x += step) {
        for (let z = z0; z < z1; z += step) {
          const cx = x + step / 2, cz = z + step / 2;
          if (skipFn && skipFn(cx, cz)) continue;
          const pc = PADDY[(sd() * PADDY.length) | 0];
          const gap = 3.5;
          pushQuad(o, x + gap, z + gap, x + step - gap, z + step - gap, y, pc);
          // 灌溉溝渠與田埂（隨機分佈）
          if (sd() < .35) pushQuad(o, x, z, x + step, z + 3.2, y + .04, DITCH);
          else pushQuad(o, x, z, x + step, z + 2.8, y + .02, BUND);
          if (sd() < .16) {
            // 紅瓦農家三合院 / 農舍
            const fx = x + 16 + sd() * (step - 32), fz = z + 16 + sd() * (step - 32), wet = nearCanal(fx, fz, 26);
            if (!wet) pushBox(h, fx, fz, y, 16, 8, 3.6, WALL);
            if (!wet) pushBox(h, fx, fz, y + 3.6, 17.5, 9.5, 1.4, ROOF);
            if (sd() < .6 && !wet) {
              pushBox(h, fx - 7, fz + 8, y, 6, 10, 3.2, WALL);
              pushBox(h, fx - 7, fz + 8, y + 3.2, 7.2, 11, 1.2, ROOF);
            }
          }
          if (sd() < .42) {
            const tx = x + 8 + sd() * (step - 16), tz = z + 8 + sd() * (step - 16), s = 3 + sd() * 3;
            if (!nearCanal(tx, tz, 14)) pushBox(h, tx, tz, y + 1.5, s, s, s * 1.1, TR);
          }
        }
      }
      g.add(toMesh(o, false), toMesh(h, false));
      return g;
    };
    const isArsenal = (x, z) => (x > 8900 && x < 9390 && z > -240 && z < 230) || (x > 9010 && x < 9270 && z > 220 && z < 400);
    const farmEastW = buildPaddy(5200, 6900, -1950, 650, .42, 76);
    const farmEastE = buildPaddy(6900, 8450, -1950, 650, .42, 76);
    const farmXinyi = buildPaddy(8450, 10350, -1250, 650, .42, 72, isArsenal);
    // 四四兵工廠（1948–1980）：鋸齒廠房列＋磚造倉庫＋高煙囪
    const arsenal44 = new T.Group();
    {
      const o = { p: [], n: [], c: [] }, HW = col('#8f8b82'), HR = col('#5d6166'), BR = col('#8f4c3a'), GR = col('#9b937e');
      pushQuad(o, 8910, -230, 9380, 220, .48, GR);
      for (let row = 0; row < 4; row++) {
        for (let k = 0; k < 3; k++) {
          const fx = 8980 + k * 125, fz = -170 + row * 92;
          pushBox(o, fx, fz, .48, 96, 34, 8.5, row === 0 ? BR : HW);
          pushBox(o, fx, fz, 8.98, 98, 36, 2.2, HR);
        }
      }
      // 兵工廠大煙囪
      pushBox(o, 9260, -195, .48, 8, 8, 38, BR);
      pushBox(o, 9260, -195, 38.48, 9, 9, 2.5, HR);
      arsenal44.add(toMesh(o, false));
    }
    // 四四南村（1948 起，魚骨狀眷村黑瓦平房）
    const sisiVillage = new T.Group();
    {
      const o = { p: [], n: [], c: [] }, VW = col('#beb4a0'), VR = col('#4b4744'), GD = col('#908877');
      pushQuad(o, 9020, 230, 9260, 390, .48, GD);
      for (let r = 0; r < 5; r++) {
        const fz = 250 + r * 28;
        pushBox(o, 9085, fz, .48, 76, 12, 3.8, VW);
        pushBox(o, 9085, fz, 4.28, 78, 13.4, 1.5, VR);
        pushBox(o, 9195, fz, .48, 76, 12, 3.8, VW);
        pushBox(o, 9195, fz, 4.28, 78, 13.4, 1.5, VR);
      }
      sisiVillage.add(toMesh(o, false));
    }
    // 簡易道路標籤網格留空，純視覺不遮擋標籤
    grp.add(farmEastW, farmEastE, farmXinyi, arsenal44, sisiVillage);
    return { grp, farmEastW, farmEastE, farmXinyi, arsenal44, sisiVillage, mkMat };
  }
  let farmS = null, farmH = null, meta = [], curYr = null, lastY = -999, hiddenRoads = false;
  function applyFarmVis(fs, Y) {
    if (!fs) return;
    const isHist = Y !== null;
    fs.farmEastW.visible = isHist && Y < 1973;
    fs.farmEastE.visible = isHist && Y < 1977;
    fs.farmXinyi.visible = isHist && Y < 1986;
    fs.arsenal44.visible = isHist && Y >= 1948 && Y < 1981;
    fs.sisiVillage.visible = !isHist ? false : (Y >= 1948 && Y < 1999); // 現代實景由 CITYXY/信義區覆蓋
  }
  function setYear(Y) {
    const qY = Y === null ? null : Math.round(Y * 2) / 2;
    if (qY === lastY) return;
    lastY = qY; curYr = qY;
    applyFarmVis(farmS, qY);
    applyFarmVis(farmH, qY);
    // 隱藏 1970 年以前的現代柏油路與公園路燈
    const roadOff = qY !== null && qY < 1970;
    if (roadOff !== hiddenRoads && near.length >= 3) {
      hiddenRoads = roadOff;
      if (near[2]) near[2].visible = !roadOff && st.on;
    }
    if (!im || !meta.length) return;
    const A = im.instanceMatrix.array;
    let changed = false;
    for (let i = 0; i < meta.length; i++) {
      const m = meta[i];
      if (!m) continue;
      const want = qY === null || qY >= m.yr;
      if (want !== m.on) {
        m.on = want;
        const k = i * 16;
        if (want) A.set(m.m16, k);
        else { A.fill(0, k, k + 15); A[k + 15] = 1; }
        changed = true;
      }
    }
    if (changed) im.instanceMatrix.needsUpdate = true;
  }
  function mountHist(H) {
    if (farmH || !H) return;
    farmH = makeFarmSet();
    H.add(farmH.grp);
    applyFarmVis(farmH, curYr);
  }

  function build() {
    const D = CITYXY, bin = s => new DataView(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer); let sd = 57; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, lin = h => new T.Color(h).convertSRGBToLinear();
    const mat = (c, k = .42) => { const m = new T.MeshStandardMaterial({ color: c, roughness: 1 }); dimN(m, k); return m }, put = (P, m, ds) => { const g = new T.BufferGeometry(), N = new Float32Array(P.length); for (let i = 1; i < N.length; i += 3) N[i] = 1; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); if (ds) m.side = T.DoubleSide; const o = new T.Mesh(g, m); S.add(o); return o };
    const flat = (list, y, m) => { const P = []; for (const rs of list) { const v = r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(new T.Vector2(r[i], r[i + 1])); return o }, ct = v(rs[0]), hs = rs.slice(1).map(v); if (T.ShapeUtils.isClockWise(ct)) ct.reverse(); hs.forEach(h => { if (!T.ShapeUtils.isClockWise(h)) h.reverse() }); const a = ct.concat(...hs); for (const t of T.ShapeUtils.triangulateShape(ct, hs)) for (const i of [t[0], t[2], t[1]]) P.push(a[i].x, y, a[i].y) } return put(P, m) };
    near.push(flat(D.L, .3, mat(0x7c9c54)), flat(D.F, .3, mat(0x55803f))); flat(D.W, .5, M.water);
    { const P = [], Q = []; for (const p of D.R) { const w = p[0] / 2; for (let i = 1; i + 3 < p.length; i += 2) { let [a, b, c, d] = p.slice(i, i + 4); const L = Math.hypot(c - a, d - b) || 1, ux = (c - a) / L, uz = (d - b) / L, nx = -uz * w, nz = ux * w; a -= ux * w * .4; c += ux * w * .4; b -= uz * w * .4; d += uz * w * .4; const y = .7 + w * .02; for (const [x, z] of [[a + nx, b + nz], [c + nx, d + nz], [a - nx, b - nz], [a - nx, b - nz], [c + nx, d + nz], [c - nx, d - nz]]) P.push(x, y, z);
        if (w > 5) for (let t = 0; t < L; t += w > 9 ? 34 : 46) for (const s of [-1, 1]) Q.push(a + ux * t + nx * s * .9, 9, b + uz * t + nz * s * .9) } }
      near.push(put(P, mat(0x6a6c70, .4), true)); lamps(Q, null, 1.7, [1, .72, .4]) }
    const v = bin(D.B), n = v.byteLength / 8, bg = new T.BoxGeometry(1, 1, 1); bg.translate(0, .5, 0); { const ix = [...bg.index.array]; ix.splice(18, 6); bg.setIndex(ix); bg.clearGroups() }
    const reps = typeof FUTW !== 'undefined' ? FUTW.filter(o => o.rep).map(o => o.rep) : [];
    const CORRIDOR_REPS = [
      [5255, -1158, 5365, -1055], /* 華山1914 */
      [6215, -425, 6315, -340],   /* 宏盛帝寶（仁愛帝寶） */
      [6676, -798, 6752, -708],   /* SOGO復興館 BR4 */
      [7335, -1905, 7490, -1750]  /* 臺北小巨蛋 */
    ];
    const inRep = (x, z) => reps.some(r => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]) || CORRIDOR_REPS.some(r => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]);
    const bm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .85 }), FC = ['#cdc8be', '#bfbbb2', '#b3b1ab', '#c4baac', '#adb0b1', '#bda791', '#a89d93'].map(lin), GC = ['#8fa3ad', '#7f949c', '#a3aeb0', '#b9bcb8'].map(lin), LC = [[1, .78, .47], [1, .87, .67], [.86, .9, 1]], pts = [], pc = []; im = new T.InstancedMesh(bg, bm, n); const A = im.instanceMatrix.array;
    for (let i = 0; i < n; i++) {
      const x = v.getInt16(i * 8, true), z = v.getInt16(i * 8 + 2, true), w = v.getUint8(i * 8 + 4), d = v.getUint8(i * 8 + 5), a = -v.getUint8(i * 8 + 6) * Math.PI / 180, h = v.getUint8(i * 8 + 7), c = Math.cos(a), s = Math.sin(a), k = i * 16; if (h >= 25) tall = i + 1;
      if (inRep(x, z)) { A.fill(0, k, k + 15); A[k + 15] = 1; im.setColorAt(i, FC[0]); continue }
      A[k] = c * w; A[k + 2] = -s * w; A[k + 5] = h + 2.5; A[k + 8] = s * d; A[k + 10] = c * d; A[k + 12] = x; A[k + 13] = -2.5; A[k + 14] = z; A[k + 15] = 1; const F = h > 60 && w * d > 700 ? GC : FC; im.setColorAt(i, F[(rn() * F.length) | 0]);
      { const ry = (typeof YROLD !== "undefined" && YROLD.ready && YROLD.year) ? YROLD.year(x, z) : 0;
        let yr;
        if (ry) yr = ry;
        else if (x >= 8450 && x <= 10150 && z >= -1200 && z <= 580) yr = h > 65 ? 1997 + rn() * 19 : 1984 + rn() * 16;
        else if (x >= 5200 && x < 8450 && z >= -2200 && z <= 900) yr = h > 55 ? 1980 + rn() * 18 : 1967 + (x - 5200) / 3250 * 7 + rn() * 4;
        else yr = 1974 + rn() * 22;
        meta[i] = { x, z, h, yr, on: true, m16: Float32Array.from(A.subarray(k, k + 16)) }; }
      for (let q = Math.min(LITE ? 2 : 14, Math.ceil((w + d) * h / 700)); q--;) { const e = (rn() * 4) | 0, u = rn() - .5, lx = e < 2 ? u * w : (e === 2 ? .5 : -.5) * w + (e === 2 ? .5 : -.5), lz = e < 2 ? (e ? .5 : -.5) * d + (e ? .5 : -.5) : u * d, b = .35 + rn() * .5, l = LC[(rn() * 3) | 0]; pts.push(x + lx * c + lz * s, 2 + rn() * Math.max(1, h - 3), z - lx * s + lz * c); pc.push(l[0] * b, l[1] * b, l[2] * b) }
    }
    all = n; im.frustumCulled = false; S.add(im); dimN(bm, .42); lamps(pts, pc, 1.6);
    { const t = bin(D.T), N = Math.min(t.byteLength / 4, LITE ? 1500 : 1e9), g = new T.IcosahedronGeometry(1, 0); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); const C = new T.InstancedMesh(g, LEAFV, N), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < N; i++) { const s = 3.4 + rn() * 2.4; o.position.set(t.getInt16(i * 4, true), 1.6 + s * .8, t.getInt16(i * 4 + 2, true)); o.rotation.set(0, rn() * 6.28, 0); o.scale.set(s, s * 1.1, s); o.updateMatrix(); C.setMatrixAt(i, o.matrix); C.setColorAt(i, c.setHSL(.27 + (rn() - .5) * .05, .34, .25 + (rn() - .5) * .07).convertSRGBToLinear()) } C.frustumCulled = false; S.add(C); near.push(C) }
    farmS = makeFarmSet(); farmS.grp.traverse(m => { m.__yr = 1 }); S.add(farmS.grp); applyFarmVis(farmS, curYr);
    if (curYr !== null) { lastY = -999; setYear(curYr); }
    st.on = null; tick()
  }
  /* 夜間燈點 */
  function lamps(P, C, size, rgb) { const win = !!C; if (!C) { C = []; for (let i = 0; i < P.length; i += 3) C.push(...rgb) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); const m = new T.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }), o = new T.Points(g, m); o.visible = false; if (win) NP.pts(o); S.add(o); let e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(q) { e = q; o.visible = q > .03; m.opacity = Math.min(1, q * 1.3) } }); if (typeof night !== 'undefined' && night) { o.visible = true; m.opacity = .9 } }
  function tick() { if (!im) return; const on = cam.position.x > 2200 || (typeof TL !== 'undefined' && TL.on); if (on === st.on) return; st.on = on; im.count = on ? all : tall; near.forEach((o, idx) => { o.visible = on && !(idx === 2 && hiddenRoads) }) }
  st.tick = tick; st.setYear = setYear; st.mountHist = mountHist; st.getStats = () => ({ metaN: meta.length, curYr, hiddenRoads, farmEast: !!(farmS && (farmS.farmEastW.visible || farmS.farmEastE.visible)), farmEastW: !!(farmS && farmS.farmEastW.visible), farmEastE: !!(farmS && farmS.farmEastE.visible), farmXinyi: !!(farmS && farmS.farmXinyi.visible), arsenal44: !!(farmS && farmS.arsenal44.visible), visibleCount: meta.filter(m => m && m.on).length });
  st.load = () => st.ready || (st.ready = new Promise((ok, no) => { const s = document.createElement('script'), q = (document.querySelector('script[src*="js/cityxy.js"]') || { src: '' }).src.split('?')[1]; s.src = 'data/cityxy.js' + (q ? '?' + q : ''); s.onload = () => { try { build(); ok() } catch (e) { console.error(e); no(e) } }; s.onerror = () => { st.ready = null; no(new Error('cityxy')) }; document.head.appendChild(s) }));
  return st
})();
