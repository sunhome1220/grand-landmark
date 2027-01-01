/* 台北城時間軸：北門一帶的細節（Sean 2026/12/29：「北門和旁邊的幾棟房子補一下細節，北門上的字也要」「細節先補西、北、南即可」，東側先不細做）。
   依據（照片：維基共享資源「臺北府城北門與舊郵政總局」「臺灣總督府交通局鐵道部」「2021年12月的臺北郵局」；輪廓：OSM；樓高：都發局 LoD1）：
   北門＝灰黑石塊砌的城座、暗紅灰泥牆、兩方一圓小窗、拱門正上方的門額「承恩門」（由右至左，金字黑底，落款光緒 8 年）、橘紅筒瓦、灰黑燕尾脊、側面窄拱窗。
   鐵道部＝第一期（中央、東翼）1918、第二期（南翼）1919 開工，1920 完工，下磚上木，轉角朝東南對著北門，兩座塔樓夾一面木骨架山牆，一樓拱廊、二樓陽台、灰石板瓦與老虎窗。
   臺北郵局＝1930 年，原本三層，1969 年加蓋第四層；入口拱廊同時拆除、改成灰色石牆，2021 年復原。撫臺街洋樓 1910 年。citizenM 約 26 層（OSM）。
   示意：各部細部尺寸、北門內側（朝城內那面沒有照片）、石塊大小、台北商業大樓與 citizenM 的完工年（畫 1975、2017）、鐵道部園區其他房子的屋頂與牆 */
FC.FORT = (B, g, h, E, T0, bh, aw, ah) => {
  const C = GY.col, hw = g.w / 2, hd = g.d / 2, RD = C('#99382b'), RD2 = C('#8a3126'), GY1 = C('#8d8a82'), DK = C('#191513'), WH = C('#e5dfd1'), RF = C('#bd5532'), RF2 = C('#9d4124'), RC = C('#6e6b66'), RC2 = C('#d6d1c6'), GO = C('#e0b54a'), BK = C('#26211d');
  /* 石座錯縫砌石已移至 FC.gate 共用，北門專注於紅牆、閩南筒瓦、燕尾脊與承恩門匾額 */
  /* 紅牆：接著石座往上收，牆頂跟著屋簷往兩端翹 */
  const a0 = hw * .965, b0 = hd * .95, H = 4.6, k1 = .975, lift = .75, N = 10, top = t => bh + H - .15 + lift * .92 * Math.pow(Math.abs(t), 3); B.E = E[1];
  const wall = (P, L) => { for (let i = 0; i < N; i++) { const a = -1 + 2 * i / N, b = -1 + 2 * (i + 1) / N; B.quad(P(a * L, bh, 1), P(b * L, bh, 1), P(b * L, top(b), k1), P(a * L, top(a), k1), RD); B.quad(P(a * L, top(a) - .18, k1 * 1.008), P(b * L, top(b) - .18, k1 * 1.008), P(b * L, top(b) + .05, k1 * 1.012), P(a * L, top(a) + .05, k1 * 1.012), WH) } };
  for (const s of [-1, 1]) { wall((u, y, k) => h(u * k, y, s * b0 * k), a0); wall((u, y, k) => h(s * a0 * k, y, u * k), b0) }
  /* 屋頂：下圈四坡、上面人字脊，加上閩南橘紅筒瓦肋條與灰白燕尾脊 */
  const y = bh + H, a = a0 + .55, b = b0 + .55; GY.hip(B, h, 0, 0, y, a, b, a * .74, b * .5, 1.75, lift, RF, RC);
  GY.gable(B, h, -a * .8, a * .8, -b * .58, 0, b * .58, y + 1.35, y + 3.7, RF, { lift: .8, rh: .5, n: 22, ridge: RC, tail: 1.5 });
  /* 交替筒瓦肋條 */
  const nRib = 18;
  for (let i = 0; i < nRib; i++) {
    if (i % 2) continue;
    const t0 = -1 + 2 * i / nRib, t1 = -1 + 2 * (i + .62) / nRib;
    const l0 = lift * Math.pow(Math.abs(t0), 3), l1 = lift * Math.pow(Math.abs(t1), 3);
    for (const s of [-1, 1]) {
      B.quad(h(t0 * a, y + l0 + .05, s * (b + .03)), h(t1 * a, y + l1 + .05, s * (b + .03)), h(t1 * a * .74, y + 1.79 + l1 * .3, s * (b * .5 + .03)), h(t0 * a * .74, y + 1.79 + l0 * .3, s * (b * .5 + .03)), RF2);
      B.quad(h(t0 * a * .79, y + 1.39 + l0 * .8, s * (b * .58 + .03)), h(t1 * a * .79, y + 1.39 + l1 * .8, s * (b * .58 + .03)), h(t1 * a * .79, y + 3.74 + l1 * .3, s * .08), h(t0 * a * .79, y + 3.74 + l0 * .3, s * .08), RF2);
    }
  }
  for (const q of [-1, 1]) { B.tri(h(q * a * .77, y + 1.4, -b * .52), h(q * a * .77, y + 1.4, b * .52), h(q * a * .77, y + 3.6, 0), RD2); /* 垂脊：灰脊配白邊 */ for (const s of [-1, 1]) for (const uu of [a * .79, a * .42]) { const p = t => { const v = s * b * (.03 + .6 * t), e = 1 - t; return [q * uu, y + 1.35 + 2.35 * (e * .8 + e * e * .2) + .8 * Math.pow(uu / (a * .8), 3) + (t > .8 ? (t - .8) * 2.6 : 0), v] }; for (let i = 0; i < 6; i++) { const m = p(i / 6), n = p((i + 1) / 6); for (const d of [-.14, .14]) B.quad(h(m[0] + d, m[1], m[2]), h(n[0] + d, n[1], n[2]), h(n[0] + d, n[1] + .4, n[2]), h(m[0] + d, m[1] + .4, m[2]), RC); B.quad(h(m[0] - .14, m[1] + .42, m[2]), h(n[0] - .14, n[1] + .42, n[2]), h(n[0] + .14, n[1] + .42, n[2]), h(m[0] + .14, m[1] + .42, m[2]), RC2) } } }
  /* 四角翹起的脊尾 */ for (const q of [-1, 1]) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = (t, e) => h(q * (a * 1.03 + t * .75), y + lift + .1 + t * t * 1 + e, s * (b * 1.03 + t * .55)); B.quad(p(i / 3, 0), p((i + 1) / 3, 0), p((i + 1) / 3, .3 * (1 - (i + 1) / 3)), p(i / 3, .3 * (1 - i / 3)), RC2) }
  /* 窗：外側兩方一圓，側面窄拱窗 */
  const v = b0 * .99 + .06, box = (u, yy, w, t, c, o) => B.quad(h(u - w / 2, yy, v + o), h(u + w / 2, yy, v + o), h(u + w / 2, yy + t, v + o), h(u - w / 2, yy + t, v + o), c), y0 = bh;
  B.g = .7; for (const u of [-a0 * .5, a0 * .5]) { B.g = 0; box(u, y0 + 1.5, 1.34, 1.5, GY1, .03); B.g = .7; box(u, y0 + 1.65, 1, 1.2, DK, .06) }
  for (const [q, c, o] of [[.74, GY1, .03], [.62, DK, .06]]) { B.g = c === DK ? .7 : 0; for (let i = 0; i < 18; i++) { const A = i / 18 * 6.2832, D = (i + 1) / 18 * 6.2832; B.tri(h(0, y0 + 2.45, v + o), h(Math.cos(A) * q, y0 + 2.45 + Math.sin(A) * q, v + o), h(Math.cos(D) * q, y0 + 2.45 + Math.sin(D) * q, v + o), c) } }
  for (const s of [-1, 1]) { const w = a0 * .99 + .06, P = [[-.32, .1], [.32, .1], [.32, 2.3], [.22, 2.62], [0, 2.85], [-.22, 2.62], [-.32, 2.3]]; for (let i = 1; i < P.length - 1; i++) B.tri(h(s * w, y0 + P[0][1], P[0][0]), h(s * w, y0 + P[i][1], P[i][0]), h(s * w, y0 + P[i + 1][1], P[i + 1][0]), DK) }
  /* 內側（示意）：中間一道門、兩邊方窗 */
  for (const [u, w, t, yy] of [[0, 1.7, 2.6, 0], [-a0 * .5, 1, 1.2, 1.6], [a0 * .5, 1, 1.2, 1.6]]) B.quad(h(u - w / 2, y0 + yy, -v - .05), h(u + w / 2, y0 + yy, -v - .05), h(u + w / 2, y0 + yy + t, -v - .05), h(u - w / 2, y0 + yy + t, -v - .05), DK); B.g = 0;
  /* 門額：灰石雕邊、黑底、金字＋暖金打燈 */
  if (g.face === 0) {
    const y1 = y0 + .02, z = b0 + .14; B.box(h, 0, z, y1, 3.2, .32, 1.42, GY1); B.box(h, 0, z + .17, y1 + .2, 2.6, .06, 1.0, BK); for (const q of [y1 + .04, y1 + 1.24]) B.box(h, 0, z + .18, q, 2.95, .08, .12, WH);
    /* 從城外看，u 往左 */ const s = .0068; B.g = 1.25; FCNORTH.T.forEach((t, i) => { for (let k = 0; k < t.length; k += 6) { const p = j => h((i - 1) * .76 - t[k + j] * s, y1 + .71 + t[k + j + 1] * s, z + .225); B.tri(p(0), p(4), p(2), C('#ffe28a')) } }); for (const q of [-1, 1]) B.box(h, q * 1.16, z + .21, y1 + .38, .04, .02, .64, C('#ffe28a')); B.g = 0
  }
  /* 北門夜間暖金洗牆燈位 */
  B.g = 1.15;
  for (const s of [-1, 1]) for (const u of [-a0 * .62, a0 * .62]) B.box(h, u, s * (b0 + .14), y0 + .08, .28, .2, .16, C('#f4dfb0'));
  B.g = 0;
};

/* ---------- 五座城門石雕中文匾額與宮殿式簷下匾（CanvasTexture，支援時間軸與主頁） ---------- */
FC.plaques = (targets, timeline) => {
  const mkTex = (text, grand, style = 'stone') => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 192;
    const x = cv.getContext('2d');
    if (style === 'eave') {
      /* 1966 年後嵌在白垛口中間的匾：朱紅底描金框＋米白心＋金字 */
      x.fillStyle = '#8e2d22'; x.fillRect(0, 0, 512, 192);
      x.strokeStyle = '#d9ab4c'; x.lineWidth = 5; x.strokeRect(10, 10, 492, 172); x.setLineDash([16, 9]); x.lineWidth = 9; x.strokeRect(24, 24, 464, 144); x.setLineDash([]);
      x.fillStyle = '#efe9da'; x.fillRect(48, 42, 416, 108); x.lineWidth = 3; x.strokeRect(48, 42, 416, 108);
    } else {
      /* 石雕額匾：淺石雕框＋深炭底＋金角螭龍飾（宏偉城門）＋亮金書法 */
      x.fillStyle = '#dcd5c3'; x.fillRect(0, 0, 512, 192);
      x.strokeStyle = grand ? '#d8b048' : '#8a8172'; x.lineWidth = grand ? 12 : 8;
      x.strokeRect(10, 10, 492, 172);
      x.fillStyle = '#1c1713';
      x.fillRect(28, 28, 456, 136);
      if (grand) {
        x.fillStyle = '#e3bc52';
        for (const [cx, cy] of [[38, 38], [474, 38], [38, 154], [474, 154]]) { x.beginPath(); x.arc(cx, cy, 10, 0, Math.PI * 2); x.fill() }
      }
    }
    x.fillStyle = style === 'eave' ? '#c08a1e' : '#ffe48a';
    x.font = (style === 'eave' ? 'bold 88px' : 'bold 104px') + ' "Noto Serif TC","DFKai-SB","BiauKai","PMingLiU",serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const chars = [...text].reverse();
    chars.forEach((ch, idx) => x.fillText(ch, 116 + idx * 140, 100));
    const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4; return tx;
  };
  const putBoard = (g, text, style, pw, ph, py, pv, s, ea, eb, grand) => {
    const tx = mkTex(text, grand, style);
    const s0 = FC.side(g.face), t0 = FC.gt(g), h = (u, y, v) => s0(t0 + u, y, v);
    const m = timeline
      ? (() => { const mt = GY.patch(new T.MeshStandardMaterial({ map: tx, vertexColors: true, roughness: .42, side: T.DoubleSide }), FC.uE); mt.customProgramCacheKey = () => 'gyPlaque' + style; return mt })()
      : (() => { const mt = new T.MeshStandardMaterial({ map: tx, roughness: .38, emissive: 0xffd28a, emissiveMap: tx, emissiveIntensity: 0, side: T.DoubleSide }); nightMats.push(mt); if (night) mt.emissiveIntensity = .85; return mt })();
    const geo = new T.PlaneGeometry(pw, ph);
    const n = geo.attributes.position.count;
    const p0 = h(0, py, pv), p1 = h(1, py, pv);
    const ang = Math.atan2(-(p1[2] - p0[2]), p1[0] - p0[0]);
    if (timeline) {
      geo.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
      const eA = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { eA[i * 3] = ea; eA[i * 3 + 1] = eb; eA[i * 3 + 2] = .95 }
      geo.setAttribute('aE', new T.BufferAttribute(eA, 3));
    }
    for (const dst of targets) {
      const mesh = new T.Mesh(geo, m);
      mesh.position.set(p0[0], p0[1], p0[2]);
      /* 修正面向：外側 s>0 時 +Z 須朝城外，避免字體鏡像反轉 */
      mesh.rotation.y = ang + (s > 0 ? Math.PI : 0);
      dst.add(mesh);
    }
  };
  /* 城樓牆面（FCNORTH.P）：逐層填色，柔邊的只留暈開的部分 */
  let faceTx = null; const faceMap = () => {
    if (faceTx) return faceTx;
    const cv = document.createElement('canvas'); cv.width = 1536; cv.height = 456;
    const x = cv.getContext('2d'), hx = c => '#' + c.toString(16).padStart(6, '0');
    for (const [a, b, r, ...q] of FCNORTH.P) {
      const o = r ? 4000 : 0, l = x.createLinearGradient(0, 90, 0, 390); l.addColorStop(0, hx(a)); l.addColorStop(1, hx(b));
      x.fillStyle = l; x.shadowColor = hx(a); x.shadowBlur = r * 2; x.shadowOffsetX = o; x.beginPath();
      for (const p of q) { for (let i = 0; i < p.length; i += 2) x[i ? 'lineTo' : 'moveTo'](p[i] - o, p[i + 1]); x.closePath() }
      x.fill('evenodd');
    }
    const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4;
    return faceTx = tx
  };
  FC.faceMap = faceMap;
  let faceM = null; const wallFace = g => {
    const tx = faceMap(), o = { map: tx, roughness: .8, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .3, transparent: true, side: T.DoubleSide };
    const m = faceM = faceM || (timeline ? GY.patch(new T.MeshStandardMaterial(Object.assign(o, { vertexColors: true })), FC.uE) : new T.MeshStandardMaterial(o));
    if (timeline) m.customProgramCacheKey = () => 'gyWallFace';
    const W = FC.GH.wall(g, !g.re), E = g.gone ? FC.F(1882, 1900) : [3.58, 9], f = FC.side(g.face), t = FC.gt(g), p = f(t, W.y, W.v), e = f(t + 1, W.y, W.v), geo = new T.PlaneGeometry(W.w, W.w * .2968);
    if (timeline) { geo.setAttribute('color', new T.BufferAttribute(new Float32Array(12).fill(1), 3)); geo.setAttribute('aE', new T.BufferAttribute(new Float32Array([0, 1, 2, 3].flatMap(() => [E[0], E[1], 0])), 3)) }
    for (const dst of targets) { const q = new T.Mesh(geo, m); q.position.set(...p); q.rotation.y = Math.atan2(p[2] - e[2], e[0] - p[0]) + Math.PI; dst.add(q) }
  };
  for (const g of FC.GATES) {
    if (!timeline && g.gone) continue;
    const bh = g.k === 'grand' ? 6 : 5.6, hd = g.d / 2;
    /* 北門（承恩門）：外側由 FC.FORT 畫向量字，內側補齊石雕匾額 */
    if (g.face === 0) {
      putBoard(g, '承恩門', 'stone', 3.1, 1.24, bh + .68, -(hd * .95 + .18), -1, FC.e(1882) + GY.RAMP, 9, false);
      wallFace(g);
      continue;
    }
    if (!g.pl) continue;
    /* 1884 年的石額：拱門正上方、城樓牆腳（只有朝城外那面）；東、南、小南門到 1966 年為止 */
    if (timeline) { const [ea, eb] = g.gone ? FC.F(1882, 1900) : FC.S(1884, 1965.3); putBoard(g, g.pl, 'stone', 3.2, 1.16, bh + 1.02, hd * .95 + (g.k === 'open' ? .06 : .16), 1, ea, eb, false) }
    /* 1966 年後：嵌在白垛口中間，內外兩面 */
    if (g.re) { const [ea, eb] = FC.S(1966, null); for (const s of [-1, 1]) putBoard(g, g.pl, 'eave', 3.2, 1.2, bh + 1.14, s * (hd + .21), s, ea, eb, true) }
    wallFace(g);
  }
  FC.HALL.sheet(targets, timeline);
};

/* ---------- 共用道路／高架橋工具（主頁 FC.home() 與時間軸 fc-west.js 共用） ---------- */
if (!FC.path) {
  FC.path = (P, st = 20) => { const c = new T.CatmullRomCurve3(P.map(p => new T.Vector3(p[0], p[2] || 0, p[1])), false, 'centripetal'); return c.getSpacedPoints(Math.max(2, Math.round(c.getLength() / st))).map(v => [v.x, v.z, v.y]) };
  FC.ribbon = (B, q, w, y, col, o = 0) => { const e = q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; return [-1, 1].map(s => [p[0] + nx * (o + s * w / 2), p[2] + y, p[1] + nz * (o + s * w / 2)]) }); for (let i = 0; i < q.length - 1; i++) B.quad(e[i][0], e[i + 1][0], e[i + 1][1], e[i][1], col); return e };
  FC.deck = (B, q, w, piers = 30) => {
    const C = GY.col, RD = C('#6a6d70'), CO = C('#b7b2a6'), DK = C('#8f8b82'); FC.ribbon(B, q, w, 0, RD); FC.ribbon(B, q, .35, .06, C('#dcd8c8')); let run = piers / 2;
    FC.ribbon(B, q, w * .8, -1.35, DK);
    const e = q.map((p, i) => { const s = Math.max(0, i - 1), t = Math.min(q.length - 1, i + 1), L = Math.hypot(q[t][0] - q[s][0], q[t][1] - q[s][1]) || 1, nx = -(q[t][1] - q[s][1]) / L * w / 2, nz = (q[t][0] - q[s][0]) / L * w / 2; return [-1, 1].map(k => (y) => [p[0] + nx * k, Math.max(.02, p[2] + y), p[1] + nz * k]) });
    for (let i = 0; i < q.length - 1; i++) { for (const k of [0, 1]) { B.quad(e[i][k](-1), e[i + 1][k](-1), e[i + 1][k](.95), e[i][k](.95), CO); if (q[i][2] < 3.2) B.quad(e[i][k](-9), e[i + 1][k](-9), e[i + 1][k](-1), e[i][k](-1), CO) } run += Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]); if (run > piers && q[i][2] > 3.2) { run = 0; const f = GY.frame(q[i][0], q[i][1], Math.atan2(q[i + 1][1] - q[i][1], q[i + 1][0] - q[i][0])); B.box(f, 0, 0, 0, 1.6, w * .34, q[i][2] - 2, CO); B.box(f, 0, 0, q[i][2] - 2.2, 1.9, w * .82, .9, CO) } }
  };
}

