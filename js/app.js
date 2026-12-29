// 主迴圈與窗景快取、三種模式、重新整理鈕、開啟時的起始畫面。其餘拆在 labels／views／panels／lighting／hq／install／stage／walk／airflow-ui.js
let last = performance.now();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* 窗景快取：人在室內時，窗外的周邊（地形、街道、建物、車流）拍一次成環景背景，不再每幀重畫；
   走動超過 3 m（停下來後）、換戶、日夜、季節／時段改變才重拍。自家大樓外殼與燈光仍即時畫。 */
const WC = (() => {
  const L = 3, rt = new T.WebGLCubeRenderTarget(IOS ? 512 : 1024, { generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, encoding: T.sRGBEncoding });
  const cc = new T.CubeCamera(.5, 15000, rt);
  const sky = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.ShaderMaterial({
    uniforms: { env: { value: rt.texture } },
    vertexShader: 'varying vec3 vD;\nvoid main(){ vD=(modelMatrix*vec4(position,0.)).xyz; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: 'uniform samplerCube env;\nvarying vec3 vD;\nvoid main(){ gl_FragColor=sRGBToLinear(textureCube(env,vD));\n#include <encodings_fragment>\n}',
    side: T.BackSide, depthWrite: false, depthTest: false, toneMapped: false, fog: false
  }));
  sky.frustumCulled = false; sky.renderOrder = -1e9; sky.layers.set(3); S.add(sky);
  const at = new T.Vector3(1e9, 0, 0), lp = new T.Vector3(); let on = false, sig = '', still = 0, n = 0;
  const key = () => [UF, UU, night, curK === 'iplan' || curK === 'icook', sun.position.x.toFixed(0), sun.position.y.toFixed(0), sun.position.z.toFixed(0), sun.intensity.toFixed(2), hemi.intensity.toFixed(2), R.toneMappingExposure, S.background ? S.background.getHexString() : 0, YB.visible, JN.todo.visible, JN.d8.dash.visible, JN.d8.solid.visible, typeof RIVER !== 'undefined' ? RIVER.n : 0].join('|');
  function capture() {
    tower.traverse(o => o.layers.enable(3)); RING.layers.enable(3); S.traverse(o => { if (o.isLight) o.layers.enable(3) });
    const hide = [tower, RING, IG, sky].map(o => [o, o.visible]); hide.forEach(([o]) => o.visible = false);
    cc.position.copy(cam.position); cc.updateMatrixWorld(true); const sm = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; cc.update(R, S); R.shadowMap.autoUpdate = sm;
    hide.forEach(([o, v]) => o.visible = v); at.copy(cam.position); sig = key(); n++
  }
  return {
    dis: false, get on() { return on }, get n() { return n },
    tick(dt) {
      on = !LITE && (!IOS || /[?&]try=1/.test(location.search)) && !this.dis && !HQ.on && !HQ.pano && IG.visible && isI(curK) && !FW.on && !(typeof MOON !== 'undefined' && MOON.low);   /* 月亮低時要靠真實景深被山擋住，不用快取背景 */
      if (!on) { at.set(1e9, 0, 0); return }
      if (cam.position.distanceToSquared(lp) > 1e-6) still = 0; else still += dt; lp.copy(cam.position);
      if (at.x > 1e8 || key() !== sig || (cam.position.distanceTo(at) > L && still > .35 && !anim)) capture()
    },
    render() { sky.position.copy(cam.position); const m = cam.layers.mask; cam.layers.set(3); R.render(S, cam); cam.layers.mask = m }
  }
})();
const carTick = dt => { for (const c of cars) { c.s += c.dir * c.v * dt; const q = at(c.pth, c.s, c.off); c.m.position.set(q.x, SURF(q.y) + .01, q.z); c.m.rotation.y = q.ry + (c.dir < 0 ? Math.PI : 0) } };
function loop(now) {
  /* 畫面靜止超過 1 秒、只剩車子在動時，降到每秒約 30 格，手機較不發熱；一碰畫面就恢復全速 */
  if (idleT > 1 && now - last < 28 && !PKD.on && !TL.busy && !(typeof TREC !== 'undefined' && TREC.mainOn) && !anim && !HQ.on && !HQ.pano && !FW.on) { requestAnimationFrame(loop); return }
  const rawMs = now - last, dt = Math.min(.05, rawMs / 1000); last = now;
  if (typeof OUT !== 'undefined' && OUT.offline) { requestAnimationFrame(loop); return }   // 逐格離線匯出時暫停即時迴圈，避免搶畫面
  if (PKD.on) { PKD.frame(dt); requestAnimationFrame(loop); return }   // 開車進停車場時，畫面由 js/parking.js 接手
  if (typeof TREC !== 'undefined' && TREC.mainOn) { anim = null; if (typeof CLOUD !== 'undefined') CLOUD.tick(); TREC.mainFrame(dt, now); requestAnimationFrame(loop); return }   // 主場景導演錄影模式
  if (typeof CLOUD !== 'undefined') CLOUD.tick();
  /* 自動解析度：只在「鏡頭在動」時依幀率調降（拖曳順暢）；停下來 0.35 秒後回到最高解析度，靜止畫面清楚且不再來回切換 */
  { const k = cam.position.x + cam.position.y * 3 + cam.position.z * 7 + ctl.target.x * 11 + ctl.target.y * 13 + ctl.target.z * 17 + cam.fov * 19; if (Math.abs(k - camKey) > 1e-4 || anim || TL.busy) { camKey = k; idleT = 0 } else idleT += dt }
  const MIN_DPR = Math.min(MAX_DPR, 1.1);   // 再低邊緣會明顯變成鋸齒、轉動時一直跳
  if (!HQ.on && !HQ.pano && !document.hidden && !TL.st.fix) {
    if (idleT > .35) { if (R.getPixelRatio() !== MAX_DPR) applyDpr(MAX_DPR); slowAcc = fastAcc = 0 }
    else if (rawMs > 4 && rawMs < 120) {
      if (R.getPixelRatio() !== curDpr) applyDpr(curDpr);
      emaMs = emaMs * .92 + rawMs * .08;
      if (emaMs > 28) { slowAcc += dt; fastAcc = 0; if (slowAcc > .8 && curDpr > MIN_DPR) { curDpr = Math.max(MIN_DPR, Math.round((curDpr - .25) * 100) / 100); applyDpr(curDpr); slowAcc = 0; emaMs = 20 } }
      else if (emaMs < 16) { fastAcc += dt; slowAcc = 0; if (fastAcc > 2 && curDpr < MAX_DPR) { curDpr = Math.min(MAX_DPR, Math.round((curDpr + .25) * 100) / 100); applyDpr(curDpr); fastAcc = 0; emaMs = 20 } }
      else { slowAcc = 0; fastAcc = 0 }
    }
  }
  if (anim) { const t = Math.min(1, (now - anim.t0) / (reduce ? 1 : (anim.dur || 1800))), e = ease(t); cam.position.lerpVectors(anim.p0, anim.p1, e); ctl.target.lerpVectors(anim.t0v, anim.t1, e); if (t >= 1) anim = null }
  if (TL.on) { anim = null; TL.frame(dt, now); requestAnimationFrame(loop); return }   // 時間軸模式：畫面由 js/timeline.js 接手
  CITYNEAR.tick(); WHST.tick(); WC.tick(dt); if (!WC.on) carTick(dt);
  GLASSU.sync(); if (!WC.on) FW.tick(dt); if (IG.visible) SCR.tick(now); if (IG.visible && (isI(curK) || curK === 'unit') && !HQ.on && !HQ.pano && typeof AIRFLOW !== 'undefined') AIRFLOW.tick(dt); if (night) { const h = (now / 6000) % 1; NB.cab.material.color.setHSL(h, .9, .6); NB.pyM.emissive.setHSL((h + .5) % 1, .8, .5) }
  { const da = doorA; doorA += ((doorOpen ? 1.35 : 0) - doorA) * Math.min(1, dt * 3); if (Math.abs(doorA - da) > .0005) SHD.s = true; DOORS.forEach(d => d.piv.rotation.y = -d.s * doorA) }
  if (SLD) { const st = SLD.t; SLD.t += ((slOpen ? 1 : 0) - SLD.t) * Math.min(1, dt * 3); if (Math.abs(SLD.t - st) > .0005) SHD.s = true; for (const q of SLD.p) { q.m.position.x = q.x + q.dx * SLD.t; q.m.position.z = q.z + q.dz * SLD.t } }
  {
    let dm = false; for (const q of RDOORS.concat(CABS)) { const g = q.open ? 1 : 0; if (q.t !== g) { q.t += (g - q.t) * Math.min(1, dt * 4); if (Math.abs(g - q.t) < .003) q.t = g; q.ap(q.t); dm = true } }
    if (UD && IG.visible) { const ua = UD.a; UD.a += ((UD.open ? 1.55 : 0) - UD.a) * Math.min(1, dt * 3); if (Math.abs(UD.a - ua) > .001) { UD.leaf.rotation.y = UD.s * UD.a; dm = true } }
    if (dm) { SHD.is = true; MM.dirty = true }
  }
  { const fp = cam.position.distanceTo(ctl.target) < 4; ctl.rotateSpeed = fp ? -.28 / cam.zoom : 1; ctl.minDistance = fp ? .05 : 1.5; ctl.enableZoom = !fp; ctl.enablePan = !fp; FPM.on = fp }
  { const fv = wantFov(); if (Math.abs(cam.fov - fv) > .05) { cam.fov = (Math.abs(cam.fov - fv) < .4 || (typeof LENS !== 'undefined' && LENS.snapping)) ? fv : cam.fov + (fv - cam.fov) * Math.min(1, dt * 8); cam.updateProjectionMatrix() } }
  if (typeof LENS !== 'undefined') LENS.tick(dt);
  ctl.update(); if (cam.position.y < 1.5) cam.position.y = 1.5; { const d = cam.position.distanceTo(ctl.target); S.fog.near = Math.max(d * .8 + 1800, cam.position.y * 45); S.fog.far = S.fog.near + 10500 + cam.position.y * 180 }
  /* 室內白天曝光降到 0.85：白牆、白床、淺木地板原本幾乎都 ≥235 亮度糊成一片 */
  { const ie = IG.visible && isI(curK) && !night; if (ie) { if (R.toneMappingExposure !== .85) R.toneMappingExposure = .85; loop.ie = 1 } else if (loop.ie) { R.toneMappingExposure = night ? 1.15 : 1; loop.ie = 0 } }
  /* 看室內時收起塔樓自己在那一戶的窗框（不能只放在找我家裡，沒開那個功能就不會執行） */
  if (typeof TFAC !== 'undefined') { const c = IG.visible && IN.P ? IN.PT(...IN.P.c) : null; c ? TFAC.hole(UF, Math.sign(c[0]), Math.sign(c[1])) : TFAC.hole(null) }
  if (!HQ.on) KWIN.tick();
  if (!HQ.on && typeof RIVER !== 'undefined') RIVER.tick(dt);
  if (typeof CANAL !== 'undefined' && CANAL.mainGhost) CANAL.tickMain(now / 1000, night);
  if (HQ.pano) { HQ.renderPano() } else if (HQ.on && !anim) { HQ.step() } else { if (HQ.on && anim) HQ.stop(); const drawMain = () => { R.shadowMap.needsUpdate = SHD.s; SHD.s = false; if (WC.on) WC.render(); else R.render(S, cam); if (IG.visible) { R.shadowMap.needsUpdate = SHD.is; SHD.is = false; R.autoClear = false; R.render(IS, cam); R.autoClear = true } }; if (typeof LENS !== 'undefined') LENS.render(drawMain); else drawMain(); miniMap() }
  if (RING.userData.fade && RING.material.opacity > 0) RING.material.opacity = Math.max(0, RING.material.opacity - dt * 1.2); if (!HQ.pano) { labels(); STN.tick(); compass(); if (typeof CAP !== 'undefined') CAP.tick(now) } requestAnimationFrame(loop)
}
mergeStatic(); zoneInstances([tower, IG]);
document.getElementById('load').remove();
if (LITE) setTimeout(() => { const b = document.getElementById('newver'); if (b) { b.innerHTML = '上次沒有開成功，這次先用輕量模式（畫質較低）。下次開啟會恢復正常。　✕'; Object.assign(b.style, { left: '10px', transform: 'none', textAlign: 'left', maxWidth: 'min(420px, calc(100vw - 96px))', boxSizing: 'border-box', top: 'calc(108px + env(safe-area-inset-top, 0px) + var(--st, 0px))' });   /* 放在模式列與「時間軸」入口下面、右邊按鈕左邊，不蓋住它們 */ b.hidden = false; b.onclick = () => b.hidden = true; setTimeout(() => b.hidden = true, 8000) } }, 1500)
requestAnimationFrame(loop);
/* ---------- 三種模式：完整（原本全部）／裝潢（只有室內與裝潢設定）／氣流（只有氣流設定與問題提示） ----------
   網址 ?mode=deco、?mode=air 直接進 24F A7。各模式記住自己的鏡頭；裝潢↔氣流都在室內，切換時鏡頭不動。 */
