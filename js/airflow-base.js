// 氣流模擬共用：設定、烹調／煙機參數、開口位置、清除網格
const AIRX = {};   // 這幾個檔案共用的狀態與函式（會變的值一律經由 AIRX 讀寫）
(() => {
  Object.assign(AIRX, { aqiInfo, termPos, ventDuctPaths, ventEnv, makeSpriteTex, co2Color, disposeEnvGhost, clearMeshes });
  const U0 = 260, V0 = 126, DH = 20, NX = 38, NZ = 42;
  AIRX.SHOW_PTS = true, AIRX.SHOW_HEAT = false, AIRX.COOK_MODE = 'stir', AIRX.HOOD_SPD = 'high', AIRX.MAKEUP = 'closed', AIRX.WIND = 'ne', AIRX.NEIGHBOR = 'off';
  try {
    const p = localStorage.getItem('qiaolian-air'); if (p != null) AIRX.SHOW_PTS = p === '1';
    AIRX.SHOW_HEAT = localStorage.getItem('qiaolian-airh') === '1';
    const cm = localStorage.getItem('qiaolian-cmode');
    if (cm && /^(off|boil|pan|stir)$/.test(cm)) AIRX.COOK_MODE = cm;
    else { const ck = localStorage.getItem('qiaolian-cook'); if (ck === '0') AIRX.COOK_MODE = 'off'; }
    const hs = localStorage.getItem('qiaolian-hood'); if (hs && /^(off|low|mid|high)$/.test(hs)) AIRX.HOOD_SPD = hs;
    const mk = localStorage.getItem('qiaolian-makeup'); if (mk && /^(closed|crack)$/.test(mk)) AIRX.MAKEUP = mk;
    const wd = localStorage.getItem('qiaolian-wind'); if (wd && /^(calm|ne|sw|se|nw)$/.test(wd)) AIRX.WIND = wd;
    const nb = localStorage.getItem('qiaolian-nbr'); if (nb && /^(off|down|side|both)$/.test(nb)) AIRX.NEIGHBOR = nb;
  } catch (_) { }
  const hasAnyCook = () => AIRX.COOK_MODE !== 'off' || AIRX.NEIGHBOR !== 'off';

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

  AIRX.airGroup = null, AIRX.airPts = null, AIRX.airHeatMesh = null, AIRX.cookPts = null, AIRX.hoodFlowPts = null, AIRX.envGhost = null, AIRX.solveTimer = null, AIRX.hqHidden = false;
  AIRX.legExpanded = false, AIRX.legBound = false;
  AIRX.indoor = null, AIRX.vu = null, AIRX.vv = null, AIRX.co2Grid = null, AIRX.lastRooms = [], AIRX.ductPaths = [], AIRX.roomParticles = [], AIRX.ductParticles = [];
  let spriteTex = null; AIRX.posArr = null, AIRX.colArr = null;
  AIRX.cookParticles = [], AIRX.windParticles = [], AIRX.spillParticles = [], AIRX.downParticles = [], AIRX.sideParticles = [], AIRX.suckParticles = [], AIRX.hoodDuctParticles = [], AIRX.cookPosArr = null, AIRX.cookColArr = null, AIRX.hoodFlowPosArr = null, AIRX.hoodFlowColArr = null, AIRX.cookCfg = null, AIRX.cookMetrics = null, AIRX.nbrMetrics = null;
  AIRX.cookField = null;
  AIRX.ventR = null, AIRX.ventIss = [], AIRX.sinkPts = [];
  // 油煙隨時間：各房均勻混合的 PM2.5 時間序列（VENT.cookTimeline），3D 用半透明煙霧盒表示，可播放
  AIRX.cookTL = null, AIRX.hazeMs = [], AIRX.tlMin = null, AIRX.tlPlay = false, AIRX.tlClock = 0, AIRX.tlLeg = 0;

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
    const sc = VENT.cfg.scheme, R = AIRX.ventR, y = 2.5;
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
    const fp = AIRX.floorWindProfile();
    const doors = (typeof RDOORS !== 'undefined' ? RDOORS : []).map(d => ({ name: d.base || d.name || '', open: !!d.open, t: d.c ? d.c.t : 'swing' }));
    const cooking = AIRX.COOK_MODE !== 'off';
    const hs = HOOD_SPDS[AIRX.HOOD_SPD] || HOOD_SPDS.high;
    return { doors, wind: AIRX.WIND, vMs: fp.vMs, F: fp.F, hoodQ: cooking ? hs.qNom : 0, hoodSpd: AIRX.HOOD_SPD, hoodTbl: { off: 0, low: HOOD_SPDS.low.qNom, mid: HOOD_SPDS.mid.qNom, high: HOOD_SPDS.high.qNom, names: { mid: '中', high: '強' } }, cookE: cooking ? (COOK_MODES[AIRX.COOK_MODE] || {}).E || 0 : 0, makeup: AIRX.MAKEUP };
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
    if (!AIRX.envGhost) return;
    AIRX.envGhost.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
    if (AIRX.envGhost.parent) AIRX.envGhost.parent.remove(AIRX.envGhost);
    AIRX.envGhost = null;
  }

  function clearMeshes() {
    if (AIRX.airHeatMesh) {
      if (AIRX.airHeatMesh.material.map) AIRX.airHeatMesh.material.map.dispose();
      AIRX.airHeatMesh.material.dispose();
      AIRX.airHeatMesh.geometry.dispose();
      AIRX.airHeatMesh = null;
    }
    if (AIRX.airPts) {
      AIRX.airPts.geometry.dispose();
      AIRX.airPts.material.dispose();
      AIRX.airPts = null;
    }
    if (AIRX.cookPts) {
      AIRX.cookPts.geometry.dispose();
      AIRX.cookPts.material.dispose();
      AIRX.cookPts = null;
    }
    if (AIRX.hoodFlowPts) {
      AIRX.hoodFlowPts.geometry.dispose();
      AIRX.hoodFlowPts.material.dispose();
      AIRX.hoodFlowPts = null;
    }
    disposeEnvGhost();
    if (AIRX.airGroup && AIRX.airGroup.parent) AIRX.airGroup.parent.remove(AIRX.airGroup);
    AIRX.airGroup = null;
    AIRX.roomParticles = []; AIRX.ductParticles = []; AIRX.posArr = null; AIRX.colArr = null;
    AIRX.cookParticles = []; AIRX.windParticles = []; AIRX.spillParticles = []; AIRX.downParticles = []; AIRX.sideParticles = []; AIRX.suckParticles = []; AIRX.hoodDuctParticles = []; AIRX.cookPosArr = null; AIRX.cookColArr = null; AIRX.hoodFlowPosArr = null; AIRX.hoodFlowColArr = null; AIRX.cookField = null; AIRX.cookCfg = null; AIRX.cookMetrics = null; AIRX.nbrMetrics = null;
  }
  Object.assign(AIRX, { U0, V0, DH, NX, NZ, hasAnyCook, COOK_MODES, HOOD_SPDS, WINDS, clamp, uOf, vOf });
})();
