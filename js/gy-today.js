/* 貴陽街時間軸：1968 年以後的東西，以及「今天」畫面在主頁模型上補的細節。只在時間軸模式看得到，不影響主頁。
   依據：大樓輪廓與高度＝data/citywh.js（官方實測）、華江橋線形＝主頁的道路中心線（1968 年通車）、堤防沿今環河南路。
   示意：堤防高度與厚度、河濱步道與自行車道的位置、騎樓、招牌（只放低飽和色塊，不寫店名）、機車、行道樹 */
GY.now = () => {
  const B = new GY.Batch(), H = new GY.Batch(), C = GY.col, r = GY.rand(2026), pick = a => GY.pick(r, a), pal = a => a.map(C), E1 = [3.78, 9];
  const DK = C('#3a3f42'), GL = C('#5d6d75'), CO = C('#a8a49b'), SG = pal(['#8c5a50', '#5f7480', '#7c8468', '#a08a5c', '#75667c', '#9a9a94', '#5d7a74']), WT = C('#c9c6bd');
  /* 沿街的樓：每一面朝貴陽街的牆補上騎樓開口、柱子、樓層窗帶、招牌色塊 */
  B.E = E1; const st = [], KP = B, NIL = new GY.Batch();
  for (const b of CITYWH.N) {
    const B = OLDH.own(b) || BKHIST.own(b) || GY.lungIn(b) ? NIL : KP;   /* 慈惠醫院與隔壁有自己的立面（js/oldhouses-b.js）；亂數照抽 */
    const p = []; for (let i = 2; i < b.length; i += 2) p.push([b[i] - GY.OX, b[i + 1] - GY.OZ]); if (p.length < 3) continue; B.E = [Math.min(4.1, Math.max(E1[0], (GY.bE && GY.bE.get(b) || 0) + .2)), 9];   /* 牆蓋好才有窗 */ let ar = 0; p.forEach((a, i) => { const c = p[(i + 1) % p.length]; ar += a[0] * c[1] - c[0] * a[1] });
    p.forEach((a, i) => {
      const c = p[(i + 1) % p.length], dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz), mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2; if (L < 3 || mx < -200 || mx > 400 || GYG.own(mx, mz)) return;
      { /* 不臨街的牆面也補窗，轉角和巷口才不會是一整片白牆 */
        const q = Math.abs(mz - GY.zc(mx)); if (q < 48 && b[0] > 6) { const s = ar > 0 ? 1 : -1, nx = dz / L * s, nz = -dx / L * s, n = Math.max(1, Math.round(L / 4.6)), w = L / n, f = (u, y) => [a[0] + dx / L * u + nx * .05, y, a[1] + dz / L * u + nz * .05]; if (!(Math.abs(dx) > Math.abs(dz) * 1.5 && q >= 4 && q <= 13.5 && nz * (mz - GY.zc(mx)) <= 0)) { for (let y = 4.4; y < b[0] - 1.6; y += 3.2) for (let k = 0; k < n; k++) if (r() < .72) { B.g = r() < .4 ? .3 : .02; const h = r() < .3 ? .8 : 1.35, m = w * (.28 + r() * .08); B.quad(f(k * w + m, y), f((k + 1) * w - m, y), f((k + 1) * w - m, y + h), f(k * w + m, y + h), r() < .5 ? GL : DK) } B.g = 0 } }
      }
      const zc = GY.zc(mx), dd = mz - zc, s = ar > 0 ? 1 : -1, nx = dz / L * s, nz = -dx / L * s; if (Math.abs(dx) < Math.abs(dz) * 1.5 || Math.abs(dd) < 4 || Math.abs(dd) > 13.5 || nz * dd > 0) return;   /* 外法線要朝街心 */
      const hh = b[0], f = (u, y, v) => [a[0] + dx / L * u + nx * v, y, a[1] + dz / L * u + nz * v], n = Math.max(1, Math.round(L / 4.4)), w = L / n; st.push([mx, dd, L]);
      const g1 = Math.min(3.3, hh - .4); B.quad(f(0, .02, .05), f(L, .02, .05), f(L, g1, .05), f(0, g1, .05), DK);
      for (let k = 0; k <= n; k++) B.box(f, Math.min(L - .25, Math.max(.25, k * w)), .16, 0, .5, .3, g1, CO);
      B.box(f, L / 2, .22, g1, L, .44, .5, WT);
      for (let k = 0; k < n; k++) { B.g = r() < .7 ? .5 + r() * .35 : .05; B.quad(f(k * w + .5, .3, .09), f((k + 1) * w - .5, .3, .09), f((k + 1) * w - .5, 2.5, .09), f(k * w + .5, 2.5, .09), pick([GL, C('#6e6a62'), C('#81796a')])); B.g = .25; if (r() < .8) B.box(f, (k + .5) * w, .5, g1 - .55 + r() * .5, w * (.55 + r() * .35), .16, .7 + r() * .4, pick(SG)); B.g = 0; if (r() < .32 && hh > 7) { const h = 1.6 + r() * 2.6; B.box(f, k * w + .3, .9, g1 + .8 + r(), .16, .95, h, pick(SG)) } }
      B.g = .3; for (let y = g1 + 1.1; y < hh - 1.6; y += 3.2) for (let k = 0; k < n; k++) { if (r() < .06) continue; B.g = r() < .5 ? .34 : .02; const q = r() < .2 ? 1.1 : .55; B.quad(f(k * w + q, y, .05), f((k + 1) * w - q, y, .05), f((k + 1) * w - q, y + 1.45, .05), f(k * w + q, y + 1.45, .05), r() < .5 ? GL : DK); if (r() < .25) { B.g = 0; B.box(f, k * w + w * .5, .3, y - .75, .8, .5, .55, WT); B.g = .3 } } B.g = 0
    })
  }
  B.E = E1;
  /* 機車格：一列一列的小色塊；行道樹 */
  const sc = [], tr = [], SCT = GY.geo((B, f) => { B.box(f, 0, 0, .25, 1.35, .32, .42, C('#6f7a80')); B.box(f, -.15, 0, .67, .7, .28, .12, C('#2f3336')); B.box(f, .55, 0, .3, .16, .4, .75, C('#8f9aa0')); B.box(f, -.5, 0, 0, .42, .12, .42, C('#26282a')); B.box(f, .55, 0, 0, .42, .12, .42, C('#26282a')) });
  for (const s of [-1, 1]) for (let x = -196; x < 206; x += 1) { const zc = GY.zc(x), on = Math.sin(x * .11 + s) > .15 && !(x > -8 && x < 10) && !(x > 72 && x < 86) && Math.abs(x + 145) > 7 && !(x > -48 && x < -24 && s > 0); if (on && r() < .85) sc.push({ x, z: zc + s * 6.1, a: Math.PI / 2 + (r() - .5) * .2, s: 1, E: E1 }) }
  for (const s of [-1, 1]) for (let x = -188; x < 205; x += 13) if (Math.abs(x) > 9 && Math.abs(x + 145) > 9 && Math.abs(x + 36) > 9 && r() < .8 && !(x > 68 && x < 102)) tr.push({ x: x + s * 3, z: GY.zc(x) + s * 6.9, s: 5 + r() * 1.6, a: r() * 6, E: E1 });
  GY.inst(SCT, sc, [GY.root, GY.today]);
  /* 路燈（位置示意） */
  for (let x = -186, i = 0; x < 205; x += 23, i++) { const s = i & 1 ? 1 : -1, z = GY.zc(x), f = GY.frame(x, z + s * 6.6, 0, s < 0); B.E = E1; B.cyl(f, 0, 0, 0, .09, .07, 7.2, CO, 5); B.box(f, 0, -.8, 7.1, .16, 1.8, .12, CO); B.g = 1; B.box(f, 0, -1.6, 6.98, .3, .7, .12, C('#f2ead8')); B.g = 0; GY.lamp(f(0, 6.95, -1.6), 1.9, E1); GY.lamp(f(0, .16, -1.8), 9, E1, 1) }
  /* 街道標線 */
  B.E = [3.7, 9]; for (let x = -196; x < 200; x += 9) { const f = GY.frame(x, GY.zc(x), Math.atan2(GY.zc(x + 5) - GY.zc(x), 5)); B.box(f, 2, 0, .1, 4, .14, .03, C('#e8e6de')) }

  /* 堤防：沿環河南路外側；1960–70 年代以後 */
  /* LV：各點離舊河岸線多遠，避開現在環河快速道路的高架（示意） */
  const LV = [95, 95, 95, 95, 95, 92, 46, 30, 30, 30, 30, 30, 30, 30, 30, 30], bk = GY.BANK, off = d => bk.map((p, i) => { const a = bk[Math.max(0, i - 1)], c = bk[Math.min(bk.length - 1, i + 1)], dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz); const w = d + (d < 0 ? -1 : 1) * LV[i]; return [p[0] + dz / L * w, p[1] - dx / L * w] });
  const strip = (Q, d0, d1, y0, y1, col, i0, i1) => { const a = off(d0), b = off(d1); for (let i = i0; i < i1; i++) { const p = (k, q, y) => [q[k][0], y, q[k][1]]; Q.quad(p(i, a, y1), p(i + 1, a, y1), p(i + 1, b, y1), p(i, b, y1), col); if (y1 - y0 > .3) { Q.quad(p(i, a, y0), p(i + 1, a, y0), p(i + 1, a, y1), p(i, a, y1), col); Q.quad(p(i, b, y0), p(i + 1, b, y0), p(i + 1, b, y1), p(i, b, y1), col) } } }, sg = GY.bankD(...off(20)[6]) > 0 ? 1 : -1;
  GY.off = d => off(d * sg);
  for (const Q of [B]) { Q.E = [3.4, 9]; strip(Q, 0.01 * sg, 1.3 * sg, -.6, 5.6, C('#b9b5aa'), 1, 14); strip(Q, 0.01 * sg, 1.6 * sg, 5.6, 5.95, C('#a5a196'), 1, 14); /* 平鋪的面不會長高，等淡接開始才出現 */ Q.E = [3.9, 9]; strip(Q, 2 * sg, 120 * sg, 0, .04, C('#8fae66'), 1, 13); strip(Q, 54 * sg, 58 * sg, 0, .1, C('#9a6a58'), 1, 13); strip(Q, 60 * sg, 62.4 * sg, 0, .1, C('#c0b8a6'), 1, 13) }
  /* 河濱公園的樹、自行車（自行車在 tick 裡沿車道移動） */
  { const a = GY.off(32), b = GY.off(82), c = GY.off(140); for (const [q, n] of [[a, 4], [b, 4], [c, 5]]) for (let i = 1; i < 12; i++) for (let k = 0; k < n; k++) { const t = (k + r()) / n; tr.push({ x: q[i][0] + (q[i + 1][0] - q[i][0]) * t + (r() - .5) * 22, z: q[i][1] + (q[i + 1][1] - q[i][1]) * t + (r() - .5) * 22, s: 6 + r() * 4, a: r() * 6, E: [3.66, 9] }) } }
  GY.inst(GY.TREE('#5f7f48'), tr, [GY.root, GY.today]);
  const CY = GY.geo((B, f) => { for (const u of [-.52, .52]) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, c = (i + 1) / 10 * 6.283; B.quad(f(u + Math.cos(a) * .34, .34 + Math.sin(a) * .34, 0), f(u + Math.cos(c) * .34, .34 + Math.sin(c) * .34, 0), f(u + Math.cos(c) * .27, .34 + Math.sin(c) * .27, 0), f(u + Math.cos(a) * .27, .34 + Math.sin(a) * .27, 0), C('#26282a')) } B.box(f, 0, 0, .55, .9, .07, .08, C('#b0523f')); B.box(f, -.05, 0, .85, .32, .34, .62, C('#54748a')); B.box(f, .05, 0, 1.5, .24, .22, .26, C('#d8b897')); B.box(f, -.05, 0, .4, .2, .3, .5, C('#3a4048')) });
  const cl = Array.from({ length: 14 }, (_, i) => ({ x: 0, z: 0, s: 1, E: [3.8, 9], t: i / 14 + r() * .04, d: i & 1 ? 1 : -1, v: 3.6 + r() * 1.6 })), cm = GY.inst(CY, cl, [GY.root, GY.today]), pa = GY.off(56), o = new T.Object3D(), Ls = [0]; for (let i = 1; i < 13; i++) Ls.push(Ls[i - 1] + Math.hypot(pa[i + 1][0] - pa[i][0], pa[i + 1][1] - pa[i][1]));
  GY.tickNow = t => { const L = Ls[12]; cl.forEach((c, k) => { const s = ((c.t * L + t * c.v * c.d) % L + L) % L; let i = 0; while (i < 11 && Ls[i + 1] < s) i++; const a = pa[i + 1], b = pa[i + 2], q = (s - Ls[i]) / (Ls[i + 1] - Ls[i]), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); o.position.set(a[0] + dx * q - dz / l * c.d, .1, a[1] + dz * q + dx / l * c.d); o.rotation.y = Math.atan2(-dz * c.d, dx * c.d); o.updateMatrix(); for (const m of cm) m.setMatrixAt(k, o.matrix) }); for (const m of cm) m.instanceMatrix.needsUpdate = true };
  B.done([GY.root, GY.today]); GY.glow([GY.root, GY.today]);

  /* 華江橋（1968）：歷史場景用簡化橋面，今天的場景用主頁原本的橋 */
  { const R0 = ROADS.find(r => r.name === '文化路'), P = R0 ? R0.p.filter(q => q[0] > 40 && q[0] < 1660).map(q => [q[0] - GY.OX, q[1], q[2] - GY.OZ]) : [], CR = C('#c2beb4'), RD = C('#75797c'); H.E = [GY.e(1968), 9]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1, n = [-dz / L * 11, dx / L * 11], q = (p, s, y) => [p[0] + n[0] * s, p[1] + y, p[2] + n[1] * s]; H.quad(q(a, -1, .1), q(b, -1, .1), q(b, 1, .1), q(a, 1, .1), RD); for (const s of [-1, 1]) H.quad(q(a, s, -1.6), q(b, s, -1.6), q(b, s, 1), q(a, s, 1), CR); if (i % 9 === 0 && a[1] > 5) H.box(GY.frame(a[0], a[2], Math.atan2(dz, dx)), 0, 0, -6, 3, 14, a[1] + 4.6, CR) } H.done([GY.root]) }
};
