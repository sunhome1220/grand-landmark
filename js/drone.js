/* ---------- 可拖曳的空拍機（Sean 2026/12/30：「增加如google map的小人，但是是一台空拍機，移過去就可用飛機視角」） ----------
   左上角的小空拍機拖到畫面上，地面出現落點圈；放開後鏡頭飛到那一點上空，用螢幕搖桿、鍵盤或手把飛。只點一下＝從畫面中央起飛。
   3D 頁、主頁的時間軸、大台北歷史專版共用。主迴圈（js/app.js、js/history-app.js）每一格呼叫 tick()；飛行時由這裡決定鏡頭，OrbitControls 只照著擺。
   飛行中也能換年代（Sean 2026/12/30）：時間軸留下原本的年代滑桿與按鈕，3D 頁按「🗓 年份」叫出年份面板。
   飛行中也能搜尋（Sean 2026/12/31）：按「🔍 搜尋」開原本的搜尋面板（3D 頁 js/find.js、時間軸 js/history-find.js），選了就飛過去，仍在空拍機模式。
   會讓開地面；碰到房子會擋住（js/drone-wall.js），「⋯ 選項」可打開穿牆。起降和搜尋的自動飛行不擋。沒有房子的地方飛不過去（js/drone-zone.js）。速度、起飛高度是示意。
   飛行遊戲（計時賽、送貨賽）在 js/drone-game.js，用 play() 接進來。小地圖在 js/drone-map.js，hud() 會叫它重畫。
   錄影模式裡用手把操作、能記航點的是另一支 js/timeline-fly.js。 */
