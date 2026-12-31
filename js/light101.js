/* ---------- 101 點燈：自己輸入文字（Sean 2026/12/31：「可在101上點燈，可自由輸入文字(依101官方限制)」） ----------
   規則照台北 101 官網 2026 耶誕點燈活動頁（taipei-101.com.tw/tw/campaign/2026xmaslight）：
   59、60 樓的燈幕、只有面向市政府的北面、中英文 7 個字元以內（含空格與符號）、符號只收 ♥ ★ ！、只有白字、18:00–22:00。
   官網沒寫能不能用數字，這裡先收。內容審核（品牌、政治、宗教、不雅）網頁做不到，寫在輸入框下方提醒。
   推估處：燈幕寬度照模型牆面、字的大小與中間窗框的寬度為目測；官方是輪播，這裡固定顯示 */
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

  /* ---- 燈幕 ---- 59、60 樓在第五節最下面兩層（一節 8 層、33.6 m，第一節從 27 樓、118 m 起） */
  const Y0 = 118 + 4 * 33.6 + .7, H = 7.8, HALF = 18.6, wall = y => 23.2 + 3.7 * (y - 252.4) / 32.6 + .45;
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 432; let tex = null;
  function draw() {
    const g = cv.getContext('2d'), W = cv.width, h = cv.height, C = [...text]; g.clearRect(0, 0, W, h); g.fillStyle = 'rgba(4,7,10,.86)'; g.fillRect(0, 0, W, h);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    /* 每個字先量實際寬度，整行放不下才一起壓窄 */
    const S = h * .82, gap = S * .08; g.font = `700 ${S}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`;
    const w = C.map(c => c === ' ' ? S * .45 : g.measureText(c).width), all = w.reduce((a, b) => a + b, 0) + gap * (C.length - 1), k = Math.min(1, W * .96 / all); let x = W / 2 - all * k / 2;
    C.forEach((c, i) => { g.save(); g.translate(x + w[i] * k / 2, h * .515); g.scale(k, 1); g.fillText(c, 0, 0); g.restore(); x += (w[i] + gap) * k });
    /* 兩層樓之間的窗框，把字從中間隔開（官網有說明） */
    g.fillStyle = '#070b0e'; g.fillRect(0, h * .485, W, h * .03); if (tex) tex.needsUpdate = true
  }
  function build() {
    tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
    mat = new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }); mat.__lin = 1; grp = new T.Group(); grp.visible = false;
    FACES.forEach(f => {
      const q = 'NESW'.indexOf(f), K = TPELM.kit(25.03367, 121.56481, 1.2 + 90 * q), p = (s, y) => K.W(wall(y), y, s * HALF);   /* 站在外面看，左手邊是 v 正向 */
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...p(1, Y0), ...p(-1, Y0), ...p(-1, Y0 + H), ...p(1, Y0 + H)], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); grp.add(new T.Mesh(g, mat))
    }); S.add(grp)
  }

  /* ---- 什麼時候亮 ---- 官方到 22 點；夜景只有 18–21、21–24、0–6 三段，和塔身彩燈一樣只算第一段。101 還沒蓋好的年份不亮 */
  const b101 = YRS.list.find(b => b.n === '台北 101'), built = () => YRS.st.Y === null || !b101 || YRS.stage(b101, YRS.st.Y)[0] === 2;
  const lit = () => on && night && NP.cur() === 0 && !TL.on && built();
  function sync() { const v = lit(); if (grp && grp.visible !== v) { grp.visible = v; ui() } }
  $('v-night').addEventListener('click', sync); NP.reg(sync);

  function set(s) {
    const r = check(s); if (r.err) return false; text = r.t; on = true; if (!grp) build(); draw(); sync(); ui();
    /* 網路字型依用到的字分批下載，載到再重畫一次 */
    if (document.fonts && document.fonts.load) { const t = text; document.fonts.load('700 100px "Noto Sans TC"', t).then(() => { if (on && text === t) draw() }).catch(() => { }) } return true
  }
  function off() { on = false; sync(); ui() }

  /* ---- 看點燈的位置：市政府前上空，離得夠遠讓整行字放得進畫面 ---- */
  const VK = TPELM.kit(25.03367, 121.56481, 1.2);
  Object.defineProperty(V, 'lt', { enumerable: true, get() { const d = 25 + Math.max(150, 40 / Math.min(1.2, view.clientWidth / view.clientHeight || 1) * 1.55); return { p: VK.W(d, 236, d * .16), t: VK.W(24, 247, 0) } } });
  function fly() {
    if (SUNSET.state.on) SUNSET.exit(); if (MOON.state.on) MOON.exit(); if (MYHOME.state.on) MYHOME.exit(); FIND.leave(); if (MODE !== 'full') setMode('full'); tab('ext');
    if (!built()) YRS.set(YRS.NOW); if (!night) $('v-night').click(); if (NP.cur() !== 0) document.querySelector('#npr [data-np="0"]').click();
    CITYNEAR.load().catch(() => __share.toast('台北市區的建物沒載到，請檢查網路')); go('lt'); sync()
  }

  /* ---- 面板 ---- */
  const p = document.createElement('form'); p.id = 'ltp'; p.hidden = true; p.noValidate = true;
  p.innerHTML = '<div class="lt-hd"><b>台北 101 點燈</b><button type="button" id="lt-x" aria-label="關閉">✕</button></div><div class="lt-r"><input id="lt-q" type="text" enterkeyhint="go" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="例如 新年快樂！" aria-label="點燈文字" aria-describedby="lt-m"><span id="lt-n"></span></div><div class="lt-c"><button type="button" data-c="♥" aria-label="加入愛心">♥</button><button type="button" data-c="★" aria-label="加入星星">★</button><button type="button" data-c="！" aria-label="加入驚嘆號">！</button><button type="button" id="lt-off">熄燈</button><button type="submit" id="lt-go">點燈</button></div><p id="lt-m" role="status"></p><small>照 101 官方點燈規則：最多 7 個字元，只有白字，亮在 59、60 樓北面，18–22 點。請勿輸入品牌、政治、宗教或不雅內容。此為模擬畫面。</small>';
  view.appendChild(p); const inp = $('lt-q'); let ime = false; try { inp.value = localStorage.getItem(LS) || '' } catch (_) { }
  function ui() {
    $('v-light').classList.toggle('on', on); $('lt-off').hidden = !on; if (ime) return; const r = check(inp.value), bad = r.err && inp.value; $('lt-n').textContent = `${inp.value ? r.n : 0}/${MAX}`; $('lt-go').disabled = !!r.err; p.classList.toggle('bad', !!bad);
    inp.setAttribute('aria-invalid', !!bad); $('lt-m').textContent = bad ? r.err : on && !lit() ? '現在的時段或年份沒有亮燈，按「點燈」會切到 18–21 點夜景' : ''
  }
  const open = o => { p.hidden = !o; document.body.classList.toggle('lts', o); ui() };
  inp.addEventListener('compositionstart', () => { ime = true }); inp.addEventListener('compositionend', () => { ime = false; ui() }); inp.addEventListener('input', ui);
  p.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); e.stopPropagation() });
  p.addEventListener('submit', e => { e.preventDefault(); if (ime || !set(inp.value)) { ui(); return } inp.value = text; inp.blur(); try { localStorage.setItem(LS, text) } catch (_) { } fly(); ui() });
  p.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'lt-x') open(false); else if (b.id === 'lt-off') off(); else if (b.dataset.c) { const a = inp.selectionStart, z = inp.selectionEnd; inp.setRangeText(b.dataset.c, a == null ? inp.value.length : a, z == null ? inp.value.length : z, 'end'); ui() } });
  $('v-light').addEventListener('click', () => { closeTogM(); if (YRS.open) YRS.open(false); open(true) });
  $('v-yr').addEventListener('click', () => open(false)); $('v-find').addEventListener('click', () => open(false));
  setInterval(() => { if (!TL.on && !document.hidden) sync(); if (!p.hidden && TL.on) open(false) }, 300);   /* 年份、賞月等模式切換後跟著亮或熄 */
  ui();
  /* 分享連結：restore 收到的字是別人給的，一樣要過檢查；只顯示，不蓋掉看的人自己存的字 */
  return { set, off, open, check, code: () => on ? text : '', restore: s => { if (set(s)) { inp.value = text; ui() } }, get lit() { return lit() } }
})();