/* ---------- 北門廣場與臺北行旅廣場改建四階段（2026/12/29） ----------
   opts.stage: 0|1|2|3（主頁單一階段，常亮 E=[-9,9]）；未指定（時間軸）則一次寫入四個階段並用 FC.S() 緊密切換。
   opts.west: true 時代表由 fc-west.js 呼叫（階段 0 不重複畫北門高架橋與臺北西站）。 */
FC.plaza = (B, opts = {}) => {
  const C = GY.col, g = FC.GATES[0], f = (u, y, v) => FC.w(g.u + u, y, g.v + v);
  const sh = (fn, du, dv) => (u, y, v) => fn(u + du, y, v + dv);
  const tq = FC.w(-105, 0, -694), tp = GY.frame(tq[0], tq[2], FC.A);
  const solo = opts.stage != null, want = st => !solo || opts.stage === st;
  const setE = (a, b) => { B.E = solo ? [-9, 9] : FC.S(a, b) };
  /* 共用配色 */
  const ASPH = C('#55585c'), LN = C('#dcd8c8'), CURB = C('#a39d92'), CO = C('#b7b2a6'), DKCO = C('#8e8a80');
  const GR0 = C('#83a358'), GR1 = C('#6f9147'), GR2 = C('#587838'), TRK = C('#5c4636');
  const PAVE = C('#ccc5b8'), PAV2 = C('#bdb5a6'), PAV3 = C('#9c9588'), DRKS = C('#625e57');
  const QILI = C('#7f7a70'), QIL2 = C('#6a655c'), FNCG = C('#2e7d57'), FNCY = C('#e6b23a'), FNCK = C('#232527');
  const STLR = C('#474c52'), MESH = C('#c7ccd0'), YEL = C('#e2a829'), WOOD = C('#8c623d'), LITE = C('#f4dfb0');
  /* 小工具：景觀樹、圓形草丘、矮石凳、怪手 */
  const tree = (fn, u, v, y0 = .4, h = 3.2, r = 2.4, c = GR1) => {
    B.box(fn, u, v, y0, .38, .38, h, TRK);
    B.cyl(fn, u, v, y0 + h - .4, r * .6, r * .95, r * .65, c, 7);
    B.cyl(fn, u, v, y0 + h + r * .25, r * .95, r * .3, r * .75, GR0, 7);
  };
  const disc = (fn, u, v, y, h, r, c, n = 16, r2 = r * .88) => {
    B.cyl(fn, u, v, y, r, r2, h, c, n);
  };
  const exc = (fn, u, v, ang) => {
    const e = (x, y, z) => { const cs = Math.cos(ang), sn = Math.sin(ang); return fn(u + cs * x - sn * z, y, v + sn * x + cs * z) };
    B.box(e, 0, 0, .35, 3.8, 2.3, .7, FNCK); /* 履帶 */
    B.box(e, -.4, 0, 1.05, 2.7, 2.1, 1.35, YEL); /* 車身 */
    B.box(e, .4, .4, 2.4, 1.2, .95, 1.15, YEL); /* 駕駛室 */
    B.g = .3; B.box(e, 1.02, .4, 2.55, .08, .75, .75, C('#304048')); B.g = 0;
    /* 破碎臂 */
    for (let i = 0; i < 6; i++) { const t = i / 5; B.box(e, 1.1 + t * 2.6, 0, 2.1 + t * 2.2, .9, .36, .46, YEL) }
    for (let i = 0; i < 5; i++) { const t = i / 4; B.box(e, 3.7 + t * 1.6, 0, 4.3 - t * 2.6, .46, .34, .85, YEL) }
    B.box(e, 5.4, 0, 1.1, .32, .32, 1.1, STLR);
  };

  /* ===== 階段 0：改建前（1978.8–2016.08）高架橋包夾圓環 ===== */
  if (want(0)) {
    setE(1978.8, 2016.08);
    /* 環繞北門的柏油圓環車道與白線 */
    disc(f, 0, 1, .22, .06, 26, ASPH, 24, 26);
    disc(f, 0, 1, .26, .04, 23.8, LN, 24, 23.8);
    disc(f, 0, 1, .28, .04, 23.3, ASPH, 24, 23.3);
    /* 狹小槽化島水泥基座與花台 */
    disc(f, 0, 0, .30, .24, 15.5, CURB, 20, 15);
    disc(f, 0, 0, .54, .06, 14.3, PAVE, 20, 14.1);
    for (const [u, v] of [[-10.5, -5.5], [10.5, -5.5], [-10.5, 5.5], [10.5, 5.5]]) {
      B.box(f, u, v, .6, 4.2, 2.6, .48, CURB);
      B.box(f, u, v, 1.08, 3.6, 2.0, .14, GR1);
      tree(f, u, v, 1.15, 2.5, 1.8, GR2);
    }
    /* 防撞警示桿 */
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.2832;
      B.box(f, Math.cos(a) * 14.8, Math.sin(a) * 14.8, .54, .22, .22, .95, i % 2 ? FNCY : FNCK);
    }
    /* 若由主頁 FC.home() 單獨繪製，補上繞過北門北側的高架橋與舊臺北西站 */
    if (!opts.west) {
      FC.deck(B, FC.path([[-561, -805, 9.4], [-440, -778, 8], [-330, -757, 7.6], [-250, -741, 7.6], [-195, -733, 7.6], [-145, -713, 7.6], [-88, -686, 7.4], [-20, -663, 6], [60, -640, 3], [125, -622, .6]], 12), 21);
      B.box(tp, 0, 0, 0, 76, 20, 9, C('#c9c4b8'));
      B.g = .35;
      for (const y of [1, 5.4]) for (let i = 0; i < 14; i++) B.box(tp, -36 + (i + .5) * 72 / 14, 10.1, y, 3.6, .16, 2.4, y > 2 ? C('#5d6d75') : C('#3a3f42'));
      B.g = 0;
      B.box(tp, 0, 14, 4, 78, 9, .5, C('#7f9aa8'));
    }
  }

  /* ===== 階段 1：2016 春節 6 天拆引道（2016.08–2016.55） ===== */
  if (want(1)) {
    setE(2016.08, 2016.55);
    /* 北門古蹟防震保護鋼架與半圍護防塵網 */
    const pw = 9.8, pd = 8.0;
    for (const u of [-pw, 0, pw]) for (const v of [-pd, pd]) B.box(f, u, v, .3, .38, .38, 12.2, STLR);
    for (const u of [-pw, pw]) B.box(f, u, 0, .3, .38, .38, 12.2, STLR);
    for (const y of [3.5, 7.0, 10.5, 12.2]) {
      for (const s of [-1, 1]) {
        B.box(f, 0, s * pd, y, pw * 2, .28, .28, STLR);
        B.box(f, s * pw, 0, y, .28, pd * 2, .28, STLR);
      }
    }
    for (const s of [-1, 1]) {
      B.quad(f(-pw, .3, s * (pd + .14)), f(pw, .3, s * (pd + .14)), f(pw, 6.2, s * (pd + .14)), f(-pw, 6.2, s * (pd + .14)), MESH);
      B.quad(f(s * (pw + .14), .3, -pd), f(s * (pw + .14), .3, pd), f(s * (pw + .14), 6.2, pd), f(s * (pw + .14), 6.2, -pd), MESH);
    }
    /* 拆除工區土石鋪底與黃黑警示圍籬 */
    B.box(f, 0, -24, .24, 92, 24, .12, C('#91887a'));
    for (let u = -44; u <= 44; u += 4) {
      B.box(f, u, -12, .32, 3.8, .22, 1.8, (u / 4) & 1 ? FNCY : FNCK);
      B.box(f, u, -36, .32, 3.8, .22, 1.8, (u / 4) & 1 ? FNCK : FNCY);
    }
    /* 殘餘斷裂高架橋墩與碎裂橋面段落 */
    for (const [u, v, h] of [[-26, -24, 5.4], [-4, -25, 4.2], [18, -23, 3.6], [36, -21, 2.8]]) {
      B.box(f, u, v, .35, 2.2, 6.5, h, CO);
      B.box(f, u, v, .35 + h, 2.6, 13.5, 1.0, DKCO);
    }
    /* 局部未拆完橋面殘段 */
    B.box(f, -26, -24, 5.8, 16, 15, 1.15, CO);
    B.box(f, 18, -23, 4.2, 14, 15, 1.15, DKCO);
    /* 混凝土碎塊堆 */
    const rn = GY.rand(2016);
    for (let i = 0; i < 65; i++) {
      const u = -34 + rn() * 68, v = -31 + rn() * 14, s = .6 + rn() * 1.9;
      B.box(f, u, v, .35 + rn() * .9, s, s * (.6 + rn() * .6), .4 + rn() * .7, i % 3 ? DKCO : CO);
    }
    /* 2 台黃色大型怪手＋夜間施工投光燈柱 */
    exc(f, -12, -23, .35);
    exc(f, 9, -22, 2.8);
    B.g = 1.2;
    for (const [u, v] of [[-22, -13], [22, -13], [0, -35]]) {
      B.box(f, u, v, .35, .28, .28, 7.6, STLR);
      B.box(f, u, v, 7.9, 1.4, .55, .45, LITE);
    }
    B.g = 0;
  }

  /* ===== 階段 2：廣場與路型改建施工（2016.55–2017.65） ===== */
  if (want(2)) {
    setE(2016.55, 2017.65);
    /* 北移拉直的忠孝西路新柏油帶 */
    B.box(f, 4, -36, .24, 120, 14, .08, ASPH);
    B.box(f, 4, -36, .32, 118, .35, .03, LN);
    /* 工區碎石路床 */
    B.box(f, 4, 2, .26, 66, 48, .10, C('#9b9385'));
    /* 綠色工地圍籬包圍未來廣場 */
    for (const [u0, v0, u1, v1] of [[-29, -22, 37, -22], [37, -22, 37, 26], [37, 26, -29, 26], [-29, 26, -29, -22]]) {
      const L = Math.hypot(u1 - u0, v1 - v0), n = Math.max(2, Math.round(L / 3.2)), du = (u1 - u0) / n, dv = (v1 - v0) / n;
      for (let i = 0; i < n; i++) {
        const um = u0 + du * (i + .5), vm = v0 + dv * (i + .5);
        const horiz = Math.abs(du) > Math.abs(dv);
        B.box(f, um, vm, .32, horiz ? Math.abs(du) - .1 : .18, horiz ? .18 : Math.abs(dv) - .1, 2.2, i % 6 === 0 ? C('#d8d6ce') : FNCG);
      }
    }
    /* 清代北城牆基礎考古試掘坑（木柵欄圍設＋深色石砌遺構） */
    B.box(f, 20, -2, .36, 14, 7.5, .08, C('#4e4439'));
    for (let u = 14.5; u <= 25.5; u += 2.2) B.box(f, u, -2, .44, 1.9, 1.6, .55, QIL2);
    for (const s of [-1, 1]) {
      B.box(f, 20, -2 + s * 4.0, .36, 14.6, .18, 1.0, WOOD);
      B.box(f, 20 + s * 7.2, -2, .36, .18, 8.2, 1.0, WOOD);
    }
    /* 堆疊花崗岩地磚棧板 */
    for (const [u, v] of [[-18, 12], [-14, 12], [-18, 16], [12, 16], [16, 16]]) {
      B.box(f, u, v, .36, 2.4, 2.0, .22, WOOD);
      B.box(f, u, v, .58, 2.1, 1.8, .95, PAVE);
    }
    /* 東側行旅廣場工區碎石與圍籬 */
    B.box(tp, 0, 6, .26, 110, 34, .10, C('#9b9385'));
    for (const s of [-1, 1]) B.box(tp, 0, 6 + s * 17, .32, 110, .22, 2.0, FNCG);
    for (const s of [-1, 1]) B.box(tp, s * 55, 6, .32, .22, 34, 2.0, FNCG);
  }

  /* ===== 階段 3：北門廣場與臺北行旅廣場完工（2017.65 起，今日預設） ===== */
  if (want(3)) {
    setE(2017.65, null);
    /* 多層次花崗岩大廣場鋪面 */
    B.box(f, 4, 2, .26, 68, 52, .08, PAV3);
    B.box(f, 4, 2, .34, 64, 48, .06, PAVE);
    B.box(f, 0, 0, .40, 26, 22, .04, PAV2);
    /* 北側昔日甕城（外廓）半弧深色石帶 */
    for (let i = 0; i < 14; i++) {
      const a0 = Math.PI + i / 14 * Math.PI, a1 = Math.PI + (i + 1) / 14 * Math.PI, r0 = 12.6, r1 = 13.8;
      B.quad(f(Math.cos(a0) * r0, .45, -5 + Math.sin(a0) * r0 * .78), f(Math.cos(a1) * r0, .45, -5 + Math.sin(a1) * r0 * .78),
             f(Math.cos(a1) * r1, .45, -5 + Math.sin(a1) * r1 * .78), f(Math.cos(a0) * r1, .45, -5 + Math.sin(a0) * r1 * .78), DRKS);
    }
    /* 清代北城牆唭哩岸石基座意象（東西向分段延伸＋嵌地石條） */
    for (const [u, l] of [[-21, 22], [22, 24]]) {
      B.box(f, u, 0, .40, l, 4.2, .12, DRKS);
      B.box(f, u, 0, .52, l - 1.2, 2.8, .48, QILI);
      B.box(f, u, 0, 1.00, l - 3.6, 2.4, .22, QIL2);
    }
    /* 三座緩坡景觀草丘（東北、東南、西側）＋石砌擋土坐階＋喬木 */
    const mound = (u, v, r, h) => {
      disc(f, u, v, .40, .28, r, CURB, 14, r * .97);
      disc(f, u, v, .68, h * .45, r * .94, GR1, 14, r * .72);
      disc(f, u, v, .68 + h * .45, h * .45, r * .72, GR0, 14, r * .36);
    };
    mound(24, -12, 8.2, .85);
    mound(23, 15, 9.5, 1.05);
    mound(-18, 15, 8.8, .95);
    for (const [u, v, y, h, r] of [[24, -12, 1.45, 3.0, 2.6], [27, -14, .9, 2.6, 2.0], [22, 16, 1.6, 3.2, 2.8], [26, 13, 1.0, 2.5, 2.1], [-18, 15, 1.5, 3.1, 2.6], [-21, 13, .95, 2.4, 1.9], [-21, -13, .45, 2.8, 2.2]]) {
      tree(f, u, v, y, h, r, GR1);
    }
    /* 弧形花崗岩座椅 */
    for (const [u, v, lu, lv] of [[-12, -14, 5.2, .8], [13, -15, 5.2, .8], [10, 14, 5.6, .8], [-6, 17, 5.2, .8]]) {
      B.box(f, u, v, .40, lu, lv, .48, PAV3, PAVE);
    }
    /* 「巖疆鎖鑰」／歷史解說碑座 */
    B.box(f, -11, 11.5, .40, 2.8, 1.6, .35, DRKS);
    B.box(f, -11, 11.5, .75, 2.1, .9, 1.45, QIL2);
    B.box(f, -11, 11.5, 2.20, 2.3, 1.1, .22, DRKS);
    for (const u of [-7, 9]) { B.box(f, u, 13.5, .40, .18, .18, 1.35, STLR); B.box(f, u, 13.5, 1.75, 1.2, .55, .14, C('#3a3e44')) }
    /* 廣場周邊景觀燈柱與打亮承恩門城座的夜間暖金投光燈 */
    B.g = 1.1;
    for (const [u, v] of [[-24, -18], [0, -20], [28, -18], [32, 2], [28, 22], [-24, 22]]) {
      B.box(f, u, v, .40, .2, .2, 3.8, STLR);
      B.box(f, u, v, 4.2, .45, .45, .45, LITE);
    }
    B.g = 1.35;
    for (const [u, v] of [[-9.5, -7.2], [9.5, -7.2], [-9.5, 7.2], [9.5, 7.2]]) {
      B.box(f, u, v, .40, .55, .55, .28, LITE);
    }
    B.g = 0;

    /* 東側銜接「臺北行旅廣場」（原臺北西站改建）：大草坪、喬木列、木質平台與現代玻璃候車長廊 */
    B.box(tp, 0, 6, .28, 112, 34, .08, PAVE);
    B.box(tp, -12, 7, .36, 76, 26, .08, GR0);
    B.box(tp, 38, 6, .36, 26, 24, .12, WOOD);
    for (let u = -42; u <= 20; u += 12) { tree(tp, u, -2, .42, 3.0, 2.3, GR1); tree(tp, u, 15, .42, 2.9, 2.2, GR2) }
    /* 現代玻璃頂候車長廊 */
    for (let u = -36; u <= 36; u += 9) B.box(tp, u, -10.2, .36, .32, .32, 3.2, STLR);
    B.box(tp, 0, -10.2, 3.56, 78, 3.8, .22, C('#b9cbd4'), C('#dce6eb'));
    B.g = .85; B.box(tp, 0, -10.2, 3.46, 74, .6, .08, LITE); B.g = 0;
  }
};