let MODE = 'full';
const MST = { full: null, deco: null, air: null }, MODES = { full: '完整', deco: '裝潢', air: '氣流' };
const poseNow = () => ({ k: curK, t: curT, cat: decoCat, p: cam.position.toArray(), g: ctl.target.toArray(), z: cam.zoom });
function poseGo(q) { go(q.k); if (q.p && anim) { anim.p1.fromArray(q.p); anim.t1.fromArray(q.g) } }
function modeUI() {
  ['full', 'deco', 'air'].forEach(m => document.body.classList.toggle('m-' + m, MODE === m));
  document.querySelectorAll('#modesw button').forEach(b => { const on = b.dataset.m === MODE; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) });
  try { const u = new URL(location.href); if (MODE === 'full') u.searchParams.delete('mode'); else u.searchParams.set('mode', MODE); u.searchParams.delete('v'); history.replaceState(null, '', u.pathname + u.search + u.hash) } catch (_) { }
}
function setMode(m, first) {
  if (m === 'time') { TL.enter(); return } if (TL.on) { TL.leave(); if (m === 'full') return }
  if (!MODES[m]) m = 'full';
  if (!first && m === MODE) return;
  if (!first) MST[MODE] = poseNow();
  const inside = curT === 'a7' && isI(curK), prev = MODE; MODE = m; closeTogM(); uopen(false);
  if (m === 'full') {
    const q = MST.full;
    if (prev === 'air' || decoCat === 'air') setCat(MST.deco && MST.deco.cat !== 'air' ? MST.deco.cat : 'decor');
    if (q && !(q.t === 'a7' && inside)) { if (isI(q.k)) poseGo(q); tab(q.t); if (!isI(q.k)) poseGo(q) }
    else if (!q && !inside) tab(curT);
  } else {
    const q = MST[m] || (m === 'deco' ? MST.air : MST.deco);
    if (!inside) { if (q && isI(q.k)) poseGo(q); else go('iplan') }
    tab('a7');
    if (m === 'air') setCat('air'); else setCat(MST.deco && MST.deco.cat && MST.deco.cat !== 'air' ? MST.deco.cat : 'decor');
  }
  modeUI(); requestAnimationFrame(() => size())
}
document.getElementById('modesw').addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if (b) setMode(b.dataset.m) });
/* 原本面板裡的「💨 氣流模擬」分頁與「✕ 退出氣流」改走模式切換，三者狀態一致 */
{
  const ta = document.getElementById('tab-air'); if (ta) ta.addEventListener('click', e => { if (MODE !== 'air') { e.stopImmediatePropagation(); setMode('air') } }, true);
  const ax = document.getElementById('v-airexit'); if (ax) ax.addEventListener('click', e => { e.stopImmediatePropagation(); setMode(MST.air && MST.full && !MST.deco ? 'full' : 'deco') }, true);
  document.querySelectorAll('#decotabs button[data-cat]:not([data-cat=air])').forEach(b => b.addEventListener('click', e => { if (MODE === 'air') { e.stopImmediatePropagation(); MST.deco = Object.assign(MST.deco || {}, { cat: b.dataset.cat }); setMode('deco') } }, true));
}

