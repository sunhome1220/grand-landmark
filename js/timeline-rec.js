/* 時間軸與主場景的錄影模式（Sean 2026/12/28–29）。由 js/timeline.js 載入。
   TREC：取景框、構圖輔助線（三分線與 9:16 安全區）、控制列、設定面板、鏡頭路徑、年代字卡、主場景錄影與逐格算圖介面。 */
const TREC = (() => {
  const $ = (t, a = {}, h) => { const e = document.createElement(t); for (const k in a) e.setAttribute(k, a[k]); if (h != null) e.innerHTML = h; return e };
  const ui = TL.ui, st = TL.st, cv = R.domElement;
  const OX = () => TL.on ? TL.G.OX : 0, OZ = () => TL.on ? TL.G.OZ : 0;
  const V = a => new T.Vector3(a[0] + OX(), a[1], a[2] + OZ());
  const s = {
    open: false, main: false, st: 'stop', path: 'F', dur: 30, mask: '9', light: 'am', lab: true, card: 'all', note: false, geo: false, sig: false, guide: false, t: 0, seek: null,
    yrMode: 'fix', yrFix: 1, yrA: 1, yrB: 5, yrTouched: false,
    orbitDir: 1, orbitDeg: 360, panDir: 1,
    wpMode: 'linear', wps: [],
    se: { G: { a: null, b: null }, H: { a: null, b: null }, I: { a: null, b: null }, J: { a: null, b: null } }
  };
  const LEAD = .6, DUR = [8, 12, 15, 30, 45];
  const PN = { E: ['一鏡到底', '今天 → 1792 → 淤積 → 今天，鏡頭全程不停，年代連續變化'], A: ['河港飛入', '從淡水河上空往東飛，沿街降到祖師廟前'], B: ['沿街前進', '低空沿貴陽街由西往東，經過青山宮，到祖師廟前'], C: ['淤積縮時', '高空固定鏡頭，年代從 1792 連續走到今天'], D: ['三廟巡禮', '龍山寺、青山宮、祖師廟，依序推近再拉遠'] };
  const MV = { F: ['自由', '自己轉動、縮放畫面。按播放時年代會依下方設定固定或從起點走到終點'], G: ['環繞', '繞著畫面中心旋轉（可選順／逆時針、角度與起訖位置）'], H: ['橫移', '往右或往左平移（也可自行設起點與終點）'], I: ['推近', '慢慢靠近目標（也可自行設起點與終點）'], J: ['拉遠', '慢慢退後並升高（也可自行設起點與終點）'], W: ['航點', '依序飛過自訂航點（移動畫面按「＋加航點」記下視角、焦段與光圈，可選直線或平滑曲線）'], K: ['空拍機', '用手把像空拍機一樣飛，按 G／按鈕記下航點轉成導演腳本，按 ✕ 錄影'] };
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
        '<div id="tr-mvopt" hidden></div>' +
        row('路徑', 'path', Object.keys(PN).map(k => [k, PN[k][0]]), 'preset') +
        '<p id="tr-d"></p><div id="tr-help" hidden></div><hr class="tr-sep">' +
        row('長度', 'dur', DUR.map(d => [d, d + ' 秒'])) +
        '<div class="tr-row yr-mode"><span>年代</span><div><button type="button" data-ym="fix">固定</button><button type="button" data-ym="range">範圍（起→迄）</button></div></div>' +
        '<div class="tr-row yr-fix"><span></span><div class="tr-yrw">' +
          '<div class="tr-yrbtns">' + [0, 1, 2, 3, 4, 5].map(i => '<button type="button" data-k="yr" data-x="' + i + '">' + i + '</button>').join('') + '</div>' +
          '<div class="ln-slw tr-yrsl"><input id="tr-yrf" type="range" min="0" max="5" step="0.01" aria-label="固定年代"><b id="tr-yrfv"></b></div>' +
        '</div></div>' +
        '<div class="tr-row yr-rng" hidden><span></span><div class="tr-yrw">' +
          '<div class="tr-yrsub"><div class="tr-yrhd"><small>起點年</small><b id="tr-yrav"></b></div>' +
            '<div class="tr-yrbtns">' + [0, 1, 2, 3, 4, 5].map(i => '<button type="button" data-ya="' + i + '">' + i + '</button>').join('') + '</div>' +
            '<div class="ln-slw tr-yrsl"><input id="tr-yra" type="range" min="0" max="5" step="0.01" aria-label="起始年代"></div>' +
          '</div>' +
          '<div class="tr-yrsub"><div class="tr-yrhd"><small>終點年</small><button type="button" class="tr-yswap" data-yswap="1" title="交換起點與終點年代">⇄ 倒轉</button><b id="tr-yrbv"></b></div>' +
            '<div class="tr-yrbtns">' + [0, 1, 2, 3, 4, 5].map(i => '<button type="button" data-yb="' + i + '">' + i + '</button>').join('') + '</div>' +
            '<div class="ln-slw tr-yrsl"><input id="tr-yrb" type="range" min="0" max="5" step="0.01" aria-label="結束年代"></div>' +
          '</div>' +
        '</div></div>' +
        row('取景框', 'mask', [['9', '9:16 直式'], ['16', '16:9 橫式'], ['0', '不裁切']]) +
        row('光影', 'light', [['am', '上午 9:00'], ['dusk', '黃昏'], ['night', '夜間']]) +
        (typeof LENS !== 'undefined'
          ? '<div class="tr-row lens-f"><span>焦段</span><div class="tr-wrap">' + LENS.PRESETS.map(p => `<button type="button" data-lf="${p.mm == null ? 'auto' : p.mm}">${p.label}${p.sub ? `<small>${p.sub}</small>` : ''}</button>`).join('') + '</div></div>' +
            '<div class="tr-row lens-sl"><span></span><div class="ln-slw"><input id="tr-lfr" type="range" min="13" max="200" step="1" aria-label="錄影等效焦段 mm"><b id="tr-lfv"></b></div></div>' +
            '<div class="tr-row lens-ap"><span>光圈</span><div class="tr-wrap">' + LENS.APERTURES.map(f => `<button type="button" data-lap="${f}">${f >= 15.5 ? 'f/16 關' : LENS.fmtF(f)}</button>`).join('') + '</div></div>' +
            '<div class="tr-row lens-fc" hidden><span>對焦</span><div class="tr-fcw"><div class="tr-wrap"><button type="button" data-lfm="auto">自動</button><button type="button" data-lfm="lock">鎖定</button></div><div class="ln-slw tr-fd" hidden><input id="tr-ldr" type="range" min="0" max="1000" step="1" aria-label="錄影對焦距離"><b id="tr-ldv"></b></div></div></div>'
          : '') +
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
  const bar = $('div', { id: 'tr-bar', hidden: '' }, '<div class="tr-top"><button type="button" id="tr-set" aria-expanded="false"></button><button type="button" id="tr-home" hidden title="回到進入錄影前的位置">↩ 原位置</button><button type="button" id="tr-fs" aria-pressed="false">⛶ 全螢幕</button><button type="button" id="tr-x" aria-label="關閉錄影模式">✕</button></div><div id="tr-fly" hidden></div><div id="tr-wpbar" hidden></div><div class="tr-pg"><b id="tr-y"></b><input id="tr-r" type="range" min="0" max="1000" step="1" aria-label="播放進度"><span id="tr-s"></span></div><div class="tr-bt" role="group" aria-label="播放控制"><button type="button" data-a="play"><i>▶\uFE0E</i>播放</button><button type="button" data-a="pause"><i>❚❚</i>暫停</button><button type="button" data-a="stop"><i>■</i>停止</button><button type="button" data-a="rec"><i>●</i><span>錄影</span></button></div>');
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
  const fmtE = e => !TL.on ? '今天' : (e > 3.97 && e < 4.03 ? '今天' : String(Math.round(TL.G.year(e))));
  const btnYrLabel = i => !TL.on ? '' : (i < 4 ? TL.G.YR[i] : i === 4 ? '今天' : '2036');
  const yr = () => TL.on ? fmtE(st.e) : (typeof YRS !== 'undefined' && YRS.st.Y != null ? (Math.abs(YRS.st.Y - YRS.NOW) < 0.2 ? '今天' : String(Math.round(YRS.st.Y))) : '今天');
  const say = m => { if (window.__share && __share.toast) __share.toast(m) };
  const capPose = () => ({
    p: cam.position.clone(),
    g: ctl.target.clone(),
    focal: typeof LENS !== 'undefined' ? LENS.st.focal : null,
    aperture: typeof LENS !== 'undefined' ? LENS.st.aperture : 16,
    focusMode: typeof LENS !== 'undefined' ? LENS.st.focusMode : 'auto',
    focusDist: typeof LENS !== 'undefined' ? LENS.st.focusDist : 120,
    e: TL.on ? (st.tw ? st.tw.b : st.e) : 4
  });
  const applyLensPose = q => {
    if (!q || typeof LENS === 'undefined') return;
    LENS.setFocal(q.focal != null ? q.focal : null, true);
    if (q.aperture != null) LENS.setAperture(q.aperture);
    if (q.focusMode) LENS.setFocusMode(q.focusMode);
    if (q.focusMode === 'lock' && q.focusDist != null) LENS.setFocusDist(q.focusDist);
  };
  const applyLensLerp = (a, b, f) => {
    if (typeof LENS === 'undefined' || !a || !b) return;
    const diffF = a.focal !== b.focal;
    const diffA = Math.abs((a.aperture == null ? 16 : a.aperture) - (b.aperture == null ? 16 : b.aperture)) > 0.05;
    const bothLock = a.focusMode === 'lock' && b.focusMode === 'lock';
    const diffD = bothLock && Math.abs((a.focusDist || 120) - (b.focusDist || 120)) > 0.5;
    if (!diffF && !diffA && !diffD) return;
    if (diffF && (a.focal != null || b.focal != null)) {
      const asp = st.fr ? st.fr.w / st.fr.h : (s.mask === '16' ? 16 / 9 : 9 / 16);
      const fb = LENS.curFocalMm();
      const mm = (a.focal != null ? a.focal : fb) + ((b.focal != null ? b.focal : fb) - (a.focal != null ? a.focal : fb)) * f;
      st.fov = LENS.focalToFov(mm, asp);
    }
    const apA = a.aperture == null ? 16 : a.aperture, apB = b.aperture == null ? 16 : b.aperture;
    const sc = { aperture: apA + (apB - apA) * f };
    if (bothLock) sc.focus = (a.focusDist || 120) + ((b.focusDist || 120) - (a.focusDist || 120)) * f;
    else if (a.focusMode === 'lock' && f < 0.5) sc.focus = a.focusDist || 120;
    else if (b.focusMode === 'lock' && f >= 0.5) sc.focus = b.focusDist || 120;
    LENS.setScript(sc);
  };
  const applyYearAt = u => {
    if (!TL.on || SHOT.dir || SHOT.cur || s.path === 'E' || s.path === 'C' || s.path === 'K') return;
    const c = Math.max(0, Math.min(1, u));
    const te = s.yrMode === 'range' ? (s.yrA + (s.yrB - s.yrA) * c) : s.yrFix;
    TL.to(Math.max(0, Math.min(5, te)), 0);
  };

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

  function renderMvOpt() {
    const el = sh.querySelector('#tr-mvopt'); if (!el) return;
    if (shot() || !['G', 'H', 'I', 'J', 'W'].includes(s.path)) { el.hidden = true; el.innerHTML = ''; return }
    el.hidden = false;
    const se = s.se[s.path] || {};
    if (s.path === 'G') {
      el.innerHTML =
        '<div class="tr-row mvsub"><span>方向</span><div class="tr-wrap">' +
          '<button type="button" data-od="1" class="' + (s.orbitDir === 1 ? 'on' : '') + '">↻ 順時針</button>' +
          '<button type="button" data-od="-1" class="' + (s.orbitDir === -1 ? 'on' : '') + '">↺ 逆時針</button>' +
          [90, 180, 360].map(d => '<button type="button" data-oa="' + d + '" class="' + (s.orbitDeg === d ? 'on' : '') + '">' + d + '°</button>').join('') +
        '</div></div>' +
        '<div class="tr-row mvsub"><span>起訖</span><div class="tr-wrap">' +
          '<button type="button" data-se="a" class="' + (se.a ? 'on' : '') + '">📍 ' + (se.a ? '已設起點' : '設起點') + '</button>' +
          '<button type="button" data-se="b" class="' + (se.b ? 'on' : '') + '">🏁 ' + (se.b ? '已設終點' : '設終點') + '</button>' +
          (se.a || se.b ? '<button type="button" data-se="clr">重設起訖</button>' : '') +
        '</div></div>';
    } else if (s.path === 'H') {
      el.innerHTML =
        '<div class="tr-row mvsub"><span>方向</span><div class="tr-wrap">' +
          '<button type="button" data-pd="1" class="' + (s.panDir === 1 ? 'on' : '') + '">→ 往右</button>' +
          '<button type="button" data-pd="-1" class="' + (s.panDir === -1 ? 'on' : '') + '">← 往左</button>' +
        '</div></div>' +
        '<div class="tr-row mvsub"><span>起訖</span><div class="tr-wrap">' +
          '<button type="button" data-se="a" class="' + (se.a ? 'on' : '') + '">📍 ' + (se.a ? '已設起點' : '設起點') + '</button>' +
          '<button type="button" data-se="b" class="' + (se.b ? 'on' : '') + '">🏁 ' + (se.b ? '已設終點' : '設終點') + '</button>' +
          (se.a && se.b ? '<button type="button" data-se="toW">轉多點航線</button>' : '') +
          (se.a || se.b ? '<button type="button" data-se="clr">重設</button>' : '') +
        '</div></div>';
    } else if (s.path === 'I' || s.path === 'J') {
      el.innerHTML =
        '<div class="tr-row mvsub"><span>起訖</span><div class="tr-wrap">' +
          '<button type="button" data-se="a" class="' + (se.a ? 'on' : '') + '">📍 ' + (se.a ? '已設起點' : '設起點') + '</button>' +
          '<button type="button" data-se="b" class="' + (se.b ? 'on' : '') + '">🏁 ' + (se.b ? '已設終點' : '設終點') + '</button>' +
          (se.a && se.b ? '<button type="button" data-se="toW">轉多點航線</button>' : '') +
          (se.a || se.b ? '<button type="button" data-se="clr">重設</button>' : '') +
        '</div></div>';
    } else if (s.path === 'W') {
      const pills = s.wps.map((w, i) => '<button type="button" data-wj="' + i + '" title="跳到第 ' + (i + 1) + ' 個航點">' + (i + 1) + (w.focal ? '·' + Math.round(w.focal) : '') + '</button>').join('');
      el.innerHTML =
        '<div class="tr-row mvsub"><span>路線</span><div class="tr-wrap">' +
          '<button type="button" data-wm="linear" class="' + (s.wpMode === 'linear' ? 'on' : '') + '">直線</button>' +
          '<button type="button" data-wm="smooth" class="' + (s.wpMode === 'smooth' ? 'on' : '') + '">平滑曲線</button>' +
        '</div></div>' +
        '<div class="tr-row mvsub"><span>航點</span><div class="tr-wrap">' +
          '<button type="button" data-wa="add" class="tr-wpadd">＋ 加航點</button>' +
          '<button type="button" data-wa="pop"' + (s.wps.length ? '' : ' disabled') + '>刪最後</button>' +
          '<button type="button" data-wa="clr"' + (s.wps.length ? '' : ' disabled') + '>清空</button>' +
          '<button type="button" data-wa="dir"' + (s.wps.length >= 2 ? '' : ' disabled') + '>轉導演腳本</button>' +
        '</div></div>' +
        (s.wps.length ? '<div class="tr-row mvsub"><span></span><div class="tr-wplist">' + pills + '</div></div>' : '');
    }
  }
  function renderWpBar() {
    const el = q('#tr-wpbar'); if (!el) return;
    const showBar = s.open && s.st === 'stop' && sh.hidden && !OUT.on && !OUT.arm && !OUT.offline && ['W', 'G', 'H', 'I', 'J'].includes(s.path);
    const wasHidden = el.hidden;
    el.hidden = !showBar;
    if (showBar) {
      const se = s.se[s.path] || {};
      if (s.path === 'W') {
        const pills = s.wps.map((_, i) => '<button type="button" class="wp-n" data-wj="' + i + '" title="預覽第 ' + (i + 1) + ' 點">' + (i + 1) + '</button>').join('');
        el.innerHTML =
          '<button type="button" class="wp-add" data-wa="add">＋ 加航點</button>' +
          '<button type="button" data-wm="toggle">' + (s.wpMode === 'linear' ? '直線' : '平滑') + '</button>' +
          pills +
          (s.wps.length ? '<button type="button" data-wa="pop" title="刪最後一點">↩</button><button type="button" data-wa="clr">清空</button>' : '<span class="wp-tip">移到角度點加入（至少 2 點）</span>');
      } else if (s.path === 'G') {
        el.innerHTML =
          '<button type="button" data-od="toggle" class="on">' + (s.orbitDir === 1 ? '↻ 順時針' : '↺ 逆時針') + '</button>' +
          '<button type="button" data-oa="cycle">' + s.orbitDeg + '°</button>' +
          '<button type="button" data-se="a" class="' + (se.a ? 'on' : '') + '">📍 起點</button>' +
          '<button type="button" data-se="b" class="' + (se.b ? 'on' : '') + '">🏁 終點</button>' +
          (se.a || se.b ? '<button type="button" data-se="clr" title="重設起訖">✕</button>' : '');
      } else if (s.path === 'H') {
        el.innerHTML =
          '<button type="button" data-pd="toggle" class="on">' + (s.panDir === 1 ? '→ 往右' : '← 往左') + '</button>' +
          '<button type="button" data-se="a" class="' + (se.a ? 'on' : '') + '">📍 起點</button>' +
          '<button type="button" data-se="b" class="' + (se.b ? 'on' : '') + '">🏁 終點</button>' +
          (se.a && se.b ? '<button type="button" data-se="toW">＋多點</button>' : '') +
          (se.a || se.b ? '<button type="button" data-se="clr" title="重設起訖">✕</button>' : '');
      } else {
        el.innerHTML =
          '<button type="button" data-se="a" class="' + (se.a ? 'on' : '') + '">📍 起點</button>' +
          '<button type="button" data-se="b" class="' + (se.b ? 'on' : '') + '">🏁 終點</button>' +
          (se.a && se.b ? '<button type="button" data-se="toW">＋多點</button>' : '') +
          (se.a || se.b ? '<button type="button" data-se="clr" title="重設起訖">✕</button>' : '');
      }
    }
    if (wasHidden !== el.hidden && s.open) frame();
  }
  function sync() {
    sh.querySelector('.tr-row.preset').hidden = !TL.on;
    const yrDis = s.path === 'E' || s.path === 'C' || !!shot();
    sh.querySelector('.tr-row.yr-mode').hidden = !TL.on;
    sh.querySelector('.tr-row.yr-fix').hidden = !TL.on || s.yrMode !== 'fix';
    sh.querySelector('.tr-row.yr-rng').hidden = !TL.on || s.yrMode !== 'range';
    sh.querySelectorAll('[data-ym]').forEach(b => {
      const o = s.yrMode === b.dataset.ym;
      b.classList.toggle('on', o); b.setAttribute('aria-pressed', o ? 'true' : 'false'); b.disabled = yrDis;
    });
    const yrf = sh.querySelector('#tr-yrf'), yrfv = sh.querySelector('#tr-yrfv');
    if (yrf) { if (document.activeElement !== yrf) yrf.value = s.yrFix; yrf.disabled = yrDis }
    if (yrfv) yrfv.textContent = fmtE(s.yrFix);
    const yra = sh.querySelector('#tr-yra'), yrav = sh.querySelector('#tr-yrav');
    const yrb = sh.querySelector('#tr-yrb'), yrbv = sh.querySelector('#tr-yrbv');
    if (yra) { if (document.activeElement !== yra) yra.value = s.yrA; yra.disabled = yrDis }
    if (yrb) { if (document.activeElement !== yrb) yrb.value = s.yrB; yrb.disabled = yrDis }
    if (yrav) yrav.textContent = fmtE(s.yrA);
    if (yrbv) yrbv.textContent = fmtE(s.yrB);
    sh.querySelectorAll('[data-ya]').forEach(b => {
      const i = +b.dataset.ya, o = TL.on && Math.abs(s.yrA - i) < .03;
      b.textContent = btnYrLabel(i); b.classList.toggle('on', o); b.setAttribute('aria-pressed', o ? 'true' : 'false'); b.disabled = yrDis;
    });
    sh.querySelectorAll('[data-yb]').forEach(b => {
      const i = +b.dataset.yb, o = TL.on && Math.abs(s.yrB - i) < .03;
      b.textContent = btnYrLabel(i); b.classList.toggle('on', o); b.setAttribute('aria-pressed', o ? 'true' : 'false'); b.disabled = yrDis;
    });
    const ysw = sh.querySelector('[data-yswap]'); if (ysw) ysw.disabled = yrDis;
    renderMvOpt();
    renderWpBar();
    const isSh = !!shot();
    sh.querySelectorAll('[data-s="set"]').forEach(b => {
      const o = isSh && b.dataset.n === SHOT.key;
      b.classList.toggle('on', o);
      b.setAttribute('aria-pressed', o ? 'true' : 'false');
    });
    const dot = sh.querySelector('.tr-dot'); if (dot) dot.hidden = !isSh;
    sh.querySelectorAll('[data-k]').forEach(b => {
      const k = b.dataset.k, o = k === 'yr' ? (TL.on && Math.abs(s.yrFix - +b.dataset.x) < .03) : String(s[k]) === b.dataset.x;
      b.classList.toggle('on', o); b.setAttribute('aria-pressed', o);
      if (k === 'yr' && TL.on) { b.textContent = btnYrLabel(+b.dataset.x); b.disabled = yrDis }
      if (k === 'dur') b.disabled = !!shot();
    });
    sh.querySelectorAll('[data-t]').forEach(b => { b.classList.toggle('on', s[b.dataset.t]); b.setAttribute('aria-pressed', s[b.dataset.t]) });
    const K = s.path === 'K', H = sh.querySelector('#tr-help'); H.hidden = !K; if (K && !H.firstChild) H.innerHTML = FLY.help();
    const nm = name() || ['運鏡', ''];
    const m = own() || shot() || !TL.on ? '' : (Q || GYR).miss(s.path, st.e);
    sh.querySelector('#tr-d').textContent = nm[1] + '。' + m;
    const ls = typeof LENS !== 'undefined' ? LENS.summary() : '';
    const extra = s.path === 'G' ? (s.orbitDir === 1 ? '順' : '逆') + s.orbitDeg + '°' : s.path === 'W' ? s.wps.length + '點' + (s.wpMode === 'linear' ? '直' : '曲') : '';
    const yt = TL.on && !shot() && s.path !== 'E' && s.path !== 'C' ? (s.yrMode === 'range' ? fmtE(s.yrA) + '→' + fmtE(s.yrB) : fmtE(s.yrFix)) : '';
    q('#tr-set').innerHTML = '<b>' + nm[0].replace(/[&<>]/g, c => '&#' + c.charCodeAt(0) + ';') + '</b><span class="tr-meta">・' + (extra ? extra + '・' : '') + (yt ? yt + '・' : '') + Math.round(s.dur) + ' 秒・' + ({ 9: '9:16', 16: '16:9', 0: '不裁切' }[s.mask]) + (ls ? '・' + ls : '') + '</span><em>' + (sh.hidden ? '設定 ▴' : '收起 ▾') + '</em>';
    {
    const yrf = sh.querySelector('#tr-yrf'), yra = sh.querySelector('#tr-yra'), yrb = sh.querySelector('#tr-yrb');
    if (yrf) yrf.addEventListener('input', e => { s.yrTouched = true; s.yrFix = +e.target.value; TL.to(s.yrFix, 0); const v = sh.querySelector('#tr-yrfv'); if (v) v.textContent = fmtE(s.yrFix); sync() });
    if (yra) yra.addEventListener('input', e => { s.yrTouched = true; s.yrMode = 'range'; s.yrA = +e.target.value; TL.to(s.yrA, 0); const v = sh.querySelector('#tr-yrav'); if (v) v.textContent = fmtE(s.yrA); sync() });
    if (yrb) yrb.addEventListener('input', e => { s.yrTouched = true; s.yrMode = 'range'; s.yrB = +e.target.value; TL.to(s.yrB, 0); const v = sh.querySelector('#tr-yrbv'); if (v) v.textContent = fmtE(s.yrB); sync() });
  }
  if (typeof LENS !== 'undefined') {
      const mmNow = LENS.st.focal != null ? LENS.st.focal : LENS.curFocalMm();
      sh.querySelectorAll('[data-lf]').forEach(b => {
        const on = b.dataset.lf === 'auto' ? LENS.st.focal == null : (LENS.st.focal != null && Math.abs(LENS.st.focal - +b.dataset.lf) < 0.6);
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      const lfr = sh.querySelector('#tr-lfr'), lfv = sh.querySelector('#tr-lfv');
      if (lfr && document.activeElement !== lfr) lfr.value = Math.round(Math.max(LENS.MIN_MM, Math.min(LENS.MAX_MM, mmNow)));
      if (lfv) lfv.textContent = (LENS.st.focal == null ? '自動 ' : '') + Math.round(mmNow) + 'mm';
      sh.querySelectorAll('[data-lap]').forEach(b => {
        const on = Math.abs(LENS.st.aperture - +b.dataset.lap) < 0.15;
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      const fcr = sh.querySelector('.lens-fc'); if (fcr) fcr.hidden = LENS.st.aperture >= 15.5;
      sh.querySelectorAll('[data-lfm]').forEach(b => {
        const on = LENS.st.focusMode === b.dataset.lfm;
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      const fdw = sh.querySelector('.tr-fd'); if (fdw) fdw.hidden = LENS.st.focusMode !== 'lock';
      const ldr = sh.querySelector('#tr-ldr'), ldv = sh.querySelector('#tr-ldv');
      if (ldr && document.activeElement !== ldr) ldr.value = LENS.distToSlider(LENS.st.focusDist);
      if (ldv) ldv.textContent = LENS.fmtDist(LENS.st.focusMode === 'lock' ? LENS.st.focusDist : cam.position.distanceTo(ctl.target));
    }
    nt.hidden = !s.note; geo.hidden = !s.geo; sg.hidden = !s.sig;
    q('#tr-home').hidden = !movedFromEntry();
    guide.hidden = !s.guide || !s.open; guide.classList.toggle('safe9', s.mask === '9');
    btns();
    if (typeof FLY !== 'undefined' && FLY.syncHud) FLY.syncHud();
  }
  const btns = () => { const r = OUT.on; for (const b of bar.querySelectorAll('[data-a]')) { const a = b.dataset.a, o = a === 'rec' ? r : a === s.st; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o) } q('[data-a=rec] span').textContent = r ? '結束錄影' : '錄影'; q('[data-a=pause]').disabled = s.st !== 'play' && s.st !== 'pause' };
  let pt = ''; const prog = () => { const y = yr(), freeTimed = s.path === 'F' && (s.yrMode === 'range' || s.st !== 'stop'), u = free() && !freeTimed ? (TL.on ? st.e / 5 : 0) : Math.max(0, Math.min(1, s.t / Math.max(0.01, s.dur))), t = free() && !freeTimed ? '' : Math.floor(Math.max(0, Math.min(s.t, s.dur))) + ' / ' + Math.round(s.dur) + ' 秒', k = y + t; if (k !== pt) { pt = k; q('#tr-y').textContent = y; q('#tr-s').textContent = t } if (s.seek == null) rg.value = u * 1000; rg.style.setProperty('--u', (rg.value / 10) + '%') };
  function geoTick() { if (!s.geo || !st.fr) return; const d = cam.position.distanceTo(ctl.target), px = st.fr.h / (2 * d * Math.tan(cam.fov * Math.PI / 360)), m = st.fr.w * .24 / px, e = 10 ** Math.floor(Math.log10(Math.max(1e-3, m))), n = m / e >= 5 ? 5 * e : m / e >= 2 ? 2 * e : e, t = n + ' 公尺'; gb.style.width = (n * px).toFixed(1) + 'px'; if (bt.textContent !== t) bt.textContent = t; const x = ctl.target.x - cam.position.x, z = ctl.target.z - cam.position.z; ndl.setAttribute('transform', `rotate(${(-Math.atan2(x, -z) * 180 / Math.PI).toFixed(1)})`) }

  function frame() {
    const c = cv.style; if (!s.open) { mk.hidden = true; guide.hidden = true; st.fr = st.fix = null; st.fov = 0; for (const k of ['position', 'left', 'top', 'width', 'height']) c[k] = ''; return }
    mk.hidden = false; const W = view.clientWidth, H = view.clientHeight, side = W > H && H <= 500, T0 = s.full ? 0 : parseFloat(getComputedStyle(mk).paddingTop) || 8, AW = s.full ? W : side ? W - bar.offsetWidth - 12 : W, AH = s.full ? H : side ? H - T0 - 8 : H - bar.offsetHeight - T0 - 8; if (!OUT.on || !s.asp) s.asp = AW / AH;   /* 錄到一半進出全螢幕或轉手機時，「不裁切」的比例維持開錄時的，影片才不會變形 */
    s.W = W; s.H = H; const a = s.mask === '9' ? 9 / 16 : s.mask === '16' ? 16 / 9 : s.asp; let w = AW, h = w / a; if (h > AH) { h = AH; w = h * a } w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); const x = Math.round((AW - w) / 2), y = Math.round(T0 + (AH - h) / 2), even = n => 2 * Math.round(n / 2), full = OUT.on || OUT.arm || OUT.offline, pw = full ? (a < 1 ? 1080 : 1920) : Math.round(w * MAX_DPR), ph = full ? even(pw / a) : Math.round(h * MAX_DPR);
    st.fr = { x, y, w, h }; if (!SHOT.dir) st.fov = typeof LENS !== 'undefined' ? LENS.fov(a, a < 1 ? 60 : 45) : (a < 1 ? 60 : 45); st.fix = { pw, ph };
    const B = { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' };
    Object.assign(fr.style, B); Object.assign(c, { position: 'absolute' }, B);
    cd.style.fontSize = Math.max(13, Math.min(44, a < 1 ? w * .062 : h * .058)) + 'px';
    ui.style.setProperty('--b', bar.offsetHeight + 'px');
    guide.hidden = !s.guide; guide.classList.toggle('safe9', s.mask === '9');
    sh.style.setProperty('--b', bar.offsetHeight + 'px');
    size();
  }

  /* ---------- 全螢幕（Sean 2026/12/30：「錄影橫向時想改成可全螢幕」） ----------
     取景框放到整個螢幕，控制列浮在畫面上：播放、錄影時自動收起，點畫面叫回來；沒在播放時點畫面可收起或叫回。
     電腦、Android、iPad 會連瀏覽器的網址列一起藏；iPhone 的 Safari 不開放網頁這樣做，只能放大到網頁範圍，從主畫面圖示開啟才會真正滿版。 */
  const FSD = document, fsEl = () => FSD.fullscreenElement || FSD.webkitFullscreenElement || null; let fsTip = false;
  function setFull(v) {
    v = !!v && s.open; if (v === !!s.full) return;
    const W = view.clientWidth, H = view.clientHeight;
    s.full = v; s.tap = false; ui.classList.toggle('rfs', v); wake();
    const b = q('#tr-fs'); b.textContent = v ? '✕ 結束全螢幕' : '⛶ 全螢幕'; b.setAttribute('aria-pressed', v);
    if (v) {
      sh.hidden = true; let m = '';
      if (W > H && H <= 500 && s.mask === '9' && !shot() && s.st === 'stop' && !OUT.on && !OUT.arm) { s.mask = '16'; m = '手機橫拿，已改成 16:9 橫式' }   /* 直式框在橫螢幕只剩中間一條 */
      const e = FSD.documentElement, f = e.requestFullscreen || e.webkitRequestFullscreen, land = s.mask === '16';
      if (f) {
        try { Promise.resolve(f.call(e, { navigationUI: 'hide' })).then(() => { if (!s.full) return offNative(); if (land && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { }) }, () => { }) } catch (_) { }
      } else if (!fsTip && !(navigator.standalone || matchMedia('(display-mode: standalone)').matches)) { fsTip = true; m = (m ? m + '；' : '') + '要連網址列一起藏，請從主畫面圖示開啟' }
      if (!m && land && W < H) m = '把手機橫過來，畫面會更大';
      if (m) say(m);
    } else offNative();
    frame(); sync();
  }
  function offNative() {
    try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock() } catch (_) { }
    const f = FSD.exitFullscreen || FSD.webkitExitFullscreen; if (fsEl() && f) try { Promise.resolve(f.call(FSD)).catch(() => { }) } catch (_) { }
  }
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) FSD.addEventListener(n, () => { if (!fsEl() && s.full) setFull(false) });   /* 按 Esc 或返回鍵離開 */

  function show(o) {
    if (OUT.on || OUT.arm) OUT.end(true);
    if (o === s.open && !s.main) return;
    if (o && !TL.on) return showMain(true);
    const showRet = !o && movedFromEntry();
    if (o) {
      hideBack();
      const ce = TL.on ? (st.tw ? st.tw.b : st.e) : null;
      entry = { p: cam.position.clone(), g: ctl.target.clone(), e: ce };
      if (TL.on && ce != null) {
        s.yrFix = ce; s.yrA = ce; s.yrB = ce >= 4.95 ? 0 : 5;
        if (!s.yrTouched) s.yrMode = s.path === 'F' ? 'range' : 'fix';
      }
    }
    if (!o) { setFull(false); s.path = 'F'; kp = null; SHOT.end(); s.main = false; cam.up.set(0, 1, 0); curRoll = 0 }
    s.open = o; s.main = false; s.st = 'stop'; s.seek = null; s.t = 0; bar.hidden = !o; ui.hidden = !TL.on && !o;
    q('#tr-fly').hidden = s.path !== 'K'; FLY.stop(); sh.hidden = true; if (typeof FLY !== 'undefined' && FLY.syncHud) FLY.syncHud();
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
    if (!o) { setFull(false); s.path = 'F'; kp = null; setMainLight('am'); SHOT.end(); cam.up.set(0, 1, 0); curRoll = 0; ctl.enabled = true; hint.hidden = true; R.setPixelRatio(curDpr) }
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
  const wpMove = pts => {
    const n = pts.length, U = [0];
    for (let i = 1; i < n; i++) U.push(U[i - 1] + Math.max(0.5, pts[i].p.distanceTo(pts[i - 1].p) + 0.35 * pts[i].g.distanceTo(pts[i - 1].g)));
    const tot = Math.max(0.5, U[n - 1]); for (let i = 0; i < n; i++) U[i] /= tot;
    const linear = s.wpMode === 'linear' || n === 2;
    const L = pts.map(q => [q.p.x, q.p.y, q.p.z, q.g.x, q.g.y, q.g.z]);
    let M = null;
    if (!linear) {
      M = L.map(() => [0, 0, 0, 0, 0, 0]);
      for (let j = 0; j < 6; j++) for (let i = 1; i < n - 1; i++) {
        const s0 = (L[i][j] - L[i - 1][j]) / Math.max(1e-6, U[i] - U[i - 1]);
        const s1 = (L[i + 1][j] - L[i][j]) / Math.max(1e-6, U[i + 1] - U[i]);
        M[i][j] = s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1);
      }
    }
    return t => {
      const k = tz(t, .16);
      let i = 0; while (i < n - 2 && k > U[i + 1]) i++;
      const h = Math.max(1e-6, U[i + 1] - U[i]), f = Math.max(0, Math.min(1, (k - U[i]) / h));
      if (linear) { P.lerpVectors(pts[i].p, pts[i + 1].p, f); G.lerpVectors(pts[i].g, pts[i + 1].g, f) }
      else {
        const f2 = f * f, f3 = f2 * f;
        const ev = j => L[i][j] * (2 * f3 - 3 * f2 + 1) + M[i][j] * h * (f3 - 2 * f2 + f) + L[i + 1][j] * (3 * f2 - 2 * f3) + M[i + 1][j] * h * (f3 - f2);
        P.set(ev(0), ev(1), ev(2)); G.set(ev(3), ev(4), ev(5));
      }
      applyLensLerp(pts[i], pts[i + 1], f);
    };
  };
  function exportWpsToDirector() {
    if (s.wps.length < 2) { say('至少需要 2 個航點才能轉成導演腳本'); return null }
    const rd = n => Math.round(n * 10) / 10, p0 = s.wps[0], p1 = s.wps[s.wps.length - 1];
    const yrSpec = TL.on ? (s.yrMode === 'range' ? [Math.round(TL.G.year(s.yrA)), Math.round(TL.G.year(s.yrB))] : Math.round(TL.G.year(s.yrFix))) : 2026;
    const seg = { name: '自訂航點', sec: Math.round(s.dur), move: 'waypoints', ease: s.wpMode === 'linear' ? 'linear' : 'smooth', points: s.wps.map(w => [rd(w.p.x), rd(w.p.y), rd(w.p.z)]), look: [rd(p1.g.x), rd(p1.g.y), rd(p1.g.z)], year: yrSpec };
    if (p0.focal != null || p1.focal != null) { const f0 = p0.focal != null ? Math.round(p0.focal) : 24, f1 = p1.focal != null ? Math.round(p1.focal) : f0; seg.focal = f0 === f1 ? f0 : [f0, f1] }
    if (Math.abs((p0.aperture || 16) - (p1.aperture || 16)) > 0.1 || (p0.aperture || 16) < 15.5) seg.aperture = Math.abs((p0.aperture || 16) - (p1.aperture || 16)) <= 0.1 ? p0.aperture : [p0.aperture, p1.aperture];
    const valid = DIRECTOR.validate({ name: '自訂航點腳本', file: 'waypoints-shot', aspect: s.mask === '16' ? '16:9' : '9:16', fps: 30, resolution: 1080, scene: TL.on ? 'timeline' : 'main', segments: [seg] });
    SHOT.use(valid, ''); SHOT.draw(); pick('D0'); say('已轉成導演腳本，可直接播放或逐格匯出 MP4'); return valid;
  }
  const MOVE = {
    G: k => {
      const rad = (s.orbitDeg * Math.PI / 180) * (s.orbitDir === 1 ? -1 : 1), se = s.se.G;
      if (se && se.b) {
        const sa = se.a || { p: P0, g: G0, focal: null, aperture: 16, focusMode: 'auto', focusDist: 120 };
        const dA = D.copy(sa.p).sub(sa.g), rA = Math.hypot(dA.x, dA.z), yA = dA.y, aA = Math.atan2(dA.x, dA.z);
        const dB = new T.Vector3().copy(se.b.p).sub(se.b.g), rB = Math.hypot(dB.x, dB.z), yB = dB.y;
        const r = rA + (rB - rA) * k, ang = aA + rad * k;
        G.lerpVectors(sa.g, se.b.g, k); P.set(G.x + Math.sin(ang) * r, G.y + yA + (yB - yA) * k, G.z + Math.cos(ang) * r); applyLensLerp(sa, se.b, k);
      } else {
        const sp = se && se.a ? se.a.p : P0, sg = se && se.a ? se.a.g : G0;
        D.copy(sp).sub(sg).applyAxisAngle(UP, rad * k); P.copy(sg).add(D); G.copy(sg);
      }
    },
    H: k => {
      const se = s.se.H;
      if (se && se.b) { const sa = se.a || { p: P0, g: G0, focal: null, aperture: 16, focusMode: 'auto', focusDist: 120 }; P.lerpVectors(sa.p, se.b.p, k); G.lerpVectors(sa.g, se.b.g, k); applyLensLerp(sa, se.b, k) }
      else { const sp = se && se.a ? se.a.p : P0, sg = se && se.a ? se.a.g : G0; D.copy(sg).sub(sp).cross(UP).normalize().multiplyScalar(sp.distanceTo(sg) * .9 * k * s.panDir); P.copy(sp).add(D); G.copy(sg).add(D) }
    },
    I: k => {
      const se = s.se.I;
      if (se && se.b) { const sa = se.a || { p: P0, g: G0, focal: null, aperture: 16, focusMode: 'auto', focusDist: 120 }; P.lerpVectors(sa.p, se.b.p, k); G.lerpVectors(sa.g, se.b.g, k); applyLensLerp(sa, se.b, k) }
      else { const sp = se && se.a ? se.a.p : P0, sg = se && se.a ? se.a.g : G0; G.copy(sg); P.copy(sp).sub(sg).multiplyScalar(1 - .62 * k).add(sg) }
    },
    J: k => {
      const se = s.se.J;
      if (se && se.b) { const sa = se.a || { p: P0, g: G0, focal: null, aperture: 16, focusMode: 'auto', focusDist: 120 }; P.lerpVectors(sa.p, se.b.p, k); G.lerpVectors(sa.g, se.b.g, k); applyLensLerp(sa, se.b, k) }
      else { const sp = se && se.a ? se.a.p : P0, sg = se && se.a ? se.a.g : G0; G.copy(sg); D.copy(sp).sub(sg); P.copy(D).multiplyScalar(1 + 1.4 * k).add(sg); P.y += D.length() * .5 * k }
    }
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
          if (typeof LENS !== 'undefined') LENS.setScript({ aperture: ev.aperture, focus: ev.focus });
          dirCard = ev.card;
          SHOT.syncFw(t * d.totalSec, ev.fireworks);
        };
        return cur;
      }
    }
    if (typeof LENS !== 'undefined') LENS.clearScript();
    dirCard = null; curRoll = 0;
    const q = SHOT.load(p); if (q) return cur = keyed(q.C);
    if (free()) return cur = null;
    if (p === 'W') {
      const pts = s.wps.slice();
      if (pts.length === 1 && (cam.position.distanceTo(pts[0].p) > 0.5 || ctl.target.distanceTo(pts[0].g) > 0.5)) pts.push(capPose());
      if (pts.length < 2) return cur = null;
      return cur = wpMove(pts);
    }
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
      else if (s.path === 'E') TL.to(pch((Q || GYR).EK, t), 0);
      else if (SHOT.cur) TL.to(pch(SHOT.cur.Y, t), 0);
      else if (s.path !== 'K') applyYearAt(t);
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
      if (l.lm && l.lm.ph) { const t = l.t + GY.phase(l.lm, X.G.year(e)); if (l.s !== t) { l.s = l.d.textContent = t; l.w = 0 } }   /* 興建、增修中的加註 */
      if (!l.w) { l.w = l.d.offsetWidth || 64; l.h = l.d.offsetHeight || 20 } lv.copy(l.v).project(cam); const x = F.x + (lv.x + 1) / 2 * F.w, y = F.y + (1 - lv.y) / 2 * F.h, m = l.on ? 4 : 18, v = l.fx == null ? 0 : Math.hypot(x - l.fx, y - l.fy) / dt / F.w; const k = 1.5 / dt, x2 = l.fx == null ? x : x + (x - l.fx) * k, y2 = l.fy == null ? y : y + (y - l.fy) * k; l.soon = l.on || x2 > F.x + l.w / 2 && x2 < F.x + F.w - l.w / 2 && y2 > F.y + l.h && y2 < y1; l.fx = x; l.fy = y; l.sp = l.sp == null ? v : l.sp + (v - l.sp) * Math.min(1, dt * 5);
      l.ok = lv.z < 1 && x > F.x + l.w / 2 + m && x < F.x + F.w - l.w / 2 - m && y > F.y + l.h + m && y < y1 - m && l.sp < (l.on ? .4 : .22); l.hold = l.ok ? (l.hold || 0) + dt : 0
    }
    cand.sort((a, b) => (b.on ? 1 : 0) - (a.on ? 1 : 0) || a.p - b.p || (b.hold || 0) - (a.hold || 0));
    for (const l of cand) {
      const lift = l.lead ? 24 : l.lm ? 16 : 8, py = Math.max(F.y + l.h + 6, l.fy - lift), cy = py - l.h / 2;
      const g = l.on ? 2 : 14, ok = l.ok && used.length < LMAX && (l.on || s.st === 'stop' || l.soon && l.hold > (l.p > 1.5 ? 1.5 : .5) && clk > (l.back || 0)) && (l.p <= 1.5 || l.on || !used.length) && !used.some(u => Math.abs(u[0] - l.fx) < (u[2] + l.w) / 2 + g && Math.abs(u[1] - cy) < (u[3] + l.h) / 2 + g);
      l.anc = 'b';
      if (l.on || ok) {
        const stem = l.lm || l.lead ? Math.max(0, Math.min(32, l.fy - py)) : 0;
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
    if (typeof LENS !== 'undefined' && !SHOT.dir) LENS.clearScript();
    if (keep) { cur = null; live(); return }
    if (!own()) { st.tw = null; prep(); pose(0) }
    else if (run) { if (cur) { pose(0); cur = null } else if (s.path !== 'K' && P0.lengthSq() > 0) { cam.position.copy(P0); ctl.target.copy(G0) } if (free() && TL.on) TL.to(s.e0 != null ? s.e0 : st.e, 0) }
    live();
  }
  function begin() { if (s.st !== 'stop') return; st.cam = null; if (own()) { P0.copy(cam.position); G0.copy(ctl.target); s.e0 = TL.on ? (st.tw ? st.tw.b : st.e) : 4; prep() } s.t = -LEAD }
  function play() {
    if (s.path === 'W' && s.wps.length < 2) {
      if (s.wps.length === 1 && (cam.position.distanceTo(s.wps[0].p) > 0.5 || ctl.target.distanceTo(s.wps[0].g) > 0.5)) { /* 1 點 + 目前畫面可飛 */ }
      else { say('請先按「＋ 加航點」至少記錄 2 個航點'); return }
    }
    if (s.st === 'end') reset(); begin(); OUT.warm(); s.st = 'play';
    if (free()) { st.tw = null; if (s.path === 'F' && TL.on) applyYearAt(0) }
    if (!sh.hidden) sh.hidden = true; live(); sync();
  }
  function pause() { if (s.st === 'play') s.st = 'pause'; else if (s.st === 'pause') return play(); live(); sync() }
  function stop(keep = false) { if (OUT.on) return OUT.end(); reset(keep || free()); if (TL.on) TL.sync(); sync() }
  function rec() { if (OUT.on) return OUT.end(); if (OUT.arm) return; if (s.st === 'end') reset(); sh.hidden = true; sync(); OUT.start(() => { if (!free() && s.st !== 'play') play(); wake(1.6) }) }
  rg.addEventListener('change', () => rg.blur());
  rg.addEventListener('input', () => {
    if (s.full) wake();
    const u = rg.value / 1000;
    if (s.path === 'F') { if (!TL.on) return; st.tw = null; if (s.yrMode === 'range' || s.st !== 'stop') { if (s.st === 'stop' || s.st === 'end') { begin(); s.t = s.st === 'end' ? s.dur : 0; s.st = 'pause'; live(); btns() } s.seek = u * s.dur } else s.seek = u * 5; return }
    if (s.path === 'K') { if (TL.on) { st.tw = null; s.seek = u * 5 } return }
    if (s.st === 'stop' || s.st === 'end') { begin(); s.t = s.st === 'end' ? s.dur : 0; s.st = 'pause'; live(); btns() } s.seek = u * s.dur;
  });
  let hid = 0; const wake = (t = 4) => { hid = t; s.tap = false; ui.classList.remove('quiet') };

  function step(dt) {
    if (!s.open || OUT.offline) return false;
    if (s.W !== view.clientWidth || s.H !== view.clientHeight) frame();
    geoTick(); clk += dt; const g = 1 - Math.exp(-dt * 7); for (const k in o) c[k] += (o[k] - c[k]) * g;
    if (s.full && s.st === 'play' && hid <= 0 && !ui.classList.contains('quiet')) hid = 3;
    if ((OUT.on || s.full && s.st === 'play' && sh.hidden) && hid > 0 && (hid -= dt) <= 0) ui.classList.add('quiet');
    if (s.full && !OUT.on && s.st !== 'play' && !s.tap && ui.classList.contains('quiet')) wake();
    if (s.path === 'F') {
      if (TL.on) {
        if (s.yrMode === 'range' || s.st !== 'stop') {
          if (s.seek != null) { s.t += (s.seek - s.t) * g; if (Math.abs(s.seek - s.t) < .02) { s.t = s.seek; s.seek = null } applyYearAt(s.t / Math.max(0.01, s.dur)) }
          else if (s.st === 'play') { s.t += dt; if (s.t >= s.dur) { s.t = s.dur; s.st = 'end'; s.te = clk; btns() } if (s.t >= 0) applyYearAt(s.t / Math.max(0.01, s.dur)) }
        } else if (s.seek != null) { st.e += (s.seek - st.e) * g; if (Math.abs(s.seek - st.e) < .004) { st.e = s.seek; s.seek = null } s.yrFix = st.e }
      } else if (s.st === 'play') { s.t += dt; if (s.t >= s.dur) { s.t = s.dur; s.st = 'end'; s.te = clk; btns() } }
    } else if (s.path === 'K') {
      if (TL.on) { if (s.seek != null) { st.e += (s.seek - st.e) * g; if (Math.abs(s.seek - st.e) < .004) { st.e = s.seek; s.seek = null } } else if (s.st === 'play') { s.t += dt; if (s.t > 0) st.e = Math.min(5, st.e + dt * 5 / s.dur); if (st.e >= 5) { s.st = 'end'; btns() } } }
    }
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
    if (typeof LENS !== 'undefined') {
      const fv = st.fov || wantFov();
      if (Math.abs(cam.fov - fv) > .01) {
        const inst = SHOT.dir || LENS.snapping || Math.abs(cam.fov - fv) < .35;
        cam.fov = inst ? fv : cam.fov + (fv - cam.fov) * Math.min(1, dt * 10);
        cam.updateProjectionMatrix();
      }
      LENS.tick(dt);
      LENS.render(() => { R.shadowMap.needsUpdate = SHD.s; SHD.s = false; R.render(S, cam) });
    } else {
      R.shadowMap.needsUpdate = SHD.s; SHD.s = false; R.render(S, cam);
    }
    if (SHOT.dir || SHOT.cur) SHOT.labels(Math.max(0, s.t), dt);
    if (typeof OUT !== 'undefined') OUT.tick(dt);
  }

  /* ---------- 確定性逐格算圖（Offline MP4 & CLI 專用） ---------- */
  function renderAt(t, dt, aspectNum) {
    s.t = t;
    clk = t;
    if (own() && !cur) begin();
    const u = Math.max(0, Math.min(1, t / Math.max(0.01, s.dur)));
    if (cur) pose(u);
    else if (s.path === 'F' && TL.on) applyYearAt(u);
    updateCard(dt);
    const nowMs = t * 1000;
    if (typeof CLOUD !== 'undefined') CLOUD.tick();
    if (typeof RIVER !== 'undefined') RIVER.tick(dt);
    if (typeof carTick === 'function') carTick(dt);
    SHOT.tick(dt);
    if (TL.on) {
      if (typeof LENS !== 'undefined') LENS.tick(dt, true);
      TL.draw(dt, nowMs);
      if (st.lab) labels(TL.labs(), null, () => st.e);
    } else {
      if (typeof CITYNEAR !== 'undefined') CITYNEAR.tick();
      if (typeof WHST !== 'undefined') WHST.tick();
      if (typeof GLASSU !== 'undefined') GLASSU.sync();
      const d = cam.position.distanceTo(ctl.target); S.fog.near = Math.max(d * .8 + 1800, cam.position.y * 45); S.fog.far = S.fog.near + 10500 + cam.position.y * 180;
      if (typeof LENS !== 'undefined') {
        LENS.tick(dt, true);
        LENS.render(() => { R.shadowMap.needsUpdate = true; R.render(S, cam) });
      } else {
        R.shadowMap.needsUpdate = true;
        R.render(S, cam);
      }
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
    if (!s.yrTouched && TL.on && own() && x !== 'K') s.yrMode = x === 'F' ? 'range' : 'fix';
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
    else if (b.id === 'tr-fs') { b.blur(); setFull(!s.full) }
    else if (b.id === 'tr-x') { if (s.main) showMain(false); else show(false) }
    else if (b.id === 'tr-set') { sh.hidden = !sh.hidden; b.setAttribute('aria-expanded', !sh.hidden); if (!sh.hidden) setTab(shot() ? 'dir' : 'shoot'); sh.style.setProperty('--b', bar.offsetHeight + 'px'); sync() }
    else if (b.dataset.tab) setTab(b.dataset.tab);
    else if (b.dataset.a) { wake(); ({ play, pause, stop, rec })[b.dataset.a]() }
    else if (sh.contains(b) && b.dataset.k) {
      const k = b.dataset.k, x = b.dataset.x;
      if (k === 'yr') { s.yrTouched = true; s.yrFix = +x; TL.to(+x) }
      else if (k === 'path') pick(x);
      else if (k === 'dur') { reset(); s.dur = +x; reset() }
      else s[k] = x;
      if (k === 'light') setMainLight(x);
      if (k === 'mask') { frame(); if (!own()) reset() }
      sync();
    } else if (b.dataset.ym) {
      s.yrTouched = true; s.yrMode = b.dataset.ym;
      if (TL.on) { if (s.yrMode === 'fix') s.yrFix = st.tw ? st.tw.b : st.e; else { s.yrA = st.tw ? st.tw.b : st.e; if (Math.abs(s.yrB - s.yrA) < 0.1) s.yrB = s.yrA >= 4.9 ? 0 : 5 } }
      sync();
    } else if (b.dataset.ya != null) { s.yrTouched = true; s.yrMode = 'range'; s.yrA = +b.dataset.ya; TL.to(s.yrA, 350); sync() }
    else if (b.dataset.yb != null) { s.yrTouched = true; s.yrMode = 'range'; s.yrB = +b.dataset.yb; TL.to(s.yrB, 350); sync() }
    else if (b.dataset.yswap) { s.yrTouched = true; const tmp = s.yrA; s.yrA = s.yrB; s.yrB = tmp; TL.to(s.yrA, 300); sync() }
    else if (b.dataset.od) { s.orbitDir = b.dataset.od === 'toggle' ? -s.orbitDir : +b.dataset.od; sync() }
    else if (b.dataset.oa) { if (b.dataset.oa === 'cycle') { const L = [90, 180, 360]; s.orbitDeg = L[(L.indexOf(s.orbitDeg) + 1) % L.length] } else s.orbitDeg = +b.dataset.oa; sync() }
    else if (b.dataset.pd) { s.panDir = b.dataset.pd === 'toggle' ? -s.panDir : +b.dataset.pd; sync() }
    else if (b.dataset.se && s.se[s.path]) {
      const act = b.dataset.se, se = s.se[s.path];
      if (act === 'a') { se.a = capPose(); say('已記錄起點角度') }
      else if (act === 'b') { se.b = capPose(); say('已記錄終點角度') }
      else if (act === 'clr') { se.a = se.b = null; say('已重設起訖角度') }
      else if (act === 'toW' && se.a && se.b) { s.wps = [se.a, se.b]; s.wpMode = 'linear'; se.a = se.b = null; pick('W'); say('已轉為 2 點直線航線，可繼續加航點'); return }
      sync();
    } else if (b.dataset.wm) { s.wpMode = b.dataset.wm === 'toggle' ? (s.wpMode === 'linear' ? 'smooth' : 'linear') : b.dataset.wm; sync() }
    else if (b.dataset.wa) {
      const act = b.dataset.wa;
      if (act === 'add') { s.wps.push(capPose()); say('已記錄第 ' + s.wps.length + ' 個航點') }
      else if (act === 'pop') s.wps.pop();
      else if (act === 'clr') s.wps.length = 0;
      else if (act === 'dir') { exportWpsToDirector(); return }
      sync();
    } else if (b.dataset.wj != null) {
      const q = s.wps[+b.dataset.wj];
      if (q) { st.cam = null; st.tw = null; cam.position.copy(q.p); ctl.target.copy(q.g); ctl.update(); applyLensPose(q); if (TL.on && q.e != null) TL.to(q.e, 0); sync() }
    } else if (sh.contains(b) && b.dataset.t) {
      const t = b.dataset.t; s[t] = !s[t];
      if (t === 'lab') { st.lab = s.lab; if (TL.on) TL.flags() }
      sync();
    } else if (sh.contains(b) && typeof LENS !== 'undefined' && b.dataset.lf != null) {
      LENS.setFocal(b.dataset.lf === 'auto' ? null : +b.dataset.lf, false);
    } else if (sh.contains(b) && typeof LENS !== 'undefined' && b.dataset.lap != null) {
      LENS.setAperture(+b.dataset.lap);
    } else if (sh.contains(b) && typeof LENS !== 'undefined' && b.dataset.lfm) {
      LENS.setFocusMode(b.dataset.lfm);
    }
  });
  if (typeof LENS !== 'undefined') {
    const lfr = sh.querySelector('#tr-lfr'), ldr = sh.querySelector('#tr-ldr');
    if (lfr) lfr.addEventListener('input', e => LENS.setFocal(+e.target.value, true));
    if (ldr) ldr.addEventListener('input', e => LENS.setFocusDist(LENS.sliderToDist(e.target.value)));
    LENS.onChange(() => { if (s.open) sync() });
  }
  addEventListener('keydown', e => { if (!s.open) return; if (e.key === 'Escape') { if (OUT.offline) OUT.cancel(); else if (OUT.on) OUT.end(); else if (!OUT.close()) s.full ? setFull(false) : s.st !== 'stop' ? stop() : (s.main ? showMain(false) : show(false)) } else if (e.key === ' ' && !/BUTTON|INPUT|TEXTAREA/.test((e.target || {}).tagName)) { e.preventDefault(); s.st === 'play' ? pause() : play() } else if (s.path === 'F' && TL.on && /^[1-6]$/.test(e.key)) { s.seek = null; TL.to(+e.key - 1) } });
  let lt = 0; cv.addEventListener('pointerup', e => { if (!s.open || !e.isPrimary || !s.dn || Math.hypot(e.clientX - s.dn[0], e.clientY - s.dn[1]) > 9 || performance.now() - s.dn[2] > 400) return; if (OUT.on) wake(); else if (s.full) { if (ui.classList.contains('quiet')) wake(); else if (!sh.hidden) { sh.hidden = true; sync() } else { ui.classList.add('quiet'); s.tap = true } } const n = performance.now(); if (s.path === 'F' && TL.on && n - lt < 380) { lt = 0; s.seek = null; TL.to((Math.round(st.tw ? st.tw.b : st.e) + 1) % 6) } else lt = n }); hint.addEventListener('click', () => wake());
  const pack = () => s.open && TL.on ? '.' + [shot() && !SHOT.key ? 'E' : s.path, shot() && !SHOT.key ? 30 : Math.round(s.dur), s.mask, ['am', 'dusk', 'night'].indexOf(s.light), (s.lab ? 1 : 0) + (s.card !== '0' ? 2 : 0) + (s.note ? 4 : 0) + (s.geo ? 8 : 0) + (s.card === '2' ? 16 : 0) + (s.sig ? 32 : 0)].join('.') : '';
  function unpack(t) { const m = String(t).match(/^\d+\.\d+\.([A-K]|S\d{1,2})\.(\d{1,2})\.(9|16|0)\.([0-2])\.(\d{1,2})$/); const S = m && m[1][1] && SHOT.get(m[1]); if (!m || !S && !DUR.includes(+m[2])) return; s.path = S ? 'F' : m[1][1] ? 'F' : m[1]; if (!S) s.dur = +m[2]; s.mask = m[3]; const l = ['am', 'dusk', 'night'][+m[4]]; s.lab = !!(m[5] & 1); s.card = m[5] & 2 ? m[5] & 16 ? '2' : 'all' : '0'; s.note = !!(m[5] & 4); s.geo = !!(m[5] & 8); s.sig = !!(m[5] & 32); setMainLight(l); show(true); if (S) { const c = s.card, b = s.lab, x = s.mask; pick(m[1]); s.card = c; s.lab = st.lab = b; s.mask = x; if (TL.on) TL.flags(); frame(); reset(); sync() } }
  const leave = () => { if (s.main) showMain(false); else show(false) };
  SHOT.face(sh, { s, pick, play, stop, sync, frame, show, showMain, tab: setTab, isShot: () => !!shot() });
  return { s, place, pick, fname: () => { const q = shot(); return q ? q.file : '' }, labels, step, mainFrame, renderAt, play, pause, stop, rec, show, showMain, pack, unpack, leave, pose, prep, frame, sync, capPose, exportWpsToDirector, applyYearAt, card: { box: cd, a: ctx, b: csb, get o() { return co } }, el: { nt, sg, geo, gb, bt, ndl, hint, dip }, get mainOn() { return s.open && s.main }, get busy() { return s.open && (s.st === 'play' || s.path === 'K' && FLY.moving || s.seek != null || OUT.on || OUT.arm || OUT.offline || Math.abs(o.y - c.y) + Math.abs(o.p - c.p) + Math.abs(o.z - c.z) > 1e-3) } };
})();