FC.north = Q => {
  const B = Q || new FC.Batch(), C = GY.col, F = FC.F, fr = (x, z, a) => GY.frame(x - FC.OX, z - FC.OZ, a), sh = (f, du, dv) => (u, y, v) => f(u + du, y, v + dv), DK = C('#22282b'), GL = C('#4e5f66');
  /* 一面牆的座標：從 a 走到 b（主頁座標），t 沿牆、o 往外（out＝1 或 -1 選邊） */
  const face = (a, b, out) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz * out, nz = ux * out, X = a[0] - FC.OX, Z = a[1] - FC.OZ, f = (t, y, o) => [X + ux * t + nx * o, y, Z + uz * t + nz * o]; f.L = L; return f };
  const rect = (f, t, y, w, h, o, c, g = 0) => { B.g = g; B.quad(f(t - w / 2, y, o), f(t + w / 2, y, o), f(t + w / 2, y + h, o), f(t - w / 2, y + h, o), c); B.g = 0 };
  const arch = (f, t, y, w, h, o, c, g = 0) => { rect(f, t, y, w, h - w / 2, o, c, g); B.g = g; const n = 8, Y = y + h - w / 2; for (let i = 0; i < n; i++) { const A = Math.PI * i / n, D = Math.PI * (i + 1) / n; B.tri(f(t, Y, o), f(t + Math.cos(A) * w / 2, Y + Math.sin(A) * w / 2, o), f(t + Math.cos(D) * w / 2, Y + Math.sin(D) * w / 2, o), c) } B.g = 0 };
  const inn = (f, t, o, y, w, d, h, c, top) => B.box((u, yy, v) => f(t + u, yy, o + v), 0, 0, y, w, d, h, c, top);

  /* ---------- 鐵道部廳舍 ---------- */
  {
    B.E = F(1919); const BR = C('#96463a'), BD = C('#7c3a2e'), ST = C('#cfc9bb'), SL = C('#5d646b'), WD = C('#3f2c25'), WH = C('#e4e0d5'), TL = C('#2f6d6c'), y2 = 4.9, y3 = 9;
    /* 兩翼：外牆線照 OSM 輪廓，南翼 (3459,-1584)–(3497,-1598)、東翼 (3504,-1606)–(3518,-1653) */
    for (const [a, b, out, D] of [[[3452, -1581.5], [3496, -1597.6], -1, 21], [[3518, -1653], [3504, -1606.5], -1, 21]]) {
      const cx = (a[0] + b[0]) / 2 - 3478, cz = (a[1] + b[1]) / 2 + 1628; let f = face(a, b, 1); { const p = f(0, 0, 1), q = f(0, 0, -1), c = [3478 - FC.OX, -1628 - FC.OZ]; if (Math.hypot(p[0] - c[0], p[2] - c[1]) < Math.hypot(q[0] - c[0], q[2] - c[1])) f = face(a, b, -1) }
      const L = f.L, d = 14, n = Math.round(L / 4.6), w = L / n, so = a[0] < 3460, y0 = so ? 1919.2 : 1918, y1 = so ? 1920.2 : 1919.4, g0 = (u, y, v) => f(u, y, v);
      B.E = F(y1); const up = GY.raising(FC, B, y0, y1); GY.site(FC, B, g0, { u: L / 2, v: -d / 2, w: L, d: d + 1, h: y3, y0, y1 });   /* 第一期中央和東（北）翼、第二期南翼 */
      inn(f, L / 2, -d / 2 - 1.6, 0, L, d - 3.2, y3, BD); inn(f, L / 2, -d / 2, 0, L, d, .9, ST);   /* 退在後面的牆、石基 */
      for (let i = 0; i <= n; i++) inn(f, i * w, -.35, .9, 1, .7, y2 - .9, BR); inn(f, L / 2, -.35, y2 - 1, L, .7, 1.1, BR); inn(f, L / 2, -.1, y2 + .1, L, .5, 1, ST);   /* 拱廊柱、二樓陽台欄杆 */
      for (let i = 0; i < n; i++) { const t = (i + .5) * w; rect(f, t, .9, w - 1, y2 - 1.6, -1.55, DK, .35); { const k = 8, R = (w - 1) / 2, Y = y2 - 1 - R * .55; for (let j = 0; j < k; j++) { const A = Math.PI * j / k, D2 = Math.PI * (j + 1) / k, P = x => [t + Math.cos(x) * R, Y + Math.sin(x) * R * .55]; const p = P(A), q = P(D2); B.quad(f(p[0], p[1], .01), f(q[0], q[1], .01), f(q[0], y2 - .9, .01), f(p[0], y2 - .9, .01), BR) } } for (const s of [-.7, .7]) { inn(f, i * w + w / 2 + s * (w / 2 - .35), -.3, y2 + 1, .28, .28, y3 - y2 - 1.3, WH) } rect(f, t, y2 + .6, 1.7, 2.7, -1.5, TL, .35) }
      inn(f, L / 2, .1, y3 - .35, L + .6, 1.2, .35, WD);
      { const g = (u, y, v) => f(u + L / 2, y, v - d / 2); GY.hip(B, g, 0, 0, y3, L / 2 + 1, d / 2 + 1, L / 2 - 4, .4, 5.4, 0, SL, C('#474d52')); B.box(g, 0, 0, y3 + 5.3, L - 7.6, .95, .3, C('#474d52')); for (let i = 0; i < 3; i++) { const u = (i - 1) * L * .27; B.box(g, u, d / 2 - 2.6, y3 + 1.35, 2.6, 2.4, 1.1, WD, SL); B.g = .4; B.box(g, u, d / 2 - 1.38, y3 + 1.6, 2.1, .08, .7, WH); B.g = 0 } }
      up()
    }
    /* 轉角：兩座塔樓、木骨架山牆、入口拱門。正面朝東南，中心約 (3500,-1600.5) */
    const f0 = face([3489.5, -1595], [3508.5, -1612.5], 1), chk = f0(0, 0, 5), f = Math.hypot(chk[0] - (3515 - FC.OX), chk[2] - (-1588 - FC.OZ)) < Math.hypot(f0(0, 0, -5)[0] - (3515 - FC.OX), f0(0, 0, -5)[2] - (-1588 - FC.OZ)) ? f0 : face([3489.5, -1595], [3508.5, -1612.5], -1), L = f.L, m = L / 2;
    B.E = F(1919.4); const upC = GY.raising(FC, B, 1918, 1919.4); GY.site(FC, B, (u, y, v) => f(m + u, y, v), { v: -.5, w: L + 3, d: 11, h: 12, y0: 1918, y1: 1919.4 });
    inn(f, m, -2.5, 0, L - 8, 8, y3 - .2, BR); inn(f, m, 1.9, 0, 15, 3.2, y2 - .2, BR); inn(f, m, 1.9, y2 - .2, 15.4, 3.5, .35, ST); inn(f, m, 3.5, y2 + .1, 15, .4, .9, BR); inn(f, m, 1.9, 0, 15.3, 3.5, .9, ST);
    arch(f, m, .3, 4.6, 4, 3.55, BD); arch(f, m, .3, 3.7, 3.5, 3.6, DK, .5); for (const s of [-1, 1]) { rect(f, m + s * 5, 1.2, 3, 2.4, 3.55, DK, .4); for (let i = -1; i < 2; i++) inn(f, m + s * 5 + i * 1.35, 3.6, 1.2, .3, .3, 2.4, WH); inn(f, m + s * 5, 3.62, 3.6, 3.8, .3, .35, WH); inn(f, m + s * 5, 3.62, 1, 3.8, .3, .2, WH) } inn(f, m, 3.6, 4.05, 2.4, .15, .55, ST); for (let i = 0; i < 4; i++) inn(f, m, 4 + i * .4, 0, 9, .4, .8 - i * .2, ST);
    /* 山牆：白牆黑木條，中間凸窗 */
    { const w = 13, y4 = y3 + .4, yt = y3 + 6; rect(f, m, y2, w, y4 - y2, 1.55, BR); B.tri(f(m - w / 2 - .6, y4, 1.6), f(m + w / 2 + .6, y4, 1.6), f(m, yt, 1.6), WH); for (const s of [-1, 1]) { const e = (o, k) => [f(m + s * (w / 2 + .9), y4 - .4 + k, o), f(m, yt + .15 + k, o)]; const [a, b] = e(1.95, 0), [c, d] = e(1.95, .5); B.quad(a, b, d, c, WD); const [p, q] = e(1.95, .5), [p2, q2] = e(-10, .5); B.quad(p, q, q2, p2, SL) }
      for (const u of [-4.8, -3.4, -1.8, 0, 1.8, 3.4, 4.8]) { const t = yt - (yt - y4) * Math.abs(u) / (w / 2 + .6); rect(f, m + u, y4, .26, Math.max(.2, t - y4), 1.66, WD) } rect(f, m, y4 - .15, w + .8, .3, 1.68, WD); rect(f, m, y4 + 2.7, 6, .22, 1.67, WD);
      for (const s of [-1, 1]) rect(f, m + s * 5, y2 + 1, .9, 4.2, 1.6, WH); inn(f, m, 2, y2 + .9, 5.4, 1.4, 4, WH); inn(f, m, 2, y2 + 4.9, 6, 1.9, .5, C('#7c8078')); for (const u of [-1.9, 0, 1.9]) { rect(f, m + u, y2 + 1.1, 1.5, 2.5, 2.74, TL, .5); rect(f, m + u, y2 + 3.8, 1.5, .8, 2.74, GL, .5) } for (const u of [-2.6, -.95, .95, 2.6]) rect(f, m + u, y2 + .9, .2, 4, 2.77, WD) }
    /* 塔樓：八角形，紅磚到二樓，頂上一圈白牆黑木窗 */
    for (const t of [1.2, L - 1.2]) { const o = f(t, 0, .2), g = GY.frame(o[0], o[2], 0); B.cyl(g, 0, 0, 0, 3.1, 3.1, 9.6, BR, 8); B.cyl(g, 0, 0, 0, 3.25, 3.25, .9, ST, 8); B.cyl(g, 0, 0, 4.7, 3.2, 3.2, .3, ST, 8); B.cyl(g, 0, 0, 9.6, 3.15, 3.15, 2.3, WH, 8); B.cyl(g, 0, 0, 9.5, 3.25, 3.25, .22, WD, 8); B.cyl(g, 0, 0, 11.6, 3.25, 3.9, .3, WD, 8); B.cyl(g, 0, 0, 11.9, 4, .15, 2.1, SL, 8);
      for (let i = 0; i < 8; i++) { const A = (i + .5) / 8 * 6.2832, q = 3.1 * Math.cos(Math.PI / 8), P = (s, y, e) => g(Math.cos(A) * (q + e) - Math.sin(A) * s, y, Math.sin(A) * (q + e) + Math.cos(A) * s), W = (y, w, h, c, e, k) => { B.g = k; B.quad(P(-w / 2, y, e), P(w / 2, y, e), P(w / 2, y + h, e), P(-w / 2, y + h, e), c); B.g = 0 }; W(9.8, 1.4, 1.7, WD, .1, 0); W(9.95, 1.15, 1.4, GL, .13, .5); W(5.6, 1.35, 3.6, WD, .04, 0); W(6.5, 1.1, 1.9, TL, .08, .5); W(8.6, 1.1, .5, WH, .08, 0); W(5.7, 1.1, .6, WH, .08, 0); W(1.7, 1, 1.5, TL, .05, .4) } }
    upC(); B.E = F(1919);
    /* 園區其他房子：輪廓照 OSM，白牆深色木板、灰瓦四坡（臺北工場另行精細建模） */
    for (const [x, z, l, d, a, h, k] of [[3432, -1633, 40, 11.5, 88, 6.2, 0], [3417.5, -1654, 16, 6, 78, 3.6, 0], [3423, -1681.5, 23, 8, 75, 4, 0], [3445.5, -1663, 19.5, 9.5, -2, 4, 0], [3473, -1658.5, 26, 9, -8, 4.2, 0]]) { const g = fr(x, z, a * Math.PI / 180), W = k ? BR : WH; B.box(g, 0, 0, 0, l, d, h, W); if (!k) B.box(g, 0, 0, .3, l + .1, d + .1, 1.1, C('#6b3f2a')); B.g = .3; for (const s of [-1, 1]) for (let i = 0, n = Math.round(l / 3.4); i < n; i++) B.box(g, (i + .5) * l / n - l / 2, s * d / 2, 1.5, 1.8, .16, k ? 4 : 1.5, k ? TL : C('#4a3a31')); B.g = 0; GY.hip(B, g, 0, 0, h, l / 2 + .9, d / 2 + .9, k ? l / 2 - .3 : Math.max(.4, l / 2 - d / 2), .3, k ? 5 : d * .3, 0, k ? C('#8d8f8c') : C('#54585b')) }
    { const g = fr(3455, -1638, 0); B.cyl(g, 0, 0, 0, 4.9, 4.9, 3.6, BR, 8); B.cyl(g, 0, 0, 2.6, 4.98, 4.98, .3, WH, 8); B.cyl(g, 0, 0, 3.6, 5.4, .6, 2, SL, 8); B.cyl(g, 0, 0, 5.4, .8, .8, .9, WH, 8); B.cyl(g, 0, 0, 6.3, 1.1, .1, .6, SL, 8) }
    /* 臺北工場（1909 紅磚拱窗古蹟倉庫＋太子樓採光氣窗）：獨立精細模型 */
    {
      B.E = F(1909);
      const tf = fr(3440.5, -1718, 77 * Math.PI / 180), L = 31, D = 30, Hw = 9.0, RF = C('#5d6266'), RF2 = C('#4a4e52'), BR1 = C('#944235'), ST1 = C('#d6cfc0'), up = GY.raising(FC, B, 1908.2, 1909); GY.site(FC, B, tf, { w: L, d: D, h: Hw + 4, y0: 1908.2, y1: 1909 });
      /* 紅磚主體與石基／腰帶 */
      B.box(tf, 0, 0, 0, L, D, .95, ST1);
      B.box(tf, 0, 0, .95, L, D, Hw - .95, BR1);
      B.box(tf, 0, 0, 4.6, L + .28, D + .28, .32, ST1);
      B.box(tf, 0, 0, Hw - .35, L + .4, D + .4, .38, ST1);
      /* 東西兩側磚柱壁墩與拱窗 */
      for (const s of [-1, 1]) {
        for (let i = -3; i <= 3; i++) {
          B.box(tf, i * 4.4, s * (D / 2 + .12), .95, .75, .28, Hw - .95, BD);
          B.box(tf, s * (L / 2 + .12), i * 4.2, .95, .28, .75, Hw - .95, BD);
        }
        for (let i = -2; i <= 2; i++) {
          B.g = .35;
          B.box(tf, i * 5.1, s * (D / 2 + .06), 1.8, 2.2, .12, 4.8, TL);
          B.box(tf, s * (L / 2 + .06), i * 4.9, 1.8, .12, 2.2, 4.8, TL);
          B.g = 0;
          B.box(tf, i * 5.1, s * (D / 2 + .12), 6.6, 2.5, .16, .28, ST1);
          B.box(tf, s * (L / 2 + .12), i * 4.9, 6.6, .16, 2.5, .28, ST1);
        }
      }
      /* 雙坡屋頂＋階梯狀紅磚山牆＋太子樓氣窗 */
      GY.gable(B, tf, -L / 2 - .8, L / 2 + .8, -D / 2 - .8, 0, D / 2 + .8, Hw, Hw + 5.2, RF, { ridge: RF2, n: 6 });
      for (const s of [-1, 1]) {
        B.tri(tf(s * (L / 2), Hw, -D / 2), tf(s * (L / 2), Hw, D / 2), tf(s * (L / 2), Hw + 5.1, 0), BR1);
        B.box(tf, s * (L / 2 + .15), 0, Hw + 1.8, .5, 16, 1.2, ST1);
        B.box(tf, s * (L / 2 + .15), 0, Hw + 3.0, .5, 10, 1.2, ST1);
        B.box(tf, s * (L / 2 + .15), 0, Hw + 4.2, .5, 4.5, 1.1, ST1);
      }
      /* 太子樓（屋脊採光氣窗） */
      B.box(tf, 0, 0, Hw + 4.6, L - 5, 6.2, 2.1, BR1);
      B.g = .45;
      for (const s of [-1, 1]) for (let i = -3; i <= 3; i++) B.box(tf, i * 3.4, s * 3.15, Hw + 5.0, 2.3, .1, 1.1, GL);
      B.g = 0;
      GY.gable(B, tf, -(L - 4) / 2, (L - 4) / 2, -3.9, 0, 3.9, Hw + 6.7, Hw + 8.6, RF2, { ridge: ST1, n: 4 }); up();
    }
  }

  /* ---------- 臺北郵局：西北角是正面（弧形轉角夾著中間平的一段） ---------- */
  {
    const O = [[3502, -1389], [3499, -1428], [3497.5, -1436], [3500.5, -1444.5], [3518, -1459], [3527, -1460], [3589, -1443], [3585, -1427], [3539, -1440], [3530, -1438], [3518, -1429], [3515, -1424], [3518, -1390]].map(p => [p[0] - FC.OX, p[1] - FC.OZ]), TN = C('#a79c88'), TL = C('#b5aa95'), LT = C('#c4b9a3'), TOP = C('#8f8879'), H3 = 16.4, H4 = 21.2, wn = C('#35424a'), GN = C('#8b8f90');
    const E3 = F(1930.2), E4 = F(1969.8); B.E = E3; const up = GY.raising(FC, B, 1928.25, 1930.2, { next: [1968.6, 1969.8] }); GY.site(FC, B, GY.frame(3553 - FC.OX, -1445 - FC.OZ, .22), { w: 72, d: 17, h: 16, y0: 1928.25, y1: 1930.2 }); GY.site(FC, B, GY.frame(3507 - FC.OX, -1413 - FC.OZ, .04), { w: 20, d: 46, h: 16, y0: 1928.25, y1: 1930.2, fence: false, pile: false }); B.prism(O, 0, H3, TN, TOP); B.E = E4; B.prism(O, H3, H4 - H3, TN, TOP); const c = O.reduce((s, p) => [s[0] + p[0] / O.length, s[1] + p[1] / O.length], [0, 0]);
    const ar = O.reduce((s, p, i) => { const q = O[(i + 1) % O.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0);
    for (let i = 0; i < O.length; i++) { const a = O[i], b = O[(i + 1) % O.length], f = face([a[0] + FC.OX, a[1] + FC.OZ], [b[0] + FC.OX, b[1] + FC.OZ], ar > 0 ? -1 : 1), L = f.L; const main = i === 3; if (L < 3) continue;
      B.E = E3; inn(f, L / 2, .05, 5, L + .2, .5, .45, LT); inn(f, L / 2, .05, 14.6, L + .3, .7, .5, LT); inn(f, L / 2, .05, 15.4, L + .3, .5, .35, TL); B.E = E4; inn(f, L / 2, .05, 20, L + .3, .6, .5, LT); inn(f, L / 2, .02, H4, L + .2, .4, .7, TL);
      const n = main ? 3 : Math.max(1, Math.round(L / 5.4)), w = L / n, W = main ? 5.2 : w; for (let k = 0; k < n; k++) { const t = main ? L / 2 + (k - 1) * 6.1 : (k + .5) * w, g = Math.min(3, W * .62), long = L > 30; B.E = E3; if (!main) { if (long) arch(f, t, 1.2, g, 3.2, .06, wn, .35); else rect(f, t, 1.3, g, 2.6, .06, wn, .35) } for (const [y, h, A] of [[6.4, 2.7], [10.4, 3.3, long]]) { rect(f, t, y - .2, g + .5, .2, .1, LT); if (A) arch(f, t, y, g, h + .5, .06, wn, .35); else rect(f, t, y, g, h, .06, wn, .35); for (const s of [-1, 1]) rect(f, t + s * g / 6, y, .22, h, .12, LT) } B.E = E4; rect(f, t, 17.1, g, 2.1, .06, wn, .35); for (const s of [-1, 1]) rect(f, t + s * g / 6, 17.1, .3, 2.1, .1, TN) }
      if (!main) continue;
      /* 正面：四組成對的柱子、時鐘山牆；入口先是五連拱，1969 年改灰石牆，2021 年復原 */
      for (const u of [-1.5, -.5, .5, 1.5]) for (const s of [-.42, .42]) { const q = f(L / 2 + u * 6.1 + s, 0, .55), g = GY.frame(q[0], q[2], 0); B.E = E3; B.cyl(g, 0, 0, 5.4, .36, .3, 8.7, LT, 8); inn(f, L / 2 + u * 6.1 + s, .5, 14, .85, .9, .6, LT); B.E = E4; B.cyl(g, 0, 0, 16.9, .28, .25, 2.8, LT, 8); inn(f, L / 2 + u * 6.1 + s, .4, 16, .95, .95, .95, TL) }
      B.E = E4; inn(f, L / 2, .1, H4 + .7, 6.6, .6, .7, TL); B.tri(f(L / 2 - 3.6, H4 + 1.4, .45), f(L / 2 + 3.6, H4 + 1.4, .45), f(L / 2, H4 + 2.4, .45), TL); { const P = (q, A) => f(L / 2 + Math.cos(A) * q, H4 + 1.15 + Math.sin(A) * q, .5); B.g = .6; for (let k = 0; k < 14; k++) B.tri(f(L / 2, H4 + 1.15, .5), P(.72, k / 14 * 6.2832), P(.72, (k + 1) / 14 * 6.2832), C('#eceae2')); B.g = 0; rect(f, L / 2, H4 + 1.15, .1, .5, .54, DK); rect(f, L / 2 + .18, H4 + 1.1, .4, .1, .54, DK) }
      const PW = 23, pd = 4.6; for (const e of [F(1930.2, 1969), F(2021.6)]) { B.E = e; inn(f, L / 2, pd / 2, 4.3, PW, pd, 1.3, LT); inn(f, L / 2, pd / 2, 5.5, PW + .5, pd + .5, .35, TL); for (let k = 0; k <= 5; k++) inn(f, L / 2 + (k - 2.5) * (PW - 1) / 5, pd - .5, 0, .95, .95, 2.8, LT); for (let k = 0; k < 5; k++) { const t = L / 2 + (k - 2) * (PW - 1) / 5, R = (PW - 1) / 10 - .45, P = A => [t + Math.cos(A) * R, 2.7 + Math.sin(A) * R * .9]; for (let j = 0; j < 8; j++) { const p = P(Math.PI * j / 8), q = P(Math.PI * (j + 1) / 8); B.quad(f(p[0], p[1], pd), f(q[0], q[1], pd), f(q[0], 4.4, pd), f(p[0], 4.4, pd), LT) } inn(f, t + (PW - 1) / 10, pd - .1, 2.8, .92, .2, 1.6, LT); rect(f, t, 0, 2.6, 3.6, .1, DK, .5) } inn(f, L / 2 - PW / 2 + .45, pd - .1, 2.8, .92, .2, 1.6, LT) }
      B.E = F(1969, 2020.6); inn(f, L / 2, 1.1, 0, PW - 1, 2.2, 5.5, GN); for (const u of [-6.6, 0, 6.6]) rect(f, L / 2 + u, 0, 4, 3.5, 2.26, C('#3b2c27'), .4)
      GY.site(FC, B, (u, y, v) => f(L / 2 + u, y, v), { v: 2.4, w: PW + 1, d: 5, h: 6, y0: 2020.6, y1: 2021.6, pile: false })
    }
    up()
  }

  /* ---------- 南側：台北商業大樓（灰水泥）、citizenM（深灰格子）、撫臺街洋樓 ---------- */
  const slab = (P, y0, y1, st, c, wc, gap, vf) => { const O = P.map(p => [p[0] - FC.OX, p[1] - FC.OZ]), ar = O.reduce((s, p, i) => { const q = O[(i + 1) % O.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0); B.prism(O, y0, y1 - y0, c, C('#77756f')); for (let i = 0; i < P.length; i++) { const f = face(P[i], P[(i + 1) % P.length], ar > 0 ? -1 : 1), L = f.L; if (L < 3) continue; const n = Math.max(1, Math.round(L / gap)); for (let y = y0; y + st <= y1 + .1; y += st) for (let k = 0; k < n; k++) rect(f, (k + .5) * L / n, y + st * vf[0], L / n * vf[1], st * vf[2], .07, wc[(k * 7 + Math.round(y) * 3) % wc.length], .3) } };
  B.E = F(1975); { const P = [[3455, -1466], [3450, -1455], [3453, -1454], [3453, -1449], [3468, -1445], [3470, -1451], [3467, -1457]], CO = C('#8a867c'); slab(P, 0, 6.8, 3.4, C('#6f6d67'), [C('#2c4a5a'), C('#39424a')], 5, [.1, .86, .7]); slab(P, 6.8, 34.6, 3.1, CO, ['#7d929a', '#56666d', '#a9b7ba', '#48545a'].map(C), 4.4, [.3, .84, .42]); const g = fr(3460, -1453, .3); B.box(g, 0, 0, 34.6, 8, 6, 3.4, C('#7b7870')); B.box(g, -5, -4, 34.6, 7, 4, 2, C('#6d3f38')) }
  B.E = F(2017.4); { const D1 = C('#2f3235'), W = ['#5b6f7a', '#7e939d', '#48565f'].map(C); slab([[3436, -1464], [3433, -1467], [3403, -1438], [3406, -1434], [3412, -1435], [3418, -1441], [3421, -1438], [3425, -1441], [3438, -1442]], 0, 52, 3.5, D1, W, 3.6, [.14, .8, .7]); slab([[3436, -1464], [3433, -1467], [3417, -1451], [3425, -1441], [3438, -1442]], 52, 90, 3.5, C('#34373a'), W, 3.6, [.14, .8, .7]); const f = face([3417, -1451], [3433, -1467], 1), q = f(11, 0, 1), k = Math.hypot(q[0] - (3420 - FC.OX), q[2] - (-1465 - FC.OZ)) < 12 ? 1 : -1; const g = face([3417, -1451], [3433, -1467], k); rect(g, g.L - 5, 83, 3.4, 3.4, .14, C('#c2143f'), .8) }
  B.E = F(1910.5); { const P = [[3444, -1392], [3441, -1380], [3451, -1377], [3454, -1389]], g = fr(3447.5, -1384.5, -.27), ST = C('#b3ab9b'), WD = C('#d8d2c2'), GN2 = C('#566259'), up = GY.raising(FC, B, 1909.4, 1910.5); GY.site(FC, B, g, { w: 10.2, d: 12, h: 9, y0: 1909.4, y1: 1910.5 }); B.box(g, 0, 0, 0, 10.2, 12, 4.4, ST); B.box(g, 0, 0, 4.4, 9.8, 11.6, 3.2, WD); GY.hip(B, g, 0, 0, 7.6, 5.6, 6.5, 4, 4.8, 2.6, 0, GN2); GY.hip(B, g, 0, 0, 10.2, 4.1, 4.9, 1.2, 2, 1.2, 0, GN2); for (const s of [-1, 1]) for (let i = -1; i < 2; i++) { B.g = .35; B.box(g, s * 5.1, i * 3.6, 0, .14, 2.3, 3.4, DK); B.box(g, i * 3, s * 6, 0, 1.9, .14, 3.4, DK); B.box(g, s * 4.92, i * 3.4, 5.1, .12, 1.4, 1.8, GL); B.box(g, i * 3, s * 5.82, 5.1, 1.4, .12, 1.8, GL); B.g = 0; B.box(g, s * 5.1, i * 3.4, 8.3, 1.6, 1.3, 1.3, WD, GN2) }; up() }

  /* ---------- 國家攝影文化中心（原大阪商船株式會社臺北支店，1937 落成，2014–2020 修復，2021 開館） ---------- */
  {
    const pf = fr(3813, -1371, -0.24), CR = C('#d9cfb8'), CR2 = C('#c7bba2'), ST2 = C('#a39b8b'), RFG = C('#2e5c47'), RFG2 = C('#1e4232'), GD = C('#c9a85a'), WN = C('#2f3d44');
    B.E = F(1937.9); const up = GY.raising(FC, B, 1936, 1937.9); GY.site(FC, B, pf, { w: 36, d: 28, h: 14, y0: 1936, y1: 1937.9 });
    /* 三層主體（13.5 m）＋騎樓基座 */
    B.box(pf, 0, 0, 0, 35, 27, 13.5, CR, C('#7e7a72'));
    B.box(pf, 0, 0, 0, 35.4, 27.4, 4.4, CR2);
    B.box(pf, 0, 0, 4.35, 36.2, 28.2, .45, ST2);
    B.box(pf, 0, 0, 13.1, 36.2, 28.2, .65, ST2);
    /* 圓弧感西北轉角塔樓基底 */
    B.cyl(pf, -14.2, -10.2, 0, 4.8, 4.8, 13.8, CR, 12);
    /* 騎樓石柱與水平帶狀窗 */
    for (const s of [-1, 1]) {
      for (let i = -3; i <= 3; i++) {
        B.box(pf, i * 4.8, s * 13.7, 0, .85, .85, 4.4, ST2);
        if (i < 3) { B.g = .45; B.box(pf, i * 4.8 + 2.4, s * 13.55, .4, 3.6, .16, 3.4, DK); B.g = 0 }
      }
      for (const y of [5.4, 9.2]) {
        B.box(pf, 0, s * 13.7, y - .22, 34.4, .4, .22, ST2);
        B.box(pf, 0, s * 13.7, y + 2.35, 34.4, .55, .28, ST2);
        B.g = .38; B.box(pf, 0, s * 13.58, y, 33.4, .14, 2.3, WN); B.g = 0;
        for (let i = -4; i <= 4; i++) B.box(pf, i * 3.8, s * 13.64, y, .35, .18, 2.35, CR);
      }
    }
    for (const s of [-1, 1]) {
      for (const y of [5.4, 9.2]) {
        B.box(pf, s * 17.7, 0, y - .22, .4, 26.4, .22, ST2);
        B.box(pf, s * 17.7, 0, y + 2.35, .55, 26.4, .28, ST2);
        B.g = .38; B.box(pf, s * 17.58, 0, y, .14, 25.4, 2.3, WN); B.g = 0;
        for (let i = -3; i <= 3; i++) B.box(pf, s * 17.64, i * 3.8, y, .18, .35, 2.35, CR);
      }
    }
    /* 轉角興亞式四坡小塔樓（~21.5 m，綠釉瓦頂＋白牆塔身） */
    B.box(pf, -13.6, -9.6, 13.5, 7.6, 7.6, 3.8, CR);
    B.g = .55;
    for (const s of [-1, 1]) {
      B.box(pf, -13.6, -9.6 + s * 3.85, 14.3, 3.4, .14, 2.0, WN);
      B.box(pf, -13.6 + s * 3.85, -9.6, 14.3, .14, 3.4, 2.0, WN);
    }
    B.g = 0;
    B.box(pf, -13.6, -9.6, 17.1, 8.2, 8.2, .42, ST2);
    GY.hip(B, pf, -13.6, -9.6, 17.5, 5.2, 5.2, 1.4, 1.4, 3.1, .45, RFG, GD);
    B.box(pf, -13.6, -9.6, 20.5, 3.2, .5, .45, GD);
    B.cyl(pf, -13.6, -9.6, 20.9, .22, .12, 1.1, GD, 6);
    /* 屋頂女兒牆與退縮機械室 */
    B.box(pf, 4, 2, 13.5, 12, 10, 2.4, CR2, C('#7e7a72'));
    up();
    /* 2014–2020 修復鷹架與防塵護網（僅時間軸顯示） */
    if (!FC._isHome) {
      B.E = FC.S(2014.5, 2020.8);
      const SC = C('#687078'), NT = C('#bfc7cc');
      for (const s of [-1, 1]) {
        B.quad(pf(-18.5, 0, s * 14.6), pf(18.5, 0, s * 14.6), pf(18.5, 15.2, s * 14.6), pf(-18.5, 15.2, s * 14.6), NT);
        B.quad(pf(s * 18.6, 0, -14.5), pf(s * 18.6, 0, 14.5), pf(s * 18.6, 15.2, 14.5), pf(s * 18.6, 15.2, -14.5), NT);
        for (const y of [4.2, 8.4, 12.6, 15.2]) {
          B.box(pf, 0, s * 14.8, y, 37.4, .22, .22, SC);
          B.box(pf, s * 18.8, 0, y, .22, 29.4, .22, SC);
        }
      }
      for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) B.box(pf, i * 6, s * 14.8, 0, .22, .22, 15.4, SC);
    }
  }

  /* ---------- 交八廣場 ＋ 搬遷重組後三井倉庫（台北記憶倉庫，2018.8 起） ---------- */
  {
    const mf = GY.frame(-73, -707, FC.A), BR = C('#9c4a38'), BRD = C('#7d392b'), WT = C('#dcd5c4'), RF = C('#5d5852'), RF2 = C('#494540');
    const PAVE = C('#cbc4b6'), PAV2 = C('#b7afa0'), RBR = C('#a3523f'), GR0 = C('#7fa054'), GR1 = C('#6c8f43'), CURB = C('#a39d92'), STLR = C('#454a50'), LITE = C('#f4dfb0'), TRK = C('#5c4636');
    const jTree = (u, v, h = 3.0, r = 2.2) => {
      B.box(mf, u, v, .42, .34, .34, h, TRK);
      B.cyl(mf, u, v, .42 + h - .35, r * .6, r * .95, r * .6, GR1, 7);
      B.cyl(mf, u, v, .42 + h + r * .22, r * .95, r * .28, r * .7, GR0, 7);
    };
    /* 2016.5–2018.8 整地圍籬（僅時間軸） */
    if (!FC._isHome) {
      B.E = FC.S(2016.5, 2018.8);
      B.box(mf, 8, 2, .28, 54, 38, .12, C('#9b9385'));
      for (const s of [-1, 1]) B.box(mf, 8, 2 + s * 19, .34, 54, .22, 2.0, C('#2e7d57'));
      for (const s of [-1, 1]) B.box(mf, 8 + s * 27, 2, .34, .22, 38, 2.0, C('#2e7d57'));
    }
    /* 2018.8 起：完工交八廣場＋升級版三井倉庫 */
    B.E = FC.S(2018.8, null);
    /* 花崗岩廣場基座與紅磚意象軌道步道 */
    B.box(mf, 8, 2, .30, 56, 39, .10, PAV2);
    B.box(mf, 8, 2, .40, 52, 35, .04, PAVE);
    for (const v of [-12, -2, 8, 16]) B.box(mf, 16, v, .44, 32, .85, .02, RBR);
    for (const u of [10, 22]) B.box(mf, u, 2, .44, .85, 30, .02, RBR);
    /* 兩座景觀草丘＋石凳＋喬木 */
    for (const [u, v, r] of [[22, -8, 6.2], [22, 11, 6.5]]) {
      B.cyl(mf, u, v, .42, r, r * .95, .26, CURB, 14);
      B.cyl(mf, u, v, .68, r * .92, r * .62, .45, GR1, 14);
      B.cyl(mf, u, v, 1.13, r * .62, r * .28, .35, GR0, 14);
    }
    jTree(22, -8, 2.8, 2.2); jTree(26, -11, 2.4, 1.8); jTree(22, 11, 2.9, 2.3); jTree(16, 15, 2.3, 1.7); jTree(-12, 14, 2.5, 1.9);
    for (const [u, v] of [[12, -11], [12, 11], [29, 2]]) B.box(mf, u, v, .42, 3.8, .75, .48, CURB, PAVE);
    /* 廣場暖金矮燈柱 */
    B.g = 1.15;
    for (const [u, v] of [[-12, -13], [0, -14], [14, -15], [30, -12], [30, 16], [14, 17], [-12, 16]]) {
      B.box(mf, u, v, .42, .18, .18, 2.4, STLR);
      B.box(mf, u, v, 2.82, .36, .36, .36, LITE);
    }
    B.g = 0;
    /* 三井倉庫（搬遷重組後細節升級：壁墩、拱門框、石腰帶、屋脊、夜燈） */
    B.box(mf, 0, 0, .40, 14.2, 21.2, 7.6, BR);
    B.box(mf, 0, 0, .40, 14.5, 21.5, .75, WT);
    B.box(mf, 0, 0, 3.85, 14.6, 21.6, .42, WT);
    B.box(mf, 0, 0, 7.6, 14.8, 21.8, .35, WT);
    for (const s of [-1, 1]) {
      for (const u of [-4.4, 0, 4.4]) {
        B.g = .5; B.box(mf, u, s * 10.65, .40, 3.0, .2, 2.5, DK); B.g = 0;
        B.cyl(mf, u, s * 10.52, 2.75, 1.55, .95, .85, DK, 8);
        B.box(mf, u, s * 10.72, 3.45, .55, .25, .45, WT);
        B.g = .4; B.box(mf, u, s * 10.65, 4.9, 1.25, .2, 2.1, DK); B.g = 0;
        B.box(mf, u, s * 10.70, 7.0, 1.55, .18, .22, WT);
      }
      for (const v of [-7.5, -2.5, 2.5, 7.5]) {
        B.box(mf, s * 7.18, v, .40, .24, .65, 7.2, BRD);
        B.g = .35; B.box(mf, s * 7.15, v + 2.5 * (v < 7 ? 1 : -1), 4.9, .14, 1.2, 1.9, DK); B.g = 0;
      }
    }
    GY.hip(B, mf, 0, 0, 7.95, 7.9, 11.4, .5, 4.2, 4.2, .18, RF, RF2);
    B.box(mf, 0, 0, 12.0, .55, 8.6, .42, RF2);
    B.g = 1.1;
    for (const s of [-1, 1]) B.box(mf, 0, s * 11.1, .42, .45, .26, .18, LITE);
    B.g = 0;
  }

  /* ---------- 東門、南門、小南門圓環道路與周邊五棟地標建築 ---------- */
  FC.gatesEnv(B);
  if (!Q) B.done([FC.root, FC.today])
};

/* ---------- 東門、南門、小南門圓環／綠島與五棟指標性建築（主頁與時間軸共用） ---------- */
FC.gatesEnv = B => {
  const C = GY.col, F = FC.F;
  const fr = (x, z, a) => GY.frame(x - FC.OX, z - FC.OZ, a);
  const ASPH = C('#55585c'), LN = C('#dcd8c8'), CURB = C('#aca699'), GR0 = C('#7ea154'), GR1 = C('#688d40'), GR2 = C('#567736');
  const FLR = C('#c85252'), FLY = C('#e2a83b'), TRK = C('#5c4636'), STLR = C('#454a50'), LITE = C('#f4dfb0');
  const tree = (f, u, v, y0, h, r, c = GR1) => {
    B.box(f, u, v, y0, .38, .38, h, TRK);
    B.cyl(f, u, v, y0 + h - .4, r * .6, r * .95, r * .65, c, 7);
    B.cyl(f, u, v, y0 + h + r * .22, r * .95, r * .3, r * .72, GR0, 7);
  };
  const zebra = (f, ang, dist, w, len) => {
    const e = (u, y, v) => { const cs = Math.cos(ang), sn = Math.sin(ang); return f(dist * cs + u * cs - v * sn, y, dist * sn + u * sn + v * cs) };
    const n = Math.max(4, Math.round(w / 1.4));
    for (let i = 0; i < n; i++) B.box(e, 0, -w / 2 + (i + .5) * w / n, .44, len, .68, .025, LN);
  };
  const ringStripe = (f, r, w, n, y, col, dashed) => {
    for (let i = 0; i < n; i++) {
      if (dashed && i % 2) continue;
      const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
      B.quad(
        f(Math.cos(a0) * (r - w / 2), y, Math.sin(a0) * (r - w / 2)),
        f(Math.cos(a1) * (r - w / 2), y, Math.sin(a1) * (r - w / 2)),
        f(Math.cos(a1) * (r + w / 2), y, Math.sin(a1) * (r + w / 2)),
        f(Math.cos(a0) * (r + w / 2), y, Math.sin(a0) * (r + w / 2)),
        col
      );
    }
  };

  /* ===== 1. 東門圓環（景福門圓環，1966 改建後景觀） ===== */
  {
    const g = FC.GATES[1], p = FC.w(g.u, 0, g.v), f = GY.frame(p[0], p[2], 0);
    B.E = F(1966);
    B.cyl(f, 0, 0, .38, 41, 41, .04, ASPH, 32);
    ringStripe(f, 38.5, .42, 40, .44, LN, false);
    ringStripe(f, 31.5, .36, 48, .44, LN, true);
    ringStripe(f, 25.0, .40, 36, .44, LN, false);
    for (const a of [.28, 1.32, 1.85, 2.86, 3.42, 4.46, 5.0, 5.95]) zebra(f, a, 40, 9.5, 4.2);
    /* 中央綠化圓丘＋放射花圃＋樹木＋夜燈 */
    B.cyl(f, 0, 0, .42, 23.2, 22.8, .30, CURB, 28);
    B.cyl(f, 0, 0, .72, 22.3, 18.5, .28, GR1, 28);
    B.cyl(f, 0, 0, 1.00, 18.5, 13.5, .14, GR0, 24);
    /* 外圈灰色金屬圍欄、城門四角修剪過的大灌木：照 Sean 2027/1/1 的實景照（灌木位置是目測） */
    { const RL = C('#a9adae'), R0 = 20.6, n = 44; for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2, e = (u, y, v) => { const c = Math.cos(a), s = Math.sin(a); return f(R0 * c + u * c - v * s, y, R0 * s + u * s + v * c) }; for (const y of [.95, 1.5, 2.02]) B.box(e, 0, 0, y, .05, 2.94, .06, RL); for (let j = 0; j < 7; j++) B.box(e, 0, -1.47 + j * .42, .9, j ? .03 : .09, j ? .03 : .09, 1.2, RL) } }
    for (const [u, v] of [[-12, -8.6], [12, -8.6], [-12, 8.6], [12, 8.6]]) { B.cyl(f, u, v, .9, 2.7, 3.1, 1.3, C('#3f5a2c'), 10); B.cyl(f, u, v, 2.2, 3.1, 1.7, 1.2, C('#48652f'), 10); B.cyl(f, u * .86, v * 1.25, .9, 1.7, 1.2, 1.5, GR1, 8) }
    /* 放射狀低矮花圃與圓丘外圍花叢 */
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + .39;
      B.cyl(f, Math.cos(a) * 15.6, Math.sin(a) * 15.6, .95, 2.1, 1.6, .22, i % 2 ? FLR : FLY, 8);
    }
    /* 外圈安全轉角袖珍植栽槽（避開中山南路、仁愛路與凱達格蘭大道） */
    for (const deg of [150, 240]) {
      const a = deg * Math.PI / 180, px = Math.cos(a) * 50, pz = Math.sin(a) * 50;
      B.cyl(f, px, pz, .40, 3.6, 3.4, .24, CURB, 12);
      B.cyl(f, px, pz, .64, 3.1, 2.8, .12, GR0, 12);
      tree(f, px, pz, .76, 3.8, 2.6, GR2);
    }
    B.g = 1.25;
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      B.box(f, Math.cos(a) * 12.2, Math.sin(a) * 12.2, .85, .45, .45, .28, LITE);
    }
    B.g = 0;
  }

  /* ===== 2. 南門圓環（麗正門圓環） ===== */
  {
    const g = FC.GATES[2], p = FC.w(g.u, 0, g.v), f = GY.frame(p[0], p[2], 0);
    B.E = F(1966);
    B.cyl(f, 0, 0, .38, 34, 34, .04, ASPH, 28);
    ringStripe(f, 31.8, .38, 36, .44, LN, false);
    ringStripe(f, 25.5, .32, 36, .44, LN, true);
    for (const a of [0.15, 1.65, 3.3, 4.75]) zebra(f, a, 33, 8.5, 4.0);
    B.cyl(f, 0, 0, .42, 20.5, 20.0, .30, CURB, 24);
    B.cyl(f, 0, 0, .72, 19.6, 15.0, .26, GR1, 24);
    B.cyl(f, 0, 0, .98, 15.0, 11.5, .12, GR0, 20);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + .2;
      B.cyl(f, Math.cos(a) * 14.5, Math.sin(a) * 14.5, .90, 2.0, 1.6, .18, i % 2 ? FLY : FLR, 7);
      tree(f, Math.cos(a + .52) * 15.5, Math.sin(a + .52) * 15.5, .82, 2.2, 1.75, GR2);
    }
    B.g = 1.25;
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * Math.PI * 2 + .4;
      B.box(f, Math.cos(a) * 11.5, Math.sin(a) * 11.5, .82, .45, .45, .28, LITE);
    }
    B.g = 0;
  }

  /* ===== 3. 小南門槽化綠島（重熙門） ===== */
  {
    const g = FC.GATES[3], p = FC.w(g.u, 0, g.v), f = GY.frame(p[0], p[2], FC.A);
    B.E = F(1966);
    B.box(f, 0, 0, .38, 52, 34, .04, ASPH);
    for (const u of [-23, 23]) {
      for (let i = -4; i <= 4; i++) B.box(f, u, i * 1.6, .44, 3.6, .68, .025, LN);
    }
    /* 橢圓草地、城門兩側的矮石牆與綠籬：照 Sean 2027/1/1 的實景照（石牆長度是目測） */
    const ov = (u, y, v) => f(u * 1.62, y, v), STN = C('#6f6c66'), HDG = C('#3f5f2c');
    B.cyl(ov, 0, 0, .42, 12.2, 12.2, .28, CURB, 40); B.cyl(ov, 0, 0, .70, 11.8, 11.8, .1, GR0, 40);
    for (const s of [-1, 1]) for (const t of [-1, 1]) {
      B.box(f, s * 10.2, t * 6.6, .75, 7.6, .7, 1.15, STN); B.box(f, s * 13.8, t * 4.4, .75, .7, 4.4, 1.15, STN); B.box(f, s * 10, t * 5.3, .75, 6.6, 1.5, 1.5, HDG); B.box(f, s * 4.4, t * 8.2, .75, 2.6, 1.3, 1.2, HDG);
    }
    B.g = 1.25;
    for (const [u, v] of [[-8.5, -6.5], [8.5, -6.5], [-8.5, 6.5], [8.5, 6.5]]) B.box(f, u, v, .75, .42, .42, .26, LITE);
    B.g = 0;
  }

  /* ===== 4. 張榮發基金會（1998，新古典花崗石＋中央拱門柱廊） ===== */
  {
    B.E = F(1998);
    const f = fr(4254, -490, 18 * Math.PI / 180), GRN = C('#d8d1c2'), GRN2 = C('#c2b9a5'), DKW = C('#3a4850'), RFT = C('#555a5e');
    const up = GY.raising(FC, B, 1995.5, 1998); GY.site(FC, B, f, { w: 54, d: 64, h: 42, y0: 1995.5, y1: 1998 });
    B.box(f, 0, 0, 0, 52, 62, 42, GRN, RFT);
    B.box(f, 0, 0, 0, 53.5, 63.5, 7.5, GRN2);
    B.box(f, 0, 0, 7.5, 54.0, 64.0, .9, GRN);
    B.box(f, 0, 0, 37.5, 54.4, 64.4, 1.4, GRN2);
    B.box(f, 0, 0, 41.2, 53.6, 63.6, 1.2, GRN);
    /* 四面垂直壁柱與深色帷幕窗格 */
    for (const s of [-1, 1]) {
      for (let i = -3; i <= 3; i++) {
        B.box(f, s * 26.2, i * 8.2, 8.2, .9, 2.0, 29.5, GRN2);
        if (i < 3) {
          B.g = .38;
          for (let y = 10; y < 36; y += 5.0) B.box(f, s * 26.06, i * 8.2 + 4.1, y, .14, 5.4, 3.2, DKW);
          B.g = 0;
        }
      }
      for (let i = -2; i <= 2; i++) {
        B.box(f, i * 9.0, s * 31.2, 8.2, 2.0, .9, 29.5, GRN2);
        if (i < 2) {
          B.g = .38;
          for (let y = 10; y < 36; y += 5.0) B.box(f, i * 9.0 + 4.5, s * 31.06, y, 6.2, .14, 3.2, DKW);
          B.g = 0;
        }
      }
    }
    /* 西面中央大拱門門廊（面向景福門圓環） */
    B.box(f, -27.2, 0, 0, 3.6, 19, 16, GRN);
    B.g = .6; B.box(f, -29.05, 0, 0, .2, 11.5, 11.5, C('#2b241d')); B.g = 0;
    B.cyl(f, -27.6, -7.2, 0, .9, .8, 15, GRN2, 8);
    B.cyl(f, -27.6, 7.2, 0, .9, .8, 15, GRN2, 8);
    B.box(f, -27.4, 0, 15.8, 4.4, 20.5, 1.3, GRN2);
    /* 屋頂退縮深色斜屋頂機房（實心蓋頂） */
    GY.hip(B, f, 0, 0, 42.0, 25, 30, 18, 22, 4.2, 0, RFT, C('#474c50'));
    B.box(f, 0, 0, 46.0, 22, 26, 1.4, GRN2, RFT);
    up();
  }

  /* ===== 5. 國家圖書館（1986，溫潤紅褐磚退縮露台＋奶油白遮陽翼） ===== */
  {
    B.E = F(1986);
    const f = fr(4028, -369, 105 * Math.PI / 180), BRK = C('#a25642'), BRK2 = C('#8f4837'), FIN = C('#d2cab8'), DKW = C('#2d393f'), RFG = C('#8c8880');
    const up = GY.raising(FC, B, 1983, 1986); GY.site(FC, B, f, { w: 112, d: 46, h: 21, y0: 1983, y1: 1986 });
    /* 退縮式三層量體（面對東側中山南路） */
    B.box(f, 0, 0, 0, 112, 44, 7.5, BRK, RFG);
    B.box(f, 0, -2.5, 7.5, 104, 38, 7.2, BRK, RFG);
    B.box(f, 0, -5.0, 14.7, 94, 31, 6.8, BRK2, RFG);
    B.box(f, 0, -6.0, 21.5, 38, 18, 3.2, FIN, RFG);
    /* 東、西兩面水平帶狀深窗＋垂直奶油白遮陽翼 */
    for (const [y0, w, d, off, h] of [[1.0, 112, 44, 0, 5.2], [8.5, 104, 38, -2.5, 5.0], [15.7, 94, 31, -5.0, 4.6]]) {
      for (const s of [-1, 1]) {
        B.g = .35; B.box(f, 0, off + s * (d / 2 + .06), y0, w - 4, .14, h, DKW); B.g = 0;
        const n = Math.round(w / 5.5);
        for (let i = 0; i <= n; i++) B.box(f, -w / 2 + 2 + (w - 4) * i / n, off + s * (d / 2 + .22), y0 - .4, .55, .48, h + .8, FIN);
      }
    }
    /* 東側入口階梯與前庭 */
    B.box(f, 0, 25.0, 0, 42, 7.5, .8, FIN);
    B.box(f, 0, 24.5, .8, 34, 4.5, .6, CURB);
    B.box(f, 0, 22.8, 7.0, 32, 4.0, .8, FIN);
    up();
  }

  /* ===== 6. 外交部（1972，奶油白石格柵立面＋凱達格蘭大道禮賓柱廊） ===== */
  {
    B.E = F(1972);
    const f = fr(4042, -646, FC.A), CR = C('#dfd8c8'), CR2 = C('#ece6d8'), DKW = C('#334048'), RF = C('#8f8b83');
    const up = GY.raising(FC, B, 1970, 1972); GY.site(FC, B, f, { w: 53, d: 41, h: 19, y0: 1970, y1: 1972 });
    /* 主棟 52×40×19 m ＋ 西翼 24×34×13 m */
    B.box(f, 0, 0, 0, 52, 40, 19, CR, RF);
    B.box(f, -34, -10, 0, 24, 34, 13, CR, RF);
    B.box(f, 0, 0, 18.6, 53.2, 41.2, .9, CR2, RF);
    B.box(f, -34, -10, 12.6, 25.0, 35.0, .7, CR2, RF);
    /* 密集垂直遮陽鰭版與深色窗帶 */
    for (const s of [-1, 1]) {
      B.g = .35;
      for (const y of [4.8, 9.2, 13.6]) B.box(f, 0, s * 20.06, y, 48, .12, 2.8, DKW);
      B.g = 0;
      for (let i = -9; i <= 9; i++) B.box(f, i * 2.6, s * 20.28, 3.6, .42, .52, 14.8, CR2);
      B.g = .35;
      for (const y of [4.8, 9.2, 13.6]) B.box(f, s * 26.06, 0, y, .12, 36, 2.8, DKW);
      B.g = 0;
      for (let i = -7; i <= 7; i++) B.box(f, s * 26.28, i * 2.6, 3.6, .52, .42, 14.8, CR2);
    }
    /* 南面禮賓柱廊與入口廣場 */
    B.box(f, 0, 23.0, 0, 30, 6.5, 1.0, CR2);
    for (let i = -3; i <= 3; i++) B.box(f, i * 4.2, 22.8, 1.0, .85, .85, 6.2, CR2);
    B.box(f, 0, 22.6, 7.2, 30, 5.2, .85, CR2);
    for (const u of [-10, 0, 10]) B.cyl(f, u, 29.0, 0, .14, .09, 12.5, C('#d6d8da'), 6);
    up();
  }

  /* ===== 7. 臺灣菸酒公賣局（原專賣局，1912/7 動工、1915 主體完工、1922–1923 加蓋東翼，辰野式紅磚白帶＋銅綠圓頂高塔） ===== */
  {
    const f = fr(4027, 121, 146 * Math.PI / 180), BR = C('#9e4535'), WH = C('#e3ded0'), SL = C('#565b60'), CU = C('#537d6e'), DKW = C('#2e383d'), ST2 = C('#b8b0a0');
    for (const ext of [false, true]) {
    const uc = ext ? -35.5 : 11.5, W = ext ? 23 : 71, y0 = ext ? 1922 : 1912.55, y1 = ext ? 1923.2 : 1915.9; B.E = F(y1); const up = GY.raising(FC, B, y0, y1); GY.site(FC, B, f, { u: uc, w: W, d: 29, h: 18.5, y0, y1 });
    /* 主長翼 94×28×18.5 m：u ≥ -24 是 1915 年的主體，u < -24 是後來加蓋的東翼（切在哪裡是示意）＋石砌基座 */
    B.box(f, uc, 0, 0, W, 28, 18.5, BR, SL);
    B.box(f, uc + (ext ? -.25 : .25), 0, 0, W + .5, 29, 3.2, ST2);
    /* 經典辰野式紅白橫帶 */
    for (const y of [4.2, 7.6, 11.2, 14.6, 17.8]) B.box(f, uc + (ext ? -.15 : .15), 0, y, W + .3, 28.6, .52, WH);
    /* 前後對稱窗格與突出角翼山牆 */
    for (const s of [-1, 1]) {
      for (let i = -8; i <= 8; i++) {
        if (Math.abs(i) < 2 || i * 4.8 < -24 !== ext) continue;
        B.g = .35;
        for (const y of [4.8, 9.0, 13.0]) B.box(f, i * 4.8, s * 14.12, y, 2.1, .16, 2.6, DKW);
        B.g = 0;
      }
      /* 兩端角翼略凸＋古典三角山牆 */
      for (const q of [ext ? -1 : 1]) {
        B.box(f, q * 38, s * 14.8, 0, 13, 3.4, 19.2, BR);
        B.box(f, q * 38, s * 14.8, 18.6, 14, 4.0, .65, WH);
        B.tri(f(q * 38 - 6.6, 19.25, s * 16.5), f(q * 38 + 6.6, 19.25, s * 16.5), f(q * 38, 22.8, s * 16.5), WH);
      }
    }
    if (!ext) { B.E = F(1915.9, 1922.9); GY.hip(B, f, 11.5, 0, 18.5, 36.5, 15, 27.5, 4, 4.8, 0, SL, C('#44484d')) }
    else GY.hip(B, f, 0, 0, 18.5, 48, 15, 39, 4, 4.8, 0, SL, C('#44484d'));
    if (!ext) {
    B.E = F(1915.9);
    /* 中央八角鼓座＋銅綠穹頂尖塔（約 28.5 m） */
    B.box(f, 0, 0, 18.5, 14.5, 14.5, 3.6, WH, SL);
    B.cyl(f, 0, 0, 22.1, 6.2, 6.2, 2.6, WH, 12);
    B.cyl(f, 0, 0, 24.7, 6.4, 5.2, 1.8, CU, 16);
    B.cyl(f, 0, 0, 26.5, 5.2, 2.8, 1.6, CU, 16);
    B.cyl(f, 0, 0, 28.1, 2.8, .7, 1.1, CU, 12);
    B.cyl(f, 0, 0, 29.2, .45, .14, 2.0, C('#d6b85a'), 8);
    }
    up() }
  }

  /* ===== 8. 司法大廈（司法院，1934 國防色磁磚日字形＋中央八角興亞式塔樓） ===== */
  {
    B.E = F(1934);
    const f = fr(3560, -410, 5 * Math.PI / 180), OL = C('#8f9174'), OL2 = C('#7d8066'), ST2 = C('#c7c0ae'), RFG = C('#45594c'), RFG2 = C('#34453a'), DKW = C('#2e373a');
    /* 1934 年落成時是三層，1977 年在上面加第四層：主體先畫到 14 m，加蓋的部分另外排在 1977 */
    const H1 = 14, up = GY.raising(FC, B, 1929.3, 1934, { next: [1977, 1977.9] }), O1 = F(1934, 1977.05), N1 = F(1977.9), H0 = B.E;
    GY.site(FC, B, f, { w: 79, d: 99, h: H1, y0: 1929.3, y1: 1934 }); GY.site(FC, B, f, { w: 79, d: 99, h: 18.5, y0: 1977, y1: 1977.9, pile: false });
    /* 日字形中庭建築群：北、中、南三條橫翼＋東、西兩條縱翼（高度 18.5 m） */
    B.box(f, 0, -40, 0, 78, 18, H1, OL, RFG);
    B.box(f, -9, 0, 0, 60, 18, H1, OL, RFG);
    B.box(f, 0, 40, 0, 78, 18, H1, OL, RFG);
    B.box(f, -30, 0, 0, 18, 96, H1, OL, RFG);
    /* 東翼：中間留出大廳和正門的門洞（Sean 2026/12/31：「進司法大樓好怪，沒門是穿牆而過」），外牆只剩一層皮 */
    for (const s of [-1, 1]) { B.box(f, 30, s * 28.465, 0, 18, 39.07, H1, OL, RFG); B.box(f, 38.75, s * 5.09, 0, .5, 7.68, 9.25, OL) } B.box(f, 38.75, 0, 3.6, .5, 2.5, 5.65, OL); B.box(f, 30, 0, 9.25, 18, 17.86, H1 - 9.25, OL, RFG);
    B.E = N1; for (const v of [-40, 0, 40]) B.box(f, 0, v, H1, 78, 18, 4.5, OL, RFG); for (const u of [-30, 30]) B.box(f, u, 0, H1, 18, 96, 4.5, OL, RFG); B.E = H0;
    /* 水平石砌基座與簷口線 */
    for (const s of [-1, 1]) {
      if (s < 0) B.box(f, -39.2, 0, 0, .5, 97, 3.6, ST2); else for (const k of [-1, 1]) B.box(f, 39.2, k * 28.7, 0, .5, 39.6, 3.6, ST2);
      B.E = O1; B.box(f, s * 39.2, 0, 13.3, .7, 97.6, .8, ST2); B.E = N1; B.box(f, s * 39.2, 0, 17.8, .7, 97.6, .8, ST2); B.E = H0;
      for (let i = -8; i <= 8; i++) {
        B.g = .32;
        for (const y of [4.8, 9.2, 14.2]) { B.E = y > 14 ? N1 : H0; B.box(f, s * 39.15, i * 5.2, y, .14, 2.4, 2.8, DKW) } B.E = H0;
        B.g = 0;
      }
    }
    for (const [y, E] of [[H1, O1], [18.5, N1]]) { B.E = E; GY.hip(B, f, -30, 0, y, 10, 49, 2, 41, 3.8, 0, RFG, RFG2); GY.hip(B, f, 30, 0, y, 10, 49, 2, 41, 3.8, 0, RFG, RFG2); GY.hip(B, f, 0, -40, y, 40, 10, 32, 2, 3.8, 0, RFG, RFG2); GY.hip(B, f, 0, 40, y, 40, 10, 32, 2, 3.8, 0, RFG, RFG2); } B.E = H0;
    /* 東面正門門廊（面向重慶南路一段） */
    for (const s of [-1, 1]) B.box(f, 41.2, s * 5.125, 0, 5.2, 7.75, 12, OL2); B.box(f, 41.2, 0, 3.6, 5.2, 2.5, 8.4, OL2);
    /* 三道門：中間那道是真的門洞（門片在 js/fc-court.js），兩旁的關著。數量、大小、柱子間距是示意 */
    B.box(f, 41, 0, 0, 5.6, 2.5, .1, ST2); for (const s of [-1, 1]) { B.box(f, 43.86, s * 1.36, 0, .16, .22, 3.6, ST2); B.box(f, 43.84, s * 3.6, 0, .1, 2.9, 3.8, ST2); for (const k of [-1, 1]) { B.box(f, 43.93, s * 3.6 + k * .61, .1, .08, 1.18, 3.4, C('#5b3d2a')); B.box(f, 43.98, s * 3.6 + k * .61, 1.3, .05, .74, 1.9, DKW) } } B.box(f, 43.86, 0, 3.6, .16, 2.94, .22, ST2);
    B.box(f, 41.2, 0, 11.8, 5.8, 19, .7, ST2);
    for (const v of [1.9, 5.4, 8.6]) for (const s of [-1, 1]) B.box(f, 43.9, s * v, 0, .8, .8, 11.8, ST2);
    /* 中央標誌性八角興亞式塔樓（~31.5 m） */
    B.box(f, 18, 0, H1, 14, 14, 10.3, OL2, ST2);
    B.box(f, 18, 0, 23.9, 14.8, 14.8, .55, ST2);
    B.cyl(f, 18, 0, 24.45, 6.2, 6.2, 3.2, OL, 8);
    B.g = .5;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      B.box(f, 18 + Math.cos(a) * 6.0, Math.sin(a) * 6.0, 25.2, 1.4, 1.4, 1.8, DKW);
    }
    B.g = 0;
    B.cyl(f, 18, 0, 27.65, 7.6, .6, 3.8, RFG, 8);
    B.cyl(f, 18, 0, 31.4, .55, .18, 1.3, C('#c4a44e'), 8);
    FC.HALL.build(B, f);   /* 一樓大廳（js/fc-court.js） */
    up();
  }

  /* ===== 9. 行政院（1940，原臺北市役所，淺綠米灰防空色磁磚＋轉角現代主義圓弧立面） ===== */
  {
    B.E = F(1940);
    const f = fr(4373, -1393, 18 * Math.PI / 180), BG = C('#b8bfa8'), BG2 = C('#c8ceba'), ST = C('#9ca392'), DKW = C('#2d393f'), RF = C('#7d8278');
    const up = GY.raising(FC, B, 1937.2, 1940); GY.site(FC, B, f, { w: 75, d: 45, h: 18, y0: 1937.2, y1: 1940 });
    B.box(f, 0, 0, 0, 74, 44, 18, BG, RF);
    B.box(f, 0, 0, 0, 75, 45, 3.2, ST);
    B.box(f, 0, 0, 17.5, 75.6, 45.6, .75, BG2, RF);
    /* 西南轉角圓弧造型 */
    B.cyl(f, -34, 19, 0, 5.4, 5.4, 18.2, BG2, 12);
    /* 水平帶狀窗與入口雨庇 */
    for (const s of [-1, 1]) {
      for (const y of [4.8, 9.2, 13.4]) {
        B.g = .35; B.box(f, 0, s * 22.08, y, 68, .12, 2.3, DKW); B.g = 0;
        B.box(f, 0, s * 22.25, y + 2.3, 70, .38, .28, BG2);
      }
      for (const y of [4.8, 9.2, 13.4]) {
        B.g = .35; B.box(f, s * 37.08, 0, y, .12, 38, 2.3, DKW); B.g = 0;
      }
    }
    B.box(f, 0, 24.5, 0, 18, 5.5, 5.6, BG2, ST);
    B.box(f, 0, 24.5, 5.6, 20, 6.2, .55, ST);
    B.box(f, -12, -4, 18, 22, 16, 3.2, BG2, RF);
    up();
  }

  /* ===== 10. 監察院（1912 動工、1915/4 落成、隔年加長側翼，原臺北廳、臺北州廳，巴洛克紅磚白帶 L 型＋銅綠中央大圓頂） ===== */
  {
    const f = fr(4414, -1276, 18 * Math.PI / 180), BR = C('#9e4535'), WH = C('#e5e0d2'), CU = C('#4e7d6c'), SL = C('#555c61'), DKW = C('#2a343a');
    const A = F(1915.3), X = F(1917.3); B.E = A; const up = GY.raising(FC, B, 1912.4, 1915.3, { next: [1916, 1917.3] });   /* 加長的是哪一段沒查到，畫成側翼尾端（示意） */
    GY.site(FC, B, f, { v: -14, w: 69, d: 23, h: 15.5, y0: 1912.4, y1: 1915.3 }); GY.site(FC, B, f, { u: -23, v: 24, w: 23, d: 23, h: 15.5, y0: 1916, y1: 1917.3 });
    /* L 型兩翼 */
    B.box(f, 0, -14, 0, 68, 22, 15.5, BR, SL);
    B.box(f, -23, -3.5, 0, 22, 31, 15.5, BR, SL); B.E = X; B.box(f, -23, 23.5, 0, 22, 23, 15.5, BR, SL); B.E = A;
    /* 辰野式白石基座與水平橫帶 */
    for (const y of [0, 4.2, 8.8, 13.2, 15.0]) {
      B.box(f, 0, -14, y, 69, 23, y === 0 ? 2.4 : .5, WH);
      B.box(f, -23, -3.7, y, 23, 31.6, y === 0 ? 2.4 : .5, WH); B.E = X; B.box(f, -23, 23.8, y, 23, 23.4, y === 0 ? 2.4 : .5, WH); B.E = A;
    }
    for (const s of [-1, 1]) {
      for (let i = -5; i <= 5; i++) {
        B.g = .35;
        B.box(f, i * 5.2, -14 + s * 11.1, 4.9, 2.0, .14, 2.7, DKW);
        B.box(f, i * 5.2, -14 + s * 11.1, 9.5, 2.0, .14, 2.7, DKW);
        B.g = 0;
      }
    }
    /* 四坡石板屋頂 */
    GY.hip(B, f, 0, -14, 15.5, 35, 12, 26, 2, 4.0, 0, SL, C('#43494d'));
    B.E = F(1915.3, 1917.1); GY.hip(B, f, -23, -3.5, 15.5, 12, 16.5, 2, 7.5, 4.0, 0, SL, C('#43494d')); B.E = X; GY.hip(B, f, -23, 8, 15.5, 12, 28, 2, 19, 4.0, 0, SL, C('#43494d')); B.E = A;
    /* 轉角中央巴洛克門廊＋銅綠圓頂（頂高約 26.5 m） */
    B.box(f, -23, -14, 15.5, 15, 15, 3.2, WH, SL);
    B.cyl(f, -23, -14, 18.7, 6.2, 6.2, 2.6, WH, 12);
    B.cyl(f, -23, -14, 21.3, 6.4, 5.2, 1.8, CU, 16);
    B.cyl(f, -23, -14, 23.1, 5.2, 2.6, 1.5, CU, 16);
    B.cyl(f, -23, -14, 24.6, 2.6, .65, 1.0, CU, 12);
    B.cyl(f, -23, -14, 25.6, .36, .14, 1.5, C('#d8b85a'), 8);
    /* 兩側對稱衛塔小圓頂 */
    for (const [u, v] of [[24, -14], [-23, 28]]) {
      B.E = v > 0 ? X : A; B.box(f, u, v, 15.5, 9, 9, 2.8, WH, SL);
      GY.hip(B, f, u, v, 18.3, 5.0, 5.0, 1.8, 1.8, 3.6, 0, SL, C('#43494d'));
    }
    up();
  }

  /* ===== 11. 臺大醫院舊館（西址，1916 紅磚白帶文藝復興醫院群；口字形中庭迴廊＋十字步道＋噴水池＋棕櫚；1912–1921 分期改建） ===== */
  {
    B.E = F(1921);
    const ang = 15.87 * Math.PI / 180;
    const f = fr(4109, -822, ang), BR = C('#9a4434'), BR2 = C('#84382b'), WH = C('#e6dfd2'), SL = C('#555b60'), SL2 = C('#43484c'), DKW = C('#2d373d'), GN = C('#6a8f50'), GN2 = C('#527a40'), PLZ = C('#d4cdc0'), WT = C('#4b8fb0'), TRK = C('#7c6048');
    const up = GY.raising(FC, B, 1912.4, 1921, { by: GY.byRow(f, 23, -23, 2) }); GY.site(FC, B, f, { v: 11, w: 73, d: 21, h: 16.5, y0: 1912.4, y1: 1917 }); GY.site(FC, B, f, { v: -11, w: 73, d: 21, h: 16.5, y0: 1916.7, y1: 1921 });
    /* 外圍廣場基地與綠化 */
    B.box(f, 0, 0, 0, 82, 54, .18, PLZ, PLZ);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.box(f, sx * 22, sz * 23.2, .18, 22, 4.6, .16, GN, GN);
    /* 東西翼主體（實心屋頂＋四面白色飾帶與格窗） */
    for (const sx of [-1, 1]) {
      B.box(f, sx * 30, 0, 0, 14, 44, 17.2, BR2, SL);
      for (const y of [0, 4.4, 8.8, 13.0, 16.6]) B.box(f, sx * 30, 0, y, 14.8, 44.8, y === 0 ? 2.6 : .52, WH, SL2);
      /* 外側端面（u = ±37）窗列與壁柱 */
      B.g = .35;
      for (let j = -3; j <= 3; j++) for (const y of [5.1, 9.5, 13.6]) B.box(f, sx * 37.1, j * 5.4, y, .14, 2.1, y === 13.6 ? 1.8 : 2.8, DKW);
      B.g = 0;
      for (let j = -3; j <= 3; j++) B.box(f, sx * 37.25, j * 5.4 + 2.7, 0, .42, .55, 16.6, WH);
      /* 內側中庭迴廊面（u = ±23）拱柱與窗列 */
      for (let j = -2; j <= 2; j++) B.box(f, sx * 22.3, j * 4.2, 0, .6, .6, 4.4, WH);
      B.box(f, sx * 21.9, 0, 4.3, 1.8, 22.4, .45, SL, SL2);
      B.g = .35;
      for (let j = -2; j <= 2; j++) for (const y of [5.2, 9.6, 13.6]) B.box(f, sx * 22.9, j * 4.2, y, .14, 2.0, y === 13.6 ? 1.8 : 2.8, DKW);
      B.g = 0;
      GY.hip(B, f, sx * 30, 0, 17.2, 7.6, 22.4, 4.6, 15.6, 3.6, 0, SL, SL2);
    }
    /* 南北翼主體（圍合出 46×22 m 陽光紅磚中庭） */
    for (const s of [-1, 1]) {
      B.box(f, 0, s * 15.5, 0, 46, 9, 16.5, BR, SL);
      for (const y of [0, 4.4, 8.8, 13.0, 16.0]) B.box(f, 0, s * 15.5, y, 47.0, 9.8, y === 0 ? 2.6 : .52, WH, SL);
      /* 外立面窗列、壁柱與中央迎賓拱廊＋三角山牆 */
      for (let i = -4; i <= 4; i++) {
        B.g = .35;
        for (const y of [5.1, 9.5, 13.6]) B.box(f, i * 4.8, s * 20.1, y, 2.0, .14, y === 13.6 ? 1.8 : 2.8, DKW);
        B.g = 0;
        B.box(f, i * 4.8, s * 20.5, 0, .55, .65, 15.8, WH);
      }
      /* 東西翼南北端窗列（v = ±22.1） */
      for (const sx of [-1, 1]) {
        B.g = .35;
        for (const u of [26, 30, 34]) for (const y of [5.1, 9.5, 13.6]) B.box(f, sx * u, s * 22.1, y, 2.0, .14, y === 13.6 ? 1.8 : 2.8, DKW);
        B.g = 0;
      }
      /* 中央巴洛克迎賓車寄（雙柱門廊＋二樓露台欄杆＋柱廊拱窗＋弧形破山牆與兩側角翼拱頂） */
      {
        const STN = C('#cbc4b6'), STN2 = C('#b1a99a'), FBL = C('#1e3d8a'), FRD = C('#d1382e');
        /* 一樓突出灰白石造平頂車寄平台與寬石階（南側面向常德街） */
        B.box(f, 0, s * 23.2, 0, 16.4, 7.2, .95, STN2, STN);
        if (s > 0) {
          for (let st = 0; st < 4; st++) B.box(f, 0, s * (27.1 + st * .75), 0, 16.4 - st * .3, .8, .9 - st * .2, STN, STN);
          /* 前方修剪低矮灌木花台 */
          for (const sx of [-1, 1]) {
            B.box(f, sx * 13.5, 29.0, 0, 9.6, 3.8, .55, STN2, STN);
            B.box(f, sx * 13.5, 29.0, .55, 9.0, 3.2, .95, GN, GN2);
            B.box(f, sx * 13.5, 29.0, 1.45, 7.8, 2.2, .45, GN2, GN);
          }
        }
        /* 車寄深色內凹迎賓大門 */
        B.g = .3;
        for (const du of [-4.2, 0, 4.2]) B.box(f, du, s * 20.15, .95, 2.6, .2, 3.6, DKW);
        B.g = 0;
        /* 雙柱支撐車寄平頂雨庇 */
        const colPair = (cu, cv, y0, h) => {
          B.box(f, cu, cv, y0, 1.75, .75, .36, STN2, STN);
          B.cyl(f, cu - .48, cv, y0 + .36, .30, .26, h - .72, STN, 10);
          B.cyl(f, cu + .48, cv, y0 + .36, .30, .26, h - .72, STN, 10);
          B.box(f, cu, cv, y0 + h - .36, 1.85, .85, .36, WH, STN);
        };
        for (const cu of [-5.8, -2.0, 2.0, 5.8]) colPair(cu, s * 25.9, .95, 4.55);
        for (const cu of [-5.8, 5.8]) colPair(cu, s * 22.8, .95, 4.55);
        /* 車寄厚實石造頂板與二樓露台石欄杆 */
        B.box(f, 0, s * 23.4, 5.5, 16.0, 6.8, .75, STN, STN2);
        B.box(f, 0, s * 23.4, 6.25, 16.4, 7.2, .25, WH, STN);
        B.box(f, 0, s * 26.75, 6.5, 15.8, .45, 1.05, STN2, WH);
        for (const sx of [-1, 1]) B.box(f, sx * 7.75, s * 23.4, 6.5, .45, 6.8, 1.05, STN2, WH);
        for (let bi = -7; bi <= 7; bi += 2) B.box(f, bi * 1.02, s * 26.82, 6.5, .32, .52, 1.18, WH, WH);
        /* 二樓中央退縮柱廊、雙柱列與半圓拱窗 */
        B.box(f, 0, s * 20.6, 6.2, 14.4, 1.4, 6.4, BR, WH);
        for (const cu of [-5.2, -1.75, 1.75, 5.2]) colPair(cu, s * 22.1, 6.45, 5.85);
        B.g = .35;
        for (const wu of [-3.5, 0, 3.5]) {
          B.box(f, wu, s * 21.35, 7.2, 2.1, .16, 3.4, DKW);
          B.cyl(f, wu, s * 21.35, 10.6, 1.05, 1.05, .18, WH, 10);
          B.box(f, wu, s * 21.4, 11.4, .9, .14, .9, DKW);
        }
        B.g = 0;
        /* 二樓上方厚重白色古典水平簷口 */
        B.box(f, 0, s * 21.6, 12.3, 15.6, 3.4, .75, WH, STN2);
        B.box(f, 0, s * 21.8, 13.05, 16.2, 3.8, .45, STN, WH);
        /* 三樓中央巴洛克紅磚白帶主額牆＋半圓弧形破山牆＋圓形牛眼窗＋後方三角山牆 */
        B.box(f, 0, s * 20.9, 13.5, 12.2, 2.4, 3.3, BR, SL);
        for (const y of [14.4, 15.6, 16.5]) B.box(f, 0, s * 20.95, y, 12.8, 2.8, .35, WH, SL2);
        /* 中央半圓弧形破山牆（圓窗嵌其中） */
        const archSeg = 10, aR = 3.2;
        for (let ai = 0; ai < archSeg; ai++) {
          const t0 = ai / archSeg * Math.PI, t1 = (ai + 1) / archSeg * Math.PI;
          B.box(f, Math.cos((t0 + t1) / 2) * aR, s * 21.8, 16.8 + Math.sin((t0 + t1) / 2) * 2.2, 1.15, .95, .75, WH, STN2);
        }
        B.box(f, 0, s * 21.7, 16.8, 4.6, .8, 1.85, BR, SL);
        B.g = .35;
        B.box(f, 0, s * 22.15, 17.2, 1.4, .16, 1.4, DKW);
        B.g = 0;
        /* 後方疊層三角山牆 */
        B.tri(f(-6.4, 16.8, s * 20.5), f(6.4, 16.8, s * 20.5), f(0, 20.4, s * 20.5), WH);
        B.tri(f(-4.6, 17.0, s * 20.55), f(4.6, 17.0, s * 20.55), f(0, 19.6, s * 20.55), BR);
        /* 左右兩側突出角翼巴洛克圓弧山牆頭＋白帶壁柱與圓窗 */
        for (const sx of [-1, 1]) {
          const wu = sx * 9.8;
          B.box(f, wu, s * 20.8, 0, 5.2, 2.8, 16.6, BR, SL);
          for (const y of [0, 4.4, 8.8, 12.6, 16.0]) B.box(f, wu, s * 20.9, y, 5.8, 3.2, y === 0 ? 2.6 : .48, WH, SL2);
          B.box(f, wu, s * 21.0, 16.6, 5.4, 2.4, 1.8, BR, SL);
          for (let ai = 0; ai < 7; ai++) {
            const ta = (ai + .5) / 7 * Math.PI;
            B.box(f, wu + Math.cos(ta) * 2.5, s * 21.9, 17.8 + Math.sin(ta) * 1.4, .95, .8, .6, WH, STN2);
          }
          B.g = .35;
          for (const y of [5.1, 9.4, 13.4]) B.box(f, wu, s * 22.25, y, 2.0, .14, y === 13.4 ? 1.8 : 2.7, DKW);
          B.box(f, wu, s * 22.25, 17.2, 1.2, .14, 1.2, DKW);
          B.g = 0;
          for (const pu of [wu - 2.0, wu + 2.0]) B.box(f, pu, s * 22.15, 6.2, .65, .55, 9.8, WH, WH);
        }
        /* 南側主入口左側旗桿與中華民國國旗 */
        if (s > 0) {
          B.cyl(f, -6.1, 25.8, 6.45, .10, .06, 10.6, WH, 8);
          B.box(f, -4.75, 25.8, 14.9, 2.6, .06, 1.75, FRD, FRD);
          B.box(f, -5.4, 25.8, 15.78, 1.3, .08, .88, FBL, FBL);
          B.box(f, -5.4, 25.8, 16.05, .42, .10, .38, WH, WH);
        }
      }
      /* 內側中庭迴廊面（v = ±11.0）拱柱與窗列 */
      for (let i = -5; i <= 5; i++) {
        B.box(f, i * 4.0, s * 10.2, 0, .6, .6, 4.4, WH);
        B.g = .35;
        for (const y of [5.2, 9.6, 13.6]) B.box(f, i * 4.0, s * 10.9, y, 2.0, .14, y === 13.6 ? 1.8 : 2.8, DKW);
        B.g = 0;
      }
      B.box(f, 0, s * 9.8, 4.3, 45.2, 2.2, .45, SL, SL2);
      /* 實心斜屋頂 */
      GY.hip(B, f, 0, s * 15.5, 16.5, 23.6, 5.0, 19.0, 1.4, 3.6, 0, SL, SL2);
    }
    /* 中央主翼上方採光小尖塔 */
    B.box(f, 0, -15.5, 19.6, 7.2, 5.4, 3.0, WH, SL2);
    B.box(f, 0, -15.5, 22.6, 5.0, 3.6, 2.0, SL, SL2);
    /* 中央南北向貫穿走廊棟（「丰」字形核心，將原大中庭自然分為東西兩座緊湊採光內院） */
    B.box(f, 0, 0, 0, 10.8, 22.8, 16.5, BR, SL);
    for (const y of [0, 4.4, 8.8, 13.0, 16.0]) B.box(f, 0, 0, y, 11.4, 23.2, y === 0 ? 2.6 : .50, WH, SL2);
    for (const sx of [-1, 1]) {
      /* 東西兩側一樓拱廊柱列與遮雨簷 */
      for (let j = -2; j <= 2; j++) B.box(f, sx * 6.0, j * 4.0, 0, .56, .56, 4.4, WH);
      B.box(f, sx * 6.2, 0, 4.3, 1.8, 22.0, .44, SL, SL2);
      /* 面向兩座內院的二、三樓窗列 */
      B.g = .35;
      for (let j = -2; j <= 2; j++) for (const y of [5.2, 9.6, 13.6]) B.box(f, sx * 5.5, j * 4.0, y, .14, 1.9, y === 13.6 ? 1.8 : 2.7, DKW);
      B.g = 0;
    }
    GY.hip(B, f, 0, 0, 16.5, 5.9, 11.6, 2.2, 9.2, 3.4, 0, SL, SL2);
    /* 東西雙座緊湊採光內院（各約 17×21 m）：十字步道、草坪、小噴水池／花台、棕櫚樹、長椅與球燈 */
    B.box(f, 0, 0, .18, 45.2, 21.2, .16, PLZ, PLZ);
    const WD = C('#7c5234'), IR = C('#2d3336'), GLOW = C('#ffe5a8');
    for (const cS of [-1, 1]) {
      const cu = cS * 14.0;
      /* 南北兩區小草坪花圃與兩棵棕櫚 */
      for (const sz of [-1, 1]) {
        B.box(f, cu, sz * 6.4, .34, 11.6, 5.4, .16, WH, WH);
        B.box(f, cu, sz * 6.4, .36, 10.9, 4.7, .22, GN, GN);
        const tx = cu + cS * 2.8, tz = sz * 6.4;
        B.box(f, tx, tz, .58, .48, .48, 5.8, TRK, TRK);
        B.box(f, tx, tz, 6.2, 3.4, 3.4, 1.0, GN2, GN);
        for (const [dx, dz] of [[1.9, 0], [-1.9, 0], [0, 1.9], [0, -1.9]]) B.box(f, tx + dx, tz + dz, 5.8, 1.7, 1.7, .68, GN, GN);
      }
      /* 內院中央小圓形噴水池 */
      const fnSeg = 14, fR = cS < 0 ? 2.45 : 2.1, fR2 = fR - .48, yB = .34;
      for (let i = 0; i < fnSeg; i++) {
        const a0 = i / fnSeg * Math.PI * 2, a1 = (i + 1) / fnSeg * Math.PI * 2;
        const p0 = f(cu + Math.cos(a0) * fR, yB + .68, Math.sin(a0) * fR), p1 = f(cu + Math.cos(a1) * fR, yB + .68, Math.sin(a1) * fR);
        const q0 = f(cu + Math.cos(a0) * fR2, yB + .68, Math.sin(a0) * fR2), q1 = f(cu + Math.cos(a1) * fR2, yB + .68, Math.sin(a1) * fR2);
        B.tri(p0, p1, q1, WH); B.tri(p0, q1, q0, WH);
        B.tri(f(cu, yB + .52, 0), q0, q1, cS < 0 ? WT : GN);
        const b0 = f(cu + Math.cos(a0) * fR, yB, Math.sin(a0) * fR), b1 = f(cu + Math.cos(a1) * fR, yB, Math.sin(a1) * fR);
        B.tri(b0, b1, p1, WH); B.tri(b0, p1, p0, WH);
      }
      if (cS < 0) {
        B.box(f, cu, 0, yB, .9, .9, 1.35, WH, WH);
        B.box(f, cu, 0, yB + 1.35, 1.65, 1.65, .28, WH, WT);
        B.box(f, cu, 0, yB + 1.63, .45, .45, .65, WH, WT);
      } else {
        B.cyl(f, cu, 0, yB + .52, 1.2, .9, .9, GN2, 8);
      }
      /* 木質長椅與復古球燈 */
      for (const bv of [-3.2, 3.2]) {
        B.box(f, cu - cS * 3.8, bv, .34, .65, 2.4, .46, WD, WD);
        B.box(f, cu - cS * 4.05, bv, .80, .14, 2.4, .44, WD, WD);
        const lu = cu + cS * 4.0;
        B.box(f, lu, bv, .34, .16, .16, 2.4, IR, IR);
        B.g = 1.2;
        B.box(f, lu, bv, 2.74, .34, .34, .34, GLOW, GLOW);
        B.g = 0;
      }
    }
    /* 南側常德街迎賓前庭廣場、紅磚白頂矮牆、門柱、花圃與老樹路燈 */
    B.box(f, 0, 38.0, 0, 82, 22, .16, PLZ, PLZ);
    B.box(f, 0, 35.0, .16, 18, 16, .08, C('#c7bfb0'), C('#c7bfb0')); // 中央迎賓車道石磚帶
    for (const sx of [-1, 1]) {
      /* 左右對稱草坪花圃與高大老樹 */
      B.box(f, sx * 24.5, 36.8, .16, 23.0, 14.2, .16, WH, WH);
      B.box(f, sx * 24.5, 36.8, .22, 21.8, 13.0, .20, GN, GN);
      for (const [tu, tv, th, tr] of [[sx * 19.5, 33.8, 3.6, 2.9], [sx * 30.5, 34.5, 4.2, 3.2], [sx * 24.8, 41.2, 3.2, 2.4]]) {
        tree(f, tu, tv, .42, th, tr, (Math.abs(tu) > 25 ? GN2 : GN));
      }
      /* 左側迎賓區成排高大棕櫚樹（呼應實景街景） */
      if (sx < 0) {
        for (const [pu, pv] of [[-14.5, 25.0], [-19.2, 25.4], [-24.0, 25.8]]) {
          B.box(f, pu, pv, .16, .48, .48, 8.6, TRK, TRK);
          B.box(f, pu, pv, 8.5, 3.6, 3.6, 1.0, GN2, GN);
          for (const [dx, dz] of [[2.0, 0], [-2.0, 0], [0, 2.0], [0, -2.0]]) B.box(f, pu + dx, pv + dz, 8.1, 1.8, 1.8, .7, GN, GN);
        }
      }
      /* 紅磚白頂歷史矮牆與迎賓門柱 */
      B.box(f, sx * 25.0, 48.2, .16, 29.0, .65, 1.05, BR2, WH);
      B.box(f, sx * 25.0, 48.2, 1.21, 29.4, .82, .22, WH, WH);
      B.box(f, sx * 9.8, 48.2, .16, 1.5, 1.5, 2.45, BR, WH);
      B.box(f, sx * 9.8, 48.2, 2.61, 1.85, 1.85, .32, WH, WH);
      /* 入口前復古雙柱路燈 */
      for (const lu of [sx * 11.2, sx * 22.0, sx * 33.0]) {
        B.box(f, lu, 45.8, .16, .20, .20, 3.6, IR, IR);
        B.g = 1.2;
        B.box(f, lu, 45.8, 3.76, .42, .42, .44, GLOW, GLOW);
        B.g = 0;
      }
    }
    /* 北側與東側相鄰院區：復古紅磚附屬連廊（移至東翼後方，讓開北側雙柱迎賓車寄）與樹蔭步道 */
    B.box(f, 28.0, -24.8, 0, 11.2, 5.2, 6.2, BR2, SL);
    B.box(f, 28.0, -24.8, 6.2, 11.8, 5.8, .45, WH, SL2);
    GY.hip(B, f, 28.0, -24.8, 6.65, 6.0, 3.0, 3.8, 1.2, 2.2, 0, SL, SL2);
    for (const sx of [-1, 1]) {
      tree(f, sx * 46.5, -14.0, .2, 3.9, 2.8, GN2);
      tree(f, sx * 46.5, 6.0, .2, 3.5, 2.6, GN);
      tree(f, sx * 46.5, 26.0, .2, 3.8, 2.7, GN2);
    }
    /* 西側公園路邊：臺大醫院站 2 號出口玻璃雨庇意象＋行道樹（1998 捷運淡水線通車後） */
    {
      const prevE = B.E;
      B.E = F(1998.9);
      const mu = -80.0, mv = 54.0;
      B.box(f, mu, mv, 0, 12.0, 7.6, .26, PLZ, PLZ);
      B.box(f, mu, mv, .26, 7.8, 3.4, 3.2, C('#2e5f5a'), C('#3d4e4f'));
      B.box(f, mu, mv, 3.46, 9.4, 4.6, .36, C('#4a6e7c'), C('#6c8fa0'));
      B.box(f, mu, mv + 1.82, 2.8, 5.6, .16, .62, C('#1b6ea8'), C('#1b6ea8')); // 捷運淡水信義線藍／紅識別帶
      B.g = .9;
      B.box(f, mu, mv + 1.86, 1.1, 4.2, .12, 1.4, C('#e9f4ff'));
      B.g = 0;
      for (const tv of [24.0, 34.0, 56.0, 66.0]) tree(f, mu - 2.0, tv, .2, 4.0, 2.9, GN2);
      B.E = prevE;
    }
    /* 匯出中庭眼高欣賞座標供搜尋面板與空拍機一鍵進入 */
    if (typeof TPELM !== 'undefined') {
      const w3 = q => [q[0] + FC.OX, q[1], q[2] + FC.OZ];
      const eye = w3(f(-20.4, 2.9, 1.2)), look = w3(f(-11.0, 2.4, -0.4)), ctr = w3(f(-14.0, 1.0, 0));
      TPELM.ntuhCourt = { x: ctr[0], y: ctr[1], z: ctr[2], eye, look, yaw: ang };
    }
    up();
  }

  /* ===== 11b. 臺大醫院東址（新醫療大樓，1985.3 動工–1991.9 完工，15F / 68 m） ===== */
  {
    B.E = F(1991.9);
    const f = fr(4415, -742, 15.87 * Math.PI / 180);
    const WH = C('#e4e1da'), ST = C('#c7c3ba'), ST2 = C('#aba69c'), GL = C('#4b6678'), GL2 = C('#7da1b8'), RF = C('#8b9094'), RF2 = C('#62686e'), PLZ = C('#d1cbc0'), HD = C('#e6c453'), GN = C('#628a4c');
    const up = GY.raising(FC, B, 1985.3, 1991.9, { by: GY.byRow(f, 34, -34, 2) });
    GY.site(FC, B, f, { u: 0, v: 0, w: 94, d: 74, h: 68, y0: 1985.3, y1: 1991.9 });
    /* 前庭廣場與綠化帶 */
    B.box(f, 0, 0, 0, 96, 76, .2, PLZ, PLZ);
    B.box(f, -44, 0, .2, 5.5, 64, .18, GN, GN);
    /* 1–3F 寬敞醫療基座與西向迎賓大廳 */
    B.box(f, 0, 0, 0, 88, 68, 13.5, ST, RF);
    B.box(f, -45.5, 0, 0, 4.5, 32, 10.5, GL2, WH);
    B.box(f, -46.5, 0, 10.2, 6.2, 34, .9, WH, RF);
    for (const y of [4.2, 8.6, 13.1]) B.box(f, 0, 0, y, 89.2, 69.2, .55, WH, RF);
    /* 4–15F 雙側水平帶狀病房塔樓＋中央連接核心 */
    for (const sz of [-1, 1]) {
      B.box(f, 2, sz * 19.5, 13.5, 80, 23, 51.5, WH, RF);
      B.g = .35;
      for (let fl = 0; fl < 12; fl++) {
        const y = 15.2 + fl * 4.15;
        B.box(f, 2, sz * 19.5, y, 80.5, 23.4, 1.55, GL);
        B.box(f, 2, sz * 19.5, y - .55, 81.2, 24.0, .6, ST);
      }
      B.g = 0;
      /* 屋頂機房與實心頂蓋 */
      B.box(f, 2, sz * 19.5, 65.0, 81.2, 24.2, 1.0, ST2, RF);
      B.box(f, 10, sz * 19.5, 66.0, 22, 11, 3.8, ST2, RF2);
    }
    /* 中央挑高玻璃採光中庭 */
    B.box(f, 2, 0, 13.5, 68, 17, 22.0, GL2, GL);
    for (let x = -28; x <= 32; x += 10) B.box(f, x, 0, 35.5, .7, 17.6, .6, WH, WH);
    /* 北翼高樓連接橋（高層空橋） */
    B.box(f, -20, 0, 40.0, 16, 17.5, 16.0, WH, RF);
    B.g = .35; for (const y of [42, 46.2, 50.4]) B.box(f, -20, 0, y, 16.4, 17.8, 1.5, GL); B.g = 0;
    /* 屋頂緊急停機坪標示 */
    B.box(f, -24, 19.5, 66.05, 14, 14, .18, RF2, RF2);
    B.box(f, -24, 19.5, 66.24, 8.6, 1.2, .06, HD, HD);
    B.box(f, -27.4, 19.5, 66.24, 1.2, 8.6, .06, HD, HD);
    B.box(f, -20.6, 19.5, 66.24, 1.2, 8.6, .06, HD, HD);
    up();
  }

  /* ===== 11c. 臺大兒童醫療大樓（2003.10 動工–2008.12 完工，22F / 99.8 m；風車型彩色積木外觀） ===== */
  {
    B.E = F(2008.9);
    const f = fr(4327, -880, 15.87 * Math.PI / 180);
    const WH = C('#eeeae0'), GR = C('#68a86a'), BL = C('#5594c7'), YL = C('#e3b84c'), OR = C('#df7c52'), GL = C('#456173'), RF = C('#8b9399'), RF2 = C('#5d666e'), PLZ = C('#d4cfc4');
    const up = GY.raising(FC, B, 2003.8, 2008.9, { by: GY.byRow(f, 20, -20, 2) });
    GY.site(FC, B, f, { u: 0, v: 0, w: 54, d: 46, h: 99.8, y0: 2003.8, y1: 2008.9 });
    B.box(f, 0, 0, 0, 56, 48, .22, PLZ, PLZ);
    /* 1–4F 多彩童趣裙樓與入口「愛的彩色城堡」意象 */
    B.box(f, 0, 0, 0, 48, 40, 16.0, WH, RF);
    B.box(f, -23.6, -10, 0, 3.2, 12, 11.5, YL, RF);
    B.box(f, -23.8, 4, 0, 3.4, 11, 14.0, OR, RF);
    B.box(f, -23.2, 14, 0, 2.8, 8, 9.5, BL, RF);
    B.box(f, 0, 0, 16.0, 49.0, 41.0, .8, GR, RF);
    /* 5–20F 風車型四色積木主塔 */
    B.box(f, 0, 0, 16.8, 36, 30, 74.2, WH, RF);
    /* 四角錯層彩色翼塊（健康森林・天空之城） */
    B.box(f, -15, -12, 16.8, 12, 12, 62.0, GR, RF);
    B.box(f, 15, -11, 16.8, 12, 14, 68.5, BL, RF);
    B.box(f, 14, 12, 16.8, 13, 12, 56.0, YL, RF);
    B.box(f, -14, 12, 16.8, 11, 11, 49.5, OR, RF);
    B.g = .35;
    for (let fl = 0; fl < 16; fl++) {
      const y = 18.8 + fl * 4.4;
      B.box(f, 0, 0, y, 36.4, 30.4, 1.5, GL);
      if (y < 76) B.box(f, -15, -12, y, 12.4, 12.4, 1.45, GL);
      if (y < 82) B.box(f, 15, -11, y, 12.4, 14.4, 1.45, GL);
      if (y < 70) B.box(f, 14, 12, y, 13.4, 12.4, 1.45, GL);
      if (y < 64) B.box(f, -14, 12, y, 11.4, 11.4, 1.45, GL);
    }
    B.g = 0;
    /* 21–22F 退縮冠頂與實心屋頂蓋（總高 99.8 m） */
    B.box(f, 0, 0, 91.0, 26, 22, 6.2, WH, RF);
    B.box(f, 0, 0, 97.2, 18, 14, 2.6, BL, RF2);
    up();
  }

  /* ===== 12. 台開金融大樓（重慶南路一段 2 號，1994 陳其寬設計，22F / 86 m） ===== */
  {
    B.E = F(1994);
    const f = fr(3654, -1399, FC.A);
    const ST1 = C('#bdb6aa'), ST2 = C('#9e978b'), DKW = C('#30414a'), RF = C('#777570'), PLZ = C('#d4cdc0');
    // 挑高門廳基座（1–3F）
    B.box(f, 0, 0, 0, 56, 36, 11.5, ST2, RF);
    B.box(f, 0, 0, 0, 57.2, 37.2, 1.0, PLZ);
    B.box(f, 0, 0, 11.0, 57.0, 37.0, .9, ST1, RF);
    // 4–22F 暖灰花崗石主量體（垂直柱列＋細緻深青灰窗格）
    B.box(f, 0, 0, 11.5, 52, 32, 70.5, ST1, RF);
    B.box(f, 0, 0, 81.2, 53.0, 33.0, 1.1, ST2, RF);
    for (const s of [-1, 1]) {
      // 南北長面：垂直石柱列與逐層細窗帶
      for (let i = -6; i <= 6; i++) B.box(f, i * 4.1, s * 16.18, 11.5, .92, .46, 70.2, ST2);
      for (let i = -6; i < 6; i++) {
        B.g = .32;
        for (let y = 13.4; y < 79.5; y += 3.5) B.box(f, i * 4.1 + 2.05, s * 16.06, y, 3.1, .12, 1.9, DKW);
        B.g = 0;
      }
      // 東西短面
      for (let i = -3; i <= 3; i++) B.box(f, s * 26.18, i * 4.8, 11.5, .46, .95, 70.2, ST2);
      for (let i = -3; i < 3; i++) {
        B.g = .32;
        for (let y = 13.4; y < 79.5; y += 3.5) B.box(f, s * 26.06, i * 4.8 + 2.4, y, .12, 3.7, 1.9, DKW);
        B.g = 0;
      }
    }
    // 轉角斜切柱飾＋退縮機房實心屋頂
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.box(f, sx * 25.4, sz * 15.4, 11.5, 2.6, 2.6, 70.6, ST2, RF);
    B.box(f, 0, 0, 82.0, 32, 19, 4.2, ST2, RF);
    B.box(f, 0, 0, 86.0, 22, 13, 1.8, RF, RF);
  }

  /* ===== 13. 第一銀行總行大樓（重慶南路一段 30 號，1981 郭茂林，22F / 88 m） ===== */
  {
    B.E = F(1981);
    const f = fr(3662, -1257, FC.A);
    const WH = C('#cfc9bd'), WH2 = C('#b5aea0'), BRN = C('#4a433d'), RF = C('#797670');
    // 1F 退縮基座廣場
    B.box(f, 0, 0, 0, 36, 42, 4.8, WH2, RF);
    // 2–6F 經典挑出裙樓量體
    B.box(f, 0, 0, 4.8, 42, 48, 17.5, WH, RF);
    B.box(f, 0, 0, 22.0, 42.6, 48.6, .8, WH2, RF);
    // 7–22F 修長主塔＋暖白垂直遮陽肋與深棕凹窗
    B.box(f, 0, 0, 22.3, 35, 38, 60.7, WH, RF);
    B.box(f, 0, 0, 82.2, 36.2, 39.2, 1.2, WH2, RF);
    for (const s of [-1, 1]) {
      for (let i = -4; i <= 4; i++) B.box(f, i * 4.0, s * 19.22, 22.3, .72, .52, 60.2, WH2);
      for (let i = -4; i < 4; i++) {
        B.g = .30;
        for (let y = 24.0; y < 80.5; y += 3.5) B.box(f, i * 4.0 + 2.0, s * 19.06, y, 3.1, .12, 1.8, BRN);
        B.g = 0;
      }
      for (let i = -4; i <= 4; i++) B.box(f, s * 17.72, i * 4.3, 22.3, .52, .72, 60.2, WH2);
      for (let i = -4; i < 4; i++) {
        B.g = .30;
        for (let y = 24.0; y < 80.5; y += 3.5) B.box(f, s * 17.56, i * 4.3 + 2.15, y, .12, 3.3, 1.8, BRN);
        B.g = 0;
      }
      // 2–6F 挑出窗帶
      B.g = .28;
      for (const y of [6.4, 9.8, 13.2, 16.6]) {
        B.box(f, 0, s * 24.06, y, 39.5, .12, 1.8, BRN);
        B.box(f, s * 21.06, 0, y, .12, 45.5, 1.8, BRN);
      }
      B.g = 0;
    }
    // 階梯屋突（實心封頂）
    B.box(f, 0, 0, 83.0, 22, 24, 4.2, WH2, RF);
    B.box(f, 0, 0, 87.0, 13, 15, 2.0, RF, RF);
  }

  /* ===== 14. 亞洲廣場大樓（忠孝西路一段 50 號，1990 完工，27F / 104 m） ===== */
  {
    B.E = F(1990);
    const f = fr(3953, -1327, FC.A);
    const BD = C('#c7ccd0'), BD2 = C('#aeb5ba'), GLW = C('#5d7484'), PD = C('#455159'), RF = C('#7d8184');
    // 1–5F 百貨商場基座
    B.box(f, 0, 0, 0, 44, 52, 20.5, PD, RF);
    B.box(f, 0, 0, 20.0, 45.2, 53.2, 1.1, BD, RF);
    // 6–27F 淺灰藍玻璃帷幕與白灰金屬帶交織主體
    B.box(f, 0, 0, 20.5, 41, 46, 77.5, BD, RF);
    for (const s of [-1, 1]) {
      for (let i = -4; i <= 4; i++) B.box(f, i * 4.8, s * 23.16, 20.5, .75, .36, 77.5, BD2);
      for (let i = -4; i < 4; i++) {
        B.g = .34;
        for (let y = 22.0; y < 96.5; y += 3.6) B.box(f, i * 4.8 + 2.4, s * 23.06, y, 3.8, .12, 2.1, GLW);
        B.g = 0;
      }
      for (let i = -4; i <= 4; i++) B.box(f, s * 20.66, i * 5.2, 20.5, .36, .75, 77.5, BD2);
      for (let i = -4; i < 4; i++) {
        B.g = .34;
        for (let y = 22.0; y < 96.5; y += 3.6) B.box(f, s * 20.56, i * 5.2 + 2.6, y, .12, 4.1, 2.1, GLW);
        B.g = 0;
      }
    }
    // 雙段退縮塔頂（實心屋頂）
    B.box(f, 0, 0, 98.0, 34, 38, 4.2, BD2, RF);
    B.box(f, 0, 0, 102.2, 22, 24, 2.6, PD, RF);
  }
};

