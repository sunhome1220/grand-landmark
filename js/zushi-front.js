/* ---------- 艋舺清水巖祖師廟：三川殿正面與廟埕細節 ----------
   Sean 2026/12/30 傳兩張夜景實景照：「祖師廟加些細節　有燈籠　夜間是關上門的　夜景供參」。
   照片可見：六盞圓燈籠、三道紅底門神大門、八角窗、龍柱、「清水巖」直匾、紅色鐵柵門（尖頂鍍金）、兩座掛籤架、石階、
   燕尾脊上的雙龍與人物剪黏、北側護龍的燕子磚牆與木門、廟埕花崗石柱配紅鐵管欄杆、路燈。
   日間柵門與大門打開、夜間關上；白天打開的樣子、門神圖案、尺寸是示意。 */
const ZSF = (() => {
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t };
  const SF = '"Noto Serif TC","Songti TC","PMingLiU",serif', W0 = 15.2, H0 = 3.6;

  /* 正面牆：木雕、石堵、八角窗、對聯與三道門；shut＝門關著（門神），否則看得到殿內 */
  const wall = shut => cv(2048, 512, (g, W, H) => {
    const S = W / W0, X = u => W / 2 - u * S, Y = y => H - y * H / H0;   /* u 向北＝畫面左 */
    const R = (u0, u1, y0, y1, c) => { g.fillStyle = c; g.fillRect(X(u1), Y(y1), (u1 - u0) * S, (y1 - y0) * H / H0) };
    R(-W0 / 2, W0 / 2, 0, H0, '#6b5a45'); R(-W0 / 2, W0 / 2, 0, .75, '#77736b'); R(-W0 / 2, W0 / 2, .7, .78, '#4a453d');
    R(-W0 / 2, W0 / 2, 2.85, H0, '#4b3222');
    for (let i = 0; i < 76; i++) { const u = -W0 / 2 + (i + .5) * .2; R(u - .07, u + .07, 3.02, 3.02 + (i % 2 ? .2 : .13), '#b8893c'); R(u - .05, u + .05, 3.32, 3.48, i % 3 ? '#8b5a2b' : '#3f6f66') } R(-W0 / 2, W0 / 2, 2.88, 2.95, '#c79a4a'); R(-W0 / 2, W0 / 2, 3.25, 3.29, '#a8783a');
    const guard = (u, w, y0, y1, dir) => {   /* 門神：示意 */
      const cx = X(u), s = (y1 - y0) * H / H0, y = Y(y0), k = w * S / 2; g.save(); g.translate(cx, y); g.scale(dir, 1);
      g.fillStyle = '#c99a3f'; g.beginPath(); g.moveTo(-k * .72, 0); g.quadraticCurveTo(-k * .9, -s * .4, -k * .42, -s * .66); g.lineTo(k * .42, -s * .66); g.quadraticCurveTo(k * .9, -s * .4, k * .72, 0); g.fill();
      g.fillStyle = '#2e5b52'; g.beginPath(); g.moveTo(-k * .4, 0); g.lineTo(-k * .3, -s * .56); g.lineTo(k * .3, -s * .56); g.lineTo(k * .4, 0); g.fill(); g.fillStyle = '#a5321f'; g.fillRect(-k * .4, -s * .36, k * .8, s * .05); g.fillStyle = '#e5c878'; for (let i = 0; i < 4; i++) g.fillRect(-k * .28, -s * (.08 + i * .07), k * .56, 3);
      g.fillStyle = '#d9b08a'; g.beginPath(); g.ellipse(0, -s * .73, k * .2, s * .07, 0, 0, 7); g.fill(); g.fillStyle = '#1d1613'; g.beginPath(); g.moveTo(-k * .16, -s * .7); g.lineTo(0, -s * .56); g.lineTo(k * .16, -s * .7); g.fill();
      g.fillStyle = '#d7a945'; g.beginPath(); g.moveTo(-k * .34, -s * .77); g.lineTo(0, -s * .95); g.lineTo(k * .34, -s * .77); g.fill(); g.strokeStyle = '#d9c07a'; g.lineWidth = 5; g.beginPath(); g.moveTo(k * .78, -s * .04); g.lineTo(k * .62, -s * .92); g.stroke(); g.restore() };
    const door = (u, w, h) => {
      R(u - w / 2 - .13, u + w / 2 + .13, .05, h + .12, '#3c2a1e');
      if (shut) { R(u - w / 2, u + w / 2, .12, h, '#a72a1c'); for (const s of [-1, 1]) guard(u + s * w / 4, w / 2 * .92, .16, h - .06, s); R(u - .015, u + .015, .12, h, '#4d120c'); for (const s of [-1, 1]) { g.fillStyle = '#e0b75a'; g.beginPath(); g.arc(X(u + s * .12), Y(1.25), 6, 0, 7); g.fill() } }
      else { R(u - w / 2, u + w / 2, .12, h, '#1d120c'); const gr = g.createRadialGradient(X(u), Y(1.3), 4, X(u), Y(1.3), w * S * .6); gr.addColorStop(0, 'rgba(255,186,92,.8)'); gr.addColorStop(1, 'rgba(120,50,15,0)'); g.fillStyle = gr; g.fillRect(X(u + w / 2), Y(h), w * S, (h - .12) * H / H0); R(u - w * .2, u + w * .2, .5, .95, '#7e2418'); R(u - w * .14, u + w * .14, .95, 1.6, '#c4913d'); for (const s of [-1, 1]) R(u + s * w / 2 - (s > 0 ? .14 : 0), u + s * w / 2 + (s > 0 ? 0 : .14), .12, h, '#8a2418') } };
    door(0, 2.3, 2.62); door(4.75, 1.65, 2.5); door(-4.75, 1.65, 2.5);
    for (const u of [2.45, -2.45]) { R(u - .72, u + .72, .85, 2.6, '#82786a'); g.fillStyle = '#1d1a16'; const p = (r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; g.lineTo(X(u) + Math.cos(a) * r * S, Y(1.75) + Math.sin(a) * r * H / H0) } g.fill() }; p(.62, '#c4a05a'); p(.54, '#1f1b17'); g.strokeStyle = '#a99467'; g.lineWidth = 5; for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + i * .5; g.beginPath(); g.arc(X(u) + Math.cos(a) * .27 * S, Y(1.75) + Math.sin(a) * .27 * H / H0, (.1 + i * .05) * S, 0, 7); g.stroke() } }
    for (const u of [1.45, -1.45, 3.55, -3.55, 6, -6]) { R(u - .13, u + .13, .78, 2.8, '#51402f'); g.fillStyle = '#d6ab52'; for (let k = 0; k < 7; k++) { const y = Y(2.62 - k * .26); g.fillRect(X(u) - 9, y - 10, 18, 4); g.fillRect(X(u) - 2, y - 14, 4, 24); g.fillRect(X(u) - 8, y + 3, 16, 4) } }
    for (const u of [6.85, -6.85]) { R(u - .62, u + .62, .85, 2.7, '#a5563a'); R(u - .5, u + .5, .97, 2.56, '#d9c9a6'); R(u - .44, u + .44, 1.03, 2.5, '#3b4a40'); g.fillStyle = '#b06a4a'; g.beginPath(); g.ellipse(X(u), Y(1.6), 26, 62, 0, 0, 7); g.fill(); g.fillStyle = '#d8a883'; g.beginPath(); g.arc(X(u), Y(2.15), 12, 0, 7); g.fill() }
  });
  /* 燕子磚：磚紅底、白灰縫，中間黑石門框與木門 */
  const brick = () => cv(1024, 440, (g, W, H) => {
    g.fillStyle = '#8c4a30'; g.fillRect(0, 0, W, H); let n = 7; const r = () => (n = n * 16807 % 2147483647) / 2147483647;
    for (let y = 60, i = 0; y < H - 60; y += 30, i++) for (let x = -(i % 2) * 34; x < W; x += 68) { const l = 40 + r() * 34; g.fillStyle = 'rgb(' + [120 + r() * 34, 62 + r() * 18, 40 + r() * 12].map(Math.round) + ')'; g.fillRect(x, y, 66, 28); g.strokeStyle = 'rgba(232,205,176,.72)'; g.lineWidth = 2.4; g.strokeRect(x + 1, y + 1, l, 28) }
    g.fillStyle = '#e0d8c8'; g.fillRect(0, 0, W, 22); g.fillStyle = '#4d2f22'; for (let x = 0; x < W; x += 9) g.fillRect(x, 24, 5, 26); g.fillStyle = '#5a5751'; g.fillRect(0, H - 60, W, 60);
    g.fillStyle = '#3f3d3a'; g.fillRect(560, 84, 236, H - 84); g.fillStyle = '#7d3321'; g.fillRect(590, 112, 176, H - 124); g.fillStyle = '#5f2517'; g.fillRect(676, 112, 4, H - 124);
  });
  const lan = t => cv(512, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#e79a34'); gr.addColorStop(.5, '#ffdf7a'); gr.addColorStop(1, '#e58f2e'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(150,80,20,.35)'; g.lineWidth = 2; for (let y = 8; y < H; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke() } g.fillStyle = '#c01f17'; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = t.length, s = n > 3 ? 38 : 48; g.font = '900 ' + s + 'px ' + SF; for (const x of [128, 384]) [...t].forEach((c, i) => g.fillText(c, x, H / 2 + (i - (n - 1) / 2) * s * .98)) });
  const plaque = () => cv(128, 256, (g, W, H) => { g.fillStyle = '#c0923e'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a1a12'; g.fillRect(16, 16, W - 32, H - 32); g.fillStyle = '#e2b958'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 62px ' + SF; ['清', '水', '巖'].forEach((c, i) => g.fillText(c, W / 2, 62 + i * 66)) });

  function build(ll, az, now) {
    const C = TPELM.C, K = TPELM.kit(...ll, az), NR = TPELM.kit(...ll, az), G = new T.Group(), day = new T.Group(), shut = new T.Group(); shut.visible = false; S.add(G); G.add(day, shut);
    const ST = C('#8f8a80'), S2 = C('#6d6a63'), RI = C('#8e3a24'), GO = C('#d0a044'), WH = C('#e8e4da'), DK = C('#34373a'), DS = C('#4e5552'), DS2 = C('#717a74'), WD = C('#5a2f22'), BR = C('#8c4a30');
    const lit = (map, k, extra) => { const m = new T.MeshStandardMaterial(Object.assign({ map, roughness: .8, emissive: 0xffc27a, emissiveMap: map, emissiveIntensity: 0 }, extra)); let e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(v) { e = v; m.emissiveIntensity = v * k } }); return m };
    /* 平面貼圖：正面朝廟口（−v） */
    const panel = (P, u, v, y, w, h, m) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), m), p = K.W(u, y + h / 2, v), a = K.W(u, y + h / 2, v - 1); q.position.set(...p); q.rotation.y = Math.atan2(a[0] - p[0], a[2] - p[2]); q.receiveShadow = true; P.add(q); return q };
    panel(day, 0, -15.01, .75, W0, H0, lit(wall(false), .95)); panel(shut, 0, -15.01, .75, W0, H0, lit(wall(true), .95));

    /* 台基、石階（中間與南側） */
    K.box(0, -16.1, .3, 15.7, 2.6, .45, ST); K.box(0, -17.38, .3, 15.8, .1, .4, S2);
    for (const [u, w] of [[0, 2.7], [-5.9, 1.7], [5.9, 1.7]]) { for (let i = 0; i < 3; i++) K.box(u, -17.6 - i * .34, .3, w, .36, .36 - i * .12, ST); for (const s of [-1, 1]) K.box(u + s * (w / 2 + .14), -17.9, .3, .28, 1.1, .3, S2) }
    /* 兩側牆頭（墀頭）與龍柱 */
    for (const s of [-1, 1]) { K.box(s * 7.72, -16, .3, .46, 2.6, 3.1, BR); K.box(s * 7.72, -16.05, 3.4, .56, 2.75, .28, WH); K.box(s * 7.72, -16.15, 3.68, .62, 2.95, .3, C('#9fb0ac')); K.box(s * 7.72, -16.2, 3.98, .68, 3.1, .3, WH) }
    for (const s of [-1, 1]) {
      const u = s * 2.95, v = -16.45, ring = (r, y, n = 10) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return [u + Math.cos(a) * r, y, v + Math.sin(a) * r] });
      K.loft([ring(.4, .75), ring(.42, .95), ring(.3, 1.05), ring(.24, 1.1), ring(.24, 3.9), ring(.36, 4.05), ring(.36, 4.25)], DS, true);
      for (let i = 0; i < 46; i++) { const t = i / 45, a = t * Math.PI * 5.2 * s, y = 1.2 + t * 2.5, r = .3 + Math.sin(t * 20) * .03, w = .2 - Math.abs(t - .5) * .1; K.box(u + Math.cos(a) * r, v + Math.sin(a) * r, y, w, w, .13, i % 3 ? DS2 : DS) }
      K.box(u, v - .36, 1.35, .3, .3, .26, DS2); K.box(u, v - .54, 1.36, .16, .2, .12, DS2); for (const d of [-.1, .1]) K.box(u + d, v - .4, 1.6, .05, .05, .16, DS2);
    }
    /* 前簷木構：枋、吊筒、金色雀替 */
    K.box(0, -16.45, 4.02, 15.2, .28, .3, WD); K.box(0, -16.6, 4.1, 15.2, .06, .1, C('#4c7f86')); K.box(0, -16.7, 4.32, 15.4, .5, .16, GO);
    for (const u of [-7.1, -2.95, 2.95, 7.1]) for (const d of [-1, 1]) for (const [q, h] of [[.34, .34], [.62, .24], [.9, .14]]) if (Math.abs(u + d * q) < 7.4) K.box(u + d * q, -16.45, 4.02 - h, .28, .16, h, GO);
    for (const u of [-5, -1.3, 1.3, 5]) { K.box(u, -16.85, 3.92, .2, .2, .4, GO); K.box(u, -16.85, 3.84, .28, .28, .1, C('#8f5f1f')) }
    { const m = lit(plaque(), .8); const b = new T.Mesh(new T.BoxGeometry(.62, 1.02, .1), m), p = K.W(0, 3.62, -15.3), a = K.W(0, 3.62, -16.3); b.position.set(...p); b.rotation.order = 'YXZ'; b.rotation.y = Math.atan2(a[0] - p[0], a[2] - p[2]); b.rotation.x = .16; G.add(b) }

    /* 六盞燈籠 */
    { const geo = new T.SphereGeometry(.34, 18, 12), M = ['清水祖師', '祖師廟', '清水巖'].map(t => { const map = lan(t), m = new T.MeshStandardMaterial({ map, roughness: .7, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0 }); nightMats.push({ get emissiveIntensity() { return m.emissiveIntensity / 1.25 }, set emissiveIntensity(v) { m.emissiveIntensity = v * 1.25 } }); return m });
      const f0 = K.W(0, 0, 0), f1 = K.W(0, 0, -1), th = Math.atan2(f1[0] - f0[0], f1[2] - f0[2]);
      [6.6, 3.85, 1.55, -1.55, -3.85, -6.6].forEach((u, i) => { const q = new T.Mesh(geo, M[[0, 0, 1, 2, 1, 2][i]]), v = -15.95; q.position.set(...K.W(u, 3.2, v)); q.scale.set(1, 1.1, 1); q.rotation.y = th; q.castShadow = true; G.add(q); K.box(u, v, 3.54, .2, .2, .06, WD); K.box(u, v, 2.8, .2, .2, .06, RI); K.box(u, v, 3.6, .03, .03, .5, DK) }) }

    /* 紅鐵柵：固定段＋三道拱門；白天門扇向內開，夜間關上 */
    const V = -17.05, Y0 = .75, bar = (Q, u, h, c = RI) => { Q.box(u, V, Y0, .035, .035, h, c) }, fin = (Q, u, y) => { Q.box(u, V, y, .06, .06, .1, GO); Q.box(u, V, y + .1, .035, .035, .1, GO) };
    const gates = [[0, 2.5], [5.9, 1.7], [-5.9, 1.7]], inG = u => gates.some(([c, w]) => Math.abs(u - c) < w / 2 + .02);
    for (let u = -7.4; u <= 7.41; u += .155) if (!inG(u)) { bar(K, u, 1.85); fin(K, u, Y0 + 1.95) }
    for (const [a, b] of [[-7.45, -6.75], [-5.05, -1.25], [1.25, 5.05], [6.75, 7.45]]) for (const y of [.12, .95, 1.85]) K.box((a + b) / 2, V, Y0 + y, b - a, .06, .07, RI);
    for (const [c, w] of gates) for (const s of [-1, 1]) { K.box(c + s * (w / 2 + .05), V, Y0, .11, .11, c ? 2.1 : 3.3, RI); if (c) fin(K, c + s * (w / 2 + .05), Y0 + 2.1) }
    const NC = TPELM.kit(...ll, az), DO = TPELM.kit(...ll, az);
    for (const [c, w] of gates) {
      const hh = t => 1.85 + .42 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * t / w, 2)));
      const n = Math.round(w / .15); for (let i = 0; i <= n; i++) { const t = -w / 2 + w * i / n; bar(NC, c + t, hh(t)); if (i < n) { const t1 = t + w / n; NC.box(c + (t + t1) / 2, V, Y0 + (hh(t) + hh(t1)) / 2 - .02, w / n + .03, .07, .08, RI) } }
      for (const y of [.1, .95]) NC.box(c, V, Y0 + y, w, .06, .07, RI); NC.box(c, V, Y0, .09, .09, hh(0), RI); fin(NC, c, Y0 + hh(0) + .05);
      { const r = Array.from({ length: 16 }, (_, i) => { const a = i / 8 * Math.PI; return [Math.cos(a) * .24, Math.sin(a) * .24] }); for (let i = 0; i < 16; i++) { const [a, b] = r[i], [d, e] = r[(i + 1) % 16]; NC.tri([c, Y0 + 1.1, V - .06], [c + a, Y0 + 1.1 + b, V - .06], [c + d, Y0 + 1.1 + e, V - .06], C('#a8482c'), [0, 0, -1]) } }
      for (const s of [-1, 1]) { const u = c + s * w / 2, m = 8; for (let i = 0; i <= m; i++) DO.box(u, V + .06 + w / 2 * i / m, Y0, .035, .035, 1.85 + .42 * Math.sqrt(1 - Math.pow(1 - i / m, 2)), RI); for (const y of [.1, .95, 1.8]) DO.box(u, V + .06 + w / 4, Y0 + y, .06, w / 2, .07, RI) }
    }
    /* 掛籤架 */
    for (const u of [3.75, -3.75]) { const v = -18.05; for (const s of [-1, 1]) { K.box(u + s * 1.08, v, .3, .09, .09, 2.3, RI); K.box(u + s * 1.08, v, .3, .1, .9, .08, RI) } K.box(u, v, 2.25, 2.25, .08, .36, C('#5d2318')); K.box(u, v - .05, 2.38, .9, .02, .08, GO); for (let k = 0; k < 7; k++) K.box(u, v, .75 + k * .21, 2.1, .03, .03, RI); for (let k = 0; k < 40; k++) { const r = i => Math.abs(Math.sin(k * 12.98 + i * 78.2 + u) * 43758.5) % 1; K.box(u - 1 + r(1) * 2, v - .04, .72 + Math.floor(r(2) * 6) * .21, .05, .02, .2, WH) } }

    /* 屋脊：中段高起的燕尾脊、雙龍搶珠、兩側剪黏人物 */
    { const v = -13, DG = [C('#4f8a72'), C('#c79a4a'), C('#5b7f9c'), C('#b9553c')], RD = C('#5b332a'), y0 = 7.85, L = 3.7;
      for (let i = 0; i < 16; i++) { const u = -L + 2 * L * (i + .5) / 16, q = Math.pow(Math.abs(u) / L, 3) * .55; K.box(u, v, y0 + q - .1, 2 * L / 16 + .04, .5, .62, RD); K.box(u, v - .27, y0 + q + .08, 2 * L / 16 - .08, .03, .26, DG[i % 4]) }
      for (const s of [-1, 1]) { for (let k = 0; k < 7; k++) K.box(s * (L + .1 + k * .17), v, y0 + .9 + k * k * .035, .22, .3 - k * .035, .16, RD);
        for (let k = 0; k < 14; k++) { const t = k / 13, u = s * (.6 + t * 2.3); K.box(u, v, y0 + .62 + Math.sin(t * 9) * .15 + t * .25, .24, .26 - t * .1, .26 - t * .1, DG[k % 3]); if (k % 3 === 1) K.box(u, v, y0 + .9 + t * .25, .06, .06, .18, DG[1]) } K.box(s * .5, v, y0 + .85, .32, .28, .28, DG[0]); K.box(s * .42, v, y0 + 1.1, .08, .2, .18, DG[1]);
        for (let k = 0; k < 9; k++) { const u = s * (4.6 + (k % 3) * .36), h = [.5, 1, .6][k % 3]; K.box(u, v - .3 + Math.floor(k / 3) * .3, 7.75, .24, .2, h, DG[(k * 2 + 1) % 4]); K.box(u, v - .3 + Math.floor(k / 3) * .3, 7.75 + h, .12, .12, .18, DG[1]) } K.box(s * 4.95, v, 8.7, .12, .12, .8, DG[0]);
        for (let k = 0; k < 6; k++) K.box(s * (6.4 + k * .2), v, 8.15 + k * .16, .22, .22, .22, DG[k % 4]) }
      K.box(0, v, y0 + .7, .3, .24, .3, C('#c23a24')); K.box(0, v, y0 + 1, .12, .1, .22, C('#e08a3a')) }

    /* 北側護龍的磚牆與木門、廟前路燈 */
    { const m = new T.MeshStandardMaterial({ map: brick(), roughness: .9 }); dimN(m, .6); panel(G, 13, -15.95, .3, 7.8, 3.3, m); for (let i = 0; i < 3; i++) K.box(11.75, -16.15 - i * .3, .3, 2.1, .34, .42 - i * .13, S2) }
    const lamp = (u, v, on) => { K.box(u, v, .3, .4, .4, .35, DK); K.box(u, v, .65, .11, .11, 3.3, S2); const r = (a, y) => Array.from({ length: 8 }, (_, i) => { const t = (i + .5) * Math.PI / 4; return [u + Math.cos(t) * a, y, v + Math.sin(t) * a] }); K.loft([r(.1, 3.95), r(.24, 4.35)], on ? C('#fff6e0') : C('#cfc8b8'), true); K.loft([r(.3, 4.35), r(.06, 4.55)], DK, true) };
    lamp(-8.6, -18.4, 1); lamp(8.2, -18.6, 0);

    /* 廟埕：石板、花崗石柱與紅鐵管欄杆（店面拆完後一起消失） */
    { const PV = C('#7f7c74'), P2 = C('#747169'); for (let i = 0; i < 9; i++) for (let k = 0; k < 7; k++) NR.box(-4 + i * 1.4 + .3, -21.45 - k * .9, 0, 1.38, .88, .3, (i * 3 + k * 5) % 4 ? PV : P2);
      const post = (u, v) => { NR.box(u, v, 0, .46, .46, 1.05, ST); NR.box(u, v, 1.05, .38, .38, .1, ST) }, rail = (u0, v0, u1, v1) => { for (const y of [.45, .7, .95]) NR.box((u0 + u1) / 2, (v0 + v1) / 2, y, Math.max(.07, Math.abs(u1 - u0)), Math.max(.07, Math.abs(v1 - v0)), .07, RI) };
      const N = [[8.6, -19.6], [8.6, -22], [8.6, -24.6], [8.6, -27.2], [6.6, -27.2], [3.4, -27.2], [.2, -27.2], [-3, -27.2]]; N.forEach(p => post(...p)); for (let i = 0; i < N.length - 1; i++) if (i !== 3) rail(...N[i], ...N[i + 1]);
      const cone = (a, y) => Array.from({ length: 8 }, (_, i) => { const t = i * Math.PI / 4; return [7.6 + Math.cos(t) * a, y, -27.2 + Math.sin(t) * a] }); NR.box(7.6, -27.2, 0, .4, .4, .05, C('#d9531e')); NR.loft([cone(.17, .05), cone(.1, .4)], C('#e0561f')); NR.loft([cone(.1, .4), cone(.07, .52)], WH); NR.loft([cone(.07, .52), cone(.03, .72)], C('#e0561f'), true) }

    const fin2 = (Q, P, f) => { const o = TPELM.glowMat(Q, f, 0xffb65e); o.material.side = T.DoubleSide; o.castShadow = o.receiveShadow = true; P.add(o) };
    const warm = (u, y, v, c) => y > 4.3 && c[0] > .85 && c[2] > .6 && Math.abs(u + 8.6) < .5 ? 2.6 : Math.abs(u) > 9 ? 0 : v > -16.9 && y < 4.6 && v < -14 ? (y < 1 ? .3 : .62) : v > -18.9 && y < 3.2 && v < -14 ? .2 : y > 4.6 ? .05 : 0;
    fin2(K, G, warm); fin2(NC, shut, () => .22); fin2(DO, day, () => .22); fin2(NR, now, (u, y, v) => Math.max(0, .24 - Math.hypot(u + 8.6, v + 18.4) * .02));
    let e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(v) { e = v; const n = v > .3; if (shut.visible !== n) { shut.visible = n; day.visible = !n; if (typeof markShadow === 'function') markShadow(true, true) } } });
  }
  return { build };
})();
