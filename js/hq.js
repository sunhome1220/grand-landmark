// 高畫質畫面與全景
// 高畫質渲染：智慧混合模式——室內／大廳烘焙 6 面 360° 環景（可任意轉頭縮放＋隨時拍下）；外觀／俯視自動連拍 5 個微轉角度（預覽可滑動切角＋縮放裁切存相簿）
const HQ = { on: false, pano: false, mode: 'multi', n: 0, N: 24, idx: 0, total: 1, rt: null, acc: [null, null] };
{
  const PANO_SAMPLES = 24, MULTI_SAMPLES = 24, MULTI_DEGS = [-14, -7, 0, 7, 14], MULTI_LABELS = ['-14°', '-7°', '正中', '+7°', '+14°'];
  const PANO_FACES = [
    { dir: [1, 0, 0], up: [0, 1, 0] },   // +X
    { dir: [-1, 0, 0], up: [0, 1, 0] },  // -X
    { dir: [0, 1, 0], up: [0, 0, 1] },   // +Y
    { dir: [0, -1, 0], up: [0, 0, -1] }, // -Y
    { dir: [0, 0, -1], up: [0, 1, 0] },  // -Z
    { dir: [0, 0, 1], up: [0, 1, 0] },   // +Z
  ];
  const faceSz = R.capabilities.maxTextureSize >= 2048 ? 1024 : 512;
  const q2 = (s, o = 0) => [(0.5 + (s + o) * 0.7548776662) % 1, (0.5 + (s + o) * 0.5698402910) % 1];
  const qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new T.PlaneGeometry(2, 2);
  const vSh = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const blend = new T.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, w: { value: 1 } }, vertexShader: vSh, fragmentShader: 'uniform sampler2D a,b;uniform float w;varying vec2 vU;void main(){gl_FragColor=mix(texture2D(a,vU),texture2D(b,vU),w);}', depthTest: false, depthWrite: false });
  const show = new T.ShaderMaterial({ uniforms: { a: { value: null } }, vertexShader: vSh, fragmentShader: 'uniform sampler2D a;varying vec2 vU;void main(){gl_FragColor=texture2D(a,vU);}', depthTest: false, depthWrite: false });
  const panoShow = new T.ShaderMaterial({
    uniforms: { uF0: { value: null }, uF1: { value: null }, uF2: { value: null }, uF3: { value: null }, uF4: { value: null }, uF5: { value: null }, uFwd: { value: new T.Vector3(0, 0, -1) }, uRight: { value: new T.Vector3(1, 0, 0) }, uUp: { value: new T.Vector3(0, 1, 0) }, uAspect: { value: 1 }, uTanHalf: { value: 0.5 }, uHalfTexel: { value: 0.5 / faceSz } },
    vertexShader: vSh,
    fragmentShader: `uniform sampler2D uF0,uF1,uF2,uF3,uF4,uF5;uniform vec3 uFwd,uRight,uUp;uniform float uAspect,uTanHalf,uHalfTexel;varying vec2 vU;
   vec2 clampUV(vec2 uv){return clamp(uv*0.5+0.5,uHalfTexel,1.0-uHalfTexel);}
   void main(){
    vec2 n=vU*2.0-1.0;
    vec3 d=normalize(uFwd+uRight*(n.x*uAspect*uTanHalf)+uUp*(n.y*uTanHalf));
    vec3 ad=abs(d);vec4 c;
    if(ad.x>=ad.y&&ad.x>=ad.z){
     if(d.x>0.0)c=texture2D(uF0,clampUV(vec2(d.z/d.x,d.y/d.x)));
     else c=texture2D(uF1,clampUV(vec2(-d.z/-d.x,d.y/-d.x)));
    }else if(ad.y>=ad.x&&ad.y>=ad.z){
     if(d.y>0.0)c=texture2D(uF2,clampUV(vec2(d.x/d.y,d.z/d.y)));
     else c=texture2D(uF3,clampUV(vec2(d.x/-d.y,-d.z/-d.y)));
    }else{
     if(d.z<0.0)c=texture2D(uF4,clampUV(vec2(d.x/-d.z,d.y/-d.z)));
     else c=texture2D(uF5,clampUV(vec2(-d.x/d.z,d.y/d.z)));
    }
    gl_FragColor=c;
   }`, depthTest: false, depthWrite: false
  });
  const quad = new T.Mesh(geo, blend); quad.frustumCulled = false; qs.add(quad);
  const cubeCam = new T.PerspectiveCamera(90, 1, 0.08, 20000);
  const btn = document.getElementById('v-hq'), hqProg = document.getElementById('hqprog'), hqpLbl = document.getElementById('hqp-lbl'), hqpPct = document.getElementById('hqp-pct'), hqpFill = document.getElementById('hqp-fill'), hqpCancel = document.getElementById('hqp-cancel');
  const hqPanoEl = document.getElementById('hqpano'), hqpZOut = document.getElementById('hqp-zout'), hqpZRst = document.getElementById('hqp-zrst'), hqpZIn = document.getElementById('hqp-zin'), hqpSnap = document.getElementById('hqp-snap'), hqpExit = document.getElementById('hqp-exit');
  const hqmEl = document.getElementById('hqm'), hqmStage = document.getElementById('hqm-stage'), hqmImg = document.getElementById('hqm-img'), hqmMeta = document.getElementById('hqm-meta'), hqmMsg = document.getElementById('hqm-msg'), hqmShare = document.getElementById('hqm-share'), hqmDl = document.getElementById('hqm-dl'), hqmClose = document.getElementById('hqm-close'), hqmX = document.getElementById('hqm-x');
  const hqmZOut = document.getElementById('hqm-zout'), hqmZRst = document.getElementById('hqm-zrst'), hqmZIn = document.getElementById('hqm-zin'), hqmMulti = document.getElementById('hqm-multi'), hqmRng = document.getElementById('hqm-rng'), hqmThumbs = document.getElementById('hqm-thumbs');
  let base = [], saved = null, camSaved = null, meshSaved = [], isunSaved = null, panoFaces = [], bakedShots = [];
  let panoYaw = 0, panoPitch = 0, panoBaseFov = 45, panoZoom = 1, panoPts = new Map(), panoD0 = 0, panoZ0 = 1, panoLast = null;
  let hqShots = [], hqIdx = 0, hqZoom = 1, hqPanX = 0, hqPanY = 0, hqCropUrl = null, hqCropFile = null, hqCropName = '', hqCropTimer = null, hqCanShare = false;
  const canShareFile = file => { try { return !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) } catch (_) { return false } };
  const revokeUrl = u => { if (u && u.startsWith('blob:')) URL.revokeObjectURL(u) };
  const clearCrop = () => { clearTimeout(hqCropTimer); hqCropTimer = null; revokeUrl(hqCropUrl); hqCropUrl = null; hqCropFile = null; hqCropName = '' };
  const updateSaveLabels = () => {
    const cropped = hqZoom > 1.02 && !!hqCropUrl;
    if (hqCanShare) { hqmShare.hidden = false; hqmShare.textContent = cropped ? '📥 存目前構圖到相簿' : '📥 存這張到相簿 / 分享'; hqmDl.classList.remove('pri'); hqmDl.textContent = cropped ? '⬇ 下載目前構圖' : '⬇ 直接下載' }
    else { hqmShare.hidden = true; hqmDl.classList.add('pri'); hqmDl.textContent = cropped ? '⬇ 下載目前構圖 (PNG)' : '⬇ 下載圖片 (PNG)' }
  };
  const hqFilename = degTag => {
    const d = new Date(), p = n => String(n).padStart(2, '0'), ts = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
    const vb = document.getElementById('v-' + curK), raw = (vb && vb.textContent ? vb.textContent : curK).trim(), clean = raw.replace(/[\\/:*?"<>|\s]+/g, '') || curK;
    const dt = degTag ? `-${degTag.replace(/[°+\s]+/g, '')}` : '', dl = degTag ? `・${degTag}` : '';
    if (isI(curK) || curK === 'unit') return { name: `僑蓮雄鋒-${UF}F-${UU}-${clean}${dt}-${ts}.png`, label: `${UF}F ${UU}・${raw}${dl}` };
    return { name: `僑蓮雄鋒-${clean}${dt}-${ts}.png`, label: `${raw}${dl}` }
  };
  const closeHqPreview = () => { clearCrop(); hqmEl.hidden = true; hqmImg.removeAttribute('src'); hqmImg.style.transform = ''; hqShots.forEach(s => revokeUrl(s.url)); hqShots = []; hqmThumbs.innerHTML = ''; hqmMulti.hidden = true; hqZoom = 1; hqPanX = 0; hqPanY = 0 };
  const prepareCrop = () => {
    clearCrop(); const s = hqShots[hqIdx]; if (!s || hqZoom <= 1.02) return updateSaveLabels();
    const dispW = hqmImg.clientWidth, dispH = hqmImg.clientHeight; if (!dispW || !dispH) return;
    const u0 = Math.max(0, 0.5 - (dispW / 2 + hqPanX) / (dispW * hqZoom)), u1 = Math.min(1, 0.5 + (dispW / 2 - hqPanX) / (dispW * hqZoom));
    const v0 = Math.max(0, 0.5 - (dispH / 2 + hqPanY) / (dispH * hqZoom)), v1 = Math.min(1, 0.5 + (dispH / 2 - hqPanY) / (dispH * hqZoom));
    const sx = Math.round(u0 * s.w), sy = Math.round(v0 * s.h), sw = Math.max(1, Math.round((u1 - u0) * s.w)), sh = Math.max(1, Math.round((v1 - v0) * s.h));
    const cv = document.createElement('canvas'); cv.width = sw; cv.height = sh; cv.getContext('2d').drawImage(s.canvas, sx, sy, sw, sh, 0, 0, sw, sh);
    const name = s.name.replace(/\.png$/i, '-crop.png'), tok = hqIdx + ':' + hqZoom.toFixed(2) + ':' + Math.round(hqPanX) + ':' + Math.round(hqPanY);
    cv.toBlob(blob => {
      if (hqZoom <= 1.02 || tok !== (hqIdx + ':' + hqZoom.toFixed(2) + ':' + Math.round(hqPanX) + ':' + Math.round(hqPanY))) return;
      if (blob) { let f = null; try { f = new File([blob], name, { type: 'image/png' }) } catch (_) { } hqCropUrl = URL.createObjectURL(blob); hqCropFile = f; hqCropName = name }
      else { hqCropUrl = cv.toDataURL('image/png'); hqCropFile = null; hqCropName = name }
      hqmMeta.textContent = `${s.label}｜裁切 ${sw} × ${sh} PNG`; updateSaveLabels()
    }, 'image/png')
  };
  const setHqTransform = (z, px = hqPanX, py = hqPanY) => {
    hqZoom = Math.max(1, Math.min(3, z));
    const w = hqmImg.clientWidth || 1, h = hqmImg.clientHeight || 1, mx = Math.max(0, (w * hqZoom - w) / 2), my = Math.max(0, (h * hqZoom - h) / 2);
    hqPanX = hqZoom <= 1.01 ? 0 : Math.max(-mx, Math.min(mx, px)); hqPanY = hqZoom <= 1.01 ? 0 : Math.max(-my, Math.min(my, py));
    hqmImg.style.transform = hqZoom <= 1.01 ? '' : `translate(${hqPanX.toFixed(1)}px,${hqPanY.toFixed(1)}px) scale(${hqZoom.toFixed(3)})`;
    hqmZRst.textContent = Math.round(hqZoom * 100) + '%';
    const s = hqShots[hqIdx]; if (s) hqmMeta.textContent = `${s.label}｜${s.w} × ${s.h} PNG`;
    if (hqZoom <= 1.02) { clearCrop(); updateSaveLabels() } else { clearTimeout(hqCropTimer); hqCropTimer = setTimeout(prepareCrop, 140) }
  };
  const selectHqShot = (idx, keepZoom = false) => {
    if (!hqShots.length) return; hqIdx = Math.max(0, Math.min(hqShots.length - 1, idx)); const s = hqShots[hqIdx];
    hqmImg.src = s.url; hqmMeta.textContent = `${s.label}｜${s.w} × ${s.h} PNG`; hqmRng.value = hqIdx;
    hqmThumbs.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === hqIdx));
    hqCanShare = canShareFile(s.file); if (!keepZoom) setHqTransform(1, 0, 0); else setHqTransform(hqZoom, hqPanX, hqPanY);
    hqmMsg.textContent = hqShots.length > 1 ? (hqCanShare ? '左右滑動或點縮圖切角度；放大可微調構圖並存到相簿' : '左右滑動或點縮圖切角度；放大可裁切構圖並下載 PNG') : (hqCanShare ? '手機點「存這張到相簿 / 分享」選「儲存影像」，或放大裁切／長按存圖' : '確認預覽後點下方下載，或放大裁切／右鍵另存圖片');
    updateSaveLabels()
  };
  const getActiveSave = () => { if (hqZoom > 1.02 && hqCropUrl) return { url: hqCropUrl, file: hqCropFile, name: hqCropName }; const s = hqShots[hqIdx]; return s ? { url: s.url, file: s.file, name: s.name } : null };
  const triggerHqDownload = () => { const t = getActiveSave(); if (!t) return; const a = document.createElement('a'); a.href = t.url; a.download = t.name; document.body.appendChild(a); a.click(); a.remove() };
  const canvasToShot = raw => new Promise(res => {
    const { name, label } = hqFilename(raw.degLabel);
    raw.canvas.toBlob(blob => {
      if (blob) { let f = null; try { f = new File([blob], name, { type: 'image/png' }) } catch (_) { } res({ ...raw, name, label, url: URL.createObjectURL(blob), file: f }) }
      else res({ ...raw, name, label, url: raw.canvas.toDataURL('image/png'), file: null })
    }, 'image/png')
  });
  const openHqPreview = async (rawShots, startIdx = 0) => {
    closeHqPreview(); hqShots = await Promise.all(rawShots.map(canvasToShot));
    if (!hqShots.length) return;
    if (hqShots.length > 1) {
      hqmMulti.hidden = false; hqmRng.max = hqShots.length - 1;
      hqmThumbs.innerHTML = hqShots.map((s, i) => `<button type="button" data-i="${i}"><img src="${s.url}" alt="${s.degLabel}"><span>${s.degLabel}</span></button>`).join('');
      hqmThumbs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => selectHqShot(+b.dataset.i)))
    }
    else hqmMulti.hidden = true;
    hqmEl.hidden = false; selectHqShot(startIdx)
  };
  const mk = (w, h) => {
    const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping, encoding: T.sRGBEncoding };
    if (!HQ.rt || HQ.rt.width !== w || HQ.rt.height !== h) { [HQ.rt, ...HQ.acc].forEach(r => r && r.dispose()); HQ.rt = new T.WebGLRenderTarget(w, h, o); HQ.acc = [new T.WebGLRenderTarget(w, h, o), new T.WebGLRenderTarget(w, h, o)] }
  };
  const disposePanoFaces = () => { panoFaces.forEach(r => r && r.dispose()); panoFaces = [] };
  const setShadowSize = (l, sz) => { if (l.shadow.mapSize.x !== sz) { if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null } l.shadow.mapSize.set(sz, sz) } };
  const restoreScene = () => {
    for (const { l, kind, prev } of base) { l.position.copy(prev.pos); l.castShadow = prev.cast; if (kind === 'wlp') setShadowSize(l, 256); else { setShadowSize(l, prev.sz); if (!prev.cast && l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null } } }
    base = []; if (isunSaved && typeof ISUN !== 'undefined') { ISUN.position.copy(isunSaved.pos); ISUN.castShadow = isunSaved.cast; isunSaved = null }
    if (saved) sun.position.copy(saved[0]);
    for (const [o, cs, rs] of meshSaved) { o.castShadow = cs; o.receiveShadow = rs } meshSaved = [];
    if (camSaved) { cam.position.copy(camSaved.p); cam.lookAt(camSaved.t); cam.fov = camSaved.fov; cam.zoom = camSaved.zoom; cam.clearViewOffset(); cam.updateProjectionMatrix() }
    else cam.clearViewOffset();
    if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.applyLights();
    if (typeof AIRFLOW !== 'undefined') AIRFLOW.setHqHidden(false);
    markShadow(true, true)
  };
  const applyLightJitter = s => {
    base.forEach(({ l, kind, prev }, i) => {
      const [fu, fv] = q2(s, 37 + i * 13);
      if (kind === 'wlp' && prev.win) { const w = prev.win; l.position.set(w.x0 + (w.x1 - w.x0) * fu - w.nx * .35, IN.FY + w.y0 + (w.y1 - w.y0) * fv, w.z0 + (w.z1 - w.z0) * fu - w.nz * .35) }
      else if (kind === 'ilt') { const r = .15; l.position.set(prev.pos.x + (fu - .5) * r * 2, prev.pos.y, prev.pos.z + (fv - .5) * r * 2) }
      else { const r = .25; l.position.set(prev.pos.x + (fu - .5) * r, prev.pos.y + (fv - .5) * r * .4, prev.pos.z + (fu - .5) * r) }
    });
    if (saved && saved[1] && isunSaved && typeof ISUN !== 'undefined') { const [fu, fv] = q2(s, 199), r = .45; ISUN.position.set(isunSaved.pos.x + (fu - .5) * r * 2, isunSaved.pos.y + (fv - .5) * r * 1.5, isunSaved.pos.z + (fu - .5) * r * 2) }
    else if (saved && !saved[1]) { const [fu, fv] = q2(s, 199); sun.position.set(saved[0].x + (fu - .5) * 12, saved[0].y, saved[0].z + (fv - .5) * 12) }
  };
  const setPanoZoom = z => { panoZoom = Math.max(0.55, Math.min(4.5, z)); hqpZRst.textContent = panoZoom.toFixed(1) + '×' };
  const enterPano = () => {
    const f = new T.Vector3().subVectors(camSaved.t, camSaved.p).normalize();
    panoYaw = Math.atan2(f.x, -f.z); panoPitch = Math.asin(Math.max(-1, Math.min(1, f.y))); panoBaseFov = camSaved.fov; setPanoZoom(camSaved.zoom || 1);
    panoShow.uniforms.uF0.value = panoFaces[0].texture; panoShow.uniforms.uF1.value = panoFaces[1].texture; panoShow.uniforms.uF2.value = panoFaces[2].texture;
    panoShow.uniforms.uF3.value = panoFaces[3].texture; panoShow.uniforms.uF4.value = panoFaces[4].texture; panoShow.uniforms.uF5.value = panoFaces[5].texture;
    panoShow.uniforms.uHalfTexel.value = 0.5 / faceSz;
    HQ.pano = true; document.body.classList.add('hqpano'); ctl.enabled = false; mmEl.style.visibility = 'hidden'; hud.style.visibility = 'hidden'; hqPanoEl.hidden = false;
    btn.classList.add('on'); btn.textContent = '✕ 退出環景'
  };
  HQ.exitPano = () => {
    if (!HQ.pano) return; HQ.pano = false; hqPanoEl.hidden = true; focFree(); document.body.classList.remove('hqpano'); panoPts.clear(); panoD0 = 0; panoLast = null;
    btn.classList.remove('on');  disposePanoFaces();
    ctl.enabled = true; mmEl.style.visibility = ''; hud.style.visibility = '';
    const dist = Math.max(0.3, cam.position.distanceTo(ctl.target)), cp = Math.cos(panoPitch);
    const dir = new T.Vector3(Math.sin(panoYaw) * cp, Math.sin(panoPitch), -Math.cos(panoYaw) * cp);
    ctl.target.copy(cam.position).addScaledVector(dir, dist); cam.zoom = Math.max(0.8, Math.min(5, panoZoom)); cam.updateProjectionMatrix(); applyDpr(curDpr); markShadow(true, true)
  };
  const foc = { key: '', t: 0, n: 0, N: PANO_SAMPLES, rts: null, w: 0, h: 0, lit: false };
  const focCam = new T.PerspectiveCamera(45, 1, .08, 20000);
  const focKey = () => [panoYaw.toFixed(4), panoPitch.toFixed(4), panoZoom.toFixed(3), view.clientWidth, view.clientHeight].join('|');
  const mkRts = (w, h) => { const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping, encoding: T.sRGBEncoding }; return [0, 1, 2].map(() => new T.WebGLRenderTarget(w, h, o)) };
  const focSetup = (w, h) => { if (!foc.rts || foc.w !== w || foc.h !== h) { if (foc.rts) foc.rts.forEach(r => r.dispose()); foc.rts = mkRts(w, h); foc.w = w; foc.h = h } };
  const focFree = () => { if (foc.lit) { restoreScene(); foc.lit = false } if (foc.rts) foc.rts.forEach(r => r.dispose()); foc.rts = null; foc.n = 0; foc.key = ''; foc.w = foc.h = 0 };
  const focSample = (rts, w, h, n) => {
    const [ju, jv] = q2(n); applyLightJitter(n); const cp = Math.cos(panoPitch), c = focCam;
    c.position.copy(camSaved.p); c.up.set(0, 1, 0); c.lookAt(camSaved.p.x + Math.sin(panoYaw) * cp, camSaved.p.y + Math.sin(panoPitch), camSaved.p.z - Math.cos(panoYaw) * cp);
    c.fov = 2 * Math.atan(Math.tan(panoBaseFov * Math.PI / 360) / panoZoom) * 180 / Math.PI; c.aspect = w / h; c.near = cam.near; c.far = cam.far; c.setViewOffset(w, h, ju - .5, jv - .5, w, h); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    R.setRenderTarget(rts[2]); R.clear(); R.shadowMap.needsUpdate = true; R.render(S, c); if (IG.visible) { R.autoClear = false; R.shadowMap.needsUpdate = true; R.render(IS, c); R.autoClear = true }
    quad.material = blend; blend.uniforms.a.value = rts[n % 2].texture; blend.uniforms.b.value = rts[2].texture; blend.uniforms.w.value = 1 / (n + 1); R.setRenderTarget(rts[(n + 1) % 2]); R.render(qs, qc)
  };
  /* 「拍下這個角度」：照目前角度重算，解析度為螢幕的 2 倍（iPhone 長邊上限 2048、電腦 4096） */
  const snapSharp = () => {
    const v = R.getDrawingBufferSize(new T.Vector2()), cap = IOS ? 2048 : 4096, sc = Math.min(2, cap / Math.max(v.x, v.y)), w = Math.round(v.x * sc), h = Math.round(v.y * sc);
    const rts = mkRts(w, h); prepLights(); for (let n = 0; n < PANO_SAMPLES; n++) focSample(rts, w, h, n); restoreScene();
    const out = rts[PANO_SAMPLES % 2], px = new Uint8Array(w * h * 4); R.readRenderTargetPixels(out, 0, 0, w, h, px); R.setRenderTarget(null); rts.forEach(r => r.dispose());
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
    for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; g.putImageData(im, 0, 0); return cv
  };
  HQ.renderPano = () => {
    const cp = Math.cos(panoPitch), sp = Math.sin(panoPitch), sy = Math.sin(panoYaw), cy = Math.cos(panoYaw);
    panoShow.uniforms.uFwd.value.set(sy * cp, sp, -cy * cp); panoShow.uniforms.uRight.value.set(cy, 0, sy); panoShow.uniforms.uUp.value.set(-sy * sp, cp, cy * sp);
    panoShow.uniforms.uAspect.value = view.clientWidth / Math.max(1, view.clientHeight);
    panoShow.uniforms.uTanHalf.value = Math.tan(panoBaseFov * Math.PI / 360) / panoZoom;
    /* 停下來 0.35 秒後，用目前方向與放大倍率直接重算一張（相機抖動＋光源抖動累積），不再只是把環景貼圖拉大 */
    const k = focKey(); if (k !== foc.key) { foc.key = k; foc.t = performance.now(); if (foc.n) { foc.n = 0; if (foc.lit) { restoreScene(); foc.lit = false } } }
    const v = R.getDrawingBufferSize(new T.Vector2());
    if (panoPts.size === 0 && performance.now() - foc.t > 350 && foc.n < foc.N) {
      if (!foc.lit) { prepLights(); foc.lit = true } focSetup(v.x, v.y);
      const t0 = performance.now(); while (foc.n < foc.N && performance.now() - t0 < 24) focSample(foc.rts, v.x, v.y, foc.n++);
      if (foc.n >= foc.N) { restoreScene(); foc.lit = false }
    }
    R.setRenderTarget(null);
    if (foc.n >= 3) { quad.material = show; show.uniforms.a.value = foc.rts[foc.n % 2].texture } else quad.material = panoShow;
    R.render(qs, qc);
    hqpZRst.classList.toggle('sharp', foc.n >= foc.N);
    needle.setAttribute('transform', `rotate(${-panoYaw * 180 / Math.PI})`)
  };
  const prepLights = () => {
    if (IG.visible) {
      if (typeof AIRFLOW !== 'undefined') AIRFLOW.setHqHidden(true);
      IG.traverse(o => {
        if (!o.isMesh) return; meshSaved.push([o, o.castShadow, o.receiveShadow]);
        const mats = [].concat(o.material); const isTrans = mats.some(m => m.transparent || m === CSHM || m === IM.mGlass || m === IM.mGlass2 || m === IM.mFrost);
        const isLed = mats.some(m => m === IM.mLed || m === IM.mLedB || m === IM.mLedC);
        if (o === IN.shadowCeil) { o.castShadow = true; o.receiveShadow = false }
        else if (o.userData.noShadow || o.userData.mepRaw || o.userData.mepVis) { o.castShadow = false }
        else if (!isTrans && !isLed && o !== (typeof DAYLIGHT !== 'undefined' && DAYLIGHT.getHeatMesh())) { o.castShadow = true; o.receiveShadow = true }
      });
      if (typeof ISUN !== 'undefined' && ISUN.intensity > 0) isunSaved = { pos: ISUN.position.clone(), cast: ISUN.castShadow };
      const activeWlp = WLP.filter(l => l.intensity > 0.05 && l.userData.win).slice(0, 4);
      const activeIlt = ILT.filter(l => l.intensity > 0);
      for (const l of activeWlp) { const prev = { pos: l.position.clone(), cast: l.castShadow, sz: l.shadow.mapSize.x, win: l.userData.win }; l.castShadow = true; l.visible = true; setShadowSize(l, 512); l.shadow.bias = -.003; l.shadow.camera.near = .15; l.shadow.camera.far = 9; base.push({ l, kind: 'wlp', prev }) }
      for (const l of activeIlt) { const prev = { pos: l.position.clone(), cast: l.castShadow, sz: l.shadow.mapSize.x }; l.castShadow = true; l.visible = true; setShadowSize(l, 512); l.shadow.bias = -.003; l.shadow.camera.near = .1; l.shadow.camera.far = 9; base.push({ l, kind: 'ilt', prev }) }
    }
  };
  HQ.start = () => {
    if (HQ.pano) HQ.exitPano(); if (HQ.on) HQ.stop(); closeHqPreview(); anim = null; applyDpr(MAX_DPR); cam.fov = wantFov(); cam.updateProjectionMatrix();
    HQ.mode = (FPM.on || curK === 'lobby') ? 'pano' : 'multi';
    camSaved = { p: cam.position.clone(), t: ctl.target.clone(), fov: cam.fov, zoom: cam.zoom };
    saved = [sun.position.clone(), IG.visible]; meshSaved = []; base = []; isunSaved = null; bakedShots = [];
    if (HQ.mode === 'pano') {
      disposePanoFaces(); mk(faceSz, faceSz);
      const fo = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping, encoding: T.sRGBEncoding };
      panoFaces = [...Array(6)].map(() => new T.WebGLRenderTarget(faceSz, faceSz, fo));
      HQ.idx = 0; HQ.n = 0; HQ.N = PANO_SAMPLES; HQ.total = 6; hqpLbl.textContent = '📷 高畫質 360° 環景渲染中（1/6 面）'
    }
    else {
      const v = R.getDrawingBufferSize(new T.Vector2()); mk(v.x, v.y);
      HQ.idx = 0; HQ.n = 0; HQ.N = MULTI_SAMPLES; HQ.total = MULTI_DEGS.length; hqpLbl.textContent = `📷 高畫質多角度渲染中（1/${HQ.total} 張）`
    }
    prepLights();
    HQ.on = true; btn.classList.add('on'); btn.textContent = '渲染中 0%'; hqpPct.textContent = '0%'; hqpFill.style.width = '0%'; hqProg.hidden = false; ctl.enabled = false; mmEl.style.visibility = 'hidden'
  };
  HQ.stop = () => {
    if (!HQ.on) return; HQ.on = false; btn.classList.remove('on');  hqProg.hidden = true; ctl.enabled = true; mmEl.style.visibility = '';
    if (HQ.mode === 'pano') disposePanoFaces(); bakedShots = []; restoreScene(); camSaved = null; applyDpr(curDpr); markShadow(true, true)
  };
  HQ.step = () => {
    const t0 = performance.now(), v = R.getDrawingBufferSize(new T.Vector2());
    if (HQ.mode === 'multi' && (!HQ.rt || HQ.rt.width !== v.x || HQ.rt.height !== v.y)) { mk(v.x, v.y); HQ.n = 0 }
    let done = 0;
    while (HQ.on && done < 2 && (done === 0 || performance.now() - t0 < 22)) {
      const [ju, jv] = q2(HQ.n), jx = ju - .5, jy = jv - .5; applyLightJitter(HQ.n);
      if (HQ.mode === 'pano') {
        const face = PANO_FACES[HQ.idx];
        cubeCam.position.copy(camSaved.p); cubeCam.up.set(...face.up); cubeCam.lookAt(camSaved.p.x + face.dir[0], camSaved.p.y + face.dir[1], camSaved.p.z + face.dir[2]);
        cubeCam.setViewOffset(faceSz, faceSz, jx, jy, faceSz, faceSz); cubeCam.updateMatrixWorld(true);
        R.setRenderTarget(HQ.rt); R.clear(); R.shadowMap.needsUpdate = true; R.render(S, cubeCam); if (IG.visible) { R.autoClear = false; R.shadowMap.needsUpdate = true; R.render(IS, cubeCam); R.autoClear = true }
        const isLast = HQ.n === HQ.N - 1, src = HQ.acc[HQ.n % 2], dst = isLast ? panoFaces[HQ.idx] : HQ.acc[(HQ.n + 1) % 2];
        quad.material = blend; blend.uniforms.a.value = src.texture; blend.uniforms.b.value = HQ.rt.texture; blend.uniforms.w.value = 1 / (HQ.n + 1);
        R.setRenderTarget(dst); R.render(qs, qc); HQ.n++; done++;
        const pct = Math.round((HQ.idx * HQ.N + HQ.n) / (6 * HQ.N) * 100) + '%';
        btn.textContent = `環景 ${pct}`; hqpPct.textContent = pct; hqpFill.style.width = pct;
        hqpLbl.textContent = `📷 高畫質 360° 環景渲染中（${Math.min(6, HQ.idx + 1)}/6 面）`;
        if (HQ.n >= HQ.N) { HQ.idx++; HQ.n = 0; if (HQ.idx >= 6) { restoreScene(); HQ.on = false; hqProg.hidden = true; enterPano(); return } }
      } else {
        const deg = MULTI_DEGS[HQ.idx], ang = deg * Math.PI / 180, ca = Math.cos(ang), sa = Math.sin(ang);
        const dx = camSaved.p.x - camSaved.t.x, dy = camSaved.p.y - camSaved.t.y, dz = camSaved.p.z - camSaved.t.z;
        cam.position.set(camSaved.t.x + dx * ca + dz * sa, Math.max(1.5, camSaved.t.y + dy), camSaved.t.z - dx * sa + dz * ca);
        cam.fov = camSaved.fov; cam.zoom = camSaved.zoom; cam.lookAt(camSaved.t); cam.setViewOffset(v.x, v.y, jx, jy, v.x, v.y); cam.updateMatrixWorld(true);
        R.setRenderTarget(HQ.rt); R.clear(); R.shadowMap.needsUpdate = true; R.render(S, cam); if (IG.visible) { R.autoClear = false; R.shadowMap.needsUpdate = true; R.render(IS, cam); R.autoClear = true }
        const src = HQ.acc[HQ.n % 2], dst = HQ.acc[(HQ.n + 1) % 2]; quad.material = blend; blend.uniforms.a.value = src.texture; blend.uniforms.b.value = HQ.rt.texture; blend.uniforms.w.value = 1 / (HQ.n + 1);
        R.setRenderTarget(dst); R.render(qs, qc); HQ.n++; done++;
        const pct = Math.round((HQ.idx * HQ.N + HQ.n) / (HQ.total * HQ.N) * 100) + '%';
        btn.textContent = `渲染中 ${pct}`; hqpPct.textContent = pct; hqpFill.style.width = pct;
        hqpLbl.textContent = `📷 高畫質多角度渲染中（${Math.min(HQ.total, HQ.idx + 1)}/${HQ.total} 張）`;
        if (HQ.n >= HQ.N) {
          R.setRenderTarget(null); quad.material = show; show.uniforms.a.value = HQ.acc[HQ.n % 2].texture; R.render(qs, qc);
          const srcCv = R.domElement, snap = document.createElement('canvas'); snap.width = srcCv.width; snap.height = srcCv.height; snap.getContext('2d').drawImage(srcCv, 0, 0);
          bakedShots.push({ canvas: snap, w: snap.width, h: snap.height, deg, degLabel: MULTI_LABELS[HQ.idx] });
          HQ.idx++; HQ.n = 0;
          if (HQ.idx >= HQ.total) { const shots = bakedShots.slice(); HQ.stop(); openHqPreview(shots, 2); return }
        }
      }
    }
    R.setRenderTarget(null); quad.material = show; show.uniforms.a.value = (HQ.mode === 'pano' && HQ.n === 0 && HQ.idx > 0 ? panoFaces[HQ.idx - 1] : HQ.acc[HQ.n % 2]).texture; R.render(qs, qc)
  };
  const stopAllHQ = () => { if (HQ.on) HQ.stop(); if (HQ.pano) HQ.exitPano() };
  btn.addEventListener('click', () => { if (HQ.pano) HQ.exitPano(); else if (HQ.on) HQ.stop(); else HQ.start() });
  hqpCancel.addEventListener('click', () => HQ.stop());
  hqpExit.addEventListener('click', () => HQ.exitPano());
  hqpZOut.addEventListener('click', () => setPanoZoom(panoZoom / 1.25));
  hqpZRst.addEventListener('click', () => setPanoZoom(1));
  hqpZIn.addEventListener('click', () => setPanoZoom(panoZoom * 1.25));
  hqpSnap.addEventListener('click', () => { if (!HQ.pano) return; const t = hqpSnap.textContent; hqpSnap.textContent = '⏳ 重新計算中…'; hqpSnap.disabled = true; setTimeout(() => { let cv = null; try { cv = snapSharp() } catch (e) { console.warn('snap', e) } hqpSnap.textContent = t; hqpSnap.disabled = false; foc.key = ''; if (cv) openHqPreview([{ canvas: cv, w: cv.width, h: cv.height, deg: null, degLabel: '目前角度・' + cv.width + '×' + cv.height }], 0) }, 60) });
  hqPanoEl.addEventListener('pointerdown', e => {
    if (e.target.closest('.hqp-bar')) return; hqPanoEl.setPointerCapture(e.pointerId); panoPts.set(e.pointerId, [e.clientX, e.clientY]);
    if (panoPts.size === 1) { panoLast = [e.clientX, e.clientY]; hqPanoEl.classList.add('drag') }
    else if (panoPts.size === 2) { const [a, b] = [...panoPts.values()]; panoD0 = Math.hypot(a[0] - b[0], a[1] - b[1]); panoZ0 = panoZoom; panoLast = null }
  });
  hqPanoEl.addEventListener('pointermove', e => {
    if (!panoPts.has(e.pointerId)) return; panoPts.set(e.pointerId, [e.clientX, e.clientY]);
    if (panoPts.size === 2 && panoD0) { const [a, b] = [...panoPts.values()]; setPanoZoom(panoZ0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / panoD0) }
    else if (panoPts.size === 1 && panoLast) {
      const dx = e.clientX - panoLast[0], dy = e.clientY - panoLast[1]; panoLast = [e.clientX, e.clientY];
      const sens = (2 * Math.atan(Math.tan(panoBaseFov * Math.PI / 360) / panoZoom)) / Math.max(200, view.clientHeight);
      panoYaw -= dx * sens; panoPitch = Math.max(-1.42, Math.min(1.42, panoPitch + dy * sens))
    }
  });
  const panoUp = e => { panoPts.delete(e.pointerId); if (panoPts.size < 2) panoD0 = 0; if (panoPts.size === 1) { panoLast = [...panoPts.values()][0] } else if (panoPts.size === 0) { panoLast = null; hqPanoEl.classList.remove('drag') } };
  hqPanoEl.addEventListener('pointerup', panoUp); hqPanoEl.addEventListener('pointercancel', panoUp);
  hqPanoEl.addEventListener('wheel', e => { e.preventDefault(); setPanoZoom(panoZoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12)) }, { passive: false });
  hqmX.addEventListener('click', closeHqPreview);
  hqmClose.addEventListener('click', closeHqPreview);
  hqmEl.addEventListener('click', e => { if (e.target === hqmEl) closeHqPreview() });
  hqmZOut.addEventListener('click', () => setHqTransform(hqZoom / 1.25));
  hqmZRst.addEventListener('click', () => setHqTransform(1, 0, 0));
  hqmZIn.addEventListener('click', () => setHqTransform(hqZoom * 1.25));
  hqmRng.addEventListener('input', e => selectHqShot(+e.target.value));
  {
    const pts = new Map(); let d0 = 0, z0 = 1, lastP = null, scrubX = 0, scrubIdx = 0;
    hqmStage.addEventListener('pointerdown', e => {
      hqmStage.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) { lastP = [e.clientX, e.clientY]; scrubX = e.clientX; scrubIdx = hqIdx; hqmStage.classList.add('drag') }
      else if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = hqZoom; lastP = null }
    });
    hqmStage.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2 && d0) { const [a, b] = [...pts.values()]; setHqTransform(z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / d0) }
      else if (pts.size === 1 && lastP) {
        const dx = e.clientX - lastP[0], dy = e.clientY - lastP[1]; lastP = [e.clientX, e.clientY];
        if (hqZoom > 1.02) setHqTransform(hqZoom, hqPanX + dx, hqPanY + dy);
        else if (hqShots.length > 1) { const step = Math.round((e.clientX - scrubX) / 38), ni = Math.max(0, Math.min(hqShots.length - 1, scrubIdx + step)); if (ni !== hqIdx) selectHqShot(ni) }
      }
    });
    const mUp = e => { pts.delete(e.pointerId); if (pts.size < 2) d0 = 0; if (pts.size === 1) { lastP = [...pts.values()][0] } else if (pts.size === 0) { lastP = null; hqmStage.classList.remove('drag') } };
    hqmStage.addEventListener('pointerup', mUp); hqmStage.addEventListener('pointercancel', mUp);
    hqmStage.addEventListener('wheel', e => { e.preventDefault(); setHqTransform(hqZoom * (e.deltaY < 0 ? 1.14 : 1 / 1.14)) }, { passive: false })
  }
  hqmDl.addEventListener('click', () => { triggerHqDownload(); hqmMsg.textContent = hqZoom > 1.02 ? '✅ 已開始下載目前裁切構圖 PNG' : '✅ 已開始下載 PNG（手機亦可長按上方圖片存入相簿）' });
  hqmShare.addEventListener('click', async () => {
    const t = getActiveSave(); if (!t || !t.file || !navigator.share) { triggerHqDownload(); return }
    try { await navigator.share({ files: [t.file], title: '僑蓮雄鋒 3D 高畫質渲染圖' }); hqmMsg.textContent = '✅ 已開啟儲存／分享選單' }
    catch (err) { if (err && err.name === 'AbortError') return; triggerHqDownload(); hqmMsg.textContent = '已改用下載；若未存入相簿，請長按上方圖片儲存' }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!hqmEl.hidden) closeHqPreview(); else if (HQ.on) HQ.stop(); else if (HQ.pano) HQ.exitPano() } });
  document.getElementById('bar').addEventListener('click', stopAllHQ); document.getElementById('deco').addEventListener('click', stopAllHQ);
  for (const id of ['v-night', 'v-fw', 'v-yb', 'v-jn', 'v-d8', 'v-lbl', 'v-stn', 'v-fs', 'v-app']) document.getElementById(id).addEventListener('click', stopAllHQ)
}
