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

  const u = new URLSearchParams(location.search);
  const place = u.get('place') || 'fc';
  const y = +u.get('y');
  const sv = u.get('director') || u.get('shots');

  const ld = document.getElementById('load');
  if (ld) ld.remove();

  TL.enter({ place }).then(async () => {
    window.__share.ready = true;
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
