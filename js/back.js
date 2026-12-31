/* ---------- 左上返回鈕：回上一個觀看地點，像瀏覽器的上一頁（Sean 2026/12/25） ----------
   每 250 ms 看目前在哪（建案，或雄鋒自己的某個視角）；換了地方就把前一個連同鏡頭位置記進堆疊。
   同一棟切換外觀、窗外、頂樓算同一個地方，回來時停在離開前的樣子。夜景、煙火、標籤等開關不跟著倒退 */
const BACK = (() => {
  const $ = id => document.getElementById(id), stk = [], MAX = 30; let cur = null;
  const key = () => curK === 'bld' && FIND.state.cur ? 'b:' + FIND.state.cur.n : MODE + ':' + curK;
  const own = p => !p.k.startsWith('b:') || p.n === '僑蓮雄鋒';
  const snap = () => ({ k: key(), n: curK === 'bld' && FIND.state.cur ? FIND.state.cur.n : __share.title().replace(/・(煙火|夜景)$/, ''), s: __share.raw() });
  function ui() {
    const p = stk[stk.length - 1], t = '回' + (p ? p.n : '僑蓮雄鋒'), b = document.body.classList; if ($('backb-t').textContent !== t) { $('backb-t').textContent = t; $('backb').title = t; $('backb').setAttribute('aria-label', t) }
    b.toggle('hasback', !!p); b.toggle('far2', !!p && !own(p)); if (b.contains('far2')) $('homeb').style.left = $('backb').offsetLeft + $('backb').offsetWidth + 7 + 'px'
  }
  function tick() {
    if (!window.__share || !__share.ready || document.hidden || HQ.on || HQ.pano) return; const n = snap();
    if (cur && n.k !== cur.k) { stk.push(cur); if (stk.length > MAX) stk.shift() } cur = n; ui()
  }
  const home = () => { FIND.leave(); if (MODE !== 'full') setMode('full'); tab('ext'); go('hero') };
  function back() {
    tick(); const p = stk.pop(); if (!p) { home(); return } const q = new URLSearchParams(p.s); for (const k of ['n', 'fw', 'lt', 'jn', 'yb', 'l', 's']) q.delete(k);
    if (MYHOME.state.on) MYHOME.exit(); FIND.leave(); if (p.k.startsWith('b:') && MODE !== 'full') setMode('full');
    try { __share.restore(q) } catch (e) { console.warn('返回上一個地點失敗', e); home() } cur = Object.assign(snap(), { k: key() }); ui()
  }
  $('backb').addEventListener('click', back); $('homeb').addEventListener('click', home); setInterval(tick, 250);
  return { back, home, tick, get stack() { return stk.map(p => p.n) } }
})();
