// 新碩鼎和的兩道門：大門（往外開的玻璃門）與停車場鐵捲門，都要密碼才開（Sean 2026/12/31：「停車場和大門都有門，只讓有密碼的人開啟？」）
// 門後的內容整份加密在 data/dinghe-in.js：這個 repo 是公開的，明文和密碼都不要放進來。用 tools/dinghe-pack.js 產生
const DHG = (() => {
  const A = [2498.6, -706.4], DX = .9084, DZ = .4181, DOOR = { main: { s: 27.34, w: 4.72, h: 3.02 }, car: { s: 21.27, w: 4.72, h: 2.92 } }, at = (s, o, y = 0) => new T.Vector3(A[0] + DX * s - DZ * o, y, A[1] + DZ * s + DX * o);   /* s＝沿長沙街牆面往東、o＝往屋內 */
  const off = p => -DZ * (p.x - A[0]) + DX * (p.z - A[1]);   /* 這一點在牆面裡面多少公尺 */
  const g = new T.Group(); g.position.set(A[0], 0, A[1]); g.rotation.y = -Math.atan2(DZ, DX); S.add(g);
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t };
  const st = m => { dimN(m, .5); return m }, lin = c => new T.Color(c).convertSRGBToLinear();
  /* 鐵捲門：往上收時門片變短，溝紋間距不變 */
  const slat = cv(8, 128, (c, w, h) => { for (let i = 0; i < 4; i++) { const q = c.createLinearGradient(0, i * 32, 0, i * 32 + 32); q.addColorStop(0, '#6f7274'); q.addColorStop(.2, '#c3c6c7'); q.addColorStop(.75, '#a5a8a9'); q.addColorStop(1, '#55585a'); c.fillStyle = q; c.fillRect(0, i * 32, w, 32) } });
  const shutter = new T.Mesh(new T.PlaneGeometry(DOOR.car.w, DOOR.car.h).translate(0, -DOOR.car.h / 2, 0), st(new T.MeshStandardMaterial({ map: slat, roughness: .55, metalness: .25 }))); shutter.rotation.y = Math.PI; shutter.position.set(DOOR.car.s, DOOR.car.h, .22); g.add(shutter);
  const plate = new T.Mesh(new T.PlaneGeometry(2.3, .46), st(new T.MeshStandardMaterial({ roughness: .7, map: cv(512, 102, (c, w, h) => { c.fillStyle = '#1f4e8c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 60px "Noto Sans TC","PingFang TC",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P 停車場入口', w / 2, h * .54) }) }))); plate.rotation.y = Math.PI; plate.position.set(DOOR.car.s, 3.24, -.14); g.add(plate);
  /* 大門：兩扇深色玻璃，金屬框與長把手 */
  const leaf = e => { const p = new T.Group(), W = DOOR.main.w / 2 - .02, H = DOOR.main.h, m = st(new T.MeshStandardMaterial({ color: lin('#8a7452'), roughness: .4, metalness: .4 })), gm = st(new T.MeshStandardMaterial({ color: lin('#2b3a44'), roughness: .15, metalness: .2 })), bx = (w, h, d, x, y, z, k) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), k); o.position.set(-e * x, y, z); p.add(o) };
    bx(W - .1, H - .1, .03, W / 2, H / 2, 0, gm); for (const x of [.05, W - .05]) bx(.1, H, .07, x, H / 2, 0, m); for (const y of [.09, H - .05]) bx(W, y < 1 ? .18 : .1, .07, W / 2, y, 0, m); bx(.05, 1.2, .05, W - .2, 1.25, -.1, m); p.position.set(DOOR.main.s + e * DOOR.main.w / 2, 0, .22); g.add(p); return p };
  const L2 = [leaf(-1), leaf(1)];
  /* 門洞：開門後，畫面只在這兩塊的範圍內畫出屋內（stencil） */
  const hole = new T.MeshBasicMaterial({ color: 0x050506, stencilWrite: true, stencilRef: 1, stencilZPass: T.ReplaceStencilOp }), holes = {}; for (const k in DOOR) { const d = DOOR[k], o = new T.Mesh(new T.PlaneGeometry(d.w, d.h), hole); o.rotation.y = Math.PI; o.position.set(d.s, d.h / 2, .4); o.renderOrder = 50; g.add(o); holes[k] = o }
  const open = { main: 0, car: 0 };
  function set(k, v) { open[k] = v; if (k === 'car') { const r = Math.max(.02, 1 - v); shutter.scale.y = r; slat.repeat.y = 4.6 * r; shutter.visible = v < .985 } else L2.forEach((p, i) => { p.rotation.y = (i ? 1 : -1) * v * 1.45 }) }
  set('car', 0); set('main', 0);
  /* ---------- 解密 ---------- */
  const KEY = 'qiaolian-dg-key', b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), get = () => { try { return localStorage.getItem(KEY) } catch (_) { return null } }, keep = v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY) } catch (_) { } };
  let need = null, I = null; const data = () => typeof DHX !== 'undefined' ? Promise.resolve(DHX) : need || (need = new Promise((ok, no) => { const s = document.createElement('script'); s.src = fileUrl('data/dinghe-in.js'); s.onload = () => ok(DHX); s.onerror = () => { s.remove(); need = null; no(new Error('net')) }; document.head.appendChild(s) }));
  async function unlock(bits) { const x = await data(), k = await crypto.subtle.importKey('raw', bits, 'AES-GCM', false, ['decrypt']); let code; try { code = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(x.i) }, k, b64(x.d)) } catch (_) { throw new Error('pass') } I = new Function('E', new TextDecoder().decode(code))({ T, V: PKV, IOS, ani: Math.min(8, R.capabilities.getMaxAnisotropy()) }); return I }
  async function derive(pass) { const x = await data(), b = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass.toLowerCase().replace(/[^a-z0-9]/g, '')), 'PBKDF2', false, ['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: b64(x.s), iterations: x.n }, b, 256)) }
  /* ---------- 密碼框 ---------- */
  const ui = document.getElementById('pkui'), f = document.createElement('form'), q = s => f.querySelector(s); f.id = 'dg-lock'; f.hidden = true; f.setAttribute('role', 'dialog'); f.setAttribute('aria-labelledby', 'dg-t');
  f.innerHTML = '<div class="pk-hd"><b id="dg-t"></b><button type="button" class="pk-x" aria-label="關閉">✕</button></div><p>這道門只開給有密碼的人。</p><div class="dg-in"><input id="dg-p" type="password" aria-label="密碼" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go"><button type="button" id="dg-eye" aria-pressed="false">顯示</button></div><label class="dg-keep"><input type="checkbox" id="dg-k">在這台裝置記住，下次不用輸入</label><button class="pk-go" id="dg-go">開門</button><p id="dg-err" role="alert"></p>'; ui.appendChild(f);
  let want = 'car', from = '', busy = false; const err = t => { q('#dg-err').textContent = t }, lockUi = o => { f.hidden = !o; document.body.classList.toggle('dglock', o); if (!o) { q('#dg-p').value = ''; err('') } };
  q('.pk-x').onclick = () => lockUi(false); q('#dg-eye').onclick = () => { const p = q('#dg-p'), s = p.type === 'password'; p.type = s ? 'text' : 'password'; q('#dg-eye').textContent = s ? '隱藏' : '顯示'; q('#dg-eye').setAttribute('aria-pressed', s) };
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (busy) return; const v = q('#dg-p').value; if (!v.trim()) return err('請輸入密碼。'); if (!(window.crypto && crypto.subtle)) return err('這個瀏覽器無法解密，請改用 https 網址開啟。');
    busy = true; q('#dg-go').disabled = true; q('#dg-go').textContent = '正在開門…'; err('');
    try { const b = await derive(v); await unlock(b); keep(q('#dg-k').checked ? btoa(String.fromCharCode(...b)) : ''); const k = want; if (!f.hidden) { lockUi(false); DHD.enter(k) } }
    catch (x) { err(x.message === 'pass' ? '密碼不對，請再試一次。' : x.message === 'net' ? '檔案沒有載入成功，請檢查網路後再試。' : '門打不開，請重新整理後再試。'); if (!/^(pass|net)$/.test(x.message)) console.error(x) }
    busy = false; q('#dg-go').disabled = false; q('#dg-go').textContent = '開門'
  });
  /* 走到門口，解開了就直接開門；沒解開就問密碼 */
  function look(k) { const s = DOOR[k].s, car = k === 'car'; anim = { t0: performance.now(), p0: cam.position.clone(), t0v: ctl.target.clone(), p1: at(s - (car ? 3.4 : 2.2), -9.5, 2.5), t1: at(s, 0, 1.9), dur: 1300 } }
  async function ask(k) {
    if (busy || DHD.on) return; want = k; from = curK; look(k); q('#dg-t').textContent = k === 'car' ? '🔒 停車場鐵捲門' : '🔒 社區大門'; if (I) return DHD.enter(k);
    const s = get(); if (s) { busy = true; try { await unlock(b64(s)); busy = false; return DHD.enter(k) } catch (x) { busy = false; if (x.message === 'pass') keep('') } }   /* 換過密碼：清掉舊的重問 */
    lockUi(true); if (matchMedia('(pointer:fine)').matches) q('#dg-p').focus()
  }
  /* ---------- 入口：看這棟時底部卡片多一列按鈕；直接點門也可以 ---------- */
  const row = document.createElement('div'); row.className = 'chips'; row.id = 'dg-c'; row.hidden = true; row.innerHTML = '<button type="button" data-k="main">🔒 開大門</button><button type="button" data-k="car">🔒 進停車場</button>'; document.getElementById('bldp').appendChild(row);
  row.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.dataset.k) });
  setInterval(() => { const c = curK === 'bld' && FIND.state.cur, on = !!c && c.n === '新碩鼎和' && FIND.state.view === 'out'; if (row.hidden === on) row.hidden = !on; if (!f.hidden && curK !== from) lockUi(false); g.visible = !TL.on || TL.st.e > 3.9 }, 300);
  let dn = null; const ray = new T.Raycaster(), m2 = new T.Vector2();
  view.addEventListener('pointerdown', e => { dn = e.isPrimary && e.target === R.domElement ? [e.clientX, e.clientY, performance.now()] : null }, true);
  view.addEventListener('pointerup', e => {
    const d = dn; dn = null; if (!d || !e.isPrimary || e.lbl || e.target !== R.domElement || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 8 || performance.now() - d[2] > 400) return;
    if (TL.on || PKD.on || HQ.on || HQ.pano || MODE !== 'full' || IG.visible || cam.position.distanceToSquared(g.position) > 14400 || document.body.classList.contains('droning')) return;
    const r = R.domElement.getBoundingClientRect(); m2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(m2, cam); const h = ray.intersectObjects([holes.main, holes.car])[0]; if (!h || off(cam.position) > -.5) return;
    e.lbl = 1; ask(h.object === holes.main ? 'main' : 'car')
  }, true);
  return { at, off, DOOR, open, set, ask, look, group: g, get in() { return I } }
})();
