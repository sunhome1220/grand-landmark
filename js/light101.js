/* ---------- 101 點燈：自己輸入文字（Sean 2026/12/31：「可在101上點燈，可自由輸入文字(依101官方限制)」） ----------
   規則照台北 101 官網 2026 耶誕點燈活動頁（taipei-101.com.tw/tw/campaign/2026xmaslight）：
   59、60 樓的燈幕、只有面向市政府的北面、中英文 7 個字元以內（含空格與符號）、符號只收 ♥ ★ ！、只有白字、18:00–22:00。
   官網沒寫能不能用數字，但官網照片有「I♥台北101」，所以收。規則寫文字只有白色，照片裡的愛心是紅的，照照片。內容審核（品牌、政治、宗教、不雅）網頁做不到，寫在輸入框下方提醒。
   推估處：每顆燈的實際間距、窗框粗細；官方是輪播，這裡固定顯示 */
const LIGHT101 = (() => {
  const FACES = ['N'];   /* 要亮哪幾面：N 北（市政府側）、E 東、S 南、W 西；例如 ['N', 'E', 'S', 'W'] ＝四面都亮 */
  const MAX = 7, LS = 'qiaolian-light101', RE = /^[\p{Script=Han}A-Za-z0-9♥★！ ]+$/u, $ = id => document.getElementById(id);
  let text = '', on = false, grp = null, mat = null;

  /* ---- 文字檢查 ---- 全形英數轉半形、半形驚嘆號與表情符號愛心轉成官方收的符號；其他不合的字不偷改，直接說明 */
  const norm = s => String(s).normalize('NFKC').replace(/!/g, '！').replace(/[❤♡]\uFE0F?/g, '♥').replace(/[♥★]\uFE0F/g, m => m[0]).replace(/\s/g, ' ');
  function check(s) {
    const t = norm(s), n = [...t].length;
    return { t, n, err: !t.trim() ? '請輸入文字' : !RE.test(t) ? '只能用中文、英文、數字，符號只收 ♥ ★ ！' : n > MAX ? `最多 ${MAX} 個字元，現在 ${n} 個（空格、符號也算）` : '' }
  }

  /* ---- 燈幕 ---- 照官網活動頁的實景照片（Sean 2026/12/31：「參考真實照片，通常沒辦法那麼細…怎樣都不會是電腦字型」）：
     牆面 25 格窗、每格 7 顆燈，共 175 顆寬；字高上半 10 列、下半 7 列，中間隔著樓板沒有燈；字是一顆顆偏藍的白燈，愛心紅、星星黃；窗框壓在燈前面。
     先把字縮成這麼粗的格子，再一格畫一顆燈，筆畫多的中文會糊在一起，和照片一樣。燈數由照片數出來，每顆的間距依模型牆寬換算 */
  const COL = 175, UP = 10, GAP = 1.6, DN = 7, VP = 1.2, ROWS = UP + GAP + DN, PX = 11.7, PAD = 3, CW = 2048, CH = Math.round((ROWS + PAD * 2) * VP * PX);
  const HALF = 18.7, H = CH / CW * HALF * 2, Y0 = 255 - PAD * VP * PX / CW * HALF * 2, wall = y => 23.2 + 3.7 * (y - 252.4) / 32.6 + .45;
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; let tex = null;
  const rowY = r => r < UP ? r + .5 : r + GAP + .5;   /* 第幾列燈 → 離字頂幾列高 */
  const heart = (g, x, y, w, h) => { g.beginPath(); g.moveTo(x + w / 2, y + h); g.bezierCurveTo(x - w * .28, y + h * .5, x + w * .06, y - h * .2, x + w / 2, y + h * .2); g.bezierCurveTo(x + w * .94, y - h * .2, x + w * 1.28, y + h * .5, x + w / 2, y + h); g.fill() };
  const star = (g, x, y, w, h) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .42 : 1; g.lineTo(x + w / 2 + Math.sin(a) * r * w * .52, y + h * .54 - Math.cos(a) * r * h * .54) } g.fill() };
  function dots() {   /* 回傳每顆亮的燈 [欄, 列, 亮度, 種類] */
    const K = 8, LAT = /[A-Za-z0-9]/, C = [...text], c = document.createElement('canvas'), h = ROWS * VP; c.width = COL * K; c.height = Math.ceil(h * K); const g = c.getContext('2d', { willReadFrequently: true }), F = s => `900 ${s * K}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`;
    const fs = h * 1.06, gap = 2.6; g.font = F(fs); const w = C.map(q => q === ' ' ? 9 : q === '♥' ? 24 : q === '★' ? 23 : q === '！' ? 10 : g.measureText(q).width / K * (LAT.test(q) ? 1.22 : 1)), all = w.reduce((a, b) => a + b, 0) + gap * (C.length - 1), k = Math.min(1, 165 / all);   /* 放不下時整行等比例縮小，照片裡七個字就比六個字小 */
    const out = [], top = (h - h * k) / 2; let x = (COL - all * k) / 2; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    C.forEach((q, i) => {
      const W = w[i] * k, kind = q === '♥' ? 1 : q === '★' ? 2 : 0; if (q !== ' ') {
        g.clearRect(0, 0, c.width, c.height); g.fillStyle = '#fff';
        if (kind) (kind === 1 ? heart : star)(g, x * K, top * K, W * K, h * k * K);
        else { g.font = F(fs * k); const m = g.measureText(q === '！' ? '!' : q), latin = /[A-Za-z0-9！]/.test(q), sy = latin ? h * k * K / (g.measureText('H').actualBoundingBoxAscent || 1) : 1, a = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent; g.save(); g.translate((x + W / 2) * K, latin ? (top + h * k) * K : (top + h * k / 2) * K + (a - d) / 2); g.scale(LAT.test(q) ? 1.16 : 1, latin ? Math.min(sy, 1.35) * (/[gjpqy]/.test(q) ? .8 : 1) : 1); if (/[gjpqy]/.test(q)) g.translate(0, -d * .9); g.lineJoin = 'miter'; g.miterLimit = 3; g.strokeStyle = '#fff'; g.lineWidth = (latin ? 1.9 : .7) * k * K; /* 照片裡英文筆畫約 6–8 顆燈粗，比一般粗體更粗 */ const z = q === '！' ? '!' : q; g.fillText(z, 0, 0); g.strokeText(z, 0, 0); g.restore() }
        const I = g.getImageData(0, 0, c.width, c.height).data, c0 = Math.max(0, Math.floor(x - 2)), c1 = Math.min(COL, Math.ceil(x + W + 2));
        for (let r = 0; r < UP + DN; r++) for (let u = c0; u < c1; u++) { const y0 = Math.round((rowY(r) - .5) * VP * K); let v = 0, n = 0; for (let j = y0; j < y0 + 9 && j < c.height; j += 2) for (let e = 0; e < K; e += 2) { v += I[(j * c.width + u * K + e) * 4 + 3]; n++ } v /= n * 255; if (v > .3) out.push([u, r, Math.min(1, .35 + v * .75), kind, (u - x) / W, rowY(r) / ROWS]) }
      } x += (w[i] * k) + gap * k
    }); return out
  }
  function draw() {
    const g = cv.getContext('2d'), D = dots(), X = u => (u + .5) * CW / COL, Y = r => (rowY(r) + PAD) * VP * PX; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, CW, CH);
    /* 燈幕後面是暗的玻璃，上下邊淡出 */
    const q = g.createLinearGradient(0, 0, 0, CH); q.addColorStop(0, 'rgba(5,9,13,0)'); q.addColorStop(.1, 'rgba(5,9,13,.8)'); q.addColorStop(.9, 'rgba(5,9,13,.8)'); q.addColorStop(1, 'rgba(5,9,13,0)'); g.fillStyle = q; g.fillRect(0, 0, CW, CH);
    const C = [['150,158,255', '242,242,255'], ['235,20,60', '255,96,84'], ['255,150,30', '255,214,110']];
    const spr = C.map(([a, b]) => { const c = document.createElement('canvas'); c.width = c.height = 40; const e = c.getContext('2d'), n = e.createRadialGradient(20, 20, 0, 20, 20, 20); n.addColorStop(0, `rgba(${b},1)`); n.addColorStop(.2, `rgba(${b},1)`); n.addColorStop(.34, `rgba(${a},.55)`); n.addColorStop(.6, `rgba(${a},.16)`); n.addColorStop(1, `rgba(${a},0)`); e.fillStyle = n; e.fillRect(0, 0, 40, 40); return c }), S = PX * 2.5;
    for (const [u, r, v, k, fx, fy] of D) { g.globalAlpha = v; g.drawImage(spr[k === 1 && Math.hypot(fx - .24, (fy - .24) * .9) < .075 ? 0 : k], X(u) - S / 2, Y(r) - S / 2, S, S) }
    /* 窗框在燈前面：直的每 7 顆一根，橫的在樓板上下與窗中間 */
    g.globalAlpha = 1; g.fillStyle = 'rgba(112,122,124,.62)'; for (let i = 0; i <= 25; i++) g.fillRect(i * 7 * CW / COL - 1.5, CH * .06, 3, CH * .88);
    for (const r of [1, 7.4, UP + .1, UP + GAP - .1, ROWS - 3.4]) { g.fillStyle = 'rgba(150,160,160,.6)'; g.fillRect(0, (r + PAD) * VP * PX - 2, CW, 4) } if (tex) tex.needsUpdate = true
  }
  function build() {
    tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
    mat = new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }); mat.color.setScalar(1.75); mat.__lin = 1;   /* 遠看時燈和燈之間的暗處會平均進來，調亮才像照片 */ grp = new T.Group(); grp.visible = false;
    FACES.forEach(f => {
      const q = 'NESW'.indexOf(f), K = TPELM.kit(25.03367, 121.56481, 1.2 + 90 * q), p = (s, y) => K.W(wall(y), y, s * HALF);   /* 站在外面看，左手邊是 v 正向 */
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...p(1, Y0), ...p(-1, Y0), ...p(-1, Y0 + H), ...p(1, Y0 + H)], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); grp.add(new T.Mesh(g, mat))
    }); S.add(grp)
  }

  /* ---- 什麼時候亮 ---- 官方到 22 點；夜景只有 18–21、21–24、0–6 三段，和塔身彩燈一樣只算第一段。101 還沒蓋好的年份不亮 */
  const b101 = YRS.list.find(b => b.n === '台北 101'), built = () => YRS.st.Y === null || !b101 || YRS.stage(b101, YRS.st.Y)[0] === 2;
  /* 時間軸（歷史頁與 3D 頁的時間軸模式）：看時間軸的年份；光影只有上午、黃昏、夜間，夜間就亮 */
  const okTL = () => !b101 || YRS.stage(b101, TL.year())[0] === 2;
  const lit = () => on && night && (TL.on ? okTL() : NP.cur() === 0 && built());
  function sync() { const v = lit(); if (grp && grp.visible !== v) { grp.visible = v; ui() } }
  $('v-night').addEventListener('click', sync); NP.reg(sync);

  function set(s) {
    const r = check(s); if (r.err) return false; text = r.t; on = true; if (!grp) build(); draw(); sync(); ui();
    /* 網路字型依用到的字分批下載，載到再重畫一次 */
    if (document.fonts && document.fonts.load) { const t = text; document.fonts.load('900 100px "Noto Sans TC"', t).then(() => { if (on && text === t) draw() }).catch(() => { }) } return true
  }
  function off() { on = false; sync(); ui() }

  /* ---- 看點燈的位置：市政府前上空，離得夠遠讓整行字放得進畫面 ---- */
  const VK = TPELM.kit(25.03367, 121.56481, 1.2);
  Object.defineProperty(V, 'lt', { enumerable: true, get() { const d = 25 + Math.max(150, 40 / Math.min(1.2, view.clientWidth / view.clientHeight || 1) * 1.55); return { p: VK.W(d, 236, d * .16), t: VK.W(24, 247, 0) } } });
  const NOTYET = '101 在 2004 年底才蓋好，請先把年代拉到 2005 年以後';
  function flyTL() {
    if (!okTL()) { __share.toast(NOTYET); return } if (TLSUN.k !== 'night') TL.light('night'); const w = V.lt; TL.st.view = '';
    TL.st.cam = { t0: performance.now(), p0: cam.position.clone(), g0: ctl.target.clone(), p1: new T.Vector3(...w.p), g1: new T.Vector3(...w.t), ms: 2200 }; TL.flags(); sync()
  }
  function fly() {
    if (TL.on) return flyTL();
    if (SUNSET.state.on) SUNSET.exit(); if (MOON.state.on) MOON.exit(); if (MYHOME.state.on) MYHOME.exit(); FIND.leave(); if (MODE !== 'full') setMode('full'); tab('ext');
    if (!built()) YRS.set(YRS.NOW); if (!night) $('v-night').click(); if (NP.cur() !== 0) document.querySelector('#npr [data-np="0"]').click();
    CITYNEAR.load(true).catch(() => __share.toast('台北市區的建物沒載到，請檢查網路')); go('lt'); sync()
  }

  /* ---- 面板 ---- */
  const p = document.createElement('form'); p.id = 'ltp'; p.hidden = true; p.noValidate = true;
  p.innerHTML = '<div class="lt-hd"><b>台北 101 點燈</b><button type="button" id="lt-x" aria-label="關閉">✕</button></div><div class="lt-r"><input id="lt-q" type="text" enterkeyhint="go" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="例如 I♥TPE" aria-label="點燈文字" aria-describedby="lt-m"><span id="lt-n"></span></div><div class="lt-c"><button type="button" data-c="♥" aria-label="加入愛心">♥</button><button type="button" data-c="★" aria-label="加入星星">★</button><button type="button" data-c="！" aria-label="加入驚嘆號">！</button><button type="button" id="lt-off">熄燈</button><button type="submit" id="lt-go">點燈</button></div><p id="lt-m" role="status"></p><small>照 101 官方點燈規則：最多 7 個字元，不能選顏色，亮在 59、60 樓北面，18–22 點。請勿輸入品牌、政治、宗教或不雅內容。此為模擬畫面。</small>';
  view.appendChild(p); const inp = $('lt-q'); let ime = false; try { inp.value = localStorage.getItem(LS) || '' } catch (_) { }
  function ui() {
    for (const b of [$('v-light'), $('tl-l101')]) if (b) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) } $('lt-off').hidden = !on; if (ime) return; const r = check(inp.value), bad = r.err && inp.value; $('lt-n').textContent = `${inp.value ? r.n : 0}/${MAX}`; $('lt-go').disabled = !!r.err; p.classList.toggle('bad', !!bad);
    inp.setAttribute('aria-invalid', !!bad); $('lt-m').textContent = bad ? r.err : on && !lit() ? '現在的時段或年份沒有亮燈，按「點燈」會切到夜間' : ''
  }
  const open = o => { p.hidden = !o; document.body.classList.toggle('lts', o); ui() };
  inp.addEventListener('compositionstart', () => { ime = true }); inp.addEventListener('compositionend', () => { ime = false; ui() }); inp.addEventListener('input', ui);
  p.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); e.stopPropagation() });
  p.addEventListener('submit', e => { e.preventDefault(); if (ime || !set(inp.value)) { ui(); return } inp.value = text; inp.blur(); try { localStorage.setItem(LS, text) } catch (_) { } fly(); ui() });
  p.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'lt-x') open(false); else if (b.id === 'lt-off') off(); else if (b.dataset.c) { const a = inp.selectionStart, z = inp.selectionEnd; inp.setRangeText(b.dataset.c, a == null ? inp.value.length : a, z == null ? inp.value.length : z, 'end'); ui() } });
  /* 時間軸裡 101 還沒蓋好的年代不開面板，和煙火鈕一樣用提示說明 */
  const ask = () => { closeTogM(); if (TL.on) { if (!okTL()) { __share.toast(NOTYET); return } } else if (YRS.open) YRS.open(false); open(true) };
  $('v-light').addEventListener('click', ask);
  $('v-yr').addEventListener('click', () => open(false)); $('v-find').addEventListener('click', () => open(false));
  let wasTL = TL.on; setInterval(() => { if (!document.hidden) sync(); if (wasTL !== TL.on) { wasTL = TL.on; if (!p.hidden) open(false) } }, 300);   /* 年份、賞月等模式切換後跟著亮或熄 */
  ui();
  /* 分享連結：restore 收到的字是別人給的，一樣要過檢查；只顯示，不蓋掉看的人自己存的字 */
  return { set, off, open, ask, okTL, check, code: () => on ? text : '', restore: s => { if (set(s)) { inp.value = text; ui() } }, get lit() { return lit() } }
})();
