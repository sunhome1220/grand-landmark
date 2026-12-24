// A2/A3/A7/A8 潔淨新風／廢氣 3D 氣流模擬（2D 位勢流場＋平流擴散示意，非專業 CFD）、換氣死角熱力圖與圖例；共用值與流場在 airflow-*.js
const AIRFLOW = (() => {
  const { hasAnyCook, COOK_MODES, HOOD_SPDS, WINDS, ventEnv, disposeEnvGhost, clearMeshes, buildFlowField, buildHeatMesh, buildParticles, syncBuffers,
    isCookVisible, isRoomVisible, buildCookParticles, syncCookBuffers, updateLegend } = AIRX;
  Object.assign(AIRX, { setHaze, applyFix });
  function buildEnvGhost() {
    if (!IN || !IN.PT || !AIRX.airGroup) return;
    const F = (IN && IN.F) ? IN.F : 24;
    AIRX.envGhost = new T.Group();
    AIRX.envGhost.visible = !AIRX.hqHidden && typeof curK !== 'undefined' && curK === 'icook';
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
      AIRX.envGhost.add(mesh);
      const edges = new T.LineSegments(new T.EdgesGeometry(geo), em);
      edges.position.copy(mesh.position);
      edges.userData.noShadow = 1;
      edges.renderOrder = 6;
      AIRX.envGhost.add(edges);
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
      AIRX.envGhost.add(sp);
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
    const showSide = AIRX.NEIGHBOR === 'side' || AIRX.NEIGHBOR === 'both';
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
      AIRX.envGhost.add(mk);
      addTag(txt, u, v - 10, y + 0.34);
    };
    if ((AIRX.NEIGHBOR === 'down' || AIRX.NEIGHBOR === 'both') && F > 5) {
      addMarker(708, 118, -0.74, 0xeb56e0, `🟣 樓下 ${F - 1}F 排煙口`);
    }
    if (showSide) {
      addMarker(1510, 118, 2.56, 0x947aff, '🟣 隔壁排煙口 (7.9m)');
    }

    AIRX.airGroup.add(AIRX.envGhost);
  }

  function solve() {
    clearMeshes();
    if (!IN || !IN.P || !IN.P.r3 || typeof MEP === 'undefined' || MEP === 'off') {
      updateLegend();
      return;
    }
    AIRX.airGroup = new T.Group();
    AIRX.airGroup.visible = !AIRX.hqHidden && isCookVisible();
    IG.add(AIRX.airGroup);
    try { const ve = ventEnv(); AIRX.ventR = VENT.run(ve); AIRX.ventIss = VENT.diagnose ? VENT.diagnose(ve, AIRX.ventR).issues : []; AIRX.cookTL = ve.cookE > 0 && VENT.cookTimeline ? VENT.cookTimeline(ve, 15, 90) : null; } catch (e) { AIRX.ventR = null; AIRX.ventIss = []; AIRX.cookTL = null; console.warn('VENT', e); }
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
  let bathMs = []; AIRX.showerH = null;
  function buildBath() {
    bathMs = []; AIRX.showerH = null; if (!AIRX.airGroup || !AIRX.ventR) return;
    const mode = VENT.cfg.bath, [gx, gz] = IN.PT(918, 765), y = IN.FY + 2.745;
    const g = new T.Group(), mW = new T.MeshStandardMaterial({ color: 0xf2f2f0, roughness: .5 }), mD = new T.MeshBasicMaterial({ color: 0x3a3d44 });
    const led = new T.MeshBasicMaterial({ color: mode === 'off' ? 0x777777 : mode === 'boost' ? 0x3aa8ff : 0x47d16a });
    g.add(new T.Mesh(new T.BoxGeometry(.3, .02, .3), mW));
    for (let i = -2; i <= 2; i++) { const sl = new T.Mesh(new T.BoxGeometry(.24, .005, .022), mD); sl.position.set(0, -.012, i * .05); g.add(sl) }
    const l = new T.Mesh(new T.BoxGeometry(.04, .006, .012), led); l.position.set(.11, -.013, .13); g.add(l);
    g.position.set(gx, y, gz); g.traverse(o => { o.userData.bathFan = 1 }); AIRX.airGroup.add(g);
    /* 異味霧：以「浴室開排風時的浴室」＝1 */
    const rel = AIRX.ventR.bathRel || [];
    VENT.ZONES.forEach((z, i) => {
      const op = i === VENT.idx.B ? Math.min(.42, Math.max(0, rel[i] - .8) * .09) : Math.min(.3, Math.max(0, rel[i] - .1) * .55);
      if (op < .02) return;
      const [x0, z0] = IN.PT(z.u0 + 3, z.v0 + 3), [x1, z1] = IN.PT(z.u1 - 3, z.v1 - 3);
      const m = new T.Mesh(new T.BoxGeometry(Math.abs(x1 - x0), 2.2, Math.abs(z1 - z0)), Object.assign(new T.MeshBasicMaterial({ color: 0x8a5cc8, transparent: true, opacity: op, depthWrite: false }), { __lin: 1 }));
      m.position.set((x0 + x1) / 2, IN.FY + 1.15, (z0 + z1) / 2); m.renderOrder = 3; AIRX.airGroup.add(m); bathMs.push(m);
    });
    /* 洗澡 10 分鐘（散濕 300 g，另有約 150 g 水留在地板、毛巾、牆面再慢慢蒸發；皆為假設），25°C、平常 RH 60%：
       逐分鐘算浴室濕度；超過飽和的部分凝結到牆面。開門時門口混合以 60 CMH 估 */
    const bi = AIRX.ventR.net.links.findIndex(k => k.kind === 'bath'), q = bi >= 0 ? Math.max(0, AIRX.ventR.flows[bi]) : 0;
    const bd = (ventEnv().doors || []).find(d => /^浴室/.test(d.name)), ex = q + (bd && bd.open ? 60 : 5) + 3, V = VENT.ZONES[VENT.idx.B].V || 8.3;
    const Cs = 23, C0 = .6 * Cs; let C = C0, W = 0, pk = C0, dry = null;
    for (let t = 1; t <= 240; t++) {
      if (t === 10) W += 150;
      const G = t <= 10 ? 30 : 0, E = t > 10 ? Math.min(W, .4 * Math.max(0, Cs - C)) : 0; W -= E;
      C += (G + E) / V - ex / 60 / V * (C - C0); if (C > Cs) { W += (C - Cs) * V; C = Cs }
      pk = Math.max(pk, C); if (t > 10 && dry == null && C / Cs < .7) dry = t - 10;
    }
    AIRX.showerH = { pk: Math.round(pk / Cs * 100), dry, q: Math.round(q) };
  }
  function bathFanCycle() { const nx = ({ off: '24h', '24h': 'boost', boost: 'off' })[VENT.cfg.bath] || '24h'; setVent('bath', nx); if (typeof ventUI === 'function') ventUI(); }

  function hazeOp(pm) { return pm <= 15 ? 0 : Math.min(0.78, 0.42 * Math.log10(pm / 15)); }
  function buildHaze() {
    AIRX.hazeMs = [];
    if (!AIRX.cookTL || !AIRX.airGroup) return;
    const mat = () => Object.assign(new T.MeshBasicMaterial({ color: 0x4a3626, transparent: true, opacity: 0, depthWrite: false }), { __lin: 1 });
    VENT.ZONES.forEach((z, i) => {
      const [x0, z0] = IN.PT(z.u0 + 3, z.v0 + 3), [x1, z1] = IN.PT(z.u1 - 3, z.v1 - 3);
      const m = new T.Mesh(new T.BoxGeometry(Math.abs(x1 - x0), 2.3, Math.abs(z1 - z0)), mat());
      m.position.set((x0 + x1) / 2, IN.FY + 1.2, (z0 + z1) / 2); m.renderOrder = 3; AIRX.airGroup.add(m); AIRX.hazeMs[i] = m;
    });
    if (AIRX.tlMin == null || AIRX.tlMin > AIRX.cookTL.total) AIRX.tlMin = AIRX.cookTL.cookMin;
    setHaze(AIRX.tlMin);
  }
  function setHaze(t) {
    if (!AIRX.cookTL) return;
    const c = AIRX.cookTL.series[Math.max(0, Math.min(AIRX.cookTL.total, Math.round(t)))];
    AIRX.hazeMs.forEach((m, i) => { if (m) { m.material.opacity = hazeOp(c[i]); m.visible = m.material.opacity > 0.01; } });
  }
  function tick(dt) {
    if (AIRX.tlPlay && AIRX.cookTL) {
      AIRX.tlClock += Math.min(0.1, dt); AIRX.tlMin = Math.min(AIRX.cookTL.total, AIRX.tlClock * 6); setHaze(AIRX.tlMin);   // 90 分鐘播 15 秒
      if (AIRX.tlMin >= AIRX.cookTL.total) AIRX.tlPlay = false;
      AIRX.tlLeg += dt; if (AIRX.tlLeg > 0.25 || !AIRX.tlPlay) { AIRX.tlLeg = 0; updateLegend(); }
    }
    if (!AIRX.airGroup || !AIRX.airGroup.visible || AIRX.hqHidden) return;
    const sdt = Math.min(0.05, dt);
    if (AIRX.airPts && AIRX.airPts.visible && AIRX.SHOW_PTS) syncBuffers(sdt);
    if (AIRX.cookPts && AIRX.cookPts.visible && hasAnyCook()) syncCookBuffers(sdt);
  }

  /* 一鍵套用問題提示的建議組合，記下原狀可復原 */
  AIRX.fixUndo = null;
  function snapState() { return { cfg: Object.assign({}, VENT.cfg), hood: AIRX.HOOD_SPD, makeup: AIRX.MAKEUP, doors: (typeof RDOORS !== 'undefined' ? RDOORS : []).map(d => [d, !!d.open]) }; }
  function putState(st) {
    for (const k of Object.keys(st.cfg)) if (VENT.cfg[k] !== st.cfg[k]) VENT.set(k, st.cfg[k]);
    AIRX.HOOD_SPD = st.hood; AIRX.MAKEUP = st.makeup; try { localStorage.setItem('qiaolian-hood', AIRX.HOOD_SPD); localStorage.setItem('qiaolian-makeup', AIRX.MAKEUP); } catch (_) { }
    for (const [d, o] of st.doors) if (!!d.open !== o && typeof togDC === 'function') togDC(d);
  }
  function applyFix(id) {
    const g0 = VENT.cfg.scheme + VENT.cfg.vpos;
    if (id === 'undo') { if (AIRX.fixUndo) { const st = AIRX.fixUndo.st; AIRX.fixUndo = null; putState(st); } }
    else {
      const x = AIRX.ventIss[+id]; if (!x || !x.fixSet) return; const fs = x.fixSet, before = snapState(), st = snapState();
      Object.assign(st.cfg, fs.c); if (fs.e.hoodSpd) st.hood = fs.e.hoodSpd; if (fs.e.makeup) st.makeup = fs.e.makeup;
      if (fs.e.door) st.doors = st.doors.map(([d, o]) => [d, (d.base || d.name || '') === fs.e.door[0] ? fs.e.door[1] : o]);
      putState(st); AIRX.fixUndo = { st: before, lab: fs.lab };
    }
    if (typeof rebuildKeep === 'function' && VENT.cfg.scheme + VENT.cfg.vpos !== g0) rebuildKeep();
    if (typeof ventUI === 'function') ventUI(); if (typeof r3ui === 'function') r3ui(); if (typeof drui === 'function') drui();
    rebuildCook();
  }

  function updateVisibility(inInterior) {
    const showUnit = !!inInterior && !AIRX.hqHidden && isCookVisible();
    const showRoom = showUnit && isRoomVisible();
    if (AIRX.airPts) AIRX.airPts.visible = AIRX.SHOW_PTS && showRoom;
    if (AIRX.airHeatMesh) AIRX.airHeatMesh.visible = AIRX.SHOW_HEAT && showRoom;
    if (AIRX.cookPts) AIRX.cookPts.visible = hasAnyCook() && showUnit;
    if (AIRX.hoodFlowPts) AIRX.hoodFlowPts.visible = hasAnyCook() && showUnit;
    if (AIRX.envGhost) AIRX.envGhost.visible = showUnit && typeof curK !== 'undefined' && curK === 'icook';
    if (AIRX.airGroup) AIRX.airGroup.visible = showUnit;
    updateLegend();
  }

  function setPts(on) {
    AIRX.SHOW_PTS = !!on;
    try { localStorage.setItem('qiaolian-air', AIRX.SHOW_PTS ? '1' : '0'); } catch (_) { }
    if (AIRX.airPts) AIRX.airPts.visible = AIRX.SHOW_PTS && isRoomVisible() && !AIRX.hqHidden;
    updateLegend();
  }

  function setHeat(on) {
    AIRX.SHOW_HEAT = !!on;
    try { localStorage.setItem('qiaolian-airh', AIRX.SHOW_HEAT ? '1' : '0'); } catch (_) { }
    if (AIRX.airHeatMesh) AIRX.airHeatMesh.visible = AIRX.SHOW_HEAT && isRoomVisible() && !AIRX.hqHidden;
    updateLegend();
  }

  function rebuildCook(withGhost = false) {
    if (AIRX.airGroup) { solve(); return; }
    if (AIRX.airGroup) {
      if (AIRX.cookPts) {
        AIRX.cookPts.geometry.dispose();
        AIRX.cookPts.material.dispose();
        AIRX.airGroup.remove(AIRX.cookPts);
        AIRX.cookPts = null;
      }
      if (AIRX.hoodFlowPts) {
        AIRX.hoodFlowPts.geometry.dispose();
        AIRX.hoodFlowPts.material.dispose();
        AIRX.airGroup.remove(AIRX.hoodFlowPts);
        AIRX.hoodFlowPts = null;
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
    AIRX.NEIGHBOR = n;
    try { localStorage.setItem('qiaolian-nbr', AIRX.NEIGHBOR); } catch (_) { }
    rebuildCook(true);
  }

  function setCookMode(m) {
    if (!COOK_MODES[m]) return;
    AIRX.COOK_MODE = m;
    try { localStorage.setItem('qiaolian-cmode', AIRX.COOK_MODE); } catch (_) { }
    rebuildCook();
  }

  function setHoodSpd(h) {
    if (!HOOD_SPDS[h]) return;
    AIRX.HOOD_SPD = h;
    try { localStorage.setItem('qiaolian-hood', AIRX.HOOD_SPD); } catch (_) { }
    rebuildCook();
  }

  function setMakeup(mk) {
    if (mk !== 'closed' && mk !== 'crack') return;
    AIRX.MAKEUP = mk;
    try { localStorage.setItem('qiaolian-makeup', AIRX.MAKEUP); } catch (_) { }
    rebuildCook();
  }

  function setCook(on) {
    setCookMode(on ? 'stir' : 'off');
  }

  function setWind(w) {
    if (!WINDS[w]) return;
    AIRX.WIND = w;
    try { localStorage.setItem('qiaolian-wind', AIRX.WIND); } catch (_) { }
    rebuildCook();
  }

  function setHqHidden(h) {
    AIRX.hqHidden = !!h;
    const showUnit = !AIRX.hqHidden && isCookVisible();
    if (AIRX.airGroup) AIRX.airGroup.visible = showUnit;
    if (AIRX.envGhost) AIRX.envGhost.visible = showUnit && typeof curK !== 'undefined' && curK === 'icook';
    updateLegend();
  }

  function setLegendExpanded(on) {
    AIRX.legExpanded = !!on;
    updateLegend();
  }

  function setVent(k, v) {
    VENT.set(k, v);
    if (AIRX.airGroup) solve(); else updateLegend();
  }

  function scheduleSolve() {
    clearTimeout(AIRX.solveTimer);
    AIRX.solveTimer = setTimeout(() => solve(), 50);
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
    getState: () => ({ pts: AIRX.SHOW_PTS, heat: AIRX.SHOW_HEAT, cook: AIRX.COOK_MODE !== 'off', cookMode: AIRX.COOK_MODE, hoodSpd: AIRX.HOOD_SPD, makeup: AIRX.MAKEUP, neighbor: AIRX.NEIGHBOR, wind: AIRX.WIND }),
    getGroup: () => AIRX.airGroup,
    setVent,
    getVent: () => AIRX.ventR
  };
})();
