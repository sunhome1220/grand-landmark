// 首頁一律向伺服器確認最新版（避開瀏覽器 HTTP 快取拿到舊首頁）。
// 帶版本號的程式和資料（?v=2026-12-30.1056）同一版只下載一次，之後重新整理直接用存好的；換新版時舊的自動刪掉。
const PRE = 'gl-', VER = /^\?v=(\d{4}-\d\d-\d\d\.\d{4})$/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
async function versioned(e, ver) {
  const req = e.request;
  const name = PRE + ver;
  let c = null;
  try {
    const old = (await caches.keys()).filter(k => k.startsWith(PRE) && k !== name);
    if (!old.some(k => k > name)) {   /* 還開著舊版的分頁：照常下載，不存 */
      await Promise.all(old.map(k => caches.delete(k)));
      c = await caches.open(name);
      const hit = await c.match(req.url); if (hit) return hit;
    }
  } catch (_) { c = null }   /* 無痕模式或空間不足：照常下載 */
  const r = await fetch(req);
  if (c && r.status === 200 && r.type === 'basic') { const k = r.clone(); e.waitUntil(c.put(req.url, k).catch(() => { })) }
  return r;
}
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.mode === 'navigate') return e.respondWith(fetch(q.url, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => fetch(q)));
  const u = new URL(q.url), m = q.method === 'GET' && u.origin === location.origin && VER.exec(u.search);
  if (m) e.respondWith(versioned(e, m[1]));
});
