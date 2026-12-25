// 台北晶麒（興富發，康定路 103 號，26F）。Sean 2026/12/25：「台北晶麒完全不像」→ 照實景照重做。
// 平面照標準層平面圖（ㄇ 字形、開口朝西）與國土測繪中心空拍圖；外觀照 Sean 傳的北側街景與 591 社區相簿 2022–2023 年實景照：
// 北牆是深灰整片牆、方形小窗，西緣像刀刃往上收尖；臨康定路白色直柱；西南角一層層圓弧陽台；底部 4 跨石材大門框；街角留著舊街屋立面。
// 推估：層高（一樓挑高後每層 3 m）、窗的確切位置、東面（沒有照片）。
const JINGQI = (() => {
  const H = 83, Y1 = 14, FH = 3, NF = 23;
  function build(pts, pc) {
    /* u＝往西（康定路），v＝往北 */
    const K = TPELM.kit(25.0342874 + 551 / 111320, 121.4766518 + 2582 / 100890, 276), C = TPELM.C, { box, loft, tri, W } = K;
    const SL = C('#5d676c'), SD = C('#4d565b'), WH = C('#d8d8d5'), LG = C('#b9bbb9'), DK = C('#22282d'), GL = C('#33424d'), G2 = C('#8fa1ab'), ST = C('#bdb6a9'), SR = C('#8b8983'), BK = C('#a58a6c'), TL = C('#d9d5ca'), BR = C('#5c5250');
    const poly = (p, a, b, c, cap = true) => loft([p.map(q => [q[0], a, q[1]]), p.map(q => [q[0], b, q[1]])], c, cap);
    const lamp = (u, y, v, r) => { const h = Math.abs(Math.sin(u * 12.9 + y * 78.2 + v * 37.7) * 43758.5) % 1; if (h > r) return; const p = W(u, y, v), b = .5 + h, k = h * 50 % 1 < .7; pts.push(...p); pc.push(b, b * (k ? .84 : .92), b * (k ? .58 : .95)) };
    /* 一扇窗：貼在牆外。dir 0＝朝北、1＝朝南、2＝朝西、3＝朝東 */
    const win = (dir, p, q, y, w, h, c = GL) => { const s = dir % 2 ? -1 : 1; if (dir < 2) { box(p, q + s * .05, y, w, .1, h, c); lamp(p, y + h / 2, q + s * .5, .2) } else { box(q + s * .05, p, y, .1, w, h, c); lamp(q + s * .5, y + h / 2, p, .2) } };
    /* ---- 量體：北棟、東棟、南棟、西南圓弧棟；中間天井朝西開口 ---- */
    const R = 4.6, V0 = -20.6, arc = (r, cu = 13.6, cv = V0 + 4.6, n = 9, a0 = 0, a1 = 90) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; return [cu + Math.cos(a) * r, cv - Math.sin(a) * r] });
    const N0 = [[18, 21.6], [18, 5], [-27, 5], [-27, 21.6]], E0 = [[-9, 5], [-9, -9], [-27, -9], [-27, 5]], S0 = [[-10, -9], [-10, -24.4], [-27, -24.4], [-27, -9]], W0 = [[17, -.6], ...arc(3.4), [2, -19.4], [2, -.6]];
    poly(N0, 0, H, SL); poly(E0, 0, H - 3, SD); poly(S0, 0, H - 3, SL); poly(W0, 11, H, C('#7b8082')); poly(W0.map(q => [Math.min(q[0], 15), q[1]]), 0, 11, SD); poly([[2, -3], [2, -15], [-10, -15], [-10, -3]], 0, H - 3, SD);
    /* 北牆：深灰、三種方窗；西緣刀刃狀，往上收尖 */
    const edge = y => { const t = Math.max(0, (y - 5) / (H + 4 - 5)); return t < .4 ? 20.4 + 2.4 * Math.sin(t / .4 * Math.PI / 2) : 22.8 - 7 * ((t - .4) / .6) ** 2.1 };
    { const n = 26, a = [], b = []; for (let i = 0; i <= n; i++) { const y = 5 + (H + 4 - 5) * i / n; a.push([edge(y), y]) }
      for (let i = 0; i < n; i++) for (const [v, s] of [[22.3, 1], [21.4, -1]]) { const [p, y] = a[i], [q, z] = a[i + 1]; tri([p, y, v], [q, z, v], [-27, z, v], SL, [0, 0, s]); tri([p, y, v], [-27, z, v], [-27, y, v], SL, [0, 0, s]) }
      for (let i = 0; i < n; i++) { const [p, y] = a[i], [q, z] = a[i + 1]; tri([p, y, 21.4], [q, z, 21.4], [q, z, 22.3], C('#79858a'), [1, 0, 0]); tri([p, y, 21.4], [q, z, 22.3], [p, y, 22.3], C('#79858a'), [1, 0, 0]) }
      box((edge(H + 4) - 27) / 2, 21.85, H + 3.9, edge(H + 4) + 27, .9, .25, SD) }
    for (let f = 0; f < NF; f++) { const y = Y1 + f * FH + .8; for (const [u, w] of [[15.6, .8], [11.8, 1.6], [8.9, 1.6], [5.2, .9], [1.6, 1.7], [-1.3, 1.7], [-5, .9], [-8.6, 1.7], [-11.5, 1.7], [-15.4, .9], [-19, 1.7], [-22, 1.7], [-25, .8]]) win(0, u, 22.3, y, w, 1.55, (f + Math.round(u)) % 3 ? DK : GL) }
    /* 北棟西面：白色直柱夾深色陽台，南側一道白牆開一排小窗 */
    for (let k = 0; k < 6; k++) box(18.6, 20.6 - k * 2.3, 11, 1.7, .72, H - 11 + 1, WH); box(18.2, 6.6, 11, 1.4, 3, H - 11 + 1, WH);
    for (let f = 0; f < NF; f++) { const y = Y1 + f * FH; for (let k = 0; k < 5; k++) { const v = 19.45 - k * 2.3; win(2, v, 18, y + .9, 1.5, 1.9, k === 2 ? DK : GL); if (k !== 2) box(18.5, v, y - .1, 1, 1.6, 1, LG) } box(18.95, 6.3, y + 1.1, .1, .75, .75, DK) }
    /* 開口：深色凹縫與橫板 */
    for (let f = 0; f < NF; f++) { box(4, 2.2, Y1 + f * FH, 1, 5.4, .35, SR); lamp(4.6, Y1 + f * FH + 1.6, 2.2, .3) } box(3.4, 2.2, 0, .5, 5.6, H, DK);
    /* 西南圓弧棟：一層層陽台繞過街角，弧形玻璃欄板 */
    for (let f = 0; f < NF; f++) { const y = Y1 + f * FH, g = arc(R, 13.6, V0 + 4.6), out = [[18.4, -3.4], ...g, [10.2, V0 - .1], [9.4, V0 + 2]];
      poly([[16.4, -3.4], ...out], y - .35, y + .1, C('#74787a')); const e = [[18.4, -3.4], ...g, [10.2, V0 - .1]];
      for (let i = 0; i < e.length - 1; i++) { const [a, b] = e[i], [c, d] = e[i + 1], m = [(a + c) / 2 - 13.6, (b + d) / 2 + 16], cc = i ? G2 : C('#6c7173'), q = i ? 1.15 : .95; tri([a, y + .1, b], [c, y + .1, d], [c, y + q, d], cc, [m[0], 0, m[1]]); tri([a, y + .1, b], [c, y + q, d], [a, y + q, b], cc, [m[0], 0, m[1]]) }
      for (const v of [-6, -9.6, -13.2]) win(2, v, 17, y + .3, 2.5, 2.2) }
    box(17.6, -1.9, 11, 1.8, 2.8, H - 10, WH); for (let f = 0; f < NF; f++) box(18.52, -1.9, Y1 + f * FH + 1.1, .1, .7, .7, DK);
    /* 南面：圓弧旁白牆開窗、深色樓梯凹縫、深灰牆、再往東白色直柱 */
    box(6.6, -19.6, Y1 - 2, 5.4, .7, H - Y1 + 3, WH); box(9.6, -19.8, Y1 - 2, .6, .8, H - Y1 + 3, DK);
    for (let f = 0; f < NF; f++) { const y = Y1 + f * FH; win(1, 7.8, -19.95, y + .8, 1.5, 1.7, DK); win(1, 5.2, -19.95, y + .8, 1.5, 1.7, DK); for (const u of [1, -3, -7]) box(u, -15.4, y, 3.6, .8, .9, C('#5a6064')); win(1, -4, -15, y + 1, 9, 1.6, DK); if (f === NF - 1) continue;
      for (const v of [-17, -20.6, -23]) win(2, v, -10, y + .8, 1.4, 1.6, DK); for (const u of [-12, -14.6]) win(1, u, -24.4, y + .8, 1.3, 1.6, DK); for (const u of [-17.6, -20.4, -23.2, -25.8]) win(1, u, -24.4, y + .7, 1.7, 1.9, DK) }
    for (const u of [-16.2, -19, -21.8, -24.6, -27]) box(u, -24.9, 5, .8, 1.3, H - 7, WH);
    /* 東面（推估）：與北牆同色，夾白色直柱 */
    for (let k = 0; k < 7; k++) box(-27.4, 19 - k * 6.9, 5, 1.1, .8, H - 7, k % 2 ? WH : LG); for (let f = 0; f < NF - 1; f++) for (let k = 0; k < 6; k++) for (const s of [-1.6, 1.6]) win(3, 15.6 - k * 6.9 + s, -27, Y1 + f * FH + .8, 1.7, 1.6, DK);
    /* 屋頂：格柵框、東側泳池、圓形露臺（照空拍圖） */
    for (const v of [20.6, 13.5, 5.6, -1.6, -9, -16]) box(1.5, v, H + 4.4, 33, .7, .9, WH); for (const u of [18, 11.4, 4.8, -1.8, -8.4, -15]) { box(u, 2.3, H + 4.4, .7, 37, .9, WH); for (const v of [20.6, -16]) box(u, v, H, .7, .7, 4.5, WH) }
    box(-7, -3, H - 3, 15, 24, 5.6, C('#cbbfa9')); box(-22.6, -2, H - 3, 5.4, 25, .9, C('#cfc4ae')); box(-22.6, -2, H - 2.1, 4.4, 23, .1, C('#4d93a6')); box(-22, 14, H, 9, 12, .4, C('#cfc4ae'));
    /* ---- 裙樓：4 跨石材大門框（挑高約 12 m），北側再 2 跨，裡面是深色騎樓 ---- */
    { const x = 27.4, n = 21.6, s = -18.6, h = 13; box((x + 10) / 2, (n + s) / 2, h - 2.2, x - 10, n - s, 2.2, ST); box(14, (n + s) / 2, 0, 5, n - s - 1, h - 2, SD); const w = (n - s) / 4;
      for (let k = 0; k <= 4; k++) { const v = Math.max(s + 1, Math.min(n - 1, n - k * w)); box(x - 1.2, v, 0, 2.6, 2, h - 2, ST); box(x - 5.6, v, 0, 6.4, 1.6, h - 2, SR) }
      for (let k = 0; k < 4; k++) { const v = n - (k + .5) * w; box(16.6, v, .4, .2, w * .66, 8.2, C('#56636b')); lamp(17.2, 3, v - 2, 1); lamp(17.2, 6, v + 2, 1); lamp(22, 10.4, v, 1) }
      for (const u of [19.4, 11, 3, -5, -13, -21]) { box(u, 22.2, 0, 1.6, 2, h - 1.2, ST); if (u < 19) { box(u + 4, 22.1, 5.6, 6.4, .3, 4.4, C('#3f4b54')); box(u + 4, 22.2, 4.6, 6.6, .6, .9, SR); lamp(u + 4, 3, 22.8, 1); lamp(u + 4, 7.6, 22.8, .6) } } box(-1, 22.2, h - 1.8, 42, 2.2, 1.8, ST);
      box(4, -20.2, 0, 12, 3.6, h - 1, SR); for (let u = 24; u > 11; u -= 1.7) box(u, s + 1.6, h, 1.5, 1.2, .8, C('#54713c')) }
    /* 街角保留的舊街屋立面：磚色、直條窗；南側白磚牆、深灰牆基、拱門 */
    { const h = 9.6, a = 27.6, b = 12; box((a + b) / 2, -22.2, 0, a - b, 6.6, h, TL); box((a + b) / 2, -25.55, 0, a - b, .15, 3.4, BR); box(a + .1, -22.2, 3.6, .25, 6.6, h - 3.6, BK); box(a + .1, -22.2, 0, .2, 6.4, 3.4, C('#2c2f31')); for (const v of [-24.2, -22.2, -20.2]) { box(a + .25, v, 4.8, .12, 1.05, 2.6, DK); box(a + .3, v, 4.6, .4, 1.4, .25, BK) } box(a + .3, -22.2, 7.9, .7, 7, .35, BK); box(a + .2, -22.2, h, .5, 6.9, .8, BK); for (let u = b + 1; u < a; u += 2.6) box(u, -25.5, h, 1.6, .3, .5 + .7 * Math.exp(-(((u - a + 5) / 3) ** 2)), TL);
      const q = []; for (let i = 0; i <= 10; i++) { const t = Math.PI * i / 10; q.push([a - 2.6 + Math.cos(t) * 1.7, 2.2 + Math.sin(t) * 1.7]) } for (let i = 0; i < 10; i++) tri([a - 2.6, 2.2, -25.68], [q[i][0], q[i][1], -25.68], [q[i + 1][0], q[i + 1][1], -25.68], DK, [0, 0, -1]); box(a - 2.6, -25.62, 0, 3.4, .1, 2.2, DK) }
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: T.DoubleSide }); dimN(m, .5); K.mesh(m).castShadow = true;
    /* 北牆上的招牌字 */
    { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#eef1f2'; x.font = '700 50px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; [...'興富發'].forEach((t, i) => x.fillText(t, 94, 34 + i * 58)); [...'台北晶麒'].forEach((t, i) => x.fillText(t, 34, 34 + i * 58)); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; const sm = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), q = new T.Mesh(new T.PlaneGeometry(6, 12), sm); q.position.set(...W(13.4, H - 6.6, 22.55)); q.lookAt(new T.Vector3(...W(13.4, H - 6.6, 60))); S.add(q) }
    const F = [[27.4, 21.8], [27.4, -25], [10, -25], [10, -15], [-10, -15], [-10, -24.6], [-27.4, -24.6], [-27.4, 21.8]].flatMap(([u, v]) => { const p = W(u, 0, v); return [p[0], p[2]] });
    SWB[1].f = F
  }
  return { build }
})();
