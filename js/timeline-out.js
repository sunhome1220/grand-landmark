/* 時間軸錄影模式的影片輸出（Sean 2026/12/28：錄出的影片沒有按鈕、1080 以上、可下載）。由 js/timeline.js 在 js/timeline-rec.js 之前載入。
   每一格把 3D 畫面抄到 1080×1920／1920×1080 的 2D 畫布，再畫上標籤、字卡等可選文字，用瀏覽器的 MediaRecorder 存成 mp4 或 webm。
   按鈕、面板都是網頁元素，不會進到影片裡。文字的位置和大小照取景框裡看到的等比放大 */
const OUT = (() => {
  const FT = '"Noto Sans TC","PingFang TC",sans-serif', TYPES = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  let c = null, g = null, mr = null, on = false, arm = 0, go = null, bits = [], sec = 0, t0 = 0, url = '', file = null, box = null, plain = false, warmed = false;
  const type = () => typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream ? '' : TYPES.find(t => MediaRecorder.isTypeSupported(t)) || '', can = f => { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [f] })) } catch (_) { return false } };
  const say = t => window.__share && __share.toast(t);
  /* 開始：先放大畫布、把場景畫過一次，畫面穩了再正式錄 */
  function start(f) { if (on || arm) return; close(); plain = !type(); go = f; arm = 1; TREC.frame() }
  /* 兩個場景第一次畫都要編譯和上傳，會卡一下；播放前先畫一次，途中就不會頓 */
  function warm() { if (warmed) return; warmed = true; const S = TL.st, e = S.e, n = performance.now(); for (const v of [3.8, 1, e]) { S.e = v; TL.draw(0, n) } }
  function begin() {
    arm = 0; on = true; sec = 0; t0 = performance.now(); const { pw, ph } = TL.st.fix;
    if (plain) say('這個瀏覽器不能直接存影片，請改用手機的螢幕錄影；按鈕會自動隱藏。');
    else try {
      c = document.createElement('canvas'); c.width = pw; c.height = ph; c.id = 'tr-out'; TL.ui.append(c); g = c.getContext('2d', { alpha: false }); draw(); bits = []; const t = type(); mr = new MediaRecorder(c.captureStream(30), { mimeType: t, videoBitsPerSecond: 12e6 }); mr.ondataavailable = e => { if (e.data && e.data.size) bits.push(e.data) }; mr.onerror = () => end(); mr.start(1000)
    } catch (e) { console.warn('錄影無法開始', e); mr = null; drop(); on = false; TREC.frame(); TREC.stop(); say('錄影沒有開始，請再按一次；還是不行的話，請用手機的螢幕錄影。'); return }
    const h = TREC.el.hint; h.hidden = plain; go()
  }
  const drop = () => { if (c) { c.width = c.height = 1; c.remove() } c = g = null };
  /* 結束：回到起點，跳出預覽與存檔。quiet＝關掉錄影模式時，不留檔案 */
  function end(quiet) {
    if (!on) return; on = false; TREC.el.hint.hidden = true; TL.ui.classList.remove('quiet'); const m = mr, ph = TL.st.fix; mr = null;
    if (m) { m.onstop = () => { drop(); if (quiet || !bits.length) { bits = []; if (!quiet) say('這段沒有錄到畫面，請再錄一次。'); return } const k = m.mimeType || bits[0].type || 'video/webm', x = /mp4/.test(k) ? 'mp4' : 'webm', b = new Blob(bits, { type: k.split(';')[0] }); bits = []; const d = new Date(), z = n => String(n).padStart(2, '0'); file = new File([b], `taipei-${TL.place}-${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}.${x}`, { type: b.type }); result(ph) }; try { m.requestData && m.state !== 'inactive' && m.requestData(); m.stop() } catch (_) { m.onstop() } }
    if (!quiet) { TREC.frame(); TREC.stop() }
  }
  function result(p) {
    if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(file); box = document.createElement('div'); box.id = 'tr-res'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '錄好的影片');
    box.innerHTML = `<div><b>錄好了</b><video controls playsinline muted loop></video><p>${p.pw}×${p.ph}・約 ${Math.max(1, Math.round(sec))} 秒・${(file.size / 1048576).toFixed(1)} MB・${file.name.split('.').pop()}</p><div><button type="button" data-o="share">存到手機／分享</button><a>下載影片檔</a><button type="button" data-o="x">關閉</button></div></div>`;
    const v = box.querySelector('video'), a = box.querySelector('a'), s = box.querySelector('[data-o=share]'); v.src = url; a.href = url; a.download = file.name; s.hidden = !can(file); a.classList.toggle('main', s.hidden);
    /* 錄完自動下載（Sean 2026/12/28）。iPhone、iPad 會擋掉或跳詢問，留給按鈕 */
    const auto = !IOS; if (auto) { a.textContent = '再下載一次'; box.querySelector('b').textContent = '錄好了，已自動下載' }
    s.addEventListener('click', async () => { try { await navigator.share({ files: [file] }) } catch (e) { if (!e || e.name !== 'AbortError') a.click() } }); box.querySelector('[data-o=x]').addEventListener('click', close); TL.ui.append(box); if (auto) a.click(); const w = v.play(); if (w) w.catch(() => { })
  }
  function close() { if (!box) return false; const v = box.querySelector('video'); v.pause(); v.removeAttribute('src'); box.remove(); box = null; if (url) { const u = url; setTimeout(() => URL.revokeObjectURL(u), 30000) } url = '';   /* 晚一點才釋放，免得下載到一半斷掉 */
     file = null; return true }

  /* ---------- 每一格的合成 ---------- */
  const font = (w, px) => { g.font = `${w} ${px}px ${FT}` }, rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() };
  function draw(dt = 0, to) {   /* to：測試時指定要畫到哪張畫布 */
    if (to) { c = to; g = to.getContext('2d') }
    const F = TL.st.fr, W = c.width, H = c.height, k = W / F.w, E = TREC.el, s = TREC.s; g.globalAlpha = 1; g.drawImage(R.domElement, 0, 0, W, H); g.textBaseline = 'middle'; g.textAlign = 'left';
    if (TL.st.lab) { g.textAlign = 'center'; for (const l of TL.labs()) { const a = l.on ? 1 : 0; l.q = l.q == null ? a : Math.max(0, Math.min(1, l.q + Math.sign(a - l.q) * dt / .25)); if (l.q > 0 && l.px != null) { const w = l.w * k, h = l.h * k, x = (l.px - F.x) * k, y = (l.py - F.y) * k; g.globalAlpha = l.q; g.fillStyle = l.lm ? 'rgba(122,52,34,.86)' : 'rgba(18,16,14,.74)'; rr(x - w / 2, y - h, w, h, 5 * k); g.fill(); g.fillStyle = '#fff'; font(600, 15 * k); g.fillText(l.d.textContent, x, y - h / 2) } } g.textAlign = 'left' }
    const dp = +E.dip.style.opacity || 0; if (dp > 0) { g.globalAlpha = dp; g.fillStyle = '#0d0b0a'; g.fillRect(0, 0, W, H) }
    /* 字卡：和畫面上同樣位置；太寬就縮小字級 */
    const cd = TREC.card; if (cd.o > 0 && cd.a.textContent) {
      let f = parseFloat(cd.box.style.fontSize) * k; const a = cd.a.textContent, b = cd.b.textContent, max = W * .9; font(700, f); let w = g.measureText(a).width; if (w + f * 1.6 > max) { f *= (max - f * 1.6) / w; font(700, f); w = g.measureText(a).width } const h = f * 1.97, f2 = f * .68, h2 = b ? f2 * 1.9 : 0, x = W * .05, y = H * .84 - h - (b ? h2 + f * .17 : 0); g.globalAlpha = cd.o;
      g.fillStyle = 'rgba(18,14,11,.68)'; g.fillRect(x, y, w + f * 1.6, h); g.fillStyle = '#e08a55'; g.fillRect(x, y, f * .2, h); g.fillStyle = '#fff'; g.fillText(a, x + f * .9, y + h / 2); if (b) { font(700, f2); const w2 = g.measureText(b).width, y2 = y + h + f * .17; g.fillStyle = 'rgba(18,14,11,.68)'; g.fillRect(x, y2, w2 + f2 * 1.8, h2); g.fillStyle = '#fff'; g.fillText(b, x + f2 * .9, y2 + h2 / 2) }
    }
    g.globalAlpha = 1; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 3 * k; g.fillStyle = 'rgba(255,255,255,.9)';
    if (s.note) { font(500, 13 * k); g.textAlign = 'right'; g.fillText(E.nt.textContent, W * .96, H * .93 - 9 * k); g.textAlign = 'left' } if (s.sig) { font(500, 12 * k); g.fillText(E.sg.textContent, W * .05, H * .97 - 9 * k) }
    if (s.geo) { const m = /-?[\d.]+/.exec(E.ndl.getAttribute('transform') || '0'), x = W * .96 - 21 * k, y = H * .03 + 21 * k, u = 42 / 40 * k; g.save(); g.translate(x, y); g.rotate((m ? +m[0] : 0) * Math.PI / 180); g.scale(u, u); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -13); g.lineTo(5, 4); g.lineTo(0, 1); g.lineTo(-5, 4); g.closePath(); g.fill(); font(700, 11); g.textAlign = 'center'; g.fillText('北', 0, 12); g.restore(); const bw = parseFloat(E.gb.style.width) * k || 0, x1 = W * .96, y1 = y + 27 * k; g.strokeStyle = '#fff'; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(x1 - bw, y1); g.lineTo(x1 - bw, y1 + 5 * k); g.lineTo(x1, y1 + 5 * k); g.lineTo(x1, y1); g.stroke(); font(600, 13 * k); g.textAlign = 'right'; g.fillText(E.bt.textContent, x1, y1 + 17 * k); g.textAlign = 'left' }
    g.shadowBlur = 0
  }
  function tick(dt) {
    if (arm) { arm++; if (arm === 3) warm(); else if (arm > 9) begin(); return }
    if (!on) return; sec = (performance.now() - t0) / 1000; if (c) draw(dt); const t = `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`, q = TREC.el.hint.lastChild; if (q.textContent.slice(0, t.length) !== t) q.textContent = `${t}　點一下畫面顯示按鈕`
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && on) end() });   /* 切到別的 App 時畫面會停，先收檔 */
  return { draw, warm, cold: () => { warmed = false }, start, end, tick, close, type, get on() { return on }, get arm() { return arm }, get file() { return file } }
})();
