/* 分享連結（Sean 2026/12/23：把地點、角度、設定放進網址）第一段：要在所有程式之前載入。
   網址 # 後面有畫面資料時，把裡面的設定疊在這次瀏覽上，不改動看的人自己存的設定。還原鏡頭在 js/share.js */
const SHARE = (() => {
  /* 會影響畫面的設定，順序就是網址裡的代號：只能往後加，不能改順序，否則舊連結會錯位 */
  const KEYS = ['plan', 'style', 'dining', 'r3', 'ins', 'stor', 'dust', 'vac', 'doors', 'barh', 'frd', 'mep', 'mepb', 'mepc', 'mepd', 'mepk', 'fov', 'lbm', 'lit', 'time', 'season', 'heat', 'air', 'airh', 'cmode', 'hood', 'makeup', 'wind', 'nbr', 'vent', 'd8', 'sunset', 'np', 'stn'];
  const OUT = ['d8', 'sunset', 'np', 'stn'], U = 'qiaolian-url', F = 'qiaolian-shared';
  const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const dec = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
  /* 連結是別人給的：只收白名單的設定、長度有限、不含可夾帶網頁碼的字元 */
  const safe = v => typeof v === 'string' && v.length < 1500 && !/[<>&\\`]|__proto__|constructor|prototype/.test(v);
  let q = null, shared = false, opened = false;   /* opened＝從連結打開；shared＝連結裡的設定和自己的不同，這次只套用、不存 */
  /* 網址寫成 #p=一串代碼（Sean 2026/12/23）：畫面參數轉成 base64，打開時再解回來；舊的 #v=… 連結照樣能開。只是讓網址整齊，不是加密 */
  const wrap = t => '#p=' + btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  try { if (location.hash.length < 8000) { let p = new URLSearchParams(location.hash.slice(1)); const c = p.get('p'); if (c && /^[\w-]+$/.test(c)) p = new URLSearchParams(atob(c.replace(/-/g, '+').replace(/_/g, '/'))); if (p.get('v')) q = p } } catch (_) { }
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v) } catch (_) { } return null };
  if (q) {
    opened = ss(U) !== location.hash || ss(F) === '1';
    if (opened) {
      ss(F, '1'); let o = {}; try { o = dec(q.get('s') || '') || {} } catch (_) { }
      const full = q.get('s') && o.f === 1, ov = new Map([['qiaolian-view', null], ['qiaolian-pose', null], ['qiaolian-stor2', full ? '1' : undefined]].filter(e => e[1] !== undefined));
      KEYS.forEach((k, i) => { const v = o[i.toString(36)]; if (full || OUT.includes(k)) ov.set('qiaolian-' + k, safe(v) ? v : null) });
      const real = k => { try { return localStorage.getItem(k) } catch (_) { return null } }; shared = [...ov].some(([k, v]) => !/(view|pose|stor2)$/.test(k) && !(/sunset$/.test(k) && v === null) && (v || (/d8$/.test(k) ? 'solid' : null)) !== (real(k) || (/d8$/.test(k) ? 'solid' : null)));
      if (shared) try { const G = Storage.prototype.getItem, S = Storage.prototype.setItem, L = localStorage;
        Storage.prototype.getItem = function (k) { return this === L && ov.has(k) ? ov.get(k) : G.call(this, k) };
        Storage.prototype.setItem = function (k, v) { if (this === L && ov.has(k)) ov.set(k, String(v)); else S.call(this, k, v) } } catch (_) { }
    }
  } else ss(F, null);
  /* 目前設定 → 代號字串；室內才帶全部，戶外只帶帝景8／夕陽 */
  const pack = inside => { const o = inside ? { f: 1 } : {}; KEYS.forEach((k, i) => { if (!inside && !OUT.includes(k)) return; let v = null; try { v = localStorage.getItem('qiaolian-' + k) } catch (_) { } if (v != null && !(k === 'd8' && v === 'solid') && !(k === 'np' && (v === '0' || !night)) && !(k === 'sunset' && !inside && curK !== 'sunset') && safe(v)) o[i.toString(36)] = v }); return Object.keys(o).length ? enc(o) : '' };
  return { q, shared, opened, pack, wrap, mark: h => ss(U, h) }
})();
