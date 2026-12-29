/* ---------- 年份：建築依開工、完工時間出現（Sean 2026/12/28） ----------
   日期在 data/dates.js；清單沒列的，從說明文字的年份取（「興建中 預計 2028」「已完工 2023」），再沒有就不管它，照現況顯示。
   YRS.Y＝目前看的年份；null＝全部畫成完工（改版前的樣子，舊分享連結沿用）。
   做法：第一次用到時掃過主場景，找出落在各棟輪廓裡的頂點與實體副本；沒完工的把它們沉到地面下，工地另外畫一個圍網量體，不必改各棟的建模程式。
   施工中的高度是用工期比例推的：前兩成是地下工程，八成時到頂，九成二後拆圍網。這是示意，不是工地實況；data/dates.js 的 YRO 有列的，今天照實景照的進度畫。
   一般房子（內政部、新北市資料的完工年）在 js/years-old.js。 */
const YRS = (() => {
  const $ = id => document.getElementById(id), { items, LBI } = FINDX, NOW = (() => { const d = new Date(), y = d.getFullYear(); return y + (d - new Date(y, 0, 1)) / 31557600000 })(), MIN = 1990, MAX = 2036;
  /* ---- 清單 ---- */
  const list = [];
  for (const i of items) {
    if (i.k === 'p' || i.nm) continue; const fl = i.b[0][2] ? i.b[0][2].n : Math.round(i.h / 4.2), d = YRD[i.n], t = i.s || ''; let s = 0, e = 0, f = 0;
    if (d) [s, e, f] = d; else { const m = t.match(/(20\d\d)/); if (/規劃/.test(t)) { e = m ? +m[1] + .9 : 2032; f = 3; if (e < NOW + 3) e = NOW + 4 } else if (/興建|預售|改建|即將/.test(t)) { e = m ? +m[1] + .9 : NOW + 1.5; f = 3; if (e < NOW) e = NOW + .5 } else if (m) { e = +m[1] + .5; f = 1 } else continue }
    if (!s) { s = e - 1.3 - fl * .085; f |= 1; if (/規劃/.test(t)) s = Math.max(s, NOW + .5); else if (/預售/.test(t)) s = Math.min(s, NOW + .2); else if (/興建|改建/.test(t)) s = Math.min(s, NOW - .5) }
    list.push({ i, n: i.n, s, e, f, h: i.h, P: i.b.map(q => q[0]), vb: [], ib: [], mb: [], ob: YRO[i.n], fut: FUTW.some(q => q.n.startsWith(i.n)), on: true, cap: -1, tag: false })
  }
  /* 東騰元町的立面照實測位置畫，比清單輪廓偏東約 9 m */
  { const b = list.find(q => q.n === '東騰元町'); if (b) b.P = [[2383.8, -562.6, 2419, -561, 2419, -533, 2384, -530.4]] }
  /* ---- 找出每棟的頂點 ---- */
  /* 台北市的未來高樓在同一個群組裡、彼此離得遠，容許範圍再加 40 m */
  const C = 16, HALF = 14000, N = Math.ceil(HALF * 2 / C); let cell = null, cells = null; const seen = new WeakSet(), used = new Map();
  const dseg = (x, z, p) => { let c = false, m = 1e9; for (let a = 0, n = p.length / 2, b = n - 1; a < n; b = a++) { const x0 = p[2 * b], z0 = p[2 * b + 1], x1 = p[2 * a], z1 = p[2 * a + 1]; if (z1 > z !== z0 > z && x < (x0 - x1) * (z - z1) / (z0 - z1) + x1) c = !c; const dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz || 1))), q = Math.hypot(x - x0 - t * dx, z - z0 - t * dz); if (q < m) m = q } return c ? -m : m };
  function grid() {
    cell = new Uint16Array(N * N); cells = [null]; const R = 58;
    list.forEach((b, k) => { for (const p of b.P) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let a = 0; a < p.length; a += 2) { x0 = Math.min(x0, p[a]); x1 = Math.max(x1, p[a]); z0 = Math.min(z0, p[a + 1]); z1 = Math.max(z1, p[a + 1]) } for (let u = Math.floor((x0 - R + HALF) / C); u <= (x1 + R + HALF) / C; u++)for (let v = Math.floor((z0 - R + HALF) / C); v <= (z1 + R + HALF) / C; v++) { if (u < 0 || v < 0 || u >= N || v >= N) continue; const g = v * N + u; if (!cell[g]) { cell[g] = cells.length; cells.push([]) } const c = cells[cell[g]]; if (!c.includes(k)) c.push(k) } } })
  }
  /* 容許超出輪廓的距離：未完工案自己的群組（含庭園、裙樓）14 m；一般城市量體合成的大網格只收輪廓內，免得把隔壁也藏掉；其他單獨建模的 3 m（陽台、飾板） */
  const who = (x, z, far, tag) => { const u = Math.floor((x + HALF) / C), v = Math.floor((z + HALF) / C); if (u < 0 || v < 0 || u >= N || v >= N) return -1; const c = cells[cell[v * N + u]]; if (!c) return -1; let r = -1, m = far; for (const k of c) { const b = list[k]; if (tag && !b.todo) continue; for (const p of b.P) { const d = dseg(x, z, p) - (b.fut ? 40 : 0); if (d < m) { m = d; r = k } } } return r };
  list.forEach(b => b.todo = !/已完工|^$/.test(b.i.s || '') || !b.i.b[0][2]);
  const tall = list.map((b, k) => k).filter(k => list[k].i.k === 'l' && !list[k].fut);
  function scan() {
    if (!cell) grid(); S.updateMatrixWorld(true); const todo = []; S.traverse(o => { if (!seen.has(o) && (o.isMesh || o.isPoints || o.isLine) && !o.__yr) todo.push(o) }); if (!todo.length) return false; let hit = false; const fh = typeof FC !== 'undefined' && FC.kept; if (fh) FC.hide(false);   /* 台北城時間軸把城內的粗略方塊藏起來時，先還原才記得到原位置 */
    for (const o of todo) {
      seen.add(o); let a = o, tag = false, skip = false; while (a) { if (a === JN.todo || a === JN.plan) tag = true; if (a === JN.d8.dash || a === JN.d8.old || /^(gy|fc)-today$/.test(a.name)) skip = true; a = a.parent } if (skip) continue; const M = o.matrixWorld.elements;
      if (o.isInstancedMesh) { const A = o.instanceMatrix.array, G = new Map(); for (let k = 0; k < o.count; k++) { const q = k * 16, x = M[0] * A[q + 12] + M[4] * A[q + 13] + M[8] * A[q + 14] + M[12], z = M[2] * A[q + 12] + M[6] * A[q + 13] + M[10] * A[q + 14] + M[14], y = M[1] * A[q + 12] + M[5] * A[q + 13] + M[9] * A[q + 14] + M[13]; let b = who(x, z, tag ? 14 : 2.5, tag); if (b < 0 && !tag && y > 4) { let m = 75; for (const j of tall) { const d = Math.hypot(x - list[j].i.x, z - list[j].i.z); if (d < m) { m = d; b = j } } } if (b >= 0) { if (!G.has(b)) G.set(b, []); G.get(b).push(k) } } for (const [b, ks] of G) { list[b].ib.push({ o, ks, m: ks.map(k => A.slice(k * 16, k * 16 + 16)) }); hit = true } continue }
      const at = o.geometry && o.geometry.attributes.position; if (!at || at.isInterleavedBufferAttribute || !at.array) continue; const A = at.array, n = at.count, G = new Map(); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const wide = o.geometry.boundingSphere.radius > 800 && o.parent !== JN.done, far = tag ? 14 : wide ? .35 : 3;
      if (o.geometry.boundingSphere.radius > 12000) continue;
      /* 地標大樓是一塊一塊的獨立網格，位置只有中心點：整塊歸給最近的一棟（裙樓比中心方框大很多） */
      if (!wide && !tag) { const c = o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld); let r = -1, m = 95; if (o.geometry.boundingSphere.radius * Math.max(Math.hypot(M[0], M[1], M[2]), Math.hypot(M[4], M[5], M[6])) < 330) list.forEach((b, k) => { if (b.i.k !== 'l' || b.fut) return; const d = Math.hypot(c.x - b.i.x, c.z - b.i.z); if (d < m) { m = d; r = k } }); if (r >= 0) { list[r].mb.push({ o, v: o.visible }); hit = true; continue } }
      const iy = .8; let own = null, lx = NaN, lz = NaN, lb = -1;
      for (let k = 0; k < n; k++) { const x0 = A[3 * k], y0 = A[3 * k + 1], z0 = A[3 * k + 2], y = M[1] * x0 + M[5] * y0 + M[9] * z0 + M[13]; if (y < iy) continue; const x = M[0] * x0 + M[4] * y0 + M[8] * z0 + M[12], z = M[2] * x0 + M[6] * y0 + M[10] * z0 + M[14]; if (x !== lx || z !== lz) { lx = x; lz = z; lb = who(x, z, far, tag) } if (lb >= 0) { if (!own) own = new Int16Array(n).fill(-1); own[k] = lb } }
      if (!own) continue;
      /* 整個網格就是一棟（六成以上的頂點屬於它）：連裙樓、招牌等超出輪廓的部分一起算 */
      if (!wide && !tag && o.geometry.boundingSphere.radius < 60) { const c = new Map(); for (let k = 0; k < n; k++) if (own[k] >= 0) c.set(own[k], (c.get(own[k]) || 0) + 1); for (const [q, m] of c) if (m > n * .6) own.fill(q) }
      /* 同一個面的頂點要一起沉，不然會拉出長條 */
      if (o.isMesh || o.isLine) { const I = o.geometry.index ? o.geometry.index.array : null, m = I ? I.length : n, w = o.isMesh ? 3 : 2; for (let r = I ? 2 : 1; r--;)for (let t = 0; t + w <= m; t += w) { let q = -1; for (let j = 0; j < w; j++) { const v = own[I ? I[t + j] : t + j]; if (v >= 0) q = v } if (q >= 0) for (let j = 0; j < w; j++) { const v = I ? I[t + j] : t + j; if (own[v] < 0) own[v] = q } } }
      for (let k = 0; k < n; k++) if (own[k] >= 0) { let g = G.get(own[k]); if (!g) G.set(own[k], g = []); g.push(k) }
      if (!G.size) continue; hit = true; let g = o.geometry; if (used.has(g) && used.get(g) !== o) { g = o.geometry = g.clone() } used.set(g, o); const p = g.attributes.position, sy = Math.hypot(M[4], M[5], M[6]) || 1;
      for (const [b, ks] of G) { const idx = Uint32Array.from(ks), y = Float32Array.from(ks, k => p.array[3 * k + 1]); list[b].vb.push({ p, idx, y, low: (-60 - M[13]) / sy }) }
    }
    if (fh) FC.hide(true); return hit
  }
  function vis(b, on) {
    if (b.on === on && !b.dirty) return; b.on = on; b.dirty = false;
    for (const q of b.vb) { const A = q.p.array, I = q.idx; for (let k = 0; k < I.length; k++) A[3 * I[k] + 1] = on ? q.y[k] : q.low; const r = q.p.updateRange, a = 3 * I[0], z = 3 * I[I.length - 1] + 3; if (r.count > 0) { const e = Math.max(r.offset + r.count, z); r.offset = Math.min(r.offset, a); r.count = e - r.offset } else if (q.p.__y !== R.info.render.frame || r.count !== -1) { r.offset = a; r.count = z - a } q.p.needsUpdate = true }
    for (const q of b.mb) q.o.visible = on && q.v;
    for (const q of b.ib) { q.ks.forEach((k, j) => { if (on) q.o.instanceMatrix.array.set(q.m[j], k * 16); else q.o.instanceMatrix.array.fill(0, k * 16, k * 16 + 15) }); q.o.instanceMatrix.needsUpdate = true; if (on && typeof FC !== 'undefined') { if (FC.homeHide) FC.homeHide(q.o); if (FC.kept) FC.keep(q.o) } }
  }
  /* ---- 工地：圍網量體＋頂層樓板＋塔吊（示意） ---- */
  const site = new T.Group(); site.name = 'yr-site'; site.visible = false; S.add(site); let net, slab, crane, steel, glass, ochre;
  function mats() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#7c9bb0'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#67879d'; for (let i = 0; i < 64; i += 16) g.fillRect(i, 0, 2, 64); g.fillStyle = '#a9bcc8'; g.fillRect(0, 60, 64, 4); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    net = new T.MeshStandardMaterial({ map: t, roughness: .95, side: T.DoubleSide }); slab = new T.MeshStandardMaterial({ color: new T.Color(0x9b968c).convertSRGBToLinear(), roughness: .95, side: T.DoubleSide }); crane = new T.MeshStandardMaterial({ color: new T.Color(0xc8502e).convertSRGBToLinear(), roughness: .7 }); { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; g.fillRect(0, 0, 9, 64); g.fillRect(0, 50, 64, 14); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; const c2 = document.createElement('canvas'); c2.width = c2.height = 32; const g2 = c2.getContext('2d'); g2.fillStyle = '#dfe8ee'; g2.fillRect(0, 0, 32, 32); g2.fillStyle = '#8ba0b0'; for (const y of [4, 15, 26]) g2.fillRect(0, y, 32, 3); const t2 = new T.CanvasTexture(c2); t2.wrapS = t2.wrapT = T.RepeatWrapping; t2.encoding = T.sRGBEncoding; t2.anisotropy = 4; steel = new T.MeshStandardMaterial({ color: new T.Color(0x7d7472).convertSRGBToLinear(), alphaMap: t, alphaTest: .22, roughness: .8, side: T.DoubleSide }); glass = new T.MeshStandardMaterial({ map: t2, color: new T.Color(0x9fb6c6).convertSRGBToLinear(), roughness: .35, metalness: .2, side: T.DoubleSide }) }
    ochre = steel.clone(); ochre.color = new T.Color(0xc08a3a).convertSRGBToLinear();   /* 安家秀的鋼骨漆成橘黃色（2026/12/28 影片） */
    for (const m of [net, slab, crane, steel, glass, ochre]) dimN(m, .35); if (night) nightMats.slice(-6).forEach(m => m.emissiveIntensity = .75)
  }
  const box = (o, x, y, z, w, h, d) => { const b = new T.BoxGeometry(w, h, d).toNonIndexed(), p = b.attributes.position.array, n = b.attributes.normal.array; for (let i = 0; i < p.length; i += 3) o.p.push(p[i] + x, p[i + 1] + y, p[i + 2] + z), o.n.push(n[i], n[i + 1], n[i + 2]) };
  const beam = (o, a, b, w) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), g = new T.BoxGeometry(w, w, L).toNonIndexed(); g.applyMatrix4(new T.Matrix4().lookAt(new T.Vector3(...b), new T.Vector3(...a), new T.Vector3(0, 1, 0)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)); for (const v of g.attributes.position.array) o.p.push(v); for (const v of g.attributes.normal.array) o.n.push(v) };
  /* 起伏臂塔吊（四張實景照的工地都是這種） */
  const luff = (o, x, y, z, k, a) => { const c = Math.cos(a), s = Math.sin(a), t = y + 11 * k; box(o, x, y + 5 * k, z, 1.6 * k, 13 * k, 1.6 * k); box(o, x, t, z, 3 * k, 2.2 * k, 3 * k); beam(o, [x, t, z], [x + c * 13 * k, t + 27 * k, z + s * 13 * k], 1 * k); beam(o, [x, t, z], [x - c * 7 * k, t + .6 * k, z - s * 7 * k], 1.8 * k); beam(o, [x - c * 5 * k, t, z - s * 5 * k], [x - c * 2 * k, t + 9 * k, z - s * 2 * k], .6 * k); beam(o, [x - c * 2 * k, t + 9 * k, z - s * 2 * k], [x + c * 11 * k, t + 23 * k, z + s * 11 * k], .3 * k) };
  const geo = (p, n, u) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); if (u) g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return g };
  /* 有實景照的工地：下段玻璃或帆布、上段露出的鋼骨與樓板、塔吊。照片量到的是今天的高度，其他年份按比例 */
  function frame(b, cap) {
    if (!net) mats(); const q = b.ob, tw = /雙星/.test(b.n) ? TWX[/D1/.test(b.n) ? 0 : 1] : null, r = cap / q.h, gl = (q.glass || 0) * r, nt = Math.max(gl, (q.net || 0) * r), Pl = tw ? [Array.from(tw.r)] : b.P, kf = tw ? tw.k : () => 1, FH = 4.4;
    if (b.g) { site.remove(b.g); b.g.traverse(m => { if (m.isMesh) m.geometry.dispose() }) } b.g = new T.Group(); b.w = [];
    const wall = (f, y0, y1, mt, s) => { const c = JNF.cent(f), p = [], n = [], u = [], N = Math.max(1, Math.ceil((y1 - y0) / 16)), at = (x, z, y) => { const k = kf(y) * s; return [c[0] + (x - c[0]) * k, y, c[1] + (z - c[1]) * k] }; for (let j = 0; j < N; j++) { const a = y0 + (y1 - y0) * j / N, d = y0 + (y1 - y0) * (j + 1) / N; let L = 0; for (const e of JNF.edges(f)) { const X = e.x0 + e.ux * e.L, Z = e.z0 + e.uz * e.L, A = at(e.x0, e.z0, a), B = at(X, Z, a), C = at(X, Z, d), D = at(e.x0, e.z0, d), l = L + e.L; p.push(...A, ...B, ...C, ...A, ...C, ...D); for (let i = 0; i < 6; i++) n.push(e.nx, 0, e.nz); const v = mt === steel || mt === ochre ? FH : mt === net ? 3.4 : 13, w = mt === steel || mt === ochre ? 6 : 14; u.push(L / w, a / v, l / w, a / v, l / w, d / v, L / w, a / v, l / w, d / v, L / w, d / v); L = l } } b.g.add(new T.Mesh(geo(p, n, u), mt)) };
    const top = (f, ys, s) => { const c = JNF.cent(f), v = []; for (let i = 0; i < f.length; i += 2) v.push(new T.Vector2(f[i], f[i + 1])); const t = T.ShapeUtils.triangulateShape(v, []), p = [], n = []; for (const y of ys) { const k = kf(y) * s; for (const e of t) for (const i of e) p.push(c[0] + (v[i].x - c[0]) * k, y, c[1] + (v[i].y - c[1]) * k), n.push(0, 1, 0) } b.g.add(new T.Mesh(geo(p, n), slab)) };
    for (const f of Pl) { const ys = [cap]; for (let y = Math.ceil((nt + 1) / FH) * FH; y < cap - 1; y += FH) ys.push(y); top(f, ys, .985); if (gl > 1) wall(f, 0, gl, glass, 1); if (nt > gl + 1) wall(f, gl, nt, net, 1.01); if (cap > nt + 1) { wall(f, nt, cap, q.oc ? ochre : steel, 1); wall(f, nt, cap, slab, .42) } if (q.core && r > .97) { wall(f, cap, cap + q.core, steel, .4); top(f, [cap + q.core / 2, cap + q.core], .4) } }
    const o = { p: [], n: [] }, f = Pl[0], [cx, cz] = JNF.cent(f), n = q.cr || 1, k = tw ? 1.25 : .9, y = cap + (q.core && r > .97 ? q.core : 0); let R0 = 1e9; for (let i = 0; i < f.length; i += 2) R0 = Math.min(R0, Math.hypot(f[i] - cx, f[i + 1] - cz)); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .7, d = n > 1 ? R0 * .55 * kf(cap) : R0 * .3; luff(o, cx + Math.cos(a) * d, y - 2, cz + Math.sin(a) * d, k, a * 1.7 + 2.4) } b.g.add(new T.Mesh(geo(o.p, o.n), crane));
    b.g.traverse(m => { m.__yr = 1; if (m.isMesh) m.castShadow = m.receiveShadow = true }); site.add(b.g)
  }
  function work(b, cap) {
    if (b.ob) return frame(b, cap); if (!net) mats(); if (!b.g) { b.g = new T.Group(); b.w = []; for (const f of b.P) { const n = f.length / 2, p = [], nn = [], uv = []; let L = 0; for (const e of JNF.edges(f)) { const x0 = e.x0 + e.nx * .5, z0 = e.z0 + e.nz * .5, x1 = e.x0 + e.ux * e.L + e.nx * .5, z1 = e.z0 + e.uz * e.L + e.nz * .5; p.push(x0, 0, z0, x1, 0, z1, x1, 1, z1, x0, 0, z0, x1, 1, z1, x0, 1, z0); for (let i = 0; i < 6; i++) nn.push(e.nx, 0, e.nz); const a = L / 4, c = (L + e.L) / 4; uv.push(a, 0, c, 0, c, 1, a, 0, c, 1, a, 1); L += e.L } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); const m = new T.Mesh(g, net), s = new T.Shape(); for (let i = 0; i < n; i++) i ? s.lineTo(f[2 * i], -f[2 * i + 1]) : s.moveTo(f[0], -f[1]); const t = new T.Mesh(new T.ShapeGeometry(s), slab); t.rotation.x = -Math.PI / 2; b.g.add(m, t); b.w.push([m, t]) } const o = { p: [], n: [] }, k = Math.min(1.6, Math.max(1, b.h / 90)), [cx, cz] = JNF.cent(b.P[0]); luff(o, cx, 0, cz, k * .85, b.i.x * .7); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); b.c = new T.Mesh(g, crane); b.g.add(b.c); b.g.traverse(m => { m.__yr = 1; if (m.isMesh) m.castShadow = m.receiveShadow = true }); site.add(b.g) }
    b.g.visible = true; for (const [m, t] of b.w) { m.scale.y = cap; const u = m.geometry.attributes.uv; for (let i = 0; i < u.count; i++) { const k = i % 6; u.setY(i, k === 2 || k === 4 || k === 5 ? cap / 3.3 : 0) } u.needsUpdate = true; t.position.y = Math.max(.12, cap > 4 ? cap - .4 : .12) } b.c.position.y = cap > 4 ? cap - 1 : 0; b.c.visible = b.h > 30 && cap > 4
  }
  /* 狀態：0 還沒開工、1 施工中、2 完工；cap＝圍網高度 */
  const stage = (b, Y) => {
    if (Y >= b.e || b.n === '僑蓮雄鋒' && !st.real && Y > NOW - .05) return [2, 0]; if (Y < b.s) return [0, 0];
    if (b.ob) { const o = b.ob, a = b.s + .22 * (o.at - b.s), t = o.at + .35 * (b.e - o.at), c = Y < a ? 3 : Y <= o.at ? 3 + (o.h - 3) * (Y - a) / (o.at - a) : Math.min(b.h, o.h + (b.h - o.h) * (Y - o.at) / (t - o.at)); return [1, Y > b.e - .08 * (b.e - b.s) ? -1 : Math.max(3, Math.round(c / 4.4) * 4.4)] }
    const p = (Y - b.s) / (b.e - b.s); return [1, p > .92 ? -1 : p < .22 ? 3 : Math.max(3, Math.round(b.h * Math.min(1, (p - .22) / .58) / 3.3) * 3.3)]
  };
  /* 已經有「現況／完工後」兩套模型的，跟著年份換 */
  const ALT = [['西寧國宅', 2032.9], ['大稻埕碼頭', 2028.8], ['玉泉公園', 2028.4]]; let altY = null;
  const st = { Y: null, want: null, real: false }; let lbs = null;
  function labels() {
    if (!lbs) { lbs = new Map(); const by = new Map(list.map(b => [b.i, b])); for (const [l, i] of LBI) if (by.has(i)) { const b = by.get(i); l.__t = l.d.textContent; if (!lbs.has(b)) lbs.set(b, []); lbs.get(b).push(l) } }
    const Y = st.Y; for (const [b, ls] of lbs) { const [k] = Y === null ? [2] : stage(b, Y); for (const l of ls) { l.d.classList.toggle('yr-off', k === 0); const bare = l.__t.replace(/（[^（）]*(興建|預售|規劃|完工|改建)[^（）]*）/, ''), t = Y === null || Math.abs(Y - NOW) < .05 ? l.__t : k === 2 ? bare : `${bare}（施工中）`; if (l.d.textContent !== t) l.d.textContent = t } }
  }
  function apply(Y) {
    if (Y === null && st.Y === null && !st.stale) return; st.Y = Y; let ch = !!st.stale; st.stale = false; if (!cell && Y !== null) scan();
    let work_ = 0, plan = 0; for (const b of list) { const [k, cap] = Y === null ? [2, 0] : stage(b, Y), on = k === 2 || k === 1 && cap < 0; if (k === 1) work_++; else if (!k) plan++; if (b.on !== on || b.dirty) { vis(b, on); ch = true } if (k === 1 && cap > 0) { if (b.cap !== cap || !b.g.visible) { work(b, cap); b.cap = cap; ch = true } } else if (b.g && b.g.visible) { b.g.visible = false; ch = true } }
    if (YROLD.set(Y !== null && Y < NOW - .05 ? Y : null, () => { markShadow(true, true); if (typeof MM !== 'undefined') MM.dirty = true })) ch = true;
    TWGRN.visible = !list.some(b => /雙星/.test(b.n) && !b.on);   /* 台北雙星裙樓上的樹：有些在大樓輪廓外，沒跟著藏起來，會浮在半空 */
    st.work = work_; st.plan = plan; site.visible = Y !== null; const d8 = list.find(b => /^帝景8/.test(b.n)); if (d8) { const o = !JN.d8.solid.visible || Y !== null && Y < d8.s; if (JN.d8.old.visible !== o) { JN.d8.old.visible = o; ch = true } }
    if (ch || Y === null) { labels(); markShadow(true, true); if (typeof MM !== 'undefined') MM.dirty = true }
    const ay = Y === null ? 0 : Y; if (altY !== null || ay > NOW + .05) { for (const [n, y] of ALT) { const i = items.find(q => q.n === n && q.alt); if (!i) continue; const v = ay >= y ? 1 : 0; if (altY === null || (altY >= y ? 1 : 0) !== v) i.alt.set(v) } altY = ay }
    if (ZUSHI.year(Y)) { markShadow(true, true); if (typeof MM !== 'undefined') MM.dirty = true }
  }
  /* ---- 面板 ---- */
  const pan = document.createElement('div'); pan.id = 'yrp'; pan.hidden = true; pan.innerHTML = `<div class="yr-hd"><b id="yr-y"></b><span id="yr-t"></span><button type="button" id="yr-x" aria-label="關閉年份">✕</button></div><input id="yr-r" type="range" min="${MIN}" max="${MAX}" step="0.25" aria-label="年份"><div class="yr-b" role="group" aria-label="常用年份">${[['1995', 1995], ['2005', 2005], ['2015', 2015], ['今天', 'now'], ['2030', 2030], ['全部完工', 'all']].map(([t, v]) => `<button type="button" data-y="${v}">${t}</button>`).join('')}</div><button type="button" id="yr-r1" aria-pressed="false">僑蓮雄鋒：完工模樣</button><small>未來的時程多為預計或推估。一般房子的完工年取自內政部實價登錄與新北市使用執照，查不到的照現況顯示。</small>`; view.appendChild(pan);
  const btn = document.createElement('button'); btn.id = 'v-yr'; btn.type = 'button'; $('v-jn').before(btn);
  const txt = Y => Y === null ? '全部完工' : Math.abs(Y - NOW) < .05 ? '今天' : String(Math.floor(Y));
  function sync() { const Y = st.want; btn.textContent = '🗓 年份：' + txt(Y); btn.classList.toggle('on', Y !== null); if (pan.hidden) return; $('yr-y').textContent = txt(Y); $('yr-t').textContent = Y === null ? '所有建案都畫成完工的樣子' : `建案與高樓：施工中 ${st.work} 棟，還沒開工 ${st.plan} 棟`; { const b = $('yr-r1'); b.hidden = Y === null || Y < NOW - .05 || Y >= 2027.9; b.textContent = st.real ? '僑蓮雄鋒：照工地現況' : '僑蓮雄鋒：完工模樣'; b.classList.toggle('on', st.real); b.setAttribute('aria-pressed', st.real) } $('yr-r').value = Y === null ? MAX : Y; pan.querySelectorAll('[data-y]').forEach(b => { const v = b.dataset.y, o = v === 'all' ? Y === null : v === 'now' ? Y !== null && Math.abs(Y - NOW) < .05 : Y !== null && Math.abs(Y - v) < .01; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o) }) }
  const set = Y => { st.want = Y; apply(Y); sync() }, open = o => { pan.hidden = !o; document.body.classList.toggle('yrs', o); sync() };
  let raf = 0; $('yr-r').addEventListener('input', e => { const v = +e.target.value; if (!raf) raf = requestAnimationFrame(() => { raf = 0; set(+$('yr-r').value) }) });
  pan.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'yr-x') return open(false); if (b.id === 'yr-r1') { st.real = !st.real; apply(st.Y); return sync() } const v = b.dataset.y; set(v === 'all' ? null : v === 'now' ? NOW : +v) }); btn.addEventListener('click', () => { closeTogM(); open(true) });
  /* 主動搜尋或點選還沒完工的案，是想看它完工的樣子：換成全部完工並說明 */
  function want(i) { const b = list.find(q => q.i === i); if (!b || st.want === null || i === items[0]) return; const [k] = stage(b, st.want); if (k === 2) return; const y = Math.floor(b.e); set(null); if (window.__share) __share.toast(`${b.n}${b.f & 2 ? `預計 ${y} 年完工（${b.s > NOW ? '還沒開工，' : ''}時程為預計或推估）` : ` ${y} 年完工`}，先切到完工模擬。工具選單「年份」可回今天`) }
  /* 時間軸模式：今天的場景（主場景）在 1980 年代之後淡入，建築跟著滑桿的年份走；離開時回到原本選的年份 */
  let tlOn = false; { const f = TL.frame; TL.frame = (dt, now) => { const e = TL.st.e; tlOn = true; if (e > 3.55) apply(Math.abs(e - 4) < .004 ? NOW : TL.year ? TL.year() : GY.year(e)); f(dt, now) } }
  setInterval(() => { if (tlOn && !TL.on) { tlOn = false; apply(st.want); sync() } }, 200);
  /* 後來才載入的城市區塊（信義、萬華街景等）補掃一次 */
  setInterval(() => { if (st.Y === null || TL.on && TL.st.tw || !cell || document.hidden) return; if (st.Y < NOW - .05 && YROLD.set(st.Y)) markShadow(true, true); if (scan()) { for (const b of list) if (!b.on) b.dirty = true; apply(st.Y) } }, 2500);
  { const a = JN.d8.apply; JN.d8.apply = () => { a(); if (st.Y !== null) apply(st.Y) }; for (const id of ['v-d8', 'v-jn']) $(id).addEventListener('click', () => { if (st.Y !== null) apply(st.Y) }) }
  /* 分享連結：yr＝年份（n＝今天；尾巴的 r＝僑蓮雄鋒照工地現況）。沒有這一項的舊連結維持全部完工，畫面和以前一樣 */
  const q = SHARE.q, qy = q ? (q.get('yr') || '').replace(/r$/, () => { st.real = true; return '' }) : '', y0 = q ? qy === 'n' ? NOW : +qy >= MIN && +qy <= MAX ? +qy : null : NOW; st.want = y0; sync(); if (y0 !== null) setTimeout(() => { apply(st.want); sync() }, 0);
  const code = () => st.want === null ? '' : (Math.abs(st.want - NOW) < .05 ? 'n' : String(st.want)) + (st.real ? 'r' : '');
  return { st, list, NOW, MIN, MAX, set, apply, open, want, code, stage, back: () => apply(st.want) }
})();
