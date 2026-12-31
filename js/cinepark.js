/* ---------- 臺北市電影主題公園（萬華區康定路 19 號，武昌街二段與康定路口）園內的牆 ----------
   事實：公園是原臺北市煤氣公司廠區；園內牆面開放合法創作（TVBS 2012/12/18、鏡週刊 2024/11/7），位置在武昌街與康定路口（新頭殼 2019/11/27）。
   公園範圍沿用 data/parks.js。推估：牆的確切位置、長 18 m、高 3.6 m；牆上的圖是這個模型自己畫的，不是現場任何一件作品。
   看 2009 年以前的年份時收起來（2009 年起有團體進駐推動街頭藝術） */
const CPK = (() => {
  /* 沿公園北緣：起點、往東的方向、往武昌街的方向 */
  const A = [2678.5, -1244.2], U = [.971, .241], N = [.241, -.971], L = 18, H = 3.6, Y = .58, at = (u, v) => [A[0] + U[0] * u + N[0] * v, A[1] + U[1] * u + N[1] * v], MID = at(12.5, -2.6);
  /* 筆畫：x, y 交錯 */
  const BIG = [[[0, 0, 150, 300], [150, 0, 0, 300]], [[60, 0, 60, 300]], [[0, 300, 20, 0, 110, 170, 200, 0, 220, 300]], [[150, 0, 0, 0, 0, 300, 150, 300], [0, 150, 125, 150]], [[0, 300, 0, 0, 165, 300, 165, 0]]], BX = [0, 185, 345, 625, 830];
  const FIN = [[72,12,56,2,31,8,20,28,39,46,60,60,52,86,26,98,3,84],[70,72,101,66,104,48,87,44,71,62,72,88,87,95,107,84],[151,54,135,44,116,62,115,90,131,93,146,74,153,50,146,82,157,94],[167,48,162,96,169,66,187,46,199,56,192,96],[220,6,263,2,248,46,229,102],[270,10,313,6,298,50,279,106],[320,5,363,1,348,45,329,101],[370,11,413,7,398,51,379,107],[420,7,463,3,448,47,429,103]];
  const P = Path2D, line = q => { const p = new P(); p.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) p.lineTo(q[i], q[i + 1]); return p };
  const soft = q => { const p = new P(), n = q.length; p.moveTo(q[0], q[1]); for (let i = 2; i < n - 2; i += 2) p.quadraticCurveTo(q[i], q[i + 1], (q[i] + q[i + 2]) / 2, (q[i + 1] + q[i + 3]) / 2); p.lineTo(q[n - 2], q[n - 1]); return p };

  /* 牆面 2560×512，1 m＝142 px */
  function paint(g, W, HH) {
    g.scale(W / 2560, HH / 512); let sd = 23; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647, TAU = 6.2832;
    const mist = (x, y, r, c, a = .5) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1 };
    const spit = (x, y, r, c, n) => { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = rn() * TAU, d = r * Math.sqrt(rn()); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, .8 + rn() * 2.6, 0, TAU); g.fill() } };
    const drip = (x, y, l, c, w = 6) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + l); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(x, y + l, w * .75, 0, TAU); g.fill() };
    g.lineJoin = 'round'; g.lineCap = 'round';
    /* 底：水泥牆，噴成夜空到夕陽的漸層，邊緣不齊 */
    g.fillStyle = '#a7a59e'; g.fillRect(0, 0, 2560, 512); for (let i = 0; i < 500; i++) { g.fillStyle = rn() < .5 ? '#99978f' : '#b3b1aa'; g.globalAlpha = .4; g.fillRect(rn() * 2560, rn() * 512, 3 + rn() * 26, 2 + rn() * 5) } g.globalAlpha = 1;
    { const q = g.createLinearGradient(0, 20, 0, 500); [[0, '#1b1f5e'], [.38, '#6a2a94'], [.68, '#e8417c'], [1, '#ffab3d']].forEach(([t, c]) => q.addColorStop(t, c)); g.fillStyle = q; g.beginPath(); g.moveTo(24, 512); for (let x = 24; x <= 2536; x += 40) g.lineTo(x, 22 + rn() * 16); g.lineTo(2536, 512); g.fill() }
    for (let i = 0; i < 26; i++) mist(rn() * 2560, 60 + rn() * 400, 90 + rn() * 170, ['#29d3e6', '#ff5fa2', '#ffd23f', '#7a3cff'][i % 4], .3);
    for (let i = 0; i < 90; i++) { g.fillStyle = '#ffffff'; g.globalAlpha = .4 + rn() * .6; g.beginPath(); g.arc(40 + rn() * 2480, 34 + rn() * 170, 1 + rn() * 2.4, 0, TAU); g.fill() } g.globalAlpha = 1;
    /* 樓影與煤氣廠煙囪 */
    g.fillStyle = '#1a1440'; for (let x = 24; x < 2530;) { const w = 34 + rn() * 70, h = 70 + rn() * 130; g.fillRect(x, 512 - h, w, h); g.fillStyle = '#ffd86b'; for (let a = x + 9; a < x + w - 10; a += 15) for (let b = 512 - h + 12; b < 490; b += 20) if (rn() < .34) g.fillRect(a, b, 6, 8); g.fillStyle = '#1a1440'; x += w + 3 }
    for (const [x, h] of [[400, 330], [462, 290]]) { g.beginPath(); g.moveTo(x - 20, 512); g.lineTo(x - 12, 512 - h); g.lineTo(x + 12, 512 - h); g.lineTo(x + 20, 512); g.fill(); g.fillStyle = '#ff5a4e'; g.fillRect(x - 14, 512 - h + 16, 28, 14); g.fillStyle = '#1a1440'; for (let k = 0; k < 5; k++) mist(x + 14 + k * 20, 512 - h - 14 - k * 20, 26 + k * 9, '#f3e9ff', .5) }
    /* 膠卷：橫過整面牆的一條波浪 */
    { const f = x => 408 + Math.sin(x / 210) * 34, run = (d, w, c, da) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.setLineDash(da || []); g.beginPath(); for (let x = 24; x <= 2536; x += 12) x === 24 ? g.moveTo(x, f(x) + d) : g.lineTo(x, f(x) + d); g.stroke(); g.setLineDash([]) }; run(0, 96, '#0d0c16'); run(0, 54, '#2ec4c9', [74, 10]); run(-38, 9, '#f4f0e4', [13, 13]); run(38, 9, '#f4f0e4', [13, 13]); g.lineCap = 'round' }
    /* 大字：立體邊、粗外框、漸層、反光 */
    {
      const S = (w, c, dx = 0, dy = 0) => { g.strokeStyle = c; g.lineWidth = w; BIG.forEach((s, i) => { g.save(); g.translate(500 + BX[i] * 1.04 + dx, 100 + [6, -14, 8, -8, 10][i] + dy); g.rotate([-.05, .03, -.02, .04, -.03][i]); g.lineJoin = 'miter'; g.lineCap = 'square'; s.forEach(q => g.stroke(line(q))); g.restore() }) };
      S(120, '#ffffff'); for (let k = 26; k >= 0; k -= 2) S(92, k > 20 ? '#0b0a18' : '#3b1080', k, k); S(92, '#0b0a18');
      const q = g.createLinearGradient(0, -30, 0, 330); [[0, '#eaff5a'], [.42, '#3df0a2'], [.72, '#18b9f2'], [1, '#3557ff']].forEach(([t, c]) => q.addColorStop(t, c)); S(68, q); g.globalAlpha = .9; S(7, '#ffffff', -19, -19); g.globalAlpha = 1;
      for (let i = 0; i < 9; i++) drip(510 + rn() * 1030, 428 + rn() * 14, 16 + rn() * 44, i % 2 ? '#0b0a18' : '#3557ff', 5); for (const [x, y] of [[516, 84], [1000, 76], [1546, 92]]) { g.fillStyle = '#ffffff'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8, r = k % 2 ? 7 : 40; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) } g.fill(); mist(x, y, 60, '#ffffff', .5) }
    }
    /* 左邊：放映機角色 */
    {
      g.save(); g.translate(22, 128); g.scale(.74, .74);
      const O = '#0b0a18', sh = (p, c, w = 11) => { g.fillStyle = c; g.fill(p); g.strokeStyle = O; g.lineWidth = w; g.stroke(p) }, circ = (x, y, r) => { const p = new P(); p.arc(x, y, r, 0, TAU); return p }, bx = (x, y, w, h) => { const p = new P(); p.rect(x, y, w, h); return p };
      const beam = g.createLinearGradient(430, 0, 800, 0); beam.addColorStop(0, '#fff6b8d0'); beam.addColorStop(1, '#fff6b800'); g.fillStyle = beam; g.beginPath(); g.moveTo(446, 268); g.lineTo(800, 130); g.lineTo(800, 420); g.lineTo(446, 312); g.fill();
      g.strokeStyle = O; g.lineWidth = 34; for (const q of [[220, 390, 196, 470, 158, 478], [320, 390, 346, 470, 386, 478], [150, 300, 96, 330, 92, 236]]) g.stroke(line(q)); g.strokeStyle = '#ff7a2f'; g.lineWidth = 14; for (const q of [[220, 390, 196, 470, 158, 478], [320, 390, 346, 470, 386, 478], [150, 300, 96, 330, 92, 236]]) g.stroke(line(q));
      sh(bx(70, 140, 44, 88), '#e8e8ee'); sh(bx(80, 118, 24, 20), '#ff3d6e'); mist(92, 84, 52, '#ff3d6e', .8); spit(92, 74, 50, '#ff3d6e', 40);
      sh(bx(150, 210, 236, 186), '#ff7a2f', 13); sh(bx(386, 256, 56, 68), '#ffd23f', 13); g.fillStyle = '#ffb06a'; g.fillRect(164, 222, 206, 16);
      for (const [x, r, e] of [[206, 84, 12], [342, 72, 10]]) { sh(circ(x, 142, r), '#f5f1e6', 13); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + .3; g.fillStyle = '#29d3e6'; g.beginPath(); g.arc(x + Math.cos(a) * r * .68, 142 + Math.sin(a) * r * .68, r * .17, 0, TAU); g.fill() } sh(circ(x + e, 146, r * .34), O, 1); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + e + 8, 136, r * .12, 0, TAU); g.fill() }
      g.strokeStyle = O; g.lineWidth = 12; g.stroke(soft([196, 300, 230, 358, 300, 358, 340, 296])); g.fillStyle = '#ffffff'; g.fillRect(246, 330, 24, 20); g.fillRect(274, 330, 24, 20); g.lineWidth = 5; g.strokeRect(246, 330, 24, 20); g.strokeRect(274, 330, 24, 20); g.restore()
    }
    /* 收尾的線條 */
    { const p = FIN.map((q, i) => i < 4 ? soft(q) : line(q)); g.save(); g.translate(1978, 178); g.rotate(-.06); g.scale(1.08, 1.4); mist(215, 60, 270, '#140a3a', .95); mist(215, 60, 200, '#140a3a', .8); for (const [w, c] of [[20, '#0b0a18'], [9, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; p.forEach(q => g.stroke(q)); g.stroke(soft([20, 128, 160, 116, 300, 122, 440, 112, 380, 134, 300, 138])) } g.restore(); spit(2230, 250, 270, '#ffffff', 46) }
    /* 中右的圖案 */
    {
      const O = '#0b0a18', X = 1782, Y0 = 186, poly = (q, c, w = 11) => { const p = line(q); p.closePath(); g.fillStyle = c; g.fill(p); if (w) { g.strokeStyle = O; g.lineWidth = w; g.stroke(p) } };
      mist(X, Y0, 270, '#ffb03a', .95); const ray = []; for (let k = 0; k < 32; k++) { const a = k * TAU / 32 - .1, d = k % 2 ? 128 : k % 4 ? 160 : 182; ray.push(X + Math.cos(a) * d, Y0 + Math.sin(a) * d * .96) }
      poly(ray, '#ff7a1f', 24); g.strokeStyle = '#ffffff'; g.lineWidth = 6; { const p = line(ray); p.closePath(); g.stroke(p) }
      const q = g.createRadialGradient(X - 36, Y0 - 42, 8, X, Y0, 122); q.addColorStop(0, '#fffbd0'); q.addColorStop(.5, '#ffd92e'); q.addColorStop(1, '#ff9a1a'); g.fillStyle = q; g.beginPath(); g.arc(X, Y0, 116, 0, TAU); g.fill(); g.strokeStyle = O; g.lineWidth = 12; g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 11; g.beginPath(); g.arc(X, Y0, 92, 3.5, 4.5); g.stroke(); spit(X, Y0, 235, '#ffd92e', 60);
      g.strokeStyle = '#ffffff'; g.lineWidth = 34; { const p = line([1686, 494, 1686, 372, 1658, 372, 1782, 268, 1906, 372, 1878, 372, 1878, 494]); p.closePath(); g.stroke(p) }
      poly([1836, 350, 1836, 280, 1868, 280, 1868, 350], '#a8432f'); poly([1690, 366, 1874, 366, 1874, 494, 1690, 494], '#fff0cf', 13); poly([1690, 366, 1874, 366, 1874, 384, 1690, 384], '#e0b98a', 0); poly([1660, 372, 1782, 270, 1904, 372], '#ff3d5e', 13); g.strokeStyle = '#ffb3c0'; g.lineWidth = 8; g.stroke(line([1704, 352, 1780, 289]));
      poly([1712, 404, 1766, 404, 1766, 452, 1712, 452], '#ffe14a', 9); g.stroke(line([1739, 404, 1739, 452])); g.stroke(line([1712, 428, 1766, 428])); poly([1800, 402, 1850, 402, 1850, 494, 1800, 494], '#18a7c9', 9); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(1838, 452, 5, 0, TAU); g.fill(); drip(1720, 500, 6, O, 5)
    }
    /* 牆腳的髒污 */
    { const q = g.createLinearGradient(0, 470, 0, 512); q.addColorStop(0, '#3a383400'); q.addColorStop(1, '#3a3834b0'); g.fillStyle = q; g.fillRect(0, 470, 2560, 42) }
  }

  const yearNow = () => { if (typeof TL !== 'undefined' && TL.on && TL.G) { const e = TL.st.e; return e > 3.99 && e < 4.01 ? 9999 : TL.G.year(e) } return typeof YRS !== 'undefined' && YRS.st && YRS.st.Y != null ? YRS.st.Y : 9999 };
  function build() {
    const G = new T.Group(), mt = (c, k = .42) => { const m = new T.MeshStandardMaterial({ color: c, roughness: .95 }); dimN(m, k); return m }, ry = Math.atan2(N[0], N[1]);
    const box = (u, v, y, l, h, d, m) => { const o = new T.Mesh(new T.BoxGeometry(l, h, d), m), [x, z] = at(u, v); o.position.set(x, y + h / 2, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; G.add(o) };
    const cc = mt(0xa7a59e), dk = mt(0x3b3e42), pv = mt(0xb9b4aa);
    box(12.5, .2, .03, 21, Y - .03, 5.2, pv);                     /* 牆前的鋪面 */
    box(12.5, -2.6, .03, L, Y + H - .03, .28, cc); box(12.5, -2.6, Y + H, L + .24, .12, .44, dk);   /* 牆與壓頂 */
    const m = new T.MeshStandardMaterial({ color: 0xb8b8b8, roughness: .85 }), face = new T.Mesh(new T.PlaneGeometry(L - .1, H - .04), m), [fx, fz] = at(12.5, -2.44); face.position.set(fx, Y + H / 2, fz); face.rotation.y = ry; face.receiveShadow = true; G.add(face);
    const lp = new T.MeshStandardMaterial({ color: 0xf4ead0, emissive: 0xffe2a8, emissiveIntensity: 0 }); nightMats.push(lp);   /* 牆頂的照明 */
    for (const u of [5.6, 10.2, 14.8, 19.4]) { box(u, -2.15, Y + H + .12, .06, .06, .9, dk); box(u, -1.68, Y + H + .02, .5, .1, .16, lp) }
    G.visible = false; S.add(G);
    let ink = false, e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(v) { e = v || 0; m.emissiveIntensity = Math.min(1, e) * .55 } });
    const tick = () => {
      const on = yearNow() >= 2009 && Math.hypot(cam.position.x - MID[0], cam.position.z - MID[1]) < 1500; if (G.visible !== on) G.visible = on;
      if (on && !ink) { ink = true; const k = LITE ? 2 : 1, t = cv(2560 / k, 512 / k, paint); t.encoding = T.sRGBEncoding; t.anisotropy = 8; m.map = m.emissiveMap = t; m.color.set(0xffffff); m.emissive.set(0xffffff); m.emissiveIntensity = Math.min(1, e) * .55; m.needsUpdate = true }
    };
    CPK.tick = tick; return { tick }
  }
  return { build }
})();