/* ---------- 重新整理：確保拿到最新版（PWA 加到主畫面後沒有瀏覽器的重新整理鈕） ---------- */
{
  const rb = document.getElementById('v-rel'), ver = (typeof VERSION_TAG === 'string' && VERSION_TAG) || (document.querySelector('script[src*="app.js?v="]') || { src: '' }).src.split('v=')[1] || '';
  const vtxt = ver.replace(/^\d{4}-(\d\d)-(\d\d)\.(\d\d)(\d\d)$/, (_, m, d, h, i) => `${+m}/${+d} ${h}:${i}`);
  const lbl = n => { rb.setAttribute('aria-label', n ? '有新版，點此更新' : '重新整理'); /* Sean 12/22：簡化、不寫時間；有新版時變紅 */ rb.classList.toggle('new', !!n); rb.innerHTML = n ? '<span class="nv">有新版，點我更新</span>' : ''; /* Sean 12/23：有更版才寫中文，更新完回到純符號 */ rb.title = '目前版本 ' + ver + (n ? '；新版 ' + n : '') };
  lbl(''); window.__markNewVer = v => lbl(v);
  rb.addEventListener('click', async () => {
    rb.disabled = true; rb.classList.add('spin'); { const t = rb.querySelector('.nv'); if (t) t.textContent = '更新中…' }
    try { saveV(); localStorage.setItem('qiaolian-pose', JSON.stringify(Object.assign(poseNow(), { F: UF, U: UU, at: Date.now() }))) } catch (_) { }
    try { if ('serviceWorker' in navigator) { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r => r.update().catch(() => { }))) } } catch (_) { }
    try { if (self.caches) { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))) } } catch (_) { }
    const u = new URL(location.href); u.searchParams.set('v', Date.now()); location.replace(u.pathname + u.search + u.hash)
  });
}

