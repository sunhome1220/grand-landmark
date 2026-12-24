// 中秋賞月（Sean 2026/12/22）：2027 中秋 9/15 晚上月亮的方位與高度（PyEphem 預先算好，本案位置、海拔 130 m），
// 鏡頭放在頂樓側翼平台或 24F A7 廚房窗前，切成夜景並在正確方位畫出月亮（實際視直徑 0.52°，外加光暈）。
const MOON = (() => {
  const DAY = '2027/9/15（三）', SS = 17 * 60 + 59;   // 當天日落 17:59
  /* [台灣時間（分）, 方位°, 高度°] 每 10 分鐘 */
  const TAB = [[1040,92.44,-1.37],[1050,93.43,.35],[1060,94.43,2.34],[1070,95.44,4.46],[1080,96.46,6.62],[1090,97.5,8.8],[1100,98.55,10.98],[1110,99.62,13.17],[1120,100.72,15.36],[1130,101.85,17.54],[1140,103.01,19.71],[1150,104.2,21.88],[1160,105.45,24.03],[1170,106.73,26.18],[1180,108.08,28.32],[1190,109.48,30.43],[1200,110.95,32.54],[1210,112.5,34.62],[1220,114.13,36.68],[1230,115.85,38.72],[1240,117.69,40.73],[1250,119.64,42.7],[1260,121.72,44.64],[1270,123.96,46.54],[1280,126.35,48.39],[1290,128.94,50.18],[1300,131.72,51.91],[1310,134.73,53.56],[1320,137.99,55.13]];
  const AZ101 = 90.2, ALT101 = 2.4, RIDGE = 1.5, rad = Math.PI / 180;
  const PRE = [[1060, '月亮貼著 101 右側升起'], [1080, '天色轉暗、月亮在 101 右上'], [1110, '高度 13°，從窗戶看最好'], [1140, '高度 20°'], [1200, '高度 33°，要抬頭看']];
  const at = t => { if (st.x) return [st.x.az, st.x.alt]; let i = 0; while (i < TAB.length - 2 && TAB[i + 1][0] <= t) i++; const a = TAB[i], b = TAB[i + 1], f = (t - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f] };
  const hm = x => String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');
  const dirW = (az, alt) => new T.Vector3(Math.cos(alt * rad) * Math.sin(az * rad), Math.sin(alt * rad), -Math.cos(alt * rad) * Math.cos(az * rad));
  let st = { t: 1060, spot: 'roof', on: false }, spr = null, s0 = null, raf = 0, wasNight = false;
  /* 不是滿月時照亮面比例畫（亮面朝右，再轉到太陽的方向） */
  let phz = null; function phase(lit) {
    const k = Math.round(lit * 50) / 50; if (phz && phz.k === k) return phz.t; if (phz) phz.t.dispose(); const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, `rgba(255,240,200,${.5 * k})`); gr.addColorStop(.35, `rgba(255,225,170,${.17 * k})`); gr.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(38,46,66,.85)'; g.beginPath(); g.arc(128, 128, 31.5, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(128, 128, 32, -Math.PI / 2, Math.PI / 2); g.ellipse(128, 128, Math.abs(2 * k - 1) * 32, 32, 0, Math.PI / 2, -Math.PI / 2, k < .5); g.closePath(); g.clip(); g.fillStyle = '#fbf2da'; g.fillRect(90, 90, 76, 76); g.fillStyle = 'rgba(150,140,120,.22)'; for (const [x, y, r] of [[118, 116, 9], [138, 124, 7], [124, 140, 6], [140, 108, 5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() } g.restore();
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; phz = { k, t }; return t
  }
  function mk() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    let gr = g.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, 'rgba(255,240,200,.55)'); gr.addColorStop(.35, 'rgba(255,225,170,.18)'); gr.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    gr = g.createRadialGradient(120, 120, 4, 128, 128, 32); gr.addColorStop(0, '#fffdf2'); gr.addColorStop(.85, '#f7ecd0'); gr.addColorStop(1, '#e9d9b0'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 32, 0, 7); g.fill();
    g.fillStyle = 'rgba(150,140,120,.22)'; for (const [x, y, r] of [[118, 116, 9], [138, 124, 7], [124, 140, 6], [140, 108, 5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
    const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding;
    s0 = tx; const s = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    s.layers.enable(3); s.renderOrder = -1; S.add(s); return s
  }
  function place() {
    if (!spr) spr = mk(); const [az, alt] = at(st.t), D = 19000, d = dirW(az, alt);   /* 放在所有山和 101 後面，月亮低的時候才會被稜線、大樓擋住 */
    spr.position.copy(cam.position).addScaledVector(d, D); const x = st.x, tx = x && x.lit < .985 ? phase(x.lit) : s0; if (spr.material.map !== tx) { spr.material.map = tx; spr.material.needsUpdate = true } spr.material.rotation = x ? Math.PI / 2 - x.rot : 0; spr.scale.setScalar(D * Math.tan((x ? x.size : .52) * rad) * 4); spr.visible = alt > -.3;
  }
  /* 鏡頭：塔的本地座標 −z＝背面（方位 129°）、−x＝民治街側（39°）；月亮方位 az 換成本地方向 */
  const lDir = az => { const a = (az - 129) * rad; return [Math.sin(a), -Math.cos(a)] };
  function camAt(lp, az, alt) { const [dx, dz] = lDir(az), up = Math.tan(Math.min(Math.max(alt - 15, -5), 20) * rad);   /* 俯仰：月低時略往下看，讓 101 和月亮落在面板上方 */ return { p: LW(...lp), t: LW(lp[0] + dx * 100, lp[1] + up * 100, lp[2] + dz * 100) } }
  function pose() { const [az, alt] = at(st.t);
    if (st.spot === 'a7') return camAt([-2.55, PH + 19 * FH + 1.45, -12.6], az, alt);
    return camAt([-14.35, CORE_TOP + 1.4 + 1.6, -7], az, alt) }   /* 民治街側側翼屋頂平台後段（官方 RF 圖可到），往東看 */
  function ui() {
    const p = document.getElementById('moonp'); if (!p) return; const [az, alt] = at(st.t), dd = Math.round(az - AZ101);
    p.querySelectorAll('[data-mt]').forEach(b => b.classList.toggle('on', +b.dataset.mt === st.t)); p.querySelectorAll('[data-ms]').forEach(b => b.classList.toggle('on', b.dataset.ms === st.spot));
    const tr = document.getElementById('moon-t'); if (tr) tr.value = st.t; const pr = PRE.find(q => q[0] === st.t);
    document.getElementById('moon-info').innerHTML = `<b>${DAY} 中秋・${hm(st.t)}</b>・月出 17:26（方位 93°，偏東）・日落 ${hm(SS)}<br>月亮方位 ${az.toFixed(0)}°・高度 ${alt.toFixed(1)}°・在 101 右邊 ${dd}°${alt < RIDGE ? '，<b>還在東邊的山後面，看不到</b>' : alt < ALT101 - .6 ? '，剛露出稜線，比 101 頂端低' : alt < ALT101 + 1 ? '，和 101 頂端差不多高' : ''}${pr ? '<br>' + pr[1] : ''}` +
      `<br><small>${st.spot === 'a7' ? '24F A7 廚房窗（窗朝東南 129°，月亮在窗面左前方約 30°；站窗右側看，才不會被外牆飾柱擋到）' : '頂樓側翼平台（民治街側，往東看）'}。月亮方位、高度、時刻為計算值（PyEphem）；月出時刻以平地無遮蔽算，東邊四獸山稜線約高 1.5°，實際約 17:35 才露臉；17:40 天還亮，18:00 後月亮才明顯。天空與雲為示意。</small>`;
  }
  function apply() { place(); ui() }
  function go2() { if (st.spot === 'a7') { go('i1'); setTimeout(() => { if (!st.on) return; anim = null; const q = pose(); cam.position.set(...q.p); ctl.target.set(...q.t); cam.lookAt(ctl.target) }, 1600) } else { V.moon = pose(); go('moon') } }
  /* 其他建案頂樓（js/find.js 的「月亮與 101」）：o＝PHOTO.moonAt 的結果，不開賞月面板 */
  function ext(o) {
    if (st.on && !st.x) exit(); st.x = o; NP.hold(o.np); if (st.on) { place(); return }
    SUNSET.exit(); st.on = true; wasNight = night; if (!wasNight) document.getElementById('v-night').click(); place(); watch()
  }
  function enter() {
    if (st.x) exit();
    if (typeof SUNSET !== 'undefined') SUNSET.exit();   /* 從頂樓夕陽直接切過來時，先還原夕陽改掉的天空 */
    st.on = true; document.getElementById('moonp').hidden = false; document.body.classList.add('moonv');
    wasNight = typeof night !== 'undefined' && night; if (!wasNight) document.getElementById('v-night').click(); apply(); watch()
  }
  function exit() {
    if (!st.on) return; st.on = false; if (st.x) { st.x = null; NP.hold(false) } cancelAnimationFrame(raf); document.getElementById('moonp').hidden = true; document.body.classList.remove('moonv'); if (spr) spr.visible = false;
    if (!wasNight && typeof night !== 'undefined' && night) document.getElementById('v-night').click()
  }
  function watch() { cancelAnimationFrame(raf); const f = () => { if (!st.on) return; if (st.x ? curK !== 'bld' || FIND.state.view !== 'mn' : curK !== 'moon' && !(st.spot === 'a7' && /^i/.test(curK))) { exit(); return } place(); raf = requestAnimationFrame(f) }; raf = requestAnimationFrame(f) }
  {
    const p = document.getElementById('moonp'); if (p) {
      p.querySelector('#moon-pre').innerHTML = PRE.map(([t]) => `<button data-mt="${t}">${hm(t)}</button>`).join('');
      p.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.mt) { st.t = +b.dataset.mt; go2(); apply() }
        else if (b.dataset.ms) { st.spot = b.dataset.ms; go2(); apply() }
        else if (b.id === 'moon-hq') { const h = document.getElementById('v-hq'); if (h) h.click() }
        else if (b.id === 'moon-x') { exit(); go('roof') }
        else if (b.id === 'moon-min') { p.classList.toggle('min'); b.textContent = p.classList.contains('min') ? '▴' : '▾' }
      });
      p.querySelector('#moon-t').addEventListener('input', e => { st.t = +e.target.value; apply() });
    }
    const vb = document.getElementById('v-moon'); if (vb) vb.addEventListener('click', () => { if (st.x) exit(); go2(); enter() });
  }
  return { at, enter, exit, ext, get state() { return st }, get low() { return st.on && at(st.t)[1] < 4 } };
})();
