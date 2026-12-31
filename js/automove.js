/* ---------- 鏡頭自動移動（Sean 2026/12/31：「也能直接自動移動鏡頭，可直線移動、朝某目標前進、繞著指定物飛…介面上只要一個自動移動的鍵，怎麼飛是選項選的」） ----------
   左上角空拍機圖示下面的一顆鍵：停著時按下去選飛法，移動中按下去就停。時間軸、大台北歷史專版、3D 頁共用；能和年代自動播放（js/autoplay.js）同時開。
   繞著飛、朝目標：先以畫面中央的東西為目標，移動中點一下畫面就換目標。手指拖曳時先停住，放開後從新的角度接著飛。
   每一格只在目前的鏡頭上加一點位移，不接管 OrbitControls，所以縮放、轉向照常能用。會讓開地面，但會穿過房子。速度是示意，離地越高飛越快。
   錄影模式裡有自己的運鏡（js/timeline-rec.js），開錄影、空拍機、室內時這顆鍵會收起來。 */
const AUTOM = (() => {
  const WAY = [['orbit', '🔄 繞著飛', '繞著畫面中央轉，點一下別的地方就改繞它'], ['line', '⬆️ 直線前進', '朝畫面正前方直飛'], ['goto', '🎯 飛向目標', '飛向畫面中央，點一下別的地方就改飛向它'], ['out', '↗️ 慢慢拉遠', '對著同一點，越退越遠'], ['left', '⬅️ 往左平移', '鏡頭方向不變，往左平移'], ['side', '➡️ 往右平移', '鏡頭方向不變，往右平移']], SPD = [['慢', .5], ['一般', 1], ['快', 2]];
  const NEAR = 40, FAR = 2600, tl = () => typeof TL !== 'undefined' && TL.on, say = m => { if (window.__share && __share.toast) __share.toast(m) }, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  let way = '', sp = 1, raf = 0, last = 0, k = 0, down = 0, moved = false, flew = false, went = false; const tgt = new T.Vector3(), d = new T.Vector3(), up = new T.Vector3(0, 1, 0), ray = new T.Raycaster(), m2 = new T.Vector2();
  try { const n = localStorage.getItem('qiaolian-move-spd'); if (n !== null && SPD[+n]) sp = +n } catch (_) { }

  const el = document.createElement('div'); el.id = 'amv'; el.style.setProperty('display', 'block', 'important');   /* 時間軸會把其他元件都藏起來，這個要留著 */
  el.innerHTML = `<button type="button" id="amv-b" aria-haspopup="true" aria-expanded="false" hidden></button><div id="amv-m" role="group" aria-label="鏡頭怎麼移動" hidden>${WAY.map(w => `<button type="button" data-w="${w[0]}">${w[1]}</button>`).join('')}<div class="amv-s" role="group" aria-label="移動速度">${SPD.map((s, i) => `<button type="button" data-s="${i}">${s[0]}</button>`).join('')}</div></div>`;
  view.appendChild(el); const btn = el.firstChild, menu = el.lastChild;
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7.5" y="8.5" width="7" height="6" rx="1.4"/><path d="M14.5 11l3-1.8v4.6l-3-1.8M4.2 16.5A9.3 9.3 0 0 0 20 16.6M20.4 20v-3.6h-3.6M19.8 7.5A9.3 9.3 0 0 0 4 7.4M3.6 4v3.6h3.6"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>';
  const open = o => { menu.hidden = !o; btn.setAttribute('aria-expanded', o) };
  function sync() {
    const o = !!raf, t = o ? '停止移動' : '鏡頭自動移動'; btn.innerHTML = o ? STOP : ICON; btn.classList.toggle('on', o); btn.title = t; btn.setAttribute('aria-label', t);
    menu.querySelectorAll('[data-s]').forEach(b => { const v = +b.dataset.s === sp; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v) })
  }
  const free = () => DRONE.can() && !DRONE.on && !document.body.classList.contains('tlevt');

  /* 畫面上的一點是什麼：先看時間軸的地名標籤，再看房子，最後看地面。歷史場景的房子由著色器依年代隱藏，射線分不出來，所以只看標籤和地面 */
  function aim(cx, cy, tap) {
    const r = R.domElement.getBoundingClientRect(), his = tl() && TL.st.e < 3.95;
    if (tap && tl()) { let b = null, m = 30; for (const l of TL.allLabs) { if (!l.on || l.px == null) continue; const x = Math.max(0, Math.abs(cx - r.left - l.px) - (l.w || 60) / 2), y = Math.abs(cy - r.top - l.py + (l.h || 20) / 2), n = Math.hypot(x, y); if (n < m) { m = n; b = l } } if (b) return b.v.clone() }
    m2.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2);
    if (!his) {
      ray.setFromCamera(m2, cam); ray.camera = cam; const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true }, h = ray.intersectObjects(S.children, true).find(h => h.object.isMesh && h.distance < 5000 && h.point.y > -2 && shown(h.object) && h.object.material && h.object.material.depthWrite !== false);
      if (h) { const q = h.point.clone(); d.copy(ray.ray.direction).setY(0).normalize(); return q.y > 6 ? q.addScaledVector(d, 10) : q }   /* 打到的是外牆，往裡推 10 公尺，繞的才是整棟而不是牆面 */
    }
    const g = DRONE.ground(cx, cy, 5000); if (g) g.y += 4; return g
  }
  const mid = () => { const r = R.domElement.getBoundingClientRect(); return aim(r.left + r.width / 2, r.top + r.height / 2) };
  const needs = w => w === 'orbit' || w === 'goto';

  function start(w) {
    open(false); if (!free()) return; stop(); way = w; let near = false; if (needs(w)) { const g = mid(); tgt.copy(g || ctl.target); near = cam.position.distanceTo(tgt) < NEAR + 5; if (near && w === 'goto') say('目標就在眼前，點一下遠一點的地方') } else tgt.copy(ctl.target);
    k = 0; flew = went = false; last = performance.now(); raf = requestAnimationFrame(run); if (!(w === 'goto' && near)) say(WAY.find(q => q[0] === w)[2]); sync()
  }
  function stop(m) { if (!raf) return; cancelAnimationFrame(raf); raf = 0; if (m) say(m); sync() }
  /* 整組平移（鏡頭和注視點一起），不讓鏡頭鑽進地面、不飛出場景 */
  function shift(x, y, z) {
    const [X, Z, L] = DRONE.lim(), p = cam.position; if (Math.hypot(p.x + x - X, p.z + z - Z) > L) { stop('已經飛到場景邊緣'); return false }
    p.x += x; p.y += y; p.z += z; ctl.target.x += x; ctl.target.y += y; ctl.target.z += z; const lo = DRONE.gy(p.x, p.z) + 2.5 - p.y; if (lo > 0) { const u = Math.min(lo, .5); p.y += u; ctl.target.y += u } return true
  }
  function run(now) {
    raf = requestAnimationFrame(run); if (!free()) return stop(); const dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now;
    if (anim || tl() && TL.st.cam) { flew = true; k = 0; return }   /* 按了別的視角：等它飛到，再從那裡接著 */
    if (flew) { flew = false; tgt.copy(ctl.target) } if (down) { k = 0; return }
    k = Math.min(1, k + dt / .9); const e = k * k * (3 - 2 * k), v = SPD[sp][1] * e, p = cam.position, h = Math.max(0, p.y - DRONE.gy(p.x, p.z)), lin = clamp(h * .2, 3, 90) * v * dt;
    if (needs(way)) ctl.target.lerp(tgt, 1 - Math.exp(-dt * 2.2 * e));   /* 換目標時慢慢轉過去 */
    if (way === 'orbit') { d.copy(p).sub(ctl.target).applyAxisAngle(up, -Math.PI * 2 / 40 * v * dt); p.copy(ctl.target).add(d); const lo = DRONE.gy(p.x, p.z) + 2.5; if (p.y < lo) p.y += Math.min(lo - p.y, .5) }
    else if (way === 'line' || way === 'side' || way === 'left') { cam.getWorldDirection(d); d.y = 0; if (d.lengthSq() < 1e-4) d.set(cam.up.x, 0, cam.up.z); d.normalize(); if (way !== 'line') { const a = way === 'side' ? 1 : -1; d.set(-d.z * a, 0, d.x * a) } shift(d.x * lin, 0, d.z * lin) }
    else if (way === 'goto') { d.copy(tgt).sub(p); const n = d.length() || 1, s = Math.min(clamp((n - NEAR) * .18 + 2, 2, 120) * v * dt, n - NEAR); if (n - NEAR < .5) return went ? stop('到了') : undefined; went = true; p.addScaledVector(d, s / n); const lo = DRONE.gy(p.x, p.z) + 2.5; if (p.y < lo) p.y = lo }
    else { d.copy(p).sub(ctl.target); const n = d.length(), [X, Z, L] = DRONE.lim(), f = 1 + .09 * v * dt; if (n * f > FAR || Math.hypot(ctl.target.x + d.x * f - X, ctl.target.z + d.z * f - Z) > L) return stop('已經拉到最遠'); p.copy(ctl.target).addScaledVector(d, f) }
  }

  btn.addEventListener('click', () => { if (raf) stop(); else open(menu.hidden) });
  menu.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.w) start(b.dataset.w); else { sp = +b.dataset.s; try { localStorage.setItem('qiaolian-move-spd', sp) } catch (_) { } sync() } });
  document.addEventListener('pointerdown', e => { if (!menu.hidden && !el.contains(e.target)) open(false) }, true); addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus() } });
  /* 點一下畫面＝換目標；拖曳＝自己轉，放開後以新的注視點接著飛 */
  const cv = R.domElement, on = new Map(); cv.addEventListener('pointerdown', e => { if (on.size === 0) moved = false; else moved = true; on.set(e.pointerId, [e.clientX, e.clientY, performance.now()]); down = on.size }, true);
  addEventListener('pointermove', e => { const o = on.get(e.pointerId); if (o && Math.hypot(e.clientX - o[0], e.clientY - o[1]) > 8) moved = true }, true);
  const end = e => {
    const o = on.get(e.pointerId); if (!o) return; on.delete(e.pointerId); down = on.size; if (!raf || down) return; if (moved || e.type === 'pointercancel') { tgt.copy(ctl.target); return }
    if (!needs(way) || performance.now() - o[2] > 450) return; e.lbl = 1;   /* 這一下是換目標，不要同時選到房子（js/find.js） */ const g = aim(e.clientX, e.clientY, true); if (g) { tgt.copy(g); went = false; k = Math.min(k, .3) } else say('這裡是天空，請點房子或地面')
  };
  addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  setInterval(() => { const h = !free(); if (btn.hidden !== h) { btn.hidden = h; if (h) open(false) } }, 250); sync();
  return { start, stop, get on() { return !!raf }, get way() { return way }, tgt }
})();
