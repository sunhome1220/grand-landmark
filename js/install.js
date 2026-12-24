// PWA / 加到主畫面提醒與安裝按鈕
(() => {
  const KEY = 'qiaolian-a2hs-seen';
  const btnApp = document.getElementById('v-app');
  const banner = document.getElementById('a2hs');
  const btnGo = document.getElementById('a2hs-go');
  const btnNo = document.getElementById('a2hs-no');
  const modal = document.getElementById('a2hs-m');
  const body = document.getElementById('a2hsm-body');
  const btnX = document.getElementById('a2hsm-x');
  const btnOk = document.getElementById('a2hsm-ok');
  const sub = document.getElementById('a2hs-sub');
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => { });
  }
  const isStandalone = (() => { try { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true } catch (_) { return false } })();
  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isInApp = /Line\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(ua);
  let deferredPrompt = null;
  const markSeen = () => { try { localStorage.setItem(KEY, '1') } catch (_) { } };
  const hasSeen = () => { try { return localStorage.getItem(KEY) === '1' } catch (_) { return true } };
  const syncBtns = () => {
    if (isStandalone) { btnApp.hidden = true; banner.hidden = true; modal.hidden = true; return }
    btnApp.hidden = false;
    btnApp.textContent = deferredPrompt ? '📲 安裝 App' : '📲 加到主畫面';
    btnGo.textContent = deferredPrompt ? '📲 立即安裝' : '📲 加到主畫面';
    if (sub) sub.textContent = deferredPrompt ? '一鍵安裝到桌面，全螢幕開啟更順手' : '全螢幕操作更順手、免每次找網址';
  };
  const buildGuide = () => {
    const steps = [];
    if (isInApp) {
      steps.push('<div class="a2-warn">目前在 LINE / FB / IG 內建瀏覽器中，無法直接建立 App 圖示。請先點選右上角或右下角「<b>在預設瀏覽器開啟</b>」（' + (isIOS ? 'Safari' : 'Chrome') + '）。</div>');
    }
    if (isIOS) {
      steps.push('<div class="a2-step"><i>1</i><span>用 <b>Safari</b> 點下方工具列的 <b>分享圖示（方框＋向上箭頭 ⬆）</b></span></div>');
      steps.push('<div class="a2-step"><i>2</i><span>往下滑找到並點選「<b>加入主畫面</b>」，再按右上角「<b>新增</b>」即可</span></div>');
    } else if (isAndroid) {
      steps.push('<div class="a2-step"><i>1</i><span>用 <b>Chrome / Edge</b> 點右上角選單 <b>⋮</b></span></div>');
      steps.push('<div class="a2-step"><i>2</i><span>點選「<b>加到主畫面</b>」或「<b>安裝應用程式</b>」並確認即可</span></div>');
    } else {
      steps.push('<div class="a2-step"><i>1</i><span>在 <b>Chrome / Edge</b> 點網址列右側的「<b>安裝</b>」圖示（電腦螢幕＋向下箭頭）</span></div>');
      steps.push('<div class="a2-step"><i>2</i><span>若使用 Mac <b>Safari</b>，點右上角「<b>分享 → 加入 Dock</b>」即可像獨立 App 開啟</span></div>');
    }
    steps.push('<p class="a2-tip">加入後會保留專屬圖示與全螢幕視窗，且更新版本時仍會自動收到新版提醒。</p>');
    body.innerHTML = steps.join('');
  };
  const closeModal = () => { modal.hidden = true };
  const triggerInstall = async () => {
    markSeen(); banner.hidden = true;
    if (deferredPrompt) {
      const dp = deferredPrompt; deferredPrompt = null;
      try { dp.prompt(); await dp.userChoice } catch (_) { }
      syncBtns();
      return;
    }
    buildGuide(); modal.hidden = false;
  };
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; syncBtns() });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; markSeen(); btnApp.hidden = true; banner.hidden = true; modal.hidden = true });
  btnApp.addEventListener('click', triggerInstall);
  btnGo.addEventListener('click', triggerInstall);
  btnNo.addEventListener('click', () => { markSeen(); banner.hidden = true });
  btnX.addEventListener('click', closeModal);
  btnOk.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal() });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal() });
  syncBtns();
  if (!isStandalone && !hasSeen() && !SHARE.opened) {
    setTimeout(() => { if (!isStandalone && !hasSeen() && modal.hidden) banner.hidden = false }, 2200);
  }
})();