const DRONE = (() => {
  const LV = [['慢', 12], ['一般', 35], ['快', 110]], UP = 60, TOP = 1500, DIR = ['北', '東北', '東', '東南', '南', '西南', '西', '西北'];   /* 名稱、每秒公尺；起飛高度；最高 */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, tl = () => typeof TL !== 'undefined' && TL.on, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const p = new T.Vector3(), v = new T.Vector3(), w = new T.Vector3(), q = new T.Vector3(), keys = new Set();
  let on = false, y = 0, a = 0, vy = 0, va = 0, ve = 0, lv = 1, home = null, tw = null, joy = [0, 0], lift = 0, was = [], last = 0, flat = false, lev = false, relevel = false, inn = false, tip = .55, wasPad = false, lastLit = '', gameLock = false, lockHold = 0, lockWarnT = 0, lkRaf = 0, lkT0 = 0;   /* tip：最多能抬頭多少；殿內可以抬頭看天花 */

  /* ---------- 畫面元件 ---------- */
  const ICON = '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M13 15 21 21M35 15 27 21M13 33 21 27M35 33 27 27"/><ellipse cx="12" cy="13" rx="8" ry="3.4"/><ellipse cx="36" cy="13" rx="8" ry="3.4"/><ellipse cx="12" cy="34" rx="8" ry="3.4"/><ellipse cx="36" cy="34" rx="8" ry="3.4"/></g><rect x="17.5" y="17.5" width="13" height="13" rx="4.5" fill="currentColor"/><circle cx="24" cy="24.5" r="2.7" fill="#14181e"/></svg>';
  const el = document.createElement('div'); el.id = 'drn'; el.style.setProperty('display', 'block', 'important');   /* 時間軸會把其他元件都藏起來（css/timeline.css），這個要留著 */
  el.innerHTML = `<button type="button" id="drn-b" aria-label="空拍機：拖到畫面上起飛" title="拖到畫面上起飛" hidden>${ICON}</button><div id="drn-g" hidden>${ICON}</div>
<div id="drn-f" hidden><div id="drn-pad"></div><button type="button" id="drn-x">✕ 降落</button><button type="button" id="drn-lk" hidden aria-pressed="true"><i class="drn-lkp"></i><span>🔒 長按解鎖</span></button><button type="button" id="drn-q">🔍 搜尋</button><button type="button" id="drn-e" hidden>🏁 玩遊戲</button><button type="button" id="drn-mu" hidden>🎵 演奏揚琴曲</button><button type="button" id="drn-ct" hidden>🏛 進入中庭</button><div id="drn-s" role="status"></div><button type="button" id="drn-v"></button><button type="button" id="drn-o" aria-expanded="false" aria-controls="drn-m">⋯ 選項</button><div id="drn-m" hidden><button type="button" id="drn-y">🗓 年份</button><button type="button" id="drn-w" hidden>🎆 煙火</button><button type="button" id="drn-p" aria-pressed="false">🧱 穿牆：關</button><button type="button" id="drn-k" hidden>🔒 司法大廈密碼</button><button type="button" id="drn-n" hidden>🚶 走進去看公佈欄</button><button type="button" id="drn-t"></button></div>
<div id="drn-j" aria-label="搖桿：前後與左右平移"><i></i></div><div id="drn-l"><button type="button" data-u="1" aria-label="上升">▲</button><button type="button" data-u="-1" aria-label="下降">▼</button></div>
<div id="drn-ph" aria-hidden="true"><div class="drn-stk l"><div class="drn-sk" id="drn-sl"><i></i><b>L</b></div><span>升降 / 轉向</span></div><div class="drn-pt"><span data-pk="b6"><kbd>L2</kbd>俯視</span><span data-pk="b7"><kbd>R2</kbd>仰視</span><span data-pk="b3"><kbd>△</kbd>回正</span><span class="tl-only" data-pk="b4"><kbd>L1</kbd>過去</span><span class="tl-only" data-pk="b5"><kbd>R1</kbd>未來</span><span class="free-only" data-pk="b10"><kbd>L3</kbd>穿牆</span><span class="free-only" data-pk="b11"><kbd>R3</kbd>切換</span><span class="free-only" data-pk="b9"><kbd>≡</kbd>選單</span></div><div class="drn-stk r"><div class="drn-sk" id="drn-sr"><i></i><b>R</b></div><span>前後 / 平移</span></div></div>
<div id="drn-h"></div></div>
<div id="drn-yt" hidden role="region" aria-label="揚琴曲播放器"><div class="drn-yth"><span>🎵 國語實小・揚琴演奏</span><a href="https://www.youtube.com/watch?v=zJP6lLJI45o" target="_blank" rel="noopener">YouTube 開啟</a><button type="button" id="drn-ytx" aria-label="關閉播放器">✕</button></div><div id="drn-ytb"></div></div>`;
  view.appendChild(el);
  const $ = id => el.querySelector('#drn-' + id), btn = $('b'), ghost = $('g'), fly = $('f'), knob = $('j').firstChild, slKnob = $('sl').firstChild, srKnob = $('sr').firstChild, phEl = $('ph'), pkEls = [...phEl.querySelectorAll('[data-pk]')], lkBtn = $('lk'), lkFill = lkBtn.firstChild, lkTxt = lkBtn.lastChild, say = m => { if (window.__share && __share.toast) __share.toast(m) };
  const setGameLock = (v, quiet) => {
    gameLock = !!v; lockHold = 0; lkFill.style.transform = 'scaleX(0)';
    document.body.classList.toggle('dgmlock', gameLock);
    lkBtn.setAttribute('aria-pressed', gameLock ? 'true' : 'false');
    lkTxt.textContent = gameLock ? '🔒 長按解鎖' : '🔓 已解鎖';
    if (!quiet) say(gameLock ? '已鎖定：只能操控方向（長按 🔒 1.5 秒解鎖）' : '已解鎖：可以按結束或重來');
  };
  const lockWarn = () => { const t = performance.now(); if (t - lockWarnT < 2500) return; lockWarnT = t; say('遊戲已鎖定，長按「🔒」或 Options 1.5 秒解鎖') };
  const syncPadUI = pOn => {
    document.body.classList.toggle('drnpad', pOn);
    phEl.classList.toggle('tl-on', !!(pOn && home && home.tl));
    $('x').textContent = gm ? (pOn ? '結束' : '✕ 結束') : (pOn ? '降落' : '✕ 降落');
    if (!pOn) { slKnob.style.transform = srKnob.style.transform = ''; lastLit = ''; for (const e of pkEls) e.classList.remove('lit') }
  };

  /* ---------- 地面 ---------- */
  const gy = (x, z) => Math.max(0, TER.mesh(x, z), TER.at(x, z));
  const lim = () => tl() ? [TL.G.OX, TL.G.OZ, 5000] : [0, 0, 17500];   /* 場景做到的範圍；3D 頁到淡江大橋、七星山（Sean 2026/12/31：「淡江大橋能飛去嗎？」） */
  const ray = new T.Raycaster(), m2 = new T.Vector2();
  /* 畫面上的一點打到地面哪裡；打到天空或範圍外傳回 null */
  function ground(cx, cy, far) {
    const r = view.getBoundingClientRect(); m2.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2); ray.setFromCamera(m2, cam);
    const o = ray.ray.origin, d = ray.ray.direction, at = t => q.copy(o).addScaledVector(d, t), dig = t => { at(t); return q.y <= gy(q.x, q.z) };
    let t0 = 0, t1 = 2; while (t1 < far && !dig(t1)) { t0 = t1; t1 += Math.max(2, t1 * .03) } if (t1 >= far) return null;
    for (let i = 0; i < 16; i++) { const k = (t0 + t1) / 2; if (dig(k)) t1 = k; else t0 = k } at(t1);
    const [X, Z, L] = lim(); return Math.hypot(q.x - X, q.z - Z) > L ? null : new T.Vector3(q.x, gy(q.x, q.z), q.z)
  }
  /* 司法大廈沒有密碼進不去（js/court-lock.js），開著穿牆也一樣 */
  const yr = () => tl() ? TL.G.year(TL.st.e) : typeof YRS !== 'undefined' && YRS.st.Y != null ? YRS.st.Y : 2026, court = () => (tl() || typeof FC !== 'undefined' && FC.homeG) && COURT.hold(p, yr());
  /* 落點正下方的屋頂：起飛點要高過它。只看今天的場景；歷史場景的房子矮，60 公尺就夠 */
  function roof(x, z) {
    if (tl() && TL.st.e < 3.95) return 0; const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true };
    ray.camera = cam; ray.set(new T.Vector3(x, 700, z), new T.Vector3(0, -1, 0)); const h = ray.intersectObjects(S.children, true).find(h => shown(h.object) && h.object.isMesh && h.point.y > 3); return h ? h.point.y : 0
  }

  /* ---------- 落點圈 ---------- */
  const mk = (g, o) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xffc23d, transparent: true, opacity: o, depthTest: false, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide })); m.renderOrder = 999; m.frustumCulled = false; return m };
  const spot = new T.Group(); { const a = mk(new T.RingGeometry(.78, 1, 48), .95), b = mk(new T.CircleGeometry(.78, 48), .28); a.rotation.x = b.rotation.x = -Math.PI / 2; spot.add(b, a) }
  function mark(g) { const sc = tl() && TL.st.e < 3.95 ? GY.H : S; if (!g) { if (spot.parent) spot.parent.remove(spot); return } if (spot.parent !== sc) sc.add(spot); spot.position.set(g.x, g.y + .5, g.z); spot.scale.setScalar(Math.max(3, cam.position.distanceTo(g) * .075 / cam.zoom)) }

  /* ---------- 城門與大廳：台北城的城樓只有十幾公尺寬，靠近時自動放慢；從上面降下去會停在二樓，不會一路穿到地面 ---------- */
  /* 中正紀念堂主殿（js/ckshall.js）：有真的拱門，牆照樣擋；在附近起飛就從正門外、對著門開始。降落圈放在整棟範圍內都算 */
  function hallG(x, z, far) {
    const h = TPELM.cksAt; if (!h || tl() && TL.st.e < 3.95) return null; const dx = x - h.x, dz = z - h.z, u = dx * h.U[0] + dz * h.U[1], v = dx * h.V[0] + dz * h.V[1], d = Math.hypot(u, v); if (far < 30 ? Math.abs(u) > 48 || Math.abs(v) > 48 : d > 75) return null;
    return { d, solid: true, x: h.x, z: h.z, yaw: Math.atan2(-h.U[0], h.U[1]) + Math.PI / 2, up: h.floor + 1.7, out: { x: h.x + h.U[0] * 58, z: h.z + h.U[1] * 58, y: h.floor + 7 }, in: Math.abs(u) < 23.5 && Math.abs(v) < 22 }
  }
  function gate(x, z, far) {
    const k = hallG(x, z, far); if (k) return k;
    if (typeof FC === 'undefined' || !FC.GATES || !(tl() || FC.homeG)) return null; const Y = tl() ? TL.G.year(TL.st.e) : 2026; let r = null;
    for (const g of FC.GATES) { if (Y < 1884 || g.gone && Y > 1900) continue; const c = FC.w(g.u, 0, g.v), X = c[0] + FC.OX, Z = c[2] + FC.OZ, d = Math.hypot(x - X, z - Z); if (d > far || r && r.d < d) continue; const s = FC.side(g.face)(0, 0, 0), e = FC.side(g.face)(1, 0, 0), o = FC.side(g.face)(0, 0, 1), ux = e[0] - s[0], uz = e[2] - s[2]; r = { d, x: X, z: Z, yaw: Math.atan2(s[0] - o[0], o[2] - s[2]), up: (g.k === 'grand' ? 6 : 5.6) + 1.9, in: Math.abs((x - X) * ux + (z - Z) * uz) < g.w / 2 - .6 && Math.abs((z - Z) * ux - (x - X) * uz) < g.d / 2 - .6 } }
    /* 司法大廈的大廳（js/fc-court.js）：同樣放慢、停在室內 */
    const h = FC.HALL && FC.HALL.at; if (h && COURT.open && Y >= h.y0) { const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz), c = Math.cos(h.yaw), s = Math.sin(h.yaw); if (d <= Math.min(far, 24) && !(r && r.d < d)) r = { d, x: h.x, z: h.z, yaw: h.yaw, up: h.up, out: h.out, in: Math.abs(dx * c + dz * s) < h.hu && Math.abs(dz * c - dx * s) < h.hv } }
    return r
  }

  /* ---------- 起飛、降落 ---------- */
  const yawOf = () => { cam.getWorldDirection(w); return Math.hypot(w.x, w.z) < .05 ? Math.atan2(cam.up.x, -cam.up.z) : Math.atan2(w.x, -w.z) };
  const aim = (P, Y, A) => { const c = Math.cos(A); return new T.Vector3(P.x + Math.sin(Y) * c * 60, P.y + Math.sin(A) * 60, P.z - Math.cos(Y) * c * 60) };
  const go = (P, G, ms, end) => { tw = { t: 0, ms: still ? 1 : ms, p0: cam.position.clone(), g0: ctl.target.clone(), p1: P, g1: G, end } };
  function off(g) {   /* g＝落點；沒有就從目前的位置。落在城門旁邊就對準城門，面向城內 */
    if (on) return; if (g) { const c = gate(g.x, g.z, 18); if (c && c.out) { g = new T.Vector3(c.out.x, gy(c.out.x, c.out.z), c.out.z); g.at = c.out.y; g.yaw = c.yaw - Math.PI / 2 } else if (c) { g = new T.Vector3(c.x - Math.sin(c.yaw) * 2, g.y, c.z + Math.cos(c.yaw) * 2); g.yaw = c.yaw } } anim = null; if (tl()) { TL.st.cam = null; TL.st.view = ''; TL.flags() } if (typeof closeTogM === 'function') closeTogM();
    ctl.enabled = false; ctl.enableDamping = false; ctl.update(); ctl.enableDamping = true;   /* 清掉剛才拖曳留下的慣性 */
    home = { p: cam.position.clone(), g: ctl.target.clone(), z: cam.zoom, tl: tl() }; on = true; y = g && g.yaw != null ? g.yaw : yawOf(); a = -.4; v.set(0, 0, 0); vy = va = ve = 0; was = []; flat = lev = false;
    if (g && g.at) { p.set(g.x, g.at, g.z); a = 0 } else if (g) p.set(g.x, Math.max(g.y + UP, roof(g.x, g.z) + 25), g.z); else { p.copy(cam.position); p.y = Math.max(p.y, gy(p.x, p.z) + UP) } p.y = Math.min(TOP, p.y); DZONE.from(p);
    document.body.classList.add('droning'); fly.hidden = false; btn.hidden = true; speed(lv); notch(); hud(true);
    go(p.clone(), aim(p, y, a), clamp(900 + cam.position.distanceTo(p) * .6, 1200, 2600)); $('h').classList.remove('gone'); clearTimeout(off.t); off.t = setTimeout(() => $('h').classList.add('gone'), 7000)
  }
  let gm = null, lv0 = 1;   /* 飛行遊戲（js/drone-game.js）：比賽中不能穿牆 */
  let thru = false, told = false, toldC = false, sig = 0, sigT = -1e9, sigN = 0;   /* 穿牆：每次打開網頁都先擋住 */
  function quit() { play(null, null, null, true); on = false; rte = null; DWALL.reset(); DZONE.clear(); sig = 0; tw = null; keys.clear(); joy = [0, 0]; lift = 0; knob.style.transform = ''; wasPad = false; relevel = false; setGameLock(false, true); lkBtn.hidden = true; syncPadUI(false); document.body.classList.remove('droning', 'indoors'); if (typeof DMAP !== 'undefined') DMAP.hide(); menu(false); flat = inn = false; fly.hidden = true; ctl.enabled = true; ctl.update(); cam.zoom = home.z; cam.updateProjectionMatrix(); home = null; notch(); if (bye) { const f = bye; bye = null; f() } if (tl()) TL.flags() }
  /* 原地降落退出：停在目前飛到的位置與朝向，平滑切回一般 3D 檢視，不飛回起點 */
  function land() {
    if (!on || tw && tw.end) return;
    play(null, null, null, true); v.set(0, 0, 0);
    const P = cam.position.clone(), gnd = gy(P.x, P.z), h = Math.max(2, P.y - gnd);
    const fx = Math.sin(y), fz = -Math.cos(y);
    let G;
    if (inn) {
      const a1 = clamp(a, -.4, .15), c = Math.cos(a1);
      G = new T.Vector3(P.x + fx * c * 12, P.y + Math.sin(a1) * 12, P.z + fz * c * 12);
    } else if (a < -.12) {
      const d = clamp(h / Math.tan(-a), 20, 280);
      G = new T.Vector3(P.x + fx * d, gy(P.x + fx * d, P.z + fz * d), P.z + fz * d);
    } else {
      const d = clamp(h * 1.4, 24, 180);
      G = new T.Vector3(P.x + fx * d, gy(P.x + fx * d, P.z + fz * d) + Math.min(h * .2, 10), P.z + fz * d);
    }
    go(P, G, 380, quit);
  }
  /* 飛到搜尋的地點：q＝{p 鏡頭位置, t 看的點}。方位和俯仰分開轉（走近的那一邊），遠的先拉高再下降；超出範圍就停在邊緣朝那裡看，傳回 true。end＝降落後要還原的事 */
  let bye = null;
  function visit(P, G, end) {
    if (!on || tw && tw.end) return false; rte = null; if (end) bye = end; const [X, Z, L] = lim(), d = Math.hypot(P.x - X, P.z - Z), out = d > L, k = out ? (L - 5) / d : 1, y0 = yawOf(), a0 = Math.asin(clamp(w.y, -1, 1));
    p.set(X + (P.x - X) * k, 0, Z + (P.z - Z) * k); p.y = clamp(P.y, gy(p.x, p.z) + 2, TOP); y = Math.atan2(G.x - p.x, p.z - G.z); a = clamp(Math.atan2(G.y - p.y, Math.hypot(G.x - p.x, G.z - p.z)), -1.5, .55);
    court(); DZONE.from(p); sig = 0; v.set(0, 0, 0); vy = va = 0; keys.clear(); flat = lev = inn = false; document.body.classList.remove('indoors'); const D = cam.position.distanceTo(p), dy = Math.atan2(Math.sin(y - y0), Math.cos(y - y0));
    go(p.clone(), aim(p, y, a), clamp(1200 + D * .6, 1400, 4500)); tw.turn = { y0, a0, dy, da: a - a0, up: clamp(D * .12, 0, 260) }; if (out) say('這裡在空拍機範圍外，停在最近的地方朝它看'); return out
  }
  /* 飛行遊戲接上來：g＝{step, cap, stop, end, lock, fix}，從 P 朝 look 開始；g＝null 是結束，接著自由飛 */
  function play(g, P, look, tell) {
    if (!g) { if (!gm) return true; const o = gm; gm = null; lkBtn.hidden = true; setGameLock(false, true); $('x').textContent = wasPad ? '降落' : '✕ 降落'; speed(lv0); told = false; if (tell) o.end(); return true }
    if (on && tw && tw.end) return false; if (!on) off(); if (!on) return false; menu(false); if (finding()) unsearch(); if (!gm) lv0 = lv; gm = null; visit(P, look); speed(2); told = false; gm = g; lkBtn.hidden = false; setGameLock(true, true); $('x').textContent = wasPad ? '結束' : '✕ 結束'; return true
  }
  const leave = () => { if (gm) { if (gameLock) { lockWarn(); return } gm.stop() } else land() };
  /* 照路線走：先飛到起點，再用走路的速度沿著路線前進，最後面向 look。一動搖桿、鍵盤或畫面就交還操作 */
  let rte = null;
  function follow(c, look) { if (!on || tw && tw.end) return; const a = c.getPointAt(0), b = c.getPointAt(.1); visit(a, new T.Vector3(b.x, a.y, b.z)); rte = { c, look, L: c.getLength(), s: 0, sp: 0 } }
  function step(dt) {
    const r = rte; r.sp = Math.min(4.2, r.sp + dt * 3, Math.max(.35, (r.L - r.s) * .9)); r.s = Math.min(r.L, r.s + r.sp * dt); const k = r.s / r.L; r.c.getPointAt(k, p); r.c.getTangentAt(k, w); let g = Math.atan2(w.x, -w.z); const e = Math.atan2(r.look.x - p.x, p.z - r.look.z), t = clamp((k - .72) / .2, 0, 1); g += Math.atan2(Math.sin(e - g), Math.cos(e - g)) * t;
    y += Math.atan2(Math.sin(g - y), Math.cos(g - y)) * (1 - Math.exp(-dt * 3)); a += (.02 - a) * (1 - Math.exp(-dt * 3)); v.set(0, 0, 0); if (k >= 1 && Math.abs(Math.atan2(Math.sin(e - y), Math.cos(e - y))) < .01) rte = null
  }
  /* 選項：年份、煙火、換 3D／歷史模式（Sean 2026/12/31：「選項裡可切換原3d與歷史模式」） */
  function menu(o) { if ($('m').hidden === !o) return; $('m').hidden = !o; $('o').setAttribute('aria-expanded', o); if (o) { $('k').hidden = COURT.open || !COURT.near(p); $('n').hidden = !COURT.has(yr()) || !COURT.near(p) } if (o) { $('t').textContent = tl() ? '🏙 換成 3D 模式' : '🕰 換成歷史模式' } }
  /* 換模式後接著飛：同一個位置、同一個方向。歷史場景範圍較小，超出時從它的起始畫面起飛。獨立的歷史頁沒有 3D 場景，帶著位置開主頁 */
  async function swap() {
    if (!on || tw && tw.end) return; const s = { x: p.x, y: p.y, z: p.z, yaw: y, tilt: a }, h = tl(); menu(false);
    if (h && window.APP_ENTRY === 'history') { try { sessionStorage.setItem('drn-at', JSON.stringify(s)) } catch (_) { } location.href = './'; return }
    quit(); if (h) TL.leave(); else { try { await TL.enter() } catch (e) { console.error(e) } if (!TL.on) { say('歷史場景沒載到，請檢查網路'); resume(s); return } } resume(s)
  }
  function resume(s) {
    off(); if (!on) return; const [X, Z, L] = lim(); if (Math.hypot(s.x - X, s.z - Z) > L || (DZONE.clear(), tl() && DZONE.room(s.x, s.z) < 0)) { DZONE.from(p); say('歷史場景沒有做到剛才的地方，改從這裡起飛'); return }
    tw = null; p.set(s.x, clamp(s.y, gy(s.x, s.z) + 2, TOP), s.z); DZONE.from(p); y = s.yaw; a = s.tilt; cam.position.copy(p); ctl.target.copy(aim(p, y, a)); cam.lookAt(ctl.target); hud(true)
  }
  if (window.APP_ENTRY !== 'history') { let s = null; try { s = JSON.parse(sessionStorage.getItem('drn-at')); sessionStorage.removeItem('drn-at') } catch (_) { } if (s && [s.x, s.y, s.z, s.yaw, s.tilt].every(Number.isFinite)) { const t = setInterval(() => { if (window.__share && __share.ready && !document.getElementById('load') && can()) { clearInterval(t); resume(s) } }, 200) } }
  /* 搜尋面板：時間軸用歷史地點的，其他用建案的 */
  const finder = () => tl() ? typeof HFIND !== 'undefined' && HFIND : typeof FIND !== 'undefined' && FIND, finding = () => seen('findp') || seen('hfp');
  const search = () => { menu(false); const f = finder(); if (!f) return; keys.clear(); f.open() }, unsearch = () => { const f = finder(); if (f) f.shut() };
  function speed(n) { lv = (n + LV.length) % LV.length; $('v').textContent = '速度：' + LV[lv][0] }

  /* ---------- 每一格 ---------- */
  const kk = (n, ...m) => m.some(c => keys.has(c)) ? n : 0;
  let pad = null; const ax = n => { const k = pad ? pad.axes[n] || 0 : 0, m = Math.abs(k); return m < .1 ? 0 : Math.sign(k) * Math.min(1, (m - .1) / .88) ** 1.8 }, bv = n => pad && pad.buttons[n] ? pad.buttons[n].value : 0;
  /* 撞到隱形結界：同一句話隔 8 秒以上才再說一次 */
  function weak() { const t = performance.now(); if (t - sigT < 8000) return; sigT = t; say(sigN++ ? '訊號不好，飛不過去了' : '訊號不好，飛不過去了。遠的地方可以按「🔍 搜尋」飛去') }
  function tick(dt) {
    COURT.tag(yr(), tl() && TL.st.e < 3.95 ? GY.H : S); if (!on) return; if (home.tl !== tl()) { quit(); return }   /* 飛行中換了模式：交還鏡頭 */
    anim = null; if (home.tl) TL.st.cam = null; if (cam.zoom !== 1) { cam.zoom = 1; cam.updateProjectionMatrix() }
    /* 手把連線偵測與畫面虛擬 L／R 搖桿（美國手）即時連動，起飛轉場中也同步顯示按鍵符號 */
    pad = null; try { pad = [...navigator.getGamepads()].find(g => g && g.connected && g.mapping === 'standard') || null } catch (_) { }
    const padOn = !!pad;
    if (padOn !== wasPad) { wasPad = padOn; syncPadUI(padOn) }
    if (padOn) {
      const k = 28;
      slKnob.style.transform = `translate(${(clamp(pad.axes[0] || 0, -1, 1) * k).toFixed(1)}px,${(clamp(pad.axes[1] || 0, -1, 1) * k).toFixed(1)}px)`;
      srKnob.style.transform = `translate(${(clamp(pad.axes[2] || 0, -1, 1) * k).toFixed(1)}px,${(clamp(pad.axes[3] || 0, -1, 1) * k).toFixed(1)}px)`;
      const lit = ['6', '7', '3', '4', '5', '10', '11', '9'].filter(i => bv(+i) > .1).join(',');
      if (lit !== lastLit) { lastLit = lit; const set = new Set(lit ? lit.split(',') : []); for (const e of pkEls) e.classList.toggle('lit', set.has(e.dataset.pk.slice(1))) }
      const tlOn = !!(home && home.tl); if (phEl.classList.contains('tl-on') !== tlOn) phEl.classList.toggle('tl-on', tlOn);
    }
    if (tw) { tw.t = Math.min(1, tw.t + dt * 1000 / tw.ms); const k = tw.t ** 3 * (tw.t * (tw.t * 6 - 15) + 10); cam.position.lerpVectors(tw.p0, tw.p1, k); ctl.target.lerpVectors(tw.g0, tw.g1, k); if (tw.turn) { const r = tw.turn; cam.position.y = Math.min(TOP, cam.position.y + Math.sin(Math.PI * k) * r.up); cam.position.y = Math.max(cam.position.y, gy(cam.position.x, cam.position.z) + 2); ctl.target.copy(aim(cam.position, r.y0 + r.dy * k, r.a0 + r.da * k)) } cam.lookAt(ctl.target); if (tw.t >= 1) { const e = tw.end; tw = null; if (e) e() } hud(); return }
    /* 手把和錄影模式的空拍機同一套配置（美國手）：左搖桿升降、轉向，右搖桿前後、平移，L2／R2 俯仰，○ 降落，□ 換速度，✕ 互動，△ 回正，L3 穿牆，R3 切換，Options 選單／遊戲鎖定長按 */
    const now = pad ? pad.buttons.map(b => b.pressed) : [], hit = n => was.length && now[n] && !was[n];
    const xBtn = hit(0), o = hit(1), s = hit(2), tri = hit(3), opt = hit(9), l3 = hit(10), r3 = hit(11);
    was = now;
    if (gm && pad && now[9]) {
      lockHold += dt; lkFill.style.transform = `scaleX(${clamp(lockHold / 1.5, 0, 1).toFixed(3)})`;
      if (lockHold >= 1.5) { setGameLock(!gameLock); lockHold = -99 }
    } else if (gm && !lkT0 && lockHold !== 0) {
      lockHold = 0; lkFill.style.transform = 'scaleX(0)';
    }
    if (s) speed(lv + 1);
    if (o) { leave(); return }
    if (tri) { relevel = true; va = 0 }
    if (!gm) {
      if (xBtn) {
        if (!$('mu').hidden) { if ($('yt').hidden) openYt(); else closeYt() }
        else if (!$('ct').hidden) goNtuhCourt()
        else if (COURT.open && COURT.near(p) && !$('n').hidden) $('n').click();
        else if (!COURT.open && COURT.near(p) && !$('k').hidden) $('k').click();
      }
      if (l3) $('p').click();
      if (r3) { swap(); return }
      if (opt) menu($('m').hidden);
    }
    const L0 = gm && gm.lock ? 0 : 1, fw = L0 * clamp(joy[1] - ax(3) + kk(1, 'KeyW', 'ArrowUp') - kk(1, 'KeyS', 'ArrowDown'), -1, 1), rt = L0 * clamp(joy[0] + ax(2) + kk(1, 'KeyD') - kk(1, 'KeyA'), -1, 1), up = L0 * clamp(lift - ax(1) + kk(1, 'KeyE', 'Space') - kk(1, 'KeyQ'), -1, 1), tn = L0 * clamp(ax(0) + kk(1, 'ArrowRight') - kk(1, 'ArrowLeft'), -1, 1), tl2 = L0 * (bv(7) - bv(6)), f = 1 - Math.exp(-dt / .25);
    if (rte) { if (fw || rt || up || tn || tl2) rte = null; else { step(dt); cam.position.copy(p); ctl.target.copy(aim(p, y, a)); cam.lookAt(ctl.target); hud(); return } }
    w.set(Math.sin(y) * fw + Math.cos(y) * rt, 0, Math.sin(y) * rt - Math.cos(y) * fw); if (w.length() > 1) w.normalize(); const G = gate(p.x, p.z, 45), cap = G && G.solid ? 5 + 105 * Math.max(clamp((G.d - 30) / 40, 0, 1), clamp((p.y - 72) / 40, 0, 1)) ** 1.5 : G ? 3 + 107 * Math.max(clamp((G.d - 12) / 33, 0, 1), clamp((p.y - 18) / 40, 0, 1)) ** 1.5 : 999, mx = gm && gm.fix ? LV[2][1] : LV[lv][1], gc = gm && gm.cap(p), sp = Math.min(mx, cap, gc ? gc[0] : 999); w.multiplyScalar(sp); w.y = up * Math.min(mx * .6, cap, gc && up < 0 ? gc[1] : 999); v.lerp(w, 1 - Math.exp(-dt / .4)); if (v.lengthSq() < 1e-4) v.set(0, 0, 0); 
    /* 城門樓、司法大廈大廳附近照原本的方式飛進去，不擋 */
    const pass = thru && !gm; if (!pass && !(G && !G.solid && G.d < 24) && DWALL.hold(home.tl && TL.st.e < 3.95 ? GY.H : S, p, v, dt) && !told) { told = true; say(gm ? '碰到了，繞過去' : '碰到牆了。想穿過去，按「⋯ 選項」打開穿牆') }
    { const was = sig; sig = DZONE.hold(p, v); if (sig === 2 && was !== 2) weak() }
    q.copy(p); p.addScaledVector(v, dt); if (court()) v.multiplyScalar(.6);
    if (!pass && (tl() || typeof FC !== 'undefined' && FC.homeG) && COURT.wall(p, q, yr())) { v.multiplyScalar(.6); if (!toldC) { toldC = true; say('這面牆過不去，司法大廈從重慶南路的正門進去') } }
    vy += (tn * .95 - vy) * f; va += (tl2 * .6 - va) * f; y += vy * dt; a = clamp(a + va * dt, -1.5, tip);
    const [X, Z, L] = lim(), dx = p.x - X, dz = p.z - Z, d = Math.hypot(dx, dz); if (d > L) { p.x = X + dx * L / d; p.z = Z + dz * L / d; if (sig !== 2) { sig = 2; weak() } }
    const hall = !!G && !!G.solid && G.in && p.y < 40 && p.y > G.up - 1.2, fl = G && G.in && p.y > G.up - 1.2, lo = fl ? G.up : gy(p.x, p.z) + 2; if (fl && !G.solid && !flat && p.y < G.up + .3) { flat = true; lev = true } else if (!fl || G.solid) flat = false; if ((flat || hall) !== inn) document.body.classList.toggle('indoors', inn = flat || hall); tip = hall ? 1.3 : Math.max(.55, tip - dt); if (lev) { a += (.02 - a) * f * .5; if (Math.abs(a - .02) < .01 || va || !fl) lev = false } if (relevel) { a += (0 - a) * Math.min(1, f * 1.4); if (Math.abs(a) < .008 || Math.abs(tl2) > .05) relevel = false } if (p.y < lo) { p.y = lo; if (v.y < 0) v.y = 0 } if (p.y > TOP) { p.y = TOP; if (v.y > 0) v.y = 0 }
    /* 年代：Z 回到過去、X 走向未來，手把 L1／R1（和錄影模式的空拍機相同） */
    ve += ((clamp(kk(1, 'KeyX') - kk(1, 'KeyZ') + bv(5) - bv(4), -1, 1)) * .32 - ve) * (1 - Math.exp(-dt / .3)); if (home.tl && Math.abs(ve) > 1e-3) { const s = TL.st; s.tw = null; s.e = clamp(s.e + ve * dt, 0, 5) }
    cam.position.copy(p); ctl.target.copy(aim(p, y, a)); cam.lookAt(ctl.target); hud(); if (gm) gm.step(dt, p, v, y, stat())
  }
  /* 有的手機瀏覽器（iPhone 的 Chrome 橫拿）已經把網頁讓開瀏海，卻照樣回報瀏海寬度，左邊按鈕會多縮一截（Sean 2027/1/1 的截圖）：少掉的寬度超過兩倍瀏海時不再重複讓。推估的判斷法 */
  function notch() {
    const B = document.body.style; B.removeProperty('--sl'); B.removeProperty('--sr'); if (!on || innerWidth < innerHeight) return; const g = (n, k) => (parseFloat(getComputedStyle($(n))[k]) || 12) - 12, l = g('x', 'left'), r = g('o', 'right'), m = Math.max(l, r); if (m > 20 && Math.max(screen.width, screen.height) - innerWidth >= m * 2) { B.setProperty('--sl', '0px'); B.setProperty('--sr', '0px') }
  }
  addEventListener('resize', () => setTimeout(notch, 60));
  /* 直拿時搖桿和提示讓到年代面板上方：面板高度寫進 --yb */
  const YT_ID = 'zJP6lLJI45o';
  const nearStand = () => { if (yr() < 1990) return false; const g = (typeof TPELM !== 'undefined' && TPELM.gsAt) || { x: 3428.6, z: 410.45 }; return Math.hypot(p.x - g.x, p.z - g.z) <= 45 };
  const nearNtuh = () => { if (yr() < 1921) return false; const c = (typeof TPELM !== 'undefined' && TPELM.ntuhCourt); return !!c && Math.hypot(p.x - c.x, p.z - c.z) <= 75 };
  const goNtuhCourt = () => { const c = (typeof TPELM !== 'undefined' && TPELM.ntuhCourt); if (!c) return; visit(new T.Vector3(...c.eye), new T.Vector3(...c.look)) };
  const closeYt = () => { const box = $('yt'), body = $('ytb'); if (box) box.hidden = true; if (body) body.innerHTML = '' };
  const openYt = () => {
    const box = $('yt'), body = $('ytb'); if (!box || !body) return;
    if (!box.hidden && body.firstChild) return;
    body.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${YT_ID}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="國語實小揚琴演奏"></iframe>`;
    box.hidden = false;
  };
  function room() { let h = 0; for (const n of ['tlp', 'yrp']) { const e = document.getElementById(n); if (e) h = Math.max(h, e.offsetHeight) } h += 'px'; if (room.h !== h) el.style.setProperty('--yb', room.h = h); const n = tl() || typeof YRS === 'undefined' || document.body.classList.contains('yrs'); if ($('y').hidden !== n) $('y').hidden = n; const ng = typeof DGAME === 'undefined' || tl(); if ($('e').hidden !== ng) $('e').hidden = ng; const mh = !on || !!gm || !nearStand(); if ($('mu').hidden !== mh) $('mu').hidden = mh; const ch = !on || !!gm || !nearNtuh(); if ($('ct').hidden !== ch) $('ct').hidden = ch; const wh = tl() || typeof fwBtn === 'undefined' || !fwBtn, w = $('w'); if (w.hidden !== wh) w.hidden = wh; if (!wh) w.classList.toggle('on', FW.on) }
  const stat = () => { const c = cam.position; return sig ? '📶 訊號不好' : `離地 ${Math.max(0, Math.round(c.y - gy(c.x, c.z)))} m・朝${DIR[Math.round(((yawOf() * 180 / Math.PI + 360) % 360) / 45) % 8]}` };
  function hud(now) { const t = performance.now(); if (!now && t - last < 150) return; last = t; room(); if (typeof DMAP !== 'undefined') { const c = tw ? cam.position : p; DMAP.draw(c.x, c.z, tw ? yawOf() : y) } const s = stat(); $('s').classList.toggle('weak', sig > 0); if ($('s').textContent !== s) $('s').textContent = s }

  /* ---------- 拖放 ---------- */
  let dg = null; const LIFT = 46;   /* 觸控時空拍機浮在手指上方，才看得到落點 */
  const drop = () => { dg = null; ghost.hidden = true; btn.classList.remove('out'); document.body.classList.remove('dronedrag'); mark(null) };
  btn.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button) return; e.preventDefault(); btn.setPointerCapture(e.pointerId); dg = { x: e.clientX, y: e.clientY, up: e.pointerType === 'mouse' ? 0 : LIFT, mv: false, g: null } });
  btn.addEventListener('pointermove', e => {
    if (!dg || !e.isPrimary) return; if (!dg.mv && Math.hypot(e.clientX - dg.x, e.clientY - dg.y) < 8) return;
    if (!dg.mv) { dg.mv = true; anim = null; if (tl()) TL.st.cam = null; ghost.hidden = false; btn.classList.add('out'); document.body.classList.add('dronedrag') }
    const r = view.getBoundingClientRect(), b = btn.getBoundingClientRect(), Y = e.clientY - dg.up; dg.back = e.clientX < b.right + 6 && e.clientX > b.left - 6 && e.clientY > b.top - 6 && e.clientY < b.bottom + 6;
    dg.g = dg.back || e.clientX < r.left || e.clientX > r.right || Y < r.top || Y > r.bottom ? null : ground(e.clientX, Y, 12000); dg.far = !!dg.g && DZONE.room(dg.g.x, dg.g.z) < 0; if (dg.far) dg.g = null; ghost.style.transform = `translate(${e.clientX - r.left}px,${Y - r.top}px)`; ghost.classList.toggle('no', !dg.g); mark(dg.g)
  });
  btn.addEventListener('pointerup', e => { if (!dg || !e.isPrimary) return; const d = dg; drop(); if (!d.mv) tap(); else if (d.g) off(d.g); else if (d.far) say('那裡訊號不好，飛不過去。請放在有房子的地方'); else if (!d.back) say('這裡是天空或範圍外，請放在地面上') });
  btn.addEventListener('pointercancel', drop); btn.addEventListener('click', e => { if (e.detail === 0 && !on) tap() });   /* 鍵盤按 Enter */
  const tap = () => { const r = view.getBoundingClientRect(); off(ground(r.left + r.width / 2, r.top + r.height / 2, 2500)) };

  /* ---------- 飛行操作 ---------- */
  { const P = $('pad'); let id = null, x0 = 0, y0 = 0; P.addEventListener('pointerdown', e => { menu(false); if (!tw) rte = null; if (finding()) unsearch(); if (id !== null) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; P.setPointerCapture(id) });
    P.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const k = cam.fov * Math.PI / 180 / view.clientHeight * 1.15; if (!tw) { y -= (e.clientX - x0) * k; a = clamp(a + (e.clientY - y0) * k, -1.5, tip) } x0 = e.clientX; y0 = e.clientY });
    const end = e => { if (e.pointerId === id) id = null }; P.addEventListener('pointerup', end); P.addEventListener('pointercancel', end); fly.addEventListener('wheel', e => e.preventDefault(), { passive: false }) }
  { const J = $('j'); let id = null; const set = e => { const r = J.getBoundingClientRect(), R = r.width / 2, x = (e.clientX - r.left - R) / (R * .7), z = (e.clientY - r.top - R) / (R * .7), l = Math.max(1, Math.hypot(x, z)), c = n => Math.abs(n) < .12 ? 0 : n; joy = [c(x / l), -c(z / l)]; knob.style.transform = `translate(${x / l * R * .6}px,${z / l * R * .6}px)` };
    J.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; J.setPointerCapture(id); set(e) }); J.addEventListener('pointermove', e => { if (e.pointerId === id) set(e) });
    const end = e => { if (e.pointerId !== id) return; id = null; joy = [0, 0]; knob.style.transform = '' }; J.addEventListener('pointerup', end); J.addEventListener('pointercancel', end) }
  $('l').querySelectorAll('button').forEach(b => { b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); lift = +b.dataset.u }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { lift = 0 }) });
  /* 遊戲鎖定鈕：鎖定時長按 1.5 秒解鎖，未鎖定時點一下鎖定 */
  const stopHold = () => { if (lkRaf) { cancelAnimationFrame(lkRaf); lkRaf = 0 } lkT0 = 0; if (lockHold <= 0) lkFill.style.transform = 'scaleX(0)' };
  lkBtn.addEventListener('pointerdown', e => {
    if (!gm) return;
    if (!gameLock) { setGameLock(true); return }
    e.preventDefault(); lkBtn.setPointerCapture(e.pointerId); lkT0 = performance.now();
    const step = () => {
      if (!lkT0) return;
      const k = clamp((performance.now() - lkT0) / 1500, 0, 1);
      lkFill.style.transform = `scaleX(${k.toFixed(3)})`;
      if (k >= 1) { stopHold(); setGameLock(false); return }
      lkRaf = requestAnimationFrame(step);
    };
    lkRaf = requestAnimationFrame(step);
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) lkBtn.addEventListener(n, stopHold);
  $('q').addEventListener('click', e => { e.currentTarget.blur(); search() }); $('x').addEventListener('click', leave); $('e').addEventListener('click', e => { e.currentTarget.blur(); menu(false); DGAME.menu() }); $('mu').addEventListener('click', e => { e.currentTarget.blur(); openYt() }); $('ct').addEventListener('click', e => { e.currentTarget.blur(); goNtuhCourt() }); $('ytx').addEventListener('click', e => { e.currentTarget.blur(); closeYt() }); $('y').addEventListener('click', () => { menu(false); YRS.open(true); hud(true) }); $('o').addEventListener('click', e => { e.currentTarget.blur(); menu($('m').hidden) }); $('t').addEventListener('click', swap);
  $('n').addEventListener('click', () => { menu(false); COURT.walk() });
  $('k').addEventListener('click', () => { menu(false); COURT.ask() });
  $('p').addEventListener('click', () => { thru = !thru; DWALL.reset(); const b = $('p'); b.textContent = '🧱 穿牆：' + (thru ? '開' : '關'); b.setAttribute('aria-pressed', thru); b.classList.toggle('on', thru); menu(false) });
  /* 在淡江大橋附近、煙火不在畫面裡：轉過去看 */
  $('w').addEventListener('click', () => { menu(false); fwBtn.click(); if (FW.on && FW.tk.near() && !FW.tk.seen()) { const q = V.tkf; visit(new T.Vector3(...q.p), new T.Vector3(...q.t)); FW.tk.start(2.5) } hud(true) });
  $('v').addEventListener('click', e => { speed(lv + 1); e.currentTarget.blur() }); el.addEventListener('contextmenu', e => e.preventDefault());
  $('h').textContent = matchMedia('(any-pointer:coarse)').matches ? '左邊搖桿前後平移，右邊按鈕升降，滑動畫面轉方向' : 'W A S D 移動・Q E 降升・拖曳畫面或 ← → 轉方向・F 換速度・Esc 降落' + (window.APP_ENTRY === 'history' ? '・Z X 換年代' : '');
  const MOVE = /^(Key[WASDQEZX]|Arrow(Up|Down|Left|Right)|Space)$/;
  addEventListener('keydown', e => { if (!on || e.ctrlKey || e.metaKey || e.altKey) return; if (COURT.asking) { if (e.code === 'Escape' && !e.isComposing) { COURT.close(); e.preventDefault(); e.stopImmediatePropagation() } return } if (finding()) { if (e.isComposing || e.code !== 'Escape') return; unsearch(); e.preventDefault(); e.stopImmediatePropagation(); return }   /* 打字時 W A S D 不能拿去飛 */
    if (MOVE.test(e.code)) keys.add(e.code); else if (e.code === 'Escape') { if ($('m').hidden) leave(); else menu(false) } else if (e.code === 'KeyF') { if (!e.repeat) speed(lv + 1) } else return; e.preventDefault(); e.stopImmediatePropagation() }, true);
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); lift = 0; joy = [0, 0]; knob.style.transform = '' });

  /* 什麼時候看得到小空拍機：室外才有；室內、公設樓層、平面圖、氣流、環景、停車場、錄影時收起來 */
  const seen = n => { const e = document.getElementById(n); return !!e && !e.hidden };
  function can() {
    const B = document.body.classList; if (B.contains('tlload') || B.contains('hqpano') || HQ.on || HQ.pano || PKD.on || seen('load') || seen('findp') || seen('hfp')) return false;
    if (typeof TREC !== 'undefined' && (TREC.s.open || TREC.mainOn)) return false; if (tl()) return true; if (window.APP_ENTRY === 'history') return false;
    return MODE === 'full' && !B.contains('deco') && !IG.visible && tower.visible && curK !== 'lobby' && !(curK === 'bld' && /^(win|obs)$/.test(FIND.state.view))
  }
  setInterval(() => { if (on || dg) return; const h = !can(); if (btn.hidden !== h) btn.hidden = h }, 250);
  return { play, lockWarn, look() { hud(true) }, brake() { v.multiplyScalar(.15) }, get locked() { return !!(gm && gameLock) }, get year() { return yr() }, get walking() { return !!rte }, tick, land, visit, follow, swap, can, ground, gy, lim, get on() { return on }, get pose() { return { x: p.x, y: p.y, z: p.z, yaw: y, tilt: a, busy: !!tw } } }
})();
