/* 時間軸的錄影模式（Sean 2026/12/28 第二優先）。由 js/timeline.js 第一次進入時載入。
   TREC：錄影面板、取景框、四條鏡頭路徑、年代字卡。光影在 js/gy-light.js。
   路徑座標以貴陽街／西園路口為原點。鏡頭走弧長參數，中段等速、頭尾各 15% 緩入緩出 */
const TREC = (() => {
  const $ = (t, a = {}, h) => { const e = document.createElement(t); for (const k in a) e.setAttribute(k, a[k]); if (h != null) e.innerHTML = h; return e }, ui = TL.ui, st = TL.st, V = a => new T.Vector3(a[0] + TL.G.OX, a[1], a[2] + TL.G.OZ);
  const s = { open: false, run: false, path: 'C', dur: 12, mask: '9', light: 'am', lab: true, card: 'all', note: false, geo: false, sig: false, t: 0, over: false }, LEAD = 1.6;
  const PN = { A: ['河港飛入', '從淡水河上空往東飛，沿街降到祖師廟前'], B: ['沿街前進', '低空沿貴陽街由西往東，經過青山宮，到祖師廟前'], C: ['淤積縮時', '高空固定鏡頭，年代從 1792 連續走到今天'], D: ['三廟巡禮', '龍山寺、青山宮、祖師廟，依序推近再拉遠'], F: ['自由鏡頭', '自己轉動畫面。點兩下換下一個年代，電腦也可以按 1–6'] };
  /* 年代字卡：[e, 文字]。史實依 Sean 的影片腳本 */
  const CARD = [[0, '1709 · 番薯市街'], [1, '1792 · 一府二鹿三艋舺', '八里坌開港，艋舺躍升全台第三大城'], [2, '1853 · 頂下郊拚'], [2.13, '1860 年代 · 淡水河淤積'], [2.97, '1908 · 市區改正 歡慈市街'], [3.93, '今天 · 貴陽街二段'], [4.06, '{y} · 未來', '依公布時程推估']];

  /* ---------- 面板 ---------- */
  let Q = null;   /* 目前地點的錄影設定 */
  const row = (n, k, o) => `<div class="tr-row ${k}"><span>${n}</span><div>${o.map(([v, t]) => `<button type="button" data-k="${k}" data-x="${v}">${t}</button>`).join('')}</div></div>`;
  const sh = $('div', { id: 'tl-rec', hidden: '' }, `<div class="tr-hd"><b>🎬 錄影模式</b><button type="button" id="tr-x" aria-label="關閉錄影模式">✕</button></div>` + row('鏡頭', 'path', Object.keys(PN).map(k => [k, k === 'F' ? '<b>✋</b>自由' : `<b>${k}</b>${PN[k][0]}`])) + '<p id="tr-d"></p>' + row('長度', 'dur', [[8, '8 秒'], [12, '12 秒'], [15, '15 秒']]) + row('取景框', 'mask', [['9', '9:16 直式'], ['16', '16:9 橫式'], ['0', '不裁切']]) + row('光影', 'light', [['am', '上午 9:00'], ['dusk', '黃昏'], ['night', '夜間']]) + row('字卡', 'card', [['all', '全程顯示'], ['2', '2 秒淡出'], ['0', '不顯示']]) + `<div class="tr-row"><span>顯示</span><div><button type="button" data-t="lab">地名標籤</button><button type="button" data-t="note">示意字樣</button><button type="button" data-t="geo" title="比例尺與指北針">比例尺</button><button type="button" data-t="sig">署名</button></div></div><div class="tr-go"><button type="button" id="tr-play">▶ 開始</button><small>開始後畫面會清空。按 Esc 或點畫面四個角落就退出。</small></div>`);
  const mk = $('div', { id: 'tl-mask', hidden: '' }, '<i></i>'), fr = mk.firstChild, cd = $('div', { id: 'tl-card' }, '<span></span><br><small></small>'), ctx = cd.firstChild, csb = cd.lastChild, nt = $('div', { id: 'tl-rnote', hidden: '' }, '歷史場景為示意，非精確復原'), hint = $('div', { id: 'tl-hint' }, '按 Esc 或點畫面角落退出'), dip = ui.querySelector('#tl-fade');
  const sg = $('div', { id: 'tl-sig', hidden: '' }, '《台北第一街》© sunhome1220'), geo = $('div', { id: 'tl-geo', hidden: '' }, '<svg viewBox="-20 -20 40 40"><g><path d="M0-13 5 4 0 1-5 4Z" fill="#fff"/><text y="16" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">北</text></g></svg><p><i></i><span></span></p>'), ndl = geo.querySelector('g'), bar = geo.querySelector('i'), bt = geo.querySelector('span'); fr.append(cd, nt, geo, sg); ui.prepend(mk); ui.append(sh, hint); for (const c of ['a', 'b', 'c', 'd']) ui.appendChild($('button', { type: 'button', class: 'tl-cn ' + c, tabindex: '-1', 'aria-label': '退出錄影' }));
  const open = $('button', { type: 'button', id: 'tl-go' }, '🎬 錄影'); ui.querySelector('#tl-min').before(open);
  function sync() { sh.querySelectorAll('[data-k]').forEach(b => { const o = String(s[b.dataset.k]) === b.dataset.x; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o) }); sh.querySelectorAll('[data-t]').forEach(b => { b.classList.toggle('on', s[b.dataset.t]); b.setAttribute('aria-pressed', s[b.dataset.t]) }); sh.querySelectorAll('[data-k=dur]').forEach(b => b.disabled = s.path === 'F'); const e = st.e, y = e > 3.97 && e < 4.03 ? '今天' : Math.round(TL.G.year(e)) + ' 年', miss = Q.miss(s.path, e); sh.querySelector('#tr-d').textContent = Q.PN[s.path][1] + (s.path === 'C' ? '。' : `。目前年代：${y}。`) + miss; frame(); nt.hidden = !s.note; geo.hidden = !s.geo; sg.hidden = !s.sig }
  /* 比例尺：以畫面中心注視點的距離換算，遠近不同處只能參考 */
  function geoTick() { if (!s.geo || !st.fr) return; const d = cam.position.distanceTo(ctl.target), px = view.clientHeight / (2 * d * Math.tan(cam.fov * Math.PI / 360)), m = st.fr.w * .24 / px, e = 10 ** Math.floor(Math.log10(m)), n = m / e >= 5 ? 5 * e : m / e >= 2 ? 2 * e : e, t = n + ' 公尺'; bar.style.width = (n * px).toFixed(1) + 'px'; if (bt.textContent !== t) bt.textContent = t; const x = ctl.target.x - cam.position.x, z = ctl.target.z - cam.position.z; ndl.setAttribute('transform', `rotate(${(-Math.atan2(x, -z) * 180 / Math.PI).toFixed(1)})`) }
  /* 取景框：置中、盡量大。st.fr 給標籤用，st.fov 讓框內的視野固定，換裝置構圖才一樣 */
  function frame() {
    if (!s.open && !s.run) { mk.hidden = true; st.fr = null; st.fov = 0; return } const W = view.clientWidth, H = view.clientHeight, a = s.mask === '9' ? 9 / 16 : s.mask === '16' ? 16 / 9 : W / H; let w = W, h = W / a; if (h > H) { h = H; w = H * a }
    st.fr = { x: (W - w) / 2, y: (H - h) / 2, w, h }; const f = a < 1 ? 60 : 45; st.fov = 2 * Math.atan(Math.tan(f * Math.PI / 360) * H / h) * 180 / Math.PI; mk.hidden = false; mk.classList.toggle('no', s.mask === '0'); Object.assign(fr.style, { left: st.fr.x + 'px', top: st.fr.y + 'px', width: w + 'px', height: h + 'px' }); cd.style.fontSize = Math.max(15, Math.min(44, a < 1 ? w * .062 : h * .058)) + 'px'
  }
  function show(o) { if (s.run) stop(); s.open = o; sh.hidden = !o; ui.classList.toggle('recs', o); s.light = TLSUN.k; TL.flags(); sync() }

  /* ---------- 鏡頭路徑：[鏡頭, 注視點] ---------- */
  /* 今天的廟埕前還有店面擋著，鏡頭停高一點 */
  const ZS = () => st.e > 3.7 ? [[222, 15.5, -12.5], [282, 4.5, -15.5]] : [[219, 7.5, -13], [281, 6, -15.5]];
  const SEG = {
    A: () => [[[-1050, 215, -60], [-300, 0, 10]], [[-640, 160, -20], [-150, 0, 8]], [[-380, 104, 12], [-40, 2, 2]], [[-190, 58, 9], [60, 4, -4]], [[-40, 33, 2], [170, 6, -10]], [[90, 20, -7], [262, 6, -14]], [[180, st.e > 3.7 ? 16.5 : 11, -10], [280, 6, -15]], ZS()],
    B: () => { const old = st.e < 2.45, z = old ? GY.zo : GY.zc, y = old ? 4.6 : st.e > 3.7 ? 5.2 : 4.8, o = []; for (let x = -82; x < 190; x += 20) { const q = Math.min(1, Math.max(0, (x - 110) / 80)), tx = x + 46; o.push([[x, y + q * 1.4, z(x)], [tx + (280 - tx) * q, y - .4 + q * .8, z(Math.min(tx, 210)) * (1 - q) - 15 * q]]) } { const z = ZS(); if (st.e > 3.7) for (const k of o) { const u = Math.max(0, (k[0][0] - 120) / 80); k[0][1] += u * u * (3 - 2 * Math.min(1, u)) * 9 } o.push(z) } return o },
    D: () => [[[[-8, 30, 452], [0, 6, 340]], [[-3, 11, 392], [0, 7, 340]]], [[[-98, 11, 5.6], [-36, 5, 11]], [[-49, 4.9, .2], [-35, 5.6, 13]]], [[[176, 19, -10], [281, 5, -15]], st.e > 3.7 ? [[229, 13.5, -13.5], [282, 4.6, -15.6]] : [[230, 7, -14.5], [281, 6.4, -15.6]]]]
  };
  const CAMC = () => st.fr.w < st.fr.h ? [[-395, 300, 350], [-150, 0, -5]] : [[-440, 215, 300], [-70, 0, 18]];
  /* C 的年代進度：在有事件的地方放慢，中間不停頓 */
  const CK = [[0, 1], [.07, 1.02], [.3, 1.96], [.42, 2.12], [.66, 2.95], [.74, 3.08], [.95, 3.98], [1, 4]];
  const pch = (K, t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const S = j => (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]), m = j => { if (j === 0 || j === K.length - 1) return 0; const a = S(j - 1), b = S(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b) }, h = K[i + 1][0] - K[i][0], u = Math.max(0, Math.min(1, (t - K[i][0]) / h)), u2 = u * u, u3 = u2 * u; return K[i][1] * (2 * u3 - 3 * u2 + 1) + m(i) * h * (u3 - 2 * u2 + u) + K[i + 1][1] * (3 * u2 - 2 * u3) + m(i + 1) * h * (u3 - u2) };
  /* 等速、頭尾緩入緩出 */
  const tz = (t, r = .15) => { t = Math.max(0, Math.min(1, t)); const v = 1 / (1 - r); return t < r ? v * t * t / (2 * r) : t > 1 - r ? 1 - v * (1 - t) ** 2 / (2 * r) : v * (t - r / 2) };
  let cur = null; const P = new T.Vector3(), G = new T.Vector3();
  const curve = K => { const c = new T.CatmullRomCurve3(K.map(k => V(k[0])), false, 'centripetal'), g = new T.CatmullRomCurve3(K.map(k => V(k[1])), false, 'centripetal'); c.arcLengthDivisions = 600; return u => { const q = c.getUtoTmapping(u); c.getPoint(q, P); g.getPoint(q, G) } };
  function prep() { const p = s.path; if (p === 'F') return cur = null; if (p === 'C') { const [a, b] = Q.CAMC(); P.copy(V(a)); G.copy(V(b)); return cur = () => { } } if (p === 'D') { const c = Q.SEG.D().map(k => curve(k)); return cur = t => { const n = Math.min(2, Math.floor(t * 3)), q = t * 3 - n, a = .5 - .5 * Math.cos(q * 2 * Math.PI); c[n](a); dip.style.opacity = Math.max(n > 0 ? 1 - q / .07 : 0, n < 2 ? 1 - (1 - q) / .07 : 0, 0) } } const c = curve(Q.SEG[p]()); cur = t => c(tz(t)) }
  const pose = t => { if (!cur) return; cur(t); cam.position.copy(P); ctl.target.copy(G); cam.lookAt(G); if (s.path === 'C') TL.to(pch(Q.CK, t), 0) };

  /* 每個地點自己的鏡頭名稱、字卡、路徑；台北城的在 js/fc-rec.js（FC.REC） */
  const GYR = { PN, CARD, SEG, CAMC, CK, sig: '《台北第一街》© sunhome1220', miss: (p, e) => p === 'D' && e < 2.35 ? '這個年代還沒有青山宮，建議先選 1908 或今天。' : (p === 'A' || p === 'B') && e < .9 ? '這個年代還沒有祖師廟。' : '' };
  const place = (k, r) => { Q = r || GYR; cur = null; sg.textContent = Q.sig; sh.querySelectorAll('[data-k=path]').forEach(b => { if (b.dataset.x !== 'F') b.innerHTML = `<b>${b.dataset.x}</b>${Q.PN[b.dataset.x][0]}` }) };

  /* ---------- 播放 ---------- */
  let ci = -1, ct = -9, co = 0;
  const card = i => { ci = i; ct = s.c; ctx.textContent = Q.CARD[i][1].replace('{y}', Math.round(TL.G.year(st.tw ? st.tw.b : st.e))); csb.textContent = Q.CARD[i][2] || '' }, near = e => { let k = 0; Q.CARD.forEach((c, i) => { if (e >= c[0] - .03) k = i }); return k };
  function play() {
    st.tw = st.cam = null; s.open = false; s.run = true; s.over = false; s.t = -LEAD; s.c = 0; ci = -1; ct = -9; co = 0; ctx.textContent = csb.textContent = ''; cd.style.opacity = 0; sh.hidden = true; s.pl = st.lab; st.lab = s.lab; ui.classList.remove('recs'); document.body.classList.add('tlrec'); if (s.path !== 'F') ctl.enabled = false; TL.flags(); frame(); prep(); pose(0); if (document.activeElement) document.activeElement.blur(); if (s.path !== 'C' && s.path !== 'F' && st.e > 3.97 - 1e-3 && st.e < 4.03) st.e = 4
  }
  function stop() { if (!s.run) return; s.run = false; ctl.enabled = true; dip.style.opacity = 0; hint.style.opacity = 0; cd.style.opacity = 0; st.lab = s.pl; document.body.classList.remove('tlrec'); s.open = true; sh.hidden = false; ui.classList.add('recs'); st.view = ''; TL.flags(); TL.sync(); sync() }
  /* 每一格由 TL.frame 呼叫；dt 有上限，偶爾卡一下時鏡頭不會跳 */
  function step(dt) {
    if (s.open || s.run) geoTick();
    if (s.open) { if (s.W !== view.clientWidth || s.H !== view.clientHeight) { s.W = view.clientWidth; s.H = view.clientHeight; frame() } return false } if (!s.run) return false; if (s.W !== view.clientWidth || s.H !== view.clientHeight) { s.W = view.clientWidth; s.H = view.clientHeight; frame() }
    s.t += dt; s.c += dt; const h = s.t + LEAD; hint.style.opacity = h < .9 ? 1 : Math.max(0, 1 - (h - .9) / .3); const mv = s.path !== 'F'; if (mv) pose(Math.max(0, s.t) / s.dur); s.over = mv && s.t >= s.dur;
    /* 字卡：鏡頭起步前就淡入完成，換年代時先淡出再換字。「全程」一直留在畫面上（Sean 2026/12/28：截圖上看不到字卡）；「2 秒」從鏡頭起步或換字後停留 2 秒 */
    if (s.card !== '0' && h > .75) { const i = near(st.tw ? st.tw.b : st.e); if (i !== ci) { if (ci < 0 || co <= 0) card(i) } const q = s.t < 0 ? 0 : s.c - Math.max(ct + .3, LEAD), want = i === ci && (s.card === 'all' || q < 2) ? 1 : 0; co = Math.max(0, Math.min(1, co + Math.sign(want - co) * dt / .3)) } else co = 0; cd.style.opacity = co; return mv
  }
  const next = () => TL.to((Math.round(st.tw ? st.tw.b : st.e) + 1) % 6);
  ui.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b === open) { s.lab = st.lab; show(true) } else if (b.id === 'tr-x') show(false); else if (b.id === 'tr-play') play(); else if (b.classList.contains('tl-cn')) stop(); else if (b.dataset.k) { const k = b.dataset.k, x = b.dataset.x; s[k] = k === 'dur' ? +x : x; if (k === 'light') { TL.light(x); TL.flags() } if (k === 'path' && x !== 'F') { frame(); st.cam = st.tw = null; prep(); if (x === 'C') TL.to(Q.CK[0][1], 0); pose(0) } sync() } else if (sh.contains(b) && b.dataset.t) { s[b.dataset.t] = !s[b.dataset.t]; sync() } });
  addEventListener('keydown', e => { if (!st.on) return; if (e.key === 'Escape') { if (s.run) stop(); else if (s.open) show(false) } else if (s.run && e.key === ' ') { e.preventDefault(); play2() } else if (s.run && s.path === 'F' && /^[1-6]$/.test(e.key)) TL.to(+e.key - 1) });
  const play2 = () => { stop(); play() };
  let lt = 0, lx = 0, ly = 0; R.domElement.addEventListener('pointerup', e => { if (!s.run || s.path !== 'F' || !e.isPrimary) return; const n = performance.now(); if (n - lt < 380 && Math.hypot(e.clientX - lx, e.clientY - ly) < 28) { lt = 0; next() } else { lt = n; lx = e.clientX; ly = e.clientY } });
  /* 網址：路徑.長度.取景框.光影.旗標（1 標籤、2 字卡、4 示意字樣、8 比例尺與指北針、16 字卡 2 秒淡出、32 署名），接在 gy 後面；打開連結時停在錄影面板 */
  const pack = () => s.open || s.run ? '.' + [s.path, s.dur, s.mask, ['am', 'dusk', 'night'].indexOf(s.light), (s.lab ? 1 : 0) + (s.card !== '0' ? 2 : 0) + (s.note ? 4 : 0) + (s.geo ? 8 : 0) + (s.card === '2' ? 16 : 0) + (s.sig ? 32 : 0)].join('.') : '';
  function unpack(t) { const m = String(t).match(/^\d+\.\d+\.([A-DF])\.(8|12|15)\.(9|16|0)\.([0-2])\.(\d{1,2})$/); if (!m) return; s.path = m[1]; s.dur = +m[2]; s.mask = m[3]; s.light = ['am', 'dusk', 'night'][+m[4]]; s.lab = !!(m[5] & 1); s.card = m[5] & 2 ? m[5] & 16 ? '2' : 'all' : '0'; s.note = !!(m[5] & 4); s.geo = !!(m[5] & 8); s.sig = !!(m[5] & 32); TL.light(s.light); show(true); if (s.path !== 'F') { prep(); if (s.path === 'C') TL.to(Q.CK[0][1], 0); pose(0); st.keep = true } }
  const leave = () => { if (s.run) stop(); s.open = false; sh.hidden = true; mk.hidden = true; ui.classList.remove('recs'); st.fr = null; st.fov = 0 };
  return { s, place, step, play, stop, show, pack, unpack, leave, pose, prep, frame, sync, get busy() { return s.run && !s.over && s.path !== 'F' } }
})();
