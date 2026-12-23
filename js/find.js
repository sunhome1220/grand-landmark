/* ---------- 搜尋建案／地標，並切換「外觀／頂樓看河景／頂樓看市景」（Sean 2026/12/23） ----------
   頂樓站位：站在屋頂邊緣外 4 m（避開冠頂裝飾）、高出屋頂 2.2 m。朝向由程式沿各方位量「看得到的河面」或「目標有沒有被前面的樓擋住」挑出來；
   遮擋用周邊建物的實際輪廓＋推估樓高，屬於模擬，不是實測 */
const FIND = (() => {
  const $ = id => document.getElementById(id), st = { cur: null, view: 'out', tgt: null }, D = JNDATA;
  const sq = (x, z, a) => [x - a, z - a, x + a, z - a, x + a, z + a, x - a, z + a], cen = f => JNF.cent(f);
  /* ---- 可搜尋的項目：{n 名稱, s 說明, k 種類, b [[輪廓, 高]…]} ---- */
  const items = [], add = (n, s, k, b, a) => { const [x, z] = cen(b[0][0]); items.push({ n, s, k, b, x, z, a: a || '', h: Math.max(...b.map(q => q[1])), d: Math.hypot(x - SITE.x, z - SITE.z) }) };
  { const r = [[-17, -13.3], [17, -13.3], [17, 13.3], [-17, 13.3]].flatMap(([x, z]) => { const v = LW(x, 0, z); return [v[0], v[2]] }); add('僑蓮雄鋒', '即將完工 2026', 'b', [[r, CORE_TOP]], '我家 雄鋒') }
  D.P.forEach((p, i) => { const b = D.B.filter(q => q[0] === i).map(q => [q[3], q[1]]); if (b.length) add(p[0], [p[0] === '久泰宸品' ? '即將完工' : p[1], p[2]].filter(Boolean).join(' '), 'b', b) });
  add('三輝玳門', '已完工', 'b', [[sq(-472, 585, 13), 108]]); add('昇陽立都', '已完工', 'b', [[sq(-530, 549, 11), 119]]);
  FUTW.forEach(o => add(o.n.replace(/ (約 )?\d.*$/, ''), (/規劃/.test(o.n) ? '規劃中' : '興建中 ' + (o.n.match(/（(\d+)/) || ['', ''])[1]), 'l', [[sq(o.x, o.z, 22), o.h]]));
  LMK.forEach(l => { if (!/總統府|紀念堂|摩天輪|大巨蛋/.test(l.name)) add(l.name.replace(/（.*$/, ''), '', 'l', [[sq(l.x, l.z, 20), l.top]]) });
  add('台北 101', '', 'l', [[sq(T101[0], T101[1], 24), 455]], 'taipei101'); add('台北雙星 D1', '興建中', 'l', [[sq(TW_D1[0], TW_D1[1], 30), 360]], '台北雙子星'); add('台北雙星 C1', '興建中', 'l', [[sq(TW_C1[0], TW_C1[1], 28), 280]], '台北雙子星');
  CITYFAR.C.forEach(c => add(c.n, '學校', 'p', [[c.g[0], 16]]));
  JN.labels.forEach(l => { if (l[1] === 'pk') add(l[0].replace('🌳 ', ''), '公園', 'p', [[sq(l[2][0], l[2][2], l[3] > 4000 ? 260 : 70), 6]]) });
  { const [x, z] = P(318, 718); add('捷運江子翠站', '板南線', 'p', [[sq(x, z, 20), 8]]) }
  /* ---- 搜尋：忽略大小寫、空白、括號，常見異體字視為相同 ---- */
  const VAR = { 壕: '濠', 滙: '匯', 臺: '台', 豊: '豐', 寀: '彩', 寶: '宝', 珍: '珍', 垣: '峘', 恒: '恆', 瀚: '翰', 蘊: '藴', 樺: '華', 号: '號' };
  const nz = t => [...t.normalize('NFKC').toLowerCase().replace(/[\s()（）・·,，.。\-_]/g, '')].map(c => VAR[c] || c).join('').replace(/九泰/g, '久泰');
  items.forEach(i => { i.q = nz(i.n + i.a) });
  const sub = (q, t) => { let k = 0; for (const c of t) if (c === q[k]) k++; return k === q.length };
  const search = t => { const q = nz(t); if (!q) return items.filter(i => i.k === 'b').sort((a, b) => a.d - b.d); const r = []; for (const i of items) { const p = i.q.indexOf(q), s = p === 0 ? 0 : p > 0 ? 1 : q.length > 1 && sub(q, i.q) ? 2 : -1; if (s >= 0) r.push([s, i]) } return r.sort((a, b) => a[0] - b[0] || a[1].d - b[1].d).map(v => v[1]) };
  const dir8 = i => ['北', '東北', '東', '東南', '南', '西南', '西', '西北'][Math.round(((Math.atan2(i.x - SITE.x, -(i.z - SITE.z)) * 180 / Math.PI + 360) % 360) / 45) % 8];
  const dist = i => i.d < 25 ? '' : `雄鋒${dir8(i)}方 ` + (i.d < 1000 ? Math.round(i.d / 10) * 10 + ' m' : (i.d / 1000).toFixed(1) + ' km');
  /* ---- 高度格網：15 m 一格，記最高的樓 ---- */
  const CS = 15, key = (x, z) => (Math.floor(x / CS) + 4096) * 8192 + Math.floor(z / CS) + 4096; let grid = null, gk = '';
  const put = (x, z, h) => { const k = key(x, z); if (h > (grid.get(k) || 0)) grid.set(k, h) };
  const poly = (f, h) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const q = []; for (let i = 0; i < f.length; i += 2) { a = Math.min(a, f[i]); c = Math.max(c, f[i]); b = Math.min(b, f[i + 1]); d = Math.max(d, f[i + 1]); q.push([f[i], f[i + 1]]); put(f[i], f[i + 1], h) } for (let x = a + 3; x < c; x += 7) for (let z = b + 3; z < d; z += 7) if (inPoly(x, z, q)) put(x, z, h) };
  const rect = (x, z, w, d, a, h) => { const c = Math.cos(a), s = Math.sin(a), n = Math.ceil(w / 12), m = Math.ceil(d / 12); for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = (i / n - .5) * w, v = (j / m - .5) * d; put(x + u * c - v * s, z + u * s + v * c, h) } };
  function build() {
    const k = [JN.todo.visible, JN.d8.solid.visible].join(); if (grid && gk === k) return; gk = k; grid = new Map();
    CITYDATA.N.forEach(q => poly(q.slice(2), q[0])); CITYDATA.F.forEach(q => rect(q[0], q[1], q[2], q[3], q[4] * Math.PI / 180, q[5]));
    const b = atob(CITYFAR.B), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const v = new DataView(u.buffer); for (let i = 0; i < u.length; i += 8) rect(v.getInt16(i, true), v.getInt16(i + 2, true), u[i + 4], u[i + 5], u[i + 6] * Math.PI / 180, u[i + 7]);
    const todo = s => s !== '已完工'; D.B.forEach(q => { const p = D.P[q[0]]; if (/^帝景8號/.test(p[0]) ? JN.d8.solid.visible : JN.todo.visible || !todo(p[1])) poly(q[3], q[1]) });
    items.forEach(i => { if (i.k !== 'p' && !D.P.some(p => p[0] === i.n)) i.b.forEach(q => poly(q[0], q[1])) })
  }
  /* ---- 屋頂邊緣站位與視線 ---- */
  function eye(f, h, a) { const [cx, cz] = cen(f), dx = Math.sin(a), dz = -Math.cos(a); let t = 0; for (let i = 0; i < f.length; i += 2) { const j = (i + 2) % f.length, ex = f[j] - f[i], ez = f[j + 1] - f[i + 1], det = ex * dz - ez * dx; if (Math.abs(det) < 1e-6) continue; const wx = f[i] - cx, wz = f[i + 1] - cz, r = (ex * wz - ez * wx) / det, s = (dx * wz - dz * wx) / det; if (s >= -.001 && s <= 1.001 && r > t) t = r } return [cx + dx * (t + 4), h + 2.2, cz + dz * (t + 4)] }
  const WB = CITYFAR.W.map(p => { const r = p[0], q = []; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < r.length; i += 2) { q.push([r[i], r[i + 1]]); a = Math.min(a, r[i]); c = Math.max(c, r[i]); b = Math.min(b, r[i + 1]); d = Math.max(d, r[i + 1]) } return [a, b, c, d, q] });
  const wet = (x, z) => WB.some(w => x > w[0] && x < w[2] && z > w[1] && z < w[3] && inPoly(x, z, w[4]));
  /* 沿方位 a 往外走：回傳看得到的河面量（近處河面佔視角大，權重高） */
  function river(e, a) { const dx = Math.sin(a), dz = -Math.cos(a); let mx = -9, s = 0; for (let r = 12; r < 4200; r += r < 900 ? 12 : 40) { const x = e[0] + dx * r, z = e[2] + dz * r, g = -e[1] / r; if (g > mx && wet(x, z)) s += (r < 900 ? 12 : 40) / (r + 150); const h = grid.get(key(x, z)); if (h) mx = Math.max(mx, (h - e[1]) / r) } return s }
  /* 目標頂端以下露出多少（0–1） */
  function seen(e, x, z, h, hw) { const L = Math.hypot(x - e[0], z - e[2]); let ok = 0; for (const o of [-.6, 0, .6]) { const a = Math.atan2(x - e[0], -(z - e[2])) + Math.atan2(o * hw, L), dx = Math.sin(a), dz = -Math.cos(a); let mx = -9; for (let r = 12; r < L - hw - 25; r += 12) { const q = grid.get(key(e[0] + dx * r, e[2] + dz * r)); if (q) mx = Math.max(mx, (q - e[1]) / r) } const top = (h - e[1]) / L, bot = -e[1] / L; ok += Math.max(0, Math.min(1, (top - mx) / (top - bot))) } return ok / 3 }
  const CT = [['台北 101', () => [T101[0], T101[1], 500, 28]], ['台北雙星', () => [(TW_D1[0] + TW_C1[0]) / 2, (TW_D1[1] + TW_C1[1]) / 2, 345, 60]], ['新板特區', () => { const [x, z] = GEO(25.0135, 121.4648); return [x, z, 200, 130] }], ['三重新莊', () => { const [x, z] = GEO(25.0605, 121.4585); return [x, z, 185, 200] }]];
  function analyse(i) {
    build(); if (i.r && i.rk === gk) return; i.rk = gk; let best = null;
    for (const [f, h] of i.b) { const s = []; for (let k = 0; k < 48; k++) { const a = k * Math.PI / 24; s.push(river(eye(f, h, a), a)) } for (let k = 0; k < 48; k++) { const v = s[k] * 2 + (s[(k + 1) % 48] + s[(k + 47) % 48]) * 1.5 + s[(k + 2) % 48] + s[(k + 46) % 48]; if (!best || v > best.v) best = { v, a: k * Math.PI / 24, f, h } } }
    i.r = best;
    i.c = CT.map(([n, g]) => { const [x, z, h, w] = g(); if (Math.hypot(x - i.x, z - i.z) < 450) return null; let b = null; for (const [f, H] of i.b) { const c = cen(f), a = Math.atan2(x - c[0], -(z - c[1])), e = eye(f, H, a), s = seen(e, x, z, h, w); if (!b || s > b.s) b = { n, s, e, x, z, h } } return b }).filter(Boolean)
  }
  /* ---- 標示：輪廓金框＋標籤 ---- */
  let mk = null, lab = null; const gold = new T.MeshBasicMaterial({ color: 0xffc23d, toneMapped: false, fog: false });
  const unmark = () => { if (mk) { S.remove(mk); mk.geometry.dispose(); mk = null } if (lab) { lab.d.remove(); const k = L.indexOf(lab); if (k >= 0) L.splice(k, 1); lab = null } };
  function mark(i) {
    unmark(); const o = { pos: [], nor: [], col: [] }, c = new T.Color(1, 1, 1), t = i.k === 'p' ? 1.6 : Math.min(2.4, .7 + i.d / 2500);
    for (const [f, h] of i.b) for (const y of i.k === 'p' ? [1] : [h + .6, .8]) JNF.edges(f).forEach(e => JNF.obox(o, e.mx + e.nx * t * .6, y, e.mz + e.nz * t * .6, e.ux, e.uz, e.L + t * 1.6, t, t, c));
    mk = new T.Mesh(JN.mk(o.pos, o.nor, null, null), gold); S.add(mk);
    if (i === items[0]) return;   /* 雄鋒本來就有金色主標籤 */
    const d = document.createElement('div'); d.className = 'lbl hit'; d.textContent = '📍 ' + i.n; d.style.setProperty('--L', '23px'); d.style.setProperty('--a', '30deg'); hud.appendChild(d); lab = { d, p: new T.Vector3(i.x, i.h + 6, i.z), mx: 1e9, gap: 20, dx: 12, pri: 9 }; L.push(lab)
  }
  /* ---- 視角 ---- */
  function outside(i) {
    build(); const por = view.clientWidth < view.clientHeight, wd = Math.max(...i.b.map(([f]) => Math.max(...f.map((v, k) => k % 2 ? Math.abs(v - i.z) : Math.abs(v - i.x))))), park = i.k === 'p';
    const R = park ? Math.max(120, wd * (por ? 3.4 : 2.4)) : Math.max(i.h * (por ? 2.35 : 2), wd * (por ? 4.2 : 2.6), 60) + 25, y = park ? R * .75 : i.h * .8 + 14, ty = park ? 0 : i.h * .5;
    let b = null; for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, px = i.x + Math.sin(a) * R, pz = i.z - Math.cos(a) * R; let s = 0;
      for (const q of park ? [1] : [.15, .45, .75, .95]) { const h1 = i.h * q; for (let r = wd + 18; r < R; r += 9) { const g = grid.get(key(i.x + Math.sin(a) * r, i.z - Math.cos(a) * r)); if (g && g > h1 + (y - h1) * r / R) { s += q > .5 ? 3 : 1; break } } }
      const g0 = grid.get(key(px, pz)); if (g0 && g0 > y - 6) s += 8; s += .5 * Math.abs(Math.sin((a - 3.6) / 2)); if (!b || s < b.s) b = { s, px, pz } }   /* 沒差時偏好從西南側看，背景是河和台北 */
    return lift({ p: [b.px, y, b.pz], t: [i.x, ty, i.z], zoom: 1 }, por ? .43 : .48)
  }
  /* 把目標往上移，避開下方面板：k＝目標在畫面的高度（0 上緣、.5 正中） */
  const lift = (q, k) => { const [x, y, z] = q.p, dx = q.t[0] - x, dz = q.t[2] - z, L = Math.hypot(dx, dz), half = Math.atan(Math.tan(cam.fov * Math.PI / 360) / q.zoom), a = Math.atan2(q.t[1] - y, L) - Math.atan((1 - 2 * k) * Math.tan(half)); q.t = [q.t[0], y + Math.tan(a) * L, q.t[2]]; return q };
  function show(v, n) {
    const i = st.cur; if (!i) return; st.view = v; let q, msg = '';
    if (v === 'out') { q = outside(i); msg = [i.s, i.k === 'p' ? '' : `高約 ${Math.round(i.h)} m`, dist(i)].filter(Boolean).join('・') }
    else {
      analyse(i);
      if (v === 'riv') { const r = i.r, e = eye(r.f, r.h, r.a), dx = Math.sin(r.a), dz = -Math.cos(r.a); q = FP(e, [e[0] + dx * 100, e[1] - 5, e[2] + dz * 100]); q.zoom = 1; lift(q, .38); msg = r.v < .12 ? '周圍的樓擋住了，這個方向只看得到一點點或看不到河面' : `朝${CD8(r.a)}，河面${r.v > 2.2 ? '開闊' : r.v > .8 ? '看得到一段' : '只露出一小段'}` }
      else { const c = i.c.find(o => o.n === n) || [...i.c].sort((a, b) => (b.s > .3) - (a.s > .3) || CT.findIndex(t => t[0] === a.n) - CT.findIndex(t => t[0] === b.n))[0]; st.tgt = c.n; const far = Math.hypot(c.x - c.e[0], c.z - c.e[2]); q = FP(c.e, [c.x, c.h * .45, c.z]); q.zoom = Math.max(1, Math.min(2.4, far / 3200)); lift(q, .4); msg = `看${c.n} ${(far / 1000).toFixed(1)} km，${c.s > .75 ? '幾乎沒有遮擋' : c.s > .3 ? '看得到上半部' : c.s > .04 ? '只露出頂端' : '被前面的樓擋住'}` }
      msg += '（模擬，樓高為推估）'
    }
    if (typeof closeTogM === 'function') closeTogM(); V.bld = q; go('bld'); if (mk) mk.visible = v === 'out'; if (lab) { lab.mx = v === 'out' ? 1e9 : 0 }
    ui(msg)
  }
  const CD8 = a => ['北', '東北', '東', '東南', '南', '西南', '西', '西北'][Math.round((((a * 180 / Math.PI) + 360) % 360) / 45) % 8];
  /* ---- 介面 ---- */
  const fp = $('findp'), bp = $('bldp'), inp = $('find-q'), ls = $('find-l');
  function ui(msg) {
    const i = st.cur; $('bld-t').textContent = '📍 ' + i.n; $('bld-info').textContent = msg; bp.querySelectorAll('[data-bv]').forEach(b => { b.classList.toggle('on', b.dataset.bv === st.view); b.hidden = i.k === 'p' && b.dataset.bv !== 'out' });
    const t = $('bld-c'); t.textContent = ''; t.hidden = st.view !== 'city'; if (st.view === 'city') i.c.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c.n + (c.s > .04 ? '' : '（擋住）'); b.dataset.bt = c.n; b.classList.toggle('on', c.n === st.tgt); t.appendChild(b) })
  }
  function list() {
    const r = search(inp.value).slice(0, 80); ls.textContent = '';
    if (!r.length) { const p = document.createElement('p'); p.textContent = '找不到。可以只打一兩個字，例如「新濠」「帝景」「101」。'; ls.appendChild(p); return }
    for (const i of r) { const b = document.createElement('button'), a = document.createElement('b'), s = document.createElement('span'); b.type = 'button'; a.textContent = i.n; s.textContent = [i.s, dist(i)].filter(Boolean).join('・'); b.append(a, s); b.addEventListener('click', () => pick(i)); ls.appendChild(b) } ls.scrollTop = 0
  }
  function open() { if (typeof closeTogM === 'function') closeTogM(); if (MODE !== 'full') setMode('full'); if (curT === 'a7') tab('nbh'); fp.hidden = false; inp.value = ''; list(); inp.focus({ preventScroll: true }) }
  function pick(i) { fp.hidden = true; inp.blur(); if (typeof MYHOME !== 'undefined' && MYHOME.state.on) MYHOME.exit(); if (/興建|預售|規劃/.test(i.s) && !JN.todo.visible && i.k !== 'p') $('v-jn').click(); st.cur = i; mark(i); show('out'); follow() }
  function close() { unmark(); st.cur = null; bp.hidden = true }
  /* 面板跟著視角顯示：切到別的視角就收起，金框保留到按 ✕ */
  function follow() { if (!st.cur) return; requestAnimationFrame(follow); const on = curK === 'bld'; if (bp.hidden === on) bp.hidden = !on; if (on) { const a = $('usum').getBoundingClientRect(), b = view.getBoundingClientRect(), y = Math.round(b.bottom - (a.height ? a.top : b.bottom - 60) + 8) + 'px'; if (bp.style.bottom !== y) bp.style.bottom = y } else if (mk && !mk.visible) { mk.visible = true; if (lab) lab.mx = 1e9 } }
  view.appendChild(bp); view.appendChild(fp);
  $('v-find').addEventListener('click', () => { if (fp.hidden) open(); else fp.hidden = true }); $('find-x').addEventListener('click', () => { fp.hidden = true; inp.blur() });
  inp.addEventListener('input', list); inp.addEventListener('keydown', e => { if (e.isComposing) return; if (e.key === 'Enter') { const r = search(inp.value)[0]; if (r) pick(r) } else if (e.key === 'Escape') fp.hidden = true });
  for (const e of [fp, bp]) for (const t of ['pointerdown', 'wheel', 'touchstart']) e.addEventListener(t, q => q.stopPropagation(), { passive: true });
  bp.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.bv) show(b.dataset.bv); else if (b.dataset.bt) show('city', b.dataset.bt); else if (b.id === 'bld-x') { close(); go('aerial') } else if (b.id === 'bld-f') open() });
  return { items, search, pick, show, get state() { return st } }
})();
