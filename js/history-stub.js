/* 大台北歷史 3D 專版（taipei/index.html）的輕量橋接層。
   跳過僑蓮雄鋒室內格局、裝潢、氣流模擬、B1–B6 停車場、找我家等 30+ 支看房專屬程式，
   只補上共用城市底圖與時間軸腳本會讀到的安全預設介面。 */
window.APP_ENTRY = 'history';
let night = false, anim = null, MODE = 'full', curK = 'aerial', curT = 'ext', UF = 24, UU = 'A7', decoCat = 'decor';
const FPM = { on: false };
const HQ = { on: false, pano: false, stop() {}, exitPano() {} };
const MYHOME = { state: { on: false }, exit() {} };
const SUNSET = { state: { on: false } };
const MOON = { state: { on: false }, low: false };
const DAYLIGHT = { getState: () => ({ time: 'morn', season: 'eq', heat: false }), applyLights() {}, scheduleSolve() {}, onRebuild() {} };
const PKD = { on: false };
const FIND = { leave() {}, code() { return null }, title() { return '' }, page() { return '' }, hidden() { return false } };
const L = [];
const IN = { P: null, R: [], FY: 0, cx: 0, cz: 0, PT: (u, v) => [0, 0] };
const IG = { visible: false, traverse() {} };
const RING = { visible: false, userData: {}, material: { opacity: 0 }, layers: { enable() {} } };
const fwBtn = document.getElementById('v-fw') || { click() {}, classList: { toggle() {}, remove() {} } };
const V = {
  hero: { p: [3685 - 700, 560, -792 + 1010], t: [3685 - 90, 0, -792 + 90] },
  aerial: { p: [3685 - 700, 560, -792 + 1010], t: [3685 - 90, 0, -792 + 90] }
};
const MAX_DPR = Math.min(devicePixelRatio || 1, LITE ? 1 : 2);
let curDpr = MAX_DPR;

function wantFov() {
  const w = view.clientWidth || 1, h = view.clientHeight || 1, a = w / h;
  const base = w < h ? Math.max(62, 2 * Math.atan(.368 * h / w) * 180 / Math.PI) : 45;
  return typeof LENS !== 'undefined' ? LENS.fov(a, base) : base;
}
function size() {
  const X = typeof TL !== 'undefined' && TL.st.fix;
  if (X) {
    const k = Math.max(1, X.pw / TL.st.fr.w);
    R.setPixelRatio(k);
    R.setSize(X.pw / k + 1e-6, X.ph / k + 1e-6, false);
    cam.aspect = X.pw / X.ph;
    const fb = cam.aspect < 1 ? 60 : 45;
    cam.fov = TL.st.fov || (typeof LENS !== 'undefined' ? LENS.fov(cam.aspect, fb) : fb);
    cam.updateProjectionMatrix();
    return;
  }
  const w = view.clientWidth || innerWidth, h = view.clientHeight || innerHeight;
  R.setSize(w, h, false);
  cam.aspect = w / h;
  cam.fov = wantFov();
  cam.updateProjectionMatrix();
}
function isI() { return false }
function go() {}
function tab() {}
function setMode() {}
function modeUI() {}
function saveV() {}
function uopen() {}
function closeTogM() {}

const carTick = dt => {
  if (typeof cars === 'undefined') return;
  for (const c of cars) {
    c.s += c.dir * c.v * dt;
    const q = at(c.pth, c.s, c.off);
    c.m.position.set(q.x, SURF(q.y) + .01, q.z);
    c.m.rotation.y = q.ry + (c.dir < 0 ? Math.PI : 0);
  }
  carSync(); treeLod();
};

/* 夜景開關（供 TLSUN 同步主場景日夜光影） */
{
  const nb = document.getElementById('v-night');
  if (nb) nb.addEventListener('click', () => {
    night = !night;
    nb.classList.toggle('on', night);
    if (!S.background || !S.background.isColor) S.background = new T.Color();
    S.background.set(night ? NIGHT.sky : DAY.sky);
    S.fog.color.set(night ? NIGHT.fog : DAY.fog);
    view.style.background = night ? '#0b1424' : '#9cc7ea';
    sun.intensity = night ? .12 : 1.35;
    hemi.intensity = night ? .22 : .75;
    if (typeof nightMats !== 'undefined') nightMats.forEach(m => m.emissiveIntensity = night ? .75 : 0);
    if (typeof M !== 'undefined') {
      if (M.stone) M.stone.emissiveIntensity = night ? .025 : 0;
      if (M.gold) M.gold.emissiveIntensity = night ? .8 : 0;
      if (M.water) M.water.color.set(night ? 0x1b3448 : 0x2e7194).convertSRGBToLinear();
    }
    if (typeof TNL !== 'undefined') TNL.visible = night;
    if (typeof lamps !== 'undefined') lamps.visible = night;
    if (typeof NL !== 'undefined') NL.visible = night;
    R.toneMappingExposure = night ? 1.15 : 1;
    if (!night && typeof FW !== 'undefined') FW.on = false;
    if (typeof NP !== 'undefined' && NP.run) NP.run();
    markShadow(true, true);
  });
}

/* 線性色轉換與畫布尺寸監聽 */
S.traverse(o => {
  [].concat(o.material || []).forEach(m => {
    if (m.__lin) return; m.__lin = 1;
    if (m.color) m.color.convertSRGBToLinear();
    if (m.emissive) m.emissive.convertSRGBToLinear();
  });
});
if (typeof JN !== 'undefined' && JN.d8 && !JN.d8.apply) JN.d8.apply = () => {};
cam.position.set(...V.aerial.p);
ctl.target.set(...V.aerial.t);
new ResizeObserver(size).observe(view);
size();