{
  let sv = null; try { sv = JSON.parse(localStorage.getItem('qiaolian-view') || 'null') } catch (_) { }
  /* 按「重新整理」前存下的位置（2 分鐘內有效）：回到同一個鏡頭 */
  let ps = null; try { ps = JSON.parse(localStorage.getItem('qiaolian-pose') || 'null'); localStorage.removeItem('qiaolian-pose'); if (ps && !(Date.now() - ps.at < 120000)) ps = null } catch (_) { }
  const um = (new URLSearchParams(location.search).get('mode') || '').toLowerCase(), m = MODES[um] && um !== 'full' ? um : 'full';
  if (ps && UNITS[ps.U]) { UF = ps.F; UU = ps.U; setUnit(true) }
  else if (m !== 'full' && !SHARE.q) { UF = 24; UU = 'A7'; setUnit(true) }   /* 專用網址：直接進自己家 */
  else if (sv && UNITS[sv.U] && sv.F >= 5 && sv.F <= 35) { UF = sv.F; UU = sv.U; setUnit(true) }
  const k = sv && V[sv.k] ? sv.k : 'hero', t = sv && document.querySelector(`#tabs button[data-tab="${sv.t}"]`) ? sv.t : 'ext';
  if (!SHARE.q) setTimeout(() => {   /* 有分享連結時由 js/share.js 還原 */
    if (m !== 'full') { if (ps && isI(ps.k)) MST[m] = ps; else go('iplan'); if (ps && ps.cat && ps.cat !== 'air') MST.deco = { cat: ps.cat }; setMode(m, true) }
    else if (ps && V[ps.k]) { tab(ps.t); if (ps.cat && ps.t === 'a7') setCat(ps.cat); poseGo(ps); modeUI() }
    else { tab(t); go(k); modeUI() }
    if (sv && sv.n && !night) document.getElementById('v-night').click()
  }, 700)
}
