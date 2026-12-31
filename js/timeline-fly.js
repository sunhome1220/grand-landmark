/* 時間軸錄影模式的「空拍機」（Sean 2026/12/28：「若連上手把，可以模擬空拍機嗎？就能自由拍自己想要的影片」，手把是 PS5 DualSense）。
   由 js/timeline.js 在 js/timeline-rec.js 之前載入；TREC 每一格呼叫 step()，傳回後鏡頭就是空拍機的位置。
   配置照空拍機常見的「美國手」：左搖桿升降、轉向，右搖桿前後、左右平移；雲台只有俯仰，畫面不會歪。
   瀏覽器把手把排成標準配置（mapping＝standard）時才用，不然搖桿會接錯。速度、加減速是示意，會穿過建築，不會撞到 */
const FLY = (() => {
  const LV = [['平穩', 5, 32], ['一般', 16, 50], ['快速', 45, 70]], RAD = Math.PI / 180;   /* 名稱、每秒公尺、每秒轉幾度 */
  const p = new T.Vector3(), v = new T.Vector3(), w = new T.Vector3(), home = new T.Vector3(), keys = new Set(), wps = []; let y = 0, a = 0, vy = 0, va = 0, ve = 0, hy = 0, ha = 0, lv = 1, was = [], back = null, dy = 0, da = 0, pad = null, odd = false, txt = '';
  const read = () => { pad = null; odd = false; let L = []; try { L = navigator.getGamepads ? [...navigator.getGamepads()] : [] } catch (_) { } for (const g of L) if (g && g.connected) { if (g.mapping === 'standard' && g.axes.length >= 4) { pad = g; break } odd = true } };
  /* 搖桿：中間一小段不動作，推得越多加得越快，小幅度好微調 */
  const ax = n => { const q = pad ? pad.axes[n] || 0 : 0, m = Math.abs(q); return m < .1 ? 0 : Math.sign(q) * Math.min(1, (m - .1) / .88) ** 1.8 }, bt = n => pad && pad.buttons[n] ? pad.buttons[n].value : 0, kk = (m, n) => (keys.has(n) ? 1 : 0) - (keys.has(m) ? 1 : 0), lim = q => Math.max(-1, Math.min(1, q));
  /* 從目前畫面接手 */
  let hudEl = null, hudMin = false, hudMap = null, lastLit = '', lastSt = '';
  function ensureHud() {
    if (hudEl) return hudEl;
    const host = document.querySelector('#tl-mask > i') || TL.ui;
    hudEl = document.createElement('div'); hudEl.id = 'fly-hud'; hudEl.hidden = true;
    hudEl.innerHTML =
      '<div class="fh-top"><button type="button" class="fh-tog" data-fh="tog">🎮 鍵位</button><span class="fh-stat" id="fh-stat"></span></div>' +
      '<div class="fh-c fh-tl">' +
        '<button type="button" class="fh-k" data-fb="b4"><kbd>L1</kbd><span>年代−</span></button>' +
        '<button type="button" class="fh-k" data-fb="b6"><kbd>L2</kbd><span>俯視</span></button>' +
        '<button type="button" class="fh-k" data-fb="b8" data-fa="wp"><kbd>╲│╱</kbd><span>記航點</span></button>' +
        '<button type="button" class="fh-k" data-fb="b17" data-fa="lt"><kbd>觸控</kbd><span>光影</span></button>' +
      '</div>' +
      '<div class="fh-c fh-tr">' +
        '<button type="button" class="fh-k" data-fb="b5"><kbd>R1</kbd><span>年代＋</span></button>' +
        '<button type="button" class="fh-k" data-fb="b7"><kbd>R2</kbd><span>仰視</span></button>' +
        '<button type="button" class="fh-k" data-fb="b9" data-fa="exp"><kbd>≡</kbd><span>轉腳本</span></button>' +
        '<button type="button" class="fh-k" data-fb="b10" data-fa="pop"><kbd>L3</kbd><span>刪航點</span></button>' +
      '</div>' +
      '<div class="fh-c fh-bl">' +
        '<div class="fh-stk"><div class="fh-stick" id="fh-sl"><i></i><b>L</b></div><span>升降 / 轉向</span></div>' +
        '<div class="fh-dp">' +
          '<button type="button" class="fh-d u" data-fb="b12" data-fa="fup" title="焦段拉遠">↑ 焦段＋</button>' +
          '<button type="button" class="fh-d l" data-fb="b14" data-fa="aopen" title="大光圈">← 大光圈</button>' +
          '<button type="button" class="fh-d r" data-fb="b15" data-fa="aclose" title="小光圈">小光圈 →</button>' +
          '<button type="button" class="fh-d d" data-fb="b13" data-fa="fdn" title="焦段變廣">↓ 焦段−</button>' +
        '</div>' +
      '</div>' +
      '<div class="fh-c fh-br">' +
        '<div class="fh-ps">' +
          '<button type="button" class="fh-p tri" data-fb="b3" data-fa="home"><em>△</em><span>起點</span></button>' +
          '<button type="button" class="fh-p sq" data-fb="b2" data-fa="spd"><em>□</em><span>速度</span></button>' +
          '<button type="button" class="fh-p cir" data-fb="b1" data-fa="play"><em>○</em><span>播放</span></button>' +
          '<button type="button" class="fh-p crs" data-fb="b0" data-fa="rec"><em>✕</em><span>錄影</span></button>' +
        '</div>' +
        '<div class="fh-stk r"><div class="fh-stick" id="fh-sr"><i></i><b>R</b></div><span>前後 / 平移</span></div>' +
        '<button type="button" class="fh-k fh-r3" data-fb="b11" data-fa="lvl"><kbd>R3</kbd><span>鏡頭回正</span></button>' +
      '</div>';
    host.appendChild(hudEl);
    hudMap = {};
    hudEl.querySelectorAll('[data-fb]').forEach(el => { hudMap[el.dataset.fb] = el });
    hudEl.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      ev.stopPropagation(); b.blur();
      if (b.dataset.fh === 'tog') { hudMin = !hudMin; hudEl.classList.toggle('min', hudMin); b.textContent = hudMin ? '🎮 顯示鍵位' : '🎮 鍵位'; return }
      const act = b.dataset.fa; if (!act) return;
      if (act === 'wp') addWaypoint();
      else if (act === 'exp') exportWaypoints();
      else if (act === 'pop') popWaypoint();
      else if (act === 'lt') cycleLight();
      else if (act === 'fup') stepFocal(1);
      else if (act === 'fdn') stepFocal(-1);
      else if (act === 'aopen') stepAperture(-1);
      else if (act === 'aclose') stepAperture(1);
      else if (act === 'home') goHome();
      else if (act === 'spd') speed(lv + 1);
      else if (act === 'play') TREC.s.st === 'play' ? TREC.pause() : TREC.play();
      else if (act === 'rec') TREC.rec();
      else if (act === 'lvl') da = -a;
    });
    return hudEl;
  }
  function syncHud() {
    const dr = document.getElementById('tl-rec');
    const vis = !!(TREC.s.open && TREC.s.path === 'K' && (!dr || dr.hidden) && !OUT.offline);
    if (!hudEl && !vis) return;
    ensureHud();
    hudEl.hidden = !vis;
    hudEl.classList.toggle('rec', !!OUT.on);
    hudEl.classList.toggle('min', hudMin);
    if (vis) updateHudLive();
  }
  function updateHudLive() {
    if (!hudEl || hudEl.hidden) return;
    const stat = hudEl.querySelector('#fh-stat');
    if (stat) {
      const ls = typeof LENS !== 'undefined' && LENS.summary() ? '・' + LENS.summary() : '';
      const wt = wps.length ? '・航點 ' + wps.length : '';
      const txtS = LV[lv][0] + '・' + Math.round(p.y) + 'm' + ls + wt;
      if (stat.textContent !== txtS) stat.textContent = txtS;
    }
    const lx = Math.max(-1, Math.min(1, ax(0) + kk('KeyA', 'KeyD')));
    const ly = Math.max(-1, Math.min(1, ax(1) - kk('KeyS', 'KeyW')));
    const rx = Math.max(-1, Math.min(1, ax(2) + kk('ArrowLeft', 'ArrowRight')));
    const ry = Math.max(-1, Math.min(1, ax(3) - kk('ArrowDown', 'ArrowUp')));
    const sk = lx.toFixed(2) + ',' + ly.toFixed(2) + ',' + rx.toFixed(2) + ',' + ry.toFixed(2);
    if (sk !== lastSt) {
      lastSt = sk;
      const sl = hudEl.querySelector('#fh-sl i'), sr = hudEl.querySelector('#fh-sr i');
      if (sl) sl.style.transform = 'translate(' + (lx * 9).toFixed(1) + 'px,' + (ly * 9).toFixed(1) + 'px)';
      if (sr) sr.style.transform = 'translate(' + (rx * 9).toFixed(1) + 'px,' + (ry * 9).toFixed(1) + 'px)';
    }
    const on = [];
    const btOn = n => !!(pad && pad.buttons[n] && (pad.buttons[n].pressed || pad.buttons[n].value > 0.3));
    if (btOn(0) || keys.has('KeyR')) on.push('b0');
    if (btOn(1)) on.push('b1');
    if (btOn(2)) on.push('b2');
    if (btOn(3)) on.push('b3');
    if (btOn(4) || keys.has('KeyZ')) on.push('b4');
    if (btOn(5) || keys.has('KeyX')) on.push('b5');
    if (btOn(6) || keys.has('KeyQ')) on.push('b6');
    if (btOn(7) || keys.has('KeyE')) on.push('b7');
    if (btOn(8)) on.push('b8');
    if (btOn(9)) on.push('b9');
    if (btOn(10)) on.push('b10');
    if (btOn(11)) on.push('b11');
    if (btOn(12)) on.push('b12');
    if (btOn(13)) on.push('b13');
    if (btOn(14)) on.push('b14');
    if (btOn(15)) on.push('b15');
    if (btOn(17)) on.push('b17');
    const lk = on.join(',');
    if (lk !== lastLit) {
      lastLit = lk;
      const set = new Set(on);
      for (const k in hudMap) hudMap[k].classList.toggle('lit', set.has(k));
    }
  }
  function sync(first) { const d = w.copy(ctl.target).sub(cam.position).normalize(); p.copy(cam.position); y = Math.atan2(d.x, -d.z); a = Math.asin(Math.max(-1, Math.min(1, d.y))); v.set(0, 0, 0); vy = va = ve = dy = da = 0; back = null; if (first) { home.copy(p); hy = y; ha = a } syncHud() }
  const speed = n => { lv = (n + LV.length) % LV.length };
  const goHome = () => { let d = (hy - y) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; back = { t: 0, p: p.clone(), y, a, d } };
  const toast = m => { if (window.__share && __share.toast) __share.toast(m) };
  const FOCS = () => (typeof LENS !== 'undefined' ? LENS.PRESETS.map(x => x.mm) : []);
  const APS = () => (typeof LENS !== 'undefined' ? LENS.APERTURES : []);
  function stepFocal(dir) {
    if (typeof LENS === 'undefined') return;
    const list = FOCS(), cur = LENS.st.focal;
    let idx = list.findIndex(m => m === null ? cur === null : cur != null && Math.abs(cur - m) < 0.6);
    if (idx < 0) idx = Math.max(0, list.findIndex(m => m != null && m >= (cur || 24)));
    const next = list[Math.max(0, Math.min(list.length - 1, idx + dir))];
    LENS.setFocal(next, false); toast('焦段：' + (next == null ? '自動' : next + 'mm')); hud();
  }
  function stepAperture(dir) {
    if (typeof LENS === 'undefined') return;
    const list = APS(), cur = LENS.st.aperture;
    let idx = list.findIndex(f => Math.abs(cur - f) < 0.15);
    if (idx < 0) idx = list.length - 1;
    const next = list[Math.max(0, Math.min(list.length - 1, idx + dir))];
    LENS.setAperture(next); toast('光圈：' + (next >= 15.5 ? 'f/16（關閉景深）' : LENS.fmtF(next))); hud();
  }
  function popWaypoint() {
    if (!wps.length) { toast('目前沒有航點可刪除'); return }
    wps.pop(); toast(wps.length ? '已刪除最後航點，剩餘 ' + wps.length + ' 點' : '已清空所有航點'); hud();
  }
  function cycleLight() {
    const ks = ['am', 'dusk', 'night'], nm = { am: '上午 9:00', dusk: '黃昏', night: '夜間' };
    const nx = ks[(ks.indexOf(TREC.s.light) + 1) % ks.length];
    TREC.s.light = nx;
    if (TL.on) { TL.light(nx); TL.flags() }
    else { const b = document.querySelector('#tl-rec [data-k="light"][data-x="' + nx + '"]'); if (b) b.click() }
    TREC.sync(); toast('光影：' + nm[nx]);
  }
  /* 按鈕只在按下的那一刻算一次（PS5 DualSense 完整鍵位） */
  function press() {
    const now = pad ? pad.buttons.map(b => !!b.pressed) : [], hit = n => now[n] && !was[n];
    if (was.length) {
      if (hit(0)) TREC.rec();
      if (hit(1)) TREC.s.st === 'play' ? TREC.pause() : TREC.play();
      if (hit(2)) speed(lv + 1);
      if (hit(3)) goHome();
      if (hit(8)) addWaypoint();
      if (hit(9)) exportWaypoints();
      if (hit(10)) popWaypoint();
      if (hit(11)) da = -a;
      if (hit(12)) stepFocal(1);
      if (hit(13)) stepFocal(-1);
      if (hit(14)) stepAperture(-1);
      if (hit(15)) stepAperture(1);
      if (hit(17)) cycleLight();
    }
    was = now;
  }
  function step(dt) {
    read(); if (OUT.file) { was = pad ? pad.buttons.map(b => b.pressed) : []; hud(); return }   /* 錄好的影片還開著時不理手把，免得沒存就關掉 */
    press(); const S = LV[lv], fw = lim(-ax(3) + kk('ArrowDown', 'ArrowUp')), rt = lim(ax(2) + kk('ArrowLeft', 'ArrowRight')), up = lim(-ax(1) + kk('KeyS', 'KeyW')), tn = lim(ax(0) + kk('KeyA', 'KeyD')), tl = lim(bt(7) - bt(6) + kk('KeyQ', 'KeyE')), er = lim((bt(5) > .5 ? 1 : 0) - (bt(4) > .5 ? 1 : 0) + kk('KeyZ', 'KeyX'));
    if (back && (fw || rt || up || tn)) { back = null; v.set(0, 0, 0) }
    if (back) { back.t = Math.min(1, back.t + dt / 2.5); const k = back.t ** 3 * (back.t * (back.t * 6 - 15) + 10); p.lerpVectors(back.p, home, k); y = back.y + back.d * k; a = back.a + (ha - back.a) * k; v.set(0, 0, 0); if (back.t >= 1) back = null }
    else {
      w.set(Math.sin(y) * fw + Math.cos(y) * rt, 0, -Math.cos(y) * fw + Math.sin(y) * rt); if (w.length() > 1) w.normalize(); w.multiplyScalar(S[1]); w.y = up * S[1] * .6; v.lerp(w, 1 - Math.exp(-dt / .55)); p.addScaledVector(v, dt);
      vy += (tn * S[2] * RAD - vy) * (1 - Math.exp(-dt / .25)); va += (tl * 34 * RAD - va) * (1 - Math.exp(-dt / .25)); const g = 1 - Math.exp(-dt * 7); y += vy * dt + dy * g; a += va * dt + da * g; dy -= dy * g; da -= da * g; a = Math.max(-1.55, Math.min(.6, a))
    }
    /* 高度 2–1500 公尺、離場景中心 5 公里內 */
    if (p.y < 2) { p.y = 2; if (v.y < 0) v.y = 0 } if (p.y > 1500) { p.y = 1500; if (v.y > 0) v.y = 0 } p.x = Math.max(TL.G.OX - 5000, Math.min(TL.G.OX + 5000, p.x)); p.z = Math.max(TL.G.OZ - 5000, Math.min(TL.G.OZ + 5000, p.z));
    ve += (er * .32 - ve) * (1 - Math.exp(-dt / .3)); if (Math.abs(ve) > 1e-3) { const s = TL.st; s.tw = null; TREC.s.seek = null; s.e = Math.max(0, Math.min(5, s.e + ve * dt)) }
    const c = Math.cos(a); cam.position.copy(p); ctl.target.set(p.x + Math.sin(y) * c * 60, p.y + Math.sin(a) * 60, p.z - Math.cos(y) * c * 60); cam.lookAt(ctl.target); hud(); syncHud()
  }
  function addWaypoint() {
    const r = n => Math.round(n * 10) / 10;
    const focal = typeof LENS !== 'undefined' && LENS.st.focal != null ? Math.round(LENS.st.focal) : null;
    const aperture = typeof LENS !== 'undefined' ? LENS.st.aperture : 16;
    wps.push({ pos: [r(p.x), r(p.y), r(p.z)], look: [r(ctl.target.x), r(ctl.target.y), r(ctl.target.z)], year: Math.round(TL.year()), fov: Math.round(cam.fov), focal, aperture });
    toast('已記下第 ' + wps.length + ' 個航點（Options／Shift+G 轉導演腳本）');
    hud();
  }
  function exportWaypoints() {
    if (wps.length < 2) { toast('至少需要 2 個航點才能轉成導演腳本'); return null }
    const sec = Math.max(4, wps.length * 3);
    const w0 = wps[0], w1 = wps[wps.length - 1];
    const seg = {
      name: '航點飛行', sec, move: 'waypoints', ease: 'smooth', bank: 0.35,
      points: wps.map(q => q.pos), look: 'forward',
      year: [w0.year, w1.year],
      fov: [w0.fov, w1.fov]
    };
    if (w0.focal != null || w1.focal != null) { const f0 = w0.focal != null ? w0.focal : 24, f1 = w1.focal != null ? w1.focal : f0; seg.focal = f0 === f1 ? f0 : [f0, f1] }
    if ((w0.aperture || 16) < 15.5 || (w1.aperture || 16) < 15.5) seg.aperture = Math.abs((w0.aperture || 16) - (w1.aperture || 16)) < 0.1 ? w0.aperture : [w0.aperture, w1.aperture];
    const script = {
      name: '空拍機航點腳本', file: 'drone-path', aspect: TREC.s.mask === '16' ? '16:9' : '9:16', fps: 30, resolution: 1080,
      scene: wps.some(q => q.year < 1990) ? 'timeline' : 'main',
      segments: [seg]
    };
    const valid = DIRECTOR.validate(script);
    SHOT.use(valid, '');
    SHOT.draw();
    TREC.pick('D0');
    wps.length = 0;
    if (window.__share) __share.toast('已將航點轉成導演腳本，按播放預覽或逐格匯出 MP4');
    return valid;
  }
  function hud() { const wpTag = wps.length ? '・航點 ' + wps.length : '', ls = typeof LENS !== 'undefined' ? LENS.summary() : '', ltTag = ls ? '・' + ls : ''; const t = (pad ? '🎮 手把已連上' : odd ? '這個瀏覽器認不出手把，請改用 Chrome 或 Edge' : '🎮 還沒收到手把，接上後按任一顆鍵') + (odd && !pad ? '' : '・' + LV[lv][0] + '・高 ' + Math.round(p.y) + ' m' + ltTag + wpTag); if (t !== txt) { txt = t; const e = document.getElementById('tr-fly'); if (e) e.textContent = t } }
  const HELP = [['左搖桿', '升降、左右轉', 'W S A D'], ['右搖桿', '前後、左右平移', '方向鍵'], ['L2 R2', '鏡頭往下、往上', 'Q E'], ['L1 R1', '回到過去、走向未來', 'Z X'], ['十字 ↑↓', '切換鏡頭焦段（遠／廣）', '[ ]'], ['十字 ←→', '調整景深光圈（開／縮）', '- ='], ['Create', '記下航點（含焦段光圈）', 'G'], ['L3', '刪除最後一個航點', 'Backspace'], ['Options', '航點轉成導演腳本', 'Shift+G'], ['觸控板', '切換光影（上午／黃昏／夜）', '—'], ['✕', '開始、結束錄影', 'R'], ['○', '年代播放、暫停', '空白鍵'], ['□', '速度：平穩、一般、快速', 'F'], ['△', '飛回起點', 'H'], ['R3', '鏡頭回正', 'C']];
  const help = () => `<table><tr><th>PS5 手把</th><th>動作</th><th>鍵盤</th></tr>${HELP.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table><div class="tr-wp"><button type="button" data-wp="add">＋ 記下航點</button><button type="button" data-wp="go">轉成導演腳本</button><button type="button" data-wp="clr">清空航點</button></div>`;
  const on = () => TREC.s.open && TREC.s.path === 'K' && !OUT.file, MOVE = /^(Key[WASDQEZX]|Arrow(Up|Down|Left|Right))$/;
  addEventListener('keydown', e => { if (!on() || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return; if (MOVE.test(e.code)) { keys.add(e.code); e.preventDefault() } else if (!e.repeat) { if (e.code === 'KeyR') TREC.rec(); else if (e.code === 'KeyF') speed(lv + 1); else if (e.code === 'KeyH') goHome(); else if (e.code === 'KeyC') da = -a; else if (e.code === 'KeyG') e.shiftKey ? exportWaypoints() : addWaypoint(); else if (e.code === 'BracketLeft') stepFocal(-1); else if (e.code === 'BracketRight') stepFocal(1); else if (e.code === 'Minus') stepAperture(-1); else if (e.code === 'Equal') stepAperture(1); else if (e.code === 'Backspace') { e.preventDefault(); popWaypoint() } } });
  document.addEventListener('click', e => { const b = e.target.closest('[data-wp]'); if (!b) return; if (b.dataset.wp === 'add') addWaypoint(); else if (b.dataset.wp === 'go') exportWaypoints(); else if (b.dataset.wp === 'clr') { wps.length = 0; hud() } });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  addEventListener('gamepadconnected', () => { if (TL.st.on && !on() && window.__share) __share.toast(TREC.s.open ? '手把已連上：按「設定」，運鏡選「空拍機」' : '手把已連上：按「⋯ 更多」→「🎬 錄影」→「設定」，運鏡選「空拍機」') });
  return { step, sync, syncHud, help, addWaypoint, exportWaypoints, clearWaypoints: () => { wps.length = 0; hud() }, look(dx, dz) { dy -= dx * .0035; da += dz * .003 }, stop() { keys.clear(); was = [] }, get waypoints() { return wps.slice() }, get moving() { return !!back || v.lengthSq() > 1e-4 || Math.abs(vy) + Math.abs(va) + Math.abs(dy) + Math.abs(da) > 1e-4 || Math.abs(ve) > 1e-3 || keys.size > 0 || !!(pad && (pad.axes.some(q => Math.abs(q) > .1) || pad.buttons.some(b => b.pressed))) }, get pose() { return { x: p.x, y: p.y, z: p.z, yaw: y, tilt: a, speed: v.length(), lv } } }
})();