/* ---------- 臺北車站（第四代北車，1989 沈祖海・郭茂林）：149×110×48 m ----------
   含站前南廣場與捷運玻璃雨遮、四面挑高門廊柱列、暖米白預鑄格柵外牆、三階現代斗栱挑簷、
   橘紅琉璃瓦盝頂大屋頂與中央黑白大廳玻璃採光天窗（全實心封頂）。主頁與時間軸共用。 */
FC.station4 = B => {
  const C = GY.col, p = FC.w(177, 0, -790), f = GY.frame(p[0], p[2], FC.A), g = (u, y, v) => f(v, y, -u);
  const WL = C('#d6cec0'), WL2 = C('#bfb6a6'), WL3 = C('#a39a8b'), RF = C('#827a6f');
  const DK = C('#2e363c'), GL = C('#3a4c57'), SKY = C('#7ea2b5'), STL = C('#dde2e6');
  const RED = C('#9c362a'), TL = C('#b35733'), RDG = C('#d29a66');
  const PV = C('#c7c0b2'), PV2 = C('#b2aa9c'), GR = C('#628448'), TRK = C('#5b4636');
  const winRow = (fn, v, w, y, h, n, col = GL, k = .62) => {
    B.g = .34;
    for (let i = 0; i < n; i++) B.box(fn, w * ((i + .5) / n - .5), v, y, w / n * k, .14, h, col);
    B.g = 0;
  };
  // 0. 基座台階＋站前南廣場鋪面＋捷運玻璃雨遮＋旗桿與綠樹
  B.box(f, 0, 0, 0, 162, 122, .48, PV2, PV);
  B.box(f, 0, 0, 0, 166, 126, .24, WL3, PV2);
  // 南廣場（面向忠孝西路）
  B.box(f, 0, 82, 0, 162, 46, .32, PV, PV);
  for (let u = -72; u <= 72; u += 16) B.box(f, u, 82, .32, .55, 44, .05, PV2);
  for (const s of [-1, 1]) {
    // 東西側地下街／捷運出口斜頂透明玻璃雨遮
    const ex = s * 46;
    B.box(f, ex, 79, .32, 17, 7.6, .3, WL3);
    B.g = .46; B.box(f, ex, 79, .62, 15.2, 6.2, 3.6, SKY); B.g = 0;
    B.box(f, ex, 79, 4.2, 16.8, 7.6, .35, STL);
    GY.gable(B, f, ex - 8.6, ex + 8.6, 75.0, 79, 83.0, 4.5, 5.9, SKY, { ridge: STL, n: 4 });
    // 廣場綠帶花台與景觀樹
    for (const u of [s * 68, s * 73]) {
      B.box(f, u, 92, .32, 4.2, 14, .45, WL2);
      B.box(f, u, 92, .75, 3.4, 13, .12, GR);
      for (const dv of [-4, 0, 4]) {
        B.box(f, u, 92 + dv, .85, .36, .36, 2.8, TRK);
        B.cyl(f, u, 92 + dv, 3.3, 1.8, 2.2, 1.8, GR, 7);
        B.cyl(f, u, 92 + dv, 5.1, 2.1, .6, 1.5, C('#739856'), 7);
      }
    }
  }
  // 站前中央圓形花台與旗桿
  B.cyl(f, 0, 94, .32, 5.2, 4.8, .55, WL2, 16);
  B.cyl(f, 0, 94, .87, 4.2, 4.0, .14, GR, 16);
  B.cyl(f, 0, 94, .95, .24, .12, 11.5, STL, 8);

  // 1. 1–2F 挑高迴廊與退縮大廳玻璃核心（東西南北門廳）
  B.g = .52; B.box(f, 0, 0, .48, 141, 102, 9.2, DK, RF); B.g = 0;
  B.box(f, 0, 0, 9.5, 149.4, 110.4, .9, WL2, RF);
  for (const s of [-1, 1]) {
    // 南北面柱列（18 根粗壯花崗石方柱）
    for (let i = -9; i <= 9; i++) {
      const u = i * 7.8;
      B.box(f, u, s * 54.6, .48, i === 0 ? 1.9 : 1.4, 1.6, 9.2, WL);
    }
    // 東西面柱列
    for (let i = -6; i <= 6; i++) {
      const v = i * 8.6;
      B.box(f, s * 74.1, v, .48, 1.6, i === 0 ? 1.9 : 1.4, 9.2, WL);
    }
    // 四面中央主門廳挑出雨遮與門牌紅飾帶
    B.box(f, 0, s * 56.6, 7.6, 26, 3.8, .65, WL3);
    B.box(f, 0, s * 58.3, 8.2, 10.6, .35, 1.2, RED);
    B.box(f, s * 76.1, 0, 7.6, 3.8, 22, .65, WL3);
    B.box(f, s * 77.8, 0, 8.2, .35, 9.4, 1.2, RED);
  }

  // 2. 3–6F 暖米白預鑄格柵主體（y = 9.8..26.8 m）
  B.box(f, 0, 0, 9.8, 149, 110, 17.0, WL, RF);
  for (const y of [13.6, 17.9, 22.2, 26.2]) B.box(f, 0, 0, y, 150.2, 111.2, .55, WL2, RF);
  for (const s of [-1, 1]) {
    for (const y of [10.8, 14.9, 19.2, 23.3]) {
      winRow(f, s * 55.12, 140, y, 2.35, 28, GL, .66);
      winRow(g, s * 74.62, 100, y, 2.35, 20, GL, .66);
    }
    for (let i = -9; i <= 9; i++) B.box(f, i * 7.8, s * 55.3, 9.8, 1.15, .52, 16.8, WL2);
    for (let i = -6; i <= 6; i++) B.box(f, s * 74.8, i * 8.6, 9.8, .52, 1.15, 16.8, WL2);
  }

  // 3. 層層出挑現代斗栱簷口（y = 26.6..29.6 m）
  B.box(f, 0, 0, 26.6, 151.5, 112.5, .95, WL3, RF);
  B.box(f, 0, 0, 27.55, 154.5, 115.5, .95, WL2, RF);
  B.box(f, 0, 0, 28.5, 158.0, 119.0, 1.1, WL, RF);
  for (const s of [-1, 1]) {
    for (let u = -72; u <= 72; u += 6.0) B.box(f, u, s * 56.8, 27.0, 1.4, 2.2, 1.6, WL3);
    for (let v = -52; v <= 52; v += 6.5) B.box(f, s * 76.3, v, 27.0, 2.2, 1.4, 1.6, WL3);
  }

  // 4. 橘紅琉璃瓦盝頂大屋頂＋中央黑白大廳玻璃採光天窗（全實心封頂）
  GY.hip(B, f, 0, 0, 29.5, 81.5, 62.5, 48.5, 30.5, 16.0, 2.5, TL, RDG);
  // 實心平頂結構平台
  B.box(f, 0, 0, 44.8, 97, 61, 1.8, RF, RF);
  // 天窗矮牆框
  B.box(f, 0, 0, 46.5, 82, 46, .75, WL2, RF);
  // 網格採光天窗（淺藍灰玻璃＋白色鋼骨格柵）
  B.g = .42; B.box(f, 0, 0, 47.0, 76, 40, .85, SKY, SKY); B.g = 0;
  for (let u = -38; u <= 38; u += 7.6) B.box(f, u, 0, 47.82, .45, 40.6, .32, STL);
  for (let v = -20; v <= 20; v += 8.0) B.box(f, 0, v, 47.82, 76.6, .45, .32, STL);
  // 天窗四角微抬屋脊裝飾
  for (const s of [-1, 1]) B.box(f, 0, s * 23.0, 46.6, 84, 1.1, 1.35, RDG);
  for (const s of [-1, 1]) B.box(f, s * 41.0, 0, 46.6, 1.1, 47, 1.35, RDG);
};

