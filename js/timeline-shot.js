/* 運鏡參數與 Director v2 腳本管理（Sean 2026/12/28–29）。
   由 js/timeline.js 在 js/timeline-rec.js 之前載入；內建預設在 data/shots.js。
   同時相容舊版 v1 { shots: [...] } 與新版 v2 { segments: [...] }（交給 js/director.js 編譯）。
   網址：?shots=內建名 / ?director=~壓縮後JSON。 */
const SHOT = (() => {
  const BI = typeof SHOTS === 'undefined' ? {} : SHOTS, bad = m => { throw new Error(m) }, num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
  let set = null, key = '', dir = null;
  let exAspect = 'cur', exFps = 30, exRes = 1080;

  /* ---------- 舊版 v1 檢查 ---------- */
  function check(o) {
    if (typeof DIRECTOR !== 'undefined' && DIRECTOR.isDirector(o)) return DIRECTOR.validate(o);
    if (!o || typeof o !== 'object' || Array.isArray(o) || !Array.isArray(o.shots)) bad('參數裡找不到 shots（鏡頭清單）或 segments（導演分鏡）'); if (!o.shots.length || o.shots.length > 12) bad('shots 要有 1 到 12 段');
    const place = o.place || 'fc'; if (place !== 'fc' && place !== 'gy') bad('place 只能是 fc（台北城）或 gy（貴陽街）'); const frame = o.frame || '9:16'; if (frame !== '9:16' && frame !== '16:9') bad('frame 只能是 9:16 或 16:9');
    const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, '').trim().slice(0, n), seen = new Set(), y0 = place === 'fc' ? 1875 : 1709;
    return { name: txt(o.name, 24) || '自訂運鏡', place, frame, shots: o.shots.map((q, i) => {
      const nm = `第 ${i + 1} 段`; if (!q || typeof q !== 'object') bad(nm + '不是一段鏡頭'); const at = `${nm}「${txt(q.name, 12) || '沒有名稱'}」`, sec = q.sec; if (!num(sec, 3, 90)) bad(at + '的 sec 要是 3 到 90 之間的秒數');
      const rows = (f, min, max, w) => { const a = q[f]; if (!Array.isArray(a) || a.length < min || a.length > max) bad(`${at}的 ${f} 要有 ${min} 到 ${max} 筆`); a.forEach((r, k) => { if (!Array.isArray(r) || r.length !== w) bad(`${at}的 ${f} 第 ${k + 1} 筆要有 ${w} 個值`) }); return a };
      const order = (a, f) => { a.forEach((r, k) => { if (!num(r[0], 0, sec) || k && r[0] <= a[k - 1][0]) bad(`${at}的 ${f} 第 ${k + 1} 筆，秒數要由小到大，而且在 0 到 ${sec} 之間`) }); return a };
      const cam = order(rows('camera', 2, 40, 7), 'camera').map((r, k) => { if (!r.every(v => num(v, -12000, 12000)) || r[2] < 1.6 || r[2] > 4000) bad(`${at}的 camera 第 ${k + 1} 筆，位置超出範圍（高度要在 1.6 到 4000 公尺）`); if (Math.hypot(r[1] - r[4], r[2] - r[5], r[3] - r[6]) < 1) bad(`${at}的 camera 第 ${k + 1} 筆，鏡頭和看向的點太近`); return r.slice() });
      const year = order(rows('year', 1, 40, 2), 'year').map((r, k) => { if (r[1] !== '今天' && !num(r[1], y0, 2036)) bad(`${at}的 year 第 ${k + 1} 筆，年份要在 ${y0} 到 2036 之間，或寫「今天」`); return r.slice() });
      const labels = (q.labels == null ? [] : rows('labels', 0, 30, 6)).map((r, k) => { if (!num(r[0], 0, sec) || !num(r[1], 0, sec) || r[1] <= r[0]) bad(`${at}的 labels 第 ${k + 1} 筆，起訖秒數不對`); const t = txt(r[2], 20); if (!t) bad(`${at}的 labels 第 ${k + 1} 筆沒有文字`); if (!r.slice(3).every(v => num(v, -12000, 12000))) bad(`${at}的 labels 第 ${k + 1} 筆位置不對`); return [r[0], r[1], t, ...r.slice(3)] });
      const light = q.light || 'am'; if (!/^(am|dusk|night)$/.test(light)) bad(at + '的 light 只能是 am、dusk、night'); const fw = q.fireworks; if (fw != null && !num(fw, 0, sec)) bad(`${at}的 fireworks 要是 0 到 ${sec} 之間的秒數`);
      const file = txt(q.file, 40).replace(/[\\/:*?"<>|]/g, '').replace(/^\.+/, '') || String(i + 1).padStart(2, '0') + txt(q.name, 20).replace(/[\\/:*?"<>|.]/g, ''); if (seen.has(file)) bad(`有兩段的檔名都叫「${file}」`); seen.add(file);
      return { name: txt(q.name, 12) || nm, file, sec, light, camera: cam, year, labels, ...(fw != null ? { fireworks: fw } : {}) }
    }) }
  }
  function parse(t) {
    t = String(t).trim().replace(/^```\w*\s*|\s*```$/g, ''); if (!t) bad('還沒有貼上參數'); if (t.length > 80000) bad('參數太長');
    let o; try { o = JSON.parse(t) } catch (e) { const m = /position (\d+)/.exec(e.message), n = m ? t.slice(0, +m[1]).split('\n').length : 0; bad('參數的格式不完整' + (n ? `，問題在第 ${n} 行附近` : '') + '。請確認從第一個 { 到最後一個 } 都有貼到') }
    return check(o);
  }
  const text = (o = set) => JSON.stringify(o, null, 1).replace(/\[\s+([^\[\]{}]*?)\s+\]/g, (_, a) => '[' + a.replace(/\s*\n\s*/g, ' ') + ']');
  const isV2 = (o = set) => !!(typeof DIRECTOR !== 'undefined' && DIRECTOR.isDirector(o));

  /* ---------- 網址編解碼 ---------- */
  const b64 = u => { let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }, pipe = async (b, S, max) => { const r = new Blob([b]).stream().pipeThrough(S).getReader(), out = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; if ((n += value.length) > max) bad('參數太長'); out.push(value) } return new Uint8Array(await new Blob(out).arrayBuffer()) };
  async function link() { const u = new URL('./', location.href.split(/[?#]/)[0]); let v = key; if (!v) { const raw = new TextEncoder().encode(JSON.stringify(set)); v = typeof CompressionStream === 'undefined' ? '~0' + b64(raw) : '~1' + b64(await pipe(raw, new CompressionStream('deflate-raw'), 1e6)) } return `${u.href}?${isV2() ? 'director' : 'mode=time&shots'}=${v}` }
  async function decode(v) { v = String(v); if (v[0] !== '~') { if (!Object.prototype.hasOwnProperty.call(BI, v)) bad('找不到這組運鏡：' + v.slice(0, 30)); return use(check(BI[v]), v) } let b; try { b = Uint8Array.from(atob(v.slice(2).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); if (v[1] === '1') b = await pipe(b, new DecompressionStream('deflate-raw'), 80000) } catch (e) { bad('網址裡的參數不完整，可能複製時被截斷了，請改用貼上參數') } return use(parse(new TextDecoder().decode(b)), '') }
  const use = (o, k = '') => { set = o; key = k; clearLabs(); cur = null; dir = null; return o };

  /* ---------- 播放狀態與煙火 ---------- */
  let cur = null, LB = [], fw = null, fwFired = false;
  const clearLabs = () => { for (const l of LB) l.d.remove(); LB = [] };
  const get = p => {
    if (p === 'D0' && isV2()) return { name: set.name, file: set.file || 'director', sec: dir ? dir.totalSec : set.segments.reduce((a, b) => a + b.sec, 0), light: set.light || 'am', dir: true };
    const n = /^S(\d{1,2})$/.exec(p); return n && set && !isV2() && (!TL.on || set.place === TL.place) && set.shots && set.shots[n[1] - 1] || null;
  };
  function makeLabs(list, ox = 0, oz = 0) {
    clearLabs();
    const lay = document.getElementById('tl-lab');
    LB = list.map(r => {
      const d = document.createElement('span'); d.className = 'sh'; d.textContent = r.text; lay.append(d);
      return { d, a: r.a, b: r.b, v: new T.Vector3(r.x + ox, r.y, r.z + oz), pin: r.pin !== false, up: 0, anc: 'b', stem: 0, sx: 0 };
    });
  }
  function setupFw(at, type = '101') {
    if (typeof FW === 'undefined' || at == null) return;
    fw = { at, type, EVD: FW.EVD, shows: FW.shows };
    if (type === '101') { FW.EVD = []; FW.shows = [] }
    rewind();
  }
  function rewind() {
    if (!fw) return;
    for (const b of FW.pool) { b.then = null; b.t = b.life + 2; b.p.visible = false }
    if (FW.fx) for (const f of FW.fx) { f.t = f.life; f.s.visible = false }
    if (FW.sign) FW.sign.visible = false;
    FW.on = true;
    FW.t101 = (10 - fw.at + FW.LEN) % FW.LEN;
    FW.tick(0);
    fwFired = true;
  }
  function loadDir(aspectNum) {
    if (!isV2()) return null;
    end();
    const a = aspectNum || (A && A.s.mask === '16' ? 16 / 9 : 9 / 16);
    dir = DIRECTOR.compile(set, a);
    makeLabs(dir.labels, 0, 0);
    if (A) A.s.dur = dir.totalSec;
    fwFired = false;
    return dir;
  }
  function load(p) {
    if (p === 'D0' && isV2()) return loadDir();
    const q = get(p); end(); if (!q || q.dir) return null;
    const e = y => y === '今天' ? 4 : TL.G.e(y);
    const Y = q.year.map(r => [r[0] / q.sec, e(r[1])]); if (Y[0][0] > 0) Y.unshift([0, Y[0][1]]); if (Y[Y.length - 1][0] < 1) Y.push([1, Y[Y.length - 1][1]]);
    const C = q.camera.map(r => [r[0] / q.sec, r.slice(1, 4), r.slice(4)]); if (C[0][0] > 0) C.unshift([0, C[0][1], C[0][2]]); if (C[C.length - 1][0] < 1) C.push([1, C[C.length - 1][1], C[C.length - 1][2]]);
    makeLabs(q.labels.map(r => ({ a: r[0], b: r[1], text: r[2], x: r[3], y: r[4], z: r[5] })), TL.G.OX, TL.G.OZ);
    if (q.fireworks != null) setupFw(q.fireworks, '101');
    return cur = { q, C, Y };
  }
  function end() {
    for (const l of LB) if (l.on) { l.on = false; l.d.style.opacity = 0 }
    if (fw) {
      for (const b of FW.pool) { b.then = null; b.t = b.life + 2; b.p.visible = false }
      if (FW.fx) for (const f of FW.fx) { f.t = f.life; f.s.visible = false }
      FW.on = false; if (FW.sign) FW.sign.visible = false;
      FW.EVD = fw.EVD; FW.shows = fw.shows; fw = null; fwFired = false;
    }
    if (typeof LENS !== 'undefined') LENS.clearScript();
    cur = null; dir = null;
  }
  const tick = dt => { if (fw) FW.tick(dt) };
  function syncFw(t, evFw) {
    if (!evFw) return;
    if (!fw && t >= Math.max(0, evFw.at - 1)) setupFw(evFw.at, evFw.type);
    if (fw && t === 0 && !fwFired) rewind();
  }
  /* 標籤：依參數的秒數出現。兩個疊到時，後面那個平順地往上讓開 */
  const pv = new T.Vector3();
  function labels(t, dt, durLimit) {
    const F = TL.st.fr, used = [], g = 1 - Math.exp(-Math.max(.001, dt) * 6);
    const total = durLimit || (dir ? dir.totalSec : cur ? cur.q.sec : 0);
    const hasCard = typeof TREC !== 'undefined' && TREC.s.card !== '0' && !!TREC.card.a.textContent && (TREC.card.o > .02 || TREC.s.st === 'stop');
    const cdH = hasCard ? (TREC.card.box.offsetHeight || F.h * .14) : 0;
    const cardBot = F.y + F.h * .84 + 6, cardTop = F.y + F.h * .84 - cdH - 10;
    for (const l of LB) {
      if (!l.w) { l.w = l.d.offsetWidth || 64; l.h = l.d.offsetHeight || 20 }
      pv.copy(l.v).project(cam);
      const m = l.on ? 0 : 6, ax = F.x + (pv.x + 1) / 2 * F.w, ay = F.y + (1 - pv.y) / 2 * F.h;
      const ok = t >= l.a && (t < l.b || l.b >= total) && pv.z < 1 && ax > F.x + m && ax < F.x + F.w - m && ay > F.y + l.h + m && ay < F.y + F.h * .96 - m;
      const x = Math.max(F.x + l.w / 2 + 6, Math.min(F.x + F.w - l.w / 2 - 6, ax));
      let up = l.pin ? 16 : 8;
      if (ok) {
        if (hasCard && ay - up > cardTop && ay - up - l.h < cardBot) up = Math.max(up, ay - cardTop);
        for (let k = 0; k < 6; k++) {
          const cy = ay - up - l.h / 2;
          const u = used.find(u => Math.abs(u[0] - x) < (u[2] + l.w) / 2 + 5 && Math.abs(u[1] - cy) < (u[3] + l.h) / 2 + 5);
          if (!u) break;
          up = ay - (u[1] - (u[3] + l.h) / 2 - 6);
        }
        l.up = l.on && !OUT.offline ? l.up + (up - l.up) * g : up;
        const py = Math.max(F.y + l.h + 6, ay - l.up);
        used.push([x, py - l.h / 2, l.w, l.h]);
        const stem = l.pin ? Math.max(0, Math.min(42, ay - py)) : 0;
        const sx = Math.max(6, Math.min(l.w - 6, ax - (x - l.w / 2)));
        l.anc = 'b'; l.stem = stem; l.sx = sx;
        l.d.classList.toggle('pin', stem >= 6);
        if (stem >= 6) { l.d.style.setProperty('--stem', stem.toFixed(1) + 'px'); l.d.style.setProperty('--sx', sx.toFixed(1) + 'px') }
        l.px = x; l.py = py; l.d.style.transform = `translate(${(l.px - l.w / 2).toFixed(1)}px,${(l.py - l.h).toFixed(1)}px)`;
      } else if (l.on) {
        l.d.classList.toggle('pin', l.stem >= 6);
      }
      if (!!l.on !== ok) { l.on = ok; l.d.style.opacity = ok ? 1 : 0 }
    }
  }

  /* ---------- 設定面板 ---------- */
  let sh = null, box = null, A = null, msg = '', openP = false;
  const esc = t => String(t).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const say = (t, e) => { msg = t; if (!box) return; const p = box.querySelector('.sp-m'); if (p) { p.textContent = t; p.classList.toggle('er', !!e) } };
  function draw() {
    if (!box) return;
    const isHis = document.body.classList.contains('his-entry');
    const v2List = Object.keys(BI).filter(k => isV2(BI[k]) && (!isHis || BI[k].scene !== 'main'));
    const v1List = TL.on ? Object.keys(BI).filter(k => !isV2(BI[k]) && (BI[k].place || 'fc') === TL.place) : [];
    const G = [...v2List, ...v1List];
    if (!set || (isHis && set.scene === 'main')) { const k = G[0] || Object.keys(BI)[0]; if (k) use(check(BI[k]), k) }
    const isAct = !!(A && A.isShot && A.isShot());
    const S = !isV2() && set && (!TL.on || set.place === TL.place) ? set.shots : [];
    box.innerHTML =
      (!isAct ? '<p class="sp-hint">選一組導演腳本可直接套用自動分鏡，或直接用目前角度逐格匯出 MP4。</p>' : '') +
      (G.length ? `<div class="tr-row sp"><span>導演</span><div>${G.map(k => { const on = isAct && k === key; return `<button type="button" data-s="set" data-n="${k}"${on ? ' class="on"' : ''} aria-pressed="${on}">${esc(BI[k].name)}</button>` }).join('')}</div></div>` : '') +
      (isV2() ? `<div class="tr-row path sp"><span>目前</span><div><button type="button" data-k="path" data-x="D0">▶ ${esc(set.name)}（${set.segments.length} 段）</button></div></div>` : '') +
      (S.length ? `<div class="tr-row path sp"><span>分段</span><div>${S.map((q, i) => `<button type="button" data-k="path" data-x="S${i + 1}">${i + 1} ${esc(q.name)}</button>`).join('')}</div></div>` : '') +
      `<div class="tr-row sp"><span>腳本</span><div>${S.length > 1 ? `<button type="button" data-s="all">● ${S.length} 段依序錄</button>` : ''}<button type="button" data-s="paste" aria-expanded="${openP}">貼上腳本</button><button type="button" data-s="prompt">📋 AI 規格</button><button type="button" data-s="pose">📍 複製鏡頭</button>${set ? '<button type="button" data-s="link">複製網址</button>' : ''}</div></div>` +
      '<hr class="tr-sep">' +
      `<div class="tr-row sp ex"><span>比例</span><div><button type="button" data-s="exa" data-v="cur"${exAspect === 'cur' ? ' class="on"' : ''}>目前比例</button><button type="button" data-s="exa" data-v="both"${exAspect === 'both' ? ' class="on"' : ''}>直+橫雙版</button></div></div>` +
      `<div class="tr-row sp ex spec"><span>規格</span><div><button type="button" data-s="exf" data-v="30"${exFps === 30 ? ' class="on"' : ''}>30fps</button><button type="button" data-s="exf" data-v="60"${exFps === 60 ? ' class="on"' : ''}>60fps</button><button type="button" data-s="exr" data-v="720"${exRes === 720 ? ' class="on"' : ''}>720p</button><button type="button" data-s="exr" data-v="1080"${exRes === 1080 ? ' class="on"' : ''}>1080p</button></div></div>` +
      `<div class="tr-row sp full"><button type="button" data-s="export" class="on">⬇ 逐格匯出 MP4（零掉格）</button></div>` +
      `<div class="sp-p"${openP ? '' : ' hidden'}><textarea rows="6" spellcheck="false" aria-label="導演腳本 JSON" placeholder="貼上 Director v2 腳本或舊版 shots 參數，從 { 到 }"></textarea><div class="tr-row"><span></span><div><button type="button" data-s="load" class="on">載入</button><button type="button" data-s="copy">複製目前腳本</button></div></div></div><p class="sp-m" role="status"></p>`;
    say(msg);
  }
  const copy = async t => { try { await navigator.clipboard.writeText(t); return true } catch (_) { const a = box.querySelector('textarea'); if (!a) return false; a.value = t; openP = true; box.querySelector('.sp-p').hidden = false; a.select(); let ok = false; try { ok = document.execCommand('copy') } catch (_) { } return ok } };
  async function apply() {
    if (isV2()) {
      if (set.needTimeline && !TL.on) { await TL.enter({ place: 'gy' }); A.show(true) }
      else if (!set.needTimeline && TL.on && set.scene === 'main') { TL.leave(); A.showMain(true) }
      else if (TL.on) A.show(true); else A.showMain(true);
      draw(); A.pick('D0');
    } else {
      if (!TL.on || set.place !== TL.place) { if (!TL.on) await TL.enter({ place: set.place }); else TL.swap(set.place, true) }
      A.show(true); draw(); A.pick('S1');
    }
  }
  const act = {
    paste() { openP = !openP; msg = ''; draw(); A.sync(); if (openP) box.querySelector('textarea').focus() },
    async load() { try { const o = parse(box.querySelector('textarea').value); A.pick('F'); use(o); openP = false; msg = isV2() ? `已載入導演腳本「${o.name}」，共 ${o.segments.length} 段` : `已載入「${o.name}」，共 ${o.shots.length} 段`; await apply() } catch (e) { say(e.message, true) } },
    async copy() { say(await copy(text()) ? '已複製目前腳本' : '無法自動複製，請長按文字框複製') },
    async prompt() { say(await copy(DIRECTOR.prompt()) ? '已複製 AI 導演規格書！直接貼給 AI 即可產生腳本' : '無法自動複製，請見專案目錄 DIRECTOR_PROMPT.md') },
    async pose() {
      const r = n => Math.round(n * 10) / 10;
      const obj = typeof LENS !== 'undefined' ? LENS.poseJson() : { pos: [r(cam.position.x), r(cam.position.y), r(cam.position.z)], look: [r(ctl.target.x), r(ctl.target.y), r(ctl.target.z)], fov: Math.round(cam.fov), year: Math.round(TL.year()) };
      say(await copy(JSON.stringify(obj)) ? '已複製目前鏡頭座標：' + JSON.stringify(obj) : JSON.stringify(obj));
    },
    async link() { try { say(await copy(await link()) ? '已複製網址，打開就會載入這組腳本' : '無法自動複製，請改用複製腳本') } catch (e) { say('網址沒有產生成功，請改用複製腳本', true) } },
    async set(b) { const k = b.dataset.n; use(check(BI[k]), k); msg = ''; await apply() },
    all() { run() },
    exa(b) { exAspect = b.dataset.v; draw() },
    exf(b) { exFps = +b.dataset.v; draw() },
    exr(b) { exRes = +b.dataset.v; draw() },
    async export() {
      if (isV2() && A.s.path !== 'D0') A.pick('D0');
      A.sheet(false);
      const ak = exAspect === 'both' ? 'both' : (A.s.mask === '16' ? '16:9' : '9:16');
      try { await OUT.exportOffline({ aspect: ak, fps: exFps, res: exRes }) } catch (e) { say('匯出失敗：' + (e.message || e), true) }
    }
  };
  function run() {
    if (!set || !set.shots) return;
    const n = set.shots.length, F = []; let i = 0;
    const next = () => { A.pick('S' + (i + 1)); A.sheet(false); OUT.start(() => A.play(), { note: `第 ${i + 1}／${n} 段`, done(f, full) { if (f) F.push(f); i++; if (full && f && i < n) setTimeout(next, 400); else if (F.length) OUT.show(F, n) } }) };
    next();
  }
  function face(el, api) { sh = el; A = api; A.sheet = o => { sh.hidden = !o; A.sync() }; box = sh.querySelector('#tr-shots'); box.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b && act[b.dataset.s]) act[b.dataset.s](b) }); box.addEventListener('keydown', e => e.stopPropagation()) }
  let booted = false;
  async function bootVal(v) {
    if (booted || !v) return; booted = true;
    try { await decode(v); msg = ''; await apply() } catch (e) { if (TL.on) A.show(true); else A.showMain(true); msg = e.message; draw(); A.tab && A.tab('dir'); A.sheet(true); say(msg, true) }
  }
  async function boot() { const v = new URLSearchParams(location.search).get('director') || new URLSearchParams(location.search).get('shots'); if (v) await bootVal(v) }
  return { draw, face, boot, bootVal, run, check, parse, text, link, decode, use, get, load, loadDir, end, rewind, tick, syncFw, labels, BI, isV2, get set() { return set }, get key() { return key }, get cur() { return cur }, get dir() { return dir }, get fwOn() { return !!fw }, get labs() { return LB } };
})();
