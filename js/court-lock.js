/* ---------- 司法大廈的門禁（Sean 2026/12/31：「司法大樓只有知道密碼的才能穿透」「同一組密碼」） ----------
   和新碩鼎和停車場同一組密碼：用密碼去解 data/dinghe-in.js，解得開就是對的，所以這裡沒有密碼，也沒有能比對的答案。
   停車場那邊按過「在這台裝置記住」的，這裡不用再輸入。
   沒解開時：空拍機開著穿牆也進不去整棟（含天井），大廳正中間那張收起來。3D 頁和歷史頁共用 */
const COURT = (() => {
  const X = 3560, Z = -410, C = Math.cos(5 * Math.PI / 180), N = Math.sin(5 * Math.PI / 180), U0 = -41, U1 = 45.6, V1 = 50.3, H = 22.8, TU = 18, TR = 9, TH = 34, Y0 = 1934;   /* 外框：整棟的牆外 1.3 公尺；塔樓另外算 */
  const KEY = 'qiaolian-dg-key', b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), get = () => { try { return localStorage.getItem(KEY) } catch (_) { return null } }, keep = v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY) } catch (_) { } };
  let open = false, busy = false, asked = false, tried = null, need = null;
  const data = () => typeof DHX !== 'undefined' ? Promise.resolve(DHX) : need || (need = new Promise((ok, no) => { const s = document.createElement('script'); s.src = fileUrl('data/dinghe-in.js'); s.onload = () => ok(DHX); s.onerror = () => { s.remove(); need = null; no(new Error('net')) }; document.head.appendChild(s) }));
  async function check(bits) { const x = await data(), k = await crypto.subtle.importKey('raw', bits, 'AES-GCM', false, ['decrypt']); try { await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(x.i) }, k, b64(x.d)) } catch (_) { throw new Error('pass') } open = true; for (const m of FC.HALL.inner) m.visible = true }
  async function derive(pass) { const x = await data(), b = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass.toLowerCase().replace(/[^a-z0-9]/g, '')), 'PBKDF2', false, ['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: b64(x.s), iterations: x.n }, b, 256)) }
  const say = m => { if (window.__share && __share.toast) __share.toast(m) };

  /* ---------- 密碼框 ---------- 放在畫面上方，手機鍵盤才不會蓋住 */
  const f = document.createElement('form'), q = s => f.querySelector(s); f.id = 'ck-lock'; f.hidden = true; f.setAttribute('role', 'dialog'); f.setAttribute('aria-labelledby', 'ck-t');
  f.innerHTML = '<div class="ck-h"><b id="ck-t">🔒 司法大廈</b><button type="button" class="ck-x" aria-label="關閉">✕</button></div><p>這棟只開給有密碼的人。</p><div class="ck-i"><input id="ck-p" type="password" aria-label="密碼" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go"><button type="button" class="ck-e" aria-pressed="false">顯示</button></div><label><input type="checkbox" id="ck-k">在這台裝置記住，下次不用輸入</label><button class="ck-g">進去</button><p class="ck-r" role="alert"></p>'; document.body.appendChild(f);
  const err = t => { q('.ck-r').textContent = t }, show = o => { f.hidden = !o; if (!o) { q('#ck-p').value = ''; q('#ck-p').blur(); err('') } else if (matchMedia('(pointer:fine)').matches) q('#ck-p').focus() };
  q('.ck-x').onclick = () => show(false); q('.ck-e').onclick = () => { const p = q('#ck-p'), s = p.type === 'password', b = q('.ck-e'); p.type = s ? 'text' : 'password'; b.textContent = s ? '隱藏' : '顯示'; b.setAttribute('aria-pressed', s) };
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (busy) return; const v = q('#ck-p').value, g = q('.ck-g'); if (!v.trim()) return err('請輸入密碼。'); if (!(window.crypto && crypto.subtle)) return err('這個瀏覽器無法解密，請改用 https 網址開啟。');
    busy = true; g.disabled = true; g.textContent = '檢查中…'; err('');
    try { const b = await derive(v); await check(b); if (q('#ck-k').checked) keep(btoa(String.fromCharCode(...b))); show(false); say(DRONE.on && has(DRONE.year) ? '密碼正確。跟著地上的箭頭飛，或按「⋯ 選項」的「🚶 走進去」' : '密碼正確，可以飛進司法大廈了') }
    catch (x) { err(x.message === 'pass' ? '密碼不對，請再試一次。' : x.message === 'net' ? '檔案沒有載入成功，請檢查網路後再試。' : '打不開，請重新整理後再試。'); if (!/^(pass|net)$/.test(x.message)) console.error(x) }
    busy = false; g.disabled = false; g.textContent = '進去'
  });
  /* 停車場那邊記住的密碼先試一次；換過密碼的話這裡只是不通過，由停車場那邊清掉 */
  function saved() { return tried || (tried = (async () => { const s = get(); if (open || !s || !(window.crypto && crypto.subtle)) return; try { await check(b64(s)) } catch (x) { if (x.message === 'net') tried = null } })()) }
  async function ask() { await saved(); if (!open) show(true) }

  /* ---------- 擋住 ---------- 在外框裡就推回最近的那一面，傳回有沒有碰到 */
  const near = p => Math.hypot(p.x - X, p.z - Z) < 130;
  function hold(p, year) {
    if (open || year < Y0) return false; const dx = p.x - X, dz = p.z - Z; if (dx * dx + dz * dz > 16900) { asked = false; return false } saved();
    let u = dx * C + dz * N, v = dz * C - dx * N; const box = (a, b, c, d, h) => { if (u <= a || u >= b || v <= c || v >= d || p.y >= h) return false; const k = [u - a, b - u, v - c, d - v, h - p.y], i = k.indexOf(Math.min(...k)); if (i === 0) u = a; else if (i === 1) u = b; else if (i === 2) v = c; else if (i === 3) v = d; else p.y = h; return true };
    const t = box(TU - TR, TU + TR, -TR, TR, TH) | box(U0, U1, -V1, V1, H); if (!t) return false; p.x = X + u * C - v * N; p.z = Z + u * N + v * C; if (!asked) { asked = true; ask() } return true
  }
  /* ---------- 公佈欄好找一點（Sean 2026/12/31：「公布欄好難找，標清楚些？」「沒密碼的人沒這個鈕」「還是想走或飛進去，有行走路線嗎？」） ----------
     解鎖後才有：附近隔著牆也看得到的「公佈欄」標示、地上從重慶南路正門帶到公佈欄的箭頭、選項裡的「🚶 走進去」。公佈欄 2005 年起才有。
     路線是示意：正門三道門沒有做成會開的，走到門口會直接穿過去 */
  const YB = 2005, EYE = 2.3, w2 = (u, y, v) => new T.Vector3(X + u * C - v * N, y, Z + u * N + v * C), has = year => open && year >= YB; let tags = null;
  /* 停在公佈欄前多遠：手機直拿退遠一點，正中間那張才放得進畫面 */
  const back = () => Math.min(7.6, Math.max(3, 1.15 / (Math.tan(cam.fov * Math.PI / 360) * Math.min(cam.aspect, 1.6))));
  const way = d => { const b = FC.HALL.board, v = b.v + d; return new T.CatmullRomCurve3([[64, 0], [54, 0], [45, 0], [38.5, 0], [35, v * .12], [b.u + .3, v * .55], [b.u, v]].map(([u, v]) => w2(u, EYE, v)), false, 'centripetal') };
  function walk() { const b = FC.HALL.board; DRONE.follow(way(back()), w2(b.u, b.y, b.v)) }
  function mkTag(sc) {
    const b = FC.HALL.board, G = new T.Group(), c = document.createElement('canvas'); c.width = 320; c.height = 112; const x = c.getContext('2d'); x.fillStyle = '#ffc23d'; x.beginPath(); x.moveTo(24, 4); x.arcTo(316, 4, 316, 84, 20); x.arcTo(316, 84, 4, 84, 20); x.lineTo(178, 84); x.lineTo(160, 108); x.lineTo(142, 84); x.arcTo(4, 84, 4, 4, 20); x.arcTo(4, 4, 316, 4, 20); x.closePath(); x.fill(); x.fillStyle = '#1a1408'; x.font = '700 50px "Noto Sans TC","PingFang TC",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('公佈欄', 160, 47);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; const s = new T.Sprite(new T.SpriteMaterial({ map: t, sizeAttenuation: false, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); s.center.set(.5, 0); s.renderOrder = 998; s.position.copy(w2(b.u, b.y + 1.05, b.v + .1)); G.add(s); G.tag = s;
    /* 地上的箭頭：每 2 公尺一個 */
    const sh = new T.Shape(); [[-.55, -.42], [0, .12], [.55, -.42], [.55, 0], [0, .54], [-.55, 0]].forEach(([a, b], i) => sh[i ? 'lineTo' : 'moveTo'](a, b)); const cv = way(2.2), L = cv.getLength(), n = Math.floor(L / 2), m = new T.InstancedMesh(new T.ShapeGeometry(sh).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffb21f, toneMapped: false, side: T.DoubleSide }), n), o = new T.Object3D();
    for (let i = 0; i < n; i++) { const k = (i + .5) / n, q = cv.getPointAt(k), d = cv.getTangentAt(k); o.position.set(q.x, .3, q.z); o.rotation.y = Math.atan2(-d.x, -d.z); o.updateMatrix(); m.setMatrixAt(i, o.matrix) } m.frustumCulled = false; G.add(m); sc.add(G); return G
  }
  function tag(year, sc) { const on = DRONE.on && has(year) && near(cam.position); if (!on && !tags) return; if (!tags) tags = new Map(); if (on && !tags.has(sc)) tags.set(sc, mkTag(sc)); for (const [k, g] of tags) { g.visible = on && k === sc; if (g.visible) { const h = .1 * Math.tan(cam.fov * Math.PI / 360); g.tag.scale.set(h / 112 * 320, h, 1) } } }
  return { walk, tag, has, hold, ask, near, close: () => show(false), get open() { return open }, get asking() { return !f.hidden } }
})();
