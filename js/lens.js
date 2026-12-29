/* ---------- 光學鏡頭焦段（等效 35mm 全片幅，含 iPhone 等效倍率）與真實深度景深光圈 ----------
   由 index.html 與 taipei/index.html 在 js/core.js 之後載入，導出全域 LENS。
   - 預設焦段 null（自動，沿用各模式預設視野）、光圈 f/16（關閉 DOF 零負擔，不開離屏 DepthTexture）。
   - 開啟 f/1.4–f/8 時啟用離屏 WebGLRenderTarget + DepthTexture，依 js/core.js 對數深度緩衝公式精準還原線性景深。
   - 同步支援一般瀏覽、錄影模式、Director v2 腳本（focal / aperture / focus）與逐格 MP4 匯出。 */
const LENS = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const PRESETS = [
    { mm: null, label: '自動', sub: '' },
    { mm: 13, label: '13mm', sub: '0.5×' },
    { mm: 24, label: '24mm', sub: '1×' },
    { mm: 28, label: '28mm', sub: '1.2×' },
    { mm: 35, label: '35mm', sub: '1.5×' },
    { mm: 48, label: '48mm', sub: '2×' },
    { mm: 77, label: '77mm', sub: '3×' },
    { mm: 120, label: '120mm', sub: '5×' },
    { mm: 200, label: '200mm', sub: '8×' }
  ];
  const APERTURES = [1.4, 2, 2.8, 4, 5.6, 8, 16];
  const MIN_MM = 13, MAX_MM = 200, MIN_F = 1.4, MAX_F = 16;

  /* 35mm 全片幅長邊 36mm 換算垂直 FOV（相容橫式 16:9 與直式 9:16） */
  const sensorH = aspect => (aspect >= 1 ? 36 / Math.max(0.1, aspect) : 36);
  const focalToFov = (mm, aspect) => clamp(2 * Math.atan(sensorH(aspect) / (2 * clamp(mm, MIN_MM, MAX_MM))) * 180 / Math.PI, 5, 118);
  const fovToFocal = (fovDeg, aspect) => sensorH(aspect) / (2 * Math.tan(clamp(fovDeg, 5, 118) * Math.PI / 360));

  const st = { focal: null, aperture: 16, focusMode: 'auto', focusDist: 120 };
  let ov = null;           // Director v2 暫時覆寫 { aperture, focus }
  let curFocus = 120;      // 平滑追焦後的目前對焦距離（公尺）
  let snapping = false;    // 滑桿拖曳中：立即套用 FOV 不延遲
  let snapT = 0;
  let open = false;
  const listeners = new Set();

  const emit = () => {
    syncUI();
    for (const fn of listeners) { try { fn(st) } catch (_) { } }
  };
  const onChange = fn => { if (typeof fn === 'function') listeners.add(fn); return () => listeners.delete(fn) };

  const effAperture = () => {
    if (ov && typeof ov.aperture === 'number' && Number.isFinite(ov.aperture)) return clamp(ov.aperture, MIN_F, MAX_F);
    return st.aperture;
  };
  const effTargetFocus = () => {
    if (ov && typeof ov.focus === 'number' && Number.isFinite(ov.focus)) return Math.max(0.5, ov.focus);
    if (st.focusMode === 'lock') return Math.max(0.5, st.focusDist);
    return Math.max(0.5, cam.position.distanceTo(ctl.target));
  };
  const fov = (aspect, fallback) => st.focal != null ? focalToFov(st.focal, aspect || cam.aspect || 1) : fallback;
  const curFocalMm = () => Math.round(clamp(fovToFocal(cam.fov, cam.aspect || 1), 8, 400));
  const presetMatch = mm => PRESETS.find(p => p.mm != null && mm != null && Math.abs(p.mm - mm) < 0.6) || null;
  const fmtF = f => f >= 15.5 ? 'f/16' : 'f/' + (Math.abs(f - Math.round(f)) < 0.05 ? Math.round(f) : f.toFixed(1));
  const fmtDist = d => d >= 1000 ? (d / 1000).toFixed(2) + 'km' : d >= 100 ? Math.round(d) + 'm' : d.toFixed(1) + 'm';
  const summary = () => {
    const f = effAperture();
    const parts = [];
    if (st.focal != null) parts.push(`${Math.round(st.focal)}mm`);
    if (f < 15.5) parts.push(fmtF(f));
    return parts.join(' ');
  };
  const isCustom = () => st.focal != null || st.aperture < 15.5;

  function clearZoomIfNeeded() {
    if (typeof FPM !== 'undefined' && FPM.on) return;
    if (Math.abs(cam.zoom - 1) > 0.001) { cam.zoom = 1; cam.updateProjectionMatrix() }
  }
  function setFocal(mm, snap = false) {
    st.focal = mm == null ? null : Math.round(clamp(+mm, MIN_MM, MAX_MM) * 10) / 10;
    clearZoomIfNeeded();
    if (snap) {
      snapping = true;
      clearTimeout(snapT);
      snapT = setTimeout(() => { snapping = false }, 220);
      const a = typeof TL !== 'undefined' && TL.st && TL.st.fr ? TL.st.fr.w / TL.st.fr.h : (cam.aspect || 1);
      if (typeof TL !== 'undefined' && TL.st && TL.st.fr && !(typeof SHOT !== 'undefined' && SHOT.dir)) {
        TL.st.fov = fov(a, a < 1 ? 60 : 45);
      }
      if (st.focal != null) { cam.fov = focalToFov(st.focal, a); cam.updateProjectionMatrix() }
    } else if (typeof TL !== 'undefined' && TL.st && TL.st.fr && !(typeof SHOT !== 'undefined' && SHOT.dir)) {
      const a = TL.st.fr.w / TL.st.fr.h;
      TL.st.fov = fov(a, a < 1 ? 60 : 45);
    }
    emit();
  }
  function setAperture(f) {
    st.aperture = f == null || +f >= 15.5 ? 16 : Math.round(clamp(+f, MIN_F, MAX_F) * 10) / 10;
    if (st.aperture >= 15.5) disposeRT();
    emit();
  }
  function setFocusMode(m) {
    st.focusMode = m === 'lock' ? 'lock' : 'auto';
    if (st.focusMode === 'lock') st.focusDist = Math.max(3, Math.min(2000, Math.round(cam.position.distanceTo(ctl.target))));
    emit();
  }
  function setFocusDist(d) {
    st.focusMode = 'lock';
    st.focusDist = clamp(+d || 120, 3, 2000);
    emit();
  }
  function reset() {
    st.focal = null;
    st.aperture = 16;
    st.focusMode = 'auto';
    disposeRT();
    if (typeof TL !== 'undefined' && TL.st && TL.st.fr && !(typeof SHOT !== 'undefined' && SHOT.dir)) {
      const a = TL.st.fr.w / TL.st.fr.h;
      TL.st.fov = a < 1 ? 60 : 45;
    }
    emit();
  }
  function setScript(o) {
    if (!o) { ov = null; return }
    const a = typeof o.aperture === 'number' && Number.isFinite(o.aperture) ? clamp(o.aperture, MIN_F, MAX_F) : null;
    const f = typeof o.focus === 'number' && Number.isFinite(o.focus) ? Math.max(0.5, o.focus) : null;
    ov = (a != null || f != null) ? { aperture: a, focus: f } : null;
  }
  function clearScript() { ov = null }

  function tick(dt, instant = false) {
    const tgt = effTargetFocus();
    if (instant || (typeof OUT !== 'undefined' && OUT.offline)) curFocus = tgt;
    else curFocus += (tgt - curFocus) * (1 - Math.exp(-Math.max(0.001, dt || 0.016) * 7));
  }

  /* ---------- 對數深度緩衝相容之真實景深後製 ---------- */
  const hasDepthTex = () => !!(R.capabilities.isWebGL2 || (R.extensions && R.extensions.get && R.extensions.get('WEBGL_depth_texture')));
  let dofRT = null, dofScene = null, dofCam = null, dofMat = null;
  const dbSize = new T.Vector2();

  function disposeRT() {
    if (dofRT) {
      if (dofRT.depthTexture) dofRT.depthTexture.dispose();
      dofRT.dispose();
      dofRT = null;
    }
  }
  function ensureDOF() {
    R.getDrawingBufferSize(dbSize);
    const w = Math.max(2, Math.round(dbSize.x)), h = Math.max(2, Math.round(dbSize.y));
    if (!dofRT || dofRT.width !== w || dofRT.height !== h) {
      disposeRT();
      const dt = new T.DepthTexture(w, h, T.UnsignedIntType);
      dt.format = T.DepthFormat;
      dt.minFilter = T.NearestFilter;
      dt.magFilter = T.NearestFilter;
      dofRT = new T.WebGLRenderTarget(w, h, {
        minFilter: T.LinearFilter,
        magFilter: T.LinearFilter,
        format: T.RGBAFormat,
        encoding: T.sRGBEncoding,
        depthBuffer: true,
        depthTexture: dt
      });
    }
    if (!dofMat) {
      const taps = (typeof IOS !== 'undefined' && IOS) || (typeof LITE !== 'undefined' && LITE) ? 12 : 16;
      dofMat = new T.ShaderMaterial({
        uniforms: {
          tColor: { value: null },
          tDepth: { value: null },
          uRes: { value: new T.Vector2(w, h) },
          uFar: { value: cam.far },
          uFocus: { value: 120 },
          uFocal: { value: 35 },
          uAperture: { value: 16 },
          uMaxBlur: { value: 14 },
          uExp: { value: 1 }
        },
        vertexShader: `varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
        fragmentShader: `precision highp float;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uRes;
uniform float uFar;
uniform float uFocus;
uniform float uFocal;
uniform float uAperture;
uniform float uMaxBlur;
uniform float uExp;
varying vec2 vUv;

float linearDepth(float d){
  if (d >= 0.99998) return uFar;
  return pow(uFar + 1.0, d) - 1.0;
}

vec3 srgbToLin(vec3 c){
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
vec3 linToSrgb(vec3 c){
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
vec3 aces(vec3 x){
  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}
vec3 sampleLin(vec2 uv, float d){
  vec3 c = texture2D(tColor, uv).rgb;
  vec3 lin = srgbToLin(c);
  if (d < 0.99998) return aces(lin * uExp);
  return lin;
}

float calcCoC(float z){
  float f = max(uFocus, 0.5);
  float rel = (z - f) / max(z, 0.5);
  float tele = clamp(pow(uFocal / 35.0, 0.65), 0.45, 3.0);
  float ap = clamp(1.0 / max(uAperture, 1.0), 0.0, 0.72);
  float distBoost = mix(1.0, 1.45, smoothstep(180.0, 1400.0, f));
  float c = abs(rel) * tele * ap * 2.15 * distBoost;
  return clamp(c, 0.0, 1.0);
}

void main(){
  float d0 = texture2D(tDepth, vUv).r;
  float z0 = linearDepth(d0);
  float coc0 = calcCoC(z0);
  vec3 baseCol = sampleLin(vUv, d0);
  float rMax = uMaxBlur * (1.0 - smoothstep(10.0, 16.0, uAperture));
  float rad = coc0 * rMax;

  vec3 acc = baseCol;
  float wSum = 1.0;

  if (rad > 0.35 || rMax > 1.0) {
    vec2 px = 1.0 / uRes;
    const int TAPS = ${taps};
    float ga = 2.39996323;
    for (int i = 1; i <= TAPS; i++) {
      float fi = float(i);
      float rr = sqrt(fi / float(TAPS));
      float ang = fi * ga;
      vec2 dir = vec2(cos(ang), sin(ang));
      vec2 uv = clamp(vUv + dir * rr * max(rad, rMax * 0.55) * px, vec2(0.001), vec2(0.999));
      float ds = texture2D(tDepth, uv).r;
      float zs = linearDepth(ds);
      float cocS = calcCoC(zs);
      float sRad = cocS * rMax;
      // 前景清晰物不滲進背景模糊，但前景模糊邊緣可暈開至背景
      float fgSpread = zs < z0 ? smoothstep(0.0, 1.0, sRad / max(rr * max(rad, rMax * 0.55), 0.5)) : 1.0;
      float bgMatch = zs >= z0 ? smoothstep(0.0, 1.0, coc0 * 2.2) : 1.0;
      float w = fgSpread * bgMatch * (zs < z0 ? clamp(cocS * 1.4, 0.0, 1.0) : clamp(max(coc0, cocS * 0.8), 0.0, 1.0));
      if (w > 0.001) {
        acc += sampleLin(uv, ds) * w;
        wSum += w;
      }
    }
  }

  vec3 col = acc / wSum;
  // 大光圈微暗角（f/1.4 角落最多 ~10%，f/5.6+ 為 0）
  float vigAmt = clamp((4.5 - uAperture) / (4.5 - 1.4), 0.0, 1.0) * 0.24;
  if (vigAmt > 0.001) {
    vec2 p = vUv - 0.5;
    float vig = 1.0 - smoothstep(0.18, 0.78, dot(p, p) * 2.0) * vigAmt;
    col *= vig;
  }
  gl_FragColor = vec4(linToSrgb(col), 1.0);
}`,
        depthTest: false,
        depthWrite: false,
        toneMapped: false
      });
      dofScene = new T.Scene();
      dofCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const quad = new T.Mesh(new T.PlaneGeometry(2, 2), dofMat);
      quad.frustumCulled = false;
      dofScene.add(quad);
    }
    dofMat.uniforms.tColor.value = dofRT.texture;
    dofMat.uniforms.tDepth.value = dofRT.depthTexture;
    dofMat.uniforms.uRes.value.set(w, h);
    dofMat.uniforms.uFar.value = cam.far;
    dofMat.uniforms.uFocus.value = Math.max(0.5, curFocus);
    dofMat.uniforms.uFocal.value = st.focal != null ? st.focal : fovToFocal(cam.fov, cam.aspect || 1);
    dofMat.uniforms.uAperture.value = effAperture();
    const isMob = (typeof IOS !== 'undefined' && IOS) || (typeof LITE !== 'undefined' && LITE);
    const scale = Math.min(1.6, Math.max(0.65, Math.min(w, h) / 720));
    dofMat.uniforms.uMaxBlur.value = (isMob ? 10 : 14) * scale;
    dofMat.uniforms.uExp.value = R.toneMappingExposure || 1;
  }

  function render(drawFn) {
    const f = effAperture();
    const hqBusy = typeof HQ !== 'undefined' && (HQ.on || HQ.pano);
    if (f >= 15.5 || hqBusy || !hasDepthTex()) {
      if (dofRT && f >= 15.5) disposeRT();
      drawFn();
      return;
    }
    ensureDOF();
    const prevRT = R.getRenderTarget();
    const prevClear = R.autoClear;
    R.setRenderTarget(dofRT);
    R.autoClear = true;
    R.clear(true, true, true);
    drawFn();
    R.setRenderTarget(prevRT);
    R.autoClear = false;
    R.render(dofScene, dofCam);
    R.autoClear = prevClear;
  }

  /* ---------- 一般瀏覽 UI（#lens-pill 與 #lens-p，雙入口共用） ---------- */
  const el = (t, a = {}, h) => { const e = document.createElement(t); for (const k in a) e.setAttribute(k, a[k]); if (h != null) e.innerHTML = h; return e };
  const pill = el('button', { type: 'button', id: 'lens-pill', hidden: '', 'aria-label': '開啟鏡頭焦段與光圈設定' });
  const panel = el('div', { id: 'lens-p', hidden: '', role: 'dialog', 'aria-label': '鏡頭焦段與光圈' },
    '<div class="ln-hd">' +
      '<div class="ln-t"><b>📷 鏡頭與景深</b><span id="ln-read"></span></div>' +
      '<div class="ln-ac"><button type="button" data-la="reset">重設</button><button type="button" data-la="close" aria-label="關閉">✕</button></div>' +
    '</div>' +
    '<div class="ln-row"><span>焦段</span><div class="ln-chips ln-foc">' +
      PRESETS.map(p => `<button type="button" data-lf="${p.mm == null ? 'auto' : p.mm}">${p.label}${p.sub ? `<small>${p.sub}</small>` : ''}</button>`).join('') +
    '</div></div>' +
    '<div class="ln-row sl"><span></span><div class="ln-slw"><input id="ln-fr" type="range" min="13" max="200" step="1" aria-label="等效焦段 mm"><b id="ln-fv"></b></div></div>' +
    '<div class="ln-row"><span>光圈</span><div class="ln-chips ln-ap">' +
      APERTURES.map(f => `<button type="button" data-lap="${f}">${f >= 15.5 ? 'f/16 關' : fmtF(f)}</button>`).join('') +
    '</div></div>' +
    '<div class="ln-row ln-fc" hidden><span>對焦</span><div class="ln-fcw">' +
      '<div class="ln-chips"><button type="button" data-lfm="auto">自動（注視點）</button><button type="button" data-lfm="lock">鎖定距離</button></div>' +
      '<div class="ln-slw ln-fd"><input id="ln-dr" type="range" min="0" max="1000" step="1" aria-label="對焦距離"><b id="ln-dv"></b></div>' +
    '</div></div>' +
    '<div class="ln-ft"><button type="button" data-la="copy">📍 複製鏡頭參數</button><span id="ln-msg" role="status"></span></div>'
  );
  view.append(pill, panel);

  const distToSlider = d => Math.round(clamp(Math.log(clamp(d, 3, 2000) / 3) / Math.log(2000 / 3), 0, 1) * 1000);
  const sliderToDist = v => 3 * Math.pow(2000 / 3, clamp(+v || 0, 0, 1000) / 1000);

  function syncUI() {
    const f = st.aperture;
    const mmNow = st.focal != null ? st.focal : curFocalMm();
    const pm = presetMatch(st.focal);
    const fovNow = st.focal != null ? focalToFov(st.focal, cam.aspect || 1) : cam.fov;
    const read = panel.querySelector('#ln-read');
    if (read) read.textContent = `${Math.round(mmNow)}mm${pm && pm.sub ? ` (${pm.sub})` : ''} · FOV ${fovNow.toFixed(1)}° · ${fmtF(f)}`;
    panel.querySelectorAll('[data-lf]').forEach(b => {
      const on = b.dataset.lf === 'auto' ? st.focal == null : (st.focal != null && Math.abs(st.focal - +b.dataset.lf) < 0.6);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const fr = panel.querySelector('#ln-fr'), fv = panel.querySelector('#ln-fv');
    if (fr && document.activeElement !== fr) fr.value = Math.round(clamp(mmNow, MIN_MM, MAX_MM));
    if (fv) fv.textContent = (st.focal == null ? '自動 ' : '') + Math.round(mmNow) + 'mm';
    panel.querySelectorAll('[data-lap]').forEach(b => {
      const on = Math.abs(f - +b.dataset.lap) < 0.15;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const fcRow = panel.querySelector('.ln-fc');
    if (fcRow) fcRow.hidden = f >= 15.5;
    panel.querySelectorAll('[data-lfm]').forEach(b => {
      const on = st.focusMode === b.dataset.lfm;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const dr = panel.querySelector('#ln-dr'), dv = panel.querySelector('#ln-dv');
    const fdWrap = panel.querySelector('.ln-fd');
    if (fdWrap) fdWrap.hidden = st.focusMode !== 'lock';
    if (dr && document.activeElement !== dr) dr.value = distToSlider(st.focusDist);
    if (dv) dv.textContent = fmtDist(st.focusMode === 'lock' ? st.focusDist : cam.position.distanceTo(ctl.target));
    const sum = summary();
    pill.hidden = !sum || document.body.classList.contains('tlrec');
    if (sum) pill.textContent = '📷 ' + sum;
    const vb = document.getElementById('v-lens');
    if (vb) {
      vb.classList.toggle('on', open || isCustom());
      vb.textContent = sum ? `📷 鏡頭：${sum}` : '📷 鏡頭焦段與光圈';
    }
  }

  function toggle(force) {
    open = force == null ? !open : !!force;
    panel.hidden = !open;
    syncUI();
  }

  const poseJson = () => {
    const r = n => Math.round(n * 10) / 10;
    const yr = typeof TL !== 'undefined' && TL.on && TL.year ? Math.round(TL.year()) : (typeof YRS !== 'undefined' && YRS.st && YRS.st.Y != null ? Math.round(YRS.st.Y) : 2026);
    const out = {
      pos: [r(cam.position.x), r(cam.position.y), r(cam.position.z)],
      look: [r(ctl.target.x), r(ctl.target.y), r(ctl.target.z)],
      focal: st.focal != null ? Math.round(st.focal) : curFocalMm(),
      fov: r(cam.fov),
      aperture: effAperture(),
      focus: st.focusMode === 'lock' ? r(st.focusDist) : 'auto',
      year: yr
    };
    return out;
  };

  panel.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.la === 'close') { toggle(false); return }
    if (b.dataset.la === 'reset') { reset(); return }
    if (b.dataset.la === 'copy') {
      const txt = JSON.stringify(poseJson());
      let ok = false;
      try { await navigator.clipboard.writeText(txt); ok = true } catch (_) { }
      const msg = panel.querySelector('#ln-msg');
      if (msg) { msg.textContent = ok ? '已複製鏡頭參數' : txt; setTimeout(() => { if (msg.textContent === '已複製鏡頭參數') msg.textContent = '' }, 2600) }
      if (ok && window.__share && __share.toast) __share.toast('已複製鏡頭參數：' + txt);
      return;
    }
    if (b.dataset.lf != null) { setFocal(b.dataset.lf === 'auto' ? null : +b.dataset.lf, false); return }
    if (b.dataset.lap != null) { setAperture(+b.dataset.lap); return }
    if (b.dataset.lfm) { setFocusMode(b.dataset.lfm); return }
  });
  panel.querySelector('#ln-fr').addEventListener('input', e => setFocal(+e.target.value, true));
  panel.querySelector('#ln-dr').addEventListener('input', e => setFocusDist(sliderToDist(e.target.value)));
  pill.addEventListener('click', () => toggle(true));
  addEventListener('keydown', e => { if (e.key === 'Escape' && open) toggle(false) });

  const vBtn = document.getElementById('v-lens');
  if (vBtn) vBtn.addEventListener('click', () => { if (typeof closeTogM === 'function') closeTogM(); toggle() });
  syncUI();

  return {
    PRESETS, APERTURES, MIN_MM, MAX_MM, MIN_F, MAX_F,
    sensorH, focalToFov, fovToFocal, fmtF, fmtDist,
    distToSlider, sliderToDist,
    st, fov, effAperture, effTargetFocus, curFocalMm, summary, isCustom,
    get curFocus() { return curFocus },
    get snapping() { return snapping },
    get open() { return open },
    setFocal, setAperture, setFocusMode, setFocusDist, reset,
    setScript, clearScript, tick, render, disposeRT,
    toggle, syncUI, onChange, poseJson
  };
})();
