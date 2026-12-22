// A2/A3/A7/A8 潔淨新風／廢氣 3D 氣流模擬（2D 位勢流場＋平流擴散示意，非專業 CFD）、換氣死角熱力圖與圖例
const AIRFLOW = (() => {
  const U0 = 260, V0 = 126, DH = 20, NX = 38, NZ = 42;
  let SHOW_PTS = true, SHOW_HEAT = false, COOK_MODE = 'stir', HOOD_SPD = 'high', MAKEUP = 'closed', WIND = 'ne', NEIGHBOR = 'off';
  try {
    const p = localStorage.getItem('qiaolian-air'); if (p != null) SHOW_PTS = p === '1';
    SHOW_HEAT = localStorage.getItem('qiaolian-airh') === '1';
    const cm = localStorage.getItem('qiaolian-cmode');
    if (cm && /^(off|boil|pan|stir)$/.test(cm)) COOK_MODE = cm;
    else { const ck = localStorage.getItem('qiaolian-cook'); if (ck === '0') COOK_MODE = 'off'; }
    const hs = localStorage.getItem('qiaolian-hood'); if (hs && /^(off|low|mid|high)$/.test(hs)) HOOD_SPD = hs;
    const mk = localStorage.getItem('qiaolian-makeup'); if (mk && /^(closed|crack)$/.test(mk)) MAKEUP = mk;
    const wd = localStorage.getItem('qiaolian-wind'); if (wd && /^(calm|ne|sw|se|nw)$/.test(wd)) WIND = wd;
    const nb = localStorage.getItem('qiaolian-nbr'); if (nb && /^(off|down|side|both)$/.test(nb)) NEIGHBOR = nb;
  } catch (_) { }
  const hasAnyCook = () => COOK_MODE !== 'off' || NEIGHBOR !== 'off';

  // 烹調 PM2.5 排放率（mg/min）：依 Chen, Zhao & Zhao (ES&T)、Buonanno et al.、He et al. 整理
  const COOK_MODES = {
    off: { label: '未開伙', E: 0, col: [0.8, 0.85, 0.9], buoy: 0.2 },
    boil: { label: '水煮清蒸', E: 0.2, col: [0.85, 0.93, 0.98], buoy: 0.22 },
    pan: { label: '一般煎炒', E: 1.8, col: [1.0, 0.72, 0.26], buoy: 0.28 },
    stir: { label: '大火快炒', E: 4.5, col: [1.0, 0.56, 0.14], buoy: 0.34 }
  };

  // 抽油煙機名義風量 (CMH) 與前爐口捕集效率 CE：依 LBNL (Delp & Singer, 2012)
  const HOOD_SPDS = {
    off: { label: '關', qNom: 0, ce: 0 },
    low: { label: '弱300', qNom: 300, ce: 0.32 },
    mid: { label: '中550', qNom: 550, ce: 0.68 },
    high: { label: '強850', qNom: 850, ce: 0.88 }
  };

  // 台灣環境部 PM2.5 (μg/m³) 空品分級
  function aqiInfo(pm25) {
    if (pm25 <= 15.4) return { lbl: '優', cls: 'ok' };
    if (pm25 <= 35.4) return { lbl: '普', cls: 'mid' };
    if (pm25 <= 54.4) return { lbl: '橘警', cls: 'low' };
    return { lbl: '紅害', cls: 'bad' };
  }

  const WINDS = {
    calm: { label: '靜風', wu: 0, wv: 0, spd: 0 },
    ne: { label: '東北季風(冬)', wu: 2.4, wv: 0.4, ne: true, spd: 2.4 },
    sw: { label: '西南風(夏)', wu: -2.0, wv: 0.3, sw: true, spd: 2.0 },
    se: { label: '東南正面風', wu: 0, wv: 2.2, spd: 2.2 },
    nw: { label: '西北背風', wu: 0, wv: -1.6, spd: 1.6 }
  };

  let airGroup = null, airPts = null, airHeatMesh = null, cookPts = null, hoodFlowPts = null, envGhost = null, solveTimer = null, hqHidden = false;
  let legExpanded = false, legBound = false;
  let indoor = null, vu = null, vv = null, co2Grid = null, lastRooms = [], ductPaths = [], roomParticles = [], ductParticles = [];
  let spriteTex = null, posArr = null, colArr = null;
  let cookParticles = [], windParticles = [], spillParticles = [], downParticles = [], sideParticles = [], suckParticles = [], hoodDuctParticles = [], cookPosArr = null, cookColArr = null, hoodFlowPosArr = null, hoodFlowColArr = null, cookCfg = null, cookMetrics = null, nbrMetrics = null;
  let cookField = null;
  let ventR = null, ventIss = [], sinkPts = [];
  // 油煙隨時間：各房均勻混合的 PM2.5 時間序列（VENT.cookTimeline），3D 用半透明煙霧盒表示，可播放
  let cookTL = null, hazeMs = [], tlMin = null, tlPlay = false, tlClock = 0, tlLeg = 0;

  // 多區網路的開口位置（平面 px）
  const VPOS = {
    sup: { 0: [690, 560], 1: [372, 560], 2: [950, 470], 3: [400, 800] },
    supCur: { 0: [768, 765], 2: [850, 595] },
    exh: { 0: [775, 862] },
    leak: { 'L-5': [670, 150], 'M-5': [390, 362], 'K-6': [900, 414], 'L-7': [755, 940], 'S-7': [400, 935], 'B-7': [960, 900], 'M-8': [284, 530], 'S-8': [284, 830], 'K-8': [1000, 550], 'B-8': [1000, 800] }
  };
  function termPos(lk) {
    const X = VENT.idx, ZID = ['L', 'M', 'K', 'S', 'B'];
    const cur = VENT.cfg.scheme === 'cur';
    switch (lk.kind) {
      case 'sup': return [null, (cur ? VPOS.supCur : VPOS.sup)[lk.b]];
      case 'exh': return [cur ? [665, 315] : VPOS.exh[lk.a], null];
      case 'xfer': return lk.b === X.M ? [[550, 632], [372, 660]] : [[550, 804], [446, 772]];
      case 'bath': return [[918, 765], null];
      case 'hood': return [[565, 268], null];
      case 'win': return [lk.pos || [800, 245], null];
      case 'leak': { const k = ZID[lk.a] + '-' + lk.b; return [VPOS.leak[k] || [670, 600], null]; }
    }
    return [null, null];
  }
  // 新方案的風管粒子路徑（新風機在廚房天花 772,330；外氣／排氣口在工作陽台牆 u812）
  function ventDuctPaths() {
    const sc = VENT.cfg.scheme, R = ventR, y = 2.5;
    const blue = [0.18, 0.62, 1.0], red = [1.0, 0.42, 0.3];
    if (sc === 'cur') {
      const hasB = typeof MEPB !== 'undefined' && MEPB === 'on', hasD = typeof MEPD !== 'undefined' && MEPD === 'on';
      const d = [
        { pts: [[824, 355, 2.54], [790, 355, 2.54], [790, 535, 2.54], [790, 775, 2.54], [768, 765, 2.54]], col: blue, n: 36, spd: 0.28 },
        { pts: [[550, 632, 2.54], [548, 688, 2.54], [372, 688, 2.54], [372, 660, 2.54]], col: [0.30, 0.78, 1.0], n: 26, spd: 0.34 }];
      if (hasB) d.push({ pts: [[550, 804, 2.54], [548, 772, 2.54], [446, 772, 2.54]], col: [0.30, 0.78, 1.0], n: 18, spd: 0.38 });
      if (hasD) d.push({ pts: [[790, 595, 2.54], [850, 595, 2.54]], col: [0.16, 0.85, 0.88], n: 14, spd: 0.42 });
      return d;
    }
    if (sc === 'none' || !R || !R.speed || R.speed === 'off') return [];
    const k = R.qSup / 250;
    const d = VENT_DUCTS.sup.map(p => ({ pts: p.map(q => [q[0], q[1], y]), col: blue, n: Math.round(14 * Math.max(.5, k)) + 4, spd: 0.18 + 0.25 * k }));
    if (sc === 'veb') for (const p of VENT_DUCTS.exh) d.push({ pts: p.map(q => [q[0], q[1], y - 0.08]), col: red, n: Math.round(12 * Math.max(.5, k)) + 4, spd: 0.18 + 0.25 * k });
    return d;
  }
  const VENT_DUCTS = VENT.DUCTS;
  function ventEnv() {
    const fp = floorWindProfile();
    const doors = (typeof RDOORS !== 'undefined' ? RDOORS : []).map(d => ({ name: d.base || d.name || '', open: !!d.open, t: d.c ? d.c.t : 'swing' }));
    const cooking = COOK_MODE !== 'off';
    const hs = HOOD_SPDS[HOOD_SPD] || HOOD_SPDS.high;
    return { doors, wind: WIND, vMs: fp.vMs, F: fp.F, hoodQ: cooking ? hs.qNom : 0, hoodSpd: HOOD_SPD, hoodTbl: { off: 0, low: HOOD_SPDS.low.qNom, mid: HOOD_SPDS.mid.qNom, high: HOOD_SPDS.high.qNom, names: { mid: '中', high: '強' } }, cookE: cooking ? (COOK_MODES[COOK_MODE] || {}).E || 0 : 0, makeup: MAKEUP };
  }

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

  function disposeEnvGhost() {
    if (!envGhost) return;
    envGhost.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
    if (envGhost.parent) envGhost.parent.remove(envGhost);
    envGhost = null;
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
    if (hoodFlowPts) {
      hoodFlowPts.geometry.dispose();
      hoodFlowPts.material.dispose();
      hoodFlowPts = null;
    }
    disposeEnvGhost();
    if (airGroup && airGroup.parent) airGroup.parent.remove(airGroup);
    airGroup = null;
    roomParticles = []; ductParticles = []; posArr = null; colArr = null;
    cookParticles = []; windParticles = []; spillParticles = []; downParticles = []; sideParticles = []; suckParticles = []; hoodDuctParticles = []; cookPosArr = null; cookColArr = null; hoodFlowPosArr = null; hoodFlowColArr = null; cookField = null; cookCfg = null; cookMetrics = null; nbrMetrics = null;
  }

  function buildFlowField() {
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

    // 3. 源／匯：由多區氣流網路（vent.js）解出的實際風量放到各出風口、排風口、滲漏位置（總和為 0，質量守恆）
    const Q = new Float32Array(NX * NZ);
    const addQ = (u, v, val) => {
      const ix = clamp(Math.round((u - U0) / DH - 0.5), 0, NX - 1);
      const iz = clamp(Math.round((v - V0) / DH - 0.5), 0, NZ - 1);
      if (indoor[iz * NX + ix]) Q[iz * NX + ix] += val;
      else {
        // 尋找最近室內格
        let best = -1, bd = 1e9;
        for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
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
    sinkPts = [];
    const R = ventR;
    if (R) {
      const X = VENT.idx;
      R.net.links.forEach((lk, i) => {
        if (lk.kind === 'door') return;
        const q = R.flows[i]; if (Math.abs(q) < 0.5) return;
        const [pa, pb] = termPos(lk);
        if (lk.a < X.OUT_F && pa) { addQ(pa[0], pa[1], -q); if (q < 0) supplyPts.push({ u: pa[0], v: pa[1], w: -q, tag: lk.kind }); else if (lk.kind !== 'leak') sinkPts.push(pa); }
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
      if (sp.tag !== 'sup' && sp.tag !== 'win') continue;
      const ix = clamp(Math.round((sp.u - U0) / DH - 0.5), 0, NX - 1);
      const iz = clamp(Math.round((sp.v - V0) / DH - 0.5), 0, NZ - 1);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const jx = ix + dx, jz = iz + dz;
        if (jx < 0 || jx >= NX || jz < 0 || jz >= NZ) continue;
        const j = jz * NX + jx;
        if (!indoor[j]) continue;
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

    // 6. 各區 CO₂ 用網路質量平衡的結果；格點只保留區內「空氣齡」的相對差異（越靠近出風口越新鮮）
    const zr = VENT.ZONES.map(z => ({ ...z, name: z.id === 'K' ? ((typeof FAM !== 'undefined' && FAM) ? '孩子房' : '次臥') : z.id === 'S' ? ((typeof FAM !== 'undefined' && FAM) ? '書房' : '第三房') : z.name }));
    const zoneOf = (u, v) => zr.findIndex(z => u >= z.u0 && u <= z.u1 && v >= z.v0 && v <= z.v1);
    const zSum = new Float32Array(zr.length), zCnt = new Float32Array(zr.length), zIdx = new Int8Array(NX * NZ).fill(-1);
    for (let iz = 0; iz < NZ; iz++) for (let ix = 0; ix < NX; ix++) {
      const i = iz * NX + ix; if (!indoor[i]) continue;
      const z = zoneOf(uOf(ix), vOf(iz)); zIdx[i] = z; if (z >= 0) { zSum[z] += age[i]; zCnt[z]++; }
    }
    co2Grid = new Float32Array(NX * NZ);
    for (let i = 0; i < NX * NZ; i++) {
      if (!indoor[i]) continue;
      const z = zIdx[i];
      const base = R && z >= 0 ? R.co2[z] : 450 + age[i] * 920;
      const rel = z >= 0 && zCnt[z] ? age[i] - zSum[z] / zCnt[z] : 0;
      co2Grid[i] = clamp(base + rel * Math.max(60, (base - 420) * 0.6), 420, 3000);
    }
    lastRooms = zr.map((z, i) => ({ name: z.name, ppm: R ? Math.round(R.co2[i]) : 450, ext: R ? R.extF[i] : 0, pm: R ? R.pm[i] : 0, dp: R ? R.P[i] - R.P[VENT.idx.COR] : 0 }));

    // 7. 管道內流動路徑
    ductPaths = ventDuctPaths();
    const isBeamC = typeof MEPC === 'undefined' || MEPC === 'beam';
    if (VENT.cfg.scheme === 'cur') {
      if (isBeamC) ductPaths.push({ pts: [[665, 315, 2.54], [758, 255, 2.54], [758, 118, 2.54]], col: [1.0, 0.34, 0.28], n: 24, spd: 0.36 });
      else ductPaths.push({ pts: [[665, 315, 2.54], [758, 255, 2.54], [758, 215, 2.54], [708, 215, 2.56], [708, 118, 2.56]], col: [1.0, 0.34, 0.28], n: 28, spd: 0.34 });
    }
    /* 浴室排風：吸入口在浴室天花（918,765，與現有排風口同位），排到外牆（現有暗管，推估）或管道間（浴室左上角）；粒子數與速度跟著實際排風量 */
    { const bi = R ? R.net.links.findIndex(l => l.kind === 'bath') : -1, q = bi >= 0 ? Math.max(0, R.flows[bi]) : 0;
      if (q > 1) {
        const pc = [0.72, 0.5, 1.0], n = Math.round(6 + q / 5), spd = 0.1 + q / 700;
        ductPaths.push({ pts: [[812, 872, 0.15], [850, 840, 1.2], [905, 780, 2.3], [918, 765, 2.7]], col: [0.82, 0.68, 1.0], n: Math.round(4 + q / 10), spd: spd * 1.3 });
        ductPaths.push(VENT.cfg.bout !== 'shaft' ? { pts: [[918, 765, 2.7], [918, 142, 2.68]], col: pc, n: n + 10, spd } : { pts: [[918, 765, 2.7], [848, 735, 2.7], [848, 732, 3.25]], col: pc, n, spd });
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
      let dEx = 1e9; for (const q of sinkPts) dEx = Math.min(dEx, Math.hypot(p.u - q[0], p.v - q[1]));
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
    const w = WINDS[WIND] || WINDS.ne;
    const vMs = (BASE_MS[WIND] || 0) * rel5;
    const canyon = F < 12 ? clamp((12 - F) / 7, 0, 1) : 0;
    const rot = 0.22 * canyon;
    const stagMult = 1 + 0.18 * canyon;
    let zone = '靜風', vyWash = 0, vfMod = 1.0;
    if (WIND !== 'calm') {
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
    const w = WINDS[WIND] || WINDS.ne;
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
      cookCfg = null;
      cookMetrics = null;
      nbrMetrics = null;
      cookField = null;
      return;
    }
    const CU0 = 240, CV0 = -120, CDH = 10, CNX = 92, CNZ = 54, S = 0.0098;
    const isGuide = typeof MEPK !== 'undefined' && MEPK === 'guide';
    const fp = floorWindProfile();
    const [Uw, Vw] = windVecUV();
    const selfOn = COOK_MODE !== 'off';
    const cm = COOK_MODES[COOK_MODE] || COOK_MODES.stir;
    const hs = HOOD_SPDS[HOOD_SPD] || HOOD_SPDS.high;
    const qNom = selfOn ? hs.qNom : 0, ceBase = selfOn ? hs.ce : 0;
    // 實際排風量、室內壓力與捕集率改由多區氣流網路解出（門窗、新風機、浴室排風都會影響）
    let qEff = qNom, dP = qNom > 0 ? -2 : 0, ceEff = ceBase;
    if (selfOn && qNom > 0 && ventR) {
      qEff = Math.round(ventR.hoodQ);
      dP = Math.round(ventR.P[VENT.idx.L] - ventR.P[VENT.idx.OUT_F]);
      ceEff = ventR.ce;
    }
    const flowRatio = qEff / 850;
    const cfg = isGuide
      ? { hU: 708, hV: 95, hY: 2.70, iU: 975, iV: 320, iY: 1.60, jU: -0.65, jV: -0.76, jS: 6.5, baffle: 1, vf: 0.35 }
      : { hU: 708, hV: 122, hY: 2.56, iU: 822, iV: 352, iY: 2.54, jU: 0, jV: -1, jS: 2.6, baffle: 0, vf: 1.0 };
    const effVf = clamp(cfg.vf * fp.vfMod, 0.22, 1.15);
    const jSEff = qEff > 0 ? cfg.jS * Math.pow(flowRatio, 0.75) : 0;
    cookCfg = { ...cfg, jSEff, qEff, isGuide, wx: Uw, wz: Vw, U0: CU0, V0: CV0, DH: CDH, NX: CNX, NZ: CNZ, floor: fp.F, zM: Math.round(fp.zM), vMs: fp.vMs, rel5: fp.rel5, zone: fp.zone, vyWash: fp.vyWash };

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
      const pmIndoor = ventR && ventR.pmCook ? ventR.pmCook[VENT.idx.L] : 12 + (eSpill * 1000) / 8.6 + 0.25 * Math.max(0, pmIntake - 15);
      cookMetrics = {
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
        mode: COOK_MODE,
        hood: HOOD_SPD,
        makeup: MAKEUP,
        floor: fp.F,
        zM: Math.round(fp.zM),
        vMs: fp.vMs,
        rel5: fp.rel5,
        zone: fp.zone,
        vyWash: fp.vyWash
      };
    } else {
      cookMetrics = null;
    }

    // 鄰居跨戶影響估算（假設鄰居快炒 3.0 mg/min、一般 600 CMH 水平排風、CE 75% → 出口 225 μg/m³）
    if (NEIGHBOR !== 'off') {
      const downActive = (NEIGHBOR === 'down' || NEIGHBOR === 'both') && fp.F > 5;
      const sideActive = NEIGHBOR === 'side' || NEIGHBOR === 'both';
      let downPct = 0, sidePct = 0;
      if (downActive) {
        const upF = WIND === 'calm' ? 1.0 : fp.F >= 26 ? 1.35 : fp.F >= 22 ? 1.05 : Math.max(0.28, 1 - 0.65 * (22 - fp.F) / 17);
        let base = 0.4;
        if (WIND === 'calm') base = isGuide ? 1.6 : 3.8;
        else if (WIND === 'se') base = isGuide ? 1.9 : 5.4;
        else if (Uw > 0.3) base = isGuide ? 2.4 : 6.2;
        else base = isGuide ? 0.2 : 0.4;
        downPct = +(base * upF).toFixed(1);
      }
      if (sideActive) {
        let sideBase = 0;
        if (Uw < -0.3) sideBase = (isGuide ? 1.8 : 1.2) * Math.min(1.25, fp.vMult);
        else if (WIND === 'calm') sideBase = 0.1;
        sidePct = +sideBase.toFixed(1);
      }
      const downPm = 225 * (downPct / 100);
      const sidePm = 225 * (sidePct / 100);
      nbrMetrics = {
        mode: NEIGHBOR,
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
      nbrMetrics = null;
    }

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
        const nu = p.u + fu * 22 * 0.067;
        const nv = p.v + fv * 22 * 0.067;
        if (!isSolid3D(nu, nv, p.y, cookCfg.baffle)) { p.u = nu; p.v = nv; }
        else if (!isSolid3D(nu, p.v, p.y, cookCfg.baffle)) p.u = nu;
        else if (!isSolid3D(p.u, nv, p.y, cookCfg.baffle)) p.v = nv;
        const ny = clamp(p.y + (0.28 + (cookCfg.isGuide ? 0.16 : 0) + (cookCfg.vyWash || 0)) * 0.067, -1.8, 5.4);
        if (!isSolid3D(p.u, p.v, ny, cookCfg.baffle)) p.y = ny;
        else { const outV = p.v - 2.0; if (!isSolid3D(p.u, outV, p.y, cookCfg.baffle)) p.v = outV; }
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
    const cm = COOK_MODES[COOK_MODE] || COOK_MODES.stir;
    p.u = 592 + Math.random() * 22;
    p.v = 232 + Math.random() * 58;
    p.y = 1.40 + Math.random() * 0.24;
    p.age = randomStart ? Math.random() * 4.2 : 0;
    p.life = 4.0 + Math.random() * 2.8;
    if (randomStart) {
      const steps = Math.floor(p.age * 10);
      for (let s = 0; s < steps; s++) {
        const [wx, wz] = vu && vv ? velAt(p.u, p.v) : [0, 0];
        let nu = p.u + (wx * 22 + 8) * 0.1 + (Math.random() - 0.5) * 18 * 0.1;
        let nv = p.v + (Math.max(0, wz) * 28 + 34) * 0.1 + (Math.random() - 0.5) * 16 * 0.1;
        if (Math.hypot(nu - 665, nv - 315) < 36) nv += 2.8;
        if (indoor && isIndoorUV(nu, nv)) { p.u = nu; p.v = nv; }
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
    if (randomStart && cookCfg) {
      const steps = Math.floor(p.age * 12);
      const [wx, wz] = windVecUV();
      for (let s = 0; s < steps; s++) {
        const jet = Math.max(0, 1 - Math.abs(p.v - 118) / 140) * 2.4;
        const nu = p.u + (wx * 1.1) * 22 * 0.083;
        const nv = p.v + (wz * 0.8 - jet) * 22 * 0.083;
        if (!isSolid3D(nu, nv, p.y, cookCfg.baffle)) { p.u = nu; p.v = nv; }
        else { const outV = p.v - 2.0; if (!isSolid3D(p.u, outV, p.y, cookCfg.baffle)) p.v = outV; }
        const ny = clamp(p.y + (0.42 + (cookCfg.vyWash || 0)) * 0.083, -1.8, 5.4);
        if (!isSolid3D(p.u, p.v, ny, cookCfg.baffle)) p.y = ny;
        else { const outV = p.v - 2.0; if (!isSolid3D(p.u, outV, p.y, cookCfg.baffle)) p.v = outV; }
      }
    }
  }

  function respawnSide(p, randomStart = false) {
    p.u = 1510 + (Math.random() - 0.5) * 14;
    p.v = 118 + (Math.random() - 0.5) * 8;
    p.y = 2.56 + (Math.random() - 0.5) * 0.08;
    p.age = randomStart ? Math.random() * 5.0 : 0;
    p.life = 5.4 + Math.random() * 2.8;
    if (randomStart && cookCfg) {
      const steps = Math.floor(p.age * 12);
      const [wx, wz] = windVecUV();
      for (let s = 0; s < steps; s++) {
        const jet = Math.max(0, 1 - Math.abs(p.v - 118) / 140) * 2.2;
        const [fu, fv] = p.u > 1150 ? [wx, wz - jet] : cookVelAt(p.u, p.v);
        const nu = p.u + fu * 22 * 0.083;
        const nv = p.v + fv * 22 * 0.083;
        if (!isSolid3D(nu, nv, p.y, cookCfg.baffle)) { p.u = nu; p.v = nv; }
        else { const outV = p.v - 2.0; if (!isSolid3D(p.u, outV, p.y, cookCfg.baffle)) p.v = outV; }
        const ny = clamp(p.y + (0.30 + (cookCfg.vyWash || 0)) * 0.083, -1.5, 5.4);
        if (!isSolid3D(p.u, p.v, ny, cookCfg.baffle)) p.y = ny;
      }
    }
  }

  function respawnSuck(p, randomStart = false) {
    p.ou = (Math.random() - 0.5) * 44;
    p.ov = (Math.random() - 0.5) * 56;
    p.ph = Math.random() * Math.PI * 2;
    p.t = randomStart ? Math.random() : 0;
  }

  function buildCookParticles() {
    solveCooking();
    cookParticles = [];
    windParticles = [];
    spillParticles = [];
    downParticles = [];
    sideParticles = [];
    suckParticles = [];
    hoodDuctParticles = [];
    if (!hasAnyCook() || !cookCfg) return;
    for (let i = 0; i < 180; i++) {
      const p = { u: 0, v: 0, y: 2.5, age: 0, life: 4 };
      respawnCook(p, true);
      cookParticles.push(p);
    }
    for (let i = 0; i < 60; i++) {
      const p = { u: 0, v: 0, y: 2.2, age: 0, life: 3 };
      respawnWind(p, true);
      windParticles.push(p);
    }
    for (let i = 0; i < 110; i++) {
      const p = { u: 565, v: 255, y: 1.0, age: 0, life: 4.5 };
      respawnSpill(p, true);
      spillParticles.push(p);
    }
    for (let i = 0; i < 120; i++) {
      const p = { u: 708, v: 118, y: -0.74, age: 0, life: 4.5 };
      respawnDown(p, true);
      downParticles.push(p);
    }
    for (let i = 0; i < 120; i++) {
      const p = { u: 1510, v: 118, y: 2.56, age: 0, life: 5.5 };
      respawnSide(p, true);
      sideParticles.push(p);
    }
    for (let i = 0; i < 90; i++) {
      const p = { ou: 0, ov: 0, ph: 0, t: 0 };
      respawnSuck(p, true);
      suckParticles.push(p);
    }
    for (let i = 0; i < 70; i++) {
      hoodDuctParticles.push({ t: i / 70 });
    }
    const total = cookParticles.length + windParticles.length + spillParticles.length + downParticles.length + sideParticles.length;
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
    cookPts.renderOrder = 10;
    cookPts.userData.noShadow = 1;
    cookPts.visible = hasAnyCook() && isCookVisible();
    airGroup.add(cookPts);

    const hoodTotal = suckParticles.length + hoodDuctParticles.length;
    hoodFlowPosArr = new Float32Array(hoodTotal * 3);
    hoodFlowColArr = new Float32Array(hoodTotal * 3);
    const hGeo = new T.BufferGeometry();
    hGeo.setAttribute('position', new T.BufferAttribute(hoodFlowPosArr, 3));
    hGeo.setAttribute('color', new T.BufferAttribute(hoodFlowColArr, 3));
    const isXray = typeof MEP === 'undefined' || MEP === 'xray';
    const hMat = new T.PointsMaterial({
      size: 0.22,
      map: makeSpriteTex(),
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthTest: !isXray,
      depthWrite: false,
      sizeAttenuation: true
    });
    hMat.__lin = 1;
    hoodFlowPts = new T.Points(hGeo, hMat);
    hoodFlowPts.frustumCulled = false;
    hoodFlowPts.renderOrder = 12;
    hoodFlowPts.userData.noShadow = 1;
    hoodFlowPts.visible = hasAnyCook() && isCookVisible();
    airGroup.add(hoodFlowPts);

    syncCookBuffers(0.016);
  }

  function syncCookBuffers(dt) {
    if (!cookPts || !cookPosArr || !cookColArr || !cookCfg || !cookField || !IN || !IN.PT) return;
    const { U0: CU0, V0: CV0, DH: CDH, NX: CNX, NZ: CNZ } = cookField;
    const cm = COOK_MODES[COOK_MODE] || COOK_MODES.stir;
    const hasExhaust = COOK_MODE !== 'off' && cookCfg.qEff > 0;
    const hasBaf = !!cookCfg.baffle;
    const downOn = !!(nbrMetrics && nbrMetrics.downActive);
    const sideOn = !!(nbrMetrics && nbrMetrics.sideActive);
    let k = 0;
    // 1. 自家室外熱油煙／蒸氣粒子
    for (let i = 0; i < cookParticles.length; i++) {
      const p = cookParticles[i];
      if (!hasExhaust) {
        cookPosArr[k * 3] = 0; cookPosArr[k * 3 + 1] = -999; cookPosArr[k * 3 + 2] = 0;
      } else {
        p.age += dt;
        const [fu, fv] = cookVelAt(p.u, p.v);
        const nu = p.u + fu * 26 * dt + (Math.random() - 0.5) * 18 * dt;
        const nv = p.v + fv * 26 * dt + (Math.random() - 0.5) * 18 * dt;
        if (!isSolid3D(nu, nv, p.y, hasBaf)) {
          p.u = nu; p.v = nv;
        } else if (!isSolid3D(nu, p.v, p.y, hasBaf)) {
          p.u = nu;
        } else if (!isSolid3D(p.u, nv, p.y, hasBaf)) {
          p.v = nv;
        } else {
          const outV = p.v - 24 * dt;
          if (!isSolid3D(p.u, outV, p.y, hasBaf)) p.v = outV;
        }
        const ny = clamp(p.y + (cm.buoy + (cookCfg.isGuide ? 0.16 : 0) + (cookCfg.vyWash || 0)) * dt, -1.8, 5.4);
        if (!isSolid3D(p.u, p.v, ny, hasBaf)) {
          p.y = ny;
        } else {
          const outV = p.v - 24 * dt;
          if (!isSolid3D(p.u, outV, p.y, hasBaf)) p.v = outV;
        }
        if (p.age > p.life || p.u < CU0 - 40 || p.u > CU0 + CNX * CDH + 40 || p.v < CV0 - 40 || p.v > 410) {
          respawnCook(p, false);
        }
        const f = clamp(p.age / p.life, 0, 1);
        const [x, z] = IN.PT(p.u, p.v);
        cookPosArr[k * 3] = x;
        cookPosArr[k * 3 + 1] = IN.FY + clamp(p.y, -1.8, 5.4);
        cookPosArr[k * 3 + 2] = z;
        cookColArr[k * 3] = cm.col[0] * (1 - f * 0.22);
        cookColArr[k * 3 + 1] = cm.col[1] * (1 - f * 0.28);
        cookColArr[k * 3 + 2] = cm.col[2] + f * 0.10;
      }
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
        const nu = p.u + wx * 46 * dt;
        const nv = p.v + wz * 46 * dt;
        const ny = clamp(p.y + (cookCfg.vyWash || 0) * 0.65 * dt, -1.2, 5.0);
        if (!isSolid3D(nu, nv, ny, hasBaf)) {
          p.u = nu; p.v = nv; p.y = ny;
        } else {
          const outV = p.v - 22 * dt;
          if (!isSolid3D(nu, outV, ny, hasBaf)) { p.u = nu; p.v = outV; p.y = ny; }
          else respawnWind(p, false);
        }
        if (p.age > p.life || p.u < 210 || p.u > 1130 || p.v < -130 || p.v > 125) respawnWind(p, false);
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
    // 3. 自家室內逸散油煙粒子（未被集煙罩捕集，往客餐廳飄散並避開新風紅管口）
    const eSpill = cookMetrics ? cookMetrics.eSpill : 0;
    const activeSpill = COOK_MODE !== 'off' && cm.E > 0 ? Math.round(spillParticles.length * clamp(eSpill / 4.2, 0.04, 1)) : 0;
    for (let i = 0; i < spillParticles.length; i++) {
      const p = spillParticles[i];
      if (i >= activeSpill) {
        cookPosArr[k * 3] = 0; cookPosArr[k * 3 + 1] = -999; cookPosArr[k * 3 + 2] = 0;
      } else {
        p.age += dt;
        const [ivx, ivz] = vu && vv ? velAt(p.u, p.v) : [0, 0];
        let nu = p.u + (ivx * 22 + 8) * dt + (Math.random() - 0.5) * 26 * dt;
        let nv = p.v + (Math.max(0, ivz) * 28 + 34) * dt + (Math.random() - 0.5) * 20 * dt;
        if (Math.hypot(nu - 665, nv - 315) < 36) nv += 28 * dt;
        if (indoor && isIndoorUV(nu, nv)) { p.u = nu; p.v = nv; }
        p.y = Math.min(2.28, p.y + (cm.buoy * 0.35) * dt);
        if (p.age > p.life || p.u > 820 || p.v > 930) respawnSpill(p, false);
        const f = clamp(p.age / p.life, 0, 1);
        const [x, z] = IN.PT(p.u, p.v);
        cookPosArr[k * 3] = x;
        cookPosArr[k * 3 + 1] = IN.FY + clamp(p.y, 1.25, 2.30);
        cookPosArr[k * 3 + 2] = z;
        cookColArr[k * 3] = cm.col[0] * 0.82 * (1 - f * 0.14);
        cookColArr[k * 3 + 1] = cm.col[1] * 0.82 * (1 - f * 0.22);
        cookColArr[k * 3 + 2] = cm.col[2] * 0.82 + f * 0.10;
      }
      k++;
    }
    // 4. 樓下 (F-1) 開伙跨戶煙流（紫紅）
    for (let i = 0; i < downParticles.length; i++) {
      const p = downParticles[i];
      if (!downOn) {
        cookPosArr[k * 3] = 0; cookPosArr[k * 3 + 1] = -999; cookPosArr[k * 3 + 2] = 0;
      } else {
        p.age += dt;
        const jet = Math.max(0, 1 - Math.abs(p.v - 118) / 140) * 2.4;
        const nu = p.u + wx * 28 * dt + (Math.random() - 0.5) * 16 * dt;
        const nv = p.v + (wz * 0.85 - jet) * 24 * dt + (Math.random() - 0.5) * 14 * dt;
        if (!isSolid3D(nu, nv, p.y, hasBaf)) { p.u = nu; p.v = nv; }
        else if (!isSolid3D(nu, p.v, p.y, hasBaf)) p.u = nu;
        else { const outV = p.v - 24 * dt; if (!isSolid3D(p.u, outV, p.y, hasBaf)) p.v = outV; }
        const ny = clamp(p.y + (0.42 + (cookCfg.vyWash || 0)) * dt, -1.8, 5.4);
        if (!isSolid3D(p.u, p.v, ny, hasBaf)) p.y = ny;
        else { const outV = p.v - 24 * dt; if (!isSolid3D(p.u, outV, p.y, hasBaf)) p.v = outV; }
        if (p.age > p.life || p.u < CU0 - 40 || p.u > CU0 + CNX * CDH + 40 || p.v < CV0 - 50 || p.v > 410) respawnDown(p, false);
        const f = clamp(p.age / p.life, 0, 1);
        const [x, z] = IN.PT(p.u, p.v);
        cookPosArr[k * 3] = x;
        cookPosArr[k * 3 + 1] = IN.FY + p.y;
        cookPosArr[k * 3 + 2] = z;
        cookColArr[k * 3] = 0.92 - f * 0.16;
        cookColArr[k * 3 + 1] = 0.34 + f * 0.12;
        cookColArr[k * 3 + 2] = 0.88 - f * 0.10;
      }
      k++;
    }
    // 5. 隔壁 (A8/A7) 開伙跨戶煙流（靛藍紫）
    for (let i = 0; i < sideParticles.length; i++) {
      const p = sideParticles[i];
      if (!sideOn) {
        cookPosArr[k * 3] = 0; cookPosArr[k * 3 + 1] = -999; cookPosArr[k * 3 + 2] = 0;
      } else {
        p.age += dt;
        const jet = Math.max(0, 1 - Math.abs(p.v - 118) / 140) * 2.2;
        const [fu, fv] = p.u > 1150 ? [wx, wz - jet] : cookVelAt(p.u, p.v);
        const nu = p.u + fu * 28 * dt + (Math.random() - 0.5) * 16 * dt;
        const nv = p.v + fv * 26 * dt + (Math.random() - 0.5) * 14 * dt;
        if (!isSolid3D(nu, nv, p.y, hasBaf)) { p.u = nu; p.v = nv; }
        else if (!isSolid3D(nu, p.v, p.y, hasBaf)) p.u = nu;
        else { const outV = p.v - 22 * dt; if (!isSolid3D(p.u, outV, p.y, hasBaf)) p.v = outV; }
        const ny = clamp(p.y + (0.30 + (cookCfg.vyWash || 0)) * dt, -1.5, 5.4);
        if (!isSolid3D(p.u, p.v, ny, hasBaf)) p.y = ny;
        else { const outV = p.v - 22 * dt; if (!isSolid3D(p.u, outV, p.y, hasBaf)) p.v = outV; }
        if (p.age > p.life || p.u < 200 || p.u > 1650 || p.v < -140 || p.v > 410) respawnSide(p, false);
        const f = clamp(p.age / p.life, 0, 1);
        const [x, z] = IN.PT(p.u, p.v);
        cookPosArr[k * 3] = x;
        cookPosArr[k * 3 + 1] = IN.FY + p.y;
        cookPosArr[k * 3 + 2] = z;
        cookColArr[k * 3] = 0.58 - f * 0.08;
        cookColArr[k * 3 + 1] = 0.48 + f * 0.14;
        cookColArr[k * 3 + 2] = 1.0 - f * 0.08;
      }
      k++;
    }
    cookPts.geometry.attributes.position.needsUpdate = true;
    cookPts.geometry.attributes.color.needsUpdate = true;

    if (hoodFlowPts && hoodFlowPosArr && hoodFlowColArr) {
      let hk = 0;
      const hCol = COOK_MODE === 'boil' ? [0.85, 0.96, 1.0] : [1.0, 0.72, 0.22];
      // 6. 爐台 → 抽油煙機集煙罩吸入煙流（漏斗狀上吸）
      const suckActive = COOK_MODE !== 'off' && hasExhaust
        ? Math.round(suckParticles.length * clamp(cookMetrics ? cookMetrics.ceEff : 0.7, 0.28, 1))
        : 0;
      for (let i = 0; i < suckParticles.length; i++) {
        const p = suckParticles[i];
        if (i >= suckActive) {
          hoodFlowPosArr[hk * 3] = 0; hoodFlowPosArr[hk * 3 + 1] = -999; hoodFlowPosArr[hk * 3 + 2] = 0;
        } else {
          p.t += dt * (0.55 + 1.35 * (cookCfg.qEff / 850));
          if (p.t >= 1) respawnSuck(p, false);
          const shrink = Math.pow(1 - p.t, 1.35);
          const sw = Math.sin(p.t * 5 + p.ph) * 4 * shrink;
          const u = 565 + p.ou * shrink + sw;
          const v = 255 + p.ov * shrink + sw * 0.6;
          const y = 0.94 + p.t * 0.70;
          const [x, z] = IN.PT(u, v);
          hoodFlowPosArr[hk * 3] = x;
          hoodFlowPosArr[hk * 3 + 1] = IN.FY + y;
          hoodFlowPosArr[hk * 3 + 2] = z;
          hoodFlowColArr[hk * 3] = hCol[0];
          hoodFlowColArr[hk * 3 + 1] = hCol[1];
          hoodFlowColArr[hk * 3 + 2] = hCol[2];
        }
        hk++;
      }
      // 7. 排煙黑管內輸送粒子（集煙罩 → 轉彎 → 外牆出口）
      const showHoodDuct = COOK_MODE !== 'off' && hasExhaust && (typeof MEP === 'undefined' || MEP === 'xray');
      const hoodPts = cookCfg.isGuide
        ? [[565, 255, 1.64], [565, 255, 2.56], [708, 255, 2.56], [708, 122, 2.56], [682, 89, 2.70]]
        : [[565, 255, 1.64], [565, 255, 2.56], [708, 255, 2.56], [708, 122, 2.56]];
      const hoodSeg = [0];
      for (let s = 1; s < hoodPts.length; s++) {
        const a = hoodPts[s - 1], b = hoodPts[s];
        hoodSeg.push(hoodSeg[s - 1] + Math.hypot((b[0] - a[0]) * 0.0098, (b[1] - a[1]) * 0.0098, b[2] - a[2]));
      }
      const hoodLen = hoodSeg[hoodSeg.length - 1] || 1;
      for (let i = 0; i < hoodDuctParticles.length; i++) {
        const p = hoodDuctParticles[i];
        if (!showHoodDuct) {
          hoodFlowPosArr[hk * 3] = 0; hoodFlowPosArr[hk * 3 + 1] = -999; hoodFlowPosArr[hk * 3 + 2] = 0;
        } else {
          p.t = (p.t + dt * (0.24 + 0.52 * (cookCfg.qEff / 850))) % 1;
          const d = p.t * hoodLen;
          let si = 0;
          while (si < hoodPts.length - 2 && hoodSeg[si + 1] < d) si++;
          const span = hoodSeg[si + 1] - hoodSeg[si] || 1;
          const lf = clamp((d - hoodSeg[si]) / span, 0, 1);
          const a = hoodPts[si], b = hoodPts[si + 1];
          const u = a[0] + (b[0] - a[0]) * lf;
          const v = a[1] + (b[1] - a[1]) * lf;
          const y = a[2] + (b[2] - a[2]) * lf;
          const [x, z] = IN.PT(u, v);
          hoodFlowPosArr[hk * 3] = x;
          hoodFlowPosArr[hk * 3 + 1] = IN.FY + y;
          hoodFlowPosArr[hk * 3 + 2] = z;
          hoodFlowColArr[hk * 3] = hCol[0];
          hoodFlowColArr[hk * 3 + 1] = hCol[1];
          hoodFlowColArr[hk * 3 + 2] = hCol[2];
        }
        hk++;
      }
      hoodFlowPts.geometry.attributes.position.needsUpdate = true;
      hoodFlowPts.geometry.attributes.color.needsUpdate = true;
    }
  }

  function updateLegend() {
    const el = document.getElementById('airleg');
    if (!el) return;
    if (!legBound) {
      legBound = true;
      el.addEventListener('click', e => {
        const fb = e.target.closest && e.target.closest('[data-fix]');
        if (fb) { e.stopPropagation(); applyFix(fb.dataset.fix); return; }
        const tb = e.target.closest && e.target.closest('[data-tlp]');
        if (tb && cookTL) { const v = tb.dataset.tlp; if (v === 'play') { if (tlMin >= cookTL.total) tlMin = 0; tlClock = (tlMin || 0) / 6; tlPlay = !tlPlay; } else { tlPlay = false; tlMin = +v; setHaze(tlMin); } updateLegend(); return; }
        legExpanded = !legExpanded;
        updateLegend();
      });
    }
    const anyCook = hasAnyCook();
    const showCook = COOK_MODE !== 'off';
    const active = !!(airGroup && IN && IN.P && IN.P.r3 && typeof MEP !== 'undefined' && MEP !== 'off');
    const show = active && (SHOW_HEAT || SHOW_PTS || anyCook || ventIss.length > 0) && isCookVisible() && !hqHidden;
    el.hidden = !show;
    if (!show) return;
    const isMin = !legExpanded;
    // 問題房間：沒問題時不顯示；有問題時收合列改成紅／黃字摘要，展開後列出每項與建議
    const ZN = VENT.ZONES.map(z => z.name);
    /* 同一房間的問題合併成一張卡，嚴重（紅）的房間排前面；標題寫「幾間房・幾項」 */
    const byZ = []; ventIss.forEach(x => { let g = byZ.find(q => q.z === x.z); if (!g) byZ.push(g = { z: x.z, lv: 0, it: [] }); g.it.push(x); g.lv = Math.max(g.lv, x.lv) });
    byZ.forEach(g => g.it.sort((a, b) => b.lv - a.lv)); byZ.sort((a, b) => b.lv - a.lv || b.it.length - a.it.length);
    const issMini = byZ.length ? `<div class="af-iss ${byZ[0].lv > 1 ? 'r' : 'y'}">⚠ ${byZ.slice(0, 2).map(g => `${ZN[g.z]} ${g.it[0].t}${g.it.length > 1 ? ` 等 ${g.it.length} 項` : ''}`).join('・')}${byZ.length > 2 ? `｜共 ${byZ.length} 間` : ''}</div>` : '';
    const undoHtml = fixUndo ? `<div class="af-undo"><span>已套用：${fixUndo.lab}</span><button type="button" class="af-fix" data-fix="undo">↩ 復原</button></div>` : '';
    const issHtml = undoHtml + (byZ.length ? `<div class="af-isl"><b>⚠ ${byZ.length} 間房有問題・共 ${ventIss.length} 項</b>` + byZ.map(g =>
      `<div class="af-it ${g.lv > 1 ? 'r' : 'y'}"><span><b>${ZN[g.z]}</b></span>` + g.it.map(x => `<span>${x.lv > 1 ? '🔴' : '🟡'} ${x.t}</span><i>${x.d}</i>${x.fix ? `<em>💡 ${x.fix}</em>${x.fixSet ? `<button type="button" class="af-fix" data-fix="${ventIss.indexOf(x)}">套用這組</button>` : ''}` : ''}`).join('') + `</div>`).join('') +
      `<div class="af-note">門檻：CO₂ 1000 ppm、PM2.5 35＝環境部室內空氣品質標準；浴室連續排風 34 CMH＝ASHRAE 62.2；異味、外來空氣為模型估算。💡＝改一到三個開關重算的最佳結果，「套用」後可復原</div></div>` : '');
    el.classList.toggle('min', isMin);
    if (isMin) {
      let mini = 'CO₂ 估算';
      if (ventR) {
        const occ = ventR.scene.occ.map(i => lastRooms[i]).filter(Boolean);
        const U = VENT.unit();
        mini = occ.map(r => `${r.name} ${r.ppm}`).join('・') + ` ppm｜${U.short}${ventR.speed ? ' ' + VENT.spdName(ventR.speed) : ''}${ventR.auto && ventR.speed ? '(自動)' : ''}`;
      }
      if (cookTL) {
        const k = Math.round(tlMin == null ? cookTL.cookMin : tlMin), c = cookTL.series[k], cl = cookTL.clear[0];
        mini = `🔥${k}分 客${Math.round(c[0])} 主${Math.round(c[1])} 書${Math.round(c[3])}${tlPlay ? ' ▶' : `・${cl == null ? '>90' : cl}分散`}`;
      } else if (showCook && cookMetrics) {
        mini = `🔥 ${cookMetrics.floor}F 室內 ${Math.round(cookMetrics.pmIndoor)} / 進氣 ${Math.round(cookMetrics.pmIntake)} μg/m³` + (nbrMetrics ? ' +鄰' : '');
      } else if (nbrMetrics) {
        mini = `🏘 ${nbrMetrics.floor}F 鄰居進氣 +${Math.round(nbrMetrics.addPm)} μg/m³`;
      }
      el.innerHTML = `<div class="af-hd"><b>💨 氣流估算</b><span>${mini}<i class="af-tgl"> ▴</i></span></div>` + issMini;
      return;
    }
    const hasB = typeof MEPB !== 'undefined' && MEPB === 'on';
    const hasD = typeof MEPD !== 'undefined' && MEPD === 'on';
    const isGuide = typeof MEPK !== 'undefined' && MEPK === 'guide';
    const wInfo = WINDS[WIND] || WINDS.ne;
    const badge = r => {
      const cls = r.ppm <= 720 ? 'ok' : r.ppm <= 950 ? 'mid' : r.ppm <= 1200 ? 'low' : 'bad';
      const ex = Math.round((r.ext || 0) * 100);
      return `<span class="af-b ${cls}">${r.name} <b>${r.ppm}</b>${ventR ? `<i class="af-ex${ex >= 30 ? ' hi' : ''}">外來${ex}%</i>` : ''}</span>`;
    };
    let ventHtml = '';
    if (ventR) {
      const R = ventR, U = VENT.unit(), X = VENT.idx;
      const sp = R.speed && U.spd[R.speed];
      const dPc = R.P[X.L] - R.P[X.COR];
      const bathI = R.net.links.findIndex(l => l.kind === 'bath');
      const pc = v => (v >= 0 ? '+' : '') + v.toFixed(1);
      const dCls = dPc >= 0 ? 'ok' : dPc > -5 ? 'mid' : 'bad';
      const doors = R.doorInfo.filter(d => !d.open).map(d => {
        const bad = Math.abs(d.dp) > 2.5 && !(R.hoodQ > 0);
        return `<span class="af-b ${bad ? 'low' : 'ok'}">${d.name.replace(/門$/, '')} <b>${Math.abs(d.dp).toFixed(1)} Pa</b> ${Math.round(Math.abs(d.q))} CMH ${d.q >= 0 ? '←客廳' : '→客廳'}${bad ? `・門縫要 ${Math.max(1, d.needCm).toFixed(1)} cm` : ''}</span>`;
      }).join('');
      ventHtml =
        `<div class="af-vent"><b>🌀 ${U.label}${sp ? `・${VENT.spdName(R.speed)} ${Math.round(sp.q)} CMH` : R.speed === 'off' ? '・停機' : ''}${R.auto && R.speed ? '（自動）' : ''}</b>` +
        (R.auto && R.why.length ? `<div class="af-why">🤖 ${R.why.join('；')}</div>` : '') +
        `<div class="af-cm">` +
        `<span class="af-b">新風 <b>${Math.round(R.qSup)}</b>${U.kind === 'erv' ? ` / 排 <b>${Math.round(R.qExh)}</b>` : ''} CMH</span>` +
        (bathI >= 0 ? `<span class="af-b">🚿 浴室排風 <b>${Math.round(R.flows[bathI])}</b> CMH・排到${VENT.cfg.bout === 'shaft' ? '管道間' : '外牆'}（推估）</span>` : `<span class="af-b">🚿 浴室排風 關</span>`) + (showerH ? `<span class="af-b">🛁 洗澡 10 分鐘後浴室濕度 <b>${showerH.pk}%</b>，${showerH.dry == null ? '4 小時內降不到 70%' : `約 <b>${showerH.dry} 分鐘</b>降到 70%`}（估算）</span>` : '') +
        `<span class="af-b ${dCls}">客廳對走廊 <b>${pc(dPc)} Pa</b>（${dPc >= 0 ? '正壓，走廊味進不來' : '負壓，會吸走廊／鄰居空氣'}）</span>` +
        `<span class="af-b">夏季尖峰新風冷負荷 <b>${R.loadKW.toFixed(2)} kW</b>（熱量，冷氣耗電約 ÷3.5）</span>` +
        (sp && sp.w ? `<span class="af-b">耗電 ${sp.w} W${sp.db ? `・${sp.db} dB` : ''}</span>` : '') +
        `</div>` +
        (doors ? `<div class="af-sub">關門時的門縫壓差（> 2.5 Pa 會有風切聲、門難開${R.hoodQ > 0 ? '；開煙機時另計' : ''}）</div><div class="af-cm">${doors}</div>` : '') +
        `<div class="af-note">情境：${R.scene.label}・室外 PM2.5 ${VENT.cfg.pmOut}・「外來」＝來自走廊或鄰戶的空氣比例・質量守恆誤差 ${Math.abs(R.bnd).toFixed(4)} CMH</div>` +
        `</div>`;
    }
    const rCls = v => v <= 2 ? 'ok' : v <= 6 ? 'low' : 'bad';
    let cookHtml = '';
    if (showCook && cookMetrics) {
      const inAqi = aqiInfo(cookMetrics.pmIndoor);
      const outAqi = aqiInfo(cookMetrics.pmIntake);
      const pCls = (cookMetrics.makeup === 'crack' || cookMetrics.dP >= -5) ? 'ok' : cookMetrics.dP >= -15 ? 'low' : 'bad';
      const zCls = (cookMetrics.zone === '靜風' || cookMetrics.zone === '上飄帶') ? 'ok' : cookMetrics.zone === '2/3停滯帶' ? 'low' : 'mid';
      const cmInfo = COOK_MODES[COOK_MODE] || COOK_MODES.stir;
      const hsInfo = HOOD_SPDS[HOOD_SPD] || HOOD_SPDS.high;
      cookHtml =
        `<div class="af-cook"><b>🔥 ${cmInfo.label}×${hsInfo.label}（${cookMetrics.floor}F ${IN.U}・${wInfo.label}）</b>` +
        `<span class="af-mode">${isGuide ? '🛡 隔板+斜噴' : '原圖'}</span>` +
        `<div class="af-cm">` +
        `<span class="af-b ${zCls}">🌬 ${cookMetrics.floor}F 風速 <b>${cookMetrics.vMs.toFixed(1)} m/s</b>（${cookMetrics.rel5.toFixed(2)}×・${cookMetrics.zone}）</span>` +
        `<span class="af-b ${inAqi.cls}">室內逸散 <b>${Math.round(cookMetrics.pmIndoor)}</b> μg/m³ (${inAqi.lbl})・CE ${Math.round(cookMetrics.ceEff * 100)}%</span>` +
        `<span class="af-b ${outAqi.cls}">進氣吸回 <b>${cookMetrics.intake.toFixed(1)}%</b>（${Math.round(cookMetrics.pmIntake)} μg/m³・${outAqi.lbl}）</span>` +
        `<span class="af-b ${rCls(cookMetrics.stag)}">陽台滯留 <b>${cookMetrics.stag.toFixed(1)}%</b></span>` +
        `<span class="af-b ${pCls}">負壓 <b>${cookMetrics.dP} Pa</b>（實排 ${cookMetrics.qEff} CMH）</span>` +
        `</div></div>`;
    }
    let tlHtml = '';
    if (cookTL) {
      const k = Math.round(tlMin == null ? cookTL.cookMin : tlMin), c = cookTL.series[k], ZN = VENT.ZONES.map(z => z.name);
      const cls = v => v <= 15.4 ? 'ok' : v <= 35.4 ? 'mid' : v <= 75 ? 'low' : 'bad';
      tlHtml = `<div class="af-tl"><b>🕒 油煙隨時間（炒 ${cookTL.cookMin} 分鐘，之後關火關煙機；房內視為均勻混合）</b>` +
        `<div class="af-tlb"><button data-tlp="play">${tlPlay ? '⏸' : '▶'} 播放 0–${cookTL.total} 分</button><button data-tlp="${cookTL.cookMin}">炒完</button><button data-tlp="30">30 分</button><button data-tlp="60">60 分</button><span>第 <b>${k}</b> 分鐘${k <= cookTL.cookMin ? '（炒菜中）' : ''}</span></div>` +
        `<div class="af-cm">${c.map((v, i) => `<span class="af-b ${cls(v)}">${ZN[i]} <b>${Math.round(v)}</b><i class="af-ex">最高 ${Math.round(cookTL.peak[i])}・${cookTL.clear[i] === 0 ? '沒超過 35' : cookTL.clear[i] == null ? '90 分還沒散' : cookTL.clear[i] + ' 分散到 35'}</i></span>`).join('')}</div>` +
        `<div class="af-note">PM2.5 μg/m³。產生量：大火快炒 4.5、一般煎炒 1.8、水煮 0.2 mg/min（參考 Xiang 2021 煎炒 2.3–5.1 mg/min；Lin 2019 中式菜餚 0.1–9.2 g/kg 食材）。3D 煙霧濃淡＝該房平均濃度</div></div>`;
    }
    let nbrHtml = '';
    if (nbrMetrics) {
      const nLbl = nbrMetrics.mode === 'down'
        ? (nbrMetrics.downActive ? `樓下 ${nbrMetrics.floor - 1}F` : `${nbrMetrics.floor}F 無樓下住戶`)
        : nbrMetrics.mode === 'side' ? '隔壁戶' : `樓下${nbrMetrics.downActive ? '＋隔壁' : '無・隔壁'}`;
      const totPm = (cookMetrics ? cookMetrics.pmIntake : 15) + nbrMetrics.addPm;
      const windTag = !cookMetrics
        ? `<span class="af-b mid">🌬 ${nbrMetrics.floor}F ${nbrMetrics.vMs.toFixed(1)} m/s（${nbrMetrics.zone}）</span>`
        : '';
      nbrHtml =
        `<div class="af-nbr"><b>🏘 鄰居跨戶影響（${nLbl}・${wInfo.label}）</b>` +
        `<div class="af-cm">${windTag}` +
        `<span class="af-b nbr">進氣影響 <b>+${nbrMetrics.totalPct.toFixed(1)}%</b>（+${Math.round(nbrMetrics.addPm)} μg/m³・共 ${Math.round(totPm)} μg/m³）</span>` +
        `</div></div>`;
    }
    el.innerHTML =
      `<div class="af-hd"><b>💨 新風氣流模擬 (CO₂ ppm)</b><span>穩態估算<i class="af-tgl"> ▾</i></span></div>` +
      issHtml +
      `<div class="af-bar"></div>` +
      `<div class="af-tk"><span>450 潔淨</span><span>700 良好</span><span>950 尚可</span><span>1200 偏悶</span><span>1500+</span></div>` +
      `<div class="af-rm">${lastRooms.map(badge).join('')}</div>` +
      ventHtml +
      tlHtml +
      cookHtml +
      nbrHtml +
      `<div class="af-note">${VENT.cfg.scheme === 'cur' ? `B導氣:${hasB ? '開' : '略'}・D次臥:${hasD ? '開' : '關'}・` : ''}多區氣流網路：各房壓力由風量平衡解出，開關房門、門窗、風扇會即時重算</div>`;
  }

  // 在「🔥 陽台油煙 (icook)」視角顯示半透明樓上／樓下樓板與左右鄰戶實牆輪廓，清楚辨識建築邊界
  function buildEnvGhost() {
    if (!IN || !IN.PT || !airGroup) return;
    const F = (IN && IN.F) ? IN.F : 24;
    envGhost = new T.Group();
    envGhost.visible = !hqHidden && typeof curK !== 'undefined' && curK === 'icook';
    const mSlab = Object.assign(new T.MeshBasicMaterial({ color: 0xb8c4d4, transparent: true, opacity: 0.14, depthWrite: false, side: T.DoubleSide }), { __lin: 1 });
    const mEdge = Object.assign(new T.LineBasicMaterial({ color: 0xcfe0f5, transparent: true, opacity: 0.42 }), { __lin: 1 });
    const mRail = Object.assign(new T.LineBasicMaterial({ color: 0x7ab8e8, transparent: true, opacity: 0.45 }), { __lin: 1 });

    const addBox = (u0, v0, u1, v1, y0, y1, mat = mSlab, em = mEdge) => {
      const [x0, z0] = IN.PT(u0, v0), [x1, z1] = IN.PT(u1, v1);
      const w = Math.max(0.03, Math.abs(x1 - x0)), d = Math.max(0.03, Math.abs(z1 - z0)), h = Math.max(0.03, y1 - y0);
      const geo = new T.BoxGeometry(w, h, d);
      const mesh = new T.Mesh(geo, mat);
      mesh.position.set((x0 + x1) / 2, IN.FY + (y0 + y1) / 2, (z0 + z1) / 2);
      mesh.userData.noShadow = 1;
      mesh.renderOrder = 6;
      envGhost.add(mesh);
      const edges = new T.LineSegments(new T.EdgesGeometry(geo), em);
      edges.position.copy(mesh.position);
      edges.userData.noShadow = 1;
      edges.renderOrder = 6;
      envGhost.add(edges);
    };

    const addTag = (txt, u, v, y) => {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 56;
      const g = cv.getContext('2d');
      g.fillStyle = 'rgba(14,20,30,0.72)'; g.fillRect(4, 4, 248, 48);
      g.strokeStyle = 'rgba(184,212,240,0.65)'; g.lineWidth = 2; g.strokeRect(4, 4, 248, 48);
      g.fillStyle = '#e8f1fb'; g.font = '700 22px "Noto Sans TC",sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 28);
      const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding;
      const sm = new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
      sm.__lin = 1;
      const sp = new T.Sprite(sm);
      const [x, z] = IN.PT(u, v);
      sp.position.set(x, IN.FY + y, z);
      sp.scale.set(1.55, 0.34, 1);
      sp.renderOrder = 10;
      sp.userData.noShadow = 1;
      envGhost.add(sp);
    };

    // 樓上 (F+1)
    if (F < 35) {
      addBox(262, 128, 1015, 400, 2.80, 3.30);
      addBox(405, 128, 812, 260, 3.30, 6.10);
      addBox(812, 148, 1012, 154, 3.30, 4.40, mSlab, mRail);
      addTag(`樓上 ${F + 1}F 陽台底板`, 912, 134, 3.05);
    }
    // 樓下 (F-1)
    if (F > 5) {
      addBox(262, 128, 1015, 400, -0.50, 0.00);
      addBox(405, 128, 812, 260, -3.30, -0.50);
      addBox(812, 148, 1012, 154, -3.30, -2.20, mSlab, mRail);
      addTag(`樓下 ${F - 1}F 外牆`, 640, 120, -1.60);
    }
    // 左右鄰戶實牆
    const yLo = F > 5 ? -3.30 : 0.00;
    const yHi = F < 35 ? 6.10 : 2.80;
    const showSide = NEIGHBOR === 'side' || NEIGHBOR === 'both';
    addBox(110, 128, 262, 400, yLo, yHi);
    addBox(1012, 128, showSide ? 1560 : 1165, showSide ? 175 : 400, yLo, yHi);
    addTag('鄰戶實牆', 1088, 120, 1.55);
    addTag('鄰戶實牆', 186, 120, 1.55);
    // 鄰居排煙口標記
    const addMarker = (u, v, y, col, txt) => {
      const [x, z] = IN.PT(u, v);
      const mk = new T.Mesh(new T.SphereGeometry(0.14, 14, 10), Object.assign(new T.MeshBasicMaterial({ color: col }), { __lin: 1 }));
      mk.position.set(x, IN.FY + y, z);
      mk.userData.noShadow = 1;
      mk.renderOrder = 10;
      envGhost.add(mk);
      addTag(txt, u, v - 10, y + 0.34);
    };
    if ((NEIGHBOR === 'down' || NEIGHBOR === 'both') && F > 5) {
      addMarker(708, 118, -0.74, 0xeb56e0, `🟣 樓下 ${F - 1}F 排煙口`);
    }
    if (showSide) {
      addMarker(1510, 118, 2.56, 0x947aff, '🟣 隔壁排煙口 (7.9m)');
    }

    airGroup.add(envGhost);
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
    try { const ve = ventEnv(); ventR = VENT.run(ve); ventIss = VENT.diagnose ? VENT.diagnose(ve, ventR).issues : []; cookTL = ve.cookE > 0 && VENT.cookTimeline ? VENT.cookTimeline(ve, 15, 90) : null; } catch (e) { ventR = null; ventIss = []; cookTL = null; console.warn('VENT', e); }
    buildHaze();
    const supplyPts = buildFlowField();
    buildHeatMesh();
    buildParticles(supplyPts);
    buildCookParticles();
    buildEnvGhost();
    buildBath();
    updateLegend();
  }

  /* 浴室排風機（點它切換 關／24h／加強）、浴室異味霧（紫）、洗澡後濕度估算 */
  let bathMs = [], showerH = null;
  function buildBath() {
    bathMs = []; showerH = null; if (!airGroup || !ventR) return;
    const mode = VENT.cfg.bath, [gx, gz] = IN.PT(918, 765), y = IN.FY + 2.745;
    const g = new T.Group(), mW = new T.MeshStandardMaterial({ color: 0xf2f2f0, roughness: .5 }), mD = new T.MeshBasicMaterial({ color: 0x3a3d44 });
    const led = new T.MeshBasicMaterial({ color: mode === 'off' ? 0x777777 : mode === 'boost' ? 0x3aa8ff : 0x47d16a });
    g.add(new T.Mesh(new T.BoxGeometry(.3, .02, .3), mW));
    for (let i = -2; i <= 2; i++) { const sl = new T.Mesh(new T.BoxGeometry(.24, .005, .022), mD); sl.position.set(0, -.012, i * .05); g.add(sl) }
    const l = new T.Mesh(new T.BoxGeometry(.04, .006, .012), led); l.position.set(.11, -.013, .13); g.add(l);
    g.position.set(gx, y, gz); g.traverse(o => { o.userData.bathFan = 1 }); airGroup.add(g);
    /* 異味霧：以「浴室開排風時的浴室」＝1 */
    const rel = ventR.bathRel || [];
    VENT.ZONES.forEach((z, i) => {
      const op = i === VENT.idx.B ? Math.min(.42, Math.max(0, rel[i] - .8) * .09) : Math.min(.3, Math.max(0, rel[i] - .1) * .55);
      if (op < .02) return;
      const [x0, z0] = IN.PT(z.u0 + 3, z.v0 + 3), [x1, z1] = IN.PT(z.u1 - 3, z.v1 - 3);
      const m = new T.Mesh(new T.BoxGeometry(Math.abs(x1 - x0), 2.2, Math.abs(z1 - z0)), Object.assign(new T.MeshBasicMaterial({ color: 0x8a5cc8, transparent: true, opacity: op, depthWrite: false }), { __lin: 1 }));
      m.position.set((x0 + x1) / 2, IN.FY + 1.15, (z0 + z1) / 2); m.renderOrder = 3; airGroup.add(m); bathMs.push(m);
    });
    /* 洗澡 10 分鐘（散濕 300 g，另有約 150 g 水留在地板、毛巾、牆面再慢慢蒸發；皆為假設），25°C、平常 RH 60%：
       逐分鐘算浴室濕度；超過飽和的部分凝結到牆面。開門時門口混合以 60 CMH 估 */
    const bi = ventR.net.links.findIndex(k => k.kind === 'bath'), q = bi >= 0 ? Math.max(0, ventR.flows[bi]) : 0;
    const bd = (ventEnv().doors || []).find(d => /^浴室/.test(d.name)), ex = q + (bd && bd.open ? 60 : 5) + 3, V = VENT.ZONES[VENT.idx.B].V || 8.3;
    const Cs = 23, C0 = .6 * Cs; let C = C0, W = 0, pk = C0, dry = null;
    for (let t = 1; t <= 240; t++) {
      if (t === 10) W += 150;
      const G = t <= 10 ? 30 : 0, E = t > 10 ? Math.min(W, .4 * Math.max(0, Cs - C)) : 0; W -= E;
      C += (G + E) / V - ex / 60 / V * (C - C0); if (C > Cs) { W += (C - Cs) * V; C = Cs }
      pk = Math.max(pk, C); if (t > 10 && dry == null && C / Cs < .7) dry = t - 10;
    }
    showerH = { pk: Math.round(pk / Cs * 100), dry, q: Math.round(q) };
  }
  function bathFanCycle() { const nx = ({ off: '24h', '24h': 'boost', boost: 'off' })[VENT.cfg.bath] || '24h'; setVent('bath', nx); if (typeof ventUI === 'function') ventUI(); }

  function hazeOp(pm) { return pm <= 15 ? 0 : Math.min(0.78, 0.42 * Math.log10(pm / 15)); }
  function buildHaze() {
    hazeMs = [];
    if (!cookTL || !airGroup) return;
    const mat = () => Object.assign(new T.MeshBasicMaterial({ color: 0x4a3626, transparent: true, opacity: 0, depthWrite: false }), { __lin: 1 });
    VENT.ZONES.forEach((z, i) => {
      const [x0, z0] = IN.PT(z.u0 + 3, z.v0 + 3), [x1, z1] = IN.PT(z.u1 - 3, z.v1 - 3);
      const m = new T.Mesh(new T.BoxGeometry(Math.abs(x1 - x0), 2.3, Math.abs(z1 - z0)), mat());
      m.position.set((x0 + x1) / 2, IN.FY + 1.2, (z0 + z1) / 2); m.renderOrder = 3; airGroup.add(m); hazeMs[i] = m;
    });
    if (tlMin == null || tlMin > cookTL.total) tlMin = cookTL.cookMin;
    setHaze(tlMin);
  }
  function setHaze(t) {
    if (!cookTL) return;
    const c = cookTL.series[Math.max(0, Math.min(cookTL.total, Math.round(t)))];
    hazeMs.forEach((m, i) => { if (m) { m.material.opacity = hazeOp(c[i]); m.visible = m.material.opacity > 0.01; } });
  }
  function tick(dt) {
    if (tlPlay && cookTL) {
      tlClock += Math.min(0.1, dt); tlMin = Math.min(cookTL.total, tlClock * 6); setHaze(tlMin);   // 90 分鐘播 15 秒
      if (tlMin >= cookTL.total) tlPlay = false;
      tlLeg += dt; if (tlLeg > 0.25 || !tlPlay) { tlLeg = 0; updateLegend(); }
    }
    if (!airGroup || !airGroup.visible || hqHidden) return;
    const sdt = Math.min(0.05, dt);
    if (airPts && airPts.visible && SHOW_PTS) syncBuffers(sdt);
    if (cookPts && cookPts.visible && hasAnyCook()) syncCookBuffers(sdt);
  }

  /* 一鍵套用問題提示的建議組合，記下原狀可復原 */
  let fixUndo = null;
  function snapState() { return { cfg: Object.assign({}, VENT.cfg), hood: HOOD_SPD, makeup: MAKEUP, doors: (typeof RDOORS !== 'undefined' ? RDOORS : []).map(d => [d, !!d.open]) }; }
  function putState(st) {
    for (const k of Object.keys(st.cfg)) if (VENT.cfg[k] !== st.cfg[k]) VENT.set(k, st.cfg[k]);
    HOOD_SPD = st.hood; MAKEUP = st.makeup; try { localStorage.setItem('qiaolian-hood', HOOD_SPD); localStorage.setItem('qiaolian-makeup', MAKEUP); } catch (_) { }
    for (const [d, o] of st.doors) if (!!d.open !== o && typeof togDC === 'function') togDC(d);
  }
  function applyFix(id) {
    const g0 = VENT.cfg.scheme + VENT.cfg.vpos;
    if (id === 'undo') { if (fixUndo) { const st = fixUndo.st; fixUndo = null; putState(st); } }
    else {
      const x = ventIss[+id]; if (!x || !x.fixSet) return; const fs = x.fixSet, before = snapState(), st = snapState();
      Object.assign(st.cfg, fs.c); if (fs.e.hoodSpd) st.hood = fs.e.hoodSpd; if (fs.e.makeup) st.makeup = fs.e.makeup;
      if (fs.e.door) st.doors = st.doors.map(([d, o]) => [d, (d.base || d.name || '') === fs.e.door[0] ? fs.e.door[1] : o]);
      putState(st); fixUndo = { st: before, lab: fs.lab };
    }
    if (typeof rebuildKeep === 'function' && VENT.cfg.scheme + VENT.cfg.vpos !== g0) rebuildKeep();
    if (typeof ventUI === 'function') ventUI(); if (typeof r3ui === 'function') r3ui(); if (typeof drui === 'function') drui();
    rebuildCook();
  }

  function updateVisibility(inInterior) {
    const showUnit = !!inInterior && !hqHidden && isCookVisible();
    const showRoom = showUnit && isRoomVisible();
    if (airPts) airPts.visible = SHOW_PTS && showRoom;
    if (airHeatMesh) airHeatMesh.visible = SHOW_HEAT && showRoom;
    if (cookPts) cookPts.visible = hasAnyCook() && showUnit;
    if (hoodFlowPts) hoodFlowPts.visible = hasAnyCook() && showUnit;
    if (envGhost) envGhost.visible = showUnit && typeof curK !== 'undefined' && curK === 'icook';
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

  function rebuildCook(withGhost = false) {
    if (airGroup) { solve(); return; }
    if (airGroup) {
      if (cookPts) {
        cookPts.geometry.dispose();
        cookPts.material.dispose();
        airGroup.remove(cookPts);
        cookPts = null;
      }
      if (hoodFlowPts) {
        hoodFlowPts.geometry.dispose();
        hoodFlowPts.material.dispose();
        airGroup.remove(hoodFlowPts);
        hoodFlowPts = null;
      }
      buildCookParticles();
      if (withGhost) {
        disposeEnvGhost();
        buildEnvGhost();
      }
    }
    updateLegend();
  }

  function setNeighbor(n) {
    if (!/^(off|down|side|both)$/.test(n)) return;
    NEIGHBOR = n;
    try { localStorage.setItem('qiaolian-nbr', NEIGHBOR); } catch (_) { }
    rebuildCook(true);
  }

  function setCookMode(m) {
    if (!COOK_MODES[m]) return;
    COOK_MODE = m;
    try { localStorage.setItem('qiaolian-cmode', COOK_MODE); } catch (_) { }
    rebuildCook();
  }

  function setHoodSpd(h) {
    if (!HOOD_SPDS[h]) return;
    HOOD_SPD = h;
    try { localStorage.setItem('qiaolian-hood', HOOD_SPD); } catch (_) { }
    rebuildCook();
  }

  function setMakeup(mk) {
    if (mk !== 'closed' && mk !== 'crack') return;
    MAKEUP = mk;
    try { localStorage.setItem('qiaolian-makeup', MAKEUP); } catch (_) { }
    rebuildCook();
  }

  function setCook(on) {
    setCookMode(on ? 'stir' : 'off');
  }

  function setWind(w) {
    if (!WINDS[w]) return;
    WIND = w;
    try { localStorage.setItem('qiaolian-wind', WIND); } catch (_) { }
    rebuildCook();
  }

  function setHqHidden(h) {
    hqHidden = !!h;
    const showUnit = !hqHidden && isCookVisible();
    if (airGroup) airGroup.visible = showUnit;
    if (envGhost) envGhost.visible = showUnit && typeof curK !== 'undefined' && curK === 'icook';
    updateLegend();
  }

  function setLegendExpanded(on) {
    legExpanded = !!on;
    updateLegend();
  }

  function setVent(k, v) {
    VENT.set(k, v);
    if (airGroup) solve(); else updateLegend();
  }

  function scheduleSolve() {
    clearTimeout(solveTimer);
    solveTimer = setTimeout(() => solve(), 50);
  }

  return {
    onRebuild: solve,
    scheduleSolve,
    tick,
    bathFanCycle,
    updateVisibility,
    setPts,
    setHeat,
    setCook,
    setCookMode,
    setHoodSpd,
    setMakeup,
    setNeighbor,
    setWind,
    setHqHidden,
    setLegendExpanded,
    getState: () => ({ pts: SHOW_PTS, heat: SHOW_HEAT, cook: COOK_MODE !== 'off', cookMode: COOK_MODE, hoodSpd: HOOD_SPD, makeup: MAKEUP, neighbor: NEIGHBOR, wind: WIND }),
    getGroup: () => airGroup,
    setVent,
    getVent: () => ventR
  };
})();
