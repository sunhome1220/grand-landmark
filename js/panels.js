// 室內面板：房門／櫃門、裝潢選項、點畫面開關門
// 房門／櫃門面板：點名稱選取，換種類與開向（立即重建，鏡頭不動），全開／全關
function togDC(q) { q.open = !q.open; DST[q.key] = q.open; DSEL = q.key; drui(); markShadow(false, true); if (typeof MM !== 'undefined') MM.dirty = true; if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.scheduleSolve(); if (typeof AIRFLOW !== 'undefined') AIRFLOW.scheduleSolve() }
function rebuildKeep() { setUnit(true); const dh = curK === 'iplan' || curK === 'icook'; tower.visible = !dh; IN.ceil.visible = !dh; if (IN.shadowCeil) IN.shadowCeil.visible = dh; if (IN.sbar) IN.sbar.visible = dh; (IN.arcs || []).forEach(a => a.visible = dh); if (typeof applyLit === 'function') applyLit(); if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.updateVisibility(isI(curK)); if (typeof AIRFLOW !== 'undefined') AIRFLOW.updateVisibility(isI(curK) || curK === 'unit'); markShadow(false, true); if (typeof MM !== 'undefined') MM.dirty = true }
function drui() {
  const q = (id) => document.getElementById(id); if (!q('drc')) return; const all = RDOORS.concat(CABS), sel = all.find(x => x.key === DSEL);
  const chip = (x) => `<button data-dk="${x.key}" class="${x === sel ? 'on' : ''}">${x.name}${(x.c ? x.c.t !== 'none' : 1) ? `<small>${x.open ? '開' : '關'}</small>` : ''}</button>`;
  q('drrow').hidden = !RDOORS.length; q('strow').hidden = !(FAM && IN.P && IN.P.r3); q('dustrow').hidden = !(FAM && IN.P && IN.P.r3); q('vacrow').hidden = !(FAM && IN.P && IN.P.r3); document.querySelectorAll('#stylep button[data-vac]').forEach(b => b.classList.toggle('on', b.dataset.vac === VAC)); document.querySelectorAll('#stylep button[data-du]').forEach(b => b.classList.toggle('on', b.dataset.du === DUST)); document.querySelectorAll('#stylep button[data-st]').forEach(b => b.classList.toggle('on', STOR.has(b.dataset.st))); q('cbrow').hidden = !CABS.length;
  q('drc').innerHTML = RDOORS.map(chip).join('') + '<button data-dall="d1">全開</button><button data-dall="d0">全關</button>';
  q('cbc').innerHTML = CABS.map(chip).join('') + '<button data-dall="c1">全開</button><button data-dall="c0">全關</button>';
  const dsel = sel && sel.c, csel = sel && !sel.c; q('drsub').hidden = !dsel; q('cbsub').hidden = !csel;
  if (dsel) {
    const c = sel.c, b = (a, t, on) => `<button data-da="${a}" class="${on ? 'on' : ''}">${t}</button>`; let h = b('t:swing', '平開門', c.t === 'swing') + b('t:slide', '推拉門', c.t === 'slide') + b('t:none', '不裝門', c.t === 'none');
    if (c.t === 'swing') h += b('o:in', '往房內開', c.o === sel.side) + b('o:out', '往外開', c.o !== sel.side) + b('h', '門軸換邊', 0);
    if (c.t === 'slide') h += b('p', '收到另一邊', 0) + b('f', '門片換到另一面', 0) + b('g:0', '木門', !c.g) + b('g:1', '玻璃門', !!c.g);
    if (c.t !== 'none') h += b('x', sel.open ? '關門' : '開門', 0); if (sel.bump) h += '<button disabled style="color:#ffb4a8;border-color:#ffb4a8">⚠ 開門會碰到家具</button>'; q('drs').innerHTML = h
  }
  if (csel) { const b = (a, t, on) => `<button data-ca="${a}" class="${on ? 'on' : ''}">${t}</button>`; q('cbs').innerHTML = sel.ty === 'lift' ? b('x', sel.open ? '放下床墊' : '掀起床墊', 0) : b('swing', '平開門片', sel.ty === 'swing') + b('slide', '推拉門片', sel.ty === 'slide') + b('x', sel.open ? '關櫃門' : '開櫃門', 0) }
}
{
  const sp = document.getElementById('stylep'); sp.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const all = RDOORS.concat(CABS), sel = all.find(x => x.key === DSEL);
    if (b.dataset.vac) { VAC = b.dataset.vac; try { localStorage.setItem('qiaolian-vac', VAC) } catch (_) { } rebuildKeep(); return }
    if (b.dataset.du) { DUST = b.dataset.du; try { localStorage.setItem('qiaolian-dust', DUST) } catch (_) { } rebuildKeep(); return }
    if (b.dataset.st) { const k = b.dataset.st; STOR.has(k) ? STOR.delete(k) : STOR.add(k); try { localStorage.setItem('qiaolian-stor', [...STOR].join(',')) } catch (_) { } rebuildKeep(); return }
    if (b.dataset.dk) { DSEL = DSEL === b.dataset.dk ? null : b.dataset.dk; drui(); return }
    if (b.dataset.dall) { const [g, v] = [b.dataset.dall[0], b.dataset.dall[1] === '1']; for (const x of (g === 'd' ? RDOORS : CABS)) { x.open = v; DST[x.key] = v } drui(); markShadow(false, true); if (typeof MM !== 'undefined') MM.dirty = true; if (g === 'd') { if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.scheduleSolve(); if (typeof AIRFLOW !== 'undefined') AIRFLOW.scheduleSolve() } return }
    if (b.dataset.da && sel && sel.c) {
      const [a, v] = b.dataset.da.split(':'), c = sel.c, o = DCFG[sel.key] = Object.assign({}, DCFG[sel.key] || {});
      if (a === 'x') { togDC(sel); return }
      if (a === 't') o.t = v; else if (a === 'o') o.o = v === 'in' ? sel.side : -sel.side; else if (a === 'h') o.h = c.h ? 0 : 1; else if (a === 'p') o.p = -c.p; else if (a === 'f') o.f = -c.f; else if (a === 'g') o.g = +v;
      saveDC(); rebuildKeep(); return
    }
    if (b.dataset.ca && sel && !sel.c) { if (b.dataset.ca === 'x') { togDC(sel); return } DCFG[sel.key] = { t: b.dataset.ca }; saveDC(); rebuildKeep(); return }
  })
}
drui();
document.getElementById('fl').addEventListener('input', e => { UF = +e.target.value; setUnit() });
document.getElementById('flsel').addEventListener('change', e => { UF = +e.target.value; setUnit() });
document.getElementById('bmin').addEventListener('click', e => { const m = document.getElementById('bar').classList.toggle('min'); e.currentTarget.textContent = m ? '▴' : '▾' });
{ const h = document.getElementById('hint'), off = () => h.classList.add('off'); setTimeout(off, 6000); view.addEventListener('pointerdown', off, { once: true }) }
document.getElementById('fdn').addEventListener('click', () => { UF = Math.max(5, UF - 1); setUnit() });
document.getElementById('fup').addEventListener('click', () => { UF = Math.min(35, UF + 1); setUnit() });
document.querySelectorAll('#unitp .ug button').forEach(b => b.addEventListener('click', () => { UU = b.dataset.u; setUnit(); uopen(false) }));
function setDin(d, init) { DIN = d; try { localStorage.setItem('qiaolian-dining', d) } catch (_) { } document.querySelectorAll('#stylep button[data-d]').forEach(b => b.classList.toggle('on', b.dataset.d === d)); if (!init) { setUnit(true); if (isI(curK)) go(curK) } }
setDin(DIN, 1);
/* 面板開合後重算畫面大小（size 在 stage.js；還沒載入時由它自己算第一次） */
function sizeSoon() { requestAnimationFrame(() => { if (typeof size === 'function') size() }) }
let decoCat = 'decor';
const CAT_TITLES = { decor: '裝潢配置', light: '採光與光影', air: '💨 氣流模擬設定', doors: '門櫃與視角' };
function r3ui() { document.querySelectorAll('#stylep button[data-r]').forEach(b => b.classList.toggle('on', b.dataset.r === R3)); document.querySelectorAll('#stylep button[data-i]').forEach(b => b.classList.toggle('on', b.dataset.i === INS)); document.getElementById('insrow').hidden = !(IN.P && IN.P.r3 && (R3 === 'music' || FAM)); document.getElementById('r3row').hidden = !(IN.P && IN.P.r3) || FAM; document.querySelectorAll('#stylep button[data-p]').forEach(b => b.classList.toggle('on', (b.dataset.p === 'fam') === FAM)); document.getElementById('famrow').hidden = !(IN.P && IN.P.r3); document.getElementById('frdrow').hidden = !(IN.P && IN.P.r3); document.getElementById('barrow').hidden = DIN !== 'bar'; document.querySelectorAll('#stylep button[data-bh]').forEach(b => b.classList.toggle('on', b.dataset.bh === BARH)); document.querySelectorAll('#stylep button[data-fr]').forEach(b => b.classList.toggle('on', b.dataset.fr === FRD)); const mp = document.getElementById('meprow'), ms = document.getElementById('mepsub'), ar = document.getElementById('airrow'), cr = document.getElementById('cookrow'), hr = document.getElementById('hoodrow'), nr = document.getElementById('nbrrow'), wr = document.getElementById('windrow'), hasM = !!(IN.P && IN.P.r3), ta = document.getElementById('tab-air'), va = document.getElementById('v-airmode'); if (mp) mp.hidden = !hasM; if (ms) ms.hidden = !hasM || MEP === 'off'; if (ar) ar.hidden = !hasM || MEP === 'off'; if (cr) cr.hidden = !hasM || MEP === 'off'; if (nr) nr.hidden = !hasM || MEP === 'off'; if (ta) ta.hidden = !hasM; if (va) va.hidden = !hasM; if (!hasM && typeof decoCat !== 'undefined' && decoCat === 'air' && typeof setCat === 'function') setCat('decor'); document.querySelectorAll('#stylep button[data-mep]').forEach(b => b.classList.toggle('on', b.dataset.mep === MEP)); document.querySelectorAll('#stylep button[data-mepc]').forEach(b => b.classList.toggle('on', b.dataset.mepc === MEPC)); const mb = document.querySelector('#stylep button[data-mepb]'); if (mb) { mb.classList.toggle('on', MEPB === 'on'); mb.textContent = MEPB === 'on' ? 'B +1導氣（開）' : 'B +1打通省略' } const md = document.querySelector('#stylep button[data-mepd]'); if (md) { md.classList.toggle('on', MEPD === 'on'); md.textContent = MEPD === 'on' ? 'D 次臥支管（開）' : 'D 次臥支管（選配）' } const mk = document.querySelector('#stylep button[data-mepk]'); if (mk) { mk.classList.toggle('on', MEPK === 'guide'); mk.textContent = MEPK === 'guide' ? '🛡 防油煙隔開導流（開）' : '🛡 防油煙隔開導流' } if (typeof AIRFLOW !== 'undefined') { const af = AIRFLOW.getState(), ba = document.getElementById('v-air'), bh = document.getElementById('v-airh'), mu = document.querySelector('#stylep button[data-makeup]'); if (ba) ba.classList.toggle('on', !!af.pts); if (bh) bh.classList.toggle('on', !!af.heat); if (hr) hr.hidden = !hasM || MEP === 'off' || !af.cook; if (wr) wr.hidden = !hasM || MEP === 'off' || (!af.cook && af.neighbor === 'off'); document.querySelectorAll('#stylep button[data-cmode]').forEach(b => b.classList.toggle('on', b.dataset.cmode === af.cookMode)); document.querySelectorAll('#stylep button[data-hood]').forEach(b => b.classList.toggle('on', b.dataset.hood === af.hoodSpd)); document.querySelectorAll('#stylep button[data-nbr]').forEach(b => b.classList.toggle('on', b.dataset.nbr === af.neighbor)); if (mu) { const isCr = af.makeup === 'crack'; mu.classList.toggle('on', isCr); mu.textContent = isCr ? '🪟 陽台窗 開' : '🪟 陽台窗 關' } document.querySelectorAll('#stylep button[data-wind]').forEach(b => b.classList.toggle('on', b.dataset.wind === af.wind)) } if (typeof ventUI === 'function') ventUI() }
r3ui();
function setFam(f) { FAM = f; try { localStorage.setItem('qiaolian-plan', f ? 'fam' : 'show') } catch (_) { } if (f) { applyStyle('nordic'); setDin('bar', 1) } setUnit(true); if (isI(curK)) go(curK); ibtn() }
function setR3(r) { R3 = r; try { localStorage.setItem('qiaolian-r3', r) } catch (_) { } setUnit(true); if (isI(curK)) go(curK) }
let curT = 'ext'; function saveV() { try { localStorage.setItem('qiaolian-view', JSON.stringify({ k: curK, t: curT, F: UF, U: UU, n: night })) } catch (_) { } }
let SPH = null; function decoMode(on) {
  const sp = document.getElementById('stylep'), d = document.getElementById('deco'); if (!SPH) SPH = [sp.parentNode, sp.nextSibling];
  if (on === document.body.classList.contains('deco')) return; document.body.classList.toggle('deco', on); d.hidden = !on;
  if (on) { document.getElementById('decoslot').appendChild(sp); sp.hidden = false } else { SPH[0].insertBefore(sp, SPH[1]); sp.hidden = true; document.getElementById('v-style').classList.remove('on') }
  sizeSoon()
}
let FS = false; function setFS(f) { FS = f; document.body.classList.toggle('fs', f); const b = document.getElementById('v-fs'); b.querySelector('span').textContent = f ? '結束全螢幕' : '全螢幕'; b.setAttribute('aria-label', f ? '結束全螢幕' : '全螢幕'); b.classList.toggle('on', f); if (f) window.scrollTo(0, 0); decoMode(curT === 'a7' && !f); sizeSoon() }
document.getElementById('v-fs').addEventListener('click', () => setFS(!FS));
/* 手機：建案資料不占版面，從「⋯」打開（Sean 2026/12/23） */
document.getElementById('v-info').addEventListener('click', () => { closeTogM(); document.body.classList.add('info'); document.querySelector('main').scrollTop = 0 });
document.getElementById('info-x').addEventListener('click', () => document.body.classList.remove('info'));
addEventListener('keydown', e => { if (e.key === 'Escape') document.body.classList.remove('info') });
document.getElementById('decoh').addEventListener('click', () => { const d = document.getElementById('deco'), c = d.classList.toggle('col'); document.body.classList.toggle('dcol', c); const h = document.getElementById('decoh'); h.setAttribute('aria-expanded', !c); h.querySelector('i').textContent = c ? '▴ 展開' : '▾ 收合'; sizeSoon() });
function closeTogM() { const tm = document.getElementById('togm'), vm = document.getElementById('v-more'); if (tm) tm.hidden = true; if (vm) { vm.setAttribute('aria-expanded', 'false'); vm.classList.remove('on') } }
function setAirFocus(on) {
  const active = !!on && !!(IN.P && IN.P.r3);
  const was = document.body.classList.contains('airfocus');
  document.body.classList.toggle('airfocus', active);
  const ab = document.getElementById('airbar'); if (ab) ab.hidden = !active;
  const va = document.getElementById('v-airmode'); if (va) va.classList.toggle('on', active);
  if (active) {
    closeTogM();
    if (MEP === 'off') { MEP = 'xray'; try { localStorage.setItem('qiaolian-mep', MEP) } catch (_) { } }
    const d = document.getElementById('deco');
    if (d && d.classList.contains('col')) { d.classList.remove('col'); document.body.classList.remove('dcol'); const h = document.getElementById('decoh'); if (h) { h.setAttribute('aria-expanded', 'true'); const i = h.querySelector('i'); if (i) i.textContent = '▾ 收合' } }
    if (typeof AIRFLOW !== 'undefined' && AIRFLOW.setLegendExpanded) AIRFLOW.setLegendExpanded(true);
    document.querySelectorAll('#airbar button[data-av]').forEach(b => b.classList.toggle('on', b.dataset.av === curK));
  } else {
    if (typeof AIRFLOW !== 'undefined' && AIRFLOW.setLegendExpanded) AIRFLOW.setLegendExpanded(false);
    if (curK === 'icook' && curT === 'a7') go('iplan');
  }
  /* 風管、透視天花、氣流粒子只在氣流模擬時顯示：進出時重建室內 */
  if (was !== active && typeof rebuildKeep === 'function' && IN.P && IN.P.r3) rebuildKeep();
  sizeSoon();
}
function setCat(cat) {
  if (cat === 'air' && !(IN.P && IN.P.r3)) cat = 'decor';
  decoCat = cat;
  const sp = document.getElementById('stylep'); if (sp) sp.dataset.cat = cat;
  document.querySelectorAll('#decotabs button').forEach(b => b.classList.toggle('on', b.dataset.cat === cat));
  const dt = document.getElementById('decot'); if (dt) dt.textContent = CAT_TITLES[cat] || '空間設定';
  setAirFocus(cat === 'air' && curT === 'a7');
}
{
  const vm = document.getElementById('v-more'), tm = document.getElementById('togm'), tg = document.getElementById('tog');
  if (vm && tm) {
    vm.addEventListener('click', e => { e.stopPropagation(); const open = tm.hidden; tm.hidden = !open; vm.setAttribute('aria-expanded', String(open)); vm.classList.toggle('on', open) });
    document.addEventListener('click', e => { if (!tm.hidden && !tg.contains(e.target)) closeTogM() });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !tm.hidden) closeTogM() });
  }
  const dtb = document.getElementById('decotabs');
  if (dtb) dtb.addEventListener('click', e => { const b = e.target.closest('button[data-cat]'); if (b) setCat(b.dataset.cat) });
  const vam = document.getElementById('v-airmode');
  if (vam) vam.addEventListener('click', () => { setCat('air'); if (FS) { const sp = document.getElementById('stylep'), sb = document.getElementById('v-style'); if (sp) sp.hidden = false; if (sb) sb.classList.add('on') } });
  const ab = document.getElementById('airbar');
  if (ab) ab.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'v-airexit') setCat('decor'); else if (b.dataset.av) go(b.dataset.av) });
  const arm = document.getElementById('airref-m'), arx = document.getElementById('airref-x'), aro = document.getElementById('airref-ok');
  if (arm) {
    const closeRef = () => { arm.hidden = true };
    if (arx) arx.addEventListener('click', closeRef);
    if (aro) aro.addEventListener('click', closeRef);
    arm.addEventListener('click', e => { if (e.target === arm) closeRef() });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !arm.hidden) closeRef() });
  }
}
function tab(t) { curT = t; document.body.dataset.tab = t; decoMode(t === 'a7' && !FS); if (t === 'a7' && typeof isI === 'function' && !isI(curK)) setTimeout(() => go('iplan'), 0); setAirFocus(t === 'a7' && decoCat === 'air'); document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); document.querySelectorAll('#views button').forEach(b => b.classList.toggle('hide', !b.dataset.g.split(' ').includes(t))); document.getElementById('views').scrollLeft = 0 }
document.querySelectorAll('#tabs button[data-tab]').forEach(b => b.addEventListener('click', () => { sheetOff = true; sheetSync(); tab(b.dataset.tab) })); tab('ext');
Object.keys(V).forEach(k => { const el = document.getElementById('v-' + k); if (el) el.addEventListener('click', () => { go(k); if (k === 'lobby') setDoor(true) }) });
function setUD(o) { if (!UD) return; UD.open = o; UD.led.material.color.set(o ? 0x34c759 : 0xff3b30); const b = document.getElementById('v-udoor'); b.textContent = o ? '關大門' : '開大門'; b.classList.toggle('on', o); markShadow(false, true); if (typeof MM !== 'undefined') MM.dirty = true }
let doorOpen = false, doorA = 0; const doorBtn = document.getElementById('v-door');
function setDoor(o) { doorOpen = o; doorBtn.textContent = o ? '關門' : '開門'; doorBtn.classList.toggle('on', o) }
doorBtn.addEventListener('click', () => setDoor(!doorOpen));
document.getElementById('v-udoor').addEventListener('click', () => setUD(!(UD && UD.open)));
// 室內設計風格：換材質顏色（共用材質，切換即時生效，換樓層戶號也保留）
const STY = [
  { k: 'show', n: '樣品屋', sw: ['#22305c', '#ece7df', '#c9a35d'], m: {} },
  { k: 'nordic', n: '北歐', sw: ['#b7b4ad', '#f3e6d2', '#2a2a2a'], m: { mLeath2: [0xd9cfc0, { roughness: .95 }], mThrow: [0xa9a49b], mWall: [0xf7f5f0], mWood: [0xfff4e2], mWoodD: [0xd8c3a5], mVel: [0xb7b4ad, { roughness: 1 }], mVel2: [0xd8d2c6], mGold: [0x2a2a2a, { metalness: .2, roughness: .6, emissive: 0 }], mWal: [0xffffff, { map: 'mOak' }], mPanel: [0xeeeae3], mWool: [0xd9d4cb], mUph: [0xe6e1d8], mLeath: [0xc49a6c], mPink: [0xc7cfd6], mMarble: [0xf4f4f2] } },
  { k: 'muji', n: '日式無印', sw: ['#cbbb9f', '#f5dfc0', '#c9a77c'], m: { mLeath2: [0xd2c09f, { roughness: .9 }], mThrow: [0xb7a88d], mWall: [0xf1eadf], mWood: [0xf7e2c4], mWoodD: [0xc9a77c], mVel: [0xcbbb9f, { roughness: 1 }], mVel2: [0xbfae92], mGold: [0xc9a77c, { metalness: 0, roughness: .6, emissive: 0 }], mWal: [0xffe9cc, { map: 'mOak' }], mPanel: [0xe5d8c2], mWool: [0xd8cbb3], mUph: [0xd9ccb4], mLeath: [0xb08a5f], mPink: [0xa9b59a], mMarble: [0xf0e6d6], mCurt: [0xe9e1d1], mCurtD: [0xe6dccb] } },
  { k: 'mono', n: '現代黑白', sw: ['#3b3c40', '#f4f4f4', '#c0c4c8'], m: { mLeath2: [0x2b2b2d, { roughness: .35 }], mThrow: [0x9a9a9a], mWall: [0xf6f6f5], mWood: [0xcfcfcf], mWoodD: [0x3a3a3a], mVel: [0x3b3c40], mVel2: [0x6b6c70], mGold: [0xc0c4c8, { metalness: .7, roughness: .25, emissive: 0 }], mWal: [0x5a5a5a], mPanel: [0xdcdcdc], mWool: [0x7a7e83], mUph: [0xe8e8e8], mLeath: [0x2a2a2a], mPink: [0x9aa0a6], mMarble: [0xf6f6f6], mLac: [0xf2f2f2], mQuartz: [0x1f1f22] } },
  { k: 'ind', n: '工業風', sw: ['#7a4a2a', '#b9b5af', '#1e1e1e'], m: { mLeath2: [0x6b4226, { roughness: .45 }], mThrow: [0x6e665c], mWall: [0xbab6b0, { emissive: 0x1e1d1b }], mWood: [0x9c7652], mWoodD: [0x4a3a2c], mVel: [0x7a4a2a, { roughness: .5 }], mVel2: [0x5a3a22], mGold: [0x1e1e1e, { metalness: .5, roughness: .5, emissive: 0 }], mPanel: [0x6b6762], mWool: [0x8a7c6a], mUph: [0x8d8a84], mLeath: [0x6b4226], mPink: [0xb5651d], mMarble: [0xb3b0ab, { roughness: .5 }], mTileG: [0xa8a6a2], mLac: [0x4a4a4a], mCeil: [0xd9d6d1] } },
  { k: 'lux', n: '奢華深色', sw: ['#1f4a3d', '#6b5440', '#d4ad62'], m: { mLeath2: [0xb08d57, { roughness: .5 }], mWall: [0xe5ddd2], mWood: [0xa07d5c], mVel: [0x1f4a3d], mVel2: [0x2f5f50], mPanel: [0x6b5440], mWool: [0x6b625a], mUph: [0xd8c8b0], mPink: [0xb08d57], mMarble: [0xebe4da], mGold: [0xd4ad62, { metalness: .8, roughness: .22 }] } }];
