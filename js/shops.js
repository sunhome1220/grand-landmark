// 一樓四間店面（S1、S2、S3、S5）：位置與寬度比例依官方一樓平面圖。
// 業種、店名、招牌與陳設都是示意：建案還沒公布進駐店家。「沐禾藥局」「朗庭診所」是虛構店名。便利商店用「全家」是 Sean 指定（2026/12/26），只用店名和綠白藍色帶示意，不代表已進駐；0–6 點只留便利商店亮燈，診所 21 點後熄燈
{
  const FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', Z0 = 11.05, Z1 = 15.6, CH = 3.7, SY = 3.95;
  /* open＝夜景三個時段（18–21、21–24、0–6 點）有沒有營業 */
  const SHOPS = [
    { id: 'S1', n: '全家', en: 'FamilyMart', ac: ['#12a150', '#f4f6f4', '#1277c9'], x0: 11.95, x1: 17.2, wall: '#eeeae2', open: [1, 1, 1], side: 1 },
    { id: 'S2', n: '沐禾藥局', en: 'MUHE PHARMACY', ac: ['#22c06a'], x0: 7.9, x1: 10.85, wall: '#f0eee8', open: [1, 1, 0] },
    { id: 'S3', n: '朗庭診所', en: 'LANGTING CLINIC', ac: ['#ef4136'], x0: -11.35, x1: -7.9, wall: '#ebe9e4', open: [1, 0, 0] },
    { id: 'S5', n: '早餐・飲料', en: 'BREAKFAST & DRINKS', x0: -17.2, x1: -12.45, wall: '#f1e6d4', open: [1, 1, 0] }
  ];
  /* 招牌是同一套設計（Sean 2026/12/26：「招牌統一風格且都找設計師」）：配合大樓的裝飾藝術風，深古銅底、香檳金細線、暖白發光字，各店只換圖示和字；藥局綠十字、診所紅心白十字、全家綠白藍用各自該有的顏色（ac）。診所不用白底紅十字，那是紅十字會的保護標誌 */
  const INK = '#2b231d', GOLD = '#c9a565', LITE = '#fff3da';
  const icon = (g, id, x, y, k, c) => {
    g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = g.fillStyle = c; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.beginPath();
    if (id === 'S1') { const A = SHOPS[0].ac; [[-32, 26], [-6, 12], [6, 26]].forEach(([b, h], k) => { g.fillStyle = A[k]; g.fillRect(-36, b, 72, h) }); g.restore(); return }   /* 綠白藍色帶 */
    if (id === 'S2') { for (const [a, b] of [[-11, -34], [11, -34], [11, -11], [34, -11], [34, 11], [11, 11], [11, 34], [-11, 34], [-11, 11], [-34, 11], [-34, -11], [-11, -11]]) g.lineTo(a, b); g.closePath(); g.fillStyle = SHOPS[1].ac[0]; g.fill(); g.restore(); return }   /* 綠十字 */
    if (id === 'S3') { g.moveTo(0, 36); g.bezierCurveTo(-58, -4, -34, -48, 0, -20); g.bezierCurveTo(34, -48, 58, -4, 0, 36); g.fillStyle = SHOPS[2].ac[0]; g.fill(); g.shadowBlur = 0; g.fillStyle = '#fff'; g.fillRect(-5, -16, 10, 32); g.fillRect(-16, -5, 32, 10); g.restore(); return }   /* 紅心白十字 */
    { g.moveTo(-26, -8); g.lineTo(18, -8); g.lineTo(14, 26); g.lineTo(-22, 26); g.closePath(); g.moveTo(17, -1); g.bezierCurveTo(36, -2, 34, 18, 15, 17); for (const a of [-13, 5]) { g.moveTo(a, -18); g.bezierCurveTo(a - 7, -26, a + 7, -30, a, -38) } }   /* 熱飲杯 */
    g.stroke(); g.restore()
  };
  const signT = (s, w) => cv(Math.round(w * 190), 190, (g, W, H) => {
    const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#3a3028'); q.addColorStop(.5, INK); q.addColorStop(1, '#211a15'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    g.fillStyle = GOLD; for (const y of [10, H - 13]) g.fillRect(0, y, W, 3); for (const y of [18, H - 20]) g.fillRect(0, y, W, 1.5);
    for (let i = 0; i < 4; i++) for (const x of [12 + i * 9, W - 15 - i * 9]) g.fillRect(x, 34 + i * 9, 3, H - 68 - i * 18);   /* 兩端階梯狀直線，呼應大樓飾柱 */
    const N = [...s.n], F = N.length > 4 ? 66 : N.length > 3 ? 74 : 82, tr = F * (N.length < 3 ? .42 : .16), adv = N.map(c => c === '・' ? F * .55 : F), tw = adv.reduce((a, b) => a + b, 0) + tr * (N.length - 1);
    g.textBaseline = 'middle'; g.textAlign = 'center'; const en = s.id === 'S1' ? 27 : 21, ls = s.en.length > 12 ? 3 : s.id === 'S1' ? 2 : 6; g.font = `500 ${en}px ${FONT}`; const ew = [...s.en].reduce((a, c) => a + g.measureText(c).width + ls, -ls);
    const bw = Math.max(tw, ew), all = 74 + 30 + bw, x0 = (W - all) / 2, tx = x0 + 104 + bw / 2;
    if (s.ac) s.ac.forEach((c, k) => { g.fillStyle = c; g.fillRect(52, H - 23 + k * 8 / s.ac.length, W - 104, 8 / s.ac.length) });   /* 下緣色線 */
    for (const [bl, a] of [[26, .75], [9, .8], [0, 1]]) { g.shadowColor = `rgba(255,190,105,${a})`; g.shadowBlur = bl; g.save(); if (s.ac) { g.shadowColor = s.ac[0]; g.globalAlpha = bl ? .6 : 1 } icon(g, s.id, x0 + 37, H / 2 + 2, 1.12, LITE); g.restore(); g.fillStyle = LITE; g.font = `500 ${F}px ${FONT}`; let x = tx - tw / 2; N.forEach((c, i) => { g.fillText(c, x + adv[i] / 2, H / 2 - 13); x += adv[i] + tr }) }
    g.shadowBlur = 0; g.fillStyle = GOLD; g.font = `500 ${en}px ${FONT}`; g.textAlign = 'left'; let x = tx - ew / 2; for (const c of s.en) { g.fillText(c, x, H / 2 + 44); x += g.measureText(c).width + ls }
  });
  /* 雨庇下的小吊牌：給沿騎樓走路的人看 */
  const hangT = s => cv(192, 192, (g, W) => { g.fillStyle = INK; g.fillRect(0, 0, W, W); g.strokeStyle = GOLD; g.lineWidth = 6; g.strokeRect(8, 8, W - 16, W - 16); g.lineWidth = 2; g.strokeRect(18, 18, W - 36, W - 36); g.shadowColor = 'rgba(255,190,105,.8)'; g.shadowBlur = 14; icon(g, s.id, W / 2, W / 2, 1.5, LITE) });
  /* 店內最裡面那道牆：貨架、藥櫃、掛號櫃台或菜單板 */
  const wallT = (s, w) => cv(Math.round(w * 100), 370, (g, W, H) => {
    let q = s.x1 * 1000 | 0; q = Math.abs(q) + 7; const rn = () => (q = q * 16807 % 2147483647) / 2147483647, R = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x, y, a, b) };
    R(s.wall, 0, 0, W, H);
    if (s.id === 'S1' || s.id === 'S2') {
      const pal = s.id === 'S1' ? ['#c94f3d', '#e2a83b', '#3f7f4f', '#3b6ea5', '#f1ede2', '#8a4a9a', '#d97aa0'] : ['#ffffff', '#dfeee6', '#7fb59a', '#4f8fb0', '#f0c86a', '#e8e4da'];
      for (let y = 60; y < 340; y += 56) { R('#c8ccce', 0, y + 44, W, 5); for (let x = 4; x < W - 10;) { const a = 9 + rn() * 15, b = 20 + rn() * 22; R(pal[rn() * pal.length | 0], x, y + 44 - b, a - 2, b); x += a } }
      if (s.id === 'S1') { R('#dff1fb', W * .55, 56, W * .45, 270); for (let y = 66; y < 310; y += 50) for (let x = W * .56; x < W - 12; x += 13) R(['#3a8f5a', '#d9893a', '#5b8fd0', '#e9e4d2', '#b2443c'][rn() * 5 | 0], x, y + 8, 9, 34); for (let i = 1; i < 4; i++) R('#6d7a84', W * .55 + i * W * .1125, 56, 4, 270) }
    } else if (s.id === 'S3') {
      R('#c9dbe6', 0, 0, W, 60); R('#b98d5e', W * .62, 120, W * .26, 250); R('#8c6641', W * .85, 240, 8, 22);
      for (let i = 0; i < 3; i++) { R('#ffffff', 24 + i * 62, 110, 48, 66); R('#7fa8c4', 30 + i * 62, 118, 36, 8); for (let k = 0; k < 4; k++) R('#b9c4cc', 30 + i * 62, 134 + k * 9, 36, 3) }
    } else {
      R('#3a2a20', 10, 40, W - 20, 120); for (let i = 0; i < 4; i++) { const x = 24 + i * (W - 40) / 4; R('#e08a3c', x, 52, 70, 9); for (let k = 0; k < 5; k++) { R('#f4e6cc', x, 72 + k * 16, 46 + rn() * 14, 5); R('#f0c050', x + 72, 72 + k * 16, 14, 5) } }
      R('#d8d4cc', 0, 230, W, 10); for (let x = 20; x < W - 30; x += 44) R(['#c9ced2', '#a9b0b5', '#e4dccb'][rn() * 3 | 0], x, 188, 30, 42)
    }
  });
  const tileT = cv(128, 128, (g, w) => { g.fillStyle = '#e4e1da'; g.fillRect(0, 0, w, w); g.strokeStyle = '#c4c0b7'; g.lineWidth = 2; g.strokeRect(0, 0, 64, 64); g.strokeRect(64, 64, 64, 64); g.strokeRect(64, 0, 64, 64); g.strokeRect(0, 64, 64, 64) });
  const poolT = cv(128, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,226,170,.55)'); q.addColorStop(1, 'rgba(255,226,170,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h) });
  for (const s of SHOPS) {
    /* 店內用自己的光（貼圖不受日夜影響），打烊時一起調暗 */
    const LIT = [], W = s.x1 - s.x0, cx = (s.x0 + s.x1) / 2, zc = (Z0 + Z1) / 2, D = Z1 - Z0;
    const lit = (c, map) => { const m = new T.MeshBasicMaterial({ color: c, map: map || null }); LIT.push([m, m.color.clone()]); return m }, box = (w, h, d, m, x, y, z) => { const o = tAdd(new T.BoxGeometry(w, h, d), m, x, y, z); o.castShadow = false; return o };
    const face = (w, h, m, x, y, z, ry, rx) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, 0); tower.add(o); return o };
    const wl = lit(s.wall), gray = lit(0xb9bcbe), wood = lit(0xa9794c), top = lit(0xe9e4d8), acc = lit(0xb08d57), ft = tileT.clone(); ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.needsUpdate = true; ft.repeat.set(W / 1.2, D / 1.2);
    face(W, CH, lit(0xffffff, wallT(s, W)), cx, CH / 2 + .1, Z0); face(W, D, lit(0xffffff, ft), cx, .14, zc, 0, -Math.PI / 2); face(W, D, wl, cx, CH + .08, zc, 0, Math.PI / 2);
    for (const [x, ry] of [[s.x0 + .03, Math.PI / 2], [s.x1 - .03, -Math.PI / 2]]) if (!(s.side && ry < 0)) face(D, CH, wl, x, CH / 2 + .1, zc, ry);
    for (let i = 0; i < 2; i++) box(W * .7, .04, .22, lit(0xffffff), cx, CH + .04, Z0 + 1.2 + i * 1.9);
    /* 陳設 */
    if (s.id === 'S1') { const g = lit(0xffffff, wallT({ ...s, id: 'S2', x1: 3 }, 1.8)); for (const x of [cx - .9, cx + .7]) { box(.5, 1.35, 2.2, [g, g, top, gray, g, g], x, .8, zc - .2) } box(1.5, 1, .6, [wood, wood, top, wood, acc, wood], s.x0 + .85, .62, Z1 - 1.5); box(2.6, .06, .35, wood, s.x1 - 1.5, 1, Z1 - .5); for (let i = 0; i < 3; i++) box(.3, .62, .3, gray, s.x1 - 2.5 + i * .9, .44, Z1 - .95) }
    if (s.id === 'S2') { box(W - 1.3, 1, .55, [wood, wood, top, wood, acc, wood], cx - .3, .62, Z0 + 1.3); const g = lit(0xffffff, wallT({ ...s, x1: 5 }, 2)); box(.4, 1.6, 2, [g, g, top, gray, g, g], s.x1 - .25, .92, zc + .4) }
    if (s.id === 'S3') { box(1.7, 1.1, .55, [wood, wood, top, wood, wl, wood], s.x0 + 1, .67, Z0 + 1.2); for (let i = 0; i < 4; i++) { box(.5, .08, .5, acc, s.x1 - .4, .55, Z0 + 1.3 + i * .62); box(.06, .5, .5, acc, s.x1 - .1, .85, Z0 + 1.3 + i * .62) } }
    if (s.id === 'S5') { box(2.3, 1.05, .6, [wood, wood, top, wood, acc, wood], s.x0 + 2, .64, Z1 - .95); box(.7, .5, .4, gray, s.x0 + 1.4, 1.42, Z1 - .95); box(1.1, .05, .6, wood, s.x1 - .8, .82, zc - .6); box(.08, .7, .08, gray, s.x1 - .8, .46, zc - .6); for (const d of [-.75, .75]) box(.32, .45, .32, acc, s.x1 - .8, .35, zc - .6 + d) }
    /* 玻璃門面：外框、直料、自動門橫料 */
    const front = (len, put) => { const gl = new T.Mesh(new T.PlaneGeometry(len, 3.4), LM.glass); put(gl, 0, 1.8, 0); const bar = (w, h, a, y) => { const b = new T.Mesh(new T.BoxGeometry(w, h, .1), M.dark); put(b, a, y, .01) }; bar(len, .1, 0, 3.45); bar(len, .14, 0, .12); for (const a of [-len / 2 + .05, -.95, .95, len / 2 - .05]) bar(.08, 3.35, a, 1.8); bar(1.9, .08, 0, 2.45); bar(.06, 2.3, 0, 1.25) };
    const f0 = Math.max(s.x0, -16.2), f1 = Math.min(s.x1, 16.2), fw = f1 - f0, fx = (f0 + f1) / 2;
    front(fw, (o, a, y, d) => { o.position.set(fx + a, y, Z1 + d); tower.add(o) });
    const sign = (w, ry, x, z) => {
      const m = lit(0xffffff, signT(s, w)), ox = Math.sin(ry), oz = Math.cos(ry), at = (g, mt, y, d) => { const o = tAdd(g, mt, x + ox * d, y, z + oz * d); o.rotation.y = ry; return o };
      at(new T.BoxGeometry(w, 1, .22), M.dark, SY + .08, 0); face(w - .06, .94, m, x + ox * .116, SY + .08, z + oz * .116, ry);
      at(new T.BoxGeometry(w, .08, 1.1), M.dark, SY - .5, .5); at(new T.BoxGeometry(w + .02, .11, .04), M.gold, SY - .5, 1.06); at(new T.BoxGeometry(w - .3, .02, .05), lit(0xffe9c4), SY - .55, .85).castShadow = false;   // 雨庇、金色收邊、燈條
    };
    { const hm = lit(0xffffff, hangT(s)), hx = s.x0 > 0 ? f0 + .3 : f1 - .3; for (const k of [1, -1]) face(.62, .62, hm, hx + k * .035, 3.02, 17.62, k * Math.PI / 2); tAdd(new T.BoxGeometry(.06, .66, .66), M.gold, hx, 3.02, 17.62) }
    sign(fw, 0, fx, 16.95); box(fw, 1.02, .9, M.stone, fx, SY + .08, 16.4); box(fw, .2, .5, M.stone, fx, GSH - .05, 15.75);
    if (s.side) { const sw = 15.4 - Z0; front(sw, (o, a, y, d) => { o.position.set(17.3 + d, y, (Z0 + 15.4) / 2 - a); o.rotation.y = Math.PI / 2; tower.add(o) }); sign(sw, Math.PI / 2, 17.45, (Z0 + 15.4) / 2); box(.4, .2, sw, M.stone, 17.2, GSH - .05, (Z0 + 15.4) / 2) }
    else if (s.id === 'S5') tAdd(new T.BoxGeometry(.25, GSH, 4.6), M.stone, -17.28, GSH / 2, 13.3);
    tAdd(new T.BoxGeometry(W, GSH - CH - .1, D - .3), M.stone, cx, (GSH + CH + .1) / 2, zc - .15);   // 天花上方
    /* 夜間：營業中照亮門口地面；打烊只留一點餘光 */
    const pm = new T.MeshBasicMaterial({ map: poolT, transparent: true, depthWrite: false, blending: T.AdditiveBlending }), pool = face(fw + .6, 3.6, pm, fx, .16, 18.1, 0, -Math.PI / 2); pool.visible = false;
    let e = 0; const upd = () => { const nt = e > .03, on = !nt || s.open[NP.cur()], k = on ? 1 : .1; for (const [m, c] of LIT) m.color.copy(c).multiplyScalar(k); pool.visible = nt && !!on };
    nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(v) { e = v; upd() } }); NP.reg(upd);
  }
  /* 大廳與相鄰店面之間的牆墩 */
  for (const x of [6.95, -6.95]) tAdd(new T.BoxGeometry(1.9, GSH, 5), M.stone, x, GSH / 2, 13.4);
  for (const x of [11.4, -11.9]) tAdd(new T.BoxGeometry(1.1, GSH, 5), M.stone, x, GSH / 2, 13.4);
}
