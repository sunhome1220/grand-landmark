/* ---------- 更新紀錄（Sean 2026/12/23）：更新後自動列出最近幾次內容，工具選單可隨時打開看每天的完整清單。
   不依賴其他程式，3D 部分載入失敗時也能看 ---------- */
{
  const $ = id => document.getElementById(id), panel = $('clog'), list = $('clog-l'), ttl = $('clog-t'), all = $('clog-all'), WD = '日一二三四五六';
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e };
  const isNew = (c, seen) => !!seen && c.v > seen;
  /* items：要列的項目；fold：依日期收合，只展開最近一天 */
  const render = (items, seen, fold) => {
    list.textContent = ''; const by = new Map();
    for (const c of items) { const d = c.v.slice(0, 10); if (!by.has(d)) by.set(d, []); by.get(d).push(c) }
    let first = true;
    for (const [d, cs] of by) {
      const [y, m, dd] = d.split('-').map(Number), name = `${m}/${dd}（${WD[new Date(y, m - 1, dd).getDay()]}）`, box = el(fold ? 'details' : 'section');
      const hd = el(fold ? 'summary' : 'h4', '', name); if (fold) { hd.appendChild(el('i', '', `${cs.length} 項`)); box.open = first } box.appendChild(hd);
      const ul = el('ul');
      for (const c of cs) { const li = el('li'), n = isNew(c, seen); li.appendChild(el('time', '', c.v.slice(11, 13) + ':' + c.v.slice(13, 15))); const p = el('span', '', c.t); if (n) p.prepend(el('b', '', '新')); li.appendChild(p); ul.appendChild(li) }
      box.appendChild(ul); list.appendChild(box); first = false
    }
    list.scrollTop = 0
  };
  let seen0 = null;
  const full = () => { ttl.textContent = '更新紀錄'; all.hidden = true; render(CHANGELOG, seen0, true); panel.hidden = false };
  const recent = seen => { const n = CHANGELOG.filter(c => isNew(c, seen)).length; ttl.textContent = '✅ 已更新到最新版'; all.hidden = false; render(CHANGELOG.slice(0, Math.min(10, Math.max(5, n))), seen, false); panel.hidden = false };
  const close = () => { panel.hidden = true };
  $('clog-x').addEventListener('click', close); all.addEventListener('click', full);
  const vl = $('v-log'); if (vl) vl.addEventListener('click', () => { if (typeof closeTogM === 'function') closeTogM(); full() });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) close() });
  /* __seenVer：index.html 的版本檢查在改寫前留下的「上次看過的版本」；第一次開頁面沒有值，不跳出來 */
  if (window.__seenVer && !(typeof SHARE !== 'undefined' && SHARE.opened)) { seen0 = window.__seenVer; recent(seen0) }
}
