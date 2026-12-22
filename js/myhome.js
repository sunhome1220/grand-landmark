// 找我家（Sean 2026/12/23）：從戶外看目前選的那一戶在外牆上的位置。金框掛在 tower 底下，跟著 UF（樓層）、UU（戶號）重算；
// 主鈕「🏠 找我家」帶鏡頭過去，之後切到其他戶外視角金框仍留著，按 ✕ 才關掉。室內、住戶視野、公設樓層不顯示。
const MYHOME = (() => {
  const st = { on: false, view: 'far' }, GOLD = 0xffc23d;
  let grp = null, bars = [], fill = null, tag = null, raf = 0, key = '', box = null;
  const DIRS = { 1: '西北（文化路）', '-1': '東南（後側花園）' };
  const isMine = () => UF === 24 && UU === 'A7';
  const nm = () => `${isMine() ? '我家 ' : ''}${UF}F ${UU}`;
  /* 該戶在外牆上的範圍（tower 本地座標） */
  function calc() {
    const [pk, PTu] = UPLAN[UU], b = PLANS[pk].bb, [xa, za] = PTu(b[0], b[1]), [xb, zb] = PTu(b[2], b[3]);
    const sg = Math.sign(za + zb) || 1, y = PH + (UF - 5) * FH;
    return { x0: Math.min(xa, xb), x1: Math.max(xa, xb), sg, y, z: sg * 14.15 }
  }
  function mk() {
    grp = new T.Group(); tower.add(grp);
    const m = new T.MeshBasicMaterial({ color: GOLD, toneMapped: false, fog: false });
    for (let i = 0; i < 4; i++) { const o = new T.Mesh(new T.BoxGeometry(1, 1, 1), m); grp.add(o); bars.push(o) }
    fill = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .3, side: T.DoubleSide, depthWrite: false, toneMapped: false, fog: false })); grp.add(fill);
    tag = document.createElement('div'); tag.id = 'hometag'; view.appendChild(tag)
  }
  function layout() {
    box = calc(); key = UF + UU; const cx = (box.x0 + box.x1) / 2, w = box.x1 - box.x0;
    fill.position.set(cx, box.y + FH / 2, box.z); fill.scale.set(w, FH, 1)
  }
  const outdoor = () => !(isI(curK) || curK === 'unit' || /^a[123]f$/.test(curK) || curK === 'lobby');
  const v3 = new T.Vector3();
  function frame() {
    if (!st.on) return; raf = requestAnimationFrame(frame); if (key !== UF + UU) { layout(); ui(); if (curK === 'home') pose(st.view) }
    const vis = outdoor() && tower.visible; if (typeof TFAC !== 'undefined') { const c = IG.visible && IN.P ? IN.PT(...IN.P.c) : null; c ? TFAC.hole(UF, Math.sign(c[0]), Math.sign(c[1])) : TFAC.hole(null) } grp.visible = vis; { const h = document.getElementById('homep'); h.hidden = curK !== 'home'; if (!h.hidden) { const a = document.getElementById('usum').getBoundingClientRect(), b = view.getBoundingClientRect(), y = Math.round(b.bottom - (a.height ? a.top : b.bottom - 60) + 8) + 'px'; if (h.style.bottom !== y) h.style.bottom = y } }   /* 面板放在樓層按鈕上方，下面的視角列還能按 */
    document.body.classList.toggle('homev', curK === 'home');
    if (!vis) { tag.style.display = 'none'; return }
    const cx = (box.x0 + box.x1) / 2, w = box.x1 - box.x0; v3.set(...LW(cx, box.y + FH / 2, box.z));
    const d = v3.distanceTo(cam.position) / (cam.zoom || 1), t = Math.min(1.6, Math.max(.16, d * .0032));   /* 遠看時框線加粗，才看得到 */
    [[cx, box.y - t / 2, w + 2 * t, t], [cx, box.y + FH + t / 2, w + 2 * t, t], [box.x0 - t / 2, box.y + FH / 2, t, FH], [box.x1 + t / 2, box.y + FH / 2, t, FH]].forEach(([x, y, sx1, sy], i) => { bars[i].position.set(x, y, box.z); bars[i].scale.set(sx1, sy, .12) });
    /* 標籤：鏡頭在另一側時註明「在大樓另一側」 */
    const l = tower.worldToLocal(cam.position.clone()), back = (l.z - box.z) * box.sg < 0;
    v3.set(...LW(cx, box.y + FH + t, box.z)).project(cam); const on = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05;
    tag.style.display = on ? '' : 'none'; if (!on) return;
    tag.style.left = (v3.x + 1) / 2 * view.clientWidth + 'px'; tag.style.top = (1 - v3.y) / 2 * view.clientHeight + 'px'; tag.classList.toggle('bk', back);
    const tx = '🏠 ' + nm() + (back ? '（在另一側）' : ''); if (tag.textContent !== tx) tag.textContent = tx
  }
  function pose(k) {
    st.view = k; const b = box || (box = calc()), cx = (b.x0 + b.x1) / 2, s = b.sg, y = b.y + FH / 2, por = view.clientWidth < view.clientHeight;
    const P1 = {
      far: { p: LW(cx - 26, 74, s * (por ? 175 : 150)), t: LW(0, por ? 44 : 56, 0), zoom: 1 },
      near: { p: LW(cx - 5, y + 3, s * (por ? 40 : 32)), t: LW(cx, y - 2, s * 12), zoom: 1 },
      gnd: { p: LW(cx * .5, 1.7, s * 52), t: LW(cx, y - 14, s * 12), zoom: 1 }
    };
    V.home = P1[k]; go('home'); ui()
  }
  function ui() {
    const p = document.getElementById('homep'); p.querySelectorAll('[data-hv]').forEach(b => b.classList.toggle('on', b.dataset.hv === st.view));
    const h = Math.round(PH + (UF - 5) * FH), b = box || calc();
    document.getElementById('home-t').textContent = '🏠 ' + nm();
    document.getElementById('home-info').textContent = `離地約 ${h} m，面${DIRS[b.sg]}。切到其他戶外視角，標示會留著。`
  }
  function enter() { if (!grp) mk(); layout(); if (!st.on) { st.on = true; frame() } pose('far') }
  function exit() { st.on = false; cancelAnimationFrame(raf); if (grp) grp.visible = false; if (tag) tag.style.display = 'none'; document.getElementById('homep').hidden = true; document.body.classList.remove('homev') }
  view.appendChild(document.getElementById('homep'));
  V.home = { p: LW(-30, 74, -175), t: LW(0, 56, 0), zoom: 1 };
  document.getElementById('v-home').addEventListener('click', enter);
  document.getElementById('homep').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.hv) pose(b.dataset.hv);
    else if (b.id === 'home-in') go('unit');
    else if (b.id === 'home-x') { exit(); go('hero') }
  });
  return { enter, exit, get state() { return st } }
})();
