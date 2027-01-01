/* ---------- 空拍機小地圖（Sean 2027/1/1：「有些地面的地標過於稀少，是否加個小地圖？」） ----------
   飛行時在升降鈕上方（橫拿在它左邊），正北朝上，黃色箭頭是自己和機頭方向；點一下放大，再點一下收起。只有 3D 頁有，歷史場景的街道不同，不顯示。
   底圖 img/minimap.png 是從今天的 3D 場景正上方拍下來、只留河、綠地、道路三種顏色的圖：x −3000～10500、z −5000～3500，一格 6 m。飛出這個範圍就收起來。
   路或河改了要重拍，並把 IMG 後面的編號加 1，看過的人才會拿到新圖。
   計時賽標出還沒穿過的光圈；送貨賽不標目的地，按提示的那幾秒才標。由 js/drone.js 的 hud() 約每 0.15 秒叫一次 draw() */
const DMAP = (() => {
  const IMG = 'img/minimap.png?v=1', X0 = -3000, Z0 = -5000, X1 = 10500, Z1 = 3500, M = 6, SMALL = 9, BIG = 12;   /* 公尺／畫面點：小圖、放大 */
  /* 名稱、x、z；放不下時前面的優先。和送貨點同一處的名稱要跟 js/drone-game.js 的 SPOT 一樣，才藏得起來 */
  const L = [['僑蓮雄鋒', 20, 42], ['台北 101', 8894, 69], ['總統府', 3564, -634], ['北門', 3452, -1480], ['中正紀念堂', 4557, -39], ['台北車站', 4071, -1504], ['艋舺龍山寺', 2343, -290], ['自由廣場', 4245, -208], ['大稻埕碼頭', 3096, -2462], ['國立歷史博物館', 3479, 345], ['剝皮寮', 2580, -262], ['西本願寺廣場', 3048, -646], ['國語實小司令台', 3431, 427], ['大安森林公園', 5957, 400], ['國父紀念館', 8437, -638], ['大巨蛋', 8366, -900], ['小巨蛋', 7413, -1827], ['西門町', 2880, -1000], ['東門', 4138, -527], ['小南門', 3170, -291], ['二二八公園', 3878, -831], ['植物園', 3315, 226], ['華山文創', 5312, -1092], ['青年公園', 2886, 1239], ['新巨蛋', -742, 1210], ['板橋車站', -1287, 2223], ['仁愛圓環', 7372, -398], ['中興橋', 1819, -1490], ['忠孝橋', 2442, -1967], ['華江橋', 800, -171], ['華翠大橋', 781, 840]];
  const W = [['淡水河', 2400, -2150], ['大漢溪', -1310, -680], ['新店溪', 850, 250]];
  const el = document.createElement('button'); el.type = 'button'; el.id = 'dmap'; el.hidden = true; el.innerHTML = '<canvas></canvas><span></span>'; const cv = el.firstChild, g = cv.getContext('2d'), cap = el.lastChild;
  document.getElementById('drn-f').appendChild(el); let big = false, img = null, ok = false;
  const size = o => { big = o; el.classList.toggle('big', o); document.body.classList.toggle('dmapbig', o); el.setAttribute('aria-expanded', o); el.setAttribute('aria-label', o ? '收起地圖' : '小地圖，點一下放大'); last = null };
  let last = null; size(false);
  el.addEventListener('click', e => { e.currentTarget.blur(); size(!big); DRONE.look() });
  const open = id => { const e = document.getElementById(id); return !!e && !e.hidden };
  function hide() { if (!el.hidden) el.hidden = true; document.body.classList.remove('dmapon'); if (big) size(false) }
  /* x、z、機頭方向（正北 0、順時針） */
  function draw(x, z, yaw) {
    const B = document.body.classList; if (typeof TL !== 'undefined' && TL.on || x < X0 || x > X1 || z < Z0 || z > Z1 || B.contains('indoors') || open('findp')) { hide(); return }
    if (!img) { img = new Image(); img.onload = () => { ok = true }; img.onerror = () => { setTimeout(() => { img = null }, 5000) }; img.src = IMG } if (!ok) return;
    if (el.hidden) { el.hidden = false; B.add('dmapon') }
    const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); last = null }
    const mk = typeof DGAME !== 'undefined' ? DGAME.mark : null, key = [x.toFixed(0), z.toFixed(0), yaw.toFixed(2), mk ? [mk.hide, mk.n, mk.pts && mk.pts.length] : ''].join(); if (key === last) return; last = key;
    const s = big ? BIG : SMALL, X = v => w / 2 + (v - x) / s, Y = v => h / 2 + (v - z) / s;
    g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = '#2b333c'; g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(img, X(X0), Y(Z0), img.width * M / s, img.height * M / s);
    /* 光圈與提示的目的地；超出畫面就貼在邊上 */
    if (mk && mk.pts) { g.strokeStyle = 'rgba(255,194,61,.75)'; g.lineWidth = 2; g.beginPath(); mk.pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); g.stroke(); mk.pts.forEach((p, i) => { let a = X(p[0]), b = Y(p[1]); if (!i) { const k = Math.min(1, (w / 2 - 9) / Math.max(1, Math.abs(a - w / 2)), (h / 2 - 9) / Math.max(1, Math.abs(b - h / 2))); a = w / 2 + (a - w / 2) * k; b = h / 2 + (b - h / 2) * k } g.fillStyle = i ? '#fff0c4' : '#ffc23d'; g.strokeStyle = '#14181e'; g.beginPath(); g.arc(a, b, i ? 3 : 6, 0, 7); g.fill(); g.stroke() }) }
    /* 地名：放得下才寫，不疊在一起，也不壓到自己 */
    const f = big ? 13 : 11.5, box = [[w / 2 - 11, h / 2 - 11, w / 2 + 11, h / 2 + 11]]; g.font = `700 ${f}px "Noto Sans TC",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const put = (n, a, b, c, dot) => { const t = g.measureText(n).width / 2 + 2; if (a < 0 || a > w || b < 0 || b > h) return; const A = Math.max(t + 2, Math.min(w - t - 2, a)), y = dot ? b + (b + f + 8 > h ? -f : f) : b, q = [A - t, y - f / 2 - 1, A + t, y + f / 2 + 1]; if (q[1] < 0 || q[3] > h || box.some(o => q[0] < o[2] && q[2] > o[0] && q[1] < o[3] && q[3] > o[1])) return; box.push(q); if (dot) { g.fillStyle = '#fff'; g.beginPath(); g.arc(a, b, 2.4, 0, 7); g.fill() } g.strokeStyle = 'rgba(12,16,22,.9)'; g.lineWidth = 3.5; g.strokeText(n, A, y); g.fillStyle = c; g.fillText(n, A, y) };
    for (const [n, a, b] of L) if (!mk || mk.hide !== n) put(n, X(a), Y(b), '#fff', true); for (const [n, a, b] of W) put(n, X(a), Y(b), '#cfe8ff', false);
    g.save(); g.translate(w / 2, h / 2); g.rotate(yaw); g.fillStyle = '#ffc23d'; g.strokeStyle = '#14181e'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 4.5); g.lineTo(-8, 9); g.closePath(); g.stroke(); g.fill(); g.restore();
    const t = big ? mk && mk.hide ? '目的地不會標在地圖上，看線索找・點一下收起' : '上方是北・點一下收起' : '北'; if (cap.textContent !== t) cap.textContent = t
  }
  return { draw, hide, L, get big() { return big } }
})();
