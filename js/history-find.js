/* 歷史頁的搜尋（Sean 2026/12/30：「加上搜尋功能，之前的看屋也有」）。taipei/ 和主頁的時間軸模式共用；看屋的搜尋在 js/find.js。
   歷史地點＝時間軸的標籤（TL.allLabs，同名的合成一項）；今天的地點＝看屋的清單（FINDX.items）。
   選了地點只移動鏡頭，年代不動；那個年代還沒有的，寫「此時尚未建立」（Sean 2026/12/30：「不存在就寫此時尚未建立」），拉動年份條時跟著變 */
const HFIND = (() => {
  const { nz, search, near, items } = FINDX, vf = document.getElementById('v-find'), view = document.getElementById('view');
  const C0 = TL.places.fc.c, KEY = 'qiaolian-hfind', AREA = [['', '全部'], ['fc', '台北城'], ['gy', '貴陽街・艋舺'], ['cn', '舊水圳']];
  /* 說明文字：只寫建成年（史實）；拆除年份多為示意，不寫出數字 */
  const bare = t => nz(t.replace(/[（(].*$/, ''));
  let all = null, area = '', hist = [], mark = null, timer = 0;
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) hist = v.filter(s => typeof s === 'string').slice(0, 8) } catch (_) { }
  const save = v => { hist = v; try { localStorage.setItem(KEY, JSON.stringify(v)) } catch (_) { } };

  const p = document.createElement('div'); p.id = 'hfp'; p.hidden = true; p.setAttribute('role', 'search');
  p.innerHTML = '<div class="find-h"><input id="hf-q" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="古今地點，例如 北門、祖師廟" aria-label="搜尋古今地點"><button id="hf-x" type="button" aria-label="關閉搜尋">✕</button></div><div id="hf-a" role="group" aria-label="範圍"></div><div id="hf-l"></div>';
  view.appendChild(p);
  const inp = p.querySelector('#hf-q'), ar = p.querySelector('#hf-a'), ls = p.querySelector('#hf-l');
  const mk = (tag, txt, on) => { const b = document.createElement(tag); if (tag === 'button') b.type = 'button'; if (txt) b.textContent = txt; if (on) b.addEventListener('click', on); return b };
  const ctBtn = mk('button', '🏛 進入中庭', () => {
    const c = typeof TPELM !== 'undefined' && TPELM.ntuhCourt; if (!c || !TL.on) return;
    if (yearNow() < 1921) { if (window.__share) __share.toast('臺大醫院舊館中庭 1921 年完工，請先拉到 1921 年之後'); return }
    TL.st.view = '';
    TL.st.cam = { t0: performance.now(), p0: cam.position.clone(), g0: ctl.target.clone(), p1: new T.Vector3(...c.eye), g1: new T.Vector3(...c.look), ms: 1600 };
    TL.flags();
    ctBtn.hidden = true;
    if (window.__share) __share.toast('臺大醫院舊館中庭（市定古蹟）・可拖曳環景欣賞');
  });
  ctBtn.id = 'hf-ct'; ctBtn.hidden = true; TL.ui.appendChild(ctBtn);

  const FAR = ['淡江大橋', '新北大橋', '觀音山 硬漢嶺', '七星山', '大屯山', '面天山'];
  function to3d(n) {
    const fly = typeof DRONE !== 'undefined' && DRONE.on;
    if (window.APP_ENTRY === 'history') { try { sessionStorage.setItem('find-at', JSON.stringify({ n, fly })) } catch (_) { } if (fly) DRONE.swap(); else location.href = './'; return }
    if (fly) DRONE.swap(); else TL.leave(); FIND.arrive(n, fly)
  }

  /* 目前年份的狀態文字；'' ＝此時存在 */
  const NO = '此時尚未建立', GONE = '此時已不在';
  const yearNow = () => { const e = TL.st.e; return e > 3.99 && e < 4.01 ? YRS.NOW : TL.G.year(e) };
  function stateL(l) {
    const e = l.X.G.e(TL.G.year(TL.st.e)), m = l.lm;
    if (m) return e > m.E[1] ? m.to || GONE : yearNow() < m.y ? m.pre && yearNow() >= m.pre[0] ? m.pre[1] : NO : '';
    return e < l.a - .005 ? NO : e > l.b ? GONE : ''
  }
  function state(o, l) {
    if (o.far) return '';
    if (o.V) return l ? stateL(l) : o.V.some(v => !stateL(v)) ? '' : stateL(o.V.find(v => stateL(v) === NO) || o.V[0]);
    const d = o.yb, y = yearNow(); if (d) return y >= d.e ? '' : y >= d.s ? '此時施工中' : NO;
    if (y >= YRS.NOW - 1) return ''; return /捷運/.test(o.n) && y < 1996 ? NO : '建立年份未收錄'   /* 台北第一條捷運 1996 年通車； 學校、公園、道路沒有年份資料，不能寫成還沒有 */
  }
  function build() {
    const by = new Map();
    for (const l of TL.allLabs) {
      if (l.gps) continue; const t = l.lm ? l.lm.n : l.t, k = l.canal ? 'cn' : l.X.k, id = k + '|' + t; let o = by.get(id);
      if (!o) by.set(id, o = { n: t, id, area: k, V: [], q: nz(t), d: Math.hypot(l.v.x - C0[0], l.v.z - C0[1]) }); o.V.push(l)
    }
    const H = [...by.values()];
    for (const o of H) {
      const now = o.V.some(l => (l.lm ? l.lm.E[1] : l.b) >= 9), l = o.V[0], m = l.lm;
      o.now = now; o.y = m ? m.y : 0; o.s = o.area === 'cn' ? '舊水圳' : m ? m.ys || m.y + ' 年' : now ? '地名' : '舊地名'
    }
    /* 今天的地點：和歷史地點同名又同位置的不重複列 */
    const Y = new Map(YRS.list.map(b => [b.i, b])), T = [];
    for (const i of items) {
      if (i.own && i !== items[0] || i.yb) continue; const b = bare(i.n);
      if (H.some(o => o.now && bare(o.n) === b && o.V.some(l => Math.hypot(l.v.x - i.x, l.v.z - i.z) < 300))) continue;
      T.push({ n: i.n, id: 't|' + (i.cn || i.n), area: 't', i, yb: Y.get(i), q: i.q, d: Math.hypot(i.x - C0[0], i.z - C0[1]), s: i.s || '今天的地點' })
    }
    /* 歷史場景沒做到的遠處（Sean 2026/12/31：「淡江大橋搜尋不到」）：也列出來，選了切到原 3D 模式並直接到那裡 */
    all = H.concat(T.filter(o => !FAR.includes(o.n)), FAR.map(n => ({ n, id: 'f|' + n, area: 't', far: 1, q: nz(n + (FINDX.ALIAS[n] || '')), d: 2e4, s: '會切到 3D 模式' })))
  }

  function row(o) { const b = mk('button', '', () => go(o)); b.append(mk('b', o.n), mk('span', [o.s, state(o)].filter(Boolean).join('・'))); ls.appendChild(b) }
  const head = (t, clr) => { const d = mk('div', t); d.className = 'hf-s'; if (clr) d.appendChild(mk('button', '清除', () => { save([]); list() })); ls.appendChild(d) };
  const say = t => ls.appendChild(mk('p', t));
  /* 排序：名稱完全相同的、歷史建築（祖師廟要排在祖師廟後街前面）、其他 */
  function find(t) {
    const q = nz(t), w = o => !o.q.includes(q) ? 3 : bare(o.n) === q ? 0 : o.y ? 1 : 2, r = search(t, all).sort((a, b) => w(a) - w(b)); return r.length ? [r, false] : [near(t, all), true]
  }
  function list() {
    clearTimeout(timer); ls.textContent = ''; ls.scrollTop = 0; const q = nz(inp.value); ar.hidden = !!q;
    if (!TL.on) { say('歷史場景載入中，好了就能搜尋…'); timer = setTimeout(() => { if (!p.hidden) list() }, 400); return }
    if (!all) build();
    if (q) { const [r, nr] = find(inp.value); if (!r.length) { say('找不到。可以只打一兩個字，例如「北門」「祖師」「車站」。'); return } if (nr) say('沒有完全相符的，你要找的可能是：'); r.slice(0, 200).forEach(row); return }
    ar.querySelectorAll('button').forEach(b => { const o = b.dataset.a === area; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o) });
    const rec = area ? [] : hist.map(id => all.find(o => o.id === id)).filter(Boolean);
    if (rec.length) { head('最近搜尋', true); rec.forEach(row) }
    const nm = o => o.area === 'cn' ? 2 : o.y ? 0 : 1;
    head('歷史地點（由早到晚）'); all.filter(o => o.area !== 't' && (!area || o.area === area) && !rec.includes(o)).sort((a, b) => nm(a) - nm(b) || a.y - b.y).forEach(row);
    if (!area) say('今天的建案、學校、公園、道路，打字就找得到。')
  }
  for (const [k, n] of AREA) { const b = mk('button', n, () => { area = k; list() }); b.dataset.a = k; ar.appendChild(b) }

  function go(o) {
    p.hidden = true; inp.blur(); if (!TL.on) return; save([o.id, ...hist.filter(k => k !== o.id)].slice(0, 8)); if (o.far) { to3d(o.n); return }
    /* 同名有好幾個位置（例如淡水河）：先挑目前年代看得到的，再挑離鏡頭近的 */
    let l = null; if (o.V) l = o.V.slice().sort((a, b) => !!stateL(a) - !!stateL(b) || a.v.distanceTo(ctl.target) - b.v.distanceTo(ctl.target))[0];
    if (l && !l.canal && l.X.k !== TL.place && TL.G.year(TL.st.e) >= l.X.YR[0]) TL.swap(l.X.k, true);   /* 比那個地點的刻度還早時不換地點，不然年代會被帶走 */
    if (l && l.onlyView) TL.look(l.onlyView, 1);   /* 只在這個視角才有的標籤 */
    /* 高度與大小決定距離；方向沿用目前的，只固定俯角 */
    let x, z, top, r; if (l) { const b = l.lm && l.lm.box; x = l.v.x; z = l.v.z; top = l.v.y; r = b ? Math.max(b[2], b[3]) / 2 : l.canal ? 260 : l.own ? 260 : 45 } else { const i = o.i; x = i.cx || i.x; z = i.cz || i.z; top = (i.y0 || 0) + i.h; r = Math.min(260, Math.max(20, ...i.b.map(q => { let m = 0; for (let k = 0; k < q[0].length; k += 2) m = Math.max(m, Math.hypot(q[0][k] - x, q[0][k + 1] - z)); return m }))) }
    const tall = view.clientWidth < view.clientHeight, D = Math.min(2600, Math.max(130, r * 3.2, top * 2.4) * (tall ? 1.3 : 1)), t = new T.Vector3(x, top * .42, z), v = cam.position.clone().sub(ctl.target); v.y = 0; if (v.lengthSq() < 1) v.set(-.6, 0, .8); v.normalize();
    const P = .62, pos = t.clone().add(new T.Vector3(v.x * Math.cos(P) * D, Math.sin(P) * D, v.z * Math.cos(P) * D));
    /* 空拍機飛行中（js/drone.js）：空拍機飛過去，仍在空拍機模式 */
    const fly = typeof DRONE !== 'undefined' && DRONE.on; let out = false;
    TL.st.view = ''; if (fly) out = DRONE.visit(pos, t); else TL.st.cam = { t0: performance.now(), p0: cam.position.clone(), g0: ctl.target.clone(), p1: pos, g1: t, ms: 1800 }; TL.flags();
    if (!mark) { const d = document.createElement('span'); d.className = 'hit'; mark = TL.addLab({ get t() { const s = this.o ? state(this.o, this.l) : ''; return this.o ? '📍 ' + this.o.n + (s ? `・${s}` : '') : '' }, d, gps: true, own: false, p: -1, a: -9, b: 9, v: new T.Vector3() }) }
    mark.gps = true; mark.X = TL.places[TL.place]; mark.o = o; mark.l = l; mark.v.set(x, top + 2, z);
    ctBtn.hidden = !(!fly && o && o.n === '臺大醫院舊館' && yearNow() >= 1921 && typeof TPELM !== 'undefined' && TPELM.ntuhCourt);
    const w = state(o, l); if (w && !out && window.__share) __share.toast(`${o.n}：${w}`)
  }
  const shut = () => { p.hidden = true; inp.blur() };
  function open() { if (typeof closeTogM === 'function') closeTogM(); if (window.closeTogM) window.closeTogM(); p.hidden = false; inp.value = ''; list(); inp.focus({ preventScroll: true }) }
  /* 時間軸開著時由這裡接手；主頁的一般模式照舊開看屋的搜尋 */
  if (vf) vf.addEventListener('click', ev => { if (!TL.on && window.APP_ENTRY !== 'history') return; ev.stopImmediatePropagation(); if (p.hidden) open(); else shut() }, true);
  p.querySelector('#hf-x').addEventListener('click', shut);
  inp.addEventListener('input', list);
  inp.addEventListener('keydown', e => { if (e.isComposing) return; if (e.key === 'Escape') shut(); else if (e.key === 'Enter' && nz(inp.value) && TL.on && all) { const r = find(inp.value)[0][0]; if (r) go(r) } });
  /* 按視角或地點鈕時，拿掉搜尋的標示 */
  TL.ui.addEventListener('click', ev => { if (mark && ev.target.closest('[data-v],[data-p]')) { mark.gps = false; mark.a = mark.b = 99; ctBtn.hidden = true } });
  /* 點到地圖就收起 */
  R.domElement.addEventListener('pointerdown', () => { if (!p.hidden) shut() });
  return { open, shut, go, get items() { if (!all && TL.on) build(); return all } }
})();
