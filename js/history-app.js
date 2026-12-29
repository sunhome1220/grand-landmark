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
    if (document.body.classList.contains('tlload')) { requestAnimationFrame(loop); return }
    if (typeof RIVER !== 'undefined') RIVER.tick(dt);
    if (typeof CANAL !== 'undefined' && CANAL.mainGhost) CANAL.tickMain(now / 1000, night);
    ctl.update();
    if (typeof LENS !== 'undefined') { LENS.tick(dt); LENS.render(() => R.render(S, cam)) } else R.render(S, cam);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* 隱藏不必要的時間軸切換鈕，保留回看房版連結 */
  const tBtn = document.querySelector('#modesw button[data-m="time"]');
  if (tBtn) tBtn.hidden = true;

  /* 右上角「選項」選單與 GPS 定位鈕 */
  const moreBtn = document.getElementById('v-more'), togm = document.getElementById('togm'), gpsBtn = document.getElementById('v-gps');
  const closeTogM = () => { if (!togm || togm.hidden) return; togm.hidden = true; if (moreBtn) moreBtn.setAttribute('aria-expanded', 'false') };
  window.closeTogM = closeTogM;
  if (moreBtn && togm) {
    moreBtn.addEventListener('click', ev => {
      ev.stopPropagation();
      const open = togm.hidden;
      togm.hidden = !open;
      moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', ev => {
      if (!togm.hidden && !togm.contains(ev.target) && ev.target !== moreBtn && !moreBtn.contains(ev.target)) closeTogM();
    });
    addEventListener('keydown', ev => { if (ev.key === 'Escape') closeTogM() });
  }
  const bindTog = (id, fn) => { const b = document.getElementById(id); if (b) b.addEventListener('click', () => { fn(); closeTogM() }) };
  bindTog('v-tl-lab', () => typeof TL !== 'undefined' && TL.toggleFlag('lab'));
  bindTog('v-tl-sun', () => typeof TL !== 'undefined' && TL.toggleSunFlow());
  bindTog('v-tl-cn', () => typeof TL !== 'undefined' && TL.toggleFlag('canalGhost'));
  bindTog('v-tl-gh', () => typeof TL !== 'undefined' && TL.toggleFlag('ghost'));
  if (gpsBtn) {
    gpsBtn.addEventListener('click', () => {
      if (!navigator.geolocation) { toast('此瀏覽器不支援 GPS 定位'); return }
      if (!location.protocol.startsWith('https') && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
        toast('GPS 定位需要 HTTPS 連線'); return;
      }
      gpsBtn.classList.add('busy'); gpsBtn.disabled = true;
      toast('正在取得目前位置…');
      navigator.geolocation.getCurrentPosition(pos => {
        gpsBtn.classList.remove('busy'); gpsBtn.disabled = false;
        const r = typeof TL !== 'undefined' ? TL.locate(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy) : { ok: false };
        if (r && r.ok) {
          gpsBtn.classList.add('on');
          toast('已定位到目前位置，拉動年份條可看前世今生');
        } else if (r && r.distKm != null) {
          toast(`您目前不在大台北模型範圍內（距台北市中心約 ${r.distKm} 公里）`);
        } else {
          toast('定位完成，但歷史場景尚未就緒');
        }
      }, err => {
        gpsBtn.classList.remove('busy'); gpsBtn.disabled = false;
        const m = err && err.code === 1 ? '尚未允許定位權限，請在瀏覽器設定中開啟' : err && err.code === 3 ? '取得定位逾時，請到開闊處再試' : '暫時無法取得位置，請稍後再試';
        toast(m);
      }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 });
    });
  }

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
