/* ---------- 搜尋建案／地標，並切換「外觀／窗外視野／頂樓河景／頂樓市景」（Sean 2026/12/23） ----------
   頂樓站位：站在屋頂範圍內、離邊緣 1.3 m，眼睛高出屋頂 1.65 m（Sean 2026/12/23：不要跑到空中），同一側挑冠頂裝飾擋最少的位置。朝向由程式沿各方位量「看得到的河面」或「目標有沒有被前面的樓擋住」挑出來；
   遮擋用周邊建物的實際輪廓＋推估樓高，屬於模擬，不是實測 */
// 這個檔案是介面與分享連結；清單、遮擋、視角在 find-*.js
const FIND = (() => {
  const { $, st, items, LBI, mine0, nz, search, near, dist, hidden, build, roof, stroll, indoor, CT, analyse, W, winInit, winInfo, winGo, bnm, unmark,
    mark, show, PT, T101I, OB, OD, obs, isTw, TWD, TWDD, twDeck, isNtuh, ntuhCourt, CD8 } = FINDX;
  Object.assign(FINDX, { ui });
  /* ---- 介面 ---- */
  const fp = $('findp'), bp = $('bldp'), inp = $('find-q'), ls = $('find-l');
  function ui(msg) {
    const i = st.cur; $('bld-t').textContent = '📍 ' + i.n; { const w = st.view === 'win', p = w ? winInfo(i) : [msg]; st.msg = msg; $('bld-info').textContent = p.join('\n') } bp.querySelectorAll('[data-bv]').forEach(b => { b.classList.toggle('on', b.dataset.bv === st.view); b.hidden = i.k === 'p' && b.dataset.bv !== 'out' && !(b.dataset.bv === 'court' && isNtuh(i)) || b.dataset.bv === 'win' && !i.b[0][2] || b.dataset.bv === 'deck' && !isTw(i) || b.dataset.bv === 'court' && !isNtuh(i) || i === T101I && b.dataset.bv !== 'out' }); bp.querySelectorAll('[data-ob]').forEach(b => { b.hidden = i !== T101I; b.classList.toggle('on', st.view === 'obs' && +b.dataset.ob === OB.f) });
    bp.querySelector('.chips').hidden = i.k === 'p' && !isNtuh(i);   /* 學校、公園只有外觀，不用切換列（臺大醫院舊館開放進入中庭） */
    $('bld-w').hidden = $('bw-n').hidden = st.view !== 'win'; if (st.view === 'win') winUi(i);
    const t = $('bld-c'), tk = $('bld-k'), pv = PT[st.view], pe = pv ? st.view === 'mn' ? i.ph.mn.ev : i.ph.sr.opt : []; $('bld-s').hidden = !/^(riv|city|mn|sr)$/.test(st.view); t.textContent = ''; t.hidden = st.view !== 'city' && st.view !== 'obs' && st.view !== 'deck' && !pe.length; tk.textContent = ''; tk.hidden = !pe.length;
    if (pe.length) { const add = (p, x, k, n, on) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.dataset[k] = n; b.classList.toggle('on', on); p.appendChild(b); if (on && p === t) requestAnimationFrame(() => { t.scrollLeft = b.offsetLeft - t.offsetLeft - 40 }) };
      pe.forEach((q, k) => add(t, st.view === 'mn' ? (q.best ? '★ ' : '') + q.lab : `${q.n} ${q.q.m}/${q.q.d}`, 'pn', k, k === pv.n)); (st.view === 'mn' ? ['−15分', '對準', '+15分'] : ['倒影', '落山', '藍調']).forEach((x, k) => add(tk, x, 'pk', k, k === pv.k)) } if (st.view === 'obs') OD.forEach(([n], k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.dataset.od = k; b.classList.toggle('on', k === OB.d); t.appendChild(b); if (k === OB.d) requestAnimationFrame(() => { t.scrollLeft = b.offsetLeft - 60 }) }); if (st.view === 'deck') TWDD.forEach(([n], k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.dataset.twd = k; b.classList.toggle('on', k === TWD.d); t.appendChild(b); if (k === TWD.d) requestAnimationFrame(() => { t.scrollLeft = b.offsetLeft - 60 }) }); if (i.alt && st.view === 'out') { t.hidden = false; i.alt.names.forEach((x, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.dataset.alt = k; b.classList.toggle('on', k === i.alt.get()); t.appendChild(b); if (k && k === i.alt.get()) requestAnimationFrame(() => { t.scrollLeft = b.offsetLeft - t.offsetLeft - 60 }) }) } if (st.view === 'city') i.c.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c.n + (c.s > .04 ? '' : '（擋住）'); b.dataset.bt = c.n; b.classList.toggle('on', c.n === st.tgt); t.appendChild(b) })
  }
  /* 樓層列與朝向列 */
  function winUi(i) {
    const F = i.b[W.bi][2], sl = $('bw-s'), se = $('bw-f'), k = i.n + W.bi; if (se.dataset.k !== k) { se.dataset.k = k; se.textContent = ''; for (let f = F.f0; f <= F.n; f++) { const o = document.createElement('option'); o.value = f; o.textContent = f + 'F'; se.appendChild(o) } sl.min = F.f0; sl.max = F.n }
    se.value = W.f; sl.value = W.f; $('bw-dn').disabled = W.f <= F.f0; $('bw-up').disabled = W.f >= F.n;
    const t = $('bw-d'), dk = k + FINDX.gk; if (t.dataset.k !== dk) { t.dataset.k = dk; t.textContent = ''; const mk1 = (x, a, v) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.dataset[a] = v; t.appendChild(b) }; const nm = i.w[W.bi].map(w => CD8(w.a)); nm.forEach((x, n) => mk1('朝' + x + (nm.indexOf(x) !== n ? '２' : ''), 'wd', n)) }
    t.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.wd === W.fi));
    const bs = $('bw-b'); bs.hidden = i.b.length < 2; if (bs.dataset.k !== i.n) { bs.dataset.k = i.n; bs.textContent = ''; i.b.forEach((_, n) => { const o = document.createElement('option'); o.value = n; o.textContent = bnm(i, n); bs.appendChild(o) }) } bs.value = W.bi
  }
  /* 最近搜尋（Sean 2026/12/23）：記住選過的 8 個，沒打字時列在最上面；存在這台裝置上 */
  const HK = 'qiaolian-find'; let hist = []; try { const v = JSON.parse(localStorage.getItem(HK)); if (Array.isArray(v)) hist = v.filter(n => items.some(i => i.n === n)).slice(0, 8) } catch (_) { }
  const histSave = v => { hist = v; try { localStorage.setItem(HK, JSON.stringify(hist)) } catch (_) { } };
  const head = (t, clr) => { const d = document.createElement('div'); d.className = 'find-s'; d.textContent = t; if (clr) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '清除'; b.addEventListener('click', () => { histSave([]); list() }); d.appendChild(b) } ls.appendChild(d) };
  const ar = $('find-a'); ['', ...new Set(items.filter(i => i.k === 'b').map(i => i.dt))].forEach(a => { const b = document.createElement('button'); b.type = 'button'; b.dataset.a = a; b.textContent = a || '全部'; b.addEventListener('click', () => { FINDX.area = a; list() }); ar.appendChild(b) });
  function list() {
    ar.hidden = !!nz(inp.value); ar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.a === FINDX.area)); let r0 = search(inp.value).slice(0, 300); const nr = !r0.length; if (nr) r0 = near(inp.value); const rec = nz(inp.value) || FINDX.area ? [] : hist.map(n => items.find(i => i.n === n)), r = [...rec, ...r0.filter(i => !rec.includes(i))]; ls.textContent = '';
    if (nr && r.length) { const p = document.createElement('p'); p.textContent = '沒有完全相符的，你要找的可能是：'; ls.appendChild(p) }
    if (!r.length) { const p = document.createElement('p'); p.textContent = '找不到。可以只打一兩個字，例如「新濠」「帝景」「101」。'; ls.appendChild(p); return }
    r.forEach((i, k) => { if (rec.length && k === 0) head('最近搜尋', true); if (rec.length && k === rec.length) head('全部建案（由近到遠）'); const b = document.createElement('button'), a = document.createElement('b'), s = document.createElement('span'); b.type = 'button'; a.textContent = i.n; s.textContent = [i.s, dist(i)].filter(Boolean).join('・'); b.append(a, s); b.addEventListener('click', () => pick(i)); ls.appendChild(b) }); ls.scrollTop = 0
  }
  function open() { if (typeof closeTogM === 'function') closeTogM(); if (!flying()) { if (MODE !== 'full') setMode('full'); if (curT === 'a7') tab('nbh') } fp.hidden = false; inp.value = ''; list(); inp.focus({ preventScroll: true }) }
  const shut = () => { fp.hidden = true; inp.blur() };
  /* 空拍機飛行中（js/drone.js）：選了就飛過去，不開建案卡、不換視角；降落後標示還原成起飛前的 */
  const flying = () => typeof DRONE !== 'undefined' && DRONE.on, V3 = q => new T.Vector3(...q);
  function fly(i) {
    shut(); reveal(i); YRS.want(i); if (i.x > 4200) CITYNEAR.load(true).catch(() => window.__share.toast('台北市區的建物沒載到，請檢查網路')); remember(i); mark(i); const q = FINDX.outside(i); if (view.clientHeight <= 500) q.t[1] += i.h * .2;   /* 橫拿：往上看一點，標籤才不會被上方的高度字擋住 */
   
    DRONE.visit(V3(q.p), V3(q.t), () => { const c = st.cur; if (!c) { unmark(); return } mark(c); if (st.view !== 'out') { FINDX.mk.visible = false; if (FINDX.lab) FINDX.lab.mx = 0 } })
  }
  /* 規劃中、興建中、YouBike 平常可能沒顯示：選到時打開 */
  function reveal(i) { if (i.k !== 'p') { if (/規劃/.test(i.s)) { if (!JN.plan.visible && !JN.d8.dash.visible) setD8('solid') } else if (i !== items[0] && /興建|預售/.test(i.s) && !JN.todo.visible) $('v-jn').click() } if (i.yb && !YB.visible) $('v-yb').click() }
  const remember = i => histSave([i.n, ...hist.filter(n => n !== i.n)].slice(0, 8));
  function pick(i, quiet) { if (flying()) { fly(i); return } fp.hidden = true; inp.blur(); if (typeof MYHOME !== 'undefined' && MYHOME.state.on) MYHOME.exit(); if (i.go) { if (st.cur) close(); go(i.go); return } reveal(i); if (!quiet && typeof YRS !== 'undefined') YRS.want(i); st.cur = i; if (!quiet) remember(i); other(); mark(i); show('out'); if (!raf) { raf = 1; follow() } }
  /* 按 ✕ 只收起卡片與金框，鏡頭留在原地（Sean 2026/12/23） */
  function indoorOff() { if (curK === 'bld') raf = requestAnimationFrame(() => { raf = 0; indoorOff() }); else { indoor(); raf = 0 } }   /* 收起卡片後鏡頭還在原地：離開這個視角才還原 */
  function close() { unmark(); st.cur = null; bp.hidden = true; other() }
  /* 看其他建案時用簡單介面（Sean 2026/12/23）：只留建案卡，雄鋒專屬的模式、分頁、戶別、下方資料都收起來；按左上返回鈕離開才恢復。
     這時按 ✕ 是把卡片縮成一顆小標籤 */
  function other() { const on = !!st.cur && !mine0(st.cur); if (document.body.classList.contains('other') !== on) { document.body.classList.toggle('other', on); if (on) window.scrollTo(0, 0); requestAnimationFrame(() => size()) } $('bldmin-t').textContent = st.cur ? st.cur.n : '' }
  /* 離開目前建案（返回鈕用，js/back.js） */
  const leave = () => { close(); fp.hidden = true; for (const l of L) l.blk = false };
  $('bldmin').addEventListener('click', () => { if (curK === 'bld') { sheetOff = false; sheetSync() } else show(st.view) });
  /* 面板跟著視角顯示：切到別的視角就收起，金框保留到按 ✕ */
  let raf = 0; const fv = new T.Vector3();
  /* 頂樓：文字裡的方向跟著目前看的方向變 */
  function facing() { if (curK !== 'bld' || !roof()) return; cam.getWorldDirection(fv); const d = CD8(Math.atan2(fv.x, -fv.z)); if (d === st.dir) return; st.dir = d; $('bld-info').textContent = `現在朝${d}・${st.msg}` }
  function follow() { if (!st.cur) { raf = 0; if (FINDX.rail || FINDX.room || FINDX.gone) indoorOff(); $('bldmin').hidden = true; return } requestAnimationFrame(follow); if (FINDX.room && st.cur === items[0] && tower.visible) tower.visible = false; sheetPos(bp, 'bld'); facing(); { const m = $('bldmin'), h = mine0(st.cur) || !bp.hidden; if (m.hidden !== h) m.hidden = h } if (curK !== 'bld' && (FINDX.rail || FINDX.room || FINDX.gone)) indoor(); if (curK !== 'bld' && FINDX.mk && !FINDX.mk.visible) { FINDX.mk.visible = true; if (FINDX.lab) FINDX.lab.mx = 1e9 } }
  view.appendChild(bp); view.appendChild(fp);
  $('v-find').addEventListener('click', () => { if (fp.hidden) open(); else fp.hidden = true }); $('find-x').addEventListener('click', () => { fp.hidden = true; inp.blur() });
  inp.addEventListener('input', list); inp.addEventListener('keydown', e => { if (e.isComposing) return; if (e.key === 'Enter') { const r = search(inp.value)[0] || near(inp.value)[0]; if (r) pick(r) } else if (e.key === 'Escape') fp.hidden = true });
  for (const e of [fp, bp]) for (const t of ['pointerdown', 'wheel', 'touchstart']) e.addEventListener(t, q => q.stopPropagation(), { passive: true });
  bp.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.alt) { st.cur.alt.set(+b.dataset.alt); show('out') } else if (b.dataset.bv) show(b.dataset.bv); else if (b.dataset.ob) obs(+b.dataset.ob, OB.d); else if (b.dataset.od) obs(OB.f, +b.dataset.od); else if (b.dataset.twd) twDeck(+b.dataset.twd); else if (b.id === 'bw-dn' || b.id === 'bw-up') { W.f += b.id === 'bw-up' ? 1 : -1; winGo(true) } else if (b.dataset.wd) { W.fi = +b.dataset.wd; winGo(false) } else if (b.dataset.bt) show('city', b.dataset.bt); else if (b.dataset.pn) show(st.view, +b.dataset.pn); else if (b.dataset.pk) { PT[st.view].k = +b.dataset.pk; show(st.view, PT[st.view].n) } else if (b.id === 'bld-x') { if (mine0(st.cur)) close(); sheetOff = true; sheetSync() } else if (b.id === 'bld-f') open() });
  $('bw-s').addEventListener('input', e => { W.f = +e.target.value; winGo(true) }); $('bw-f').addEventListener('change', e => { W.f = +e.target.value; winGo(true) });
  $('bw-b').addEventListener('change', e => { const i = st.cur, a = i.w[W.bi][W.fi].a; W.bi = +e.target.value; const n = i.w[W.bi]; W.fi = n.reduce((m, w, k) => Math.cos(w.a - a) > Math.cos(n[m].a - a) ? k : m, 0); winGo(false) });
  /* 點畫面上的標籤＝飛到那裡（Sean 2026/12/23：「任何標籤都能點擊後抵達」）。標籤本身不攔觸控，拖曳仍可從標籤上開始 */
  const ofLabel = l => l.d.classList.contains('hit') ? null : LBI.get(l) || null;
  /* 原本沒有標籤的建案補上（靠近 700 m 內才顯示），才點得到 */
  { const had = new Set(L.map(ofLabel)); for (const i of items) if (i.k === 'b' && !had.has(i)) { const d = document.createElement('div'), un = !/已完工/.test(i.s); d.className = 'lbl ' + (un ? 'jn' : 'jnb'); d.textContent = i.n + (un ? `（${i.s}）` : ''); d.style.setProperty('--L', '17px'); d.style.setProperty('--a', '30deg'); hud.appendChild(d); L.push({ d, p: new T.Vector3(i.x, i.h + 5, i.z), mx: 700, gap: 15, dx: 9 }); LBI.set(L[L.length - 1], i) } }
  /* 標籤改兩行（Sean 2026/12/23：括號換行、字縮小）：名稱一行，括號、高度、年份放第二行小字 */
  for (const l of L) {
    if (l.room || l.d.children.length || /\b(main|road)\b/.test(l.d.className)) continue; const t = l.d.textContent.trim(), ex = []; let n = t.replace(/\s*[（(]([^（）()]*)[)）]/g, (_, q) => { ex.push(q); return '' });
    n = n.replace(/\s+((?:約 ?)?\d+(?:\.\d+)? m)$/, (_, q) => { ex.unshift(q); return '' }); if (!ex.length && [...n].length > 11 && n.includes('・')) { const k = n.indexOf('・'); ex.push(n.slice(k + 1)); n = n.slice(0, k) } if (!ex.length || !n) continue;
    l.t0 = t; const b = document.createElement('b'), i = document.createElement('i'); b.textContent = n; i.textContent = ex.join('・').replace(/[，、]/g, '・'); l.d.textContent = ''; l.d.append(b, i); l.d.classList.add('two'); l.W = l.H = 0; l.wm = 0; l.ln = [n, i.textContent]
  }
  const hasView = i => { analyse(i); return i.r.v >= .12 || i.c.some(c => c.s > .3) };
  /* 室內平面圖的房間標籤：有現成視角的用現成視角，沒有的（浴室、更衣室…）站在門口側往裡看 */
  const RV = [[/客廳|沙發|電視/, '客廳'], [/餐|廚|吧台|中島/, '餐廚'], [/主臥/, '主臥'], [/次臥|孩子|小孩/, '次臥'], [/第三房|書房|客房|琴房/, '第三房'], [/第四房/, '第四房'], [/陽台/, '陽台'], [/玄關/, '玄關']];
  function room2(l) {
    const t = l.ln[0], v = IN.P.views, r = /浴|衛|更衣|儲|洗/.test(t) ? null : RV.find(q => q[0].test(t)), k = r ? v.findIndex(w => w[0] === r[1]) : -1; if (k >= 0) return 'i' + k; if (/梯廳/.test(t)) return 'i9';
    const y = l.p.y - .4 + 1.5, o = new T.Vector3(l.p.x, IN.FY + 1.5, l.p.z), rc = new T.Raycaster(), D = [], dv = a => new T.Vector3(Math.sin(a), 0, Math.cos(a)); o.y = LW(0, IN.FY + 1.5, 0)[1]; rc.far = 9; rc.camera = cam;
    for (let n = 0; n < 16; n++) { rc.set(o, dv(n * Math.PI / 8)); const h = rc.intersectObject(IG, true).find(h => h.object.visible); D.push(h ? h.distance : 9) }
    let b = 0; for (let n = 1; n < 16; n++) if (D[n] + D[(n + 1) % 16] * .5 + D[(n + 15) % 16] * .5 > D[b] + D[(b + 1) % 16] * .5 + D[(b + 15) % 16] * .5) b = n;
    /* 最開闊的方向通常是門口：站到門口那側往房間裡看 */
    const d = dv(b * Math.PI / 8 + Math.PI), e = o.clone().addScaledVector(d, -Math.max(0, Math.min(1.1, D[b] - .35))); V.iroom = FP([e.x, e.y, e.z], [e.x + d.x * 2.2, e.y - .75, e.z + d.z * 2.2]); return 'iroom'
  }
  { let d = null; const cv = R.domElement;
    cv.addEventListener('pointerdown', e => { d = e.isPrimary ? [e.clientX, e.clientY, performance.now()] : null });
    /* 掛在外層、先於畫面上其他點擊（走動、開門）處理；點到標籤時留記號，其他處理就略過這一下 */
    view.addEventListener('pointerup', e => {
      const plan = hud.classList.contains('dh'); if (e.target !== cv || !d || !e.isPrimary || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 8 || performance.now() - d[2] > 450 || (plan ? !isI(curK) : MODE !== 'full' || isI(curK)) || HQ.on || HQ.pano || hud.style.display === 'none') return;
      let hit = null, m = 1e9; for (const l of L) { if (l.d.style.display === 'none' || !!l.room !== plan || l.d.classList.contains('sb')) continue; const r = l.d.getBoundingClientRect(); if (!r.width || getComputedStyle(l.d).visibility === 'hidden') continue; const o = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (o < (plan ? 3 : 9) && o < m) { m = o; hit = l } }
      if (!hit && !plan) { const v = view.getBoundingClientRect(), c = STN.hit(e.clientX - v.left, e.clientY - v.top); if (c) { e.lbl = 1; let i = items.find(i => i.k === 'p' && i.n === c.r.n); if (!i) { i = FINDX.flatItem(c.r, c.x, c.z); i.q = nz(i.n) } const h = c.r.c > 2 ? Math.min(190, Math.max(30, c.r.w)) : 20; i.b = [[[c.x - h, c.z - h, c.x + h, c.z - h, c.x + h, c.z + h, c.x - h, c.z + h], 6]]; i.x = i.cx = c.x; i.z = i.cz = c.z; i.d = Math.hypot(c.x - SITE.x, c.z - SITE.z); if (i === st.cur) close(); pick(i); return } }
      if (!hit) return; if (plan) { e.lbl = 1; go(room2(hit)); return }
      if (/^車道出入口/.test(hit.d.textContent)) { e.lbl = 1; fp.hidden = true; $('v-drive').click(); return }   /* 停車場入口：直接點選車位 */
      const i = ofLabel(hit); if (!i) return; e.lbl = 1; if (i === st.cur && curK === 'bld' && st.view === 'out') return; fp.hidden = true; pick(i)
    }, true) }
  /* 分享連結用：建案代碼＝名稱雜湊（清單增減不影響舊連結），視角＝out／riv／city.第幾個目標／win.棟.面.樓 */
  const OLDN = { '麗翠珍寶': '珍寶環翠段案' };   /* 改過名的案：舊分享連結仍可開 */
  const idn = i => i.cn || i.n, hs = n => { let h = 2166136261; for (const c of n) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h >>> 0).toString(36) };
  const phc = i => { const v = st.view, q = i.ph && i.ph[v], g = q && (v === 'mn' ? q.ev : q.opt)[PT[v].n]; return !g ? 0 : v === 'mn' ? Math.round(g.ms / 6e4) : g.q.m * 31 + g.q.d };   /* 日期存進連結，日後打開仍是同一天 */
  const code = () => { const i = st.cur; return i && curK === 'bld' ? [hs(idn(i)), st.view === 'win' ? `win.${W.bi}.${W.fi}.${W.f}` : st.view === 'obs' ? `obs.${OB.f}.${OB.d}` : st.view === 'deck' ? `deck.${TWD.d}` : st.view === 'city' ? 'city.' + CT.findIndex(c => c[0] === st.tgt) : PT[st.view] ? `${st.view}.${phc(i)}.${PT[st.view].k}` : i.alt && i.alt.get() ? st.view + '.' + i.alt.get() : st.view] : null };
  function restore(c, w) {
    const i = items.find(q => hs(idn(q)) === c || OLDN[q.n] && hs(OLDN[q.n]) === c); if (!i) return false; pick(i, true); const a = w.split('.'), n = a.slice(1).map(Number); if (i.alt) { i.alt.set(n[0] || 0); show('out') }
    if (a[0] === 'win' && i.b[0][2]) { winInit(i); if (i.b[n[0]] && i.w[n[0]][n[1]]) { W.bi = n[0]; W.fi = n[1]; W.f = n[2] || W.f } show('win') } else if (i === T101I && a[0] === 'obs') obs(n[0], n[1]); else if (isTw(i) && a[0] === 'deck') twDeck(n[0] || 0); else if (isNtuh(i) && a[0] === 'court') ntuhCourt(); else if (i.k !== 'p' && a[0] === 'riv') show('riv'); else if (i.k !== 'p' && PT[a[0]]) { const v = a[0], o = PT[v]; show(v); const E = v === 'mn' ? i.ph.mn.ev.map(q => Math.abs(q.ms / 6e4 - n[0])) : i.ph.sr.opt.map(q => Math.abs(q.q.m * 31 + q.q.d - n[0])), k = E.indexOf(Math.min(...E)); if (k >= 0 && E[k] < (v === 'mn' ? 1440 : 9)) { o.k = n[1] === 0 || n[1] === 2 ? n[1] : v === 'mn' ? 1 : n[1] ? 1 : 0; show(v, k) } } else if (i.k !== 'p' && a[0] === 'city') show('city', (CT[n[0]] || [])[0]); return true
  }
  /* 分享預覽（Sean 2026/12/23：「分享後的預覽中文文字可以是分享的那個建案？」）：LINE 等軟體收不到 # 後面的內容，所以每個建案、每種視角各有一個小頁 s/代碼-視角.html（tools/gen-share.js 產生），文字寫在裡面，打開後帶著 # 轉回主頁 */
  const VN = { out: 'o', win: 'w', riv: 'r', city: 'c', obs: 'b', mn: 'c', sr: 'r' }, page = () => { const i = st.cur; return i && !i.np && curK === 'bld' ? `s/${hs(idn(i))}-${VN[st.view]}.html` : '' };
  const dump = () => { build(); return items.filter(i => !i.np).map(i => { const p = i.k === 'p'; if (!p) analyse(i); return { c: hs(idn(i)), n: i.n, s: i.s, e: STAGE[i.n] || '', k: i.k, d: dist(i), h: p || i.y0 ? 0 : Math.round(i.h), w: !!i.b[0][2], g: (JNF.get(i.n, 0) || {}).guess ? 1 : 0, r: p ? null : [CD8(i.r.a), i.r.v > 2.2 ? 3 : i.r.v > .8 ? 2 : i.r.v >= .12 ? 1 : 0], t: p ? [] : i.c.filter(c => c.s > .3).map(c => c.n), ob: i === T101I } }) };
  /* 畫面角落的常駐小字（js/caption.js）用：人在哪裡 */
  const place = () => { const i = st.cur; return !i ? '' : st.view === 'win' ? `${i.n} ${W.f}F 窗邊` : st.view === 'obs' ? `台北 101 ${OB.f}F 觀景台` : st.view === 'deck' ? `${i.n} 10F 觀景平台` : st.view === 'court' ? `${i.n} 紅磚中庭` : st.view === 'out' ? `從外面看${i.n}` : i.n + ' 頂樓' };
  const title = () => { const i = st.cur; if (!i || curK !== 'bld') return ''; return i.n + (st.view === 'win' ? ` ${W.f}F 朝${CD8(i.w[W.bi][W.fi].a)}窗外` : st.view === 'obs' ? `觀景台 ${OB.f}F・看${OD[OB.d][0]}` : st.view === 'deck' ? `・10F 觀景平台看${TWDD[TWD.d][0]}` : st.view === 'court' ? '・紅磚拱廊中庭' : st.view === 'riv' ? '・頂樓河景' : st.view === 'mn' ? '・頂樓拍月亮與 101' : st.view === 'sr' ? '・頂樓拍夕陽' : st.view === 'city' ? '・頂樓看' + st.tgt : i.k === 'b' ? '・外觀' : '') };
  { const l = L.find(l => l.d.classList.contains('main')); if (l) l.mx = 22000 }   /* 從 101 也看得到雄鋒的標籤 */
  $('v-obs').addEventListener('click', () => { pick(T101I); CITYNEAR.load(true).catch(() => { }); obs(91, 0) });
  setTimeout(() => CITYNEAR.load().catch(() => { }), 5000);
  Object.assign(FINDX, { ofLabel });
  /* 從歷史模式的搜尋切過來（js/history-find.js）：畫面好了就到那個地點；原本在飛就等空拍機接手後飛過去 */
  function arrive(n, air) {
    const i = items.find(q => q.n === n), t0 = Date.now(); if (!i) return;
    const t = setInterval(() => {
      if (Date.now() - t0 > 60000) { clearInterval(t); return } if (document.getElementById('load') || !window.__share || !__share.ready || TL.on) return;
      if (air && !(DRONE.on && !DRONE.pose.busy) && Date.now() - t0 < 15000) return; clearInterval(t); pick(i)
    }, 200)
  }
  { let s = null; try { s = JSON.parse(sessionStorage.getItem('find-at')); sessionStorage.removeItem('find-at') } catch (_) { } if (s && typeof s.n === 'string') arrive(s.n, !!s.fly) }
  return { arrive, open, shut, leave, page, place, dump, roof, stroll, hidden, ofLabel, hasView, code, restore, title, items, search, pick, show, W, get state() { return st } }
})();
