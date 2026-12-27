/* ---------- 街道、河溪名稱（Sean 2026/12/26：「附近的街道也學google map註明」「河溪、路街這類平面的就學google map顯示名稱」） ----------
   照 Google 地圖的做法：路名順著路的方向寫在路面上，大路字大、遠一點就看得到，巷弄拉近才出現；同名的路隔一段再寫一次，字彼此不重疊。
   路面被樓擋住的地方不寫（Sean：後方標籤別穿透前方的建築）。河名平貼水面，橋和快速道路寫在橋面上。
   資料 data/streetnames.js（雄鋒周邊 1 公里，巷弄的路面也在這裡畫）、data/streetnames-far.js（河溪，萬華、板橋新埔、中和、101 周邊的路名） */
const STN = (() => {
  const D = STNAME, FAR = [620, 1050, 1800, 9000, 1600], FS = [11, 12, 13.5, 15, 12], RW = [5, 9, 28];   /* 0 巷弄、1 街、2 大路和橋、3 大河、4 小溪 */
  /* 還沒畫的巷弄路面：高度在人行道（.14）之下 */
  {
    const m = new T.MeshStandardMaterial({ color: 0x6a6d71, roughness: 1 }); dimN(m, .42); const g = new T.BufferGeometry(), p = STSIDE.flat(D.A, .055, 2), n = new Float32Array(p.length); for (let i = 1; i < n.length; i += 3) n[i] = 1;
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); m.side = T.DoubleSide; const o = new T.Mesh(g, m); o.receiveShadow = true; S.add(o);
    /* 巷口接到大路：圖資的人行道把這幾條巷子切斷了，補上路面（475 巷、441 巷、441 巷 2 弄、長江路三段 1 巷；寬度為推估） */
    for (const [w, ...q] of [[5, [-116, 64], [-111.8, 66.1]], [5, [-160, 116], [-155.2, 119.7]], [5, [-133.5, -18], [-135.2, -23.4]], [5, [-143, -69], [-126, -75.4]]]) ribbon(q.map(([x, z]) => [x, 0, z]), w, m, 0, () => .146)
  }
  /* 每條路每隔一段取一個可寫字的位置：{r 路, t 沿路距離, x, z, ux, uz} */
  const mk = (n, c, a, w, g) => { const p = [], s = [0]; for (const v of a) { p.push(v); const k = p.length - 1; if (k) s.push(s[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])) } return { n, c, p, s, L: s[s.length - 1], w, g } }, xz = (q, y = .4) => { const a = []; for (let i = 2; i + 1 < q.length; i += 2) a.push([q[i], q[i + 1], y]); return a };
  const R = D.N.map(q => mk(q[0], q[1], xz(q), RW[q[1]]));
  /* 其他區域：街道靠近才畫，路名跟著同一個範圍（g） */
  for (const A of STNFAR.R) { const g = A.c ? () => Math.hypot(cam.position.x - A.c[0], cam.position.z - A.c[1]) < A.c[2] : () => CITYNEAR.on && cam.position.x > 4200; for (const q of A.N) R.push(mk(q[0], q[1], xz(q), RW[q[1]], g)) }
  /* 高架與橋：名稱寫在橋面高度 */
  {
    const add = (n, a, g, w = 8) => { if (a.length > 1) R.push(mk(n, 2, a, w, g)) }, el = (r, f) => r.p.filter(f).map(q => [q[0], q[2], SURF(q[1]) + .3]);
    for (const r of ROADS) if (r.name === '文化路') add('華江橋', el(r, q => q[1] > 9), null, 13); else if (r.name === '華翠大橋' || r.name === '環河快速道路') add(r.name, el(r, q => q[1] > 3), null, 12); else if (r.name === '台64') { const d = q => q[2] < -330 && q[2] > -1250; add('重翠大橋', el(r, d)); add('台64 快速道路', el(r, q => q[2] >= -330)); add('台64 快速道路', el(r, q => q[2] <= -1250)) }
    /* 江翠北側超出 1 公里的平面道路（華江一路西段、長江路一段等） */
    for (const r of ROADS) if (/[路街巷段]$/.test(r.name) && r.name !== '文化路') { const b = r.p.filter(q => q[1] < .5 && Math.hypot(q[0] + 60, q[2] - 230) > 985); if (b.length > 8) R.push(mk(r.name, 2, b.map(q => [q[0], q[2], .4]), 22)) }
    for (const [E, i] of [[CITYWH.E, 0], [CITYZH.E, 2]]) { const c = STNFAR.R[i].c, g = () => Math.hypot(cam.position.x - c[0], cam.position.z - c[1]) < c[2]; for (const e of E) { const a = []; for (let k = 1; k + 1 < e.length; k += 2) a.push([e[k], e[k + 1], 10]); add(/八里新店/.test(e[0]) ? '台64 快速道路' : e[0], a, g) } }
  }
  /* 圖資沒有名稱的兩條巷：名稱沿用原本的標籤，方向取最近的一條標線 */
  for (const [n, x, z] of CITYGQ.L) if (/巷$/.test(n)) { let b = null, m = 40; for (const q of CITYGQ.M) for (let i = 1; i + 3 < q.length; i += 2) { const dx = q[i + 2] - q[i], dz = q[i + 3] - q[i + 1], t = Math.max(0, Math.min(1, ((x - q[i]) * dx + (z - q[i + 1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(q[i] + dx * t - x, q[i + 1] + dz * t - z); if (d < m) { m = d; b = q } } if (b) R.push(mk(n, 0, xz([0, 0, ...b.slice(1)]), RW[0])) }
  for (const q of STNFAR.W) R.push(mk(q[0], q[1] >= 40 ? 3 : 4, xz(q, .5), q[1]));
  const at = (r, t) => { t = Math.max(0, Math.min(r.L, t)); let i = 1; while (i < r.s.length - 1 && r.s[i] < t) i++; const a = r.p[i - 1], b = r.p[i], l = r.s[i] - r.s[i - 1] || 1, k = (t - r.s[i - 1]) / l; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] };
  const C = []; for (const r of R) { const n = Math.max(1, Math.round(r.L / [32, 45, 45, 160, 70][r.c])); for (let i = 0; i < n; i++) { const t = r.L * (i + .5) / n, [x, z, y] = at(r, t); C.push({ r, t, x, z, y }) } }
  /* 河名避開橋下 */
  { const B = R.filter(r => r.c === 2 && r.p[0][2] > 2), ok = c => c.r.c < 3 || !B.some(r => { for (let t = 0; t <= r.L; t += 40) { const p = at(r, t); if (Math.hypot(p[0] - c.x, p[1] - c.z) < (c.r.c === 3 ? 90 : 25)) return true } return false }); for (let i = C.length; i--;) if (!ok(C[i])) C.splice(i, 1) }
  const v = new T.Vector3(), pool = []; let on = true, act = [], n = 0, w = 0, h = 0, key = '';
  try { on = localStorage.getItem('qiaolian-stn') !== '0' } catch (_) { }
  const pr = (x, z, y = .4) => { v.set(x, y, z).project(cam); return v.z < 1 ? [(v.x * .5 + .5) * w, (-v.y * .5 + .5) * h] : null };
  const wid = r => r.W || (r.W = [...r.n].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? r.c > 2 ? 1.22 : 1.05 : .62), 0) * FS[r.c] + 4);
  /* 這個位置寫得下嗎：字有多長就取多長的一段路，兩端投影到畫面，路要夠長、夠直、夠寬 */
  function fit(c) {
    const r = c.r, W = wid(r), a = pr(c.x, c.z, c.y); if (!a || a[0] < 0 || a[0] > w || a[1] < 0 || a[1] > h) return null;
    const p = pr(...at(r, c.t - 5)), q = pr(...at(r, c.t + 5)); if (!p || !q) return null; const s = Math.hypot(q[0] - p[0], q[1] - p[1]) / 10; if (s < .05) return null;
    const m = W / s / 2; if (m > r.L / 2 + 6 || c.t - m < -8 || c.t + m > r.L + 8) return null; const e = at(r, c.t - m), f = at(r, c.t + m), E = pr(...e), F = pr(...f); if (!E || !F) return null;
    let dx = F[0] - E[0], dy = F[1] - E[1]; const l = Math.hypot(dx, dy) || 1; if (Math.abs((a[0] - E[0]) * dy - (a[1] - E[1]) * dx) / l > (r.c > 2 ? 16 : 7)) return null;   /* 太彎 */
    const lx = -(f[1] - e[1]), lz = f[0] - e[0], ll = Math.hypot(lx, lz) || 1, o = pr(c.x + lx / ll * r.w, c.z + lz / ll * r.w, c.y); if (!o || Math.abs((o[0] - a[0]) * dy - (o[1] - a[1]) * dx) / l < FS[r.c] * [.55, .5, .4, .55, .35][r.c]) return null;   /* 路在畫面上太扁 */
    c.e = e; c.f = f; return { x: (E[0] + F[0] + 2 * a[0]) / 4, y: (E[1] + F[1] + 2 * a[1]) / 4, a: Math.atan2(dy, dx), W }
  }
  const OD = [0, 1, 2, 4, 3];   /* 先放河，再放大路、街、巷弄 */
  const pts = (g, H) => { const k = Math.max(2, Math.ceil(g.W / (H * 1.1))), o = []; for (let i = 0; i <= k; i++) { const s = (i / k - .5) * g.W; o.push([g.x + Math.cos(g.a) * s, g.y + Math.sin(g.a) * s]) } return o };
  function choose() {
    const P = cam.position, I = C.filter(c => { const d = Math.hypot(P.x - c.x, P.y - c.y, P.z - c.z); c.d = d; return d < FAR[c.r.c] && (!c.r.g || c.r.g()) }), was = new Set(act), put = [], rect = [];
    for (const l of L) if (l.d.style.display !== 'none' && l.W && !l.room) { const x = l.sx + l.dx - l.W / 2, y = l.sy - l.gap - (l.H || 20); rect.push([x, y, x + l.W, y + (l.H || 20)]) }
    if (UIR) for (const p of UIR) rect.push(p);   /* 按鈕、控制列底下不寫 */
    I.sort((a, b) => was.has(b) - was.has(a) || OD[b.r.c] - OD[a.r.c] || a.d - b.d); act = []; let test = 0, riv = 0; const cap = w < 620 ? 16 : 28, sep = w < 620 ? 210 : 280;
    for (const c of I) {
      if (act.length >= cap || test > 90) break; const big = c.r.c > 2; if (big && riv >= (w < 620 ? 4 : 7)) continue; const g = fit(c); if (!g) continue; if (put.some(q => q.n === c.r.n && Math.hypot(q.g.x - g.x, q.g.y - g.y) < sep * (big ? 1.6 : 1))) continue;
      if (big && put.some(q => q.big && Math.hypot(q.g.x - g.x, q.g.y - g.y) < 150)) continue;   /* 匯流處不擠在一起 */
      const H = FS[c.r.c] + 3, q = pts(g, H); if (q.some(([x, y]) => x < 4 || x > w - 4 || rect.some(b => x > b[0] - 5 && x < b[2] + 5 && y > b[1] - 6 && y < b[3] + 6)) || put.some(o => o.q.some(([a, b]) => q.some(([x, y]) => Math.hypot(a - x, b - y) < H + 3)))) continue;
      if (P.y < 3 && c.d < 12) continue; test++; if ([[c.x, c.z, c.y], c.e, c.f].some(([x, z, y]) => FIND.hidden(P.x, P.y, P.z, x, y + .6, z, 1))) continue; if (big) riv++;
      put.push({ n: c.r.n, g, q, big }); act.push(c)
    }
    act.forEach((c, i) => { let d = pool[i]; if (!d) { d = document.createElement('div'); hud.appendChild(d); pool.push(d) } c.el = d; if (d.t !== c.r.n) { d.textContent = d.t = c.r.n; d.className = 'stn s' + c.r.c } }); for (let i = act.length; i < pool.length; i++) pool[i].style.display = 'none'
  }
  function tick() {
    const off = !on || hud.style.display === 'none' || /\b(dh|m1|m2)\b/.test(hud.className) || typeof FIND === 'undefined' || !FIND.hidden || cam.position.y > 6000;
    if (off) { if (act.length) { act = []; key = ''; pool.forEach(d => d.style.display = 'none') } return }
    w = view.clientWidth; h = view.clientHeight; const p = cam.position, q = cam.quaternion, k = [p.x.toFixed(1), p.y.toFixed(1), p.z.toFixed(1), q.x.toFixed(3), q.y.toFixed(3), q.z.toFixed(3), cam.fov.toFixed(1), w, h].join(), mv = k !== key;
    if (++n % 15 === 0 && (mv || tick.k !== k || n % 90 === 0)) { choose(); tick.k = k } else if (!mv) return; key = k;
    for (const c of act) {
      const g = fit(c); if (!g) { c.el.style.display = 'none'; continue }   /* 角度：字頭朝上；接近垂直時維持原方向，不來回翻 */
      let a = g.a; while (a > Math.PI / 2 + (c.up ? .12 : 0)) a -= Math.PI; while (a <= -Math.PI / 2 - (c.up ? .12 : 0)) a += Math.PI; c.up = 1; c.g = g; c.el.style.display = ''; c.el.style.transform = `translate(${g.x.toFixed(1)}px,${g.y.toFixed(1)}px) translate(-50%,-50%) rotate(${a.toFixed(3)}rad)`
    }
  }
  /* 點路名＝飛到那裡（任何標籤都能點擊後抵達） */
  const hit = (x, y) => { let m = 12, r = null; for (const c of act) if (c.g && c.el.style.display !== 'none') for (const [a, b] of pts(c.g, 14)) { const d = Math.hypot(a - x, b - y); if (d < m) { m = d; r = c } } return r };
  const inside = (n, x, z) => R.some(r => (r.n.startsWith(n) || n.endsWith(r.n)) && (() => { for (let t = 0; t <= r.L; t += 40) { const p = at(r, t); if (Math.hypot(p[0] - x, p[1] - z) < (r.c > 1 ? 400 : 200)) return true } return false })());
  const b = document.getElementById('v-stn'), ui = () => { b.textContent = '🛣 路名、河名：' + (on ? '顯示' : '隱藏'); b.classList.toggle('on', on) }; ui();
  b.addEventListener('click', () => { on = !on; try { localStorage.setItem('qiaolian-stn', on ? '1' : '0') } catch (_) { } ui() });
  /* 原本浮在空中的路名、河名標籤改用平面上的字 */
  for (const l of L) if (/\bwater\b/.test(l.d.className) || l.d.classList.contains('road') && inside(l.d.textContent.trim(), l.p.x, l.p.z)) l.rn = 1;
  return { tick, hit, C, fit, R, at, get on() { return on }, get list() { return act.map(c => c.r.n) } }
})();