/* 這支畫過的房子（城內座標），js/fc-today.js 的粗略大樓要跳過；FC.nIn＝主頁粗略方塊要藏的範圍 */
FC.OWN = [
  [3435, -1437, 3403, -1467, 1],
  [3471, -1444, 3449, -1467],
  [3454, -1377, 3441, -1392],
  [3590, -1389, 3497, -1461, 2],
  [3519, -1583, 3449, -1661],
  [3440, -1612, 3412, -1695],
  [3487, -1650, 3435, -1670],
  [3460, -1698, 3421, -1738],
  /* 舊西門（js/fc-ximen.js） */
  [3333, -880, 3238, -960],   /* 弧形玻璃大樓、德立莊、4 號出口 */
  [3316, -835, 3263, -871],   /* oaní */
  [3246, -837, 3236, -848],   /* 廣場上的樓梯口 */
  /* 新增西區門戶與城門周邊地標（排除舊灰盒重疊） */
  [3768, -1366, 3734, -1410], /* 基泰忠孝 */
  [3840, -1354, 3793, -1393], /* 國家攝影文化中心 */
  [4312, -1146, 4226, -1272], /* 舊市議會地上權案 */
  [4296, -450, 4212, -530],   /* 張榮發基金會 */
  [4074, -298, 3986, -438],   /* 國家圖書館 */
  [4082, -614, 3990, -702],   /* 外交部 */
  [4078, 170, 3972, 74],      /* 臺灣菸酒公賣局 */
  [3610, -352, 3512, -468],   /* 司法大廈 */
  [4415, -1362, 4330, -1425], /* 行政院 */
  [4460, -1235, 4370, -1315], /* 監察院 */
  [4165, -782, 4052, -860],   /* 臺大醫院舊館（西址，常德街 1 號真實街廓，避開中山南路） */
  [4468, -695, 4360, -792],   /* 臺大醫院東址（新醫療大樓） */
  [4365, -845, 4290, -918],   /* 臺大兒童醫院 */
  [3942, -1258, 3856, -1344], /* 新光摩天大樓（排除粗方塊） */
  [3692, -1374, 3630, -1424], /* 台開金融大樓 */
  [3686, -1230, 3636, -1286], /* 第一銀行總行大樓 */
  [3978, -1254, 3926, -1356], /* 亞洲廣場大樓 */
  [4165, -1430, 3975, -1575]  /* 臺北車站（第四代北車） */
];
FC.mine = (x, z) => {
  const X = x + FC.OX, Z = z + FC.OZ;
  return FC.OWN.some(o => X < o[0] && X > o[2] && Z < o[1] && Z > o[3]
    && !(o[4] === 1 && Z > -1433)
    && !(o[4] === 2 && ((X > 3540 && Z > -1425) || (X > 3519 && X < 3590 && Z > -1428))));
};
FC.nIn = (x, z) => { const f = FCNORTH.H; let q = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if (f[i + 1] > z !== f[j + 1] > z && x < (f[j] - f[i]) * (z - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) q = !q; return q };

/* ---------- 一般（完整）模式也要有城門（Sean 2026/12/29：東門「跑台北城時有，一般模式時沒」） ----------
   把四座城門、琉璃瓦屋頂、中文匾額、周邊圓環、地標與北門一帶「今天」的樣子放進主頁場景，同位置的粗略方塊收起來 */
FC.home = () => {
  const toGroup = (B, filt = true, matOpts = null) => {
    const grp = new T.Group();
    const alive = e => !filt || (e[0] <= 4 && (e[1] > 60 ? e[1] - 80 : e[1] > 20 ? e[1] - 40 : e[1]) > 4);
    const P = [[], []], K = [[], []]; let sd = 7; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647, lit = new Map();
    for (let i = 0; i < B.i.length; i += 3) {
      const k = B.i[i], e = [B.e[k * 3], B.e[k * 3 + 1]];
      if (!alive(e)) continue;
      if (B.e[k * 3 + 2] > .2 && !lit.has(k)) lit.set(k, B.e[k * 3 + 2] >= .9 || rn() < .65);
      const w = lit.get(k) ? 1 : 0;
      for (let j = 0; j < 3; j++) {
        const v = B.i[i + j] * 3;
        P[w].push(B.p[v], B.p[v + 1], B.p[v + 2]);
        K[w].push(B.c[v] / 255, B.c[v + 1] / 255, B.c[v + 2] / 255);
      }
    }
    P.forEach((p, w) => {
      if (!p.length) return;
      const g = new T.BufferGeometry(), m = new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .9, side: T.DoubleSide }, matOpts || {}));
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(K[w], 3));
      g.computeVertexNormals();
      if (w) { m.emissive.set(0xffc27a); m.emissiveIntensity = 0; nightMats.push(m) } else dimN(m, .5);
      if (night) m.emissiveIntensity = w ? .85 : 0;
      const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; grp.add(q);
    });
    return grp;
  };
  const B = new FC.Batch(), GRZ = new FC.Batch();
  FC._isHome = true;
  for (const g of FC.GATES) if (!g.gone) FC.gate(B, g, GRZ);
  FC.north(B); FC.ximen(B);
  { B.E = [-9, 9]; FC.station4(B); }
  FC._isHome = false;
  const o = toGroup(B, true);
  const grz = toGroup(GRZ, true, { roughness: .28, metalness: .14 });
  o.add(grz);
  /* 東、南、小南門石雕中文匾額 */
  if (FC.plaques) FC.plaques([o], false);
  FC.ximenSigns([o], false);
  o.position.copy(FC.root.position); o.name = 'fc-today'; S.add(o); FC.homeG = o;
  /* 四階段北門廣場：掛在 FC.homeG 下，進時間軸時整組自動隱藏，避免重複 */
  FC.plazaG = [0, 1, 2, 3].map(st => { const pb = new FC.Batch(); FC.plaza(pb, { stage: st }); const pg = toGroup(pb, false); pg.name = 'bm-p' + st; o.add(pg); return pg });
  if (typeof BEIMEN !== 'undefined') BEIMEN.bind(FC.plazaG);
  const at = FC.GATES.filter(g => !g.gone).map(g => { const p = FC.w(g.u, 0, g.v); return [p[0] + FC.OX, p[2] + FC.OZ] });
  /* 年代滑桿把方塊寫回原位時，js/years.js 會再叫一次；同時隱藏壓在城門拱門裡的隨機 CITYFAR 路樹 */
  FC.homeHide = m => {
    if (!m.isInstancedMesh || m.parent !== S) return;
    const isBox = m.geometry.type === 'BoxGeometry' && m.count >= 400;
    const isTree = !isBox && m.count > 1000;
    if (!isBox && !isTree) return;
    const A = m.instanceMatrix.array; let n = 0;
    for (let i = 0; i < m.count; i++) {
      const x = A[i * 16 + 12], z = A[i * 16 + 14];
      if (A[i * 16 + 13] <= -800) continue;
      if (isBox ? (at.some(p => Math.hypot(p[0] - x, p[1] - z) < 20) || FC.mine(x - FC.OX, z - FC.OZ) || (x > 3211 && x < 3252 && z > -850 && z < -790)) : at.some(p => Math.hypot(p[0] - x, p[1] - z) < 26)) {
        A[i * 16 + 13] = -900; n++;
      }
    }
    if (n) { m.instanceMatrix.needsUpdate = true; FC.homeN = (FC.homeN || 0) + n }
  };
  S.children.forEach(FC.homeHide); markShadow(true, true)
};
