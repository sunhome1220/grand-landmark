/* ---------- 淡江大橋、淡水河口兩岸、新北 1314 跨河煙火（Sean 2026/12/31：「主要是想看淡江大橋的煙火秀」） ----------
   位置：Overture／OpenStreetMap 的橋面輪廓、車道中線、主塔平面。尺寸：主塔 211 m、主跨 450 m、主橋 920 m、橋面寬 44–71 m（公路局、維基百科）。
   外形照維基共享資源的實景照：往上收細的單塔、兩面扇形斜張索、V 形橋墩、向內彎的燈柱（126 支）、夜間主塔打光。
   推估：橋面高度、斜張索數量與間距、橋墩位置、打光顏色的順序；兩岸房子多數沒有樓高資料。
   鏡頭靠近河口才載入 data/danjiang.js 並建模，平常不佔記憶體 */
const DANJ = (() => {
  const MX = TK.c.x, MZ = TK.c.z, lin = h => new T.Color(h).convertSRGBToLinear(), own = m => { m.__lin = 1; return m }, dist = () => Math.hypot(cam.position.x - MX, cam.position.z - MZ);
  let bridge = null, ready = null;
  /* 橋面中線，由八里到淡水：x、z、寬、路面高 */
  const C = [[-7806, -13522, 24, 10], [-7420, -13895, 24, 11], [-6953, -14298, 24, 13], [-6732, -14487, 26, 14.5], [-6614, -14586, 42, 15.5], [-6534, -14652, 45, 16.5], [-6430, -14745, 45, 18], [-6328, -14830, 45, 19], [-6273, -14877, 46, 20], [-6218, -14932, 46, 21], [-6158, -14998, 46, 22], [-6117, -15064, 46, 23], [-6085, -15138, 46, 23.6], [-6061, -15204, 47, 24.2], [-6010, -15415, 60, 26], [-5957, -15629, 72, 27], [-5938, -15707, 72, 27], [-5920, -15775, 69, 26.6], [-5890, -15900, 57, 24], [-5858, -16021, 49, 20], [-5834, -16082, 50, 17], [-5801, -16136, 62, 13], [-5767, -16189, 60, 8.5], [-5684, -16284, 40, 1]];
  const LN = (() => {
    const c = new T.CatmullRomCurve3(C.map(q => new T.Vector3(q[0], q[3], q[1])), false, 'centripetal'), n = C.length - 1, L = []; let s = 0, was = null;
    for (let i = 0; i < n; i++) for (let k = 0; k < 14; k++) { const u = (i + k / 14) / n, p = c.getPoint(u), d = c.getTangent(u); d.y = 0; d.normalize(); if (was) s += Math.hypot(p.x - was.x, p.z - was.z); was = p; const t = k / 14, e = t * t * (3 - 2 * t); L.push({ s, x: p.x, y: p.y, z: p.z, dx: d.x, dz: d.z, w: C[i][2] + (C[i + 1][2] - C[i][2]) * e }) }
    const m = L.reduce((a, b) => Math.hypot(a.x - MX, a.z - MZ) < Math.hypot(b.x - MX, b.z - MZ) ? a : b).s; for (const q of L) q.s -= m; return L
  })();
  /* 離主塔 s 公尺（往淡水為正）的橋面 */
  const at = s => { let i = 1; while (i < LN.length - 1 && LN[i].s < s) i++; const a = LN[i - 1], b = LN[i], k = Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s))), r = {}; for (const n in a) r[n] = a[n] + (b[n] - a[n]) * k; return r };
  const on = (q, u, y) => [q.x - q.dz * u, y, q.z + q.dx * u];

  function buf() {
    const P = [], K = []; return {
      quad(a, b, c, d, col) { for (const v of [a, b, c, a, c, d]) { P.push(...v); K.push(col.r, col.g, col.b) } },
      loft(R, col) { for (let i = 1; i < R.length; i++) for (let k = 0, n = R[i].length; k < n; k++) { const j = (k + 1) % n; this.quad(R[i - 1][k], R[i - 1][j], R[i][j], R[i][k], Array.isArray(col) ? col[k] : col) } },
      stick(a, b, r0, r1, col, n = 5) { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), e = new T.Vector3(0, 1, 0); if (Math.abs(d.y) > .9) e.set(1, 0, 0); const u = e.clone().cross(d).normalize(), v = d.clone().cross(u), ring = (p, r) => Array.from({ length: n }, (_, i) => { const t = i * 2 * Math.PI / n, c = Math.cos(t) * r, s = Math.sin(t) * r; return [p[0] + u.x * c + v.x * s, p[1] + u.y * c + v.y * s, p[2] + u.z * c + v.z * s] }); this.loft([ring(a, r0), ring(b, r1)], col) },
      mesh(m) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.computeVertexNormals(); return new T.Mesh(g, m) }
    }
  }
  const glow = (m, k) => { nightMats.push({ get emissiveIntensity() { return m.emissiveIntensity }, set emissiveIntensity(v) { m.emissiveIntensity = v * k } }); m.emissiveIntensity = night ? .75 * k : 0; return m };
  const dots = (pts, col, size) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3)); const m = own(new T.PointsMaterial({ size: size * R.getPixelRatio(), sizeAttenuation: false, color: col, transparent: true, opacity: .95, depthWrite: false, fog: false })), o = new T.Points(g, m); o.visible = night; nightMats.push({ get emissiveIntensity() { return 0 }, set emissiveIntensity(v) { o.visible = v > .03 } }); return o };

  /* ---------- 橋 ---------- */
  function build() {
    const G = new T.Group(), road = lin('#5d6166'), side = lin('#d9d8d2'), under = lin('#b9b8b2'), line = lin('#eceae2'), conc = lin('#c9c7bf'), lampC = lin('#c9ccd0');
    const std = o => own(new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .7, side: T.DoubleSide }, o)));
    const D = buf(), rings = LN.map(q => { const h = q.s > -470 && q.s < 320 ? 4 : 2.6, w = q.w / 2; return [on(q, -w, q.y), on(q, w, q.y), on(q, w, q.y - .7), on(q, w * .5, q.y - h), on(q, -w * .5, q.y - h), on(q, -w, q.y - .7)] }); D.loft(rings, [road, side, under, under, under, side]);
    /* 護欄、分隔、車道線（依橋面寬按比例） */
    for (let i = 1; i < LN.length; i++) {
      const a = LN[i - 1], b = LN[i], wall = (f, h) => D.quad(on(a, a.w * f, a.y), on(b, b.w * f, b.y), on(b, b.w * f, b.y + h), on(a, a.w * f, a.y + h), side), strip = (f, y) => D.quad(on(a, a.w * f - .12, a.y + y), on(b, b.w * f - .12, b.y + y), on(b, b.w * f + .12, b.y + y), on(a, a.w * f + .12, a.y + y), line);
      for (const f of [-.498, .498]) wall(f, 1.2); if (a.w > 40) for (const f of [-.36, -.09, .09, .36]) wall(f, .9); for (const f of [-.34, -.12, .12, .34]) strip(f, .08); if (i % 2) for (const f of [-.23, .23]) strip(f, .08)
    }
    /* 橋墩：主橋兩側 V 形，引橋單柱 */
    for (const s of [-595, -525, -450, 175, 250]) { const q = at(s), y = q.y - 3.8; for (const k of [-1, 1]) for (const u of [-1, 1]) { const f = at(s + k * 15), g = at(s + k * 3), w = Math.min(q.w * .22, 13) * u, r = (c, U, Y, a, b) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([m, n]) => { const p = on(c, U + n, Y); return [p[0] + c.dx * m, Y, p[2] + c.dz * m] }); D.loft([r(g, w, -2, 2.2, 3), r(f, w, y, 1.3, 3.6)], conc) } }
    for (let s = LN[0].s + 30; s < 300; s += 48) { if (s > -640 && s < 275) continue; const q = at(s); if (q.y < 5) continue; for (const u of q.w > 38 ? [-.25, .25] : [0]) { const p = on(q, q.w * u, 0); D.stick([p[0], -1, p[2]], [p[0], q.y - 2.4, p[2]], 1.6, 2.1, conc, 8) } }
    /* 燈柱：由車道外側往內彎，長短與斜度沿橋起伏（官方說法的「流動線條」） */
    const heads = [];
    for (let i = 0; i < 63; i++) for (const k of [-1, 1]) { const s = -598 + i * 14.4, q = at(s), w = 1 + .28 * Math.sin(i * .2), u = q.w * .355, a = on(q, k * u, q.y), b = on(q, k * (u - 3.2 * w), q.y + 6.2 * w), c = on(q, k * (u - 8 * w), q.y + 7.4 * w); D.stick(a, b, .28, .2, lampC, 4); D.stick(b, c, .2, .13, lampC, 4); heads.push(c) }
    for (let s = LN[0].s + 20; s < -610; s += 40) { const q = at(s); for (const k of [-1, 1]) { const a = on(q, k * q.w * .49, q.y), b = on(q, k * q.w * .49, q.y + 9), c = on(q, k * (q.w * .49 - 2.4), q.y + 9.6); D.stick(a, b, .13, .09, lampC, 3); D.stick(b, c, .09, .07, lampC, 3); heads.push(c) } }
    G.add(D.mesh(glow(std({ emissive: lin('#8a4c12') }), .22)));

    /* 主塔：橫橋向、順橋向的半寬依高度收細，下段外撐，頂端微斜 */
    const q0 = at(0), H = [[-3, 10, 12], [14, 9.4, 10.5], [27, 8.6, 8.8], [40, 7.3, 7.6], [60, 5.9, 6.4], [85, 4.9, 5.6], [115, 4.1, 5], [150, 3.4, 4.4], [185, 2.8, 3.8], [205, 2.5, 3.4], [211, 2.3, 3]], N = 20;
    const M = buf(), se = (c, e) => Math.sign(c) * Math.abs(c) ** e; const ring = ([y, a, b]) => Array.from({ length: N }, (_, i) => { const t = i * 2 * Math.PI / N, u = se(Math.cos(t), .7) * a, v = se(Math.sin(t), .7) * b; return [MX - q0.dz * u + q0.dx * v, y > 208 ? y + v * .5 : y, MZ + q0.dx * u + q0.dz * v] }), top = ring(H[H.length - 1]), mc = lin('#e2e0da');
    M.loft(H.map(ring), mc); for (let i = 1; i < N - 1; i++) M.quad(top[0], top[i], top[i + 1], top[i + 1], mc);
    const tower = std({ emissive: new T.Color(1, 1, 1), roughness: .6 }); glow(tower, .95); const mast = M.mesh(tower); G.add(mast);

    /* 斜張索：每側兩面，主跨 20 組、淡水側 20 組 */
    const L = [], hue = new T.Color(); for (const k of [-1, 1]) for (const [s0, s1] of [[-52, -432], [34, 172]]) for (let i = 0; i < 20; i++) { const t = i / 19, q = at(s0 + (s1 - s0) * t), y = 92 + 112 * t ** .85, m = Math.sign(s0) * 3.6, a = on(q, k * q.w * .365, q.y + 1); L.push([a, [MX + q0.dx * m - q0.dz * k * 1.6, y, MZ + q0.dz * m + q0.dx * k * 1.6]]) }
    const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(L.flat(2), 3)); const cm = own(new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7 })), wires = new T.LineSegments(cg, cm); G.add(wires);
    { const W = buf(), c = lin('#e6e7e8'); for (const [a, b] of L) W.stick(a, b, .15, .15, c, 3); G.add(W.mesh(glow(std({ emissive: new T.Color(.5, .5, .5) }), .16))) }
    /* 夜間打光慢慢換色：白、冰藍、紫紅（實景照都拍到過，順序與速度是示意） */
    const HU = [[.6, .12, .86], [.58, .75, .62], [.86, .8, .55], [.72, .65, .62]], c2 = new T.Color();
    mast.onBeforeRender = () => { const t = performance.now() / 9000, i = Math.floor(t) % 4, f = Math.max(0, (t % 1 - .6) / .4); hue.setHSL(...HU[i]).lerp(c2.setHSL(...HU[(i + 1) % 4]), f); tower.emissive.copy(hue); if (night) cm.color.copy(hue).multiplyScalar(.3); else cm.color.setRGB(.62, .65, .68) };
    G.add(dots(heads, 0xffd08a, 2), dots([70, 115, 160, 212].flatMap(y => { const r = y > 200 ? 2 : y > 100 ? 4.4 : 6; return [-1, 1].map(k => [MX - q0.dz * k * r, y, MZ + q0.dx * k * r]) }), 0xff3a2a, 1.3));
    G.traverse(o => { o.receiveShadow = false }); S.add(G); return G
  }

  /* ---------- 海面與兩岸房子 ---------- */
  function shore() {
    const P = [], v2 = r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(new T.Vector2(r[i], r[i + 1])); return o };
    for (const rs of DANJIANG.S) { const c = v2(rs[0]), h = rs.slice(1).map(v2); if (T.ShapeUtils.isClockWise(c)) c.reverse(); h.forEach(q => { if (!T.ShapeUtils.isClockWise(q)) q.reverse() }); const all = c.concat(...h); for (const t of T.ShapeUtils.triangulateShape(c, h)) for (const i of [t[0], t[2], t[1]]) P.push(all[i].x, .03, all[i].y) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); S.add(new T.Mesh(g, M.water));
    const s = atob(DANJIANG.B), u = Uint8Array.from(s, c => c.charCodeAt(0)), D = new DataView(u.buffer), n = LITE ? Math.min(1500, u.length / 8) : u.length / 8, bg = new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), bm = own(new T.MeshStandardMaterial({ color: 0xffffff, roughness: .9 })), im = new T.InstancedMesh(bg, bm, n), A = im.instanceMatrix.array, col = ['#cdc8be', '#bfbbb2', '#b3b1ab', '#c4baac', '#adb0b1', '#b98f7a', '#a89d93'].map(lin), warm = [], cool = [], crown = []; let sd = 77; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const x = D.getInt16(i * 8, true), z = D.getInt16(i * 8 + 2, true), w = u[i * 8 + 4], d = u[i * 8 + 5], a = u[i * 8 + 6] * Math.PI / 180, h = u[i * 8 + 7], c = Math.cos(a), e = Math.sin(a), k = i * 16, y = Math.max(0, TER.mesh(x, z));
      A[k] = c * w; A[k + 2] = e * w; A[k + 5] = h + 4; A[k + 8] = -e * d; A[k + 10] = c * d; A[k + 12] = x; A[k + 13] = y - 4; A[k + 14] = z; A[k + 15] = 1; im.setColorAt(i, col[rn() * col.length | 0]);
      for (let q = Math.min(LITE ? 4 : 9, Math.ceil(h / 6)); q--;) { const o = rn() < .5 ? 1 : -1, f = rn() - .5, E = rn() < .5, lx = E ? f * w : o * (w / 2 + .4), lz = E ? o * (d / 2 + .4) : f * d; (rn() < .62 ? warm : cool).push([x + lx * c - lz * e, y + 2 + rn() * Math.max(1, h - 3), z + lx * e + lz * c]) }
      if (h > 45 && rn() < .45) for (let q = 0; q <= 8; q++) { const lx = (q / 8 - .5) * w; for (const s of [-1, 1]) crown.push([x + lx * c - s * d / 2 * e, y + h + .6, z + lx * e + s * d / 2 * c]) }   /* 高樓有些頂樓打一圈燈（照 Sean 2026/12/31 的夜景照，哪幾棟是示意） */
    }
    im.frustumCulled = false; dimN(bm, .2); if (night) nightMats[nightMats.length - 1].emissiveIntensity = .75; S.add(im); S.add(dots(warm, 0xe8b46c, 1.2), dots(cool, 0xcfd8dc, 1.05)); if (crown.length) S.add(dots(crown, 0xffd9a0, 1.3))
  }
  const load = () => ready || (ready = new Promise((ok, no) => { const s = document.createElement('script'), P = LOADP.pill('淡水河口載入中', ['data/danjiang.js']); P.at('data/danjiang.js'); s.src = fileUrl('data/danjiang.js'); s.onload = async () => { try { await LOADP.paint(); bridge = build(); shore(); show(); if (typeof MM !== 'undefined') MM.dirty = true; ok() } catch (e) { console.error(e); no(e) } P.done() }; s.onerror = () => { s.remove(); ready = null; P.done(); no(new Error('danjiang')) }; document.head.appendChild(s) }));
  /* 年份面板拉到通車（2026/5/12）以前，橋先收起來 */
  const show = () => { if (bridge) bridge.visible = typeof YRS === 'undefined' || YRS.st.want === null || YRS.st.want >= 2026.36 };
  /* 從新板、萬華看，橋被觀音山擋住；飛到河口就看得到，標籤拿掉那行小字 */
  const tag = () => { if (typeof L === 'undefined') return; const l = L.find(q => q.p.x === MX && q.p.z === MZ), i = l && l.ln && l.d.querySelector('i'), n = dist() < 11000; if (i && (i.style.display === 'none') !== n) { i.style.display = n ? 'none' : ''; l.W = l.H = 0; l.wm = 0; l.ln = n ? [l.ln[0]] : [l.ln[0], i.textContent] } };
  setInterval(() => { if (document.hidden) return; if (!ready && dist() < 11000) load().catch(() => window.__share && __share.toast('淡水河口沒載到，請檢查網路')); show(); tag() }, 500);

  /* ---------- 煙火：2026/12/31 20:27「閃耀新北 1314 跨河煙火」 ----------
     官方說法：淡水捷運站到漁人碼頭之間的河面、沿河逾 2 公里、13 分 14 秒、中高空為主、三個篇章（金藍／銀／繽紛），有瀑布煙火、孕育之穗、展翅之花、彩雲千輪（兩段綻放）。
     這裡濃縮成約 85 秒循環；九個施放點的位置、爆開高度、每段的發數與節奏是推估，不是實際編排 */
  const A0 = [-3500, -14800], A1 = [-5350, -15650], len = Math.hypot(A1[0] - A0[0], A1[1] - A0[1]), ux = (A1[0] - A0[0]) / len, uz = (A1[1] - A0[1]) / len, EV = [], LEN = 85, rd = q => (Math.random() - .5) * q;
  const pos = (f, u = 0) => [A0[0] + ux * (len * f / 8 + u), A0[1] + uz * (len * f / 8 + u)], GO = 0xffc05a, SI = 0xf2f5ff, BL = 0x4a7cff, PK = 0xff5fb0, CY = 0x35e6ff, GR = 0x4dff7a, RE = 0xff4a38, VI = 0xb06bff, RB = [RE, GO, GR, CY, BL, VI, PK, SI];
  const ev = (t, f) => EV.push([t, f]), K = 1.5, up = (f, y, R, o) => { const [x, z] = pos(f, rd(40)); FW.shell(x, y * 1.2 + rd(30), z, R * K, Object.assign({ sz: Math.min(2, R / 48) }, o)) }, boom = (f, u, y, R, o) => { const [x, z] = pos(f, u); FW.spawn(x, y, z, R, o) };
  const fan = (f, R, col, col2) => { const [x, z] = pos(f), a = cam.position.x - x, b = cam.position.z - z, l = Math.hypot(a, b) || 1; FW.spawn(x, 4, z, R, { mode: 'fan', ax: [a / l, 0, b / l], col, col2, life: 2.4, sz: 1.2 }) };
  const comet = (f, k, col, R = 230) => { const [x, z] = pos(f); FW.spawn(x, 4, z, R, { mode: 'comet', ax: [ux * k, 1, uz * k], col, life: 2.6, sz: 1.2 }) };
  const falls = (y, pick) => { for (let i = 0; i < 8; i++) for (let h = 0; h < 2; h++) boom(i + .5, 0, y, len / 8, { mode: 'fall', ax: [ux, y - 15, uz], col: pick(i), life: 3.6, sz: 1.3, flash: false }) };
  /* 一、曙光初現：金、藍 */
  for (let k = 0; k < 5; k++) ev(k * .7, () => { for (const f of k ? [4 - k, 4 + k] : [4]) { fan(f, 90, GO, 0xffe6b0); comet(f, 0, GO) } });
  for (let k = 0; k < 7; k++) ev(4 + k * 1.15, () => { for (let f = k % 2; f < 9; f += 2) up(f, 200 + 45 * (f % 4 === 0), 68, { mode: k % 3 ? 'chrys' : 'burst', col: (f + k) % 3 ? GO : BL, col2: k % 2 ? BL : SI }) });
  for (let r = 0; r < 2; r++) for (const f of r ? [1, 3, 5, 7] : [2, 4, 6]) { const t = 14 + r * 3.2; ev(t, () => comet(f, 0, GO, 210)); for (let j = 0; j < 7; j++) ev(t + .5 + j * .16, () => { const u = 26 * Math.sin((j + .8) / 7.8 * Math.PI) + 6; for (const s of [-1, 1]) boom(f, s * u, 95 + j * 26 + 8 * s, 17, { mode: 'burst', col: GO, col2: 0xfff0c8, life: 2.4, flash: false, sz: .8 }) }) }   /* 孕育之穗：往上一節一節的麥穗 */
  /* 二、花開如願：銀色瀑布配高空花 */
  for (let k = 0; k < 8; k++) ev(22 + k * 2.1, () => falls(118, () => SI));
  for (let k = 0; k < 11; k++) ev(23 + k * 1.45, () => { for (const f of [[4], [2, 6], [1, 7], [3, 5], [0, 8]][k % 5]) up(f, 262, 84, { mode: k % 4 === 3 ? 'ring' : 'chrys', col: SI, col2: k % 2 ? 0xbcd0ff : 0xfff2dc }) });
  /* 三、乘風展翼：展翅之花、多色瀑布、彩雲千輪，最後整排金柳 */
  for (const [t, a, b] of [[41, PK, CY], [43.6, CY, GO]]) for (let j = 0; j < 9; j++) ev(t + j * .1, () => { for (const s of j ? [-1, 1] : [1]) for (const h of [0, 1]) boom(4, s * j * (72 - h * 16), 190 + h * -34 + 130 * Math.sin(j / 9 * 2.1) - j * 5 * h, 38 - h * 8, { mode: 'burst', col: h ? b : a, col2: SI, life: 2.8, flash: false }) });
  for (let k = 0; k < 6; k++) ev(47 + k * 2, () => falls(110, i => RB[(i + k) % 8]));
  [[48, 4], [51, 2], [53, 6], [56, 1], [57, 7], [60, 4], [62, 3], [62.6, 5]].forEach(([t, f], n) => { ev(t, () => { const [x, z] = pos(f); FW.shell(x, 340, z, 200, { mode: 'chrys', col: RB[n % 8], col2: SI, life: 3.4, sz: 2 }) }); ev(t + 2.7, () => { for (let i = 0; i < 12; i++) { const c = 1 - 2 * (i + .5) / 12, s = Math.sqrt(1 - c * c), a = i * 2.4, [x, z] = pos(f, Math.cos(a) * s * 145); FW.spawn(x - uz * Math.sin(a) * s * 145, 325 + c * 135, z + ux * Math.sin(a) * s * 145, 40, { mode: 'burst', col: RB[(i + n) % 8], life: 2.2, flash: false, sz: .8 }) } }) });
  for (let k = 0; k < 8; k++) ev(66 + k * 1.05, () => { for (let f = k % 2; f < 9; f += 2) { fan(f, 85, RB[(f + k) % 8], SI); if (k % 2) comet(f, .4, GO); else comet(f, -.4, PK) } for (let f = (k + 1) % 2; f < 9; f += 2) up(f, 235, 92, k > 4 ? { mode: 'willow' } : { mode: 'chrys', col: RB[(f * 3 + k) % 8] }) });
  for (const t of [75, 76.2]) ev(t, () => { for (let f = 0; f < 9; f++) up(f, 270, 118, { mode: 'willow', sz: 2 }) });
  EV.sort((a, b) => a[0] - b[0]);
  let T0 = 0;
  /* 靠近河口時換成這一套，101 和大稻埕先停（隔著山，本來就看不到，省下的光點留給這裡） */
  FW.tk = { near: () => dist() < 7500, start(wait = 0) { T0 = -wait }, seen() { const v = new T.Vector3(A0[0] * .45 + A1[0] * .55, 200, A0[1] * .45 + A1[1] * .55), d = v.distanceTo(cam.position); cam.updateMatrixWorld(); v.project(cam); return d < 3200 && v.z < 1 && Math.abs(v.x) < .6 && Math.abs(v.y) < .8 }, tick(dt) { const a = T0; T0 = (T0 + dt) % LEN; for (const [t, f] of EV) if (T0 >= a ? t > a && t <= T0 || !a && !t : t > a || t <= T0) f() } };
  return { load, get bridge() { return bridge }, at, EV, LEN, barges: Array.from({ length: 9 }, (_, i) => pos(i)) }
})();
