// 頂樓夕陽：依日期算太陽位置（NOAA 演算法），把鏡頭放到頂樓實際可站的位置、朝日落方位，
// 換上夕陽天空（漸層＋太陽＋示意雲）、暖色陽光、水面反光與點燈；可選最佳時段或自選月份，配合「📷 高畫質」出圖。
// 天空顏色與雲為示意，太陽方位、高度與日落時刻為計算值。
const SUNSET = (() => {
  const LAT = 25.0342874, LON = 121.4766518, YEAR = 2027, rad = Math.PI / 180;
  /* NOAA 太陽位置（台灣時間 UTC+8），回傳方位（北=0 順時針）與高度（含大氣折射） */
  function solar(m, d, minLocal) {
    const jd0 = (y, mo, da) => { if (mo <= 2) { y--; mo += 12 } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (mo + 1)) + da + B - 1524.5 };
    const jd = jd0(YEAR, m, d) + (minLocal - 480) / 1440, t = (jd - 2451545) / 36525;
    const L0 = (280.46646 + t * (36000.76983 + t * .0003032)) % 360, M = 357.52911 + t * (35999.05029 - .0001537 * t), e = .016708634 - t * (.000042037 + .0000001267 * t);
    const C = Math.sin(M * rad) * (1.914602 - t * (.004817 + .000014 * t)) + Math.sin(2 * M * rad) * (.019993 - .000101 * t) + Math.sin(3 * M * rad) * .000289;
    const om = 125.04 - 1934.136 * t, lam = L0 + C - .00569 - .00478 * Math.sin(om * rad);
    const eps0 = 23 + (26 + (21.448 - t * (46.815 + t * (.00059 - t * .001813))) / 60) / 60, eps = eps0 + .00256 * Math.cos(om * rad);
    const dec = Math.asin(Math.sin(eps * rad) * Math.sin(lam * rad));
    const y = Math.tan(eps * rad / 2) ** 2, eqt = 4 / rad * (y * Math.sin(2 * L0 * rad) - 2 * e * Math.sin(M * rad) + 4 * e * y * Math.sin(M * rad) * Math.cos(2 * L0 * rad) - .5 * y * y * Math.sin(4 * L0 * rad) - 1.25 * e * e * Math.sin(2 * M * rad));
    const tst = minLocal + eqt + 4 * LON - 480, ha = (tst / 4 - 180) * rad, la = LAT * rad;
    const ze = Math.acos(Math.max(-1, Math.min(1, Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha))));
    let alt = 90 - ze / rad; const ae = alt;
    if (ae > -.575) alt += ae > 5 ? (58.1 / Math.tan(ae * rad) - .07 / Math.tan(ae * rad) ** 3 + .000086 / Math.tan(ae * rad) ** 5) / 3600 : (1735 + ae * (-518.2 + ae * (103.4 + ae * (-12.79 + ae * .711)))) / 3600; else alt += -20.774 / Math.tan(ae * rad) / 3600;
    const az = (Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(la) - Math.tan(dec) * Math.cos(la)) / rad + 180) % 360;
    return { az, alt, geo: ae };
  }
  /* 日落時刻（太陽上緣碰到海平面地平線，高度 −0.833°） */
  function sunsetMin(m, d) { let a = 960, b = 1200; for (let i = 0; i < 30; i++) { const c = (a + b) / 2; if (solar(m, d, c).geo > -.833) a = c; else b = c } return (a + b) / 2 }
  const hm = x => { x = Math.round(x); return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0') };
  /* 方位對照（由本案頂樓量起，見 tools 與記憶：觀音山硬漢嶺 335.8°、板信雙子星 209°、101 90°） */
  const MARKS = [['板信雙子星', 208.8], ['觀音山', 335.8], ['新北大橋', 26.4]];
  const near = az => MARKS.filter(([, a]) => Math.abs(((a - az + 540) % 360) - 180) < 45).map(([n, a]) => `${n} 在${((a - az + 540) % 360) - 180 > 0 ? '右' : '左'} ${Math.abs(Math.round(((a - az + 540) % 360) - 180))}°`);
  const PRESETS = [
    { k: 'sum', m: 6, d: 21, lab: '夏至前後', why: '日落最晚、最偏西北，觀音山稜線進到畫面右側' },
    { k: 'may', m: 5, d: 15, lab: '5 月中', why: '偏西北、天氣較穩，黃昏雲常有層次' },
    { k: 'eq', m: 9, d: 23, lab: '秋分', why: '正西日落，太陽落在新莊、泰山方向' },
    { k: 'oct', m: 10, d: 25, lab: '10 月底', why: '秋季空氣乾淨、能見度高，晚霞顏色較飽和（氣候傾向，不保證）' },
    { k: 'win', m: 12, d: 21, lab: '冬至前後', why: '日落最早、偏西南，板信雙子星在左邊' }
  ];
  let st = { m: 6, d: 21, off: -10, spot: 'front', on: false }, saved = null, sky = null, sunM = null, env = null, raf = 0;
  try { Object.assign(st, JSON.parse(localStorage.getItem('qiaolian-sunset') || '{}'), { on: false }) } catch (_) { }
  const save = () => { try { localStorage.setItem('qiaolian-sunset', JSON.stringify({ m: st.m, d: st.d, off: st.off, spot: st.spot })) } catch (_) { } };

  /* 夕陽天空：漸層＋太陽光暈＋示意雲帶（ShaderMaterial，直接輸出畫面色，不經色調映射） */
  function mkSky() {
    const mat = new T.ShaderMaterial({
      uniforms: { uSun: { value: new T.Vector3(0, .1, -1) }, uAlt: { value: 0 } }, side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 uSun;uniform float uAlt;varying vec3 vD;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
      void main(){vec3 d=normalize(vD);float y=d.y,c=dot(d,normalize(uSun));
       float day=clamp((uAlt+4.)/14.,0.,1.),dusk=clamp((-uAlt+1.)/7.,0.,1.);
       vec3 zen=mix(vec3(.10,.13,.32),vec3(.30,.50,.82),day);zen=mix(zen,vec3(.04,.06,.16),dusk*.8);
       float toward=pow(max(c*.5+.5,0.),3.);
       vec3 hor=mix(vec3(.62,.58,.70),vec3(1.,.55,.24),toward);hor=mix(hor,vec3(.95,.80,.62),day*.45);hor=mix(hor,vec3(.45,.30,.42),dusk*.7);
       vec3 col=mix(hor,zen,pow(clamp(y,0.,1.),.42));
       col+=vec3(1.,.55,.2)*pow(max(c,0.),24.)*(.9-dusk*.6)+vec3(1.,.75,.45)*pow(max(c,0.),6.)*.25*(1.-dusk);
       if(y<0.)col=mix(hor*.75,vec3(.2,.18,.22),clamp(-y*6.,0.,1.));
       float az=atan(d.x,d.z),cb=smoothstep(.015,.06,y)*smoothstep(.32,.10,y),cl=fbm(vec2(az*7.,y*55.))*fbm(vec2(az*2.,y*9.+3.));
       float cm=smoothstep(.28,.5,cl)*cb;vec3 lit=mix(vec3(.55,.45,.55),vec3(1.,.62,.38),toward)*(1.-dusk*.55);col=mix(col,lit,cm*.8);
       float disc=smoothstep(.99985,.99993,c)*step(-.012,uAlt*.01745);col=mix(col,vec3(1.,.86,.62),disc);
       gl_FragColor=vec4(col,1.);}`
    });
    const m = new T.Mesh(new T.SphereGeometry(15000, 48, 24), mat); m.frustumCulled = false; m.renderOrder = -10; return m;
  }
  const dirW = (az, alt) => new T.Vector3(Math.cos(alt * rad) * Math.sin(az * rad), Math.sin(alt * rad), -Math.cos(alt * rad) * Math.cos(az * rad));
  function info() { const ss = sunsetMin(st.m, st.d), t = ss + st.off, s = solar(st.m, st.d, t), s0 = solar(st.m, st.d, ss); return { ss, t, s, s0 } }

  /* 鏡頭：站在頂樓實際可到的地方（RFSPOT），朝日落方位、略往下看到河面與城市 */
  function pose() {
    const { s0 } = info(), d = dirW(s0.az, 0), c = tower.position, tx = c.x + d.x * 3000, tz = c.z + d.z * 3000;
    const p = RFSPOT(tx, tz, st.spot); return { p, t: [p[0] + d.x * 100, p[1] - 4, p[2] + d.z * 100] };
  }
  function apply() {
    const { s } = info(), dw = dirW(s.az, s.alt), below = s.alt < 0;
    if (!sky) { sky = mkSky(); S.add(sky) } sky.visible = true; sky.material.uniforms.uSun.value.copy(dw); sky.material.uniforms.uAlt.value = s.alt;
    S.background = null; const f = Math.max(0, Math.min(1, (-s.alt + 1) / 7)), warm = new T.Color().setRGB(.95 - .45 * f, .66 - .36 * f, .55 - .2 * f);
    S.fog.color.copy(warm); view.style.background = '#' + warm.getHexString();
    const tp = tower.position; sun.position.set(tp.x + dw.x * 900, Math.max(30, tp.y + dw.y * 900), tp.z + dw.z * 900); sun.target.position.copy(tp); sun.target.updateMatrixWorld();
    sun.color.setRGB(1, .55 + .35 * Math.max(0, Math.min(1, s.alt / 8)), .32 + .4 * Math.max(0, Math.min(1, s.alt / 8)));
    sun.intensity = below ? 0 : Math.min(1.25, .35 + s.alt * .12);
    hemi.color.setRGB(.95 - .5 * f, .72 - .4 * f, .75 - .25 * f); hemi.groundColor.setRGB(.35 - .2 * f, .28 - .16 * f, .3 - .15 * f); hemi.intensity = .6 - .35 * f;
    const ln = Math.max(0, Math.min(1, (-s.alt + .5) / 5));   /* 日落後逐漸點燈 */
    nightMats.forEach(m => m.emissiveIntensity = .75 * ln); M.gold.emissiveIntensity = .8 * ln; TNL.visible = ln > .35; lamps.visible = ln > .2; if (typeof NL !== 'undefined') NL.visible = ln > .35;
    R.toneMappingExposure = 1 + .15 * ln;
    /* 水面：晚霞與太陽的倒影由 js/river.js 算，這裡只留水本身的暗色 */
    M.water.color.setRGB(.09 - .04 * f, .1 - .05 * f, .13 - .05 * f);
    if (typeof markShadow === 'function') markShadow(true, false); R.shadowMap.needsUpdate = true;
    ui();
  }
  function enter(x) {
    if (st.x && !x) exit();
    if (st.on) { apply(); return }
    saved = { bg: S.background, fog: S.fog.color.clone(), vb: view.style.background, sp: sun.position.clone(), sc: sun.color.clone(), si: sun.intensity, st: sun.target.position.clone(),
      hc: hemi.color.clone(), hg: hemi.groundColor.clone(), hi: hemi.intensity, ex: R.toneMappingExposure, ni: nightMats.map(m => m.emissiveIntensity), gi: M.gold.emissiveIntensity,
      tn: TNL.visible, lv: lamps.visible, nl: typeof NL !== 'undefined' ? NL.visible : null, w: M.water.color.clone() };
    NP.hold(true);
    st.on = true; if (!st.x) { document.body.classList.add('sunset'); document.getElementById('sunp').hidden = false } apply(); watch();
  }
  /* 其他建案頂樓（js/find.js 的「夕陽與河、橋」）：只換天空與光線，不開夕陽面板；離開時還原原本選的日期 */
  function ext(m, d, off) { if (st.on && !st.x) exit(); const old = st.x || { m: st.m, d: st.d, off: st.off }; Object.assign(st, { m, d, off }); if (st.on) { apply(); return } st.x = old; enter(true) }
  function exit() {
    if (!st.on) return; st.on = false; if (st.x) { Object.assign(st, st.x); st.x = null } NP.hold(false); cancelAnimationFrame(raf); document.body.classList.remove('sunset'); document.getElementById('sunp').hidden = true;
    if (sky) sky.visible = false;
    const s = saved; S.background = s.bg; S.fog.color.copy(s.fog); view.style.background = s.vb; sun.position.copy(s.sp); sun.color.copy(s.sc); sun.intensity = s.si; sun.target.position.copy(s.st); sun.target.updateMatrixWorld();
    hemi.color.copy(s.hc); hemi.groundColor.copy(s.hg); hemi.intensity = s.hi; R.toneMappingExposure = s.ex; nightMats.forEach((m, i) => m.emissiveIntensity = s.ni[i]); M.gold.emissiveIntensity = s.gi;
    TNL.visible = s.tn; lamps.visible = s.lv; if (s.nl != null) NL.visible = s.nl;
    M.water.color.copy(s.w);
    if (typeof markShadow === 'function') markShadow(true, false); R.shadowMap.needsUpdate = true;
  }
  /* 天空球跟著鏡頭；離開這個視角就還原 */
  function watch() { cancelAnimationFrame(raf); const f = () => { if (!st.on) return; if (st.x ? curK !== 'bld' || FIND.state.view !== 'sr' : curK !== 'sunset') { exit(); return } if (sky) sky.position.copy(cam.position); raf = requestAnimationFrame(f) }; raf = requestAnimationFrame(f) }

  function ui() {
    const p = document.getElementById('sunp'); if (!p) return; const { ss, t, s, s0 } = info();
    p.querySelectorAll('[data-sp]').forEach(b => b.classList.toggle('on', +b.dataset.m === st.m && +b.dataset.d === st.d));
    p.querySelectorAll('[data-spot]').forEach(b => b.classList.toggle('on', b.dataset.spot === st.spot));
    const ms = document.getElementById('sun-m'); if (ms) ms.value = st.m; const tr = document.getElementById('sun-t'); if (tr) tr.value = st.off;
    const pr = PRESETS.find(q => q.m === st.m && q.d === st.d), nb = near(s0.az);
    document.getElementById('sun-info').innerHTML = `<b>${st.m}/${st.d} 日落 ${hm(ss)}</b>・方位 ${Math.round(s0.az)}°（${s0.az < 258 ? '西南' : s0.az < 282 ? '正西' : '西北'}）<br>畫面時間 ${hm(t)}・太陽高度 ${s.alt.toFixed(1)}°${s.alt < -.8 ? '（已落下，藍調時刻約到日落後 25 分）' : ''}` +
      (pr ? `<br>${pr.why}` : '') + (nb.length ? `<br>${nb.join('、')}` : '') +
      `<br><small>站位：${st.spot === 'wing' ? '側翼屋頂平台（官方圖確定可到）' : '前側屋頂平台（新版公設圖未標用途，可否上去待確認）'}。天空顏色與雲為示意，太陽方位、高度、時刻為計算值。</small>`;
  }
  function go2() { V.sunset = pose(); go('sunset') }
  /* UI */
  {
    const p = document.getElementById('sunp'); if (p) {
      p.querySelector('#sun-pre').innerHTML = PRESETS.map(q => `<button data-sp data-m="${q.m}" data-d="${q.d}">${q.lab} ${hm(sunsetMin(q.m, q.d))}</button>`).join('');
      p.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.sp != null) { st.m = +b.dataset.m; st.d = +b.dataset.d; save(); go2(); apply() }
        else if (b.dataset.spot) { st.spot = b.dataset.spot; save(); go2(); apply() }
        else if (b.id === 'sun-hq') { const h = document.getElementById('v-hq'); if (h) h.click() }
        else if (b.id === 'sun-x') { exit(); go('roof') }
        else if (b.id === 'sun-min') { p.classList.toggle('min'); b.textContent = p.classList.contains('min') ? '▴' : '▾' }
      });
      p.querySelector('#sun-m').addEventListener('change', e => { st.m = +e.target.value; st.d = 15; save(); go2(); apply() });
      p.querySelector('#sun-t').addEventListener('input', e => { st.off = +e.target.value; save(); apply() });
    }
    const vb = document.getElementById('v-sunset');
    if (vb) vb.addEventListener('click', () => { if (st.x) exit(); go2(); enter() });
  }
  return { solar, sunsetMin, enter, exit, ext, apply, get state() { return st } };
})();
