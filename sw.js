// 首頁一律向伺服器確認最新版（避開瀏覽器 HTTP 快取拿到舊首頁）。
// 程式和資料各有自己的版本（?v=最後修改的版本號-內容指紋，由 tools/bump_version.js 產生）：沒改的檔案直接用存好的，更新時只下載有改的。
// 存之前先核對內容指紋：伺服器還沒換新、或舊分頁拿到新檔案時，照常使用但不存，免得存錯。
const NAME = 'gl-files', VER = /^\?v=\d{4}-\d\d-\d\d\.\d{4}-([0-9a-f]{8})$/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('gl-') && k !== NAME) await caches.delete(k);   /* 以前整站共用一個版本號時留下的 */
  await self.clients.claim();
})()));
/* 指紋不計換行的 \r，和 bump_version.js 相同 */
async function print(buf) {
  const a = new Uint8Array(buf); let n = 0; const b = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) if (a[i] !== 13) b[n++] = a[i];
  const h = new Uint8Array(await crypto.subtle.digest('SHA-1', b.subarray(0, n)));
  return Array.from(h.subarray(0, 4), x => x.toString(16).padStart(2, '0')).join('');
}
async function keep(req, res, hash) {
  if (await print(await res.clone().arrayBuffer()) !== hash) return;
  const c = await caches.open(NAME), path = new URL(req.url).pathname;
  await c.put(req.url, res);
  for (const k of await c.keys()) if (k.url !== req.url && new URL(k.url).pathname === path) await c.delete(k);   /* 同一個檔案的舊版 */
}
async function versioned(e, hash) {
  const req = e.request;
  try { const hit = await (await caches.open(NAME)).match(req.url); if (hit) return hit } catch (_) { }   /* 無痕模式：照常下載 */
  const r = await fetch(req);
  if (r.status === 200 && r.type === 'basic') { const k = r.clone(); e.waitUntil(keep(req, k, hash).catch(() => { })) }
  return r;
}
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.mode === 'navigate') return e.respondWith(fetch(q.url, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => fetch(q)));
  const u = new URL(q.url), m = q.method === 'GET' && u.origin === location.origin && VER.exec(u.search);
  if (m) e.respondWith(versioned(e, m[1]));
});
