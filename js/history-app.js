/* 大台北歷史 3D 專版（taipei/index.html）啟動程式。 */
(() => {
  if (typeof mergeStatic === 'function') mergeStatic();
  if (typeof zoneInstances === 'function' && typeof tower !== 'undefined') zoneInstances([tower]);

  let tt = 0;
  const toastEl = document.getElementById('toast');
  const toast = m => {
    if (!toastEl) return;
    toastEl.textContent = m;
    toastEl.hidden = false;
    clearTimeout(tt);
    tt = setTimeout(() => { toastEl.hidden = true }, 3200);
  };
  window.__share = {
    ready: false,
    toast,
    pack: () => '',
    raw: () => '',
    title: () => (typeof TL !== 'undefined' && TL.on ? TL.title() : '大台北歷史 3D 模型')
  };

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (typeof OUT !== 'undefined' && OUT.offline) { requestAnimationFrame(loop); return }
    if (typeof CLOUD !== 'undefined') CLOUD.tick();
    if (typeof TREC !== 'undefined' && TREC.mainOn) { TREC.mainFrame(dt, now); requestAnimationFrame(loop); return }
    if (typeof CITYNEAR !== 'undefined') CITYNEAR.tick();
    if (typeof TL !== 'undefined' && TL.on) { TL.frame(dt, now); requestAnimationFrame(loop); return }
    if (typeof RIVER !== 'undefined') RIVER.tick(dt);
    if (typeof CANAL !== 'undefined' && CANAL.mainGhost) CANAL.tickMain(now / 1000, night);
    ctl.update();
    R.render(S, cam);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* 隱藏不必要的時間軸切換鈕，保留回看房版連結 */
  const tBtn = document.querySelector('#modesw button[data-m="time"]');
  if (tBtn) tBtn.hidden = true;

  /* Service Worker：避開瀏覽器 HTTP 快取拿到舊頁（搭配 <base href="../"> 解析至根目錄 sw.js） */
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => { });
  }

  /* 重新整理與新版提示鈕（與主頁一致） */
  const rb = document.getElementById('v-rel');
  if (rb) {
    const ver = (document.querySelector('script[src*="history-app.js?v="]') || { src: '' }).src.split('v=')[1] || '';
    const lbl = n => {
      rb.setAttribute('aria-label', n ? '有新版，點此更新' : '重新整理');
      rb.classList.toggle('new', !!n);
      rb.innerHTML = n ? '<span class="nv">有新版，點我更新</span>' : '';
      rb.title = '目前版本 ' + ver + (n ? '；新版 ' + n : '');
    };
    lbl('');
    window.__markNewVer = v => lbl(v);
    rb.addEventListener('click', async () => {
      rb.disabled = true; rb.classList.add('spin');
      const t = rb.querySelector('.nv'); if (t) t.textContent = '更新中…';
      try { if ('serviceWorker' in navigator) { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r => r.update().catch(() => { }))) } } catch (_) { }
      try { if (self.caches) { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))) } } catch (_) { }
      const u = new URL(location.href); u.searchParams.set('v', Date.now());
      location.replace(u.pathname + u.search + u.hash);
    });
  }

  const u = new URLSearchParams(location.search);
  const place = u.get('place') || 'fc';
  const y = +u.get('y');
  const sv = u.get('director') || u.get('shots');

  const ld = document.getElementById('load');
  if (ld) ld.remove();

  TL.enter({ place }).then(async () => {
    window.__share.ready = true;
    if (typeof CITYNEAR !== 'undefined') setTimeout(() => CITYNEAR.load().catch(() => { }), 600);
    if (y && TL.on) TL.setYear(y);
    if (sv) {
      await TL.loadRec();
      if (typeof SHOT !== 'undefined' && SHOT.bootVal) await SHOT.bootVal(sv);
    }
  }).catch(e => {
    console.error('大台北歷史模式啟動失敗', e);
    toast('歷史場景啟動失敗，請重新整理');
  });
})();
