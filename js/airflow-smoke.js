// 氣流模擬：油煙粒子的建立與逐格更新
(() => {
  const { hasAnyCook, COOK_MODES, clamp, makeSpriteTex, velAt, isIndoorUV, isCookVisible, windVecUV, isSolid3D, solveCooking, cookVelAt, respawnCook,
    respawnWind, respawnSpill, respawnDown, respawnSide, respawnSuck } = AIRX;
  Object.assign(AIRX, { buildCookParticles, syncCookBuffers });
  function buildCookParticles() {
    solveCooking();
    AIRX.cookParticles = [];
    AIRX.windParticles = [];
    AIRX.spillParticles = [];
    AIRX.downParticles = [];
    AIRX.sideParticles = [];
    AIRX.suckParticles = [];
    AIRX.hoodDuctParticles = [];
    if (!hasAnyCook() || !AIRX.cookCfg) return;
    for (let i = 0; i < 180; i++) {
      const p = { u: 0, v: 0, y: 2.5, age: 0, life: 4 };
      respawnCook(p, true);
      AIRX.cookParticles.push(p);
    }
    for (let i = 0; i < 60; i++) {
      const p = { u: 0, v: 0, y: 2.2, age: 0, life: 3 };
      respawnWind(p, true);
      AIRX.windParticles.push(p);
    }
    for (let i = 0; i < 110; i++) {
      const p = { u: 565, v: 255, y: 1.0, age: 0, life: 4.5 };
      respawnSpill(p, true);
      AIRX.spillParticles.push(p);
    }
    for (let i = 0; i < 120; i++) {
      const p = { u: 708, v: 118, y: -0.74, age: 0, life: 4.5 };
      respawnDown(p, true);
      AIRX.downParticles.push(p);
    }
    for (let i = 0; i < 120; i++) {
      const p = { u: 1510, v: 118, y: 2.56, age: 0, life: 5.5 };
      respawnSide(p, true);
      AIRX.sideParticles.push(p);
    }
    for (let i = 0; i < 90; i++) {
      const p = { ou: 0, ov: 0, ph: 0, t: 0 };
      respawnSuck(p, true);
      AIRX.suckParticles.push(p);
    }
    for (let i = 0; i < 70; i++) {
      AIRX.hoodDuctParticles.push({ t: i / 70 });
    }
    const total = AIRX.cookParticles.length + AIRX.windParticles.length + AIRX.spillParticles.length + AIRX.downParticles.length + AIRX.sideParticles.length;
    AIRX.cookPosArr = new Float32Array(total * 3);
    AIRX.cookColArr = new Float32Array(total * 3);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(AIRX.cookPosArr, 3));
    geo.setAttribute('color', new T.BufferAttribute(AIRX.cookColArr, 3));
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
    AIRX.cookPts = new T.Points(geo, mat);
    AIRX.cookPts.frustumCulled = false;
    AIRX.cookPts.renderOrder = 10;
    AIRX.cookPts.userData.noShadow = 1;
    AIRX.cookPts.visible = hasAnyCook() && isCookVisible();
    AIRX.airGroup.add(AIRX.cookPts);

    const hoodTotal = AIRX.suckParticles.length + AIRX.hoodDuctParticles.length;
    AIRX.hoodFlowPosArr = new Float32Array(hoodTotal * 3);
    AIRX.hoodFlowColArr = new Float32Array(hoodTotal * 3);
    const hGeo = new T.BufferGeometry();
    hGeo.setAttribute('position', new T.BufferAttribute(AIRX.hoodFlowPosArr, 3));
    hGeo.setAttribute('color', new T.BufferAttribute(AIRX.hoodFlowColArr, 3));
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
    AIRX.hoodFlowPts = new T.Points(hGeo, hMat);
    AIRX.hoodFlowPts.frustumCulled = false;
    AIRX.hoodFlowPts.renderOrder = 12;
    AIRX.hoodFlowPts.userData.noShadow = 1;
    AIRX.hoodFlowPts.visible = hasAnyCook() && isCookVisible();
    AIRX.airGroup.add(AIRX.hoodFlowPts);

    syncCookBuffers(0.016);
  }

  function syncCookBuffers(dt) {
    if (!AIRX.cookPts || !AIRX.cookPosArr || !AIRX.cookColArr || !AIRX.cookCfg || !AIRX.cookField || !IN || !IN.PT) return;
    const { U0: CU0, V0: CV0, DH: CDH, NX: CNX, NZ: CNZ } = AIRX.cookField;
    const cm = COOK_MODES[AIRX.COOK_MODE] || COOK_MODES.stir;
    const hasExhaust = AIRX.COOK_MODE !== 'off' && AIRX.cookCfg.qEff > 0;
    const hasBaf = !!AIRX.cookCfg.baffle;
    const downOn = !!(AIRX.nbrMetrics && AIRX.nbrMetrics.downActive);
    const sideOn = !!(AIRX.nbrMetrics && AIRX.nbrMetrics.sideActive);
    let k = 0;
    // 1. 自家室外熱油煙／蒸氣粒子
    for (let i = 0; i < AIRX.cookParticles.length; i++) {
      const p = AIRX.cookParticles[i];
      if (!hasExhaust) {
        AIRX.cookPosArr[k * 3] = 0; AIRX.cookPosArr[k * 3 + 1] = -999; AIRX.cookPosArr[k * 3 + 2] = 0;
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
        const ny = clamp(p.y + (cm.buoy + (AIRX.cookCfg.isGuide ? 0.16 : 0) + (AIRX.cookCfg.vyWash || 0)) * dt, -1.8, 5.4);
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
        AIRX.cookPosArr[k * 3] = x;
        AIRX.cookPosArr[k * 3 + 1] = IN.FY + clamp(p.y, -1.8, 5.4);
        AIRX.cookPosArr[k * 3 + 2] = z;
        AIRX.cookColArr[k * 3] = cm.col[0] * (1 - f * 0.22);
        AIRX.cookColArr[k * 3 + 1] = cm.col[1] * (1 - f * 0.28);
        AIRX.cookColArr[k * 3 + 2] = cm.col[2] + f * 0.10;
      }
      k++;
    }
    // 2. 室外環境風流指示粒子（淡青色）
    const [wx, wz] = windVecUV();
    for (let i = 0; i < AIRX.windParticles.length; i++) {
      const p = AIRX.windParticles[i];
      p.age += dt;
      if (Math.hypot(wx, wz) < 0.2) {
        AIRX.cookPosArr[k * 3] = 0; AIRX.cookPosArr[k * 3 + 1] = -999; AIRX.cookPosArr[k * 3 + 2] = 0;
      } else {
        const nu = p.u + wx * 46 * dt;
        const nv = p.v + wz * 46 * dt;
        const ny = clamp(p.y + (AIRX.cookCfg.vyWash || 0) * 0.65 * dt, -1.2, 5.0);
        if (!isSolid3D(nu, nv, ny, hasBaf)) {
          p.u = nu; p.v = nv; p.y = ny;
        } else {
          const outV = p.v - 22 * dt;
          if (!isSolid3D(nu, outV, ny, hasBaf)) { p.u = nu; p.v = outV; p.y = ny; }
          else respawnWind(p, false);
        }
        if (p.age > p.life || p.u < 210 || p.u > 1130 || p.v < -130 || p.v > 125) respawnWind(p, false);
        const [x, z] = IN.PT(p.u, p.v);
        AIRX.cookPosArr[k * 3] = x;
        AIRX.cookPosArr[k * 3 + 1] = IN.FY + p.y;
        AIRX.cookPosArr[k * 3 + 2] = z;
      }
      AIRX.cookColArr[k * 3] = 0.56;
      AIRX.cookColArr[k * 3 + 1] = 0.90;
      AIRX.cookColArr[k * 3 + 2] = 0.98;
      k++;
    }
    // 3. 自家室內逸散油煙粒子（未被集煙罩捕集，往客餐廳飄散並避開新風紅管口）
    const eSpill = AIRX.cookMetrics ? AIRX.cookMetrics.eSpill : 0;
    const activeSpill = AIRX.COOK_MODE !== 'off' && cm.E > 0 ? Math.round(AIRX.spillParticles.length * clamp(eSpill / 4.2, 0.04, 1)) : 0;
    for (let i = 0; i < AIRX.spillParticles.length; i++) {
      const p = AIRX.spillParticles[i];
      if (i >= activeSpill) {
        AIRX.cookPosArr[k * 3] = 0; AIRX.cookPosArr[k * 3 + 1] = -999; AIRX.cookPosArr[k * 3 + 2] = 0;
      } else {
        p.age += dt;
        const [ivx, ivz] = AIRX.vu && AIRX.vv ? velAt(p.u, p.v) : [0, 0];
        let nu = p.u + (ivx * 22 + 8) * dt + (Math.random() - 0.5) * 26 * dt;
        let nv = p.v + (Math.max(0, ivz) * 28 + 34) * dt + (Math.random() - 0.5) * 20 * dt;
        if (Math.hypot(nu - 665, nv - 315) < 36) nv += 28 * dt;
        if (AIRX.indoor && isIndoorUV(nu, nv)) { p.u = nu; p.v = nv; }
        p.y = Math.min(2.28, p.y + (cm.buoy * 0.35) * dt);
        if (p.age > p.life || p.u > 820 || p.v > 930) respawnSpill(p, false);
        const f = clamp(p.age / p.life, 0, 1);
        const [x, z] = IN.PT(p.u, p.v);
        AIRX.cookPosArr[k * 3] = x;
        AIRX.cookPosArr[k * 3 + 1] = IN.FY + clamp(p.y, 1.25, 2.30);
        AIRX.cookPosArr[k * 3 + 2] = z;
        AIRX.cookColArr[k * 3] = cm.col[0] * 0.82 * (1 - f * 0.14);
        AIRX.cookColArr[k * 3 + 1] = cm.col[1] * 0.82 * (1 - f * 0.22);
        AIRX.cookColArr[k * 3 + 2] = cm.col[2] * 0.82 + f * 0.10;
      }
      k++;
    }
    // 4. 樓下 (F-1) 開伙跨戶煙流（紫紅）
    for (let i = 0; i < AIRX.downParticles.length; i++) {
      const p = AIRX.downParticles[i];
      if (!downOn) {
        AIRX.cookPosArr[k * 3] = 0; AIRX.cookPosArr[k * 3 + 1] = -999; AIRX.cookPosArr[k * 3 + 2] = 0;
      } else {
        p.age += dt;
        const jet = Math.max(0, 1 - Math.abs(p.v - 118) / 140) * 2.4;
        const nu = p.u + wx * 28 * dt + (Math.random() - 0.5) * 16 * dt;
        const nv = p.v + (wz * 0.85 - jet) * 24 * dt + (Math.random() - 0.5) * 14 * dt;
        if (!isSolid3D(nu, nv, p.y, hasBaf)) { p.u = nu; p.v = nv; }
        else if (!isSolid3D(nu, p.v, p.y, hasBaf)) p.u = nu;
        else { const outV = p.v - 24 * dt; if (!isSolid3D(p.u, outV, p.y, hasBaf)) p.v = outV; }
        const ny = clamp(p.y + (0.42 + (AIRX.cookCfg.vyWash || 0)) * dt, -1.8, 5.4);
        if (!isSolid3D(p.u, p.v, ny, hasBaf)) p.y = ny;
        else { const outV = p.v - 24 * dt; if (!isSolid3D(p.u, outV, p.y, hasBaf)) p.v = outV; }
        if (p.age > p.life || p.u < CU0 - 40 || p.u > CU0 + CNX * CDH + 40 || p.v < CV0 - 50 || p.v > 410) respawnDown(p, false);
        const f = clamp(p.age / p.life, 0, 1);
        const [x, z] = IN.PT(p.u, p.v);
        AIRX.cookPosArr[k * 3] = x;
        AIRX.cookPosArr[k * 3 + 1] = IN.FY + p.y;
        AIRX.cookPosArr[k * 3 + 2] = z;
        AIRX.cookColArr[k * 3] = 0.92 - f * 0.16;
        AIRX.cookColArr[k * 3 + 1] = 0.34 + f * 0.12;
        AIRX.cookColArr[k * 3 + 2] = 0.88 - f * 0.10;
      }
      k++;
    }
    // 5. 隔壁 (A8/A7) 開伙跨戶煙流（靛藍紫）
    for (let i = 0; i < AIRX.sideParticles.length; i++) {
      const p = AIRX.sideParticles[i];
      if (!sideOn) {
        AIRX.cookPosArr[k * 3] = 0; AIRX.cookPosArr[k * 3 + 1] = -999; AIRX.cookPosArr[k * 3 + 2] = 0;
      } else {
        p.age += dt;
        const jet = Math.max(0, 1 - Math.abs(p.v - 118) / 140) * 2.2;
        const [fu, fv] = p.u > 1150 ? [wx, wz - jet] : cookVelAt(p.u, p.v);
        const nu = p.u + fu * 28 * dt + (Math.random() - 0.5) * 16 * dt;
        const nv = p.v + fv * 26 * dt + (Math.random() - 0.5) * 14 * dt;
        if (!isSolid3D(nu, nv, p.y, hasBaf)) { p.u = nu; p.v = nv; }
        else if (!isSolid3D(nu, p.v, p.y, hasBaf)) p.u = nu;
        else { const outV = p.v - 22 * dt; if (!isSolid3D(p.u, outV, p.y, hasBaf)) p.v = outV; }
        const ny = clamp(p.y + (0.30 + (AIRX.cookCfg.vyWash || 0)) * dt, -1.5, 5.4);
        if (!isSolid3D(p.u, p.v, ny, hasBaf)) p.y = ny;
        else { const outV = p.v - 22 * dt; if (!isSolid3D(p.u, outV, p.y, hasBaf)) p.v = outV; }
        if (p.age > p.life || p.u < 200 || p.u > 1650 || p.v < -140 || p.v > 410) respawnSide(p, false);
        const f = clamp(p.age / p.life, 0, 1);
        const [x, z] = IN.PT(p.u, p.v);
        AIRX.cookPosArr[k * 3] = x;
        AIRX.cookPosArr[k * 3 + 1] = IN.FY + p.y;
        AIRX.cookPosArr[k * 3 + 2] = z;
        AIRX.cookColArr[k * 3] = 0.58 - f * 0.08;
        AIRX.cookColArr[k * 3 + 1] = 0.48 + f * 0.14;
        AIRX.cookColArr[k * 3 + 2] = 1.0 - f * 0.08;
      }
      k++;
    }
    AIRX.cookPts.geometry.attributes.position.needsUpdate = true;
    AIRX.cookPts.geometry.attributes.color.needsUpdate = true;

    if (AIRX.hoodFlowPts && AIRX.hoodFlowPosArr && AIRX.hoodFlowColArr) {
      let hk = 0;
      const hCol = AIRX.COOK_MODE === 'boil' ? [0.85, 0.96, 1.0] : [1.0, 0.72, 0.22];
      // 6. 爐台 → 抽油煙機集煙罩吸入煙流（漏斗狀上吸）
      const suckActive = AIRX.COOK_MODE !== 'off' && hasExhaust
        ? Math.round(AIRX.suckParticles.length * clamp(AIRX.cookMetrics ? AIRX.cookMetrics.ceEff : 0.7, 0.28, 1))
        : 0;
      for (let i = 0; i < AIRX.suckParticles.length; i++) {
        const p = AIRX.suckParticles[i];
        if (i >= suckActive) {
          AIRX.hoodFlowPosArr[hk * 3] = 0; AIRX.hoodFlowPosArr[hk * 3 + 1] = -999; AIRX.hoodFlowPosArr[hk * 3 + 2] = 0;
        } else {
          p.t += dt * (0.55 + 1.35 * (AIRX.cookCfg.qEff / 850));
          if (p.t >= 1) respawnSuck(p, false);
          const shrink = Math.pow(1 - p.t, 1.35);
          const sw = Math.sin(p.t * 5 + p.ph) * 4 * shrink;
          const u = 565 + p.ou * shrink + sw;
          const v = 255 + p.ov * shrink + sw * 0.6;
          const y = 0.94 + p.t * 0.70;
          const [x, z] = IN.PT(u, v);
          AIRX.hoodFlowPosArr[hk * 3] = x;
          AIRX.hoodFlowPosArr[hk * 3 + 1] = IN.FY + y;
          AIRX.hoodFlowPosArr[hk * 3 + 2] = z;
          AIRX.hoodFlowColArr[hk * 3] = hCol[0];
          AIRX.hoodFlowColArr[hk * 3 + 1] = hCol[1];
          AIRX.hoodFlowColArr[hk * 3 + 2] = hCol[2];
        }
        hk++;
      }
      // 7. 排煙黑管內輸送粒子（集煙罩 → 轉彎 → 外牆出口）
      const showHoodDuct = AIRX.COOK_MODE !== 'off' && hasExhaust && (typeof MEP === 'undefined' || MEP === 'xray');
      const hoodPts = AIRX.cookCfg.isGuide
        ? [[565, 255, 1.64], [565, 255, 2.56], [708, 255, 2.56], [708, 122, 2.56], [682, 89, 2.70]]
        : [[565, 255, 1.64], [565, 255, 2.56], [708, 255, 2.56], [708, 122, 2.56]];
      const hoodSeg = [0];
      for (let s = 1; s < hoodPts.length; s++) {
        const a = hoodPts[s - 1], b = hoodPts[s];
        hoodSeg.push(hoodSeg[s - 1] + Math.hypot((b[0] - a[0]) * 0.0098, (b[1] - a[1]) * 0.0098, b[2] - a[2]));
      }
      const hoodLen = hoodSeg[hoodSeg.length - 1] || 1;
      for (let i = 0; i < AIRX.hoodDuctParticles.length; i++) {
        const p = AIRX.hoodDuctParticles[i];
        if (!showHoodDuct) {
          AIRX.hoodFlowPosArr[hk * 3] = 0; AIRX.hoodFlowPosArr[hk * 3 + 1] = -999; AIRX.hoodFlowPosArr[hk * 3 + 2] = 0;
        } else {
          p.t = (p.t + dt * (0.24 + 0.52 * (AIRX.cookCfg.qEff / 850))) % 1;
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
          AIRX.hoodFlowPosArr[hk * 3] = x;
          AIRX.hoodFlowPosArr[hk * 3 + 1] = IN.FY + y;
          AIRX.hoodFlowPosArr[hk * 3 + 2] = z;
          AIRX.hoodFlowColArr[hk * 3] = hCol[0];
          AIRX.hoodFlowColArr[hk * 3 + 1] = hCol[1];
          AIRX.hoodFlowColArr[hk * 3 + 2] = hCol[2];
        }
        hk++;
      }
      AIRX.hoodFlowPts.geometry.attributes.position.needsUpdate = true;
      AIRX.hoodFlowPts.geometry.attributes.color.needsUpdate = true;
    }
  }
})();
