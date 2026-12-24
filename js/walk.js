// 室內走動與小地圖
// 室內移動：限制在該戶範圍內，視線高度固定
function clampIn(p) {
  if (!IG.visible || !IN.P) return p; const [a0, b0] = IN.PT(IN.P.bb[0], IN.P.bb[1]), [a1, b1] = IN.PT(IN.P.bb[2], IN.P.bb[3]);
  if (curK === 'i9') { const l = tower.worldToLocal(p.clone()), c = (v, a, b) => Math.min(Math.max(v, a), b); l.z = c(l.z, -4.8, 4.8); l.x = c(l.x, Math.abs(l.z) > 3.3 ? -2.8 : -5, 1.25); if (l.x < 0 && Math.abs(l.z) < 3.3) l.z = c(l.z, -.55, .55); return tower.localToWorld(l) }   /* 梯廳：只在公共走道裡走 */
  const l = tower.worldToLocal(p.clone()); l.x = Math.min(Math.max(l.x, Math.min(a0, a1) + .35), Math.max(a0, a1) - .35); l.z = Math.min(Math.max(l.z, Math.min(b0, b1) + .35), Math.max(b0, b1) - .35); return tower.localToWorld(l)
}
const ROOF = k => k === 'bld' && typeof FIND !== 'undefined' && FIND.roof();   /* 各棟頂樓：點屋頂地面走動（Sean 2026/12/23） */
const WALK = k => isI(k) || k === 'lobby' || k === 'street' || ROOF(k);
const vis = o => { for (; o; o = o.parent)if (!o.visible) return false; return true };
function walk(d) { if (!WALK(curK)) return; anim = null; const n = cam.position.clone().add(d); const c = IG.visible && isI(curK) ? clampIn(n) : ROOF(curK) ? FIND.stroll(n) : n; const dd = c.sub(cam.position); cam.position.add(dd); ctl.target.add(dd) }
// 街景式移動：室內（第一人稱）單指拖曳只轉頭；「點一下地板」才走過去，地上先出現落點圈；外觀仍是雙擊移過去
// 小地圖：左上角俯視該戶平面，藍點＋扇形＝人站的位置與面向；點小地圖也能直接走到那裡
const PEG = new T.Group(); PEG.layers.set(1); const PEGScene = new T.Scene(); PEGScene.add(PEG);
const mmS = new T.Scene(), mmC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), mmShow = new T.ShaderMaterial({ uniforms: { a: { value: null } }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D a;varying vec2 vU;void main(){gl_FragColor=texture2D(a,vU);}', depthTest: false, depthWrite: false }), mmQuad = new T.Mesh(new T.PlaneGeometry(2, 2), mmShow); mmQuad.frustumCulled = false; mmS.add(mmQuad);
{
  const dot = new T.Mesh(new T.CircleGeometry(.32, 24), new T.MeshBasicMaterial({ color: 0x1a73e8, depthTest: false, transparent: true }));
  const rim = new T.Mesh(new T.RingGeometry(.32, .42, 24), new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true }));
  const fan = new T.Mesh(new T.CircleGeometry(1.6, 24, Math.PI / 2 - .55, 1.1), new T.MeshBasicMaterial({ color: 0x1a73e8, transparent: true, opacity: .35, depthTest: false }));
  for (const o of [fan, rim, dot]) { o.rotation.x = -Math.PI / 2; o.renderOrder = 20; o.layers.set(1); PEG.add(o) }
}
const RING = new T.Mesh(new T.RingGeometry(.22, .3, 32), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); RING.rotation.x = -Math.PI / 2; RING.renderOrder = 15; S.add(RING);
const mmEl = document.createElement('div'); mmEl.id = 'mmap'; mmEl.innerHTML = '<span>點圖移動・拖曳換位</span><button class="mmc" aria-label="關閉小地圖">✕</button><button class="mmx" aria-label="放大平面圖">⤢</button><button class="mmo" aria-label="打開小地圖">🗺️</button>'; view.appendChild(mmEl);
mmEl.querySelector('.mmx').addEventListener('click', e => { e.stopPropagation(); MM.big = !MM.big; MM.dirty = true; mmEl.classList.toggle('big', MM.big); e.currentTarget.textContent = MM.big ? '✕' : '⤢'; e.currentTarget.setAttribute('aria-label', MM.big ? '縮小平面圖' : '放大平面圖') });
/* 小地圖位置（Sean 12/23：可關閉或換位置）：靠左或靠右、上下自由，記在 qiaolian-mm；上下界避開上方按鈕與下方選單 */
const MP = (() => { try { const v = JSON.parse(localStorage.getItem('qiaolian-mm')); if (v && (v.s === 'l' || v.s === 'r') && v.f >= 0 && v.f <= 1) return { s: v.s, f: v.f, off: !!v.off } } catch (_) { } return { s: 'l', f: 0, off: false } })();
const mpSave = () => { try { localStorage.setItem('qiaolian-mm', JSON.stringify(MP)) } catch (_) { } };
const mpB = { t: -1e9, l: 76, r: 76, bl: 400, br: 400 };
function mpBounds() {
  const now = performance.now(); if (now - mpB.t < 400) return mpB; mpB.t = now; const v = view.getBoundingClientRect();
  const bot = (...ids) => ids.reduce((m, id) => { const e = document.getElementById(id), r = e && e.getBoundingClientRect(); return r && r.height ? Math.max(m, r.bottom - v.top) : m }, 0);
  mpB.l = bot('modesw', 'airbar') + 8; mpB.r = Math.max(bot('v-more') + 8, mpB.l); const br = document.getElementById('bar').getBoundingClientRect(); const bb = (br.height ? br.top - v.top : v.height) - 8, W = v.width; mpB.bl = mpB.br = mpB.bb = bb;
  for (const id of ['airleg', 'luxleg']) { const e = document.getElementById(id), q = e && e.getBoundingClientRect(); if (!q || !q.height) continue; const y = q.top - v.top - 8; if (q.left - v.left < 140) mpB.bl = Math.min(mpB.bl, y); if (q.right - v.left > W - 140) mpB.br = Math.min(mpB.br, y) }   // 圖例卡片在下方時讓到它上面
  return mpB
}
{
  let d = null;
  mmEl.addEventListener('pointerdown', e => { if (!e.isPrimary || e.target.closest('button')) return; e.preventDefault(); d = { x: e.clientX, y: e.clientY, mx: MM.x, my: MM.y, t: performance.now(), mv: false }; mmEl.setPointerCapture(e.pointerId) });
  mmEl.addEventListener('pointermove', e => {
    if (!d || !e.isPrimary || MM.big) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.mv && Math.hypot(dx, dy) < 8) return; d.mv = true;
    MM.drag = [Math.min(Math.max(d.mx + dx, 4), view.clientWidth - MM.w - 4), Math.min(Math.max(d.my + dy, 4), view.clientHeight - MM.h - 4)]
  });
  const end = (e, ok) => {
    if (!d || !e.isPrimary) return; const q = d; d = null;
    if (q.mv) { const [x, y] = MM.drag, b = mpBounds(); MM.drag = null; MP.s = x + MM.w / 2 > view.clientWidth / 2 ? 'r' : 'l'; const lo = MP.s === 'r' ? b.r : b.l, hi = (MP.s === 'r' ? b.br : b.bl) - MM.h; MP.f = hi > lo ? Math.min(1, Math.max(0, (y - lo) / (hi - lo))) : 0; mpSave() }
    else if (ok && MM.tap && performance.now() - q.t < 500 && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 10) MM.tap(e.clientX, e.clientY)
  };
  mmEl.addEventListener('pointerup', e => end(e, true)); mmEl.addEventListener('pointercancel', e => end(e, false));
  const off = v => { MP.off = v; MM.dirty = true; mpSave() };
  mmEl.querySelector('.mmc').addEventListener('click', () => off(true)); mmEl.querySelector('.mmo').addEventListener('click', () => off(false));
}
function walkTo(p, keepDir = true) {
  const dir = new T.Vector3(); cam.getWorldDirection(dir); const eye = cam.position.y, p1 = (IG.visible && isI(curK) ? clampIn(p.clone()) : ROOF(curK) ? FIND.stroll(p.clone()) : p.clone()); p1.y = eye;
  anim = { t0: performance.now(), p0: cam.position.clone(), t0v: ctl.target.clone(), p1, t1: p1.clone().add(dir.multiplyScalar(.3)) }; anim.dur = 650
}
function showRing(pt, stay) { RING.position.set(pt.x, pt.y + .02, pt.z); RING.material.opacity = .9; RING.userData.fade = stay ? 0 : 1 }
{
  const ray = new T.Raycaster(), m = new T.Vector2(), el = R.domElement; let lt = 0, lp = [0, 0], dn = null, multi = false, hv = 0;
  const pick = (cx, cy, objs) => {
    const r = el.getBoundingClientRect(); m.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(m, cam);
    return ray.intersectObjects(objs, true).filter(h => vis(h.object) && !(FPM.on && h.distance > 40) && !(h.object.material && h.object.material.transparent && h.object.material.opacity < .5))
  };
  /* 屋頂：直接和腳下的平面求交點，點到護欄外就走到最靠近的邊緣 */
  const onRoof = (cx, cy) => { const r = el.getBoundingClientRect(); m.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(m, cam); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -.03) return null; const k = 1.65 / -d.y; return k > 70 ? null : FIND.stroll(new T.Vector3(o.x + d.x * k, o.y, o.z + d.z * k)) };
  const inMM = (cx, cy) => { if (!MM.on) return false; const r = el.getBoundingClientRect(), x = cx - r.left, y = cy - r.top; return x >= MM.x && x <= MM.x + MM.w && y >= MM.y && y <= MM.y + MM.h };
  const isDoor = o => { for (; o; o = o.parent)if (UD && o === UD.leaf) return true; return false };
  el.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; if (!e.isPrimary) multi = true });
  // 滑鼠移動時（電腦）在地板上預覽落點圈
  el.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.buttons || !FPM.on || !WALK(curK)) return; const now = performance.now(); if (now - hv < 60) return; hv = now;
    if (inMM(e.clientX, e.clientY)) { RING.material.opacity = 0; return } if (ROOF(curK)) { const q = onRoof(e.clientX, e.clientY); if (q) showRing(q.setY(q.y - 1.65), true); else RING.material.opacity = 0; return } const hs = pick(e.clientX, e.clientY, IG.visible ? [IG] : S.children); const h = hs[0];
    if (h && h.face && Math.abs(h.face.normal.clone().transformDirection(h.object.matrixWorld).y) > .7 && h.point.y < cam.position.y - .8) showRing(h.point, true); else RING.material.opacity = 0
  });
  el.addEventListener('pointerup', e => {
    const now = performance.now(); if (!e.isPrimary || e.lbl) return;
    if (!dn || multi || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 10 || now - dn[2] > 350) { multi = false; lt = 0; return }
    if (IG.visible && isI(curK) && !inMM(e.clientX, e.clientY)) { const h = pick(e.clientX, e.clientY, [IG])[0]; let o = h && h.object, q = null; if (o && o.userData.bathFan && typeof AIRFLOW !== 'undefined') { AIRFLOW.bathFanCycle(); return } for (; o && !q; o = o.parent)q = o.userData && (o.userData.dr || o.userData.cb); if (q) { togDC(q); return } }   // 點房門／櫃門：開關
    if (FPM.on && WALK(curK)) { tap(e.clientX, e.clientY); return }                     // 室內：點一下就走
    if (now - lt < 400 && Math.hypot(e.clientX - lp[0], e.clientY - lp[1]) < 30) { lt = 0; dbl(e.clientX, e.clientY) } else { lt = now; lp = [e.clientX, e.clientY] }
  });
  function tap(cx, cy) {
    if (ROOF(curK)) { const q = onRoof(cx, cy); if (q) { showRing(new T.Vector3(q.x, q.y - 1.65, q.z)); walkTo(q) } return }
    if (inMM(cx, cy)) {
      const r = el.getBoundingClientRect(), u = (cx - r.left - MM.x) / MM.w * 2 - 1, v = -((cy - r.top - MM.y) / MM.h * 2 - 1);
      const p = new T.Vector3(u, v, 0).unproject(MM.cam); p.y = cam.position.y; showRing(new T.Vector3(p.x, IN.FY || 0, p.z)); walkTo(p); return
    }
    const hs = pick(cx, cy, IG.visible && isI(curK) ? [IG] : S.children); if (!hs.length) return; const h = hs[0]; if (isDoor(h.object)) return;
    const flo = h.face && Math.abs(h.face.normal.clone().transformDirection(h.object.matrixWorld).y) > .7;
    // 點到牆或家具：走到它前面一點；點到地板：走到那一點
    const q = flo ? h.point.clone() : h.point.clone().sub(ray.ray.direction.clone().setY(0).normalize().multiplyScalar(.6));
    showRing(flo ? h.point : new T.Vector3(q.x, (IN.FY || 0) + .01, q.z)); walkTo(q)
  }
  MM.tap = tap;
  function dbl(cx, cy) {
    if (FPM.on) return; const hs = pick(cx, cy, S.children); if (!hs.length) return; const h = hs[0];
    const d = cam.position.clone().sub(ctl.target), t1 = h.point.clone(), p1 = t1.clone().add(d.multiplyScalar(.65)); anim = { t0: performance.now(), p0: cam.position.clone(), t0v: ctl.target.clone(), p1, t1 }; anim.dur = 900
  }
}
function miniMap() {
  const off = MP.off && !MM.big; let can = FPM.on && IG.visible && isI(curK) && !!IN.P;
  if (can && !MM.big && !MM.drag) { const q = mpBounds(), y1 = MP.s === 'r' ? q.br : q.bl; if (y1 < q.bb && y1 - (MP.s === 'r' ? q.r : q.l) < (off ? 36 : 128)) can = false }   // 圖例展開佔滿時先收起來，不要露出半張
  MM.on = can && !off; mmEl.style.display = can ? 'block' : 'none'; mmEl.classList.toggle('off', off); PEG.visible = MM.on; document.body.classList.toggle('mmbig', !!MM.big && can); if (!can) return;
  const mb = mpBounds(), place = (w, h) => { const lo = MP.s === 'r' ? mb.r : mb.l; MM.w = w; MM.h = h; if (MM.drag) [MM.x, MM.y] = MM.drag; else { MM.x = MP.s === 'r' ? view.clientWidth - w - 12 : 12; MM.y = Math.round(lo + Math.max(0, (MP.s === 'r' ? mb.br : mb.bl) - h - lo) * MP.f) } };
  if (off) { place(36, 36); Object.assign(mmEl.style, { left: MM.x + 'px', top: MM.y + 'px', width: '36px', height: '36px' }); return }
  const [a0, b0] = IN.PT(IN.P.bb[0], IN.P.bb[1]), [a1, b1] = IN.PT(IN.P.bb[2], IN.P.bb[3]), hw = Math.max(Math.abs(a1 - a0), Math.abs(b1 - b0)) / 2 + .6, c = new T.Vector3(...LW((a0 + a1) / 2, 0, (b0 + b1) / 2));
  if (MM.big) { const bh = document.getElementById('bar').offsetHeight; MM.x = 8; MM.y = mb.l; MM.w = view.clientWidth - 16; MM.h = Math.max(160, view.clientHeight - bh - mb.l - 8) } else place(128, 128);
  Object.assign(mmEl.style, { left: MM.x + 'px', top: MM.y + 'px', width: MM.w + 'px', height: MM.h + 'px' });
  const ar = MM.w / MM.h, ex = ar >= 1 ? ar : 1, ey = ar >= 1 ? 1 : 1 / ar; const o = MM.cam; o.left = -hw * ex; o.right = hw * ex; o.top = hw * ey; o.bottom = -hw * ey; o.position.set(c.x, IN.FY + 2.65, c.z); const up = new T.Vector3(...LW(0, 0, 1)).sub(new T.Vector3(...LW(0, 0, 0))); o.up.copy(up); o.lookAt(c.x, IN.FY, c.z); o.updateProjectionMatrix();
  const f = new T.Vector3(); cam.getWorldDirection(f); PEG.position.set(cam.position.x, IN.FY + 2.45, cam.position.z); PEG.rotation.y = Math.atan2(-f.x, -f.z);
  const key = `${UF}:${UU}:${MM.w}x${MM.h}:${MM.big ? 1 : 0}`;
  if (MM.dirty || MM.key !== key || !MM.rt) {
    const tw = Math.min(512, Math.max(128, Math.round(MM.w * R.getPixelRatio()))), th = Math.min(512, Math.max(128, Math.round(MM.h * R.getPixelRatio())));
    if (!MM.rt || MM.rt.width !== tw || MM.rt.height !== th) { if (MM.rt) MM.rt.dispose(); MM.rt = new T.WebGLRenderTarget(tw, th, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, encoding: T.sRGBEncoding }) }
    const bg = S.background, fg = S.fog; S.background = new T.Color(0xf4efe6); S.fog = null;
    R.setRenderTarget(MM.rt); R.shadowMap.needsUpdate = false; R.clear(); R.render(S, o);
    { const hi = IHEMI.intensity, wc = IM.mWall.color.clone(), we = IM.mWall.emissive.clone(), wei = IM.mWall.emissiveIntensity, hm = typeof DAYLIGHT !== 'undefined' && DAYLIGHT.getHeatMesh(), hv = hm && hm.visible, mv = IN.mep && IN.mep.visible, ag = typeof AIRFLOW !== 'undefined' && AIRFLOW.getGroup(), av = ag && ag.visible; if (hm) hm.visible = false; if (IN.mep) IN.mep.visible = false; if (ag) ag.visible = false; IHEMI.intensity = 1.1; IM.mWall.color.setRGB(.035, .035, .04); IM.mWall.emissive.setRGB(0, 0, 0); IM.mWall.emissiveIntensity = 0; R.autoClear = false; R.shadowMap.needsUpdate = false; R.render(IS, o); R.autoClear = true; IHEMI.intensity = hi; IM.mWall.color.copy(wc); IM.mWall.emissive.copy(we); IM.mWall.emissiveIntensity = wei; if (hm) hm.visible = hv; if (IN.mep) IN.mep.visible = mv; if (ag) ag.visible = av }
    R.setRenderTarget(null); S.background = bg; S.fog = fg; MM.dirty = false; MM.key = key
  }
  const H = view.clientHeight; R.setScissorTest(true); R.setScissor(MM.x, H - MM.y - MM.h, MM.w, MM.h); R.setViewport(MM.x, H - MM.y - MM.h, MM.w, MM.h);
  mmShow.uniforms.a.value = MM.rt.texture; R.render(mmS, mmC);
  R.autoClear = false; R.clearDepth(); R.shadowMap.needsUpdate = false; R.render(PEGScene, o); R.autoClear = true;
  R.setScissorTest(false); R.setViewport(0, 0, view.clientWidth, H)
}