const S0 = {}; for (const [k, m] of Object.entries(IM)) if (m && m.isMaterial && m.color) { const lin = !!m.__lin, c = m.color.clone(), e = m.emissive ? m.emissive.clone() : null; if (lin) { c.convertLinearToSRGB(); e && e.convertLinearToSRGB() } S0[k] = { c: c.getHex(), e: e && e.getHex(), map: m.map, mt: m.metalness, ro: m.roughness } }
let STYK = 'show', _litReady = false;
function applyStyle(k, init) {
  const st = STY.find(x => x.k === k) || STY[0]; STYK = st.k;
  for (const [n, o] of Object.entries(S0)) {
    const m = IM[n], [c, x = {}] = st.m[n] || []; m.color.set(c != null ? c : o.c).convertSRGBToLinear(); if (m.emissive) m.emissive.set(x.emissive != null ? x.emissive : o.e).convertSRGBToLinear(); m.__lin = 1;
    m.metalness = x.metalness != null ? x.metalness : o.mt; m.roughness = x.roughness != null ? x.roughness : o.ro; const mp = x.map ? IM[x.map].map : o.map; if (m.map !== mp) { m.map = mp; m.needsUpdate = true }
  }
  if (IM.mDust) IM.mDust.color.copy(IM.mMarble.color).multiplyScalar(.38); if (IM.mCeilIn) { IM.mCeilIn.color.copy(IM.mCeil.color); if (IM.mCeilIn.emissive && IM.mCeil.emissive) IM.mCeilIn.emissive.copy(IM.mCeil.emissive); IM.mCeilIn.roughness = IM.mCeil.roughness } document.querySelectorAll('#stylec button').forEach(b => b.classList.toggle('on', b.dataset.s === st.k)); try { localStorage.setItem('qiaolian-style', st.k) } catch (_) { } if (!init) { if (typeof applyLit === 'function') applyLit(); if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.scheduleSolve(); markShadow(false, true); if (typeof MM !== 'undefined') MM.dirty = true }
}
{
  const sp = document.getElementById('stylep'), sb = document.getElementById('v-style');
  document.getElementById('stylec').innerHTML = STY.map(x => `<button data-s="${x.k}"><b>${x.sw.map(c => `<i style="background:${c}"></i>`).join('')}</b>${x.n}</button>`).join('');
  sp.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.s) applyStyle(b.dataset.s); if (b && b.dataset.d) setDin(b.dataset.d); if (b && b.dataset.r) setR3(b.dataset.r); if (b && b.dataset.p) setFam(b.dataset.p === 'fam'); if (b && b.dataset.bh) { BARH = b.dataset.bh; try { localStorage.setItem('qiaolian-barh', BARH) } catch (_) { } setUnit(true); if (isI(curK)) go(curK) } if (b && b.dataset.fr) { FRD = b.dataset.fr; try { localStorage.setItem('qiaolian-frd', FRD) } catch (_) { } setUnit(true); if (isI(curK)) go(curK) } if (b && b.dataset.i) { INS = b.dataset.i; try { localStorage.setItem('qiaolian-ins', INS) } catch (_) { } if (FAM) { setUnit(true); if (isI(curK)) go(curK) } else setR3('music') } if (b && b.dataset.mep) { MEP = b.dataset.mep; try { localStorage.setItem('qiaolian-mep', MEP) } catch (_) { } rebuildKeep() } if (b && b.dataset.mepc) { MEPC = b.dataset.mepc; try { localStorage.setItem('qiaolian-mepc', MEPC) } catch (_) { } rebuildKeep() } if (b && b.dataset.mepb) { MEPB = MEPB === 'on' ? 'off' : 'on'; try { localStorage.setItem('qiaolian-mepb', MEPB) } catch (_) { } rebuildKeep() } if (b && b.dataset.mepd) { MEPD = MEPD === 'on' ? 'off' : 'on'; try { localStorage.setItem('qiaolian-mepd', MEPD) } catch (_) { } rebuildKeep() } if (b && b.dataset.mepk) { MEPK = MEPK === 'guide' ? 'orig' : 'guide'; try { localStorage.setItem('qiaolian-mepk', MEPK) } catch (_) { } rebuildKeep() } if (b && b.id === 'v-air' && typeof AIRFLOW !== 'undefined') { AIRFLOW.setPts(!AIRFLOW.getState().pts); r3ui() } if (b && b.id === 'v-airh' && typeof AIRFLOW !== 'undefined') { AIRFLOW.setHeat(!AIRFLOW.getState().heat); r3ui() } if (b && b.id === 'v-airref') { const arm = document.getElementById('airref-m'); if (arm) arm.hidden = false } if (b && b.dataset.cmode && typeof AIRFLOW !== 'undefined') { AIRFLOW.setCookMode(b.dataset.cmode); r3ui() } if (b && b.dataset.hood && typeof AIRFLOW !== 'undefined') { AIRFLOW.setHoodSpd(b.dataset.hood); r3ui() } if (b && b.dataset.makeup && typeof AIRFLOW !== 'undefined') { AIRFLOW.setMakeup(AIRFLOW.getState().makeup === 'crack' ? 'closed' : 'crack'); r3ui() } if (b && b.dataset.nbr && typeof AIRFLOW !== 'undefined') { AIRFLOW.setNeighbor(b.dataset.nbr); r3ui() } if (b && b.dataset.wind && typeof AIRFLOW !== 'undefined') { AIRFLOW.setWind(b.dataset.wind); r3ui() } });
  sb.addEventListener('click', () => { sp.hidden = !sp.hidden; sb.classList.toggle('on', !sp.hidden) });
  document.querySelectorAll('#tabs button[data-tab]').forEach(b => b.addEventListener('click', () => { if (b.dataset.tab !== 'a7') { sp.hidden = true; sb.classList.remove('on') } }));
  let s0 = 'show'; try { s0 = localStorage.getItem('qiaolian-style') || (FAM ? 'nordic' : 'show') } catch (_) { } applyStyle(s0, true)
}

{
  const ray = new T.Raycaster(), m = new T.Vector2(); let d0 = null;
  R.domElement.addEventListener('pointerdown', e => { d0 = [e.clientX, e.clientY] });
  R.domElement.addEventListener('pointerup', e => {
    if (e.lbl || !d0 || Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > 6) return; const r = R.domElement.getBoundingClientRect(); m.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(m, cam);
    if (ray.intersectObjects(DOORS.map(d => d.piv), true).length) setDoor(!doorOpen);
    if (UD && IG.visible && ray.intersectObject(UD.leaf, true).length) setUD(!UD.open)
  })
}
