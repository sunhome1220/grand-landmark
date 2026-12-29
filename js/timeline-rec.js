/* 時間軸與主場景的錄影模式（Sean 2026/12/28–29）。由 js/timeline.js 載入。
   TREC：取景框、構圖輔助線（三分線與 9:16 安全區）、控制列、設定面板、鏡頭路徑、年代字卡、主場景錄影與逐格算圖介面。 */
const TREC = (() => {
  const $ = (t, a = {}, h) => { const e = document.createElement(t); for (const k in a) e.setAttribute(k, a[k]); if (h != null) e.innerHTML = h; return e };
  const ui = TL.ui, st = TL.st, cv = R.domElement;
  const OX = () => TL.on ? TL.G.OX : 0, OZ = () => TL.on ? TL.G.OZ : 0;
  const V = a => new T.Vector3(a[0] + OX(), a[1], a[2] + OZ());
  const s = { open: false, main: false, st: 'stop', path: 'F', dur: 30, mask: '9', light: 'am', lab: true, card: 'all', note: false, geo: false, sig: false, guide: false, t: 0, seek: null };
  const LEAD = .6, DUR = [8, 12, 15, 30, 45];
  const PN = { E: ['一鏡到底', '今天 → 1792 → 淤積 → 今天，鏡頭全程不停，年代連續變化'], A: ['河港飛入', '從淡水河上空往東飛，沿街降到祖師廟前'], B: ['沿街前進', '低空沿貴陽街由西往東，經過青山宮，到祖師廟前'], C: ['淤積縮時', '高空固定鏡頭，年代從 1792 連續走到今天'], D: ['三廟巡禮', '龍山寺、青山宮、祖師廟，依序推近再拉遠'] };
  const MV = { F: ['自由', '自己轉動、縮放畫面。按播放時年代會自己往前走，也可以拖進度條換年代'], G: ['環繞', '從目前畫面開始，繞著畫面中心轉（30 秒以上轉一整圈）'], H: ['橫移', '從目前畫面開始，往右平移'], I: ['推近', '從目前畫面開始，慢慢靠近'], J: ['拉遠', '從目前畫面開始，慢慢退後並升高'], K: ['空拍機', '用手把像空拍機一樣飛，按 G／按鈕記下航點轉成導演腳本，按 ✕ 錄影'] };
  const own = () => s.path in MV, free = () => s.path === 'F' || s.path === 'K', shot = () => SHOT.get(s.path);
  const name = () => { const q = shot(); return q ? [q.name, q.dir ? `導演腳本「${SHOT.set.name}」，共 ${SHOT.set.segments.length} 段・${Math.round(q.sec)} 秒` : `「${SHOT.set.name}」的一段，${q.sec} 秒，存成「${q.file}」`] : (own() ? MV : (Q || GYR).PN)[s.path] };
  const CARD = [[0, '1709 · 番薯市街'], [1, '1792 · 一府二鹿三艋舺', '八里坌開港，艋舺躍升全台第三大城'], [2, '1853 · 頂下郊拚'], [2.13, '1860 年代 · 淡水河淤積'], [2.97, '1908 · 市區改正 歡慈市街'], [3.33, '1947 · 改名貴陽街'], [3.93, '今天 · 貴陽街二段'], [4.06, '{y} · 未來', '依公布時程推估']];

  /* ---------- 介面 ---------- */
  let Q = null, mainSv = null, mainLight = 'am', curRoll = 0, dirCard = null;
  const row = (n, k, o, cls = '') => `<div class="tr-row ${k}${cls ? ' ' + cls : ''}"><span>${n}</span><div>${o.map(([v, t]) => `<button type="button" data-k="${k}" data-x="${v}">${t}</button>`).join('')}</div></div>`;
  const sh = $('div', { id: 'tl-rec', hidden: '' },
    '<div class="tr-grab" aria-hidden="true"></div>' +
    '<div class="tr-tabs" role="tablist"><button type="button" role="tab" data-tab="shoot" class="on" aria-selected="true">🎬 拍攝設定</button><button type="button" role="tab" data-tab="dir" aria-selected="false">🎞 導演與匯出<i class="tr-dot" hidden></i></button></div>' +
    '<div class="tr-body">' +
      '<div class="tr-pane" data-pane="shoot">' +
        row('運鏡', 'path', Object.keys(MV).map(k => [k, MV[k][0]]), 'mv') +
        row('路徑', 'path', Object.keys(PN).map(k => [k, PN[k][0]]), 'preset') +
        '<p id="tr-d"></p><div id="tr-help" hidden></div><hr class="tr-sep">' +
        row('長度', 'dur', DUR.map(d => [d, d + ' 秒'])) +
        row('年代', 'yr', [0, 1, 2, 3, 4, 5].map(i => [i, i])) +
        row('取景框', 'mask', [['9', '9:16 直式'], ['16', '16:9 橫式'], ['0', '不裁切']]) +
        row('光影', 'light', [['am', '上午 9:00'], ['dusk', '黃昏'], ['night', '夜間']]) +
        row('字卡', 'card', [['all', '全程顯示'], ['2', '2 秒淡出'], ['0', '不顯示']]) +
        '<div class="tr-row disp"><span>顯示</span><div><button type="button" data-t="lab">地名標籤</button><button type="button" data-t="note">示意字樣</button><button type="button" data-t="geo" title="比例尺與指北針">比例尺</button><button type="button" data-t="sig">署名</button><button type="button" data-t="guide" title="三分線與安全區（不會錄進影片）">構圖格線</button></div></div>' +
      '</div>' +
      '<div class="tr-pane" data-pane="dir" hidden><div id="tr-shots"></div></div>' +
    '</div>'
  );
  let tabName = 'shoot';
  function setTab(k) {
    tabName = k === 'dir' ? 'dir' : 'shoot';
    sh.querySelectorAll('[data-tab]').forEach(b => {
      const on = b.dataset.tab === tabName;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    sh.querySelectorAll('[data-pane]').forEach(p => { p.hidden = p.dataset.pane !== tabName });
    const bd = sh.querySelector('.tr-body'); if (bd) bd.scrollTop = 0;
  }
  const bar = $('div', { id: 'tr-bar', hidden: '' }, '<div class="tr-top"><button type="button" id="tr-set" aria-expanded="false"></button><button type="button" id="tr-home" hidden title="回到進入錄影前的位置">↩ 原位置</button><button type="button" id="tr-x" aria-label="關閉錄影模式">✕</button></div><div id="tr-fly" hidden></div><div class="tr-pg"><b id="tr-y"></b><input id="tr-r" type="range" min="0" max="1000" step="1" aria-label="播放進度"><span id="tr-s"></span></div><div class="tr-bt" role="group" aria-label="播放控制"><button type="button" data-a="play"><i>▶\uFE0E</i>播放</button><button type="button" data-a="pause"><i>❚❚</i>暫停</button><button type="button" data-a="stop"><i>■</i>停止</button><button type="button" data-a="rec"><i>●</i><span>錄影</span></button></div>');
  const backEl = $('div', { id: 'tr-back', hidden: '' }, '<span>已留在結束位置</span><button type="button">↩ 回到錄影前位置</button>');
  view.appendChild(backEl);
  let entry = null, backT = 0;
  const movedFromEntry = () => !!entry && (
    cam.position.distanceTo(entry.p) > 2 ||
    ctl.target.distanceTo(entry.g) > 2 ||
    (TL.on && entry.e != null && Math.abs(st.e - entry.e) > .03)
  );
  const hideBack = () => { clearTimeout(backT); backEl.hidden = true };
  const showBack = () => { clearTimeout(backT); backEl.hidden = false; backT = setTimeout(() => { backEl.hidden = true }, 7000) };
  function restoreEntry() {
    if (!entry) return;
    hideBack();
    st.cam = null; st.tw = null; st.view = '';
    if (s.open && !own()) { s.path = 'F'; SHOT.end(); cur = null; s.st = 'stop'; s.t = 0; live() }
    cam.position.copy(entry.p);
    ctl.target.copy(entry.g);
    if (TL.on && entry.e != null) TL.to(entry.e, 0);
    ctl.update();
    if (TL.on) TL.sync();
    if (s.open) sync();
  }
  backEl.querySelector('button').addEventListener('click', restoreEntry);
  const mk = $('div', { id: 'tl-mask', hidden: '' }, '<i></i>'), fr = mk.firstChild, cd = $('div', { id: 'tl-card' }, '<span></span><br><small></small>'), ctx = cd.firstChild, csb = cd.lastChild, nt = $('div', { id: 'tl-rnote', hidden: '' }, '歷史場景為示意，非精確復原'), hint = $('div', { id: 'tr-live', hidden: '' }, '<i></i><span></span>'), dip = $('div', { id: 'tr-dip' });
  const guide = $('div', { id: 'tr-guide', hidden: '' }, '<b class="g-v1"></b><b class="g-v2"></b><b class="g-h1"></b><b class="g-h2"></b><div class="g-safe"></div>');
  const sg = $('div', { id: 'tl-sig', hidden: '' }, '《台北第一街》© sunhome1220'), geo = $('div', { id: 'tl-geo', hidden: '' }, '<svg viewBox="-20 -20 40 40"><g><path d="M0-13 5 4 0 1-5 4Z" fill="#fff"/><text y="16" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">北</text></g></svg><p><i></i><span></span></p>'), ndl = geo.querySelector('g'), gb = geo.querySelector('i'), bt = geo.querySelector('span');
  fr.append(dip, guide, cd, nt, geo, sg); ui.prepend(mk); ui.append(sh, bar, hint);
  const open = $('button', { type: 'button', id: 'tl-go' }, '🎬 錄影'); ui.querySelector('#tl-min').before(open);
  const q = x => bar.querySelector(x), rg = q('#tr-r');
  const yr = () => TL.on ? (st.e > 3.97 && st.e < 4.03 ? '今天' : String(Math.round(TL.G.year(st.e)))) : (typeof YRS !== 'undefined' && YRS.st.Y != null ? (Math.abs(YRS.st.Y - YRS.NOW) < 0.2 ? '今天' : String(Math.round(YRS.st.Y))) : '今天');

  /* 主場景光影切換（不依賴時間軸 TLSUN） */
  function setMainLight(k) {
    if (TL.on) { TL.light(k); TL.flags(); return }
    mainLight = k;
    if (k === 'night') { if (!night) document.getElementById('v-night').click(); return }
    if (night) document.getElementById('v-night').click();
    if (k === 'dusk') {
      if (!mainSv) mainSv = { sp: sun.position.clone(), sc: sun.color.clone(), si: sun.intensity, hc: hemi.color.clone(), hg: hemi.groundColor.clone(), hi: hemi.intensity, fc: S.fog.color.clone(), bg: S.background && S.background.isColor ? S.background.getHex() : DAY.sky };
      sun.color.set(0xff9648); sun.intensity = 1.55; hemi.color.set(0xb9a6c0); hemi.groundColor.set(0x6d5650); hemi.intensity = 0.55;
      S.fog.color.set(0xe3b596); S.background = new T.Color(0xaca5b6); markShadow(true, true);
    } else if (mainSv) {
      sun.position.copy(mainSv.sp); sun.color.copy(mainSv.sc); sun.intensity = mainSv.si;
      hemi.color.copy(mainSv.hc); hemi.groundColor.copy(mainSv.hg); hemi.intensity = mainSv.hi;
      S.fog.color.copy(mainSv.fc); S.background = new T.Color(mainSv.bg); mainSv = null; markShadow(true, true);
    }
  }
  const curLight = () => TL.on && typeof TLSUN !== 'undefined' ? TLSUN.k : mainLight;

  function sync() {
    sh.querySelector('.tr-row.preset').hidden = !TL.on;
    sh.querySelector('.tr-row.yr').hidden = !TL.on;
    const isSh = !!shot();
    sh.querySelectorAll('[data-s="set"]').forEach(b => {
      const o = isSh && b.dataset.n === SHOT.key;
      b.classList.toggle('on', o);
      b.setAttribute('aria-pressed', o ? 'true' : 'false');
    });
    const dot = sh.querySelector('.tr-dot'); if (dot) dot.hidden = !isSh;
    sh.querySelectorAll('[data-k]').forEach(b => {
      const k = b.dataset.k, o = k === 'yr' ? (TL.on && Math.abs((st.tw ? st.tw.b : st.e) - b.dataset.x) < .02) : String(s[k]) === b.dataset.x;
      b.classList.toggle('on', o); b.setAttribute('aria-pressed', o);
      if (k === 'yr' && TL.on) { b.textContent = b.dataset.x < 4 ? TL.G.YR[b.dataset.x] : b.dataset.x === '4' ? '今天' : '2036'; b.disabled = s.path === 'E' || s.path === 'C' || !!shot() }
      if (k === 'dur') b.disabled = !!shot();
    });
    sh.querySelectorAll('[data-t]').forEach(b => { b.classList.toggle('on', s[b.dataset.t]); b.setAttribute('aria-pressed', s[b.dataset.t]) });
    const K = s.path === 'K', H = sh.querySelector('#tr-help'); H.hidden = !K; if (K && !H.firstChild) H.innerHTML = FLY.help();
    const nm = name() || ['運鏡', ''];
    const m = own() || shot() || !TL.on ? '' : (Q || GYR).miss(s.path, st.e);
    sh.querySelector('#tr-d').textContent = nm[1] + '。' + m;
    q('#tr-set').innerHTML = `<b>${nm[0].replace(/[&<>]/g, c => '&#' + c.charCodeAt(0) + ';')}</b><span class="tr-meta">・${Math.round(s.dur)} 秒・${{ 9: '9:16', 16: '16:9', 0: '不裁切' }[s.mask]}</span><em>${sh.hidden ? '設定 ▴' : '收起 ▾'}</em>`;
    nt.hidden = !s.note; geo.hidden = !s.geo; sg.hidden = !s.sig;
    q('#tr-home').hidden = !movedFromEntry();
    guide.hidden = !s.guide || !s.open; guide.classList.toggle('safe9', s.mask === '9');
    btns();
  }
  const btns = () => { const r = OUT.on; for (const b of bar.querySelectorAll('[data-a]')) { const a = b.dataset.a, o = a === 'rec' ? r : a === s.st; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o) } q('[data-a=rec] span').textContent = r ? '結束錄影' : '錄影'; q('[data-a=pause]').disabled = s.st !== 'play' && s.st !== 'pause' };
  let pt = ''; const prog = () => { const y = yr(), u = free() ? (TL.on ? st.e / 5 : 0) : Math.max(0, Math.min(1, s.t / Math.max(0.01, s.dur))), t = free() ? '' : `${Math.floor(Math.max(0, Math.min(s.t, s.dur)))} / ${Math.round(s.dur)} 秒`, k = y + t; if (k !== pt) { pt = k; q('#tr-y').textContent = y; q('#tr-s').textContent = t } if (s.seek == null) rg.value = u * 1000; rg.style.setProperty('--u', (rg.value / 10) + '%') };
  function geoTick() { if (!s.geo || !st.fr) return; const d = cam.position.distanceTo(ctl.target), px = st.fr.h / (2 * d * Math.tan(cam.fov * Math.PI / 360)), m = st.fr.w * .24 / px, e = 10 ** Math.floor(Math.log10(Math.max(1e-3, m))), n = m / e >= 5 ? 5 * e : m / e >= 2 ? 2 * e : e, t = n + ' 公尺'; gb.style.width = (n * px).toFixed(1) + 'px'; if (bt.textContent !== t) bt.textContent = t; const x = ctl.target.x - cam.position.x, z = ctl.target.z - cam.position.z; ndl.setAttribute('transform', `rotate(${(-Math.atan2(x, -z) * 180 / Math.PI).toFixed(1)})`) }

  function frame() {
    const c = cv.style; if (!s.open) { mk.hidden = true; guide.hidden = true; st.fr = st.fix = null; st.fov = 0; for (const k of ['position', 'left', 'top', 'width', 'height']) c[k] = ''; return }
    mk.hidden = false; const W = view.clientWidth, H = view.clientHeight, side = W > H && H <= 500, T0 = parseFloat(getComputedStyle(mk).paddingTop) || 8, AW = side ? W - bar.offsetWidth - 12 : W, AH = side ? H - T0 - 8 : H - bar.offsetHeight - T0 - 8;
    s.W = W; s.H = H; const a = s.mask === '9' ? 9 / 16 : s.mask === '16' ? 16 / 9 : AW / AH; let w = AW, h = w / a; if (h > AH) { h = AH; w = h * a } w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); const x = Math.round((AW - w) / 2), y = Math.round(T0 + (AH - h) / 2), even = n => 2 * Math.round(n / 2), full = OUT.on || OUT.arm || OUT.offline, pw = full ? (a < 1 ? 1080 : 1920) : Math.round(w * MAX_DPR), ph = full ? even(pw / a) : Math.round(h * MAX_DPR);
    st.fr = { x, y, w, h }; if (!st.fov || !SHOT.dir) st.fov = a < 1 ? 60 : 45; st.fix = { pw, ph };
    const B = { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' };
    Object.assign(fr.style, B); Object.assign(c, { position: 'absolute' }, B);
    cd.style.fontSize = Math.max(13, Math.min(44, a < 1 ? w * .062 : h * .058)) + 'px';
    guide.hidden = !s.guide; guide.classList.toggle('safe9', s.mask === '9');
    sh.style.setProperty('--b', bar.offsetHeight + 'px');
    size();
  }

  function show(o) {
    if (OUT.on || OUT.arm) OUT.end(true);
    if (o === s.open && !s.main) return;
    if (o && !TL.on) return showMain(true);
    const showRet = !o && movedFromEntry();
    if (o) { hideBack(); entry = { p: cam.position.clone(), g: ctl.target.clone(), e: TL.on ? (st.tw ? st.tw.b : st.e) : null } }
    if (!o) { s.path = 'F'; kp = null; SHOT.end(); s.main = false; cam.up.set(0, 1, 0); curRoll = 0 }
    s.open = o; s.main = false; s.st = 'stop'; s.seek = null; s.t = 0; bar.hidden = !o; ui.hidden = !TL.on && !o;
    q('#tr-fly').hidden = s.path !== 'K'; FLY.stop(); sh.hidden = true;
    ui.classList.toggle('recs', o); document.body.classList.toggle('tlrec', o); dip.style.opacity = cd.style.opacity = 0;
    if (o) { s.pl = st.lab; st.lab = s.lab; s.light = curLight(); ci = -1; co = 0; dirCard = null; SHOT.draw() }
    else { st.lab = s.pl; ctl.enabled = true; hint.hidden = true; R.setPixelRatio(curDpr) }
    frame();
    if (o) { if (s.path === 'K') { st.cam = null; FLY.sync(true) } reset() } else { st.view = ''; size(); if (showRet) showBack() }
    if (TL.on) { TL.flags(); TL.sync() }
    sync();
  }

  /* 主場景直接開啟導演錄影模式（不載入歷史場景） */
  function showMain(o) {
    if (OUT.on || OUT.arm) OUT.end(true);
    const showRet = !o && movedFromEntry();
    if (o) { hideBack(); entry = { p: cam.position.clone(), g: ctl.target.clone(), e: TL.on ? (st.tw ? st.tw.b : st.e) : null } }
    s.open = o; s.main = o; s.st = 'stop'; s.seek = null; s.t = 0;
    ui.hidden = !o; bar.hidden = !o;
    if (o && !own() && !shot()) s.path = 'F';
    if (!o) { s.path = 'F'; kp = null; setMainLight('am'); SHOT.end(); cam.up.set(0, 1, 0); curRoll = 0; ctl.enabled = true; hint.hidden = true; R.setPixelRatio(curDpr) }
    q('#tr-fly').hidden = s.path !== 'K'; FLY.stop(); sh.hidden = true;
    ui.classList.toggle('recs', o); document.body.classList.toggle('tlrec', o);
    dip.style.opacity = cd.style.opacity = 0;
    if (o) { s.pl = st.lab; st.lab = s.lab; s.light = curLight(); ci = -1; co = 0; dirCard = null; SHOT.draw(); sg.textContent = '© sunhome1220'; nt.textContent = '3D 場景為示意' }
    frame();
    if (o) { if (s.path === 'K') { st.cam = null; FLY.sync(true) } reset() } else { size(); if (showRet) showBack() }
    sync();
  }

  /* ---------- 鏡頭路徑（舊版貴陽街路徑，加上 Fritsch-Carlson 無甩尾夾限） ---------- */
  const ZS = () => st.e > 3.7 ? [[222, 15.5, -12.5], [282, 4.5, -15.5]] : [[219, 7.5, -13], [281, 6, -15.5]];
  const SEG = {
    A: () => [[[-1050, 215, -60], [-300, 0, 10]], [[-640, 160, -20], [-150, 0, 8]], [[-380, 104, 12], [-40, 2, 2]], [[-190, 58, 9], [60, 4, -4]], [[-40, 33, 2], [170, 6, -10]], [[90, 20, -7], [262, 6, -14]], [[180, st.e > 3.7 ? 16.5 : 11, -10], [280, 6, -15]], ZS()],
    B: () => { const old = st.e < 2.45, z = old ? GY.zo : GY.zc, y = old ? 4.6 : st.e > 3.7 ? 5.2 : 4.8, o = []; for (let x = -82; x < 190; x += 20) { const q = Math.min(1, Math.max(0, (x - 110) / 80)), tx = x + 46; o.push([[x, y + q * 1.4, z(x)], [tx + (280 - tx) * q, y - .4 + q * .8, z(Math.min(tx, 210)) * (1 - q) - 15 * q]]) } { const z = ZS(); if (st.e > 3.7) for (const k of o) { const u = Math.max(0, (k[0][0] - 120) / 80); k[0][1] += u * u * (3 - 2 * Math.min(1, u)) * 9 } o.push(z) } return o },
    D: () => [[[[-8, 30, 452], [0, 6, 340]], [[-3, 11, 392], [0, 7, 340]]], [[[-98, 11, 5.6], [-36, 5, 11]], [[-49, 4.9, .2], [-35, 5.6, 13]]], [[[176, 19, -10], [281, 5, -15]], st.e > 3.7 ? [[229, 13.5, -13.5], [282, 4.6, -15.6]] : [[230, 7, -14.5], [281, 6.4, -15.6]]]]
  };
  const CAMC = () => st.fr.w < st.fr.h ? [[-395, 300, 350], [-150, 0, -5]] : [[-440, 215, 300], [-70, 0, 18]];
  const CK = [[0, 1], [.07, 1.02], [.3, 1.96], [.42, 2.12], [.66, 2.95], [.74, 3.08], [.95, 3.98], [1, 4]];
  const pch = (K, t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const S = j => (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]), m = j => { if (j === 0 || j === K.length - 1) return 0; const a = S(j - 1), b = S(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b) }, h = K[i + 1][0] - K[i][0], u = Math.max(0, Math.min(1, (t - K[i][0]) / h)), u2 = u * u, u3 = u2 * u; return K[i][1] * (2 * u3 - 3 * u2 + 1) + m(i) * h * (u3 - 2 * u2 + u) + K[i + 1][1] * (3 * u2 - 2 * u3) + m(i + 1) * h * (u3 - u2) };
  const ONE = [[0, [88, 58, -7], [-12, 0, 0]], [.16, [30, 120, 40], [-90, 0, 8]], [.32, [-150, 120, 190], [-215, 0, 18]], [.45, [-345, 62, 165], [-205, 2, 14]], [.58, [-455, 78, 25], [-190, 0, 10]], [.72, [-455, 145, -110], [-160, 0, 8]], [.87, [-285, 128, -48], [-75, 0, 5]], [1, [-128, 40, 11], [-18, 2, 0]]];
  const EK = [[0, 4], [.05, 3.98], [.2, 3.05], [.4, 1.02], [.47, 1], [.6, 1.95], [.68, 2.2], [.82, 2.85], [.95, 3.98], [1, 4]];
  const tz = (t, r = .15) => { t = Math.max(0, Math.min(1, t)); const v = 1 / (1 - r); return t < r ? v * t * t / (2 * r) : t > 1 - r ? 1 - v * (1 - t) ** 2 / (2 * r) : v * (t - r / 2) };
  /* Fritsch-Carlson 單調夾限 Hermite 曲線：徹底消除甩尾與反向凸出 */
  const keyed = K => {
    const n = K.length, L = K.map(k => [k[0], ...k[1], ...k[2]]);
    const M = L.map((_, i) => Array(7).fill(0));
    for (let j = 1; j <= 6; j++) {
      for (let i = 1; i < n - 1; i++) {
        const s0 = (L[i][j] - L[i - 1][j]) / Math.max(1e-6, L[i][0] - L[i - 1][0]);
        const s1 = (L[i + 1][j] - L[i][j]) / Math.max(1e-6, L[i + 1][0] - L[i][0]);
        M[i][j] = s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1);
      }
    }
    return t => {
      let i = 0; while (i < n - 2 && t > K[i + 1][0]) i++;
      const h = Math.max(1e-6, K[i + 1][0] - K[i][0]), u = Math.max(0, Math.min(1, (t - K[i][0]) / h)), u2 = u * u, u3 = u2 * u;
      const f = j => L[i][j] * (2 * u3 - 3 * u2 + 1) + M[i][j] * h * (u3 - 2 * u2 + u) + L[i + 1][j] * (3 * u2 - 2 * u3) + M[i + 1][j] * h * (u3 - u2);
      P.set(f(1) + OX(), f(2), f(3) + OZ()); G.set(f(4) + OX(), f(5), f(6) + OZ());
    };
  };
  let cur = null; const P = new T.Vector3(), G = new T.Vector3(), P0 = new T.Vector3(), G0 = new T.Vector3(), D = new T.Vector3(), SP = new T.Spherical(), UP = new T.Vector3(0, 1, 0);
  const curve = K => { const c = new T.CatmullRomCurve3(K.map(k => V(k[0])), false, 'centripetal'), g = new T.CatmullRomCurve3(K.map(k => V(k[1])), false, 'centripetal'); c.arcLengthDivisions = 600; return u => { const q = c.getUtoTmapping(u); c.getPoint(q, P); g.getPoint(q, G) } };
  const MOVE = {
    G: k => { D.copy(P0).sub(G0).applyAxisAngle(UP, 2 * Math.PI * Math.min(1, s.dur / 30) * k); P.copy(G0).add(D); G.copy(G0) },
    H: k => { D.copy(G0).sub(P0).cross(UP).normalize().multiplyScalar(P0.distanceTo(G0) * .9 * k); P.copy(P0).add(D); G.copy(G0).add(D) },
    I: k => { G.copy(G0); P.copy(P0).sub(G0).multiplyScalar(1 - .62 * k).add(G0) },
    J: k => { G.copy(G0); D.copy(P0).sub(G0); P.copy(D).multiplyScalar(1 + 1.4 * k).add(G0); P.y += D.length() * .5 * k }
  };
  function prep() {
    const p = s.path;
    if (p === 'D0' && SHOT.isV2()) {
      const a = st.fr ? st.fr.w / st.fr.h : (s.mask === '16' ? 16 / 9 : 9 / 16);
      const d = SHOT.loadDir(a);
      if (d) {
        if (TL.on && d.script.canals) { st.canalGhost = d.script.canals === 'ghost'; TL.flags() }
        cur = t => {
          const ev = d.evalAt(t * d.totalSec);
          P.set(ev.pos.x, ev.pos.y, ev.pos.z);
          G.set(ev.target.x, ev.target.y, ev.target.z);
          st.fov = ev.fov;
          curRoll = ev.roll || 0;
          dip.style.opacity = ev.dip || 0;
          if (TL.on) TL.setYear(ev.year);
          else if (typeof YRS !== 'undefined') YRS.apply(ev.year);
          if (ev.light && ev.light !== curLight()) setMainLight(ev.light);
          dirCard = ev.card;
          SHOT.syncFw(t * d.totalSec, ev.fireworks);
        };
        return cur;
      }
    }
    dirCard = null; curRoll = 0;
    const q = SHOT.load(p); if (q) return cur = keyed(q.C);
    if (free()) return cur = null;
    if (own()) { P0.copy(cam.position); G0.copy(ctl.target); return cur = t => MOVE[p](tz(t, .3)) }
    if (!TL.on) return cur = null;
    if (p === 'E') return cur = keyed((Q || GYR).ONE);
    if (p === 'C') { const [a, b] = (Q || GYR).CAMC(), A = V(a), B = V(b); return cur = () => { P.copy(A); G.copy(B) } }
    if (p === 'D') { const c = (Q || GYR).SEG.D().map(k => curve(k)); return cur = t => { const n = Math.min(2, Math.floor(t * 3)), q = t * 3 - n, a = .5 - .5 * Math.cos(q * 2 * Math.PI); c[n](a); dip.style.opacity = Math.max(n > 0 ? 1 - q / .07 : 0, n < 2 ? 1 - (1 - q) / .07 : 0, 0) } }
    const c = curve((Q || GYR).SEG[p]()); cur = t => c(tz(t));
  }

  /* 手動運鏡偏移 */
  const o = { y: 0, p: 0, z: 0 }, c = { y: 0, p: 0, z: 0 }, hand = () => { if (Math.abs(c.y) + Math.abs(c.p) + Math.abs(c.z) < 1e-5) return; SP.setFromVector3(D.copy(P).sub(G)); SP.theta += c.y; SP.phi = Math.max(.08, Math.min(1.56, SP.phi + c.p)); SP.radius *= Math.exp(c.z); P.copy(G).add(D.setFromSpherical(SP)); if (P.y < 1.6) P.y = 1.6 };
  const pose = t => {
    if (!cur) return; t = Math.max(0, Math.min(1, t));
    cur(t); hand();
    cam.position.copy(P); ctl.target.copy(G);
    cam.up.set(0, 1, 0);
    if (st.fov && Math.abs(cam.fov - st.fov) > .01) { cam.fov = st.fov; cam.updateProjectionMatrix() }
    cam.lookAt(G);
    if (Math.abs(curRoll) > 1e-4) cam.rotateZ(curRoll);
    if (TL.on && !SHOT.dir) {
      if (s.path === 'C') TL.to(pch((Q || GYR).CK, t), 0);
      if (s.path === 'E') TL.to(pch((Q || GYR).EK, t), 0);
      if (SHOT.cur) TL.to(pch(SHOT.cur.Y, t), 0);
    }
  };
  const ptr = new Map(); let gap = 0; const led = () => s.open && s.path === 'K' || s.open && cur && s.st !== 'stop' || s.open && !own();
  const dist = () => { const [a, b] = [...ptr.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) }, zoom = d => o.z = Math.max(-1.4, Math.min(1.4, o.z + d));
  cv.addEventListener('pointerdown', e => { if (!s.open) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 2) gap = dist(); s.dn = [e.clientX, e.clientY, performance.now()]; if (led()) try { cv.setPointerCapture(e.pointerId) } catch (_) { } });
  cv.addEventListener('pointermove', e => { const a = ptr.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]); if (!led()) return; if (s.path === 'K') { if (ptr.size === 1) FLY.look(dx, dy) } else if (ptr.size === 2) { const d = dist(); if (gap > 0 && d > 0) zoom(Math.log(gap / d)); gap = d } else if (ptr.size === 1) { o.y -= dx * .0045; o.p = Math.max(-1.2, Math.min(1.2, o.p - dy * .0035)) } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => ptr.delete(e.pointerId)); cv.addEventListener('wheel', e => { if (led()) { e.preventDefault(); zoom(Math.max(-.25, Math.min(.25, e.deltaY * .0012))) } }, { passive: false });

  const GYR = { PN, CARD, SEG, CAMC, CK, ONE, EK, sig: '《台北第一街》© sunhome1220', miss: (p, e) => p === 'D' && e < 2.35 ? '這個年代還沒有青山宮，建議先選 1908 或今天。' : (p === 'A' || p === 'B') && e < .9 ? '這個年代還沒有祖師廟。' : '' };
  const place = (k, r) => { Q = r || GYR; cur = null; SHOT.draw(); sg.textContent = Q.sig; sh.querySelectorAll('[data-k=path]').forEach(b => { if (Q.PN[b.dataset.x]) b.textContent = Q.PN[b.dataset.x][0] }) };

  /* ---------- 錄影時的標籤（明確設定 l.anc = 'c' 與 OUT.draw 完全對齊） ---------- */
  const LMAX = 3, lv = new T.Vector3(); let lc = 0;
  function labels(L, X, eOf) {
    if (SHOT.cur || SHOT.dir) { for (const l of L) if (l.on) off(l); const d = Math.max(1e-3, Math.min(.1, clk - lc)); lc = clk; return SHOT.labels(Math.max(0, s.t), d) }
    const F = st.fr, dt = Math.max(1e-3, Math.min(.1, clk - lc)), e = eOf(X), used = []; lc = clk; const y1 = F.y + F.h * (s.card === '0' ? .9 : .72);
    const cand = L.filter(l => l.X === X && l.p <= 4 && e >= l.a && e < l.b); for (const l of L) if (l.on && !cand.includes(l)) off(l);
    for (const l of cand) {
      if (!l.w) { l.w = l.d.offsetWidth || 64; l.h = l.d.offsetHeight || 20 } lv.copy(l.v).project(cam); const x = F.x + (lv.x + 1) / 2 * F.w, y = F.y + (1 - lv.y) / 2 * F.h, m = l.on ? 4 : 18, v = l.fx == null ? 0 : Math.hypot(x - l.fx, y - l.fy) / dt / F.w; const k = 1.5 / dt, x2 = l.fx == null ? x : x + (x - l.fx) * k, y2 = l.fy == null ? y : y + (y - l.fy) * k; l.soon = l.on || x2 > F.x + l.w / 2 && x2 < F.x + F.w - l.w / 2 && y2 > F.y + l.h && y2 < y1; l.fx = x; l.fy = y; l.sp = l.sp == null ? v : l.sp + (v - l.sp) * Math.min(1, dt * 5);
      l.ok = lv.z < 1 && x > F.x + l.w / 2 + m && x < F.x + F.w - l.w / 2 - m && y > F.y + l.h + m && y < y1 - m && l.sp < (l.on ? .4 : .22); l.hold = l.ok ? (l.hold || 0) + dt : 0
    }
    cand.sort((a, b) => (b.on ? 1 : 0) - (a.on ? 1 : 0) || a.p - b.p || (b.hold || 0) - (a.hold || 0));
    for (const l of cand) {
      const lift = l.lm ? 16 : 8, py = Math.max(F.y + l.h + 6, l.fy - lift), cy = py - l.h / 2;
      const g = l.on ? 2 : 14, ok = l.ok && used.length < LMAX && (l.on || s.st === 'stop' || l.soon && l.hold > (l.p > 1.5 ? 1.5 : .5) && clk > (l.back || 0)) && (l.p <= 1.5 || l.on || !used.length) && !used.some(u => Math.abs(u[0] - l.fx) < (u[2] + l.w) / 2 + g && Math.abs(u[1] - cy) < (u[3] + l.h) / 2 + g);
      l.anc = 'b';
      if (l.on || ok) {
        const stem = l.lm ? Math.max(0, Math.min(32, l.fy - py)) : 0;
        l.stem = stem; l.sx = l.w / 2;
        l.d.classList.toggle('pin', stem >= 6);
        if (stem >= 6) { l.d.style.setProperty('--stem', stem.toFixed(1) + 'px'); l.d.style.setProperty('--sx', (l.w / 2).toFixed(1) + 'px') }
        l.px = l.fx; l.py = py; l.d.style.transform = `translate(${(l.px - l.w / 2).toFixed(1)}px,${(l.py - l.h).toFixed(1)}px)`;
      }
      if (ok) { used.push([l.fx, cy, l.w, l.h]); if (!l.on) { l.on = true; l.d.style.opacity = 1 } } else if (l.on) off(l)
    }
  }
  const off = l => { l.on = false; l.back = clk + 8; l.d.style.opacity = 0 };

  /* ---------- 字卡更新（支援 Director 分段字卡與歷史年代字卡） ---------- */
  let ci = -1, ct = 0, co = 0, clk = 0, lastDirKey = '';
  const cardList = () => (Q || GYR).CARD;
  const near = e => { let k = 0; cardList().forEach((c, i) => { if (e >= c[0] - .03) k = i }); return k };
  const card = i => { ci = i; ct = clk; const c = cardList()[i]; ctx.textContent = c[1].replace('{y}', Math.round(TL.G.year(st.tw ? st.tw.b : st.e))); csb.textContent = c[2] || '' };
  function updateCard(dt) {
    if (s.card === '0') { co = 0; cd.style.opacity = 0; return }
    if (SHOT.dir) {
      const k = dirCard ? dirCard[0] + '|' + (dirCard[1] || '') : '';
      if (k !== lastDirKey) { lastDirKey = k; ct = clk; ctx.textContent = dirCard ? dirCard[0] : ''; csb.textContent = dirCard ? (dirCard[1] || '') : '' }
      const want = dirCard && dirCard[0] && (s.card === 'all' || s.st === 'stop' || clk - ct < 2.3) ? 1 : 0;
      co = OUT.offline ? want : Math.max(0, Math.min(1, co + Math.sign(want - co) * dt / .3));
      cd.style.opacity = co;
      return;
    }
    if (!TL.on) { co = 0; cd.style.opacity = 0; return }
    const i = near(st.tw ? st.tw.b : st.e);
    if (i !== ci && (ci < 0 || co <= 0)) card(i);
    const want = i === ci && (s.card === 'all' || s.st === 'stop' || clk - ct < 2.3) ? 1 : 0;
    co = OUT.offline ? want : Math.max(0, Math.min(1, co + Math.sign(want - co) * dt / .3));
    cd.style.opacity = co;
  }

  /* ---------- 播放控制 ---------- */
  const live = () => { ctl.enabled = !led() };
  function reset(keep = false) {
    const run = s.st !== 'stop'; if (OUT.on || !own()) st.cam = null;
    s.st = 'stop'; s.t = 0; s.seek = null; for (const k in o) o[k] = c[k] = 0; dip.style.opacity = 0; curRoll = 0;
    if (keep) { cur = null; live(); return }
    if (!own()) { st.tw = null; prep(); pose(0) }
    else if (run) { if (cur) { pose(0); cur = null } else if (s.path !== 'K') { cam.position.copy(P0); ctl.target.copy(G0) } if (free() && TL.on) TL.to(s.e0, 0) }
    live();
  }
  function begin() { if (s.st !== 'stop') return; st.cam = null; if (own()) { P0.copy(cam.position); G0.copy(ctl.target); s.e0 = TL.on ? (st.tw ? st.tw.b : st.e) : 4; prep() } s.t = -LEAD }
  function play() { if (s.st === 'end') reset(); begin(); OUT.warm(); s.st = 'play'; if (free()) st.tw = null; if (!sh.hidden) sh.hidden = true; live(); sync() }
  function pause() { if (s.st === 'play') s.st = 'pause'; else if (s.st === 'pause') return play(); live(); sync() }
  function stop(keep = false) { if (OUT.on) return OUT.end(); reset(keep || free()); if (TL.on) TL.sync(); sync() }
  function rec() { if (OUT.on) return OUT.end(); if (OUT.arm) return; if (s.st === 'end') reset(); sh.hidden = true; sync(); OUT.start(() => { if (!free() && s.st !== 'play') play(); wake(1.6) }) }
  rg.addEventListener('change', () => rg.blur());
  rg.addEventListener('input', () => { const u = rg.value / 1000; if (free()) { if (TL.on) { st.tw = null; s.seek = u * 5 } return } if (s.st === 'stop' || s.st === 'end') { begin(); s.t = s.st === 'end' ? s.dur : 0; s.st = 'pause'; live(); btns() } s.seek = u * s.dur });
  let hid = 0; const wake = (t = 4) => { hid = t; ui.classList.remove('quiet') };

  function step(dt) {
    if (!s.open || OUT.offline) return false;
    if (s.W !== view.clientWidth || s.H !== view.clientHeight) frame();
    geoTick(); clk += dt; const g = 1 - Math.exp(-dt * 7); for (const k in o) c[k] += (o[k] - c[k]) * g;
    if (OUT.on && hid > 0 && (hid -= dt) <= 0) ui.classList.add('quiet');
    if (free()) { if (TL.on) { if (s.seek != null) { st.e += (s.seek - st.e) * g; if (Math.abs(s.seek - st.e) < .004) { st.e = s.seek; s.seek = null } } else if (s.st === 'play') { s.t += dt; if (s.t > 0) st.e = Math.min(5, st.e + dt * 5 / s.dur); if (st.e >= 5) { s.st = 'end'; btns() } } } }
    else if (s.seek != null) { s.t += (s.seek - s.t) * g; if (Math.abs(s.seek - s.t) < .02) { s.t = s.seek; s.seek = null } }
    else if (s.st === 'play') { s.t += dt; if (s.t >= s.dur) { s.t = s.dur; s.st = 'end'; s.te = clk; btns() } }
    const mv = led(); if (s.path === 'K') FLY.step(dt); else if (mv) pose(s.t / Math.max(0.01, s.dur));
    if (s.st === 'play' && s.t > 0 || s.st === 'end') SHOT.tick(dt);
    if (s.st === 'end' && OUT.on && !free() && clk - s.te > .7) OUT.end();
    prog(); updateCard(dt); q('#tr-home').hidden = !movedFromEntry(); return mv;
  }

  /* 主場景每一格（由 app.js 呼叫） */
  function mainFrame(dt, now) {
    if (OUT.offline) return;
    const mv = step(dt);
    if (!mv) { ctl.update(); if (cam.position.y < 1.5) cam.position.y = 1.5 }
    if (typeof CITYNEAR !== 'undefined') CITYNEAR.tick();
    if (typeof WHST !== 'undefined') WHST.tick();
    if (typeof carTick === 'function') carTick(dt);
    if (typeof GLASSU !== 'undefined') GLASSU.sync();
    if (typeof RIVER !== 'undefined') RIVER.tick(dt);
    if (typeof FW !== 'undefined') FW.tick(dt);
    const d = cam.position.distanceTo(ctl.target); S.fog.near = Math.max(d * .8 + 1800, cam.position.y * 45); S.fog.far = S.fog.near + 10500 + cam.position.y * 180;
    R.shadowMap.needsUpdate = SHD.s; SHD.s = false; R.render(S, cam);
    if (SHOT.dir || SHOT.cur) SHOT.labels(Math.max(0, s.t), dt);
    if (typeof OUT !== 'undefined') OUT.tick(dt);
  }

  /* ---------- 確定性逐格算圖（Offline MP4 & CLI 專用） ---------- */
  function renderAt(t, dt, aspectNum) {
    s.t = t;
    clk = t;
    if (own() && !cur) begin();
    if (cur) pose(Math.max(0, Math.min(1, t / Math.max(0.01, s.dur))));
    updateCard(dt);
    const nowMs = t * 1000;
    if (typeof CLOUD !== 'undefined') CLOUD.tick();
    if (typeof RIVER !== 'undefined') RIVER.tick(dt);
    if (typeof carTick === 'function') carTick(dt);
    SHOT.tick(dt);
    if (TL.on) {
      TL.draw(dt, nowMs);
      if (st.lab) labels(TL.labs(), null, () => st.e);
    } else {
      if (typeof CITYNEAR !== 'undefined') CITYNEAR.tick();
      if (typeof WHST !== 'undefined') WHST.tick();
      if (typeof GLASSU !== 'undefined') GLASSU.sync();
      const d = cam.position.distanceTo(ctl.target); S.fog.near = Math.max(d * .8 + 1800, cam.position.y * 45); S.fog.far = S.fog.near + 10500 + cam.position.y * 180;
      R.shadowMap.needsUpdate = true;
      R.render(S, cam);
      if (SHOT.dir || SHOT.cur) SHOT.labels(t, dt);
    }
    geoTick();
    OUT.draw(dt);
  }

  let kp = null;
  function pick(x) {
    reset(); SHOT.end();
    const q = SHOT.get(x);
    if (q && !shot()) { kp = { dur: s.dur, card: s.card, light: s.light, mask: s.mask, lab: s.lab }; s.card = q.dir ? 'all' : '0'; s.lab = true }
    const w = q ? { dur: q.sec, light: q.light, mask: (q.dir ? (SHOT.set.aspect === '16:9' ? '16' : '9') : (SHOT.set.frame === '16:9' ? '16' : '9')) } : kp || {};
    if (!q) kp = null;
    const l = s.light; Object.assign(s, w); s.path = x; st.lab = s.lab;
    if (s.light !== l) setMainLight(s.light);
    if (TL.on) TL.flags();
    bar.querySelector('#tr-fly').hidden = x !== 'K';
    frame();
    if (x === 'K') { st.cam = null; FLY.sync(true) }
    sh.style.setProperty('--b', bar.offsetHeight + 'px');
    reset(); sync();
  }

  ui.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (s.path === 'K') b.blur();
    if (b === open) { s.path = 'F'; kp = null; s.lab = st.lab; show(true) }
    else if (b.id === 'tr-home') restoreEntry();
    else if (b.id === 'tr-x') { if (s.main) showMain(false); else show(false) }
    else if (b.id === 'tr-set') { sh.hidden = !sh.hidden; b.setAttribute('aria-expanded', !sh.hidden); if (!sh.hidden) setTab(shot() ? 'dir' : 'shoot'); sh.style.setProperty('--b', bar.offsetHeight + 'px'); sync() }
    else if (b.dataset.tab) setTab(b.dataset.tab);
    else if (b.dataset.a) { wake(); ({ play, pause, stop, rec })[b.dataset.a]() }
    else if (sh.contains(b) && b.dataset.k) {
      const k = b.dataset.k, x = b.dataset.x;
      if (k === 'yr') TL.to(+x);
      else if (k === 'path') pick(x);
      else if (k === 'dur') { reset(); s.dur = +x; reset() }
      else s[k] = x;
      if (k === 'light') setMainLight(x);
      if (k === 'mask') { frame(); if (!own()) reset() }
      sync();
    } else if (sh.contains(b) && b.dataset.t) {
      const t = b.dataset.t; s[t] = !s[t];
      if (t === 'lab') { st.lab = s.lab; if (TL.on) TL.flags() }
      sync();
    }
  });
  addEventListener('keydown', e => { if (!s.open) return; if (e.key === 'Escape') { if (OUT.offline) OUT.cancel(); else if (OUT.on) OUT.end(); else if (!OUT.close()) s.st !== 'stop' ? stop() : (s.main ? showMain(false) : show(false)) } else if (e.key === ' ' && !/BUTTON|INPUT|TEXTAREA/.test((e.target || {}).tagName)) { e.preventDefault(); s.st === 'play' ? pause() : play() } else if (s.path === 'F' && TL.on && /^[1-6]$/.test(e.key)) { s.seek = null; TL.to(+e.key - 1) } });
  let lt = 0; cv.addEventListener('pointerup', e => { if (!s.open || !e.isPrimary || !s.dn || Math.hypot(e.clientX - s.dn[0], e.clientY - s.dn[1]) > 9 || performance.now() - s.dn[2] > 400) return; if (OUT.on) wake(); const n = performance.now(); if (s.path === 'F' && TL.on && n - lt < 380) { lt = 0; s.seek = null; TL.to((Math.round(st.tw ? st.tw.b : st.e) + 1) % 6) } else lt = n }); hint.addEventListener('click', () => wake());
  const pack = () => s.open && TL.on ? '.' + [shot() && !SHOT.key ? 'E' : s.path, shot() && !SHOT.key ? 30 : Math.round(s.dur), s.mask, ['am', 'dusk', 'night'].indexOf(s.light), (s.lab ? 1 : 0) + (s.card !== '0' ? 2 : 0) + (s.note ? 4 : 0) + (s.geo ? 8 : 0) + (s.card === '2' ? 16 : 0) + (s.sig ? 32 : 0)].join('.') : '';
  function unpack(t) { const m = String(t).match(/^\d+\.\d+\.([A-K]|S\d{1,2})\.(\d{1,2})\.(9|16|0)\.([0-2])\.(\d{1,2})$/); const S = m && m[1][1] && SHOT.get(m[1]); if (!m || !S && !DUR.includes(+m[2])) return; s.path = S ? 'F' : m[1][1] ? 'F' : m[1]; if (!S) s.dur = +m[2]; s.mask = m[3]; const l = ['am', 'dusk', 'night'][+m[4]]; s.lab = !!(m[5] & 1); s.card = m[5] & 2 ? m[5] & 16 ? '2' : 'all' : '0'; s.note = !!(m[5] & 4); s.geo = !!(m[5] & 8); s.sig = !!(m[5] & 32); setMainLight(l); show(true); if (S) { const c = s.card, b = s.lab, x = s.mask; pick(m[1]); s.card = c; s.lab = st.lab = b; s.mask = x; if (TL.on) TL.flags(); frame(); reset(); sync() } }
  const leave = () => { if (s.main) showMain(false); else show(false) };
  SHOT.face(sh, { s, pick, play, stop, sync, frame, show, showMain, tab: setTab, isShot: () => !!shot() });
  return { s, place, pick, fname: () => { const q = shot(); return q ? q.file : '' }, labels, step, mainFrame, renderAt, play, pause, stop, rec, show, showMain, pack, unpack, leave, pose, prep, frame, sync, card: { box: cd, a: ctx, b: csb, get o() { return co } }, el: { nt, sg, geo, gb, bt, ndl, hint, dip }, get mainOn() { return s.open && s.main }, get busy() { return s.open && (s.st === 'play' || s.path === 'K' && FLY.moving || s.seek != null || OUT.on || OUT.arm || OUT.offline || Math.abs(o.y - c.y) + Math.abs(o.p - c.p) + Math.abs(o.z - c.z) > 1e-3) } };
})();
