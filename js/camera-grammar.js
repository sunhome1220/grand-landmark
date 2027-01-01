/* ---------- 運鏡手法組合器（通用電影攝影文法 → Director v2 JSON） ----------
   搭配 skills/cinematic-camera/SKILL.md 與 tools/render-video.js 使用；
   支援 8 大通用運鏡手法多選排序、前後 1 秒靜止頭尾、乾淨剪輯模式與直／橫雙比例匯出。 */
const CAMERA_GRAMMAR = (() => {
  const PLACES = [
    { n: '新富町文化市場', at: [2577, 3, -170], contrast: [2577, 3, -201], alignTo: '東三水街市場', r: 34, y0: 1935, y1: 2026 },
    { n: '臺大醫院舊館', at: [4109, 10, -822], contrast: [4415, 22, -742], alignTo: '臺大醫院東址', r: 62, y0: 1921, y1: 2026 },
    { n: '北門（承恩門）', at: [3488, 12, -1495], contrast: [3515, 4, -1472], alignTo: '台北101', r: 58, y0: 1884, y1: 2026 },
    { n: '東門（景福門）', at: [4138, 12, -527], contrast: [4254, 18, -490], alignTo: '中正紀念堂', r: 78, y0: 1884, y1: 2026 },
    { n: '南門（麗正門）', at: [3871, 12, -92], contrast: [4027, 16, 121], alignTo: '台北101', r: 68, y0: 1884, y1: 2026 },
    { n: '龍山寺', at: [2345, 12, -334], contrast: [2335, 6, -240], alignTo: '台北雙星', r: 68, y0: 1740, y1: 2026 },
    { n: '台北城', at: [3685, 10, -792], contrast: [3865, 25, -1440], alignTo: '台北101', r: 680, y0: 1884, y1: 2026 },
    { n: '台北雙星', at: [3420, 170, -1430], contrast: [3488, 12, -1495], alignTo: '台北101', r: 220, y0: 2016, y1: 2036 },
    { n: '台北 101', at: [8894, 250, 69], contrast: [3685, 10, -792], alignTo: '北門', r: 420, y0: 1999, y1: 2026 },
    { n: '僑蓮雄鋒', at: [0, 58, 0], contrast: [8894, 250, 69], alignTo: '台北101', r: 160, y0: 2020, y1: 2030 }
  ];

  const MOVES = [
    { id: 'push_in', name: '俯瞰推近', desc: '高空建立幾何再推近', sec: 6 },
    { id: 'courtyard_glide', name: '穿越天井', desc: '低空滑入中庭與迴廊', sec: 6 },
    { id: 'timelapse_lock', name: '同機位時代切換', desc: '機位鎖定、年份流動', sec: 8 },
    { id: 'hero_orbit', name: '環繞揭示', desc: '等半徑弧線繞行立面', sec: 8 },
    { id: 'contrast_track', name: '對照橫移', desc: '平行橫移帶出對比', sec: 6 },
    { id: 'crane_reveal', name: '垂直拉升', desc: '由近景拉升帶出街廓', sec: 6 },
    { id: 'dolly_zoom', name: '空間壓縮', desc: '希區考克透視變焦', sec: 6 },
    { id: 'align_two', name: '雙地標對齊', desc: '智慧構圖前景＋背景', sec: 6 }
  ];

  const st = {
    place: 0,
    aspect: 'both',
    y0: 1935,
    y1: 2026,
    handles: true,
    clean: true,
    seq: [
      { id: 'push_in', sec: 6 },
      { id: 'timelapse_lock', sec: 8 },
      { id: 'courtyard_glide', sec: 6 },
      { id: 'contrast_track', sec: 6 }
    ]
  };

  let el = null;

  function buildScript() {
    const p = PLACES[st.place] || PLACES[0];
    const [cx, cy, cz] = p.at;
    const r = p.r;
    const segs = [];

    const addSeg = (seg) => {
      if (st.clean) { delete seg.card; delete seg.labels; }
      segs.push(seg);
    };

    st.seq.forEach((item, idx) => {
      const m = MOVES.find(x => x.id === item.id);
      if (!m) return;
      const sec = Math.max(1, Math.min(180, Number(item.sec) || m.sec));
      const isTL = m.id === 'timelapse_lock';
      const yr = isTL ? [st.y0, st.y1] : st.y1;
      const startPt = [Math.round(cx - r * 0.72), Math.round(cy + Math.max(18, r * 1.15)), Math.round(cz + r * 0.85)];

      if (st.handles && idx === 0) {
        addSeg({ name: 'head-hold', sec: 1, move: 'hold', at: startPt, look: [cx, cy, cz], year: isTL ? st.y0 : st.y1, cut: true });
      } else if (st.handles) {
        addSeg({ name: m.id + '-head', sec: 1, move: 'hold', year: isTL ? st.y0 : st.y1, blend: 0 });
      }

      if (m.id === 'push_in') {
        addSeg({
          name: 'push-in', sec, move: 'fly', ease: 'smooth',
          from: [Math.round(cx), Math.round(cy + r * 2.25), Math.round(cz + r * 0.45)],
          to: [Math.round(cx - r * 0.55), Math.round(cy + Math.max(16, r * 0.85)), Math.round(cz + r * 0.72)],
          look: [cx, cy, cz], year: yr, blend: st.handles ? 0 : 0.8
        });
      } else if (m.id === 'courtyard_glide') {
        addSeg({
          name: 'courtyard-glide', sec, move: 'orbit', ease: 'smooth',
          around: [cx, cy, cz], radius: Math.round(Math.max(18, r * 0.65)),
          height: Math.round(Math.max(12, cy + 14)), startAz: 210, angle: -65, year: yr, blend: st.handles ? 0 : 0.8
        });
      } else if (m.id === 'timelapse_lock') {
        addSeg({
          name: 'timelapse-lock', sec, move: 'hold', drift: 'none',
          at: [Math.round(cx - r * 0.88), Math.round(cy + Math.max(22, r * 0.78)), Math.round(cz + r * 1.15)],
          look: [cx, cy, cz], year: [st.y0, st.y1], blend: 0
        });
      } else if (m.id === 'hero_orbit') {
        addSeg({
          name: 'hero-orbit', sec, move: 'orbit', ease: 'smooth',
          around: [cx, cy, cz], radius: Math.round(Math.max(36, r * 1.35)),
          height: Math.round(Math.max(22, cy + r * 0.72)), startAz: 195, angle: 90, year: yr, blend: st.handles ? 0 : 0.8
        });
      } else if (m.id === 'contrast_track') {
        const mx = Math.round((cx + p.contrast[0]) / 2);
        const my = Math.round((cy + p.contrast[1]) / 2);
        const mz = Math.round((cz + p.contrast[2]) / 2);
        addSeg({
          name: 'contrast-track', sec, move: 'fly', ease: 'smooth',
          from: [Math.round(mx + Math.max(46, r * 1.3)), Math.round(my + Math.max(28, r * 0.95)), Math.round(mz + Math.max(36, r * 0.95))],
          to: [Math.round(mx - Math.max(46, r * 1.3)), Math.round(my + Math.max(28, r * 0.95)), Math.round(mz + Math.max(36, r * 0.95))],
          arc: 6, look: [mx, my, mz], year: yr, blend: st.handles ? 0 : 0.8
        });
      } else if (m.id === 'crane_reveal') {
        addSeg({
          name: 'crane-reveal', sec, move: 'rocket', ease: 'smooth',
          around: [cx, cy, cz], dist: Math.round(Math.max(26, r * 0.85)),
          height: Math.round(Math.max(14, cy + 16)), rise: Math.round(Math.max(60, r * 2.1)),
          az: 205, year: yr, blend: st.handles ? 0 : 0.8
        });
      } else if (m.id === 'dolly_zoom') {
        addSeg({
          name: 'dolly-zoom', sec, move: 'dolly_zoom', ease: 'smooth',
          target: [cx, cy, cz], distStart: Math.round(Math.max(55, r * 1.5)),
          distEnd: Math.round(Math.max(140, r * 3.4)), zoomIn: true, year: yr, blend: st.handles ? 0 : 0.8
        });
      } else if (m.id === 'align_two') {
        addSeg({
          name: 'align-two', sec, move: 'align', ease: 'smooth',
          targets: [p.n.replace(/[（(].*$/, ''), p.alignTo],
          height: Math.round(Math.max(18, cy + 12)), distance: Math.round(Math.max(70, r * 1.6)),
          year: yr, blend: st.handles ? 0 : 0.8
        });
      }

      if (st.handles) {
        addSeg({ name: m.id + '-tail', sec: 1, move: 'hold', year: isTL ? st.y1 : st.y1, blend: 0 });
      }
    });

    const needTL = st.y0 < 1990 || st.y1 < 1990 || window.APP_ENTRY === 'history';
    const slug = (p.n.replace(/[（(].*$/, '') + '-combo').replace(/[^\w\u4e00-\u9fff-]/g, '');
    return {
      name: `${p.n.replace(/[（(].*$/, '')}・運鏡組合`,
      file: slug,
      aspect: st.aspect,
      fps: 30,
      resolution: 1080,
      scene: needTL ? 'timeline' : 'auto',
      minAlt: 2.5,
      segments: segs
    };
  }

  function toast(msg) {
    if (window.__share && __share.toast) __share.toast(msg);
  }

  function render() {
    if (!el) return;
    const grid = el.querySelector('#cgm-grid');
    grid.innerHTML = '';
    const active = new Set(st.seq.map(s => s.id));
    for (const m of MOVES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.classList.toggle('on', active.has(m.id));
      b.innerHTML = `${active.has(m.id) ? '✓ ' : ''}${m.name}<small>${m.desc}</small>`;
      b.addEventListener('click', () => {
        const i = st.seq.findIndex(x => x.id === m.id);
        if (i >= 0) st.seq.splice(i, 1);
        else st.seq.push({ id: m.id, sec: m.sec });
        render();
      });
      grid.appendChild(b);
    }

    const seqEl = el.querySelector('#cgm-seq');
    seqEl.innerHTML = '';
    if (!st.seq.length) {
      const tip = document.createElement('div');
      tip.style.cssText = 'font-size:12.5px;color:#b9b2a6;padding:6px 2px';
      tip.textContent = '請至少勾選 1 種運鏡手法';
      seqEl.appendChild(tip);
    }
    st.seq.forEach((it, idx) => {
      const m = MOVES.find(x => x.id === it.id);
      const row = document.createElement('div');
      row.className = 'cgm-it';
      row.innerHTML = `<span><b>${idx + 1}.</b>${m ? m.name : it.id}</span>`;
      const secInp = document.createElement('input');
      secInp.type = 'number'; secInp.min = 1; secInp.max = 180; secInp.value = it.sec;
      secInp.title = '秒數';
      secInp.addEventListener('input', () => { it.sec = Math.max(1, Math.min(180, Number(secInp.value) || m.sec)); updateJson(); });
      const u = document.createElement('button'); u.type = 'button'; u.textContent = '↑'; u.disabled = idx === 0;
      u.addEventListener('click', () => { if (idx > 0) { [st.seq[idx - 1], st.seq[idx]] = [st.seq[idx], st.seq[idx - 1]]; render(); } });
      const d = document.createElement('button'); d.type = 'button'; d.textContent = '↓'; d.disabled = idx === st.seq.length - 1;
      d.addEventListener('click', () => { if (idx < st.seq.length - 1) { [st.seq[idx + 1], st.seq[idx]] = [st.seq[idx], st.seq[idx + 1]]; render(); } });
      const del = document.createElement('button'); del.type = 'button'; del.textContent = '✕';
      del.addEventListener('click', () => { st.seq.splice(idx, 1); render(); });
      row.append(secInp, u, d, del);
      seqEl.appendChild(row);
    });
    updateJson();
  }

  function updateJson() {
    if (!el) return;
    el.querySelector('#cgm-out').value = JSON.stringify(buildScript(), null, 2);
  }

  function ensureUI() {
    if (el) return el;
    el = document.createElement('div');
    el.id = 'cgm';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', '運鏡手法組合器');
    el.innerHTML = `<div class="cgm-box">
      <div class="cgm-hd"><b>🎥 運鏡手法組合（Director v2）</b><button id="cgm-x" type="button" aria-label="關閉">✕</button></div>
      <div class="cgm-row">
        <label>地點 <select id="cgm-p"></select></label>
        <label>比例 <select id="cgm-a"><option value="both">直＋橫雙出</option><option value="9:16">直式 9:16</option><option value="16:9">橫式 16:9</option></select></label>
        <label>起年 <input id="cgm-y0" type="number" min="1709" max="2036"></label>
        <label>迄年 <input id="cgm-y1" type="number" min="1709" max="2036"></label>
      </div>
      <div class="cgm-row">
        <label class="cgm-chk"><input id="cgm-hd" type="checkbox"> 每段前後留 1 秒靜止頭尾</label>
        <label class="cgm-chk"><input id="cgm-cl" type="checkbox"> 乾淨匯出（無字幕／年份卡）</label>
      </div>
      <div class="cgm-sec">1. 點選要組合的運鏡手法（可複選，通用電影語言）：</div>
      <div class="cgm-grid" id="cgm-grid"></div>
      <div class="cgm-sec">2. 分鏡順序與秒數（自動接續機位）：</div>
      <div class="cgm-seq" id="cgm-seq"></div>
      <div class="cgm-sec">3. 產生的 Director v2 腳本 JSON（可貼進導演錄影或交給 render-video.js）：</div>
      <textarea id="cgm-out" readonly></textarea>
      <div class="cgm-act">
        <button id="cgm-cp" type="button" class="pri">📋 複製 JSON</button>
        <button id="cgm-dl" type="button">⬇ 下載 JSON</button>
      </div>
    </div>`;
    document.body.appendChild(el);

    const ps = el.querySelector('#cgm-p');
    PLACES.forEach((p, i) => {
      const o = document.createElement('option'); o.value = i; o.textContent = p.n; ps.appendChild(o);
    });
    ps.value = st.place;
    el.querySelector('#cgm-a').value = st.aspect;
    el.querySelector('#cgm-y0').value = st.y0;
    el.querySelector('#cgm-y1').value = st.y1;
    el.querySelector('#cgm-hd').checked = st.handles;
    el.querySelector('#cgm-cl').checked = st.clean;

    ps.addEventListener('change', () => {
      st.place = Number(ps.value) || 0;
      const p = PLACES[st.place];
      st.y0 = p.y0; st.y1 = p.y1;
      el.querySelector('#cgm-y0').value = st.y0;
      el.querySelector('#cgm-y1').value = st.y1;
      updateJson();
    });
    el.querySelector('#cgm-a').addEventListener('change', e => { st.aspect = e.target.value; updateJson(); });
    el.querySelector('#cgm-y0').addEventListener('input', e => { st.y0 = Math.max(1709, Math.min(2036, Number(e.target.value) || 1935)); updateJson(); });
    el.querySelector('#cgm-y1').addEventListener('input', e => { st.y1 = Math.max(1709, Math.min(2036, Number(e.target.value) || 2026)); updateJson(); });
    el.querySelector('#cgm-hd').addEventListener('change', e => { st.handles = e.target.checked; updateJson(); });
    el.querySelector('#cgm-cl').addEventListener('change', e => { st.clean = e.target.checked; updateJson(); });
    el.querySelector('#cgm-x').addEventListener('click', close);
    el.addEventListener('click', e => { if (e.target === el) close(); });

    el.querySelector('#cgm-cp').addEventListener('click', async () => {
      const txt = el.querySelector('#cgm-out').value;
      try { await navigator.clipboard.writeText(txt); toast('已複製 Director v2 JSON'); }
      catch (_) { el.querySelector('#cgm-out').select(); document.execCommand('copy'); toast('已複製 JSON'); }
    });
    el.querySelector('#cgm-dl').addEventListener('click', () => {
      const obj = buildScript();
      const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = obj.file + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast('已下載 ' + obj.file + '.json');
    });
    render();
    return el;
  }

  function open() {
    if (typeof closeTogM === 'function') closeTogM();
    ensureUI().hidden = false;
  }
  function close() {
    if (el) el.hidden = true;
  }

  const btn = document.getElementById('v-cam');
  if (btn) btn.addEventListener('click', open);

  return { open, close, buildScript, MOVES, PLACES };
})();
