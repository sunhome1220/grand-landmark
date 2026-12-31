// 停車場：到入口時點選車位，鏡頭一路開到那一格（Sean 2026/12/26：「依之前的所有資料畫出停車場開到b6的畫面和動畫」「到停車場入口時點選要到哪個車位」「然後就一路移動鏡頭到目的地」）
// 開車時整頁畫面由這裡接手（app.js 的 loop 先問 PKD.on）；地下層用圖層 5，進到地下後只畫這一層
const PKD = (() => {
  const P = PKP, $ = (t, a = {}, h) => { const e = document.createElement(t); for (const k in a) k === 'on' ? e.addEventListener('click', a[k]) : e.setAttribute(k, a[k]); if (h != null) e.innerHTML = h; return e };
  const get = (k, d) => { try { return localStorage.getItem('qiaolian-pk-' + k) || d } catch (_) { return d } }, set = (k, v) => { try { localStorage.setItem('qiaolian-pk-' + k, v) } catch (_) { } };
  const st = { on: false, l: 5, sel: null, run: null, s: 0, v: 0, sp: 1, cam: get('cam', 'chase'), pause: false, done: false, open: false, yaw: 0, pit: 0, end: 0, t: 0, deep: false };
  const ui = $('div', { id: 'pkui' }); view.appendChild(ui);
  /* ---------- 選車位：平面圖上方＝文化路、左＝548 巷，跟官方一樓平面圖同方向 ---------- */
  const pick = $('div', { id: 'pkpick', hidden: '' }), X = x => (P.X1 - x), Yp = z => (P.Z1 - z), W = P.X1 - P.X0, Hh = P.Z1 - P.Z0;
  pick.innerHTML = `<div class="pk-hd"><b>要停哪個車位？</b><button class="pk-x" aria-label="關閉">✕</button></div><div class="pk-body"><div class="pk-map"></div><div class="pk-side"><div class="pk-lv" role="group" aria-label="樓層">${P.LV.map((n, i) => `<button data-l="${i}" style="--c:${PKM.BAND[i]}">${n}</button>`).join('')}</div><button class="pk-go" disabled>先點一個車位</button><label class="pk-no">車位號碼 <input type="number" inputmode="numeric" min="1"></label><small></small></div></div>`;
  ui.appendChild(pick); const map = pick.querySelector('.pk-map'), goB = pick.querySelector('.pk-go'), num = pick.querySelector('.pk-no input'), cap = pick.querySelector('small'), spots = () => st.l ? P.all[st.l] : P.all[0].concat(P.moto);
  function draw() {
    const l = st.l, r = (x0, z0, x1, z1, c, e = '') => `<rect x="${X(x1).toFixed(2)}" y="${Yp(z1).toFixed(2)}" width="${(x1 - x0).toFixed(2)}" height="${(z1 - z0).toFixed(2)}" fill="${c}" ${e}/>`, t = (x, z, s, k = 1.5, c = '#cfd6da') => `<text x="${X(x)}" y="${Yp(z)}" font-size="${k}" fill="${c}" text-anchor="middle" dominant-baseline="central">${s}</text>`;
    const po = q => q.map(a => X(a[0]).toFixed(2) + ',' + Yp(a[1]).toFixed(2)).join(' '), g = (a, b) => [P.XX(a), P.ZZ(b)], tx = (px, py, s, k, c) => t(...g(px, py), s, k, c), fan = (S, c, i0 = 0) => { const q = S.slice(i0); return `<polygon points="${po([...q.map(a => [a[0], a[1]]), ...q.map(a => [a[2], a[3]]).reverse()])}" fill="${c}"/>` + q.filter((_, i) => i % 3 === 2 && i < 25).map(a => `<path d="M${po([[a[0], a[1]]])}L${po([[a[2], a[3]]])}" stroke="#7b8891" stroke-width=".15"/>`).join('') };
    let h = `<svg viewBox="-.6 -.6 ${W + 1.2} ${Hh + 1.2}" role="img" aria-label="${P.LV[l]} 平面圖"><polygon points="${po(P.OUT)}" fill="#37414a" stroke="#8b969d" stroke-width=".35"/>`;
    if (!l) h += fan([...P.UP.slice(17), [P.XU, P.UZ0, P.XU, P.UZ1]], '#505c65') + tx(600, 850, '坡道　上 1F', 1.4, '#fff'); if (l < 5) h += fan(P.DN.slice(0, 26), '#505c65') + tx(560, 1318, '下 ' + P.LV[l + 1], 1.4, '#fff'); if (l) h += fan([[P.XH, -20, P.XH, -25.8], [P.XD, -20, P.XD, -25.8]], '#5d6a74') + tx(840, 1420, '上 ' + P.LV[l - 1], 1.3, '#fff');
    h += r(P.XX(775), P.ZZ(722), P.XX(605), P.ZZ(527), '#8a7348') + tx(690, 625, '梯廳', 1.7, '#fff') + r(P.XX(1333), P.ZZ(1112), P.XX(1172), P.ZZ(943), '#6d6048'); h += P.wallsOf(l).map(w => `<polyline points="${po(w)}" fill="none" stroke="#a9b4bb" stroke-width=".28"/>`).join('');
    if (!l) for (const [x, y, n] of [[280, 345, '台電配電'], [200, 580, '防災中心'], [560, 560, '垃圾室'], [570, 1100, '發電機房'], [195, 905, '電信'], [945, 520, '自行車']]) h += tx(x, y, n, 1.25, '#c2ccd2'); if (!l) for (const b of P.bike) h += r(b.x - b.w / 2, b.z - b.d / 2, b.x + b.w / 2, b.z + b.d / 2, 'none', 'stroke="#75818a" stroke-width=".08"');
    for (const [x, z, k] of P.COL) h += r(x - k, z - k, x + k, z + k, '#d8d4c8');
    for (const a of spots()) { const m = a.k === 'moto', w = a.dx ? a.L / 2 : a.w / 2, d = a.dx ? a.w / 2 : a.L / 2, on = st.sel && st.sel.id === a.id, e = m ? .03 : .08; h += r(a.x - w + e, a.z - d + e, a.x + w - e, a.z + d - e, on ? '#ffc23d' : '#59666f', `rx="${m ? .1 : .3}" stroke="${on ? '#fff' : '#a9b4bb'}" stroke-width="${m ? .06 : .12}"`) + t(a.x, a.z, a.n, m ? .62 : 1.35, on ? '#1a1408' : '#fff') }
    if (st.sel && st.sel.l === l) { h += `<polyline points="${P.route(st.sel).filter((q, i) => q[1] < P.Y[l] + .05 && !(i % 4)).map(q => X(q[0]).toFixed(1) + ',' + Yp(q[2]).toFixed(1)).join(' ')}" fill="none" stroke="#ffc23d" stroke-width=".35" stroke-dasharray=".9 .7"/><circle cx="${X(st.sel.x)}" cy="${Yp(st.sel.z)}" r="1.7" fill="none" stroke="#ffc23d" stroke-width=".3"/>` }
    num.max = spots().reduce((m, a) => Math.max(m, a.n), 0); num.placeholder = l ? `1–${num.max}` : '1–275'; if (document.activeElement !== num) num.value = st.sel && st.sel.l === l ? st.sel.n : ''; cap.textContent = l ? `${P.LV[l]} 的坡道、電梯位置照 B1 往下疊；車位排列與編號是推估（官方共 248 個車位，圖上排得下 ${P.all.flat().length} 個）。` : 'B1 照平面圖：機車位 1–275 號、汽車位 246 號。方向：上＝文化路，左＝548 巷。';
    map.innerHTML = h + '</svg>'; pick.querySelectorAll('.pk-lv button').forEach((b, i) => { b.classList.toggle('on', i === l); b.setAttribute('aria-pressed', i === l) });
    goB.disabled = !st.sel; goB.textContent = st.sel ? `${st.sel.k === 'moto' ? '騎' : '開'}到 ${st.sel.id}` : '先點一個車位'
  }
  map.addEventListener('click', e => { const g = map.querySelector('svg'), m = g.getScreenCTM(); if (!m) return; const x = P.X1 - (e.clientX - m.e) / m.a, z = P.Z1 - (e.clientY - m.f) / m.d; let b = null, d = 1e9; for (const a of spots()) { const q = Math.hypot(Math.max(0, Math.abs(a.x - x) - (a.dx ? a.L : a.w) / 2), Math.max(0, Math.abs(a.z - z) - (a.dx ? a.w : a.L) / 2)); if (q < d) { d = q; b = a } } if (b && d < 1.6) { st.sel = b; set('sel', b.id); draw() } });
  num.addEventListener('input', () => { const n = +num.value, a = spots().find(q => q.n === n && (st.l || q.k === 'moto' || n > 245 && !P.moto.some(m => m.n === n))); if (a) { st.sel = a; set('sel', a.id) } draw(); if (num.value && !a) cap.textContent = `${P.LV[st.l]} 沒有 ${num.value} 號，請輸入 ${st.l ? num.placeholder : '1–275'}。`; else if (a && !st.l && P.all[0].some(q => q.n === n)) cap.textContent = `機車位和汽車位都有 ${n} 號；要開車過去，請點圖上左邊較大的那一格。` });
  pick.querySelector('.pk-lv').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { st.l = +b.dataset.l; draw() } });
  pick.querySelector('.pk-x').addEventListener('click', () => show(false)); goB.addEventListener('click', () => st.sel && start(st.sel));
  function show(o) { st.open = o; pick.hidden = !o; document.body.classList.toggle('pkpick', o); if (o) { if (!st.sel) { const q = P.find(get('sel', '')); if (q) { st.sel = q; st.l = q.l } } draw() } }
  /* ---------- 開車中的控制列 ---------- */
  const hud2 = $('div', { id: 'pkhud', hidden: '' }); hud2.innerHTML = '<div class="pk-top"><span id="pk-f"></span><i><u id="pk-b"></u></i><span id="pk-t"></span><button id="pk-q" aria-label="離開停車場">✕</button></div><div class="pk-ctl"><button id="pk-p">暫停</button><button id="pk-s">速度 1×</button><button id="pk-c"></button><button id="pk-j">直接到</button></div><div class="pk-end" hidden><b></b><small></small><div><button id="pk-r">再開一次</button><button id="pk-n">換車位</button><button id="pk-u">離開</button></div></div>'; ui.appendChild(hud2);
  const fade = $('div', { id: 'pkfade' }); ui.appendChild(fade); const id = q => hud2.querySelector('#pk-' + q), endE = hud2.querySelector('.pk-end');
  const camL = () => { id('c').textContent = st.cam === 'chase' ? '改駕駛視角' : '改跟車視角' };
  id('p').onclick = () => { st.pause = !st.pause; id('p').textContent = st.pause ? '繼續' : '暫停' }; id('s').onclick = () => { st.sp = st.sp === 1 ? 2 : st.sp === 2 ? 4 : 1; id('s').textContent = `速度 ${st.sp}×` };
  id('c').onclick = () => { st.cam = st.cam === 'chase' ? 'eye' : 'chase'; set('cam', st.cam); camL() }; id('j').onclick = () => { if (st.run) { st.s = Math.max(st.s, st.run.L - 9); st.v = 3; st.pause = false; id('p').textContent = '暫停' } };
  id('q').onclick = id('u').onclick = () => stop(); id('r').onclick = () => start(st.sel); id('n').onclick = () => { stop(); show(true) };
  /* 開車中也能拖曳轉頭，放手後慢慢回正 */
  let drag = null; const cv0 = R.domElement; const stopE = e => { if (st.on) e.stopImmediatePropagation() };
  view.addEventListener('pointerdown', e => { if (!st.on || e.target !== cv0) return; stopE(e); drag = [e.clientX, e.clientY] }, true); addEventListener('pointermove', e => { if (!drag) return; st.yaw = Math.max(-2.6, Math.min(2.6, st.yaw + (e.clientX - drag[0]) * .005)); st.pit = Math.max(-.7, Math.min(.7, st.pit + (e.clientY - drag[1]) * .004)); drag = [e.clientX, e.clientY] }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { drag = null });
  for (const n of ['wheel', 'dblclick', 'click', 'touchstart', 'touchmove']) view.addEventListener(n, e => { if (st.on && e.target === cv0) { e.stopImmediatePropagation(); if (e.cancelable && n !== 'click') e.preventDefault() } }, { capture: true, passive: false });
  addEventListener('keydown', e => { if (!st.on) return; if (e.key === 'Escape') stop(); else if (e.key === ' ') { e.preventDefault(); id('p').click() } });
  const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), D = new T.Vector3();
  const at = (r, s, o) => { const f = Math.max(0, Math.min(r.n - 1.001, s / r.d)), i = f | 0, k = f - i, a = r.p[i], b = r.p[i + 1] || a; return o.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k) };
  function start(t) {
    if (!t) return; if (HQ.on) HQ.stop(); if (HQ.pano && HQ.exitPano) HQ.exitPano(); if (!st.on) saved = { p: cam.position.clone(), t: ctl.target.clone(), f: cam.fov, z: cam.zoom, lm: cam.layers.mask, bg: S.background, ex: R.toneMappingExposure };
    show(false); PKM.build(); PKM.park(t); const p = P.route(t), r = { p, n: p.length, d: .25 }; r.L = (p.length - 1) * .25;
    /* 每一點的最高速：彎道慢、直線快、快到車位時減速（比實際車速快，不然開到 B6 要三分鐘以上） */
    const V = p.map((q, i) => { const a = p[Math.max(0, i - 6)], b = p[Math.min(p.length - 1, i + 6)], u = Math.atan2(q[2] - a[2], q[0] - a[0]), v = Math.atan2(b[2] - q[2], b[0] - q[0]); let d = Math.abs(v - u); if (d > Math.PI) d = 2 * Math.PI - d; return Math.max(4.6, 11 - d * 7) }); V[V.length - 1] = .4; for (let i = V.length - 2; i >= 0; i--) V[i] = Math.min(V[i], Math.sqrt(V[i + 1] ** 2 + 2 * 3.2 * .25)); r.V = V;
    Object.assign(st, { on: true, run: r, sel: t, s: 9, v: 4, cp: null, pause: false, done: false, end: 0, yaw: 0, pit: 0, deep: false }); id('p').textContent = '暫停'; camL(); hud2.hidden = false; endE.hidden = true; hud2.classList.remove('fin'); document.body.classList.add('parking'); ctl.enabled = false; anim = null; cam.zoom = 1; tower.visible = true; IG.visible = false; applyDpr(Math.min(curDpr, MAX_DPR)); if (window.__PIT) __PIT.visible = false; PKM.g.visible = true; fade.classList.remove('go'); void fade.offsetWidth; fade.classList.add('go')
  }
  let saved = null; const DK = new T.Color(0x0c0d0e), bar = a => { const b = window.__BAR; if (b) { b.rotation.z = -a; b.position.set(-11.45 - 1.35 * Math.cos(a), 1.1 + 1.35 * Math.sin(a), -19.6) } };   // E-TAG 柵欄：車來了自動升起
  function stop() {
    if (!st.on) return; st.on = false; hud2.hidden = true; document.body.classList.remove('parking'); PKM.g.visible = false; if (window.__PIT) { __PIT.visible = true; __PMASK.visible = true } cam.layers.mask = saved.lm; S.background = saved.bg; bar(0); cam.zoom = saved.z; cam.fov = saved.f; cam.position.copy(saved.p); ctl.target.copy(saved.t); cam.updateProjectionMatrix(); ctl.enabled = true; ctl.update(); R.toneMappingExposure = saved.ex; if (IOS) PKM.free(); markShadow(true, true); go('drive'); show(false)
  }
  function frame(dt) {
    const r = st.run, o = PKM.own, wide = view.clientWidth > view.clientHeight; st.t += dt; PKM.tick(st.t); anim = null;
    if (!st.pause && !st.done) { const q = r.V[Math.min(r.n - 1, st.s / r.d | 0)]; st.v += (q - st.v) * Math.min(1, dt * 4); st.v = Math.min(st.v, q * 1.05); st.s += st.v * st.sp * dt; if (st.s >= r.L - .05) { st.s = r.L; st.done = true; arrive() } }
    if (st.done) st.end = Math.min(1, st.end + dt / 1.6);
    /* 車：用前後輪位置決定方向和俯仰 */
    at(r, st.s - 1.4, A); at(r, st.s + 1.4, B); C.copy(B).sub(A); if (st.s > r.L - 1.5) { const t = st.sel; C.lerp(D.set(t.dx, 0, t.dz).multiplyScalar(C.length() || 1), Math.min(1, (st.s - r.L + 1.5) / 1.5)) }
    at(r, st.s, D); bar(1.45 * Math.max(0, Math.min(1, (D.z + 33) / 7)) * (st.deep ? 0 : 1)); o.position.copy(D); o.rotation.set(0, Math.atan2(-C.z, C.x), Math.atan2(C.y, Math.hypot(C.x, C.z)), 'YZX'); const eye = st.cam === 'eye' && !st.done; o.visible = !eye || st.done;
    if (!drag && !st.done) { st.yaw *= Math.exp(-dt * 1.6); st.pit *= Math.exp(-dt * 1.6) }
    /* 鏡頭：跟車在後方 6 m、沿同一條路線走所以不會穿牆；駕駛視角在車內 */
    const gp = new T.Vector3(), gt = new T.Vector3(), mt = st.sel.k === 'moto', d0 = mt ? 4 : wide ? 6.6 : 8, hd = s => { at(r, s - .5, A); at(r, s + .5, B); return Math.atan2(B.z - A.z, B.x - A.x) }; let tn = Math.abs(hd(st.s - d0) - hd(st.s)); if (tn > Math.PI) tn = 2 * Math.PI - tn; const dd = d0 - (d0 - (mt ? 3.2 : wide ? 4.6 : 5.4)) * Math.min(1, tn / 1.1); st.dist = st.cp ? st.dist + (dd - st.dist) * Math.min(1, dt * 2.6 * st.sp) : dd;   // 轉彎時貼近一點，車才不會被轉角的牆擋住
    if (eye) { at(r, st.s + .1, gp); gp.y += 1.38; at(r, st.s + 7, gt); gt.y += 1.15; if (st.s > r.L - 7) { const t = st.sel; gt.set(t.x + t.dx * 6, D.y + 1.1, t.z + t.dz * 6).lerp(at(r, st.s + 7, A).setY(D.y + 1.15), Math.max(0, (r.L - st.s) / 7) ** 2 * .6) } }
    else { at(r, st.s - st.dist, gp); gp.y += 2.08; gt.copy(D); at(r, st.s + 3, A); gt.lerp(A, .5); gt.y += .95 }
    if (st.done) { const t = st.sel, e = st.end * st.end * (3 - 2 * st.end), m = t.k === 'moto'; at(r, r.L - (m ? 3.6 : 7.4), A); A.y += m ? 1.9 : 2; B.set(t.x - t.dx * .5, D.y + .6, t.z - t.dz * .5); gp.lerp(A, e); gt.lerp(B, e) }
    if (st.yaw || st.pit) { B.copy(gt).sub(gp); B.applyAxisAngle(C.set(0, 1, 0), st.yaw); B.y += Math.tan(st.pit) * B.length(); gt.copy(gp).add(B) }
    const wp = PKM.g.localToWorld(gp.clone()), wt = PKM.g.localToWorld(gt); if (!st.cp || st.s < 9.5) { st.cp = wp.clone(); st.ct = wt.clone() } const k = 1 - Math.exp(-dt * 14 * st.sp); st.cp.lerp(wp, eye ? 1 : k); st.ct.lerp(wt, eye ? Math.min(1, k * 1.4) : k); cam.position.copy(st.cp); cam.lookAt(st.ct); ctl.target.copy(st.ct);
    const fv = wide ? 62 : 76; if (cam.fov !== fv || cam.aspect !== view.clientWidth / view.clientHeight) { cam.fov = fv; cam.aspect = view.clientWidth / view.clientHeight; cam.updateProjectionMatrix() } cam.updateMatrixWorld();
    /* 進到大樓下方後只畫地下層 */
    const deep = gp.y < 0 || gp.z > -12.6 && gp.x > -14.6; if (deep !== st.deep) { st.deep = deep; cam.layers.set(0); if (deep) cam.layers.set(PKM.LY); S.background = deep ? DK : saved.bg } if (!deep) cam.layers.enable(PKM.LY); if (window.__PMASK) __PMASK.visible = gp.y > .3; PKM.near(gp.y - 2, deep); o.userData.beam.visible = !st.done && D.y < -.6;
    if (!deep) { CITYNEAR.tick(); WHST.tick() }
    R.shadowMap.needsUpdate = false; R.render(S, cam);
    /* 樓層與進度 */
    const l = D.y > -1 ? -1 : P.Y.findIndex(y => D.y > y - 1.6), f = l < 0 ? '1F 車道' : P.LV[l]; if (st.f !== f) { st.f = f; id('f').textContent = f; hud2.style.setProperty('--c', l < 0 ? '#b8955a' : PKM.BAND[l]) } const b = Math.round(st.s / r.L * 100) + '%'; if (st.b !== b) { st.b = b; id('b').style.width = b } const g = '→ ' + st.sel.id; if (st.g !== g) { st.g = g; id('t').textContent = g }
  }
  function arrive() { hud2.classList.add('fin'); endE.hidden = false; endE.querySelector('b').textContent = `到了，${st.sel.id}`; endE.querySelector('small').textContent = `走到梯廳約 ${P.walk(st.sel)} 公尺${st.sel.l ? '（推估配置）' : ''}` }
  document.getElementById('v-drive').addEventListener('click', () => show(true));
  /* 不管從按鈕、標籤還是分享連結到入口都打開；換到別的視角就收起 */
  let was = ''; setInterval(() => { if (st.on) return; if (curK === 'drive' && was !== 'drive') show(true); else if (st.open && curK !== 'drive') show(false); was = curK }, 300);
  /* 新碩鼎和（js/dinghe-drive.js）進門後也用同一個「畫面由停車場接手」的開關 */
  const other = () => typeof DHD !== 'undefined' && DHD.on;
  return { st, get on() { return st.on || other() }, frame: dt => other() ? DHD.frame(dt) : frame(dt), show, start, stop, draw }
})();
