// A2/A3/A7/A8 潔淨新風／廢氣 3D 氣流模擬（2D 位勢流場＋平流擴散示意，非專業 CFD）、換氣死角熱力圖與圖例
const AIRFLOW = (() => {
  const U0 = 260, V0 = 126, DH = 20, NX = 38, NZ = 42;
  let SHOW_PTS = true, SHOW_HEAT = false, SHOW_COOK = true, WIND = 'ne';
  try {
    const p = localStorage.getItem('qiaolian-air'); if (p != null) SHOW_PTS = p === '1';
    SHOW_HEAT = localStorage.getItem('qiaolian-airh') === '1';
    const ck = localStorage.getItem('qiaolian-cook'); if (ck != null) SHOW_COOK = ck === '1';
    const wd = localStorage.getItem('qiaolian-wind'); if (wd && /^(calm|ne|sw|se|nw)$/.test(wd)) WIND = wd;
  } catch (_) { }

  const WINDS = {
    calm: { label: '靜風', wu: 0, wv: 0, spd: 0 },
    ne: { label: '東北季風(冬)', wu: 2.4, wv: 0.4, ne: true, spd: 2.4 },
    sw: { label: '西南風(夏)', wu: -2.0, wv: 0.3, sw: true, spd: 2.0 },
    se: { label: '東南正面風', wu: 0, wv: 2.2, spd: 2.2 },
    nw: { label: '西北背風', wu: 0, wv: -1.6, spd: 1.6 }
  };

  let airGroup = null, airPts = null, airHeatMesh = null, cookPts = null, solveTimer = null, hqHidden = false;
  let legExpanded = false, legBound = false;
  let indoor = null, vu = null, vv = null, co2Grid = null, lastRooms = [], ductPaths = [], roomParticles = [], ductParticles = [];
  let spriteTex = null, posArr = null, colArr = null;
  let cookParticles = [], windParticles = [], cookPosArr = null, cookColArr = null, cookCfg = null, cookMetrics = null;
  let cookField = null;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const uOf = ix => U0 + (ix + 0.5) * DH;
  const vOf = iz => V0 + (iz + 0.5) * DH;

  function makeSpriteTex() {
    if (spriteTex) return spriteTex;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.42, 'rgba(255,255,255,.88)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    spriteTex = new T.CanvasTexture(c);
    return spriteTex;
  }

  // 估算 CO₂ (450~1500 ppm) → [r, g, b] (0..255)
  function co2Color(ppm) {
    const stops = [
      [450, 34, 152, 255], // 潔淨藍
      [680, 38, 206, 178], // 流通青綠
      [900, 148, 218, 72], // 尚可黃綠
      [1150, 250, 176, 42], // 偏悶橘黃
      [1450, 238, 72, 58]  // 死角橘紅
    ];
    if (ppm <= stops[0][0]) return stops[0].slice(1);
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i], b = stops[i + 1];
      if (ppm <= b[0]) {
        const t = (ppm - a[0]) / (b[0] - a[0]);
        return [
          Math.round(a[1] + (b[1] - a[1]) * t),
          Math.round(a[2] + (b[2] - a[2]) * t),
          Math.round(a[3] + (b[3] - a[3]) * t)
        ];
      }
    }
    return stops[stops.length - 1].slice(1);
  }

  function clearMeshes() {
    if (airHeatMesh) {
      if (airHeatMesh.material.map) airHeatMesh.material.map.dispose();
      airHeatMesh.material.dispose();
      airHeatMesh.geometry.dispose();
      airHeatMesh = null;
    }
    if (airPts) {
      airPts.geometry.dispose();
      airPts.material.dispose();
      airPts = null;
    }
    if (cookPts) {
      cookPts.geometry.dispose();
      cookPts.material.dispose();
      cookPts = null;
    }
    if (airGroup && airGroup.parent) airGroup.parent.remove(airGroup);
    airGroup = null;
    roomParticles = []; ductParticles = []; posArr = null; colArr = null;
    cookParticles = []; windParticles = []; cookPosArr = null; cookColArr = null; cookField = null; cookCfg = null; cookMetrics = null;
  }

  function buildFlowField() {
    const hasB = typeof MEPB !== 'undefined' && MEPB === 'on';
    const hasD = typeof MEPD !== 'undefined' && MEPD === 'on';
    const isBeamC = typeof MEPC === 'undefined' || MEPC === 'beam';
    indoor = new Uint8Array(NX * NZ);
    const inRect = (u, v, u0, v0, u1, v1, pad = 0) =>
      u >= u0 - pad && u <= u1 + pad && v >= v0 - pad && v <= v1 + pad;

    // 1. 室內網格遮罩（排除陽台、柱位與管道間）
    for (let iz = 0; iz < NZ; iz++) {
      const v = vOf(iz);
      for (let ix = 0; ix < NX; ix++) {
        const u = uOf(ix);
        if (inRect(u, v, 405, 128, 530, 345, 2)) continue; // 結構柱
        if (inRect(u, v, 815, 712, 888, 750, 2)) continue; // 浴室管道間
        if (inRect(u, v, 812, 912, 1015, 950, 2)) continue; // 玄關管道間
        if (inRect(u, v, 812, 150, 1008, 400, 1)) continue; // 工作陽台
        if (inRect(u, v, 262, 222, 405, 345, 1)) continue; // 主臥陽台
        const ok = (IN.FLRS || []).some(f => f.m !== IM.mTileG && inRect(u, v, f.u0, f.v0, f.u1, f.v1, 2));
        if (ok) indoor[iz * NX + ix] = 1;
      }
    }

    // 2. 邊界通透度 kx[iz * (NX+1) + ix]、kz[(NZ+1) * NX + ix]
    const kx = new Float32Array((NX + 1) * NZ);
    const kz = new Float32Array(NX * (NZ + 1));
    for (let iz = 0; iz < NZ; iz++) {
      for (let ix = 1; ix < NX; ix++) {
        if (indoor[iz * NX + ix - 1] && indoor[iz * NX + ix]) kx[iz * (NX + 1) + ix] = 1;
      }
    }
    for (let iz = 1; iz < NZ; iz++) {
      for (let ix = 0; ix < NX; ix++) {
        if (indoor[(iz - 1) * NX + ix] && indoor[iz * NX + ix]) kz[iz * NX + ix] = 1;
      }
    }

    const setEdgeBand = (hor, c, a0, a1, val) => {
      if (hor) {
        const iz = Math.round((c - V0) / DH);
        if (iz < 1 || iz >= NZ) return;
        for (let ix = 0; ix < NX; ix++) {
          const u = uOf(ix);
          if (u >= a0 && u <= a1 && kz[iz * NX + ix] > 0) kz[iz * NX + ix] = val;
        }
      } else {
        const ix = Math.round((c - U0) / DH);
        if (ix < 1 || ix >= NX) return;
        for (let iz = 0; iz < NZ; iz++) {
          const v = vOf(iz);
          if (v >= a0 && v <= a1 && kx[iz * (NX + 1) + ix] > 0) kx[iz * (NX + 1) + ix] = val;
        }
      }
    };

    // 實牆阻隔（保留門洞通透度由下方 RDOORS 控制）
    for (const w of (IN.WALLS || [])) {
      if (w.y0 > 0.6 || w.y1 < 1.8) continue;
      if (w.hor) setEdgeBand(true, (w.v0 + w.v1) / 2, w.u0, w.u1, 0);
      else setEdgeBand(false, (w.u0 + w.u1) / 2, w.v0, w.v1, 0);
    }
    // 依房門實際開關狀態設定通透度（關門僅剩門下縫隙）
    if (typeof RDOORS !== 'undefined') {
      for (const dr of RDOORS) {
        const gm = dr.geom; if (!gm) continue;
        const isOpen = dr.open || (dr.c && dr.c.t === 'none');
        setEdgeBand(gm.hor, gm.c, Math.min(gm.a, gm.b) - 4, Math.max(gm.a, gm.b) + 4, isOpen ? 1.0 : 0.045);
      }
    }

    // 3. 源／匯（質量守恆）
    const Q = new Float32Array(NX * NZ);
    const addQ = (u, v, val) => {
      const ix = clamp(Math.round((u - U0) / DH - 0.5), 0, NX - 1);
      const iz = clamp(Math.round((v - V0) / DH - 0.5), 0, NZ - 1);
      if (indoor[iz * NX + ix]) Q[iz * NX + ix] += val;
      else {
        // 尋找最近室內格
        let best = -1, bd = 1e9;
        for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
          const jx = ix + dx, jz = iz + dz;
          if (jx < 0 || jx >= NX || jz < 0 || jz >= NZ) continue;
          if (!indoor[jz * NX + jx]) continue;
          const d = dx * dx + dz * dz;
          if (d < bd) { bd = d; best = jz * NX + jx; }
        }
        if (best >= 0) Q[best] += val;
      }
    };
    const supplyPts = [];
    const livQ = hasD ? 195 : 250;
    addQ(768, 765, livQ); supplyPts.push({ u: 768, v: 765, w: livQ, tag: 'liv' });
    if (hasD) { addQ(850, 595, 55); supplyPts.push({ u: 850, v: 595, w: 55, tag: 'D' }); }
    // A 導氣：客廳吸氣 → 主臥送風
    addQ(550, 632, -100);
    addQ(372, 660, 100); supplyPts.push({ u: 372, v: 660, w: 100, tag: 'A' });
    // B 導氣（若開啟）
    if (hasB) {
      addQ(550, 804, -90);
      addQ(446, 772, 90); supplyPts.push({ u: 446, v: 772, w: 90, tag: 'B' });
    }
    // 廚房外排 C 與浴室抽風
    addQ(665, 315, -210);
    addQ(918, 765, -40);

    // 4. SOR 解位勢方程 ∇·(k∇φ) = -Q  → 速度 v = -k∇φ
    const phi = new Float32Array(NX * NZ);
    const omega = 1.62;
    for (let it = 0; it < 180; it++) {
      for (let iz = 0; iz < NZ; iz++) {
        for (let ix = 0; ix < NX; ix++) {
          const i = iz * NX + ix;
          if (!indoor[i]) continue;
          const kL = kx[iz * (NX + 1) + ix], kR = kx[iz * (NX + 1) + ix + 1];
          const kU = kz[iz * NX + ix], kD = kz[(iz + 1) * NX + ix];
          const sumK = kL + kR + kU + kD;
          if (sumK < 1e-5) continue;
          let sumN = Q[i] * 0.015;
          if (kL > 0) sumN += kL * phi[i - 1];
          if (kR > 0) sumN += kR * phi[i + 1];
          if (kU > 0) sumN += kU * phi[i - NX];
          if (kD > 0) sumN += kD * phi[i + NX];
          phi[i] += omega * (sumN / sumK - phi[i]);
        }
      }
    }

    vu = new Float32Array(NX * NZ);
    vv = new Float32Array(NX * NZ);
    for (let iz = 0; iz < NZ; iz++) {
      for (let ix = 0; ix < NX; ix++) {
        const i = iz * NX + ix;
        if (!indoor[i]) continue;
        const kL = kx[iz * (NX + 1) + ix], kR = kx[iz * (NX + 1) + ix + 1];
        const kU = kz[iz * NX + ix], kD = kz[(iz + 1) * NX + ix];
        let gx = 0, wx = 0, gz = 0, wz = 0;
        if (kL > 0) { gx += kL * (phi[i] - phi[i - 1]); wx += kL; }
        if (kR > 0) { gx += kR * (phi[i + 1] - phi[i]); wx += kR; }
        if (kU > 0) { gz += kU * (phi[i] - phi[i - NX]); wz += kU; }
        if (kD > 0) { gz += kD * (phi[i + NX] - phi[i]); wz += kD; }
        vu[i] = wx > 0 ? -(gx / wx) : 0;
        vv[i] = wz > 0 ? -(gz / wz) : 0;
      }
    }

    // 5. 上風平流＋擴散求解空氣齡 / 估算 CO₂ (ppm)
    const age = new Float32Array(NX * NZ).fill(0.45);
    const isSupply = new Uint8Array(NX * NZ);
    const supplyVal = new Float32Array(NX * NZ);
    for (const sp of supplyPts) {
      const ix = clamp(Math.round((sp.u - U0) / DH - 0.5), 0, NX - 1);
      const iz = clamp(Math.round((sp.v - V0) / DH - 0.5), 0, NZ - 1);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const jx = ix + dx, jz = iz + dz;
        if (jx < 0 || jx >= NX || jz < 0 || jz >= NZ) continue;
        const j = jz * NX + jx;
        if (!indoor[j]) continue;
        if (dx === 0 && dz === 0) {
          isSupply[j] = 1;
          supplyVal[j] = (sp.tag === 'A' || sp.tag === 'B') ? 0.08 : 0.0;
          age[j] = supplyVal[j];
        }
      }
    }
    const diff = 0.08;
    for (let it = 0; it < 160; it++) {
      for (let iz = 0; iz < NZ; iz++) {
        for (let ix = 0; ix < NX; ix++) {
          const i = iz * NX + ix;
          if (!indoor[i]) continue;
          if (isSupply[i]) { age[i] = supplyVal[i]; continue; }
          let num = 0.014, den = 0;
          const kL = kx[iz * (NX + 1) + ix], kR = kx[iz * (NX + 1) + ix + 1];
          const kU = kz[iz * NX + ix], kD = kz[(iz + 1) * NX + ix];
          if (kL > 0) {
            const f = Math.max(0, (vu[i - 1] + vu[i]) * 0.5) * 4.2 + diff * kL;
            num += f * age[i - 1]; den += f;
          }
          if (kR > 0) {
            const f = Math.max(0, -(vu[i + 1] + vu[i]) * 0.5) * 4.2 + diff * kR;
            num += f * age[i + 1]; den += f;
          }
          if (kU > 0) {
            const f = Math.max(0, (vv[i - NX] + vv[i]) * 0.5) * 4.2 + diff * kU;
            num += f * age[i - NX]; den += f;
          }
          if (kD > 0) {
            const f = Math.max(0, -(vv[i + NX] + vv[i]) * 0.5) * 4.2 + diff * kD;
            num += f * age[i + NX]; den += f;
          }
          if (den > 1e-5) {
            const next = clamp(num / den, 0, 1.3);
            age[i] = age[i] * 0.35 + next * 0.65;
          } else {
            age[i] = 1.1;
          }
        }
      }
    }

    co2Grid = new Float32Array(NX * NZ);
    for (let i = 0; i < NX * NZ; i++) {
      co2Grid[i] = indoor[i] ? clamp(450 + age[i] * 920, 450, 1600) : 0;
    }

    // 6. 各空間平均估算 CO₂
    const zones = [
      { name: '客餐廳', u0: 530, v0: 135, u1: 810, v1: 945 },
      { name: '主臥', u0: 275, v0: 350, u1: 518, v1: 715 },
      { name: (typeof FAM !== 'undefined' && FAM) ? '書房' : '第三房', u0: 275, v0: 725, u1: 518, v1: 945 },
      { name: (typeof FAM !== 'undefined' && FAM) ? '孩子房' : '次臥', u0: 815, v0: 405, u1: 1008, v1: 708 },
      { name: '浴室', u0: 815, v0: 715, u1: 1008, v1: 908 }
    ];
    lastRooms = zones.map(z => {
      let sum = 0, cnt = 0;
      for (let iz = 0; iz < NZ; iz++) {
        const v = vOf(iz); if (v < z.v0 || v > z.v1) continue;
        for (let ix = 0; ix < NX; ix++) {
          const u = uOf(ix); if (u < z.u0 || u > z.u1) continue;
          const idx = iz * NX + ix;
          if (!indoor[idx]) continue;
          sum += co2Grid[idx]; cnt++;
        }
      }
      return { name: z.name, ppm: cnt ? Math.round(sum / cnt) : 450 };
    });

    // 7. 管道內流動路徑
    ductPaths = [
      { pts: [[824, 355, 2.54], [790, 355, 2.54], [790, 535, 2.54], [790, 775, 2.54], [768, 765, 2.54]], col: [0.18, 0.62, 1.0], n: 36, spd: 0.28 },
      { pts: [[550, 632, 2.54], [548, 688, 2.54], [372, 688, 2.54], [372, 660, 2.54]], col: [0.30, 0.78, 1.0], n: 26, spd: 0.34 }
    ];
    if (hasB) ductPaths.push({ pts: [[550, 804, 2.54], [548, 772, 2.54], [446, 772, 2.54]], col: [0.30, 0.78, 1.0], n: 18, spd: 0.38 });
    if (hasD) ductPaths.push({ pts: [[790, 595, 2.54], [850, 595, 2.54]], col: [0.16, 0.85, 0.88], n: 14, spd: 0.42 });
    if (isBeamC) ductPaths.push({ pts: [[665, 315, 2.54], [758, 255, 2.54], [758, 118, 2.54]], col: [1.0, 0.34, 0.28], n: 24, spd: 0.36 });
    else ductPaths.push({ pts: [[665, 315, 2.54], [758, 255, 2.54], [758, 215, 2.54], [708, 215, 2.56], [708, 118, 2.56]], col: [1.0, 0.34, 0.28], n: 28, spd: 0.34 });
    ductPaths.push({ pts: [[918, 765, 2.68], [918, 142, 2.68]], col: [0.95, 0.62, 0.24], n: 22, spd: 0.22 });

    return supplyPts;
  }

  function buildHeatMesh() {
    const scale = 4, W = NX * scale, H = NZ * scale;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), img = g.createImageData(W, H), d = img.data;
    const uMax = U0 + NX * DH, vMax = V0 + NZ * DH;
    const [x0, z0] = IN.PT(U0, V0), [x1, z1] = IN.PT(uMax, vMax);
    const fxSign = x1 >= x0 ? 1 : -1, fzSign = z1 >= z0 ? 1 : -1;

    for (let py = 0; py < H; py++) {
      const fz = (py + 0.5) / scale - 0.5;
      for (let px = 0; px < W; px++) {
        const fx = (px + 0.5) / scale - 0.5;
        const ix0 = clamp(Math.floor(fx), 0, NX - 1), ix1 = clamp(ix0 + 1, 0, NX - 1);
        const iz0 = clamp(Math.floor(fz), 0, NZ - 1), iz1 = clamp(iz0 + 1, 0, NZ - 1);
        const tx = clamp(fx - ix0, 0, 1), tz = clamp(fz - iz0, 0, 1);
        let num = 0, den = 0;
        const acc = (ix, iz, w) => {
          const i = iz * NX + ix;
          if (!indoor[i]) return;
          num += co2Grid[i] * w; den += w;
        };
        acc(ix0, iz0, (1 - tx) * (1 - tz));
        acc(ix1, iz0, tx * (1 - tz));
        acc(ix0, iz1, (1 - tx) * tz);
        acc(ix1, iz1, tx * tz);
        const out = (py * W + px) * 4;
        if (den < 0.15) { d[out + 3] = 0; continue; }
        const ppm = num / den;
        const [r, gr, b] = co2Color(ppm);
        // Canvas 的 +X/+Y 對應到 PlaneGeometry rotation.x=-PI/2 的本地 +x/+z，需對齊鏡像的 PT 座標
        const mx = fxSign > 0 ? px : (W - 1 - px);
        const my = fzSign > 0 ? py : (H - 1 - py);
        const o = (my * W + mx) * 4;
        d[o] = r; d[o + 1] = gr; d[o + 2] = b; d[o + 3] = 175;
      }
    }
    g.putImageData(img, 0, 0);

    const tex = new T.CanvasTexture(cv);
    tex.encoding = T.sRGBEncoding; tex.minFilter = T.LinearFilter; tex.magFilter = T.LinearFilter;
    const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.72, depthWrite: false, side: T.DoubleSide });
    mat.__lin = 1;
    airHeatMesh = new T.Mesh(new T.PlaneGeometry(Math.abs(x1 - x0), Math.abs(z1 - z0)), mat);
    airHeatMesh.rotation.x = -Math.PI / 2;
    airHeatMesh.position.set((x0 + x1) / 2, IN.FY + 0.095, (z0 + z1) / 2);
    airHeatMesh.renderOrder = 7;
    airHeatMesh.castShadow = false; airHeatMesh.receiveShadow = false;
    airHeatMesh.userData.noShadow = 1;
    airHeatMesh.visible = SHOW_HEAT && typeof isI === 'function' && isI(curK);
    airGroup.add(airHeatMesh);
  }

  function velAt(u, v) {
    const fx = (u - U0) / DH - 0.5, fz = (v - V0) / DH - 0.5;
    const ix = clamp(Math.floor(fx), 0, NX - 1), iz = clamp(Math.floor(fz), 0, NZ - 1);
    const ix1 = clamp(ix + 1, 0, NX - 1), iz1 = clamp(iz + 1, 0, NZ - 1);
    const tx = clamp(fx - ix, 0, 1), tz = clamp(fz - iz, 0, 1);
    const b = arr =>
      arr[iz * NX + ix] * (1 - tx) * (1 - tz) +
      arr[iz * NX + ix1] * tx * (1 - tz) +
      arr[iz1 * NX + ix] * (1 - tx) * tz +
      arr[iz1 * NX + ix1] * tx * tz;
    return [b(vu), b(vv)];
  }

  function isIndoorUV(u, v) {
    const ix = Math.floor((u - U0) / DH), iz = Math.floor((v - V0) / DH);
    if (ix < 0 || ix >= NX || iz < 0 || iz >= NZ) return false;
    return indoor[iz * NX + ix] === 1;
  }

  function respawnRoom(p, supplyPts, randomStart = false) {
    const pickDead = Math.random() < 0.22;
    if (pickDead) {
      // 在房間內（尤其死角如關門次臥）撒入滯留粒子，讓使用者直觀看到換氣不良區
      for (let t = 0; t < 20; t++) {
        const u = U0 + Math.random() * NX * DH, v = V0 + Math.random() * NZ * DH;
        if (isIndoorUV(u, v)) {
          p.u = u; p.v = v; p.y = 1.0 + Math.random() * 1.1;
          p.age = Math.random() * 0.6; p.life = 4.5 + Math.random() * 3.5;
          p.dead = true; return;
        }
      }
    }
    let tot = 0; for (const sp of supplyPts) tot += sp.w;
    let r = Math.random() * tot, sp = supplyPts[0];
    for (const q of supplyPts) { r -= q.w; if (r <= 0) { sp = q; break; } }
    p.u = sp.u + (Math.random() - 0.5) * 28;
    p.v = sp.v + (Math.random() - 0.5) * 28;
    p.y = randomStart ? (1.1 + Math.random() * 1.2) : 2.38;
    p.age = randomStart ? Math.random() * 4.5 : 0;
    p.life = 5.5 + Math.random() * 4.5;
    p.dead = false;
  }

  function buildParticles(supplyPts) {
    ductParticles = [];
    for (let pi = 0; pi < ductPaths.length; pi++) {
      const path = ductPaths[pi];
      // 預計算累計長度
      const cum = [0];
      let tot = 0;
      for (let i = 0; i < path.pts.length - 1; i++) {
        const a = path.pts[i], b = path.pts[i + 1];
        tot += Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * 100);
        cum.push(tot);
      }
      path.cum = cum; path.tot = tot || 1;
      for (let j = 0; j < path.n; j++) {
        ductParticles.push({ pi, t: j / path.n + Math.random() * 0.03 });
      }
    }

    roomParticles = [];
    const ROOM_N = 260;
    for (let i = 0; i < ROOM_N; i++) {
      const p = { u: 670, v: 660, y: 1.5, age: 0, life: 6, dead: false };
      respawnRoom(p, supplyPts, true);
      roomParticles.push(p);
    }

    const total = ductParticles.length + roomParticles.length;
    posArr = new Float32Array(total * 3);
    colArr = new Float32Array(total * 3);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(posArr, 3));
    geo.setAttribute('color', new T.BufferAttribute(colArr, 3));
    const mat = new T.PointsMaterial({
      size: 0.16,
      map: makeSpriteTex(),
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      sizeAttenuation: true
    });
    mat.__lin = 1;
    airPts = new T.Points(geo, mat);
    airPts.frustumCulled = false;
    airPts.renderOrder = 8;
    airPts.userData.noShadow = 1;
    airPts.visible = SHOW_PTS && typeof isI === 'function' && isI(curK);
    airGroup.add(airPts);
    airPts.userData.supplyPts = supplyPts;
    syncBuffers(0.016);
  }

  function syncBuffers(dt) {
    if (!airPts || !posArr || !colArr || !IN || !IN.PT) return;
    const showDuct = typeof MEP !== 'undefined' && MEP === 'xray';
    let k = 0;
    // 1. 管道內流動粒子
    for (let i = 0; i < ductParticles.length; i++) {
      const dp = ductParticles[i], path = ductPaths[dp.pi];
      dp.t = (dp.t + dt * path.spd) % 1;
      if (!showDuct) {
        posArr[k * 3] = 0; posArr[k * 3 + 1] = -999; posArr[k * 3 + 2] = 0;
      } else {
        const d = dp.t * path.tot;
        let seg = 0;
        while (seg < path.cum.length - 2 && d > path.cum[seg + 1]) seg++;
        const len = Math.max(1e-4, path.cum[seg + 1] - path.cum[seg]);
        const f = clamp((d - path.cum[seg]) / len, 0, 1);
        const a = path.pts[seg], b = path.pts[seg + 1];
        const [x, z] = IN.PT(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
        posArr[k * 3] = x;
        posArr[k * 3 + 1] = IN.FY + a[2] + (b[2] - a[2]) * f;
        posArr[k * 3 + 2] = z;
      }
      colArr[k * 3] = path.col[0]; colArr[k * 3 + 1] = path.col[1]; colArr[k * 3 + 2] = path.col[2];
      k++;
    }

    // 2. 室內空間氣流粒子
    const supplyPts = airPts.userData.supplyPts || [];
    for (let i = 0; i < roomParticles.length; i++) {
      const p = roomParticles[i];
      p.age += dt;
      const [wx, wz] = velAt(p.u, p.v);
      const spd = 190;
      let nu = p.u + wx * spd * dt + (Math.random() - 0.5) * 20 * dt;
      let nv = p.v + wz * spd * dt + (Math.random() - 0.5) * 20 * dt;
      if (isIndoorUV(nu, nv)) { p.u = nu; p.v = nv; }
      const dEx = Math.min(Math.hypot(p.u - 665, p.v - 315), Math.hypot(p.u - 918, p.v - 765));
      if (dEx < 42) p.y += (2.52 - p.y) * Math.min(1, dt * 1.8);
      else if (p.age < 1.2 && !p.dead) p.y += (1.55 - p.y) * Math.min(1, dt * 1.2);
      else p.y += (Math.sin(p.age * 2.1 + i) * 0.08) * dt;

      if (p.age > p.life || dEx < 18) respawnRoom(p, supplyPts, false);

      const ix = clamp(Math.round((p.u - U0) / DH - 0.5), 0, NX - 1);
      const iz = clamp(Math.round((p.v - V0) / DH - 0.5), 0, NZ - 1);
      const ppm = co2Grid ? co2Grid[iz * NX + ix] : 600;
      const [r, gr, b] = co2Color(ppm);
      const [x, z] = IN.PT(p.u, p.v);
      posArr[k * 3] = x; posArr[k * 3 + 1] = IN.FY + clamp(p.y, 0.85, 2.58); posArr[k * 3 + 2] = z;
      colArr[k * 3] = r / 255; colArr[k * 3 + 1] = gr / 255; colArr[k * 3 + 2] = b / 255;
      k++;
    }
    airPts.geometry.attributes.position.needsUpdate = true;
    airPts.geometry.attributes.color.needsUpdate = true;
  }

  function isCookVisible() {
    return typeof isI === 'function' && (isI(curK) || curK === 'unit');
  }

  function isRoomVisible() {
    return typeof isI === 'function' && isI(curK);
  }

  function windVecUV() {
    const w = WINDS[WIND] || WINDS.ne;
    // A8／A2 為原圖方向（NE→SW 吹向 +u）；A7／A3 鏡像（NE→SW 吹向 -u）
    const dirSign = (IN && (IN.U === 'A8' || IN.U === 'A2')) ? 1 : -1;
    if (w.ne || w.sw) return [w.wu * dirSign, w.wv];
    return [w.wu || 0, w.wv || 0];
  }

  // 室外開伙油煙與陽台進氣 2D 流場（位勢流場＋射流＋陽台凹腔渦流＋上風平流擴散）
  // 方案2（guide）：保留原排煙洞，加 45° 高壓斜噴噴嘴＋45cm 實體分流隔板＋遠角低位進氣 (975,320,1.6m)
  function solveCooking() {
    const CU0 = 240, CV0 = -120, CDH = 10, CNX = 92, CNZ = 54, S = 0.0098;
    const isGuide = typeof MEPK !== 'undefined' && MEPK === 'guide';
    const [Uw, Vw] = windVecUV();
    const cfg = isGuide
      ? { hU: 708, hV: 95, hY: 2.70, iU: 975, iV: 320, iY: 1.60, jU: -0.65, jV: -0.76, jS: 6.5, baffle: 1, vf: 0.35 }
      : { hU: 708, hV: 122, hY: 2.56, iU: 822, iV: 352, iY: 2.54, jU: 0, jV: -1, jS: 2.6, baffle: 0, vf: 1.0 };
    cookCfg = { ...cfg, isGuide, wx: Uw, wz: Vw, U0: CU0, V0: CV0, DH: CDH, NX: CNX, NZ: CNZ };

    const N = CNX * CNZ;
    const idx = (x, z) => z * CNX + x;
    const solid = new Uint8Array(N);
    for (let z = 0; z < CNZ; z++) {
      const v = CV0 + (z + 0.5) * CDH;
      for (let x = 0; x < CNX; x++) {
        const u = CU0 + (x + 0.5) * CDH;
        const isWall =
          (u >= 405 && u <= 812 && v >= 128) ||
          (u >= 812 && u <= 1020 && v >= 400) ||
          (u >= 1012 && v >= 148) ||
          (u <= 405 && v >= 345) ||
          (cfg.baffle && u >= 806 && u <= 818 && v >= 78 && v <= 150);
        if (isWall) solid[idx(x, z)] = 1;
      }
    }

    const phi = new Float32Array(N);
    const Q = new Float32Array(N);
    const sq = (u, v, val) => {
      const x = clamp(Math.floor((u - CU0) / CDH), 1, CNX - 2);
      const z = clamp(Math.floor((v - CV0) / CDH), 1, CNZ - 2);
      if (!solid[idx(x, z)]) Q[idx(x, z)] += val;
    };
    sq(cfg.hU, cfg.hV, 9);
    sq(cfg.iU, cfg.iV, -2.5);
    sq(918, 142, 1);

    for (let z = 0; z < CNZ; z++) for (let x = 0; x < CNX; x++) phi[idx(x, z)] = Uw * x + Vw * z;
    for (let it = 0; it < 220; it++) {
      for (let z = 1; z < CNZ - 1; z++) {
        for (let x = 1; x < CNX - 1; x++) {
          const i = idx(x, z);
          if (solid[i]) continue;
          let sm = -Q[i] * 0.28, c = 0;
          if (!solid[i - 1]) { sm += phi[i - 1]; c++; }
          if (!solid[i + 1]) { sm += phi[i + 1]; c++; }
          if (!solid[i - CNX]) { sm += phi[i - CNX]; c++; }
          if (!solid[i + CNX]) { sm += phi[i + CNX]; c++; }
          if (c) phi[i] += 1.55 * (sm / c - phi[i]);
        }
      }
      for (let x = 0; x < CNX; x++) {
        phi[idx(x, 0)] = phi[idx(x, 1)] - Vw;
        phi[idx(x, CNZ - 1)] = phi[idx(x, CNZ - 2)] + Vw;
      }
      for (let z = 0; z < CNZ; z++) {
        phi[idx(0, z)] = phi[idx(1, z)] - Uw;
        phi[idx(CNX - 1, z)] = phi[idx(CNX - 2, z)] + Uw;
      }
    }

    const uVel = new Float32Array(N);
    const vVel = new Float32Array(N);
    for (let z = 1; z < CNZ - 1; z++) {
      const v = CV0 + (z + 0.5) * CDH;
      for (let x = 1; x < CNX - 1; x++) {
        const i = idx(x, z);
        if (solid[i]) continue;
        const u = CU0 + (x + 0.5) * CDH;
        let gx = ((solid[i + 1] ? phi[i] : phi[i + 1]) - (solid[i - 1] ? phi[i] : phi[i - 1])) * 0.5;
        let gz = ((solid[i + CNX] ? phi[i] : phi[i + CNX]) - (solid[i - CNX] ? phi[i] : phi[i - CNX])) * 0.5;
        const du = (u - cfg.hU) * S, dv = (v - cfg.hV) * S;
        const al = du * cfg.jU + dv * cfg.jV;
        const pp = Math.abs(-du * cfg.jV + dv * cfg.jU);
        if (al > -0.1 && al < 3.6) {
          const sp = 0.15 + 0.20 * Math.max(0, al);
          const ev = Math.exp(-(pp * pp) / (2 * sp * sp)) / (1 + 0.75 * Math.max(0, al));
          gx += cfg.jU * cfg.jS * ev;
          gz += cfg.jV * cfg.jS * ev;
        }
        if (u > 812 && u < 1010 && v > 150 && v < 395) {
          const cx = (u - 910) / 95, cz = (v - 270) / 115, r2 = cx * cx + cz * cz;
          if (r2 < 1.1) {
            const sw = Uw * 0.32 * (1 - r2);
            gx += -cz * sw;
            gz += cx * sw;
          }
        }
        uVel[i] = gx;
        vVel[i] = gz;
      }
    }

    const conc = new Float32Array(N);
    const hx = clamp(Math.floor((cfg.hU - CU0) / CDH), 1, CNX - 2);
    const hz = clamp(Math.floor((cfg.hV - CV0) / CDH), 1, CNZ - 2);
    const ix = clamp(Math.floor((cfg.iU - CU0) / CDH), 1, CNX - 2);
    const iz = clamp(Math.floor((cfg.iV - CV0) / CDH), 1, CNZ - 2);
    for (let it = 0; it < 260; it++) {
      conc[idx(hx, hz)] = 100;
      for (let z = 1; z < CNZ - 1; z++) {
        for (let x = 1; x < CNX - 1; x++) {
          const i = idx(x, z);
          if (solid[i] || (x === hx && z === hz)) continue;
          let nm = 0, dn = 0.035;
          if (!solid[i - 1]) { const f = Math.max(0, uVel[i - 1]) + 0.20; nm += f * conc[i - 1]; dn += f; }
          if (!solid[i + 1]) { const f = Math.max(0, -uVel[i + 1]) + 0.20; nm += f * conc[i + 1]; dn += f; }
          if (!solid[i - CNX]) { const f = Math.max(0, vVel[i - CNX]) + 0.20; nm += f * conc[i - CNX]; dn += f; }
          if (!solid[i + CNX]) { const f = Math.max(0, -vVel[i + CNX]) + 0.20; nm += f * conc[i + CNX]; dn += f; }
          conc[i] = conc[i] * 0.3 + (nm / dn) * 0.7;
        }
      }
    }

    let is = 0, ic = 0, bs = 0, bc = 0;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const j = idx(ix + dx, iz + dz);
      if (!solid[j]) { is += conc[j]; ic++; }
    }
    for (let z = 1; z < CNZ - 1; z++) {
      const v = CV0 + (z + 0.5) * CDH;
      if (v < 150 || v > 395) continue;
      for (let x = 1; x < CNX - 1; x++) {
        const u = CU0 + (x + 0.5) * CDH;
        if (u < 814 || u > 1008) continue;
        const j = idx(x, z);
        if (!solid[j]) { bs += conc[j]; bc++; }
      }
    }
    cookMetrics = {
      intake: ic ? (is / ic) * cfg.vf : 0,
      stag: bc ? (bs / bc) * cfg.vf : 0,
      isGuide
    };
    cookField = { uVel, vVel, solid, conc, U0: CU0, V0: CV0, DH: CDH, NX: CNX, NZ: CNZ };
  }

  function cookVelAt(u, v) {
    if (!cookField) return [0, 0];
    const { uVel, vVel, U0: CU0, V0: CV0, DH: CDH, NX: CNX, NZ: CNZ } = cookField;
    const fx = (u - CU0) / CDH - 0.5, fz = (v - CV0) / CDH - 0.5;
    const ix = clamp(Math.floor(fx), 0, CNX - 1), iz = clamp(Math.floor(fz), 0, CNZ - 1);
    const ix1 = clamp(ix + 1, 0, CNX - 1), iz1 = clamp(iz + 1, 0, CNZ - 1);
    const tx = clamp(fx - ix, 0, 1), tz = clamp(fz - iz, 0, 1);
    const b = arr =>
      arr[iz * CNX + ix] * (1 - tx) * (1 - tz) +
      arr[iz * CNX + ix1] * tx * (1 - tz) +
      arr[iz1 * CNX + ix] * (1 - tx) * tz +
      arr[iz1 * CNX + ix1] * tx * tz;
    return [b(uVel), b(vVel)];
  }

  function respawnCook(p, randomStart = false) {
    p.u = cookCfg.hU + (Math.random() - 0.5) * 14;
    p.v = cookCfg.hV + (Math.random() - 0.5) * 10;
    p.y = cookCfg.hY + (Math.random() - 0.5) * 0.08;
    p.age = randomStart ? Math.random() * 3.8 : 0;
    p.life = 3.6 + Math.random() * 2.4;
    if (randomStart) {
      const steps = Math.floor(p.age * 15);
      for (let s = 0; s < steps; s++) {
        const [fu, fv] = cookVelAt(p.u, p.v);
        p.u += fu * 22 * 0.067;
        p.v += fv * 22 * 0.067;
        p.y += (0.28 + (cookCfg.isGuide ? 0.16 : 0)) * 0.067;
      }
    }
  }

  function respawnWind(p, randomStart = false) {
    const [wx, wz] = windVecUV();
    if (Math.hypot(wx, wz) < 0.2) {
      p.u = 420 + Math.random() * 640;
      p.v = -60 + Math.random() * 440;
    } else if (Math.abs(wx) >= Math.abs(wz)) {
      p.u = randomStart ? (280 + Math.random() * 820) : (wx > 0 ? 290 : 1090);
      p.v = -80 + Math.random() * 420;
    } else {
      p.u = 300 + Math.random() * 780;
      p.v = randomStart ? (-80 + Math.random() * 440) : (wz > 0 ? -95 : 380);
    }
    p.y = 1.6 + Math.random() * 1.8;
    p.age = randomStart ? Math.random() * 2.6 : 0;
    p.life = 2.6 + Math.random() * 1.8;
  }

  function buildCookParticles() {
    solveCooking();
    cookParticles = [];
    for (let i = 0; i < 180; i++) {
      const p = { u: 0, v: 0, y: 2.5, age: 0, life: 4 };
      respawnCook(p, true);
      cookParticles.push(p);
    }
    windParticles = [];
    for (let i = 0; i < 60; i++) {
      const p = { u: 0, v: 0, y: 2.2, age: 0, life: 3 };
      respawnWind(p, true);
      windParticles.push(p);
    }
    const total = cookParticles.length + windParticles.length;
    cookPosArr = new Float32Array(total * 3);
    cookColArr = new Float32Array(total * 3);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(cookPosArr, 3));
    geo.setAttribute('color', new T.BufferAttribute(cookColArr, 3));
    const mat = new T.PointsMaterial({
      size: 0.22,
      map: makeSpriteTex(),
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      sizeAttenuation: true
    });
    mat.__lin = 1;
    cookPts = new T.Points(geo, mat);
    cookPts.frustumCulled = false;
    cookPts.renderOrder = 9;
    cookPts.userData.noShadow = 1;
    cookPts.visible = SHOW_COOK && isCookVisible();
    airGroup.add(cookPts);
    syncCookBuffers(0.016);
  }

  function syncCookBuffers(dt) {
    if (!cookPts || !cookPosArr || !cookColArr || !cookCfg || !cookField || !IN || !IN.PT) return;
    const { U0: CU0, V0: CV0, DH: CDH, NX: CNX, NZ: CNZ, solid } = cookField;
    let k = 0;
    // 1. 熱油煙粒子（橘金→煙橘，具熱浮力上升）
    for (let i = 0; i < cookParticles.length; i++) {
      const p = cookParticles[i];
      p.age += dt;
      const [fu, fv] = cookVelAt(p.u, p.v);
      const nu = p.u + fu * 26 * dt + (Math.random() - 0.5) * 18 * dt;
      const nv = p.v + fv * 26 * dt + (Math.random() - 0.5) * 18 * dt;
      const ix = Math.floor((nu - CU0) / CDH), iz = Math.floor((nv - CV0) / CDH);
      const hitSolid = ix >= 0 && ix < CNX && iz >= 0 && iz < CNZ && solid[iz * CNX + ix] === 1;
      if (!hitSolid) { p.u = nu; p.v = nv; }
      else { p.v -= 22 * dt; }
      p.y += (0.28 + (cookCfg.isGuide ? 0.16 : 0)) * dt;
      if (p.age > p.life || p.u < CU0 - 40 || p.u > CU0 + CNX * CDH + 40 || p.v < CV0 - 40 || p.v > 430) {
        respawnCook(p, false);
      }
      const f = clamp(p.age / p.life, 0, 1);
      const [x, z] = IN.PT(p.u, p.v);
      cookPosArr[k * 3] = x;
      cookPosArr[k * 3 + 1] = IN.FY + clamp(p.y, 1.35, 4.6);
      cookPosArr[k * 3 + 2] = z;
      // 剛排出：亮琥珀橘 → 擴散冷卻：暖灰煙色
      cookColArr[k * 3] = 1.0 - f * 0.22;
      cookColArr[k * 3 + 1] = 0.64 - f * 0.30;
      cookColArr[k * 3 + 2] = 0.16 + f * 0.10;
      k++;
    }
    // 2. 室外環境風流指示粒子（淡青色）
    const [wx, wz] = windVecUV();
    for (let i = 0; i < windParticles.length; i++) {
      const p = windParticles[i];
      p.age += dt;
      if (Math.hypot(wx, wz) < 0.2) {
        cookPosArr[k * 3] = 0; cookPosArr[k * 3 + 1] = -999; cookPosArr[k * 3 + 2] = 0;
      } else {
        p.u += wx * 46 * dt;
        p.v += wz * 46 * dt;
        if (p.age > p.life || p.u < 220 || p.u > 1160 || p.v < -130 || p.v > 440) respawnWind(p, false);
        const [x, z] = IN.PT(p.u, p.v);
        cookPosArr[k * 3] = x;
        cookPosArr[k * 3 + 1] = IN.FY + p.y;
        cookPosArr[k * 3 + 2] = z;
      }
      cookColArr[k * 3] = 0.56;
      cookColArr[k * 3 + 1] = 0.90;
      cookColArr[k * 3 + 2] = 0.98;
      k++;
    }
    cookPts.geometry.attributes.position.needsUpdate = true;
    cookPts.geometry.attributes.color.needsUpdate = true;
  }

  function updateLegend() {
    const el = document.getElementById('airleg');
    if (!el) return;
    if (!legBound) {
      legBound = true;
      el.addEventListener('click', () => {
        legExpanded = !legExpanded;
        updateLegend();
      });
    }
    const active = !!(airGroup && IN && IN.P && IN.P.r3 && typeof MEP !== 'undefined' && MEP !== 'off');
    const show = active && (SHOW_HEAT || SHOW_PTS || SHOW_COOK) && isCookVisible() && !hqHidden;
    el.hidden = !show;
    if (!show) return;
    const isMin = !legExpanded;
    el.classList.toggle('min', isMin);
    if (isMin) {
      const mini = SHOW_COOK && cookMetrics
        ? `🔥 吸回 ${cookMetrics.intake.toFixed(1)}%`
        : 'CO₂ 估算';
      el.innerHTML = `<div class="af-hd"><b>💨 氣流估算</b><span>${mini}<i class="af-tgl"> ▴</i></span></div>`;
      return;
    }
    const hasB = typeof MEPB !== 'undefined' && MEPB === 'on';
    const hasD = typeof MEPD !== 'undefined' && MEPD === 'on';
    const isGuide = typeof MEPK !== 'undefined' && MEPK === 'guide';
    const wInfo = WINDS[WIND] || WINDS.ne;
    const badge = r => {
      const cls = r.ppm <= 720 ? 'ok' : r.ppm <= 950 ? 'mid' : r.ppm <= 1200 ? 'low' : 'bad';
      return `<span class="af-b ${cls}">${r.name} <b>${r.ppm}</b></span>`;
    };
    const rCls = v => v <= 2 ? 'ok' : v <= 6 ? 'low' : 'bad';
    const cookHtml = SHOW_COOK && cookMetrics
      ? `<div class="af-cook"><b>🔥 開伙油煙（${IN.U}・${wInfo.label}）</b>` +
      `<span class="af-mode">${isGuide ? '🛡 隔板+斜噴導流' : '原圖配置'}</span>` +
      `<div class="af-cm">` +
      `<span class="af-b ${rCls(cookMetrics.intake)}">進氣吸回 <b>${cookMetrics.intake.toFixed(1)}%</b></span>` +
      `<span class="af-b ${rCls(cookMetrics.stag)}">陽台滯留 <b>${cookMetrics.stag.toFixed(1)}%</b></span>` +
      `</div></div>`
      : '';
    el.innerHTML =
      `<div class="af-hd"><b>💨 新風氣流估算 (CO₂ ppm)</b><span>示意模擬<i class="af-tgl"> ▾</i></span></div>` +
      `<div class="af-bar"></div>` +
      `<div class="af-tk"><span>450 潔淨</span><span>700 良好</span><span>950 尚可</span><span>1200 偏悶</span><span>1500+</span></div>` +
      `<div class="af-rm">${lastRooms.map(badge).join('')}</div>` +
      cookHtml +
      `<div class="af-note">B導氣:${hasB ? '開' : '略'}・D次臥:${hasD ? '開' : '關'}（開關房門會即時重算）</div>`;
  }

  function solve() {
    clearMeshes();
    if (!IN || !IN.P || !IN.P.r3 || typeof MEP === 'undefined' || MEP === 'off') {
      updateLegend();
      return;
    }
    airGroup = new T.Group();
    airGroup.visible = !hqHidden && isCookVisible();
    IG.add(airGroup);
    const supplyPts = buildFlowField();
    buildHeatMesh();
    buildParticles(supplyPts);
    buildCookParticles();
    updateLegend();
  }

  function tick(dt) {
    if (!airGroup || !airGroup.visible || hqHidden) return;
    const sdt = Math.min(0.05, dt);
    if (airPts && airPts.visible && SHOW_PTS) syncBuffers(sdt);
    if (cookPts && cookPts.visible && SHOW_COOK) syncCookBuffers(sdt);
  }

  function updateVisibility(inInterior) {
    const showUnit = !!inInterior && !hqHidden && isCookVisible();
    const showRoom = showUnit && isRoomVisible();
    if (airPts) airPts.visible = SHOW_PTS && showRoom;
    if (airHeatMesh) airHeatMesh.visible = SHOW_HEAT && showRoom;
    if (cookPts) cookPts.visible = SHOW_COOK && showUnit;
    if (airGroup) airGroup.visible = showUnit;
    updateLegend();
  }

  function setPts(on) {
    SHOW_PTS = !!on;
    try { localStorage.setItem('qiaolian-air', SHOW_PTS ? '1' : '0'); } catch (_) { }
    if (airPts) airPts.visible = SHOW_PTS && isRoomVisible() && !hqHidden;
    updateLegend();
  }

  function setHeat(on) {
    SHOW_HEAT = !!on;
    try { localStorage.setItem('qiaolian-airh', SHOW_HEAT ? '1' : '0'); } catch (_) { }
    if (airHeatMesh) airHeatMesh.visible = SHOW_HEAT && isRoomVisible() && !hqHidden;
    updateLegend();
  }

  function setCook(on) {
    SHOW_COOK = !!on;
    try { localStorage.setItem('qiaolian-cook', SHOW_COOK ? '1' : '0'); } catch (_) { }
    if (cookPts) cookPts.visible = SHOW_COOK && isCookVisible() && !hqHidden;
    updateLegend();
  }

  function setWind(w) {
    if (!WINDS[w]) return;
    WIND = w;
    try { localStorage.setItem('qiaolian-wind', WIND); } catch (_) { }
    if (airGroup) {
      if (cookPts) {
        cookPts.geometry.dispose();
        cookPts.material.dispose();
        airGroup.remove(cookPts);
        cookPts = null;
      }
      buildCookParticles();
    }
    updateLegend();
  }

  function setHqHidden(h) {
    hqHidden = !!h;
    if (airGroup) airGroup.visible = !hqHidden && isCookVisible();
    updateLegend();
  }

  function setLegendExpanded(on) {
    legExpanded = !!on;
    updateLegend();
  }

  function scheduleSolve() {
    clearTimeout(solveTimer);
    solveTimer = setTimeout(() => solve(), 50);
  }

  return {
    onRebuild: solve,
    scheduleSolve,
    tick,
    updateVisibility,
    setPts,
    setHeat,
    setCook,
    setWind,
    setHqHidden,
    setLegendExpanded,
    getState: () => ({ pts: SHOW_PTS, heat: SHOW_HEAT, cook: SHOW_COOK, wind: WIND }),
    getGroup: () => airGroup
  };
})();
