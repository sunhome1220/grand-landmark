// 氣流分頁的圖例位置、進階收合與各項條件按鈕
// 採光圖例與氣流圖例同時顯示時，氣流圖例依採光圖例實際高度往上疊，不互相蓋住（原本固定 bottom:214px，房間標籤換行變高時會重疊）
(() => {
  const L = document.getElementById('luxleg'), A = document.getElementById('airleg');
  if (!L || !A) return;
  const shown = el => !el.hidden && getComputedStyle(el).display !== 'none';
  const fit = () => {
    if (shown(L) && shown(A) && !document.body.classList.contains('airfocus')) {
      A.style.bottom = (parseFloat(getComputedStyle(L).bottom) + L.offsetHeight + 8) + 'px';
    } else A.style.bottom = '';
  };
  if (window.ResizeObserver) { const ro = new ResizeObserver(fit); ro.observe(L); ro.observe(A); }
  const mo = new MutationObserver(fit);
  mo.observe(L, { attributes: true, attributeFilter: ['hidden', 'style', 'class'] });
  mo.observe(A, { attributes: true, attributeFilter: ['hidden', 'class'] });
  mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  fit();
})();

// 氣流分頁「進階」收合（記住狀態）
(() => {
  const b = document.getElementById('v-adv'), sp = document.getElementById('stylep'); if (!b || !sp) return;
  let adv = false; try { adv = localStorage.getItem('qiaolian-airadv') === '1' } catch (_) { }
  const ap = () => { sp.classList.toggle('adv', adv); b.textContent = '⚙ 進階：管線施工・門縫・鄰居・風向・房門 ' + (adv ? '▴' : '▾'); b.classList.toggle('on', adv) };
  b.addEventListener('click', () => { adv = !adv; try { localStorage.setItem('qiaolian-airadv', adv ? '1' : '0') } catch (_) { } ap() });
  ap();
})();

