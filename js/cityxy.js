/* ---------- 台北 101 周邊的實際城市輪廓（Sean 2026/12/23：「可以去101的觀景台看景？」；資料 data/cityxy.js） ----------
   頁面閒下來才載入。離 101 遠時只畫 25 m 以上的樓（資料由高到低排），靠近才全部畫出來 */
const CITYNEAR = (() => {
  const st = { ready: null, on: false }; let near = [], im = null, tall = 0, all = 0;

  /* 遠處房子的年份（Sean 2026/12/30：「1990左右，信義區附近才突然冒出大樓，正常嗎？」）。這裡和歷史場景（js/gy-out.js 的 GY.far）共用同一套，兩邊淡接時才對得起來。
     有依據：信義計畫 1976 年公告；1990 年後的完工年另外查 js/years-old.js。
     示意：農田一格一格變少的先後、查不到完工年的房子。座標決定亂數，每次結果都一樣 */
  const hash = (x, z, k) => { let h = Math.imul(Math.round(x) + 40007, 374761393) ^ Math.imul(Math.round(z) + 20011, 668265263) ^ Math.imul(k, 1442695041); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 };
  /* 農田：[西, 東, 北, 南, 格寬, 最西邊開始變少的年, 往東多幾年, 前後差幾年] */
  const FARMS = { w: [5200, 6900, -1950, 650, 76, 1955, 6, 12], e: [6900, 8450, -1950, 650, 76, 1961, 5, 11], x: [8450, 10350, -1250, 650, 72, 1974, 0, 12] };
  const isArsenal = (x, z) => (x > 8900 && x < 9390 && z > -240 && z < 230) || (x > 9010 && x < 9270 && z > 220 && z < 400);
  /* 這一格農田哪一年變成建地；不在農田裡回傳 0 */
  const farmEnd = (x, z) => { for (const k in FARMS) { const [x0, x1, z0, z1, s, y, dx, r] = FARMS[k]; if (x < x0 || x >= x1 || z < z0 || z >= z1) continue; const i = Math.floor((x - x0) / s), j = Math.floor((z - z0) / s); return y + dx * i * s / (x1 - x0) + r * (.45 * hash(i, j, 3) + .55 * hash(i >> 2, j >> 2, 4)) } return 0 };
  /* 老街區：中心、半徑、往外擴得多慢（艋舺、大稻埕、城內；新莊、板橋、士林、松山、景美） */
  const OLD = [[2520, -600, 420], [3090, -2040, 420], [3500, -950, 480], [-2487, -190, 200, 2.4], [-1882, 2293, 200, 2.4], [4777, -5980, 200, 2.4], [10175, -1861, 200, 2.4], [6491, 4878, 200, 2.4]];
  const YQ = [[22, 1965, 1970, 1976, 1983], [30, 1972, 1978, 1982, 1988], [45, 1973, 1977, 1984, 1990], [70, 1981, 1985, 1990, 1996], [999, 1986, 1990, 1994, 2000]];
  /* 推估 [第一批低矮房子, 現在這棟]；known＝查得到的完工年 */
  st.est = (x, z, h, known) => {
    const r = k => hash(x, z, k), f = farmEnd(x, z), far = Math.max(0, Math.min(...OLD.map(o => (Math.hypot(x - o[0], z - o[1]) - o[2]) * (o[3] || 1))));
    let a = isArsenal(x, z) ? (z > 230 ? 1999 : 1981) + r(1) * 4 : f ? f + .5 + r(1) * 5 : 1916 + Math.min(1, far / 1900) * 40 + Math.min(1, Math.max(0, far - 1900) / 4000) * 8 + r(1) * 22;
    let b = known; if (!b) { if (h <= 9) return [a, a]; const xy = x >= 8450 && x <= 10150 && z >= -1200 && z <= 580; if (xy) b = h > 65 ? 1997 + r(2) * 19 : 1984 + r(2) * 16; else { const q = YQ.find(q => h <= q[0]), u = r(2) * 3, i = Math.min(2, Math.floor(u)); b = q[1 + i] + (q[2 + i] - q[1 + i]) * (u - i) } b = Math.max(b, a) }
    return [Math.min(a, b), b]
  };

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
      const g = new T.Group(), o = { p: [], n: [], c: [] }, h = { p: [], n: [], c: [] }, cells = [], cut = [];
      const PADDY = ['#829e50', '#96ad5a', '#6d8a45', '#a9b366', '#728d5c', '#b7a96f'].map(col);
      const DITCH = col('#6c8982'), BUND = col('#786c52'), WALL = col('#c8bda6'), ROOF = col('#9c4c34'), TR = col('#4c6b39');
      for (let x = x0; x < x1; x += step) {
        for (let z = z0; z < z1; z += step) {
          const cx = x + step / 2, cz = z + step / 2;
          if (skipFn && skipFn(cx, cz)) continue;
          cells.push([x, z, cx, cz, farmEnd(cx, cz)])
        }
      }
      /* 晚消失的排前面：年份往後走時只要少畫後面的，不必重建 */
      cells.sort((a, b) => b[4] - a[4]);
      {
        for (const [x, z, cx, cz, end] of cells) {
          cut.push([end, o.p.length / 3, h.p.length / 3]);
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
      const mo = toMesh(o, false), mh = toMesh(h, false); g.add(mo, mh);
      g.userData.year = Y => { let i = cut.findIndex(c => c[0] <= Y); const q = i < 0 ? [0, 1e9, 1e9] : cut[i]; mo.geometry.setDrawRange(0, q[1]); mh.geometry.setDrawRange(0, q[2]) };
      return g;
    };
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
    if (isHist) for (const f of [fs.farmEastW, fs.farmEastE, fs.farmXinyi]) f.userData.year(Y);   /* 一格一格變少 */
    fs.arsenal44.visible = isHist && Y >= 1948 && Y < 1981;
    fs.sisiVillage.visible = !isHist ? false : (Y >= 1948 && Y < 1999); // 現代實景由 CITYXY/信義區覆蓋
  }
  /* 完工年資料載到後，查得到年份的房子交給 js/years-old.js 收放，這裡只管推估的 */
  let synced = false;
  function sync() {
    if (synced || !im || typeof YROLD === 'undefined' || !YROLD.ready) return; synced = true;
    meta.forEach((m, i) => { if (!m) return; const y = YROLD.year(m.x, m.z); if (!y) return; m.yr = y; m.own = true; if (!m.on) { m.on = true; im.instanceMatrix.array.set(m.m16, i * 16); im.instanceMatrix.needsUpdate = true } });
  }
  function setYear(Y) {
    sync();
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
      if (!m || m.own) continue;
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
      { const yr = st.est(x, z, h, 0)[1];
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
  st.tick = tick; st.setYear = setYear; st.mountHist = mountHist; st.list = () => (sync(), meta); st.getStats = () => ({ metaN: meta.length, curYr, hiddenRoads, farmEast: !!(farmS && (farmS.farmEastW.visible || farmS.farmEastE.visible)), farmEastW: !!(farmS && farmS.farmEastW.visible), farmEastE: !!(farmS && farmS.farmEastE.visible), farmXinyi: !!(farmS && farmS.farmXinyi.visible), arsenal44: !!(farmS && farmS.arsenal44.visible), visibleCount: meta.filter(m => m && m.on).length });
  /* show＝使用者正在等這一區，顯示進度條；背景先載時不打擾 */
  st.load = show => { const p = load(); if (show && !im) { const P = LOADP.pill('台北市區建物載入中', ['data/cityxy.js']); P.at('data/cityxy.js'); p.catch(() => { }).then(P.done) } return p };
  const load = () => st.ready || (st.ready = new Promise((ok, no) => { const s = document.createElement('script'); s.src = fileUrl('data/cityxy.js'); s.onload = async () => { if (document.querySelector('.lb-pill')) await LOADP.paint(); try { build(); ok() } catch (e) { console.error(e); no(e) } }; s.onerror = () => { st.ready = null; no(new Error('cityxy')) }; document.head.appendChild(s) }));
  return st
})();
