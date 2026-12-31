/* ---------- 年代自動播放（Sean 2026/12/31：「時間軸增加可自己播放的功能，速度也能調」） ----------
   時間軸（js/timeline.js）和 3D 頁的年份面板（js/years.js）共用。速度是「每秒走幾年」，兩邊用同一個設定。
   AUTOP.add(按鈕要放的容器, o) 會放進「播放／暫停」和「速度」兩顆按鈕，傳回 { on, stop, sync }。
   o.get()＝目前年份；o.set(年)＝換年份；o.min()、o.max()＝起訖；o.ok()＝現在能不能播（切到別的模式就停）；o.hold()＝暫時等一下（正在拖滑桿、正在飛往某一年）；o.gap＝兩次換年份至少隔幾毫秒；o.start()＝按下播放時先做的事。
   o.box2＝速度鈕另外放的地方；o.icon＝播放鈕只畫圖示。
   播到最後一年就停，再按一次從頭播。播放中手動換了年份，就從新的年份接著播。 */
const AUTOP = (() => {
  const SPD = [2, 5, 10, 20], KEY = 'qiaolian-play-spd', all = []; let sp = 5;
  try { const n = +localStorage.getItem(KEY); if (SPD.includes(n)) sp = n } catch (_) { }
  const mk = (box, c, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.addEventListener('click', f); box.appendChild(b); return b };
  function add(box, o) {
    let raf = 0, last = 0, acc = 0, y = 0, seen = NaN;
    const bp = mk(box, 'ap-go', () => raf ? stop() : go()), bs = mk(o.box2 || box, 'ap-sp', () => { sp = SPD[(SPD.indexOf(sp) + 1) % SPD.length]; try { localStorage.setItem(KEY, sp) } catch (_) { } all.forEach(a => a.sync()) });
    const sync = () => {
      if (o.icon) bp.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="${raf ? 'M7 5h3.6v14H7zM13.4 5H17v14h-3.6z' : 'M8 4.8v14.4L19.5 12z'}"/></svg>`; else bp.textContent = raf ? '⏸ 暫停' : '▶ 播放'; bp.classList.toggle('on', !!raf); bp.setAttribute('aria-label', raf ? '暫停年代播放' : '自動播放年代');
      bs.textContent = `每秒 ${sp} 年`; bs.setAttribute('aria-label', `播放速度：每秒 ${sp} 年，按一下換速度`)
    };
    const stop = () => { if (!raf) return; cancelAnimationFrame(raf); raf = 0; sync() };
    const put = v => { y = v; o.set(v); seen = o.get() };
    function go() {
      if (o.start) o.start(); if (!o.ok()) return;
      const v = o.get(); if (v == null || v >= o.max() - .05) put(o.min()); else { y = v; seen = v }
      last = performance.now(); acc = 0; raf = requestAnimationFrame(run); sync()
    }
    function run(now) {
      if (!o.ok()) return stop(); raf = requestAnimationFrame(run);
      const dt = Math.min(.25, Math.max(0, (now - last) / 1000)); last = now; if (o.hold && o.hold()) { acc = 0; return }
      const v = o.get(); if (v == null) return stop(); if (Math.abs(v - seen) > 1e-6) { y = seen = v }   /* 使用者自己換了年份 */
      acc += dt; if (acc * 1000 < (o.gap || 0)) return; const n = y + acc * sp; acc = 0;
      if (n >= o.max()) { put(o.max()); stop() } else put(n)
    }
    const a = { get on() { return !!raf }, stop, sync }; all.push(a); sync(); return a
  }
  return { add }
})();
