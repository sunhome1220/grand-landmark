/* 時間軸與主場景錄影模式的影片輸出（Sean 2026/12/28–29）。由 js/timeline.js 在 js/timeline-rec.js 之前載入。
   支援兩種輸出：
   1. 即時錄影（MediaRecorder + captureStream）
   2. 逐格離線算圖匯出 MP4（WebCodecs VideoEncoder + MP4Muxer；不支援時自動退回 captureStream(0) + requestFrame()）
   同時修復標籤垂直對齊偏移、字卡副標 9:16 截斷，並提供 window.__DIRECTOR_CLI 給 tools/render-video.js 呼叫。 */
const OUT = (() => {
  const FT = '"Noto Sans TC","PingFang TC",sans-serif', TYPES = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  let c = null, g = null, mr = null, on = false, arm = 0, offline = false, cancelReq = false, go = null, bits = [], sec = 0, t0 = 0, file = null, box = null, plain = false, warmed = false, job = null, wl = null, urls = [], cliBuf = null;
  const type = () => typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream ? '' : TYPES.find(t => MediaRecorder.isTypeSupported(t)) || '', can = f => { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [f] })) } catch (_) { return false } };
  const say = t => window.__share && __share.toast(t);
  const even = n => Math.max(2, 2 * Math.round(n / 2));
  const dims = (aspect, res = 1080) => {
    const isPor = aspect === '9:16' || aspect < 1;
    const short = res >= 2160 ? 2160 : res <= 720 ? 720 : 1080;
    const long = even(short * 16 / 9);
    return isPor ? { pw: even(short), ph: long, a: 9 / 16, tag: '9x16' } : { pw: long, ph: even(short), a: 16 / 9, tag: '16x9' };
  };

  /* 開始即時錄影：先放大畫布、把場景畫過一次，畫面穩了再正式錄 */
  function start(f, j) { if (on || arm || offline) return; close(); plain = !type(); go = f; job = j || null; arm = 1; TREC.frame(); awake() }
  const awake = () => { try { if (navigator.wakeLock && !wl) navigator.wakeLock.request('screen').then(w => { if (on || arm || offline) { wl = w; w.addEventListener('release', () => { wl = null }) } else w.release() }, () => { }) } catch (_) { } };
  /* 預熱：僅在時間軸模式下執行一次，避免在主畫面閃跳，並立即還原目前年代 */
  function warm() {
    if (warmed || !TL.on) return; warmed = true;
    const S = TL.st, e = S.e, n = performance.now();
    try { for (const v of [3.8, 1]) { S.e = v; TL.draw(0, n) } } finally { S.e = e; TL.draw(0, n) }
  }
  function begin() {
    arm = 0; on = true; sec = 0; t0 = performance.now(); fc = 0; f0 = t0; fps = []; const { pw, ph } = TL.st.fix;
    if (plain) say('這個瀏覽器不能直接存影片，請改用手機的螢幕錄影；按鈕會自動隱藏。');
    else try {
      c = document.createElement('canvas'); c.width = pw; c.height = ph; c.id = 'tr-out'; TL.ui.append(c); g = c.getContext('2d', { alpha: false }); draw(); bits = []; const t = type(); mr = new MediaRecorder(c.captureStream(30), { mimeType: t, videoBitsPerSecond: 12e6 }); mr.ondataavailable = e => { if (e.data && e.data.size) bits.push(e.data) }; mr.onerror = () => end(); mr.start(1000)
    } catch (e) { console.warn('錄影無法開始', e); mr = null; drop(); on = false; TREC.frame(); TREC.stop(); say('錄影沒有開始，請再按一次；還是不行的話，請用手機的螢幕錄影。'); return }
    const h = TREC.el.hint; h.hidden = plain; go()
  }
  const drop = () => { if (c) { c.width = c.height = 1; c.remove() } c = g = null };
  function end(quiet) {
    if (!on) { if (quiet) { arm = 0; job = null } return } on = false; if (wl) wl.release().catch(() => { }); const J = quiet ? null : job, full = TREC.s.st === 'end', q = rate(), nm = TREC.fname(); job = null; TREC.el.hint.hidden = true; TL.ui.classList.remove('quiet'); const m = mr, ph = TL.st.fix; mr = null;
    if (m) { m.onstop = () => { drop(); if (quiet || !bits.length) { bits = []; if (!quiet) say('這段沒有錄到畫面，請再錄一次。'); if (J) J.done(null, false); return } const k = m.mimeType || bits[0].type || 'video/webm', x = /mp4/.test(k) ? 'mp4' : 'webm', b = new Blob(bits, { type: k.split(';')[0] }); bits = []; const d = new Date(), z = n => String(n).padStart(2, '0'); file = new File([b], `${nm || `taipei-${TL.on ? TL.place : 'main'}-${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`}.${x}`, { type: b.type }); Object.assign(file, { q, sec, ph }); if (J) { if (!IOS) save(file); J.done(file, full) } else show([file]) }; try { m.requestData && m.state !== 'inactive' && m.requestData(); m.stop() } catch (_) { m.onstop() } }
    if (!quiet) { TREC.frame(); TREC.stop(true) }
  }
  let fc = 0, f0 = 0, fps = []; const rate = () => { const a = fps.slice(1).length ? fps.slice(1) : fps; return a.length ? { avg: Math.round(a.reduce((x, y) => x + y, 0) / a.length), min: Math.min(...a) } : null }, speed = q => !q ? '' : `每秒 ${q.avg} 格，最低 ${q.min} 格` + (q.min >= 28 ? '，夠順' : q.avg >= 28 ? '，偶爾會頓' : '，偏慢，請關掉其他 App 再錄一次');
  const link = f => { const u = URL.createObjectURL(f); urls.push(u); return u }, save = f => { const a = document.createElement('a'); a.href = link(f); a.download = f.name; document.body.append(a); a.click(); a.remove() };
  function show(L, n = L.length) {
    close(); box = document.createElement('div'); box.id = 'tr-res'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '錄好的影片'); const auto = !IOS, many = n > 1;
    box.innerHTML = `<div><b>${many ? `錄好 ${L.length} 段` + (L.length < n ? `（共 ${n} 段）` : '') : '錄好了'}${auto ? '，已自動下載' : ''}</b><video controls playsinline muted loop></video><p></p>${many ? '<ul></ul>' : ''}<div><button type="button" data-o="share">存到手機／分享</button><a>${auto ? '再下載一次' : '下載影片檔'}</a><button type="button" data-o="x">關閉</button></div></div>`;
    const v = box.querySelector('video'), a = box.querySelector('a'), s = box.querySelector('[data-o=share]'), ul = box.querySelector('ul'), us = L.map(link); let i = 0;
    const pick = k => { i = k; file = L[k]; v.src = us[k]; a.href = us[k]; a.download = file.name; s.hidden = !can(file); a.classList.toggle('main', s.hidden); box.querySelector('p').innerHTML = `${many ? '' : '<b></b><br>'}${file.ph.pw}×${file.ph.ph}・約 ${Math.max(1, Math.round(file.sec))} 秒・${(file.size / 1048576).toFixed(1)} MB<br>${speed(file.q)}`; if (many) ul.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === k)); else box.querySelector('p b').textContent = file.name; const w = v.play(); if (w) w.catch(() => { }) };
    if (many) L.forEach((f, k) => { const l = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = f.name; b.addEventListener('click', () => pick(k)); l.append(b); ul.append(l) });
    s.addEventListener('click', async () => { try { await navigator.share({ files: [L[i]] }) } catch (e) { if (!e || e.name !== 'AbortError') a.click() } }); box.querySelector('[data-o=x]').addEventListener('click', () => close()); TL.ui.append(box); pick(0);
    if (auto && !many) a.click()
  }
  function close() { const had = !!box, U = urls; urls = []; if (U.length) setTimeout(() => U.forEach(u => URL.revokeObjectURL(u)), 30000); if (!had) return false; const v = box.querySelector('video'); v.pause(); v.removeAttribute('src'); box.remove(); box = null; file = null; return true }

  /* ---------- 進度覆蓋層（逐格匯出 MP4 用） ---------- */
  let progEl = null;
  function showProg(txt, pct) {
    if (!progEl) {
      progEl = document.createElement('div'); progEl.id = 'tr-prog'; progEl.setAttribute('role', 'status');
      progEl.innerHTML = `<div class="tp-box"><b class="tp-t"></b><div class="tp-bar"><i></i></div><span class="tp-p"></span><button type="button" class="tp-x">取消匯出</button></div>`;
      progEl.querySelector('.tp-x').addEventListener('click', () => { cancelReq = true; progEl.querySelector('.tp-t').textContent = '正在取消…' });
      TL.ui.append(progEl);
    }
    progEl.hidden = false;
    progEl.querySelector('.tp-t').textContent = txt;
    progEl.querySelector('i').style.width = Math.max(0, Math.min(100, pct)).toFixed(1) + '%';
    progEl.querySelector('.tp-p').textContent = Math.round(pct) + '%';
  }
  function hideProg() { if (progEl) progEl.hidden = true }

  /* ---------- 文字換行輔助（修正 9:16 副標截斷） ---------- */
  function wrapLines(text, maxW, maxLines = 2) {
    if (!text) return [];
    if (g.measureText(text).width <= maxW) return [text];
    const lines = []; let cur = '';
    for (const ch of [...text]) {
      const next = cur + ch;
      if (cur && g.measureText(next).width > maxW) {
        lines.push(cur);
        cur = ch;
        if (lines.length === maxLines - 1) {
          const rest = text.slice(lines.join('').length);
          let fit = rest;
          while (fit.length > 1 && g.measureText(fit + '…').width > maxW) fit = fit.slice(0, -1);
          lines.push(fit === rest ? fit : fit + '…');
          return lines;
        }
      } else cur = next;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  /* ---------- 每一格的合成 ---------- */
  const font = (w, px) => { g.font = `${w} ${px}px ${FT}` }, rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() };
  function draw(dt = 0, to) {
    if (to) { c = to; g = to.getContext('2d', { alpha: false }) }
    if (!c || !g) return;
    const F = TL.st.fr || { x: 0, y: 0, w: c.width, h: c.height }, W = c.width, H = c.height, k = W / F.w, E = TREC.el, s = TREC.s;
    g.globalAlpha = 1; g.drawImage(R.domElement, 0, 0, W, H); g.textBaseline = 'middle'; g.textAlign = 'left';
    if (TL.st.lab) {
      g.textAlign = 'center';
      for (const l of TL.labs()) {
        const a = l.on ? 1 : 0;
        l.q = l.q == null ? a : (offline ? a : Math.max(0, Math.min(1, l.q + Math.sign(a - l.q) * dt / .25)));
        if (l.q > 0 && l.px != null) {
          const w = l.w * k, h = l.h * k, x = (l.px - F.x) * k;
          // 依標籤錨點對齊（c = 置中對齊、b = 底部對齊），修正錄影標籤上飄半格問題
          const top = l.anc === 'c' ? (l.py - F.y) * k - h / 2 : (l.py - F.y) * k - h;
          g.globalAlpha = l.q;
          g.fillStyle = l.gh ? 'rgba(255,255,255,.2)' : l.lm ? 'rgba(122,52,34,.86)' : 'rgba(18,16,14,.78)';
          rr(x - w / 2, top, w, h, 6 * k); g.fill();
          if (l.gh) { g.save(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = Math.max(1, k); g.setLineDash([4 * k, 3 * k]); g.stroke(); g.restore() }
          else { g.save(); g.strokeStyle = l.lm ? 'rgba(255,217,168,.38)' : 'rgba(255,255,255,.22)'; g.lineWidth = Math.max(1, k); g.stroke(); g.restore() }
          if (l.stem >= 6) {
            const sx = x - w / 2 + (l.sx != null ? l.sx * k : w / 2), y0 = top + h, y1 = y0 + l.stem * k;
            g.save();
            g.strokeStyle = 'rgba(255,255,255,.78)'; g.lineWidth = Math.max(1, k);
            g.beginPath(); g.moveTo(sx, y0); g.lineTo(sx, y1); g.stroke();
            g.fillStyle = '#fff';
            g.beginPath(); g.arc(sx, y1, 2 * k, 0, Math.PI * 2); g.fill();
            g.restore();
          }
          g.fillStyle = '#fff'; font(600, (l.gh ? 11.5 : 12) * k); g.fillText(l.d.textContent, x, top + h / 2);
        }
      }
      g.textAlign = 'left';
    }
    const dp = +E.dip.style.opacity || 0; if (dp > 0) { g.globalAlpha = dp; g.fillStyle = '#0d0b0a'; g.fillRect(0, 0, W, H) }
    /* 字卡：主標縮字、副標自動換行（最多兩行）避免 9:16 裁切 */
    const cd = TREC.card; if (cd.o > 0 && cd.a.textContent) {
      let f = (parseFloat(cd.box.style.fontSize) || 28) * k;
      const a = cd.a.textContent, b = cd.b.textContent, max = W * .9;
      font(700, f); let w = g.measureText(a).width;
      if (w + f * 1.6 > max) { f *= (max - f * 1.6) / w; font(700, f); w = g.measureText(a).width }
      const h = f * 1.97;
      let f2 = f * .68, bLines = [], lineH = 0, h2 = 0, w2 = 0;
      if (b) {
        font(700, f2);
        bLines = wrapLines(b, max - f2 * 1.8, 2);
        if (bLines.length === 1 && g.measureText(bLines[0]).width + f2 * 1.8 > max) {
          f2 *= (max - f2 * 1.8) / g.measureText(bLines[0]).width;
          font(700, f2);
        }
        lineH = f2 * 1.38;
        h2 = bLines.length * lineH + f2 * .58;
        w2 = Math.max(...bLines.map(ln => g.measureText(ln).width));
      }
      const x = W * .05, y = H * .84 - h - (b ? h2 + f * .17 : 0);
      g.globalAlpha = cd.o;
      g.fillStyle = 'rgba(18,14,11,.68)'; g.fillRect(x, y, w + f * 1.6, h);
      g.fillStyle = '#e08a55'; g.fillRect(x, y, f * .2, h);
      g.fillStyle = '#fff'; font(700, f); g.fillText(a, x + f * .9, y + h / 2);
      if (b && bLines.length) {
        font(700, f2); const y2 = y + h + f * .17;
        g.fillStyle = 'rgba(18,14,11,.68)'; g.fillRect(x, y2, w2 + f2 * 1.8, h2);
        g.fillStyle = '#fff';
        bLines.forEach((ln, idx) => g.fillText(ln, x + f2 * .9, y2 + f2 * .29 + (idx + .5) * lineH));
      }
    }
    g.globalAlpha = 1; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 3 * k; g.fillStyle = 'rgba(255,255,255,.9)';
    if (s.note) { font(500, 13 * k); g.textAlign = 'right'; g.fillText(E.nt.textContent, W * .96, H * .93 - 9 * k); g.textAlign = 'left' }
    if (s.sig) { font(500, 12 * k); g.fillText(E.sg.textContent, W * .05, H * .97 - 9 * k) }
    if (s.geo) { const m = /-?[\d.]+/.exec(E.ndl.getAttribute('transform') || '0'), x = W * .96 - 21 * k, y = H * .03 + 21 * k, u = 42 / 40 * k; g.save(); g.translate(x, y); g.rotate((m ? +m[0] : 0) * Math.PI / 180); g.scale(u, u); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -13); g.lineTo(5, 4); g.lineTo(0, 1); g.lineTo(-5, 4); g.closePath(); g.fill(); font(700, 11); g.textAlign = 'center'; g.fillText('北', 0, 12); g.restore(); const bw = parseFloat(E.gb.style.width) * k || 0, x1 = W * .96, y1 = y + 27 * k; g.strokeStyle = '#fff'; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(x1 - bw, y1); g.lineTo(x1 - bw, y1 + 5 * k); g.lineTo(x1, y1 + 5 * k); g.lineTo(x1, y1); g.stroke(); font(600, 13 * k); g.textAlign = 'right'; g.fillText(E.bt.textContent, x1, y1 + 17 * k); g.textAlign = 'left' }
    g.shadowBlur = 0;
  }

  function tick(dt) {
    if (offline) return;
    if (arm) { arm++; if (arm === 3) warm(); else if (arm > 9) begin(); return }
    if (!on) return; const n = performance.now(); sec = (n - t0) / 1000; fc++; if (n - f0 >= 1000) { fps.push(Math.round(fc * 1000 / (n - f0))); fc = 0; f0 = n } if (c) draw(dt); const t = `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`, q = TREC.el.hint.lastChild; if (q.dataset.t !== t) q.dataset.t = t, q.textContent = `${job ? job.note + '　' : ''}${t}　${fps.length ? '每秒 ' + fps[fps.length - 1] + ' 格　' : ''}點一下畫面顯示按鈕`
  }

  /* ---------- WebCodecs H.264 逐格編碼支援探測 ---------- */
  async function pickVideoConfig(width, height, fps, res) {
    if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined' || typeof MP4Muxer === 'undefined') return null;
    const bitrate = res >= 2160 ? 28e6 : res >= 1080 ? 14e6 : 7e6;
    const codecs = ['avc1.640028', 'avc1.4d002a', 'avc1.42E028', 'avc1.42001f'];
    for (const codec of codecs) {
      for (const hw of ['no-preference', 'prefer-software']) {
        const cfg = { codec, width, height, bitrate, framerate: fps, hardwareAcceleration: hw, avc: { format: 'avc' } };
        try { const r = await VideoEncoder.isConfigSupported(cfg); if (r && r.supported) return cfg } catch (_) { }
      }
    }
    return null;
  }

  /* ---------- 逐格離線匯出單一比例 MP4 ---------- */
  async function renderOneAspect(aspectKey, opts) {
    const fps = opts.fps || 30, res = opts.res || 1080;
    const D = dims(aspectKey, res), prevMask = TREC.s.mask;
    const targetMask = D.a < 1 ? '9' : '16';
    TREC.s.mask = targetMask;
    if (typeof SHOT !== 'undefined' && SHOT.dir) SHOT.loadDir(D.a);
    else if (typeof TREC.prep === 'function') TREC.prep();
    TREC.frame();
    const totalSecRaw = TREC.s.dur || 10;
    const totalSec = opts.maxSec ? Math.min(totalSecRaw, opts.maxSec) : totalSecRaw;
    const totalFrames = Math.max(1, Math.round(totalSec * fps));
    const dt = 1 / fps;
    const fileBase = (TREC.fname() || `taipei-${TL.on ? TL.place : 'main'}`) + `_${D.tag}`;

    // 強制鎖定輸出像素尺寸
    const prevFix = TL.st.fix, prevFov = TL.st.fov;
    TL.st.fix = { pw: D.pw, ph: D.ph };
    const fb = D.a < 1 ? 60 : 45;
    TL.st.fov = typeof LENS !== 'undefined' ? LENS.fov(D.a, fb) : fb;
    if (typeof LENS !== 'undefined') LENS.tick(0, true);
    size();

    c = document.createElement('canvas'); c.width = D.pw; c.height = D.ph; c.id = 'tr-out';
    TL.ui.append(c); g = c.getContext('2d', { alpha: false });

    const cfg = await pickVideoConfig(D.pw, D.ph, fps, res);
    const frameDurUs = Math.round(1e6 / fps);
    const yieldUI = () => new Promise(r => setTimeout(r, 0));

    try {
      if (cfg) {
        const mux = MP4Muxer.create({ width: D.pw, height: D.ph, fps });
        let encErr = null;
        const encoder = new VideoEncoder({
          output: (chunk, meta) => {
            const bytes = new Uint8Array(chunk.byteLength);
            chunk.copyTo(bytes);
            const desc = meta && meta.decoderConfig && meta.decoderConfig.description;
            mux.addSample(bytes, chunk.timestamp, chunk.duration || frameDurUs, chunk.type === 'key', desc);
          },
          error: e => { encErr = e }
        });
        encoder.configure(cfg);
        if (TL.on) warm();
        for (let i = 0; i < totalFrames; i++) {
          if (cancelReq || encErr) break;
          const t = i / fps;
          TREC.renderAt(t, dt, D.a);
          const vf = new VideoFrame(c, { timestamp: i * frameDurUs, duration: frameDurUs });
          try { encoder.encode(vf, { keyFrame: i === 0 || i % (fps * 2) === 0 }) } finally { vf.close() }
          while (encoder.encodeQueueSize > 8 && !encErr && !cancelReq) await yieldUI();
          if (i % 2 === 0 || i === totalFrames - 1) {
            const pct = ((i + 1) / totalFrames) * 100;
            if (opts.onProgress) opts.onProgress(aspectKey, i + 1, totalFrames, pct);
            else showProg(`正在算圖 ${aspectKey}（${i + 1} / ${totalFrames} 格）`, pct);
            await yieldUI();
          }
        }
        if (encErr) throw encErr;
        if (cancelReq) { try { encoder.close() } catch (_) { } return null }
        await encoder.flush();
        encoder.close();
        const u8 = mux.finishBytes();
        const f = new File([u8], `${fileBase}.mp4`, { type: 'video/mp4' });
        Object.assign(f, { q: { avg: fps, min: fps }, sec: totalSec, ph: { pw: D.pw, ph: D.ph }, bytes: u8 });
        return f;
      }

      // 後備方案：captureStream(0) + requestFrame() 逐格錄製
      const mime = type();
      if (!mime) throw new Error('此瀏覽器不支援 WebCodecs 或 MediaRecorder 影片匯出');
      const stream = c.captureStream(0), track = stream.getVideoTracks()[0];
      const localBits = [];
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: res >= 1080 ? 12e6 : 6e6 });
      const done = new Promise(resolve => { rec.onstop = resolve });
      rec.ondataavailable = e => { if (e.data && e.data.size) localBits.push(e.data) };
      rec.start();
      if (TL.on) warm();
      for (let i = 0; i < totalFrames; i++) {
        if (cancelReq) break;
        TREC.renderAt(i / fps, dt, D.a);
        if (track && typeof track.requestFrame === 'function') track.requestFrame();
        if (i % 2 === 0 || i === totalFrames - 1) {
          const pct = ((i + 1) / totalFrames) * 100;
          if (opts.onProgress) opts.onProgress(aspectKey, i + 1, totalFrames, pct);
          else showProg(`正在算圖 ${aspectKey}（${i + 1} / ${totalFrames} 格）`, pct);
        }
        await new Promise(r => setTimeout(r, Math.max(8, Math.round(1000 / fps))));
      }
      rec.stop();
      await done;
      if (cancelReq || !localBits.length) return null;
      const k = rec.mimeType || localBits[0].type || 'video/webm', ext = /mp4/.test(k) ? 'mp4' : 'webm';
      const blob = new Blob(localBits, { type: k.split(';')[0] });
      const ab = await blob.arrayBuffer();
      const f = new File([blob], `${fileBase}.${ext}`, { type: blob.type });
      Object.assign(f, { q: { avg: fps, min: fps }, sec: totalSec, ph: { pw: D.pw, ph: D.ph }, bytes: new Uint8Array(ab) });
      return f;
    } finally {
      drop();
      TL.st.fix = prevFix;
      TL.st.fov = prevFov;
      TREC.s.mask = prevMask;
      TREC.frame();
    }
  }

  async function exportOffline(opts = {}) {
    if (offline || on || arm) return [];
    close(); cancelReq = false; offline = true; awake();
    const aspect = opts.aspect || (TREC.s.mask === '16' ? '16:9' : '9:16');
    const aspects = aspect === 'both' ? ['9:16', '16:9'] : [aspect];
    const files = [];
    try {
      for (const ak of aspects) {
        if (cancelReq) break;
        const f = await renderOneAspect(ak, opts);
        if (f) files.push(f);
      }
    } catch (e) {
      console.error('逐格匯出失敗', e);
      if (!opts.returnBytes) say('匯出失敗：' + (e.message || e));
      throw e;
    } finally {
      offline = false;
      hideProg();
      if (wl) wl.release().catch(() => { });
      TREC.stop();
    }
    if (!opts.returnBytes && files.length) {
      if (files.length > 1 && !IOS) files.forEach(save);
      show(files, aspects.length);
    }
    return files;
  }

  /* ---------- 本機 CLI 介面（tools/render-video.js 專用） ---------- */
  let cliState = null;
  window.__DIRECTOR_CLI = {
    async loadScript(input) {
      await TL.loadRec();
      let obj = input;
      if (typeof input === 'string') {
        if (typeof SHOTS !== 'undefined' && Object.prototype.hasOwnProperty.call(SHOTS, input)) obj = SHOTS[input];
        else obj = DIRECTOR.parse(input);
      }
      const isDir = DIRECTOR.isDirector(obj);
      const parsed = isDir ? DIRECTOR.validate(obj) : SHOT.check(obj);
      const needTL = isDir ? parsed.needTimeline : true;
      if (needTL && !TL.on) await TL.enter({ place: isDir ? 'gy' : parsed.place || 'fc' });
      else if (!needTL && TL.on) TL.leave();
      SHOT.use(parsed, typeof input === 'string' && typeof SHOTS !== 'undefined' && SHOTS[input] ? input : '');
      if (TL.on) TREC.show(true); else TREC.showMain(true);
      if (isDir) TREC.pick('D0'); else TREC.pick('S1');
      if (TL.on) warm();
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      return { name: parsed.name, file: parsed.file || 'director', isDir, needTL, aspect: parsed.aspect || (parsed.frame === '16:9' ? '16:9' : '9:16'), totalSec: TREC.s.dur };
    },
    prepare(opts = {}) {
      const aspectKey = opts.aspect || '9:16', fps = opts.fps || 30, res = opts.res || 1080;
      const D = dims(aspectKey, res);
      TREC.s.mask = D.a < 1 ? '9' : '16';
      if (SHOT.dir) SHOT.loadDir(D.a); else TREC.prep();
      TREC.frame();
      TL.st.fix = { pw: D.pw, ph: D.ph };
      const fb = D.a < 1 ? 60 : 45;
      TL.st.fov = typeof LENS !== 'undefined' ? LENS.fov(D.a, fb) : fb;
      if (typeof LENS !== 'undefined') LENS.tick(0, true);
      size();
      offline = true;
      c = document.createElement('canvas'); c.width = D.pw; c.height = D.ph; c.id = 'tr-out';
      TL.ui.append(c); g = c.getContext('2d', { alpha: false });
      const totalSecRaw = TREC.s.dur || 10;
      const totalSec = opts.maxSec ? Math.min(totalSecRaw, opts.maxSec) : totalSecRaw;
      const totalFrames = Math.max(1, Math.round(totalSec * fps));
      cliState = { aspectKey, D, fps, dt: 1 / fps, totalSec, totalFrames };
      const fileBase = (TREC.fname() || 'director') + `_${D.tag}`;
      return { totalFrames, width: D.pw, height: D.ph, fps, totalSec, fileBase };
    },
    renderFrame(i) {
      if (!cliState) throw new Error('CLI 尚未 prepare');
      TREC.renderAt(i / cliState.fps, cliState.dt, cliState.D.a);
      return c.toDataURL('image/png');
    },
    cleanup() {
      offline = false; cliState = null; drop();
      if (typeof TREC !== 'undefined') TREC.frame();
    },
    async exportMP4(opts = {}) {
      const aspectKey = opts.aspect || '9:16';
      const files = await exportOffline({ aspect: aspectKey, fps: opts.fps || 30, res: opts.res || 1080, maxSec: opts.maxSec, returnBytes: true, onProgress: () => { } });
      if (!files || !files.length) throw new Error('未產生影片檔案');
      const f = files[0];
      cliBuf = f.bytes || new Uint8Array(await f.arrayBuffer());
      return { name: f.name, size: cliBuf.byteLength, width: f.ph.pw, height: f.ph.ph, sec: f.sec, type: f.type };
    },
    readChunk(offset, len) {
      if (!cliBuf) return '';
      const slice = cliBuf.subarray(offset, Math.min(cliBuf.byteLength, offset + len));
      let s = ''; for (let i = 0; i < slice.length; i += 0x8000) s += String.fromCharCode.apply(null, slice.subarray(i, i + 0x8000));
      return btoa(s);
    },
    clearBuf() { cliBuf = null }
  };

  document.addEventListener('visibilitychange', () => { if (document.hidden && on) end() });
  return { draw, warm, show, cold: () => { warmed = false }, start, end, tick, close, type, exportOffline, cancel: () => { cancelReq = true }, get on() { return on }, get arm() { return arm }, get offline() { return offline }, get file() { return file } };
})();
