// 氣流模擬：室內流場、換氣死角熱力圖、室內粒子
(() => {
  const { U0, V0, DH, NX, NZ, termPos, ventDuctPaths, clamp, uOf, vOf, makeSpriteTex, co2Color } = AIRX;
  Object.assign(AIRX, { buildFlowField, buildHeatMesh, velAt, isIndoorUV, buildParticles, syncBuffers });
  function buildFlowField() {
    AIRX.indoor = new Uint8Array(NX * NZ);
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
        if (ok) AIRX.indoor[iz * NX + ix] = 1;
      }
    }

    // 2. 邊界通透度 kx[iz * (NX+1) + ix]、kz[(NZ+1) * NX + ix]
    const kx = new Float32Array((NX + 1) * NZ);
    const kz = new Float32Array(NX * (NZ + 1));
    for (let iz = 0; iz < NZ; iz++) {
      for (let ix = 1; ix < NX; ix++) {
        if (AIRX.indoor[iz * NX + ix - 1] && AIRX.indoor[iz * NX + ix]) kx[iz * (NX + 1) + ix] = 1;
      }
    }
    for (let iz = 1; iz < NZ; iz++) {
      for (let ix = 0; ix < NX; ix++) {
        if (AIRX.indoor[(iz - 1) * NX + ix] && AIRX.indoor[iz * NX + ix]) kz[iz * NX + ix] = 1;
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

    // 3. 源／匯：由多區氣流網路（vent.js）解出的實際風量放到各出風口、排風口、滲漏位置（總和為 0，質量守恆）
    const Q = new Float32Array(NX * NZ);
    const addQ = (u, v, val) => {
      const ix = clamp(Math.round((u - U0) / DH - 0.5), 0, NX - 1);
      const iz = clamp(Math.round((v - V0) / DH - 0.5), 0, NZ - 1);
      if (AIRX.indoor[iz * NX + ix]) Q[iz * NX + ix] += val;
      else {
        // 尋找最近室內格
        let best = -1, bd = 1e9;
        for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
          const jx = ix + dx, jz = iz + dz;
          if (jx < 0 || jx >= NX || jz < 0 || jz >= NZ) continue;
          if (!AIRX.indoor[jz * NX + jx]) continue;
          const d = dx * dx + dz * dz;
          if (d < bd) { bd = d; best = jz * NX + jx; }
        }
        if (best >= 0) Q[best] += val;
      }
    };
    const supplyPts = [];
    AIRX.sinkPts = [];
    const R = AIRX.ventR;
    if (R) {
      const X = VENT.idx;
      R.net.links.forEach((lk, i) => {
        if (lk.kind === 'door') return;
        const q = R.flows[i]; if (Math.abs(q) < 0.5) return;
        const [pa, pb] = termPos(lk);
        if (lk.a < X.OUT_F && pa) { addQ(pa[0], pa[1], -q); if (q < 0) supplyPts.push({ u: pa[0], v: pa[1], w: -q, tag: lk.kind }); else if (lk.kind !== 'leak') AIRX.sinkPts.push(pa); }
        if (lk.b < X.OUT_F && pb) { addQ(pb[0], pb[1], q); if (q > 0) supplyPts.push({ u: pb[0], v: pb[1], w: q, tag: lk.kind }); }
      });
    }
    if (!supplyPts.length) supplyPts.push({ u: 670, v: 600, w: 1, tag: 'none' });

    // 4. SOR 解位勢方程 ∇·(k∇φ) = -Q  → 速度 v = -k∇φ
    const phi = new Float32Array(NX * NZ);
    const omega = 1.62;
    for (let it = 0; it < 180; it++) {
      for (let iz = 0; iz < NZ; iz++) {
        for (let ix = 0; ix < NX; ix++) {
          const i = iz * NX + ix;
          if (!AIRX.indoor[i]) continue;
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

    AIRX.vu = new Float32Array(NX * NZ);
    AIRX.vv = new Float32Array(NX * NZ);
    for (let iz = 0; iz < NZ; iz++) {
      for (let ix = 0; ix < NX; ix++) {
        const i = iz * NX + ix;
        if (!AIRX.indoor[i]) continue;
        const kL = kx[iz * (NX + 1) + ix], kR = kx[iz * (NX + 1) + ix + 1];
        const kU = kz[iz * NX + ix], kD = kz[(iz + 1) * NX + ix];
        let gx = 0, wx = 0, gz = 0, wz = 0;
        if (kL > 0) { gx += kL * (phi[i] - phi[i - 1]); wx += kL; }
        if (kR > 0) { gx += kR * (phi[i + 1] - phi[i]); wx += kR; }
        if (kU > 0) { gz += kU * (phi[i] - phi[i - NX]); wz += kU; }
        if (kD > 0) { gz += kD * (phi[i + NX] - phi[i]); wz += kD; }
        AIRX.vu[i] = wx > 0 ? -(gx / wx) : 0;
        AIRX.vv[i] = wz > 0 ? -(gz / wz) : 0;
      }
    }

    // 5. 上風平流＋擴散求解空氣齡 / 估算 CO₂ (ppm)
    const age = new Float32Array(NX * NZ).fill(0.45);
    const isSupply = new Uint8Array(NX * NZ);
    const supplyVal = new Float32Array(NX * NZ);
    for (const sp of supplyPts) {
      if (sp.tag !== 'sup' && sp.tag !== 'win') continue;
      const ix = clamp(Math.round((sp.u - U0) / DH - 0.5), 0, NX - 1);
      const iz = clamp(Math.round((sp.v - V0) / DH - 0.5), 0, NZ - 1);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const jx = ix + dx, jz = iz + dz;
        if (jx < 0 || jx >= NX || jz < 0 || jz >= NZ) continue;
        const j = jz * NX + jx;
        if (!AIRX.indoor[j]) continue;
        if (dx === 0 && dz === 0) {
          isSupply[j] = 1;
          supplyVal[j] = sp.tag === 'sup' ? 0.0 : sp.tag === 'xfer' ? 0.25 : 0.35;
          age[j] = supplyVal[j];
        }
      }
    }
    const diff = 0.08;
    for (let it = 0; it < 160; it++) {
      for (let iz = 0; iz < NZ; iz++) {
        for (let ix = 0; ix < NX; ix++) {
          const i = iz * NX + ix;
          if (!AIRX.indoor[i]) continue;
          if (isSupply[i]) { age[i] = supplyVal[i]; continue; }
          let num = 0.014, den = 0;
          const kL = kx[iz * (NX + 1) + ix], kR = kx[iz * (NX + 1) + ix + 1];
          const kU = kz[iz * NX + ix], kD = kz[(iz + 1) * NX + ix];
          if (kL > 0) {
            const f = Math.max(0, (AIRX.vu[i - 1] + AIRX.vu[i]) * 0.5) * 4.2 + diff * kL;
            num += f * age[i - 1]; den += f;
          }
          if (kR > 0) {
            const f = Math.max(0, -(AIRX.vu[i + 1] + AIRX.vu[i]) * 0.5) * 4.2 + diff * kR;
            num += f * age[i + 1]; den += f;
          }
          if (kU > 0) {
            const f = Math.max(0, (AIRX.vv[i - NX] + AIRX.vv[i]) * 0.5) * 4.2 + diff * kU;
            num += f * age[i - NX]; den += f;
          }
          if (kD > 0) {
            const f = Math.max(0, -(AIRX.vv[i + NX] + AIRX.vv[i]) * 0.5) * 4.2 + diff * kD;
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

    // 6. 各區 CO₂ 用網路質量平衡的結果；格點只保留區內「空氣齡」的相對差異（越靠近出風口越新鮮）
    const zr = VENT.ZONES.map(z => ({ ...z, name: z.id === 'K' ? ((typeof FAM !== 'undefined' && FAM) ? '孩子房' : '次臥') : z.id === 'S' ? ((typeof FAM !== 'undefined' && FAM) ? '書房' : '第三房') : z.name }));
    const zoneOf = (u, v) => zr.findIndex(z => u >= z.u0 && u <= z.u1 && v >= z.v0 && v <= z.v1);
    const zSum = new Float32Array(zr.length), zCnt = new Float32Array(zr.length), zIdx = new Int8Array(NX * NZ).fill(-1);
    for (let iz = 0; iz < NZ; iz++) for (let ix = 0; ix < NX; ix++) {
      const i = iz * NX + ix; if (!AIRX.indoor[i]) continue;
      const z = zoneOf(uOf(ix), vOf(iz)); zIdx[i] = z; if (z >= 0) { zSum[z] += age[i]; zCnt[z]++; }
    }
    AIRX.co2Grid = new Float32Array(NX * NZ);
    for (let i = 0; i < NX * NZ; i++) {
      if (!AIRX.indoor[i]) continue;
      const z = zIdx[i];
      const base = R && z >= 0 ? R.co2[z] : 450 + age[i] * 920;
      const rel = z >= 0 && zCnt[z] ? age[i] - zSum[z] / zCnt[z] : 0;
      AIRX.co2Grid[i] = clamp(base + rel * Math.max(60, (base - 420) * 0.6), 420, 3000);
    }
    AIRX.lastRooms = zr.map((z, i) => ({ name: z.name, ppm: R ? Math.round(R.co2[i]) : 450, ext: R ? R.extF[i] : 0, pm: R ? R.pm[i] : 0, dp: R ? R.P[i] - R.P[VENT.idx.COR] : 0 }));

    // 7. 管道內流動路徑
    AIRX.ductPaths = ventDuctPaths();
    const isBeamC = typeof MEPC === 'undefined' || MEPC === 'beam';
    if (VENT.cfg.scheme === 'cur') {
      if (isBeamC) AIRX.ductPaths.push({ pts: [[665, 315, 2.54], [758, 255, 2.54], [758, 118, 2.54]], col: [1.0, 0.34, 0.28], n: 24, spd: 0.36 });
      else AIRX.ductPaths.push({ pts: [[665, 315, 2.54], [758, 255, 2.54], [758, 215, 2.54], [708, 215, 2.56], [708, 118, 2.56]], col: [1.0, 0.34, 0.28], n: 28, spd: 0.34 });
    }
    /* 浴室排風：吸入口在浴室天花（918,765，與現有排風口同位），排到外牆（現有暗管，推估）或管道間（浴室左上角）；粒子數與速度跟著實際排風量 */
    { const bi = R ? R.net.links.findIndex(l => l.kind === 'bath') : -1, q = bi >= 0 ? Math.max(0, R.flows[bi]) : 0;
      if (q > 1) {
        const pc = [0.72, 0.5, 1.0], n = Math.round(6 + q / 5), spd = 0.1 + q / 700;
        AIRX.ductPaths.push({ pts: [[812, 872, 0.15], [850, 840, 1.2], [905, 780, 2.3], [918, 765, 2.7]], col: [0.82, 0.68, 1.0], n: Math.round(4 + q / 10), spd: spd * 1.3 });
        AIRX.ductPaths.push(VENT.cfg.bout !== 'shaft' ? { pts: [[918, 765, 2.7], [918, 142, 2.68]], col: pc, n: n + 10, spd } : { pts: [[918, 765, 2.7], [848, 735, 2.7], [848, 732, 3.25]], col: pc, n, spd });
      } }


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
          if (!AIRX.indoor[i]) return;
          num += AIRX.co2Grid[i] * w; den += w;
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
    AIRX.airHeatMesh = new T.Mesh(new T.PlaneGeometry(Math.abs(x1 - x0), Math.abs(z1 - z0)), mat);
    AIRX.airHeatMesh.rotation.x = -Math.PI / 2;
    AIRX.airHeatMesh.position.set((x0 + x1) / 2, IN.FY + 0.095, (z0 + z1) / 2);
    AIRX.airHeatMesh.renderOrder = 7;
    AIRX.airHeatMesh.castShadow = false; AIRX.airHeatMesh.receiveShadow = false;
    AIRX.airHeatMesh.userData.noShadow = 1;
    AIRX.airHeatMesh.visible = AIRX.SHOW_HEAT && typeof isI === 'function' && isI(curK);
    AIRX.airGroup.add(AIRX.airHeatMesh);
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
    return [b(AIRX.vu), b(AIRX.vv)];
  }

  function isIndoorUV(u, v) {
    const ix = Math.floor((u - U0) / DH), iz = Math.floor((v - V0) / DH);
    if (ix < 0 || ix >= NX || iz < 0 || iz >= NZ) return false;
    return AIRX.indoor[iz * NX + ix] === 1;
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
    AIRX.ductParticles = [];
    for (let pi = 0; pi < AIRX.ductPaths.length; pi++) {
      const path = AIRX.ductPaths[pi];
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
        AIRX.ductParticles.push({ pi, t: j / path.n + Math.random() * 0.03 });
      }
    }

    AIRX.roomParticles = [];
    const ROOM_N = 260;
    for (let i = 0; i < ROOM_N; i++) {
      const p = { u: 670, v: 660, y: 1.5, age: 0, life: 6, dead: false };
      respawnRoom(p, supplyPts, true);
      AIRX.roomParticles.push(p);
    }

    const total = AIRX.ductParticles.length + AIRX.roomParticles.length;
    AIRX.posArr = new Float32Array(total * 3);
    AIRX.colArr = new Float32Array(total * 3);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(AIRX.posArr, 3));
    geo.setAttribute('color', new T.BufferAttribute(AIRX.colArr, 3));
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
    AIRX.airPts = new T.Points(geo, mat);
    AIRX.airPts.frustumCulled = false;
    AIRX.airPts.renderOrder = 8;
    AIRX.airPts.userData.noShadow = 1;
    AIRX.airPts.visible = AIRX.SHOW_PTS && typeof isI === 'function' && isI(curK);
    AIRX.airGroup.add(AIRX.airPts);
    AIRX.airPts.userData.supplyPts = supplyPts;
    syncBuffers(0.016);
  }

  function syncBuffers(dt) {
    if (!AIRX.airPts || !AIRX.posArr || !AIRX.colArr || !IN || !IN.PT) return;
    const showDuct = typeof MEP !== 'undefined' && MEP === 'xray';
    let k = 0;
    // 1. 管道內流動粒子
    for (let i = 0; i < AIRX.ductParticles.length; i++) {
      const dp = AIRX.ductParticles[i], path = AIRX.ductPaths[dp.pi];
      dp.t = (dp.t + dt * path.spd) % 1;
      if (!showDuct) {
        AIRX.posArr[k * 3] = 0; AIRX.posArr[k * 3 + 1] = -999; AIRX.posArr[k * 3 + 2] = 0;
      } else {
        const d = dp.t * path.tot;
        let seg = 0;
        while (seg < path.cum.length - 2 && d > path.cum[seg + 1]) seg++;
        const len = Math.max(1e-4, path.cum[seg + 1] - path.cum[seg]);
        const f = clamp((d - path.cum[seg]) / len, 0, 1);
        const a = path.pts[seg], b = path.pts[seg + 1];
        const [x, z] = IN.PT(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
        AIRX.posArr[k * 3] = x;
        AIRX.posArr[k * 3 + 1] = IN.FY + a[2] + (b[2] - a[2]) * f;
        AIRX.posArr[k * 3 + 2] = z;
      }
      AIRX.colArr[k * 3] = path.col[0]; AIRX.colArr[k * 3 + 1] = path.col[1]; AIRX.colArr[k * 3 + 2] = path.col[2];
      k++;
    }

    // 2. 室內空間氣流粒子
    const supplyPts = AIRX.airPts.userData.supplyPts || [];
    for (let i = 0; i < AIRX.roomParticles.length; i++) {
      const p = AIRX.roomParticles[i];
      p.age += dt;
      const [wx, wz] = velAt(p.u, p.v);
      const spd = 190;
      let nu = p.u + wx * spd * dt + (Math.random() - 0.5) * 20 * dt;
      let nv = p.v + wz * spd * dt + (Math.random() - 0.5) * 20 * dt;
      if (isIndoorUV(nu, nv)) { p.u = nu; p.v = nv; }
      let dEx = 1e9; for (const q of AIRX.sinkPts) dEx = Math.min(dEx, Math.hypot(p.u - q[0], p.v - q[1]));
      if (dEx < 42) p.y += (2.52 - p.y) * Math.min(1, dt * 1.8);
      else if (p.age < 1.2 && !p.dead) p.y += (1.55 - p.y) * Math.min(1, dt * 1.2);
      else p.y += (Math.sin(p.age * 2.1 + i) * 0.08) * dt;

      if (p.age > p.life || dEx < 18) respawnRoom(p, supplyPts, false);

      const ix = clamp(Math.round((p.u - U0) / DH - 0.5), 0, NX - 1);
      const iz = clamp(Math.round((p.v - V0) / DH - 0.5), 0, NZ - 1);
      const ppm = AIRX.co2Grid ? AIRX.co2Grid[iz * NX + ix] : 600;
      const [r, gr, b] = co2Color(ppm);
      const [x, z] = IN.PT(p.u, p.v);
      AIRX.posArr[k * 3] = x; AIRX.posArr[k * 3 + 1] = IN.FY + clamp(p.y, 0.85, 2.58); AIRX.posArr[k * 3 + 2] = z;
      AIRX.colArr[k * 3] = r / 255; AIRX.colArr[k * 3 + 1] = gr / 255; AIRX.colArr[k * 3 + 2] = b / 255;
      k++;
    }
    AIRX.airPts.geometry.attributes.position.needsUpdate = true;
    AIRX.airPts.geometry.attributes.color.needsUpdate = true;
  }
})();
