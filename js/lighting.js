// 日夜燈光、夜景時段與鏡頭視野角
let night = false;
document.getElementById('v-night').addEventListener('click', e => {
  night = !night; setTimeout(saveV); e.currentTarget.classList.toggle('on', night);
  if (!S.background || !S.background.isColor) S.background = new T.Color();   /* 夕陽模式會把背景換掉，切夜景前補回顏色 */
  S.background.set(night ? NIGHT.sky : DAY.sky); S.fog.color.set(night ? NIGHT.fog : DAY.fog); view.style.background = night ? '#0b1424' : '#9cc7ea';
  sun.intensity = night ? .12 : 1.35; hemi.intensity = night ? .22 : .75;
  nightMats.forEach(m => m.emissiveIntensity = night ? .75 : 0); M.stone.emissiveIntensity = night ? .025 : 0; TNL.visible = night; M.gold.emissiveIntensity = night ? .8 : 0;
  M.water.color.set(night ? 0x1b3448 : 0x2e7194).convertSRGBToLinear(); lamps.visible = night; R.toneMappingExposure = night ? 1.15 : 1; NL.visible = night; if (!night) { NB.cab.material.color.set(0xf4f4f4); FW.on = false; fwBtn.classList.remove('on') } markShadow(true, true); if (typeof MM !== 'undefined') MM.dirty = true
});
/* 夜景時段：工具選單「夜景」下方三顆，只在夜景出現；車流也跟著變少 */
const npUI = () => { const r = document.getElementById('npr'); r.hidden = !night; r.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.np === NP.p)) };
NP.reg(i => cars.forEach((c, k) => { c.m.visible = !night || k * 7 % 16 < [16, 9, 3][i]; if (k === cars.length - 1) carSync() })); NP.run();
document.getElementById('npr').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; NP.set(+b.dataset.np); npUI(); if (typeof MM !== 'undefined') MM.dirty = true });
document.getElementById('v-night').addEventListener('click', () => { NP.run(); npUI() });
const fwBtn = document.getElementById('v-fw');
// 室內燈光：時段（沿用夜景開關）＋室內燈 全開／氛圍燈（間接照明、暖色低亮）／關燈（只剩窗外天光或夜色）
// 室內第一人稱的視角寬度（水平視角：標準 60°、廣角 80°、超廣角 100°），預設廣角
let FOVK = (() => { try { return localStorage.getItem('qiaolian-fov') || 'wide' } catch (_) { return 'wide' } })(); const FOVH = { std: 60, wide: 80, ultra: 100 };
let LBM = (() => { try { return localStorage.getItem('qiaolian-lbm') || 'all' } catch (_) { return 'all' } })();
function lbmUI() { document.body.classList.remove('lb-name', 'lb-dim', 'lb-off'); if (LBM !== 'all') document.body.classList.add('lb-' + LBM); document.querySelectorAll('#stylep button[data-lbm]').forEach(b => b.classList.toggle('on', b.dataset.lbm === LBM)) }
document.getElementById('stylep').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.lbm) { LBM = b.dataset.lbm; try { localStorage.setItem('qiaolian-lbm', LBM) } catch (_) { } lbmUI() } }); lbmUI();
function fovUI() { document.querySelectorAll('#stylep button[data-fv]').forEach(b => b.classList.toggle('on', b.dataset.fv === FOVK)) }
document.getElementById('stylep').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.fv) { FOVK = b.dataset.fv; try { localStorage.setItem('qiaolian-fov', FOVK) } catch (_) { } fovUI() } }); fovUI();
function wantFov() { const w = view.clientWidth, h = view.clientHeight, a = w / Math.max(1, h); let base; if (IG.visible && isI(curK) && curK !== 'iplan' && curK !== 'icook' && FPM.on) { const hf = FOVH[FOVK] * Math.PI / 180; base = Math.min(115, 2 * Math.atan(Math.tan(hf / 2) / a) * 180 / Math.PI) } else base = w < h ? Math.max(62, 2 * Math.atan(.368 * h / w) * 180 / Math.PI) : 45; return typeof LENS !== 'undefined' ? LENS.fov(a, base) : base }   /* 直式：固定水平視角，畫面越高只是上下多看一點，大樓不會被放大裁掉 */
let LIT = (() => { try { return localStorage.getItem('qiaolian-lit') || 'on' } catch (_) { return 'on' } })(); _litReady = true;
function applyLit() {
  if (!_litReady) return; const L = LIT, base = night ? [1.9, 1.5, 1.4] : [.8, .6, .55], f = L === 'on' ? 1 : L === 'amb' ? .3 : 0;
  ILT.forEach((l, i) => { l.intensity = base[i] * f; l.visible = l.intensity > 0.005; l.color.set(L === 'amb' ? 0xffc48a : night ? 0xffe8cc : 0xfff8f0) });
  IM.mLed.color.set(L === 'off' ? 0x4a4844 : L === 'amb' ? 0xffcf94 : 0xfff1d2); IM.mShade.emissiveIntensity = L === 'off' ? 0 : L === 'amb' ? 1 : .6;
  if (IM.mWall.emissive) IM.mWall.emissiveIntensity = L === 'off' ? 0 : L === 'amb' ? .25 : .7;
  if (IM.mCeil.emissive) IM.mCeil.emissiveIntensity = L === 'off' ? 0 : L === 'amb' ? .25 : .75;
  if (IM.mCeilIn && IM.mCeilIn.emissive) IM.mCeilIn.emissiveIntensity = IM.mCeil.emissiveIntensity;
  { const ei = L === 'off' ? (night ? .01 : .03) : L === 'amb' ? (night ? .10 : .16) : .36; for (const m of Object.values(IM)) if (m && m.isMaterial && 'envMapIntensity' in m) m.envMapIntensity = m === IM.mMirror ? 1.3 : ei }
  IHEMI.intensity = (L === 'off' ? (night ? .008 : .025) : L === 'amb' ? (night ? .08 : .11) : (night ? .38 : .36));
  if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.applyLights();
  else WLP.forEach(l => { l.intensity = (l.userData.a || 0) * (night ? .06 : 1.5); l.visible = l.intensity > 0.005 });
  markShadow(false, true); if (typeof MM !== 'undefined') MM.dirty = true;
  const ds = typeof DAYLIGHT !== 'undefined' ? DAYLIGHT.getState() : { time: 'morn', season: 'eq', heat: false };
  const activeTm = night ? 'night' : ds.time;
  document.querySelectorAll('#stylep button[data-lt]').forEach(b => b.classList.toggle('on', b.dataset.lt === L));
  document.querySelectorAll('#stylep button[data-tm]').forEach(b => b.classList.toggle('on', b.dataset.tm === activeTm));
  document.querySelectorAll('#stylep button[data-se]').forEach(b => b.classList.toggle('on', b.dataset.se === ds.season));
  const hb = document.getElementById('v-heat'); if (hb) hb.classList.toggle('on', !!ds.heat);
  const sr = document.getElementById('seasrow'); if (sr) sr.hidden = activeTm === 'night' || activeTm === 'overcast'
}
document.getElementById('v-night').addEventListener('click', () => { applyLit(); if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.scheduleSolve() });
document.getElementById('stylep').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.lt) { LIT = b.dataset.lt; try { localStorage.setItem('qiaolian-lit', LIT) } catch (_) { } applyLit() }
  if (b.dataset.tm) {
    const tm = b.dataset.tm;
    if (tm === 'night') { if (!night) document.getElementById('v-night').click(); else if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.setTime('night') }
    else { if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.setTime(tm); if (night) document.getElementById('v-night').click() }
  }
  if (b.dataset.se && typeof DAYLIGHT !== 'undefined') DAYLIGHT.setSeason(b.dataset.se);
  if (b.id === 'v-heat' && typeof DAYLIGHT !== 'undefined') DAYLIGHT.setHeat(!DAYLIGHT.getState().heat)
});
applyLit();
/* 採光和氣流的計算第一次看室內才做（js/app.js 的迴圈呼叫），開頁少等一段 */
let inSolve = () => { inSolve = () => { }; if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.onRebuild(); if (typeof AIRFLOW !== 'undefined') AIRFLOW.onRebuild() };
