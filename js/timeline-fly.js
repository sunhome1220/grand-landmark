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
  function sync(first) { const d = w.copy(ctl.target).sub(cam.position).normalize(); p.copy(cam.position); y = Math.atan2(d.x, -d.z); a = Math.asin(Math.max(-1, Math.min(1, d.y))); v.set(0, 0, 0); vy = va = ve = dy = da = 0; back = null; if (first) { home.copy(p); hy = y; ha = a } }
  const speed = n => { lv = (n + LV.length) % LV.length };
  const goHome = () => { let d = (hy - y) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; back = { t: 0, p: p.clone(), y, a, d } };
  /* 按鈕只在按下的那一刻算一次：✕ 錄影、○ 年代播放／暫停、□ 速度、△ 回起點、R3 鏡頭回正 */
  function press() { const now = pad ? pad.buttons.map(b => b.pressed) : [], hit = n => now[n] && !was[n]; if (was.length) { if (hit(0)) TREC.rec(); if (hit(1)) TREC.s.st === 'play' ? TREC.pause() : TREC.play(); if (hit(2)) speed(lv + 1); if (hit(3)) goHome(); if (hit(11)) da = -a } was = now }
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
    const c = Math.cos(a); cam.position.copy(p); ctl.target.set(p.x + Math.sin(y) * c * 60, p.y + Math.sin(a) * 60, p.z - Math.cos(y) * c * 60); cam.lookAt(ctl.target); hud()
  }
  function addWaypoint() {
    const r = n => Math.round(n * 10) / 10;
    wps.push({ pos: [r(p.x), r(p.y), r(p.z)], look: [r(ctl.target.x), r(ctl.target.y), r(ctl.target.z)], year: Math.round(TL.year()), fov: Math.round(cam.fov) });
    if (window.__share) __share.toast(`已記下第 ${wps.length} 個航點（按 Shift+G 轉成導演腳本）`);
    hud();
  }
  function exportWaypoints() {
    if (wps.length < 2) { if (window.__share) __share.toast('至少需要 2 個航點才能轉成導演腳本'); return null }
    const sec = Math.max(4, wps.length * 3);
    const script = {
      name: '空拍機航點腳本', file: 'drone-path', aspect: TREC.s.mask === '16' ? '16:9' : '9:16', fps: 30, resolution: 1080,
      scene: wps.some(q => q.year < 1990) ? 'timeline' : 'main',
      segments: [{
        name: '航點飛行', sec, move: 'waypoints', ease: 'smooth', bank: 0.35,
        points: wps.map(q => q.pos), look: 'forward',
        year: [wps[0].year, wps[wps.length - 1].year],
        fov: [wps[0].fov, wps[wps.length - 1].fov]
      }]
    };
    const valid = DIRECTOR.validate(script);
    SHOT.use(valid, '');
    SHOT.draw();
    TREC.pick('D0');
    wps.length = 0;
    if (window.__share) __share.toast('已將航點轉成導演腳本，按播放預覽或逐格匯出 MP4');
    return valid;
  }
  function hud() { const wpTag = wps.length ? `・航點 ${wps.length}` : ''; const t = (pad ? '🎮 手把已連上' : odd ? '這個瀏覽器認不出手把，請改用 Chrome 或 Edge' : '🎮 還沒收到手把，接上後按任一顆鍵') + (odd && !pad ? '' : `・${LV[lv][0]}・高 ${Math.round(p.y)} m${wpTag}`); if (t !== txt) { txt = t; const e = document.getElementById('tr-fly'); if (e) e.textContent = t } }
  const HELP = [['左搖桿', '升降、左右轉', 'W S A D'], ['右搖桿', '前後、左右平移', '方向鍵'], ['L2 R2', '鏡頭往下、往上', 'Q E'], ['L1 R1', '回到過去、走向未來', 'Z X'], ['✕', '開始、結束錄影', 'R'], ['○', '年代播放、暫停', '空白鍵'], ['□', '速度：平穩、一般、快速', 'F'], ['△', '飛回起點', 'H'], ['R3', '鏡頭回正', 'C'], ['—', '記下航點／轉成腳本', 'G / Shift+G']];
  const help = () => `<table><tr><th>PS5 手把</th><th>動作</th><th>鍵盤</th></tr>${HELP.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table><div class="tr-wp"><button type="button" data-wp="add">＋ 記下航點</button><button type="button" data-wp="go">轉成導演腳本</button><button type="button" data-wp="clr">清空航點</button></div>`;
  const on = () => TREC.s.open && TREC.s.path === 'K' && !OUT.file, MOVE = /^(Key[WASDQEZX]|Arrow(Up|Down|Left|Right))$/;
  addEventListener('keydown', e => { if (!on() || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return; if (MOVE.test(e.code)) { keys.add(e.code); e.preventDefault() } else if (!e.repeat) { if (e.code === 'KeyR') TREC.rec(); else if (e.code === 'KeyF') speed(lv + 1); else if (e.code === 'KeyH') goHome(); else if (e.code === 'KeyC') da = -a; else if (e.code === 'KeyG') e.shiftKey ? exportWaypoints() : addWaypoint() } });
  document.addEventListener('click', e => { const b = e.target.closest('[data-wp]'); if (!b) return; if (b.dataset.wp === 'add') addWaypoint(); else if (b.dataset.wp === 'go') exportWaypoints(); else if (b.dataset.wp === 'clr') { wps.length = 0; hud() } });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  addEventListener('gamepadconnected', () => { if (TL.st.on && !on() && window.__share) __share.toast(TREC.s.open ? '手把已連上：按「設定」，運鏡選「空拍機」' : '手把已連上：按「🎬 錄影」→「設定」，運鏡選「空拍機」') });
  return { step, sync, help, addWaypoint, exportWaypoints, clearWaypoints: () => { wps.length = 0; hud() }, look(dx, dz) { dy -= dx * .0035; da += dz * .003 }, stop() { keys.clear(); was = [] }, get waypoints() { return wps.slice() }, get moving() { return !!back || v.lengthSq() > 1e-4 || Math.abs(vy) + Math.abs(va) + Math.abs(dy) + Math.abs(da) > 1e-4 || Math.abs(ve) > 1e-3 || keys.size > 0 || !!(pad && (pad.axes.some(q => Math.abs(q) > .1) || pad.buttons.some(b => b.pressed))) }, get pose() { return { x: p.x, y: p.y, z: p.z, yaw: y, tilt: a, speed: v.length(), lv } } }
})();
