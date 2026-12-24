// 氣流模擬：圖例與問題提示
(() => {
  const { hasAnyCook, COOK_MODES, HOOD_SPDS, aqiInfo, WINDS, isCookVisible } = AIRX;
  Object.assign(AIRX, { updateLegend });
  function updateLegend() {
    const el = document.getElementById('airleg');
    if (!el) return;
    if (!AIRX.legBound) {
      AIRX.legBound = true;
      el.addEventListener('click', e => {
        const fb = e.target.closest && e.target.closest('[data-fix]');
        if (fb) { e.stopPropagation(); AIRX.applyFix(fb.dataset.fix); return; }
        const tb = e.target.closest && e.target.closest('[data-tlp]');
        if (tb && AIRX.cookTL) { const v = tb.dataset.tlp; if (v === 'play') { if (AIRX.tlMin >= AIRX.cookTL.total) AIRX.tlMin = 0; AIRX.tlClock = (AIRX.tlMin || 0) / 6; AIRX.tlPlay = !AIRX.tlPlay; } else { AIRX.tlPlay = false; AIRX.tlMin = +v; AIRX.setHaze(AIRX.tlMin); } updateLegend(); return; }
        AIRX.legExpanded = !AIRX.legExpanded;
        updateLegend();
      });
    }
    const anyCook = hasAnyCook();
    const showCook = AIRX.COOK_MODE !== 'off';
    const active = !!(AIRX.airGroup && IN && IN.P && IN.P.r3 && typeof MEP !== 'undefined' && MEP !== 'off');
    const show = active && (AIRX.SHOW_HEAT || AIRX.SHOW_PTS || anyCook || AIRX.ventIss.length > 0) && isCookVisible() && !AIRX.hqHidden;
    el.hidden = !show;
    if (!show) return;
    const isMin = !AIRX.legExpanded;
    // 問題房間：沒問題時不顯示；有問題時收合列改成紅／黃字摘要，展開後列出每項與建議
    const ZN = VENT.ZONES.map(z => z.name);
    /* 同一房間的問題合併成一張卡，嚴重（紅）的房間排前面；標題寫「幾間房・幾項」 */
    const byZ = []; AIRX.ventIss.forEach(x => { let g = byZ.find(q => q.z === x.z); if (!g) byZ.push(g = { z: x.z, lv: 0, it: [] }); g.it.push(x); g.lv = Math.max(g.lv, x.lv) });
    byZ.forEach(g => g.it.sort((a, b) => b.lv - a.lv)); byZ.sort((a, b) => b.lv - a.lv || b.it.length - a.it.length);
    const issMini = byZ.length ? `<div class="af-iss ${byZ[0].lv > 1 ? 'r' : 'y'}">⚠ ${byZ.slice(0, 2).map(g => `${ZN[g.z]} ${g.it[0].t}${g.it.length > 1 ? ` 等 ${g.it.length} 項` : ''}`).join('・')}${byZ.length > 2 ? `｜共 ${byZ.length} 間` : ''}</div>` : '';
    const undoHtml = AIRX.fixUndo ? `<div class="af-undo"><span>已套用：${AIRX.fixUndo.lab}</span><button type="button" class="af-fix" data-fix="undo">↩ 復原</button></div>` : '';
    const issHtml = undoHtml + (byZ.length ? `<div class="af-isl"><b>⚠ ${byZ.length} 間房有問題・共 ${AIRX.ventIss.length} 項</b>` + byZ.map(g =>
      `<div class="af-it ${g.lv > 1 ? 'r' : 'y'}"><span><b>${ZN[g.z]}</b></span>` + g.it.map(x => `<span>${x.lv > 1 ? '🔴' : '🟡'} ${x.t}</span><i>${x.d}</i>${x.fix ? `<em>💡 ${x.fix}</em>${x.fixSet ? `<button type="button" class="af-fix" data-fix="${AIRX.ventIss.indexOf(x)}">套用這組</button>` : ''}` : ''}`).join('') + `</div>`).join('') +
      `<div class="af-note">門檻：CO₂ 1000 ppm、PM2.5 35＝環境部室內空氣品質標準；浴室連續排風 34 CMH＝ASHRAE 62.2；異味、外來空氣為模型估算。💡＝改一到三個開關重算的最佳結果，「套用」後可復原</div></div>` : '');
    el.classList.toggle('min', isMin);
    if (isMin) {
      let mini = 'CO₂ 估算';
      if (AIRX.ventR) {
        const occ = AIRX.ventR.scene.occ.map(i => AIRX.lastRooms[i]).filter(Boolean);
        const U = VENT.unit();
        mini = occ.map(r => `${r.name} ${r.ppm}`).join('・') + ` ppm｜${U.short}${AIRX.ventR.speed ? ' ' + VENT.spdName(AIRX.ventR.speed) : ''}${AIRX.ventR.auto && AIRX.ventR.speed ? '(自動)' : ''}`;
      }
      if (AIRX.cookTL) {
        const k = Math.round(AIRX.tlMin == null ? AIRX.cookTL.cookMin : AIRX.tlMin), c = AIRX.cookTL.series[k], cl = AIRX.cookTL.clear[0];
        mini = `🔥${k}分 客${Math.round(c[0])} 主${Math.round(c[1])} 書${Math.round(c[3])}${AIRX.tlPlay ? ' ▶' : `・${cl == null ? '>90' : cl}分散`}`;
      } else if (showCook && AIRX.cookMetrics) {
        mini = `🔥 ${AIRX.cookMetrics.floor}F 室內 ${Math.round(AIRX.cookMetrics.pmIndoor)} / 進氣 ${Math.round(AIRX.cookMetrics.pmIntake)} μg/m³` + (AIRX.nbrMetrics ? ' +鄰' : '');
      } else if (AIRX.nbrMetrics) {
        mini = `🏘 ${AIRX.nbrMetrics.floor}F 鄰居進氣 +${Math.round(AIRX.nbrMetrics.addPm)} μg/m³`;
      }
      el.innerHTML = `<div class="af-hd"><b>💨 氣流估算</b><span>${mini}<i class="af-tgl"> ▴</i></span></div>` + issMini;
      return;
    }
    const hasB = typeof MEPB !== 'undefined' && MEPB === 'on';
    const hasD = typeof MEPD !== 'undefined' && MEPD === 'on';
    const isGuide = typeof MEPK !== 'undefined' && MEPK === 'guide';
    const wInfo = WINDS[AIRX.WIND] || WINDS.ne;
    const badge = r => {
      const cls = r.ppm <= 720 ? 'ok' : r.ppm <= 950 ? 'mid' : r.ppm <= 1200 ? 'low' : 'bad';
      const ex = Math.round((r.ext || 0) * 100);
      return `<span class="af-b ${cls}">${r.name} <b>${r.ppm}</b>${AIRX.ventR ? `<i class="af-ex${ex >= 30 ? ' hi' : ''}">外來${ex}%</i>` : ''}</span>`;
    };
    let ventHtml = '';
    if (AIRX.ventR) {
      const R = AIRX.ventR, U = VENT.unit(), X = VENT.idx;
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
        (bathI >= 0 ? `<span class="af-b">🚿 浴室排風 <b>${Math.round(R.flows[bathI])}</b> CMH・排到${VENT.cfg.bout === 'shaft' ? '管道間' : '外牆'}（推估）</span>` : `<span class="af-b">🚿 浴室排風 關</span>`) + (AIRX.showerH ? `<span class="af-b">🛁 洗澡 10 分鐘後浴室濕度 <b>${AIRX.showerH.pk}%</b>，${AIRX.showerH.dry == null ? '4 小時內降不到 70%' : `約 <b>${AIRX.showerH.dry} 分鐘</b>降到 70%`}（估算）</span>` : '') +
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
    if (showCook && AIRX.cookMetrics) {
      const inAqi = aqiInfo(AIRX.cookMetrics.pmIndoor);
      const outAqi = aqiInfo(AIRX.cookMetrics.pmIntake);
      const pCls = (AIRX.cookMetrics.makeup === 'crack' || AIRX.cookMetrics.dP >= -5) ? 'ok' : AIRX.cookMetrics.dP >= -15 ? 'low' : 'bad';
      const zCls = (AIRX.cookMetrics.zone === '靜風' || AIRX.cookMetrics.zone === '上飄帶') ? 'ok' : AIRX.cookMetrics.zone === '2/3停滯帶' ? 'low' : 'mid';
      const cmInfo = COOK_MODES[AIRX.COOK_MODE] || COOK_MODES.stir;
      const hsInfo = HOOD_SPDS[AIRX.HOOD_SPD] || HOOD_SPDS.high;
      cookHtml =
        `<div class="af-cook"><b>🔥 ${cmInfo.label}×${hsInfo.label}（${AIRX.cookMetrics.floor}F ${IN.U}・${wInfo.label}）</b>` +
        `<span class="af-mode">${isGuide ? '🛡 隔板+斜噴' : '原圖'}</span>` +
        `<div class="af-cm">` +
        `<span class="af-b ${zCls}">🌬 ${AIRX.cookMetrics.floor}F 風速 <b>${AIRX.cookMetrics.vMs.toFixed(1)} m/s</b>（${AIRX.cookMetrics.rel5.toFixed(2)}×・${AIRX.cookMetrics.zone}）</span>` +
        `<span class="af-b ${inAqi.cls}">室內逸散 <b>${Math.round(AIRX.cookMetrics.pmIndoor)}</b> μg/m³ (${inAqi.lbl})・CE ${Math.round(AIRX.cookMetrics.ceEff * 100)}%</span>` +
        `<span class="af-b ${outAqi.cls}">進氣吸回 <b>${AIRX.cookMetrics.intake.toFixed(1)}%</b>（${Math.round(AIRX.cookMetrics.pmIntake)} μg/m³・${outAqi.lbl}）</span>` +
        `<span class="af-b ${rCls(AIRX.cookMetrics.stag)}">陽台滯留 <b>${AIRX.cookMetrics.stag.toFixed(1)}%</b></span>` +
        `<span class="af-b ${pCls}">負壓 <b>${AIRX.cookMetrics.dP} Pa</b>（實排 ${AIRX.cookMetrics.qEff} CMH）</span>` +
        `</div></div>`;
    }
    let tlHtml = '';
    if (AIRX.cookTL) {
      const k = Math.round(AIRX.tlMin == null ? AIRX.cookTL.cookMin : AIRX.tlMin), c = AIRX.cookTL.series[k], ZN = VENT.ZONES.map(z => z.name);
      const cls = v => v <= 15.4 ? 'ok' : v <= 35.4 ? 'mid' : v <= 75 ? 'low' : 'bad';
      tlHtml = `<div class="af-tl"><b>🕒 油煙隨時間（炒 ${AIRX.cookTL.cookMin} 分鐘，之後關火關煙機；房內視為均勻混合）</b>` +
        `<div class="af-tlb"><button data-tlp="play">${AIRX.tlPlay ? '⏸' : '▶'} 播放 0–${AIRX.cookTL.total} 分</button><button data-tlp="${AIRX.cookTL.cookMin}">炒完</button><button data-tlp="30">30 分</button><button data-tlp="60">60 分</button><span>第 <b>${k}</b> 分鐘${k <= AIRX.cookTL.cookMin ? '（炒菜中）' : ''}</span></div>` +
        `<div class="af-cm">${c.map((v, i) => `<span class="af-b ${cls(v)}">${ZN[i]} <b>${Math.round(v)}</b><i class="af-ex">最高 ${Math.round(AIRX.cookTL.peak[i])}・${AIRX.cookTL.clear[i] === 0 ? '沒超過 35' : AIRX.cookTL.clear[i] == null ? '90 分還沒散' : AIRX.cookTL.clear[i] + ' 分散到 35'}</i></span>`).join('')}</div>` +
        `<div class="af-note">PM2.5 μg/m³。產生量：大火快炒 4.5、一般煎炒 1.8、水煮 0.2 mg/min（參考 Xiang 2021 煎炒 2.3–5.1 mg/min；Lin 2019 中式菜餚 0.1–9.2 g/kg 食材）。3D 煙霧濃淡＝該房平均濃度</div></div>`;
    }
    let nbrHtml = '';
    if (AIRX.nbrMetrics) {
      const nLbl = AIRX.nbrMetrics.mode === 'down'
        ? (AIRX.nbrMetrics.downActive ? `樓下 ${AIRX.nbrMetrics.floor - 1}F` : `${AIRX.nbrMetrics.floor}F 無樓下住戶`)
        : AIRX.nbrMetrics.mode === 'side' ? '隔壁戶' : `樓下${AIRX.nbrMetrics.downActive ? '＋隔壁' : '無・隔壁'}`;
      const totPm = (AIRX.cookMetrics ? AIRX.cookMetrics.pmIntake : 15) + AIRX.nbrMetrics.addPm;
      const windTag = !AIRX.cookMetrics
        ? `<span class="af-b mid">🌬 ${AIRX.nbrMetrics.floor}F ${AIRX.nbrMetrics.vMs.toFixed(1)} m/s（${AIRX.nbrMetrics.zone}）</span>`
        : '';
      nbrHtml =
        `<div class="af-nbr"><b>🏘 鄰居跨戶影響（${nLbl}・${wInfo.label}）</b>` +
        `<div class="af-cm">${windTag}` +
        `<span class="af-b nbr">進氣影響 <b>+${AIRX.nbrMetrics.totalPct.toFixed(1)}%</b>（+${Math.round(AIRX.nbrMetrics.addPm)} μg/m³・共 ${Math.round(totPm)} μg/m³）</span>` +
        `</div></div>`;
    }
    el.innerHTML =
      `<div class="af-hd"><b>💨 新風氣流模擬 (CO₂ ppm)</b><span>穩態估算<i class="af-tgl"> ▾</i></span></div>` +
      issHtml +
      `<div class="af-bar"></div>` +
      `<div class="af-tk"><span>450 潔淨</span><span>700 良好</span><span>950 尚可</span><span>1200 偏悶</span><span>1500+</span></div>` +
      `<div class="af-rm">${AIRX.lastRooms.map(badge).join('')}</div>` +
      ventHtml +
      tlHtml +
      cookHtml +
      nbrHtml +
      `<div class="af-note">${VENT.cfg.scheme === 'cur' ? `B導氣:${hasB ? '開' : '略'}・D次臥:${hasD ? '開' : '關'}・` : ''}多區氣流網路：各房壓力由風量平衡解出，開關房門、門窗、風扇會即時重算</div>`;
  }

  // 在「🔥 陽台油煙 (icook)」視角顯示半透明樓上／樓下樓板與左右鄰戶實牆輪廓，清楚辨識建築邊界
})();