// 新風機方案／風量（含自動）／情境／浴室排風／室外 PM2.5／門縫：多區氣流網路模擬的條件切換
function ventUI() {
  if (typeof VENT === 'undefined') return;
  const c = VENT.cfg, q = id => document.getElementById(id), hasM = !!(IN.P && IN.P.r3);
  for (const id of ['ventrow', 'vposrow', 'vsprow', 'scnrow', 'condrow', 'winrow', 'pmorow', 'gaprow']) { const r = q(id); if (r) r.hidden = !hasM || (id === 'vsprow' && !(VENT.SPD_ORDER[c.scheme] || []).length || (id === 'vsprow' && c.scheme === 'cur') || (id === 'vposrow' && c.scheme !== 'vdb')) }
  document.querySelectorAll('#stylep button[data-vs]').forEach(b => b.classList.toggle('on', b.dataset.vs === c.scheme));
  document.querySelectorAll('#stylep button[data-vpos]').forEach(b => b.classList.toggle('on', b.dataset.vpos === c.vpos));
  document.querySelectorAll('#stylep button[data-scn]').forEach(b => b.classList.toggle('on', b.dataset.scn === c.scene));
  document.querySelectorAll('#stylep button[data-gap]').forEach(b => b.classList.toggle('on', b.dataset.gap === c.gap));
  document.querySelectorAll('#stylep button[data-bout]').forEach(b => b.classList.toggle('on', b.dataset.bout === (c.bout || 'wall')));
  document.querySelectorAll('#stylep button[data-duct]').forEach(b => b.classList.toggle('on', b.dataset.duct === (c.duct || 'new')));
  const bb = document.querySelector('#stylep button[data-bath]'); if (bb) { bb.classList.toggle('on', c.bath !== 'off'); bb.textContent = c.bath === '24h' ? '🚿 浴室排風 24h（80）' : c.bath === 'boost' ? '🚿 浴室排風 加強 150' : '🚿 浴室排風 關（洗澡才開）' }
  const ws = (c.win || '').split(',').filter(Boolean); document.querySelectorAll('#stylep button[data-win]').forEach(b => b.classList.toggle('on', ws.includes(b.dataset.win)));
  const wg = document.querySelector('#stylep button[data-wgap]'); if (wg) { wg.textContent = c.winGap === '10' ? '開 10 cm' : '縫 2 cm'; wg.classList.toggle('on', c.winGap === '10') }
  const vc = q('vspc'); if (vc) {
    const U = VENT.unit(), keys = Object.keys(U.spd || {}), R = typeof AIRFLOW !== 'undefined' && AIRFLOW.getVent ? AIRFLOW.getVent() : null;
    vc.innerHTML = `<button data-vsp="auto">🤖 自動${c.speed === 'auto' && R && R.speed ? '：' + VENT.spdName(R.speed) : ''}</button>` + '<button data-vsp="off">關</button>' + keys.map(k => `<button data-vsp="${k}">${VENT.spdName(k)} ${U.spd[k].q}</button>`).join('');
    vc.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.vsp === c.speed || (c.speed !== 'auto' && !U.spd[c.speed] && b.dataset.vsp === (U.kind === 'supply' ? 'L' : 'M'))));
  }
  { const ds = q('grp-dsum'); if (ds) { const U = VENT.unit(); ds.textContent = (c.scheme === 'none' ? '不裝新風' : c.scheme === 'cur' ? '原配置' : U.short + (c.scheme === 'vdb' ? '・' + (VENT.VPOS[c.vpos] || '') : '')) + '・門縫 ' + ({ 1: '1 cm', 2: '2 cm', grille: '通氣百葉' }[c.gap] || c.gap) + '・風管' + (c.duct === 'old' ? '原路徑' : '走過樑孔') } }
  const pr = q('v-pmo'), pv = q('v-pmov'); if (pr && document.activeElement !== pr) pr.value = c.pmOut; if (pv) { const v = c.pmOut; pv.textContent = v + (v <= 15.4 ? ' 優' : v <= 35.4 ? ' 普' : v <= 54.4 ? ' 橘' : ' 紅') }
}
(() => {
  const sp = document.getElementById('stylep'); if (!sp || typeof VENT === 'undefined') return;
  { const gd = document.getElementById('grp-design'); if (gd) gd.addEventListener('click', () => { const o = sp.classList.toggle('dopen'); gd.setAttribute('aria-expanded', o); gd.querySelector('i').textContent = o ? '▾' : '▸' }); sp.classList.add('adv') }
  const set = (k, v, geo) => { if (typeof AIRFLOW !== 'undefined') AIRFLOW.setVent(k, v); else VENT.set(k, v); if (geo) rebuildKeep(); ventUI() };
  sp.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.vs) set('scheme', b.dataset.vs, true);
    else if (b.dataset.vpos) set('vpos', b.dataset.vpos, true);
    else if (b.dataset.vsp) set('speed', b.dataset.vsp);
    else if (b.dataset.scn) set('scene', b.dataset.scn);
    else if (b.dataset.gap) set('gap', b.dataset.gap);
    else if (b.dataset.bout) set('bout', b.dataset.bout);
    else if (b.dataset.duct) set('duct', b.dataset.duct, true);
    else if (b.dataset.bath) set('bath', ({ off: '24h', '24h': 'boost', boost: 'off' })[VENT.cfg.bath] || '24h');
    else if (b.dataset.win) { const w = (VENT.cfg.win || '').split(',').filter(Boolean), k = b.dataset.win, i = w.indexOf(k); if (i >= 0) w.splice(i, 1); else w.push(k); set('win', w.join(',')) }
    else if (b.dataset.wgap) set('winGap', VENT.cfg.winGap === '10' ? '2' : '10');
    else if (b.dataset.makeup || b.dataset.hood || b.dataset.cmode || b.dataset.wind || b.dataset.dall || b.closest('#drc')) setTimeout(ventUI, 120);
  });
  const pr = document.getElementById('v-pmo');
  if (pr) { let t = 0; pr.addEventListener('input', () => { VENT.set('pmOut', +pr.value); ventUI(); clearTimeout(t); t = setTimeout(() => { if (typeof AIRFLOW !== 'undefined') AIRFLOW.setVent('pmOut', +pr.value); ventUI() }, 150) }) }
  ventUI();
})();
