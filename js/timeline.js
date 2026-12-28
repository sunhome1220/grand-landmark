/* ---------- 時間軸模式：貴陽街二段 1709 → 今天、台北城 1875 → 今天（Sean 2026/12/28） ----------
   網址 ?mode=time 或分享連結的 gy 參數進入。這支只有切換、控制列、標籤與畫面接手；建模在 js/gy-*.js，第一次進入才載入，平常開頁不會變慢。
   e＝年代座標（0 1709、1 1792、2 1853、3 1908、4 今天、5 2036），見 js/gy-core.js。1709–1908 畫歷史場景 GY.H；今天畫主頁場景 S 加上 GY.today；3.62–3.95 兩者淡接。
   台北城的地點資料（年代、事件、標籤、視角）在 js/fc-place.js，建模在 js/fc-*.js；X＝目前的地點，X.G＝它的命名空間（GY 或 FC），兩邊的 e 都是 0–4 五格 */
const TL = (() => {
  const $ = (t, a = {}, h) => { const e = document.createElement(t); for (const k in a) k === 'on' ? e.addEventListener('click', a[k]) : e.setAttribute(k, a[k]); if (h != null) e.innerHTML = h; return e }, V3 = a => new T.Vector3(...a);
  const get = (k, d) => { try { return localStorage.getItem('qiaolian-tl-' + k) || d } catch (_) { return d } }, put = (k, v) => { try { localStorage.setItem('qiaolian-tl-' + k, v) } catch (_) { } };
  const st = { on: false, ready: false, e: 1, tw: null, lab: get('lab', '1') === '1', ghost: get('ghost', '0') === '1', view: 'all', cam: null, min: false }, D0 = 3.62, D1 = 3.95;
  /* 事件文字：史實依 Sean 提供的影片腳本 */
  const EV = [[1709, '大溪口河畔，漢人與平埔族交易番薯，形成番薯市街'], [1738, '龍山寺創建'], [1787, '清水巖祖師廟創建'], [1792, '一府二鹿三艋舺，八里坌開港後帆船雲集'], [1853, '頂下郊拚，祖師廟被燒'], [1856, '青山宮動工'], [1860, '淡水河淤積，大船進不了艋舺，商業移往大稻埕'], [1908, '市區改正，番薯市街拓寬，改名歡慈市街'], [1920, '艋舺改名萬華'], [1947, '改名貴陽街，港口成為堤防與河濱公園'], [1968, '華江橋通車'], [2000, '貴陽街二段現況']];
  /* 標籤：[文字, 位置, 從 e, 到 e, 優先（小的先放）] */
  const LB = [['祖師廟廟埕（推估）', [236, 7, -12], 4.21, 9, 1], ['番薯市街', [-75, 12, 8], -1, 2.96, 0], ['歡慈市街', [-75, 13, 7], 2.96, 3.33, 0], ['貴陽街二段', [-75, 24, 7], 3.33, 9, 0], ['大溪口', [-222, 7, 34], -1, .75, 1], ['艋舺碼頭', [-222, 9, 14], .75, 2.35, 1], ['淤積的泥灘', [-345, 5, 30], 2.2, 3.3, 1], ['淡水河', [-640, 4, -30], -1, 3.3, 3], ['堤防', [-315, 9, 48], 3.4, 9, 1], ['華江河濱公園', [-440, 8, 30], 3.5, 9, 1], ['淡水河', [-1450, 6, -80], 3.5, 9, 3], ['往龍山寺的舊街', [2, 9, 150], .8, 3.1, 4], ['西園路', [2, 12, 90], 3.5, 9, 4], ['華西街', [-145, 14, 60], 3.5, 9, 5], ['康定路', [212, 14, -70], 3.5, 9, 5]];
  /* 視角：鏡頭、注視點（以貴陽街／西園路口為原點） */
  const VW = { all: ['全景', [-430, 235, 300], [-50, 0, 20]], dock: ['碼頭', [-395, 34, 96], [-190, 4, 2]], st: ['街上', [-153, 4.3, 11], [-88, 3.9, 7.2]], qs: ['青山宮', [-48, 4.7, -.3], [-35, 5.4, 13]], zs: ['祖師廟', [214, 17, -10], [280, 5, -15]], ls: ['龍山寺', [-14, 34, 432], [0, 6, 330]] };

  /* 地點 */
  const PLS = {
    gy: { k: 'gy', n: '貴陽街', t: '貴陽街二段時間軸', gate: '🕰 貴陽街時間軸 1709 → 今天', c: [2345, -650, 700], YR: [1709, 1792, 1853, 1908, 2026], e0: 1, far: { all: 1.35, ls: 1.3, zs: 1.3 }, md: 2200, EV, LB, VW, get G() { return GY }, src: ['data/cityyr.js', 'js/gy-town.js', 'js/gy-river.js', 'js/gy-today.js', 'js/gy-out.js'], make: () => [GY.town, GY.river, GY.now, () => GY.out(GY, 'wh', (x, z) => Math.hypot(x - 195, z - 30) < 430)], sun: { x: 20, z: 60, r: 290, far: 1400, nb: .25, m: 1 }, set: e => GY.setRiver(e), tick: t => GY.tickRiver(t), now: t => GY.tickNow(t), today() { }, off() { } },
    fc: { ...FCPL, get G() { return FC } }
  }; let X = PLS.gy, swp = false;

  /* ---------- 控制列 ---------- */
  const ui = $('div', { id: 'tlui', hidden: '' }), lay = $('div', { id: 'tl-lab', 'aria-hidden': 'true' }), pan = $('div', { id: 'tlp' });
  pan.innerHTML = `<div class="tl-pl" role="group" aria-label="地點">${Object.keys(PLS).map(k => `<button type="button" data-p="${k}">${PLS[k].n}</button>`).join('')}</div><div class="tl-hd"><b id="tl-y"></b><span id="tl-ev"></span><button id="tl-min" type="button" aria-label="收合控制列">▾</button></div><div class="tl-ax"><input id="tl-r" type="range" min="0" max="5" step="0.01" aria-label="年代滑桿"><div class="tl-ys" role="group" aria-label="年代"></div></div><div class="tl-vw" role="group" aria-label="視角"></div><div class="tl-ch"><button type="button" data-t="lab">🏷 標籤</button><button type="button" data-l="1" id="tl-lt">☀️ 上午</button><button type="button" data-t="ghost">👻 未到年份的地標</button></div>`;
  const note = $('div', { id: 'tl-note' }, '歷史場景為示意，非精確復原'), wait = $('div', { id: 'tl-wait', hidden: '' }, '時間軸場景載入中…'), fade = $('div', { id: 'tl-fade' }); ui.append(lay, note, pan, wait, fade); view.appendChild(ui);
  { const b = $('button', { type: 'button', 'data-m': 'time', 'aria-pressed': 'false', title: '貴陽街二段、台北城的歷史時間軸' }, '🕰 時間軸'); document.getElementById('modesw').appendChild(b) }
  const now = e => e > 3.97 && e < 4.03;   /* 4 今天、5 2036；4 之後是未來（年份由 js/years.js 接手） */
  const q = s => ui.querySelector(s), rng = q('#tl-r');
  /* 年代與視角的按鈕跟著地點換 */
  const face = () => { q('.tl-ys').innerHTML = X.YR.map((y, i) => `<button type="button" data-e="${i}">${i < 4 ? y : '今天'}</button>`).join('') + '<button type="button" data-e="5">2036</button>'; q('.tl-vw').innerHTML = Object.keys(X.VW).map(k => `<button type="button" data-v="${k}">${X.VW[k][0]}</button>`).join(''); ui.querySelectorAll('[data-p]').forEach(b => { const o = b.dataset.p === X.k; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o) }) }; face();
  const sync = () => { const e = st.e, y = Math.round(X.G.year(e)); q('#tl-y').textContent = now(e) ? '今天' : y; let t = X.EV[0][1]; for (const v of X.EV) if (y >= v[0]) t = v[1]; if (e > 4.03) t = '未來：依公布時程，多為預計或推估'; if (q('#tl-ev').textContent !== t) q('#tl-ev').textContent = t; if (document.activeElement !== rng || st.tw) rng.value = e; ui.querySelectorAll('[data-e]').forEach(b => { const o = Math.abs(e - b.dataset.e) < .02; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o) }); note.hidden = e > 3.9 && e < 4.03; note.textContent = e > 4 ? '未來時程為預計或推估，樣子為示意' : '歷史場景為示意，非精確復原' };
  const LT = { am: '☀️ 上午', dusk: '🌇 黃昏', night: '🌙 夜間' }, LK = Object.keys(LT);
  const flags = () => { q('#tl-lt').textContent = LT[TLSUN.k]; q('[data-t=lab]').classList.toggle('on', st.lab); q('[data-t=ghost]').classList.toggle('on', st.ghost); lay.hidden = !st.lab; ui.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === st.view)) };
  const ez = t => t * t * t * (t * (t * 6 - 15) + 10);
  /* 換年代：1.8 秒連續過渡，不跳換 */
  function to(e, ms = 1800) { st.tw = ms ? { a: st.e, b: e, t0: performance.now(), ms } : null; if (!ms) st.e = e }
  const pose = k => { const v = X.VW[k] || X.VW.all, nw = v[3] && (st.tw ? st.tw.b : st.e) > 3.7, p = V3(v[nw ? 3 : 1]), t = V3(v[nw ? 4 : 2]); if (view.clientWidth < view.clientHeight && X.far[k]) p.sub(t).multiplyScalar(X.far[k]).add(t); const o = V3([X.G.OX, 0, X.G.OZ]); return { p: p.add(o), t: t.add(o) } };
  function look(k, ms = 1800) { const w = pose(k); st.view = k; if (ms) st.cam = { t0: performance.now(), p0: cam.position.clone(), g0: ctl.target.clone(), p1: w.p, g1: w.t, ms }; else { cam.position.copy(w.p); ctl.target.copy(w.t) } flags() }
  ui.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.p) swap(b.dataset.p); else if (b.dataset.e) to(+b.dataset.e); else if (b.dataset.v) look(b.dataset.v); else if (b.dataset.l) { light(LK[(LK.indexOf(TLSUN.k) + 1) % 3]); flags() } else if (b.dataset.t) { st[b.dataset.t] = !st[b.dataset.t]; put(b.dataset.t, st[b.dataset.t] ? '1' : '0'); flags() } else if (b.id === 'tl-min') { st.min = !st.min; pan.classList.toggle('min', st.min); b.textContent = st.min ? '▴' : '▾'; b.setAttribute('aria-label', st.min ? '展開控制列' : '收合控制列') } });
  rng.addEventListener('input', () => { st.tw = null; st.e = +rng.value }); rng.addEventListener('change', () => { const n = Math.round(st.e); if (Math.abs(st.e - n) < .06) st.e = n });
  R.domElement.addEventListener('pointerdown', () => { if (st.on) { st.cam = null; st.view = ''; flags() } }); view.addEventListener('pointerup', e => { if (st.on) e.lbl = 1 }, true); view.addEventListener('dblclick', e => { if (st.on && e.target === R.domElement) e.stopImmediatePropagation() }, true);
  document.getElementById('v-find').addEventListener('click', () => { if (st.on) leave() }, true);

  /* ---------- 載入與進出 ---------- */
  const ver = (document.querySelector('script[src*="js/timeline.js"]') || { src: '' }).src.split('?')[1] || '', need = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src + (ver ? '?' + ver : ''); s.onload = ok; s.onerror = () => { s.remove(); no(new Error(src)) }; document.head.appendChild(s) }), tick = () => new Promise(k => setTimeout(k, 30));
  const SRC = ['js/gy-core.js', 'js/gy-temple.js', 'js/gy-light.js', 'js/timeline-rec.js'], got = new Set(); let sv = null, rtA, mixS, mixC, mixM;
  async function build(X) {
    for (const s of [...SRC, ...X.src]) if (!got.has(s)) { await need(s); got.add(s) }
    const N = X.G; for (const f of X.make()) { await tick(); await f() } await tick();
    /* 歷史場景的光：和主頁同一組天光、太陽方向，陰影範圍換到貴陽街 */
    const H = N.H, U = X.sun; H.background = new T.Color(DAY.sky); H.fog = new T.Fog(DAY.fog, 900, 3200); const hemiH = new T.HemisphereLight(0xdfefff, 0x8a8070, .75); const sunH = new T.DirectionalLight(0xfff3df, 1.35); sunH.castShadow = true; sunH.shadow.mapSize.set(2048, 2048); Object.assign(sunH.shadow.camera, { left: -U.r, right: U.r, top: U.r, bottom: -U.r, near: 50, far: U.far }); sunH.shadow.bias = -.0006; sunH.shadow.normalBias = U.nb; sunH.target.position.set(N.OX + U.x, 0, N.OZ + U.z); H.add(hemiH, sunH, sunH.target);
    /* 半透明量體 */
    X.ghosts = N.LM.map(l => { if (!l.box) return null; const [x, z, w, d, h] = l.box, g = new T.Group(), bx = new T.BoxGeometry(w, h, d), m = new T.Mesh(bx, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false })), ln = new T.LineSegments(new T.EdgesGeometry(bx), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 })); g.add(m, ln); g.position.set(x, h / 2 + .1, z); g.visible = false; N.root.add(g); return g });
    X.labs = [...X.LB.map(l => ({ t: l[0], at: l[1], a: l[2], b: l[3], p: l[4] })), ...N.LM.map(l => ({ t: l.n, lm: l, at: l.at, a: l.E[0] - .14, b: l.E[1] + .14, p: /門（/.test(l.n) ? 1.2 : /宮|廟|寺/.test(l.n) ? 1.5 : 4 }))].map(l => { l.d = $('span', l.lm ? { class: 'lm' } : {}); l.d.textContent = l.t; l.v = V3(l.at).add(V3([N.OX, 0, N.OZ])); return l }); X.sunH = sunH; X.hemiH = hemiH;
    if (!mixM) { mixM = new T.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }); mixS = new T.Scene(); mixC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); { const m = new T.Mesh(new T.PlaneGeometry(2, 2), mixM); m.frustumCulled = false; mixS.add(m) } }
    S.add(N.today); N.today.visible = false; X.ready = true
  }
  /* 放掉顯示卡上的那一份（主記憶體的還在，下次畫到會自動再上傳）。手機記憶體有限，兩個地點不同時佔著 */
  const free = g => g.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.isInstancedMesh) m.dispose() });
  /* 載入某個地點；已經載過就直接用 */
  const load = async P => { if (!P.ready) try { await (P.loading = P.loading || build(P)) } catch (e) { console.warn('時間軸載入失敗', e); P.loading = null; try { for (const g of [P.G.root, P.G.today]) { free(g); g.clear() } } catch (_) { }   /* 蓋到一半的要清掉，不然每重試一次就多佔一份記憶體，手機會當掉 */ window.__share && __share.toast('時間軸沒有載入成功，請檢查網路後再按一次'); return false } return true };
  /* 接上／拿掉目前地點的場景 */
  const attach = () => { lay.replaceChildren(...X.labs.map(l => l.d)); TLSUN.at(X.sunH.target.position, X.sun.m); sun.target.position.copy(X.sunH.target.position); X.G.today.visible = true; ctl.maxDistance = X.md; TREC.place(X.k, X.G.REC); face(); st.was = -9; st.shown = null };
  const detach = () => { X.G.today.visible = false; X.off() };
  /* 換地點：年代回到該地點的起始年代，光影沿用 */
  async function swap(k, keep) {
    if (!PLS[k] || k === X.k || swp) return; swp = true; wait.hidden = false; await tick(); const ok = await load(PLS[k]); wait.hidden = true; swp = false; if (!ok || !st.on) return;
    const lt = TLSUN.k; TREC.leave(); TLSUN.off(two()); detach(); free(X.G.H); if (X.sunH.shadow.map) { X.sunH.shadow.map.dispose(); X.sunH.shadow.map = null } X = PLS[k]; st.tw = st.cam = null; attach(); light(lt); st.e = X.e0; if (!keep) look('all', 0); url(true); sync(); flags()
  }
  async function enter(o = {}) {
    if (st.on) { if (o.place && o.place !== X.k) await swap(o.place, true); if (o.code) code(o.code); if (o.cam) at(o.cam); if (o.code) TREC.unpack(o.code); return } if (st.ent) return; st.ent = true; if (PLS[o.place]) X = PLS[o.place]; else if (o.code) X = PLS.gy; face(); wait.hidden = false; ui.hidden = false; document.body.classList.add('tlload');   /* 載入中只留畫面和提示，主頁和時間軸的底部面板都先收起來，不會疊在一起 */
    if (HQ.on) HQ.stop(); if (HQ.pano) HQ.exitPano(); if (MODE !== 'full') setMode('full'); FIND.leave(); if (MYHOME.state.on) MYHOME.exit(); if (curT === 'a7') tab('ext'); go('hero'); if (FW.on) fwBtn.click();
    const ok = await load(X); st.ent = false; if (!ok) { wait.hidden = true; ui.hidden = true; document.body.classList.remove('tlload'); return }
    await tick(); wait.hidden = true; anim = null; const nt = night; if (night) document.getElementById('v-night').click();
    sv = { sp: sun.position.clone(), st: sun.target.position.clone(), si: sun.intensity, hi: hemi.intensity, sc: sun.color.clone(), hd: hud.style.display, nt, bg: S.background, md: ctl.maxDistance }; hud.style.display = 'none';
    st.on = true; document.body.classList.remove('tlload'); document.body.classList.add('timeline'); document.querySelectorAll('#modesw button').forEach(b => { const on = b.dataset.m === 'time'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) }); url(true);
    attach(); size(); light(); cam.zoom = 1; cam.updateProjectionMatrix(); st.e = X.e0; if (o.code) code(o.code); if (o.cam) at(o.cam); else look(X.VW[st.view] ? st.view : 'all', 0); st.was = -9; sync(); flags(); if (o.code) TREC.unpack(o.code)
  }
  function leave() {
    if (!st.on) return; TREC.leave(); TLSUN.off(two()); st.on = false; st.tw = st.cam = null; ui.hidden = true; document.body.classList.remove('timeline'); hud.style.display = sv.hd; detach(); sun.position.copy(sv.sp); sun.target.position.copy(sv.st); sun.intensity = sv.si; hemi.intensity = sv.hi; sun.color.copy(sv.sc); S.background = sv.bg; ctl.maxDistance = sv.md; markShadow(true, true); if (sv.nt && !night) document.getElementById('v-night').click(); if (rtA) { rtA.dispose(); rtA = null } url(false); go('hero'); if (anim) { cam.position.copy(anim.p1); ctl.target.copy(anim.t1); anim = null } modeUI(); requestAnimationFrame(() => size())
  }
  const url = on => { try { const u = new URL(location.href); on ? u.searchParams.set('mode', 'time') : u.searchParams.delete('mode'); on && X.k !== 'gy' ? u.searchParams.set('place', X.k) : u.searchParams.delete('place'); u.searchParams.delete('v'); history.replaceState(null, '', u.pathname + u.search + u.hash) } catch (_) { } };
  /* 光：上午沿用主頁白天（春秋分上午 9:00）的方向與強度；黃昏見 TLSUN */
  const two = () => [{ sun, hemi, scene: S }, { sun: X.sunH, hemi: X.hemiH, scene: X.G.H }];
  function light(k = 'am') { TLSUN.set(k, two()); st.sh = true; markShadow(true, true) }

  /* ---------- 每一格 ---------- */
  const v = new T.Vector3(), DB = new T.Vector2();
  function step(now) {
    if (st.tw) { const w = st.tw, t = Math.min(1, (now - w.t0) / w.ms); st.e = w.a + (w.b - w.a) * ez(Math.max(0, t)); if (t >= 1) { st.e = w.b; st.tw = null } }
    if (st.cam) { const w = st.cam, t = Math.min(1, Math.max(0, (now - w.t0) / w.ms)), k = ez(t); cam.position.lerpVectors(w.p0, w.p1, k); ctl.target.lerpVectors(w.g0, w.g1, k); if (t >= 1) st.cam = null }
  }
  function frame(dt, now) {
    step(now); FPM.on = false; ctl.rotateSpeed = 1; ctl.minDistance = 3; ctl.enableZoom = ctl.enablePan = true; const rc = TREC.step(dt), fv = st.fov || wantFov(); if (Math.abs(cam.fov - fv) > .01) { cam.fov = fv; cam.updateProjectionMatrix() }
    if (!rc) { ctl.update(); if (cam.position.y < 1.6) cam.position.y = 1.6 } draw(dt, now); if (!st.hideUi) { labels3(); if (st.shown !== st.e) { st.shown = st.e; sync() } }
  }
  function draw(dt, now) {
    const e = st.e, mv = Math.abs(e - st.was) > 1e-5, h = e < D1, s = e > D0; GY.uE.value = e; const N = X.G; if (N.outM) N.outM.visible = e > 2.95; if (h) { X.set(e); X.tick(now / 1000) } if (e > 3.5) X.now(now / 1000);
    const d = cam.position.distanceTo(ctl.target); N.H.fog.near = Math.max(d * .8 + 500, cam.position.y * 40); N.H.fog.far = N.H.fog.near + 3000 + cam.position.y * 150; S.fog.near = N.H.fog.near; S.fog.far = N.H.fog.far;
    if (h) N.LM.forEach((l, i) => { if (X.ghosts[i]) X.ghosts[i].visible = st.ghost && e < l.E[0] - GY.RAMP * .6 });
    if (s) { X.today(); if (TLSUN.hold({ sun, hemi, scene: S })) st.sh = true; CITYNEAR.tick(); WHST.tick(); carTick(dt); GLASSU.sync(); if (typeof RIVER !== 'undefined') RIVER.tick(dt); R.shadowMap.needsUpdate = SHD.s || mv || st.sh; SHD.s = false; R.render(S, cam) }
    /* 陰影：年代在動時才重算；手機隔一格算一次 */
    if (h) { st.n = (st.n || 0) + 1; const up = st.sh || (mv ? !(IOS || LITE) || st.n % 2 === 0 : st.late); st.late = mv && !up; R.shadowMap.needsUpdate = !!up; if (!s) R.render(N.H, cam); else { R.getDrawingBufferSize(DB); if (!rtA || rtA.width !== DB.x || rtA.height !== DB.y) { if (rtA) rtA.dispose(); const p = { encoding: T.sRGBEncoding }; rtA = R.capabilities.isWebGL2 ? new T.WebGLMultisampleRenderTarget(DB.x, DB.y, p) : new T.WebGLRenderTarget(DB.x, DB.y, p); mixM.map = rtA.texture; mixM.needsUpdate = true } R.setRenderTarget(rtA); R.render(N.H, cam); R.setRenderTarget(null); const t = (e - D0) / (D1 - D0); mixM.opacity = 1 - t * t * (3 - 2 * t); R.autoClear = false; R.render(mixS, mixC); R.autoClear = true } }
    if (rtA && !(h && s)) { rtA.dispose(); rtA = null; mixM.map = null }   /* 淡接用的全螢幕畫布只在淡接時留著 */
    st.sh = false; st.was = e
  }
  /* 標籤：依年代顯示，重疊時留優先的 */
  function labels3() {
    if (!st.lab) return; const W = view.clientWidth, Hh = view.clientHeight, e = st.e, used = [], F = st.fr || { x: 0, y: 0, w: W, h: Hh }, X0 = F.x, X1 = F.x + F.w, Y0 = F.y + 20, Y1 = st.fr ? F.y + F.h * (TREC.s.card === '0' ? .84 : .74) : Hh - pan.offsetHeight - 6; X.labs.sort((a, b) => a.p - b.p);
    for (const l of X.labs) {
      const gh = l.lm && st.ghost && e < l.a && l.lm.box, on = gh || e >= l.a && e < l.b; let x = 0, y = 0, ok = on; if (on) { const t = gh ? `${l.t}（${l.lm.ys || l.lm.y + ' 年'}才有）` : l.t; if (l.s !== t) { l.s = l.d.textContent = t; l.w = 0; l.d.classList.toggle('gh', !!gh) } if (!l.w) { l.w = l.d.offsetWidth || 80; l.h = l.d.offsetHeight || 24 }
        v.copy(l.v).project(cam); x = (v.x + 1) / 2 * W; y = (1 - v.y) / 2 * Hh; ok = v.z < 1 && x > X0 + l.w / 2 + 4 && x < X1 - l.w / 2 - 4 && y > Y0 && y < Y1 && !used.some(u => Math.abs(u[0] - x) < (u[2] + l.w) / 2 + 4 && Math.abs(u[1] - y) < (u[3] + l.h) / 2 + 2) }
      if (ok) { used.push([x, y, l.w, l.h]); l.d.style.transform = `translate(${(x - l.w / 2).toFixed(1)}px,${(y - l.h).toFixed(1)}px)` } if (l.on !== ok) { l.on = ok; l.d.style.opacity = ok ? 1 : 0 }
    }
  }
  /* ---------- 分享：gy＝年代×100.旗標（1 標籤、2 半透明量體、4 黃昏、8 夜間） ---------- */
  const pack = () => Math.round((st.tw ? st.tw.b : st.e) * 100) + '.' + ((st.lab ? 1 : 0) + (st.ghost ? 2 : 0) + 4 * LK.indexOf(TLSUN.k)) + TREC.pack();
  function code(s) { const m = String(s).match(/^(\d{1,3})(?:\.(\d{1,3}))?/); if (!m) return; st.tw = null; st.e = Math.min(5, +m[1] / 100); if (m[2]) { st.lab = !!(+m[2] & 1); st.ghost = !!(+m[2] & 2); light(LK[+m[2] >> 2 & 3] || 'am') } st.view = ''; flags() }
  function at(c) { const a = String(c).split(',').map(Number), D = Math.PI / 180; if (a.length !== 6 || !a.every(Number.isFinite) || Math.abs(a[0]) > 9000 || Math.abs(a[2]) > 9000 || a[5] <= 0) return look('all', 0); const y = a[3] * D, p = a[4] * D, h = Math.cos(p) * a[5]; st.cam = null; st.view = ''; cam.position.set(a[0], a[1], a[2]); ctl.target.set(a[0] + Math.sin(y) * h, a[1] + Math.sin(p) * a[5], a[2] - Math.cos(y) * h); flags() }
  /* 看貴陽街一帶的地點時，上方的模式列是收起來的，另外放一顆入口（Sean 2026/12/28：從貴陽街二段連結進去找不到時間軸） */
  const gate = $('button', { type: 'button', id: 'tl-gate', hidden: '', on: () => enter({ place: gate.dataset.k }) }); view.appendChild(gate);
  setInterval(() => { const P = document.body.classList.contains('other') && !st.on && Object.values(PLS).find(p => Math.hypot(ctl.target.x - p.c[0], ctl.target.z - p.c[1]) < p.c[2]); if (P && gate.dataset.k !== P.k) { gate.dataset.k = P.k; gate.textContent = P.gate } if (gate.hidden !== !P) gate.hidden = !P }, 300);
  const api = { st, get on() { return st.on }, get busy() { return !!(st.tw || st.cam) || (st.on && TREC.busy) }, enter, leave, to, look, swap, get place() { return X.k }, get G() { return X.G }, year: () => X.G.year(st.e), flags, sync, frame, draw, step, pack, light, pose, ui, code, title: () => `${X.t}・${now(st.e) ? '今天' : Math.round(X.G.year(st.e)) + ' 年'}`, end: () => st.cam && { p: st.cam.p1, t: st.cam.g1 } };
  /* 網址 ?mode=time（app.js 開頁後會把不認得的 mode 清掉，所以這裡先記下來）；有分享連結時由 share.js 處理 */
  if (/[?&]mode=time\b/.test(location.search) || SHARE.q && SHARE.q.get('gy')) { document.body.classList.add('tlload'); ui.hidden = wait.hidden = false; setTimeout(() => { if (!st.on && !st.ent) { document.body.classList.remove('tlload'); ui.hidden = true } }, 30000) }
  if (/[?&]mode=time\b/.test(location.search) && !(SHARE.q && SHARE.q.get('gy'))) { const u = new URLSearchParams(location.search), y = +u.get('y'); const w = setInterval(() => { if (!window.__share || !__share.ready) return; clearInterval(w); enter({ place: u.get('place') || 'gy' }).then(() => { if (y && st.on) st.e = X.G.e(y) }) }, 200) }   /* 等其他程式都載入、起始畫面放好 */
  return api
})();
