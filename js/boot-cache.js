/* 小更新不用久等（Sean 2026/12/31：「有時若只是改個很小的地方，也要全部 reload 並等待好久」）。最先載入：
   1. 按「重新整理」換新版時，先顯示更新前的那個畫面，不是空白的「載入中」（畫面在 js/app.js 存）。
   2. 把「哪些頂點屬於哪個建案」的比對結果存在瀏覽器（js/years.js 用）。每個物件用自己的內容指紋對照，所以只有改到的物件要重算；
      存不了、讀不到、指紋不同時一律照常計算，結果相同。 */
const BOOTC = (() => {
  const o = { scan: null, snap: false }, open = () => new Promise((ok, no) => { const r = indexedDB.open('grand-landmark', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => no(r.error) });
  let used = new Map(), dirty = false, tm = 0;
  if (window.indexedDB) open().then(db => { const q = db.transaction('kv').objectStore('kv').get('scan'); q.onsuccess = () => { if (q.result instanceof Map) o.scan = q.result; db.close() }; q.onerror = () => db.close() }).catch(() => { });
  /* 指紋：兩組 32 位元雜湊，逐字掃過整個陣列 */
  o.hash = (seed, ...L) => {
    let a = 2166136261, b = 52711; const add = v => { a = Math.imul(a ^ v, 16777619); b = Math.imul(b, 33) ^ v };
    for (let i = 0; i < seed.length; i++) add(seed.charCodeAt(i));
    for (const t of L) { if (!t) { add(7); continue } add(t.length); const u = t.byteLength % 4 || t.byteOffset % 4 ? new Uint8Array(t.buffer, t.byteOffset, t.byteLength) : new Uint32Array(t.buffer, t.byteOffset, t.byteLength / 4); for (let i = 0; i < u.length; i++) { const v = u[i]; a = Math.imul(a ^ v, 16777619); b = Math.imul(b, 33) ^ v } }
    return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36)
  };
  /* 有存過就用存的，沒有就算；f() 要回傳可以存的東西（陣列、數字） */
  o.get = (k, f) => { let v = used.get(k); if (v === undefined && o.scan) v = o.scan.get(k); if (v === undefined) { v = f(); dirty = true } used.set(k, v); return v };
  /* 等畫面閒下來才存，只留這次用到的 */
  o.save = () => { if (!dirty || !window.indexedDB) return; clearTimeout(tm); tm = setTimeout(() => { dirty = false; open().then(db => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(used, 'scan'); t.oncomplete = t.onerror = t.onabort = () => db.close() }).catch(() => { }) }, 6000) };
  try {
    const s = sessionStorage.getItem('qiaolian-snap'), l = document.getElementById('load'); sessionStorage.removeItem('qiaolian-snap');
    if (s && l && Date.now() - +s.slice(0, 13) < 60000) { o.snap = true; l.classList.add('snap'); l.style.backgroundImage = `url(${s.slice(13)})`; l.innerHTML = '<span>更新中，完成後會回到這個畫面…</span>' }
  } catch (_) { }
  return o
})();
