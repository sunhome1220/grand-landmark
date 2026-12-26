// 一樓四間店面（S1、S2、S3、S5）：位置與寬度比例依官方一樓平面圖。
// 業種、店名、招牌與陳設都是示意：建案還沒公布進駐店家，不用真實品牌；0–6 點只留便利商店亮燈，診所 21 點後熄燈
{
  const FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', Z0 = 11.05, Z1 = 15.6, CH = 3.7, SY = 3.95;
  /* open＝夜景三個時段（18–21、21–24、0–6 點）有沒有營業 */
  const SHOPS = [
    { id: 'S1', n: '便利商店', x0: 11.95, x1: 17.2, bg: '#1f3c88', fg: '#fff6d8', bar: '#f0b429', wall: '#eef2f4', open: [1, 1, 1], side: 1 },
    { id: 'S2', n: '藥局', x0: 7.9, x1: 10.85, bg: '#f7faf7', fg: '#14724a', bar: '#14724a', wall: '#f1f7f2', open: [1, 1, 0], cross: 1 },
    { id: 'S3', n: '診所', x0: -11.35, x1: -7.9, bg: '#f4f7fa', fg: '#24628f', bar: '#6fa8cc', wall: '#e6eef3', open: [1, 0, 0] },
    { id: 'S5', n: '早餐・飲料', x0: -17.2, x1: -12.45, bg: '#7a3b1d', fg: '#fff1d6', bar: '#e08a3c', wall: '#f3e4cd', open: [1, 1, 0] }
  ];
  const signT = (s, w) => cv(Math.round(w * 150), 150, (g, W, H) => {
    g.fillStyle = s.bg; g.fillRect(0, 0, W, H); g.fillStyle = s.bar; g.fillRect(0, H - 14, W, 14); g.fillStyle = s.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const gap = s.n.length < 3 ? 34 : 8, F = Math.min(88, (W - 90) / s.n.length - gap); g.font = `700 ${F}px ${FONT}`; const step = F + gap, w0 = step * (s.n.length - 1), cx = W / 2 + (s.cross ? 44 : 0);
    [...s.n].forEach((c, i) => g.fillText(c, cx - w0 / 2 + i * step, H / 2 - 4));
    if (s.cross) { const x = cx - w0 / 2 - F / 2 - 62; g.fillRect(x - 11, 34, 22, 74); g.fillRect(x - 37, 60, 74, 22) }
  });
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
    const wl = lit(s.wall), gray = lit(0xb9bcbe), wood = lit(0xa9794c), top = lit(0xe9e4d8), acc = lit(s.bar), ft = tileT.clone(); ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.needsUpdate = true; ft.repeat.set(W / 1.2, D / 1.2);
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
    const sign = (w, ry, x, z) => { const m = lit(0xffffff, signT(s, w)), ox = Math.sin(ry), oz = Math.cos(ry); const b = tAdd(new T.BoxGeometry(w, 1, .22), M.dark, x, SY + .08, z); b.rotation.y = ry; face(w - .06, .94, m, x + ox * .116, SY + .08, z + oz * .116, ry); const c = tAdd(new T.BoxGeometry(w, .08, 1.1), M.dark, x + ox * .5, SY - .5, z + oz * .5); c.rotation.y = ry };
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
