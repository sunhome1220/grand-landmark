/* ---------- 年代自動播放（Sean 2026/12/31：「時間軸增加可自己播放的功能，速度也能調」） ----------
   時間軸（js/timeline.js）和 3D 頁的年份面板（js/years.js）共用。速度是「每秒走幾年」，兩邊用同一個設定。
   AUTOP.add(按鈕要放的容器, o) 會放進「播放／暫停」和「速度」兩顆按鈕，傳回 { on, stop, sync }。
   o.get()＝目前年份；o.set(年)＝換年份；o.min()、o.max()＝起訖；o.ok()＝現在能不能播（切到別的模式就停）；o.hold()＝暫時等一下（正在拖滑桿、正在飛往某一年）；o.gap＝兩次換年份至少隔幾毫秒；o.start()＝按下播放時先做的事。
   o.box2＝速度鈕另外放的地方；o.icon＝播放鈕只畫圖示。
   播到最後一年就停，再按一次從頭播。播放中手動換了年份，就從新的年份接著播。 */
const AUTOP = (() => {
  const SPD = [0.5, 1, 2, 5, 10, 20], KEY = 'qiaolian-play-spd', all = []; let sp = 5;
  const spdLbl = v => v < 1 ? `每 ${Math.round(1 / v)} 秒 1 年` : `每秒 ${v} 年`;
  try { const n = +localStorage.getItem(KEY); if (SPD.includes(n)) sp = n } catch (_) { }
  const mk = (box, c, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.addEventListener('click', f); box.appendChild(b); return b };
  const mkSel = (box, c, f) => {
    const s = document.createElement('select'); s.className = c; s.setAttribute('aria-label', '播放速度');
    for (const v of SPD) { const op = document.createElement('option'); op.value = v; op.textContent = spdLbl(v); s.appendChild(op) }
    s.addEventListener('change', () => f(+s.value));
    box.appendChild(s); return s;
  };
  function add(box, o) {
    let raf = 0, last = 0, acc = 0, y = 0, seen = NaN, dir = 1;
    const bp = mk(box, 'ap-go', () => raf ? stop() : go());
    const br = mk(box, 'ap-dir', () => { dir = -dir; sync(); if (!raf) go() });
    const bs = mkSel(o.box2 || box, 'ap-sp', v => { if (SPD.includes(v)) { sp = v; try { localStorage.setItem(KEY, sp) } catch (_) { } all.forEach(a => a.sync()) } });
    const sync = () => {
      if (o.icon) bp.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="${raf ? 'M7 5h3.6v14H7zM13.4 5H17v14h-3.6z' : dir < 0 ? 'M16 4.8v14.4L4.5 12z' : 'M8 4.8v14.4L19.5 12z'}"/></svg>`;
      else bp.textContent = raf ? '⏸ 暫停' : dir < 0 ? '◀ 倒退' : '▶ 播放';
      bp.classList.toggle('on', !!raf); bp.setAttribute('aria-label', raf ? '暫停年代播放' : dir < 0 ? '倒退播放年代' : '自動播放年代');
      br.innerHTML = o.icon ? `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="${dir < 0 ? 'M11 6v12l-7-6zm9 0v12l-7-6z' : 'M4 6v12l7-6zm9 0v12l7-6z'}"/></svg>` : (dir < 0 ? '⏪ 倒退' : '⏩ 正向');
      br.classList.toggle('on', dir < 0);
      br.title = dir < 0 ? '目前：倒退播放（點擊切回正向）' : '目前：正向播放（點擊改為倒退）';
      br.setAttribute('aria-label', br.title);
      bs.value = String(sp);
      bs.title = `播放速度：${spdLbl(sp)}`;
    };
    const stop = () => { if (!raf) return; cancelAnimationFrame(raf); raf = 0; sync() };
    const put = v => { y = v; o.set(v); seen = o.get() };
    function go() {
      if (o.start) o.start(); if (!o.ok()) return;
      const v = o.get();
      if (dir > 0) { if (v == null || v >= o.max() - .05) put(o.min()); else { y = v; seen = v } }
      else { if (v == null || v <= o.min() + .05) put(o.max()); else { y = v; seen = v } }
      last = performance.now(); acc = 0; raf = requestAnimationFrame(run); sync()
    }
    function run(now) {
      if (!o.ok()) return stop(); raf = requestAnimationFrame(run);
      const dt = Math.min(.25, Math.max(0, (now - last) / 1000)); last = now; if (o.hold && o.hold()) { acc = 0; return }
      const v = o.get(); if (v == null) return stop(); if (Math.abs(v - seen) > 1e-6) { y = seen = v }   /* 使用者自己換了年份 */
      acc += dt; if (acc * 1000 < (o.gap || 0)) return; const n = y + acc * sp * dir; acc = 0;
      if (dir > 0) { if (n >= o.max()) { put(o.max()); stop() } else put(n) }
      else { if (n <= o.min()) { put(o.min()); stop() } else put(n) }
    }
    const a = { get on() { return !!raf }, get dir() { return dir }, setDir(d) { dir = d < 0 ? -1 : 1; sync() }, stop, sync }; all.push(a); sync(); return a
  }
  return { add }
})();
