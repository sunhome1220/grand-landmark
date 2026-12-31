/* 重新整理鈕（主頁和 taipei/ 共用）。
   Sean 2026/12/30：「若沒有新程式，重新整理後可以不要重load」→ 先問伺服器版本，沒有新版就留在原畫面；
   畫面怪怪的時候還是要有辦法重來：幾秒內再按一次就強制重新載入。
   window.__checkVer（頁面最下方的版本檢查）回傳伺服器上的版本，連不到時回傳 null。 */
window.setupRefresh = (rb, ver, beforeReload) => {
  const AGAIN = 5000; let armed = 0;
  const lbl = n => {
    rb.setAttribute('aria-label', n ? '有新版，點此更新' : '重新整理');
    rb.classList.toggle('new', !!n);   /* 有新版時變紅、寫中文；平常只有符號 */
    rb.innerHTML = n ? '<span class="nv">有新版，點我更新</span>' : '';
    rb.title = '目前版本 ' + ver + (n ? '；新版 ' + n : '');
  };
  const busy = on => { rb.disabled = on; rb.classList.toggle('spin', on) };
  const toast = m => { if (window.__share && window.__share.toast) window.__share.toast(m) };
  const reload = async force => {
    const t = rb.querySelector('.nv'); if (t) t.textContent = '更新中…';
    try { if (beforeReload) beforeReload() } catch (_) { }
    try { if ('serviceWorker' in navigator) { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r => r.update().catch(() => { }))) } } catch (_) { }
    /* 換新版時留著存好的檔案，只下載有改的；沒有新版卻硬要重來，才全部重新下載 */
    try { if (force && self.caches) { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))) } } catch (_) { }
    const u = new URL(location.href); u.searchParams.set('v', Date.now()); location.replace(u.pathname + u.search + u.hash);
  };
  lbl(''); window.__markNewVer = v => lbl(v);
  rb.addEventListener('click', async () => {
    busy(true);
    if (rb.classList.contains('new')) return reload();
    if (Date.now() < armed || !window.__checkVer) return reload(true);
    const v = await Promise.race([window.__checkVer(), new Promise(ok => setTimeout(ok, 6000, null))]);   /* 網路卡住就不等了 */
    if (v && v !== ver) return reload();
    busy(false); armed = Date.now() + AGAIN;
    toast(v ? '已經是最新版，不用重新載入（再按一次可強制重來）' : '連不到伺服器，先留在目前畫面（再按一次可強制重來）');
  });
};
