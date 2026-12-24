// 氣流模擬：室外風、陽台油煙流場與粒子重生規則
(() => {
  const { hasAnyCook, COOK_MODES, HOOD_SPDS, WINDS, clamp, velAt, isIndoorUV } = AIRX;
  Object.assign(AIRX, { isCookVisible, isRoomVisible, floorWindProfile, windVecUV, isSolid3D, solveCooking, cookVelAt, respawnCook, respawnWind, respawnSpill,
    respawnDown, respawnSide, respawnSuck });
  const airOn = () => document.body.classList.contains('airfocus');
  function isCookVisible() {
    return airOn() && typeof isI === 'function' && (isI(curK) || curK === 'unit');
  }

  function isRoomVisible() {
    return airOn() && typeof isI === 'function' && isI(curK);
  }

  const BASE_MS = { calm: 0, ne: 2.5, sw: 2.1, se: 2.3, nw: 1.8 };

  // 大氣邊界層指數律（台灣建築物耐風設計規範市區 α ≈ 0.25）與 35F 立面 2/3 停滯點效應
  function floorWindProfile() {
    const F = (IN && IN.F) ? IN.F : 24;
    const zM = (IN && typeof IN.FY === 'number') ? (IN.FY + 2.5) : (18 + (F - 5) * 3.25);
    const vMult = Math.pow(Math.max(12, zM) / 48, 0.25);
    const rel5 = Math.pow(Math.max(12, zM) / 18, 0.25);
    const w = WINDS[AIRX.WIND] || WINDS.ne;
    const vMs = (BASE_MS[AIRX.WIND] || 0) * rel5;
    const canyon = F < 12 ? clamp((12 - F) / 7, 0, 1) : 0;
    const rot = 0.22 * canyon;
    const stagMult = 1 + 0.18 * canyon;
    let zone = '靜風', vyWash = 0, vfMod = 1.0;
    if (AIRX.WIND !== 'calm') {
      if (F <= 21) {
        zone = '下洗帶';
        vyWash = -0.18 * ((22 - F) / 17) * (w.wv > 0 ? 1.2 : 0.7);
        vfMod = 1 + 0.14 * ((22 - F) / 17);
      } else if (F <= 25) {
        zone = '2/3停滯帶';
        vyWash = 0;
        vfMod = 1.06;
      } else {
        zone = '上飄帶';
        vyWash = 0.22 * ((F - 25) / 10) * (w.wv > 0 ? 1.2 : 0.75);
        vfMod = Math.max(0.75, 1 - 0.18 * ((F - 25) / 10));
      }
    }
    return { F, zM, vMult, rel5, vMs, canyon, rot, stagMult, zone, vyWash, vfMod };
  }

  function windVecUV() {
    const w = WINDS[AIRX.WIND] || WINDS.ne;
    const fp = floorWindProfile();
    // A8／A2 為原圖方向（NE→SW 吹向 +u）；A7／A3 鏡像（NE→SW 吹向 -u）
    const dirSign = (IN && (IN.U === 'A8' || IN.U === 'A2')) ? 1 : -1;
    let wx = (w.ne || w.sw) ? w.wu * dirSign : (w.wu || 0);
    let wz = w.wv || 0;
    wx *= fp.vMult;
    wz *= fp.vMult;
    if (fp.canyon > 0 && (wx || wz)) {
      const ang = fp.rot * (wx >= 0 ? 1 : -1);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const rx = wx * ca - wz * sa, rz = wx * sa + wz * ca;
      wx = rx; wz = rz;
    }
    return [wx, wz];
  }

  // 嚴格 3D 建築實體邊界：阻擋主外牆、左右鄰戶 (A6/A9 與隔壁 A7/A8)、陽台上下層樓板與 45cm 隔板
  function isSolid3D(u, v, y, hasBaffle) {
    // 1. 全樓層實牆與左右鄰戶量體
    if (u < 262 && v >= 128) return true;
    if (u >= 405 && u <= 812 && v >= 128) return true;
    if (u >= 1012 && v >= 128) return true;
    if (u >= 812 && u <= 1012 && v >= 400) return true;
    if (u >= 262 && u <= 405 && v >= 345) return true;
    // 2. 本層 45cm 實體垂直分流隔板
    if (hasBaffle && u >= 806 && u <= 818 && v >= 78 && v <= 150 && y >= 1.38 && y <= 2.82) return true;
    // 3. 內縮陽台內（工作陽台、主臥外牆凹槽）的樓上／樓下混凝土樓板
    const inWorkBalc = u >= 812 && u < 1012 && v >= 128 && v < 400;
    const inMastBalc = u >= 262 && u < 405 && v >= 222 && v < 345;
    if (inWorkBalc || inMastBalc) {
      const F = (IN && IN.F) ? IN.F : 24;
      if (F <= 5 && y <= 0.05) return true;
      if (F >= 35 && y >= 2.76) return true;
      const m = ((y % 3.3) + 3.3) % 3.3;
      if (m >= 2.76 || m <= 0.05) return true;
    }
    return false;
  }

  // 室外開伙油煙與陽台進氣 2D 流場（位勢流場＋射流＋陽台凹腔渦流＋上風平流擴散）
  // 疊加 LBNL 捕集效率 CE、氣密宅負壓實排衰減、PM2.5 質量守恆與跨戶鄰居影響估算
  function solveCooking() {
    if (!hasAnyCook()) {
      AIRX.cookCfg = null;
      AIRX.cookMetrics = null;
      AIRX.nbrMetrics = null;
      AIRX.cookField = null;
      return;
    }
    const CU0 = 240, CV0 = -120, CDH = 10, CNX = 92, CNZ = 54, S = 0.0098;
    const isGuide = typeof MEPK !== 'undefined' && MEPK === 'guide';
    const fp = floorWindProfile();
    const [Uw, Vw] = windVecUV();
    const selfOn = AIRX.COOK_MODE !== 'off';
    const cm = COOK_MODES[AIRX.COOK_MODE] || COOK_MODES.stir;
    const hs = HOOD_SPDS[AIRX.HOOD_SPD] || HOOD_SPDS.high;
    const qNom = selfOn ? hs.qNom : 0, ceBase = selfOn ? hs.ce : 0;
    // 實際排風量、室內壓力與捕集率改由多區氣流網路解出（門窗、新風機、浴室排風都會影響）
    let qEff = qNom, dP = qNom > 0 ? -2 : 0, ceEff = ceBase;
    if (selfOn && qNom > 0 && AIRX.ventR) {
      qEff = Math.round(AIRX.ventR.hoodQ);
      dP = Math.round(AIRX.ventR.P[VENT.idx.L] - AIRX.ventR.P[VENT.idx.OUT_F]);
      ceEff = AIRX.ventR.ce;
    }
    const flowRatio = qEff / 850;
    const cfg = isGuide
      ? { hU: 708, hV: 95, hY: 2.70, iU: 975, iV: 320, iY: 1.60, jU: -0.65, jV: -0.76, jS: 6.5, baffle: 1, vf: 0.35 }
      : { hU: 708, hV: 122, hY: 2.56, iU: 822, iV: 352, iY: 2.54, jU: 0, jV: -1, jS: 2.6, baffle: 0, vf: 1.0 };
    const effVf = clamp(cfg.vf * fp.vfMod, 0.22, 1.15);
    const jSEff = qEff > 0 ? cfg.jS * Math.pow(flowRatio, 0.75) : 0;
    AIRX.cookCfg = { ...cfg, jSEff, qEff, isGuide, wx: Uw, wz: Vw, U0: CU0, V0: CV0, DH: CDH, NX: CNX, NZ: CNZ, floor: fp.F, zM: Math.round(fp.zM), vMs: fp.vMs, rel5: fp.rel5, zone: fp.zone, vyWash: fp.vyWash };

    let intakePct = 0, stagPct = 0;
    const N = CNX * CNZ;
    const idx = (x, z) => z * CNX + x;
    const solid = new Uint8Array(N);
    const uVel = new Float32Array(N);
    const vVel = new Float32Array(N);
    const conc = new Float32Array(N);

    for (let z = 0; z < CNZ; z++) {
      const v = CV0 + (z + 0.5) * CDH;
      for (let x = 0; x < CNX; x++) {
        const u = CU0 + (x + 0.5) * CDH;
        const isWall =
          (u < 262 && v >= 128) ||
          (u >= 405 && u <= 812 && v >= 128) ||
          (u >= 812 && u <= 1012 && v >= 400) ||
          (u >= 1012 && v >= 128) ||
          (u >= 262 && u <= 405 && v >= 345) ||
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
    if (qEff > 0) sq(cfg.hU, cfg.hV, 9 * flowRatio);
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

    for (let z = 1; z < CNZ - 1; z++) {
      const v = CV0 + (z + 0.5) * CDH;
      for (let x = 1; x < CNX - 1; x++) {
        const i = idx(x, z);
        if (solid[i]) continue;
        const u = CU0 + (x + 0.5) * CDH;
        let gx = ((solid[i + 1] ? phi[i] : phi[i + 1]) - (solid[i - 1] ? phi[i] : phi[i - 1])) * 0.5;
        let gz = ((solid[i + CNX] ? phi[i] : phi[i + CNX]) - (solid[i - CNX] ? phi[i] : phi[i - CNX])) * 0.5;
        if (qEff > 0) {
          const du = (u - cfg.hU) * S, dv = (v - cfg.hV) * S;
          const al = du * cfg.jU + dv * cfg.jV;
          const pp = Math.abs(-du * cfg.jV + dv * cfg.jU);
          if (al > -0.1 && al < 3.6) {
            const sp = 0.15 + 0.20 * Math.max(0, al);
            const ev = Math.exp(-(pp * pp) / (2 * sp * sp)) / (1 + 0.75 * Math.max(0, al));
            gx += cfg.jU * jSEff * ev;
            gz += cfg.jV * jSEff * ev;
          }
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

    if (selfOn && qEff > 0) {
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
      intakePct = ic ? (is / ic) * effVf : 0;
      stagPct = bc ? (bs / bc) * effVf * fp.stagMult : 0;
    }

    if (selfOn) {
      const E = cm.E;
      const eCap = E * ceEff;
      const eSpill = E * (1 - ceEff);
      const cMouth = qEff > 0 ? (eCap * 1000) / (qEff / 60) : 0;
      const pmIntake = 15 + cMouth * (intakePct / 100);
      // 客餐廳 PM2.5：網路模型炒菜 20 分鐘後的值（逸散量、煙機實際風量、新風、門縫、沉降都算進去）
      const pmIndoor = AIRX.ventR && AIRX.ventR.pmCook ? AIRX.ventR.pmCook[VENT.idx.L] : 12 + (eSpill * 1000) / 8.6 + 0.25 * Math.max(0, pmIntake - 15);
      AIRX.cookMetrics = {
        intake: intakePct,
        stag: stagPct,
        pmIntake,
        pmIndoor,
        ceEff,
        qEff,
        qNom,
        dP,
        eSpill,
        isGuide,
        mode: AIRX.COOK_MODE,
        hood: AIRX.HOOD_SPD,
        makeup: AIRX.MAKEUP,
        floor: fp.F,
        zM: Math.round(fp.zM),
        vMs: fp.vMs,
        rel5: fp.rel5,
        zone: fp.zone,
        vyWash: fp.vyWash
      };
    } else {
      AIRX.cookMetrics = null;
    }

    // 鄰居跨戶影響估算（假設鄰居快炒 3.0 mg/min、一般 600 CMH 水平排風、CE 75% → 出口 225 μg/m³）
    if (AIRX.NEIGHBOR !== 'off') {
      const downActive = (AIRX.NEIGHBOR === 'down' || AIRX.NEIGHBOR === 'both') && fp.F > 5;
      const sideActive = AIRX.NEIGHBOR === 'side' || AIRX.NEIGHBOR === 'both';
      let downPct = 0, sidePct = 0;
      if (downActive) {
        const upF = AIRX.WIND === 'calm' ? 1.0 : fp.F >= 26 ? 1.35 : fp.F >= 22 ? 1.05 : Math.max(0.28, 1 - 0.65 * (22 - fp.F) / 17);
        let base = 0.4;
        if (AIRX.WIND === 'calm') base = isGuide ? 1.6 : 3.8;
        else if (AIRX.WIND === 'se') base = isGuide ? 1.9 : 5.4;
        else if (Uw > 0.3) base = isGuide ? 2.4 : 6.2;
        else base = isGuide ? 0.2 : 0.4;
        downPct = +(base * upF).toFixed(1);
      }
      if (sideActive) {
        let sideBase = 0;
        if (Uw < -0.3) sideBase = (isGuide ? 1.8 : 1.2) * Math.min(1.25, fp.vMult);
        else if (AIRX.WIND === 'calm') sideBase = 0.1;
        sidePct = +sideBase.toFixed(1);
      }
      const downPm = 225 * (downPct / 100);
      const sidePm = 225 * (sidePct / 100);
      AIRX.nbrMetrics = {
        mode: AIRX.NEIGHBOR,
        floor: fp.F,
        vMs: fp.vMs,
        rel5: fp.rel5,
        zone: fp.zone,
        downActive,
        sideActive,
        downPct,
        sidePct,
        totalPct: +(downPct + sidePct).toFixed(1),
        addPm: downPm + sidePm,
        pmIntake: 15 + downPm + sidePm
      };
    } else {
      AIRX.nbrMetrics = null;
    }

    AIRX.cookField = { uVel, vVel, solid, conc, U0: CU0, V0: CV0, DH: CDH, NX: CNX, NZ: CNZ };
  }

  function cookVelAt(u, v) {
    if (!AIRX.cookField) return [0, 0];
    const { uVel, vVel, U0: CU0, V0: CV0, DH: CDH, NX: CNX, NZ: CNZ } = AIRX.cookField;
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
    p.u = AIRX.cookCfg.hU + (Math.random() - 0.5) * 14;
    p.v = AIRX.cookCfg.hV + (Math.random() - 0.5) * 10;
    p.y = AIRX.cookCfg.hY + (Math.random() - 0.5) * 0.08;
    p.age = randomStart ? Math.random() * 3.8 : 0;
    p.life = 3.6 + Math.random() * 2.4;
    if (randomStart) {
      const steps = Math.floor(p.age * 15);
      for (let s = 0; s < steps; s++) {
        const [fu, fv] = cookVelAt(p.u, p.v);
        const nu = p.u + fu * 22 * 0.067;
        const nv = p.v + fv * 22 * 0.067;
        if (!isSolid3D(nu, nv, p.y, AIRX.cookCfg.baffle)) { p.u = nu; p.v = nv; }
        else if (!isSolid3D(nu, p.v, p.y, AIRX.cookCfg.baffle)) p.u = nu;
        else if (!isSolid3D(p.u, nv, p.y, AIRX.cookCfg.baffle)) p.v = nv;
        const ny = clamp(p.y + (0.28 + (AIRX.cookCfg.isGuide ? 0.16 : 0) + (AIRX.cookCfg.vyWash || 0)) * 0.067, -1.8, 5.4);
        if (!isSolid3D(p.u, p.v, ny, AIRX.cookCfg.baffle)) p.y = ny;
        else { const outV = p.v - 2.0; if (!isSolid3D(p.u, outV, p.y, AIRX.cookCfg.baffle)) p.v = outV; }
      }
    }
  }

  function respawnWind(p, randomStart = false) {
    const [wx, wz] = windVecUV();
    if (Math.hypot(wx, wz) < 0.2) {
      p.u = 280 + Math.random() * 780;
      p.v = -100 + Math.random() * 205;
    } else if (Math.abs(wx) >= Math.abs(wz)) {
      p.u = randomStart ? (240 + Math.random() * 840) : (wx > 0 ? 240 : 1080);
      p.v = -105 + Math.random() * 210;
    } else {
      p.u = 240 + Math.random() * 840;
      p.v = randomStart ? (-105 + Math.random() * 210) : (wz > 0 ? -105 : 105);
    }
    p.y = -0.8 + Math.random() * 5.2;
    p.age = randomStart ? Math.random() * 2.6 : 0;
    p.life = 2.6 + Math.random() * 1.8;
  }

  function respawnSpill(p, randomStart = false) {
    const cm = COOK_MODES[AIRX.COOK_MODE] || COOK_MODES.stir;
    p.u = 592 + Math.random() * 22;
    p.v = 232 + Math.random() * 58;
    p.y = 1.40 + Math.random() * 0.24;
    p.age = randomStart ? Math.random() * 4.2 : 0;
    p.life = 4.0 + Math.random() * 2.8;
    if (randomStart) {
      const steps = Math.floor(p.age * 10);
      for (let s = 0; s < steps; s++) {
        const [wx, wz] = AIRX.vu && AIRX.vv ? velAt(p.u, p.v) : [0, 0];
        let nu = p.u + (wx * 22 + 8) * 0.1 + (Math.random() - 0.5) * 18 * 0.1;
        let nv = p.v + (Math.max(0, wz) * 28 + 34) * 0.1 + (Math.random() - 0.5) * 16 * 0.1;
        if (Math.hypot(nu - 665, nv - 315) < 36) nv += 2.8;
        if (AIRX.indoor && isIndoorUV(nu, nv)) { p.u = nu; p.v = nv; }
        p.y = Math.min(2.28, p.y + cm.buoy * 0.35 * 0.1);
      }
    }
  }

  function respawnDown(p, randomStart = false) {
    p.u = 708 + (Math.random() - 0.5) * 14;
    p.v = 118 + (Math.random() - 0.5) * 8;
    p.y = -0.74 + (Math.random() - 0.5) * 0.08;
    p.age = randomStart ? Math.random() * 4.2 : 0;
    p.life = 4.2 + Math.random() * 2.4;
    if (randomStart && AIRX.cookCfg) {
      const steps = Math.floor(p.age * 12);
      const [wx, wz] = windVecUV();
      for (let s = 0; s < steps; s++) {
        const jet = Math.max(0, 1 - Math.abs(p.v - 118) / 140) * 2.4;
        const nu = p.u + (wx * 1.1) * 22 * 0.083;
        const nv = p.v + (wz * 0.8 - jet) * 22 * 0.083;
        if (!isSolid3D(nu, nv, p.y, AIRX.cookCfg.baffle)) { p.u = nu; p.v = nv; }
        else { const outV = p.v - 2.0; if (!isSolid3D(p.u, outV, p.y, AIRX.cookCfg.baffle)) p.v = outV; }
        const ny = clamp(p.y + (0.42 + (AIRX.cookCfg.vyWash || 0)) * 0.083, -1.8, 5.4);
        if (!isSolid3D(p.u, p.v, ny, AIRX.cookCfg.baffle)) p.y = ny;
        else { const outV = p.v - 2.0; if (!isSolid3D(p.u, outV, p.y, AIRX.cookCfg.baffle)) p.v = outV; }
      }
    }
  }

  function respawnSide(p, randomStart = false) {
    p.u = 1510 + (Math.random() - 0.5) * 14;
    p.v = 118 + (Math.random() - 0.5) * 8;
    p.y = 2.56 + (Math.random() - 0.5) * 0.08;
    p.age = randomStart ? Math.random() * 5.0 : 0;
    p.life = 5.4 + Math.random() * 2.8;
    if (randomStart && AIRX.cookCfg) {
      const steps = Math.floor(p.age * 12);
      const [wx, wz] = windVecUV();
      for (let s = 0; s < steps; s++) {
        const jet = Math.max(0, 1 - Math.abs(p.v - 118) / 140) * 2.2;
        const [fu, fv] = p.u > 1150 ? [wx, wz - jet] : cookVelAt(p.u, p.v);
        const nu = p.u + fu * 22 * 0.083;
        const nv = p.v + fv * 22 * 0.083;
        if (!isSolid3D(nu, nv, p.y, AIRX.cookCfg.baffle)) { p.u = nu; p.v = nv; }
        else { const outV = p.v - 2.0; if (!isSolid3D(p.u, outV, p.y, AIRX.cookCfg.baffle)) p.v = outV; }
        const ny = clamp(p.y + (0.30 + (AIRX.cookCfg.vyWash || 0)) * 0.083, -1.5, 5.4);
        if (!isSolid3D(p.u, p.v, ny, AIRX.cookCfg.baffle)) p.y = ny;
      }
    }
  }

  function respawnSuck(p, randomStart = false) {
    p.ou = (Math.random() - 0.5) * 44;
    p.ov = (Math.random() - 0.5) * 56;
    p.ph = Math.random() * Math.PI * 2;
    p.t = randomStart ? Math.random() : 0;
  }
})();
