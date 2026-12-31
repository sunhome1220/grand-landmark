/* ---------- 年份：建築依開工、完工時間出現（Sean 2026/12/28；2026/12/29 升級開工／施工／完工三階段） ----------
   日期在 data/dates.js；清單沒列的，從說明文字的年份取（「興建中 預計 2028」「已完工 2023」），再沒有就不管它，照現況顯示。
   YRS.Y＝目前看的年份；null＝全部畫成完工（改版前的樣子，舊分享連結沿用）。
   三階段視覺：
   - 開工（p < 0.22，或有 YRO 時 Y < a）：整塊基地圍籬＋深色開挖基坑＋鋼支撐＋低矮基樁機，標籤顯示「（開工）」
   - 施工（0.22 <= p <= 0.92）：依各棟各自高度比例逐層長高；≥120 m 高樓採下段帷幕/圍網＋上段外露鋼骨＋多座起伏臂塔吊，標籤顯示「（施工中）」
   - 完工（Y >= e）：完整建築外觀，標籤恢復正式名稱。
   一般房子（內政部、新北市資料的完工年）在 js/years-old.js。 */
const YRS = (() => {
  const $ = id => document.getElementById(id), { items, LBI } = FINDX, NOW = (() => { const d = new Date(), y = d.getFullYear(); return y + (d - new Date(y, 0, 1)) / 31557600000 })(), MIN = 1965, MAX = 2036;
  /* ---- 清單 ---- */
  const list = [];
  for (const i of items) {
    if ((i.k === 'p' || i.nm) && !YRD[i.n]) continue; const fl = i.b[0][2] ? i.b[0][2].n : Math.round(i.h / 4.2), d = YRD[i.n], t = i.s || ''; let s = 0, e = 0, f = 0;
    if (d) [s, e, f] = d; else { const m = t.match(/(20\d\d)/); if (/規劃/.test(t)) { e = m ? +m[1] + .9 : 2032; f = 3; if (e < NOW + 3) e = NOW + 4 } else if (/興建|預售|改建|即將/.test(t)) { e = m ? +m[1] + .9 : NOW + 1.5; f = 3; if (e < NOW) e = NOW + .5 } else if (m) { e = +m[1] + .5; f = 1 } else continue }
    if (!s) { s = e - 1.3 - fl * .085; f |= 1; if (/規劃/.test(t)) s = Math.max(s, NOW + .5); else if (/預售/.test(t)) s = Math.min(s, NOW + .2); else if (/興建|改建/.test(t)) s = Math.min(s, NOW - .5) }
    list.push({
      i, n: i.n, s, e, f, h: i.h,
      P: i.b.map(q => q[0]),
      H: i.b.map(q => q[1]),
      fk: i.fk || '',
      site: i.site || null,
      vb: [], ib: [], oldIb: [], mb: [],
      ob: YRO[i.n],
      fut: FUTW.some(q => q.k === i.fk || q.n.startsWith(i.n)),
      on: true, oldOn: true, cap: -1, sub: '', tag: false
    });
  }
  const futIdx = new Map();
  list.forEach((b, k) => { if (b.fk) futIdx.set(b.fk, k) });
  const siteList = list.map((b, k) => b.site ? [k, b.site] : null).filter(Boolean);
  /* 東騰元町的立面照實測位置畫，比清單輪廓偏東約 9 m */
  { const b = list.find(q => q.n === '東騰元町'); if (b) b.P = [[2383.8, -562.6, 2419, -561, 2419, -533, 2384, -530.4]] }
  /* ---- 找出每棟的頂點 ---- */
  const C = 16, HALF = 14000, N = Math.ceil(HALF * 2 / C); let cell = null, cells = null; const seen = new WeakSet(), used = new Map();
  const dseg = (x, z, p) => { let c = false, m = 1e9; for (let a = 0, n = p.length / 2, b = n - 1; a < n; b = a++) { const x0 = p[2 * b], z0 = p[2 * b + 1], x1 = p[2 * a], z1 = p[2 * a + 1]; if (z1 > z !== z0 > z && x < (x0 - x1) * (z - z1) / (z0 - z1) + x1) c = !c; const dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz || 1))), q = Math.hypot(x - x0 - t * dx, z - z0 - t * dz); if (q < m) m = q } return c ? -m : m };
  function grid() {
    cell = new Uint16Array(N * N); cells = [null]; const R = 58;
    list.forEach((b, k) => { if (b.fk) return; for (const p of b.P) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let a = 0; a < p.length; a += 2) { x0 = Math.min(x0, p[a]); x1 = Math.max(x1, p[a]); z0 = Math.min(z0, p[a + 1]); z1 = Math.max(z1, p[a + 1]) } for (let u = Math.floor((x0 - R + HALF) / C); u <= (x1 + R + HALF) / C; u++)for (let v = Math.floor((z0 - R + HALF) / C); v <= (z1 + R + HALF) / C; v++) { if (u < 0 || v < 0 || u >= N || v >= N) continue; const g = v * N + u; if (!cell[g]) { cell[g] = cells.length; cells.push([]) } const c = cells[cell[g]]; if (!c.includes(k)) c.push(k) } } })
  }
  /* 先用外框距離排除不可能的輪廓，結果和逐邊計算相同；開頁後的第一次比對原本要卡住約 1.6 秒 */
  const boxes = new Map(), boxOf = p => { let q = boxes.get(p); if (!q) { q = [1e9, -1e9, 1e9, -1e9]; for (let a = 0; a < p.length; a += 2) { q[0] = Math.min(q[0], p[a]); q[1] = Math.max(q[1], p[a]); q[2] = Math.min(q[2], p[a + 1]); q[3] = Math.max(q[3], p[a + 1]) } boxes.set(p, q) } return q };
  const out = (x, z, p, m) => { const q = boxOf(p), dx = x < q[0] ? q[0] - x : x > q[1] ? x - q[1] : 0, dz = z < q[2] ? q[2] - z : z > q[3] ? z - q[3] : 0; return (dx > 0 || dz > 0) && dx * dx + dz * dz > m * m };
  const who = (x, z, far, tag) => { const u = Math.floor((x + HALF) / C), v = Math.floor((z + HALF) / C); if (u < 0 || v < 0 || u >= N || v >= N) return -1; const c = cells[cell[v * N + u]]; if (!c) return -1; let r = -1, m = far; for (const k of c) { const b = list[k]; if (tag && !b.todo) continue; for (const p of b.P) { const o = b.fut ? 40 : 0; if (m + o > 0 && out(x, z, p, m + o)) continue; const d = dseg(x, z, p) - o; if (d < m) { m = d; r = k } } } return r };
  list.forEach(b => b.todo = !/已完工|^$/.test(b.i.s || '') || !b.i.b[0][2]);
  const tall = list.map((b, k) => k).filter(k => (list[k].i.k === 'l' || YRD[list[k].n]) && !list[k].fut);
  const TX = Float64Array.from(tall, k => list[k].i.x), TZ = Float64Array.from(tall, k => list[k].i.z);
  /* 比對結果的指紋（js/boot-cache.js）：建案清單、這支程式、物件的頂點和位置，有一樣不同就重算 */
  let base = ''; const sig = (o, k, ...L) => { if (!base) base = BOOTC.hash(FILEV['js/years.js'] + JSON.stringify([list.map(b => [b.P, b.todo, b.fut, b.fk, b.i.k, b.i.x, b.i.z]), siteList, tall])); return BOOTC.hash(base + k + o.matrixWorld.elements.join(), ...L) };
  function scan() {
    if (!cell) grid(); S.updateMatrixWorld(true); const todo = []; S.traverse(o => { if (!seen.has(o) && (o.isMesh || o.isPoints || o.isLine) && !o.__yr) todo.push(o) }); if (!todo.length) return false; let hit = false; const fh = typeof FC !== 'undefined' && FC.kept; if (fh) FC.hide(false);
    for (const o of todo) {
      seen.add(o); let a = o, tag = false, skip = false, fk = '';
      while (a) {
        if (a.userData && a.userData.futKey) fk = a.userData.futKey;
        if (a === JN.todo || a === JN.plan) tag = true;
        if (a === JN.d8.dash || a === JN.d8.old || /^(gy|fc)-today$/.test(a.name)) skip = true;
        a = a.parent;
      }
      if (skip) continue;
      if (fk) {
        const bi = futIdx.get(fk);
        if (bi !== undefined) { list[bi].mb.push({ o, v: o.visible }); hit = true; continue }
      }
      const M = o.matrixWorld.elements;
      if (o.isInstancedMesh) {
        const A = o.instanceMatrix.array, big = o.count > 300;
        const calc = () => { const G = new Map(), OG = new Map();
        for (let k = 0; k < o.count; k++) {
          const q = k * 16;
          if (!A[q] && !A[q + 5] && !A[q + 10]) continue;
          const x = M[0] * A[q + 12] + M[4] * A[q + 13] + M[8] * A[q + 14] + M[12],
                z = M[2] * A[q + 12] + M[6] * A[q + 13] + M[10] * A[q + 14] + M[14],
                y = M[1] * A[q + 12] + M[5] * A[q + 13] + M[9] * A[q + 14] + M[13];
          /* 落在有 site 範圍的都更基地內之既有建物／樹，開工前保留、開工後隱藏 */
          if (!tag) {
            let os = -1;
            for (const [si, sp] of siteList) if (!out(x, z, sp, 0) && dseg(x, z, sp) < 0) { os = si; break }
            if (os >= 0) { if (!OG.has(os)) OG.set(os, []); OG.get(os).push(k); continue }
          }
          let b = who(x, z, tag ? 14 : 2.5, tag);
          if (b < 0 && !tag && y > 4) { let m = 75 * 75; for (let t = 0; t < tall.length; t++) { const dx = x - TX[t], dz = z - TZ[t], d = dx * dx + dz * dz; if (d < m) { m = d; b = tall[t] } } }
          if (b >= 0) { if (!G.has(b)) G.set(b, []); G.get(b).push(k) }
        }
        return [[...G], [...OG]] };
        const [G, OG] = big ? BOOTC.get(sig(o, 'i' + o.count + tag, A), calc) : calc();
        for (const [b, ks] of G) { list[b].ib.push({ o, ks, m: ks.map(k => A.slice(k * 16, k * 16 + 16)) }); hit = true }
        for (const [b, ks] of OG) { list[b].oldIb.push({ o, ks, m: ks.map(k => A.slice(k * 16, k * 16 + 16)) }); hit = true }
        continue;
      }
      const at = o.geometry && o.geometry.attributes.position; if (!at || at.isInterleavedBufferAttribute || !at.array) continue; const A = at.array, n = at.count; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const wide = o.geometry.boundingSphere.radius > 800 && o.parent !== JN.done, far = tag ? 14 : wide ? .35 : 3;
      if (o.geometry.boundingSphere.radius > 12000) continue;
      if (!wide && !tag && !o.userData.mix) { const c = o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld); let r = -1, m = 95; if (o.geometry.boundingSphere.radius * Math.max(Math.hypot(M[0], M[1], M[2]), Math.hypot(M[4], M[5], M[6])) < 330) list.forEach((b, k) => { if ((b.i.k !== 'l' && !YRD[b.n]) || b.fut) return; const d = Math.hypot(c.x - b.i.x, c.z - b.i.z); if (d < m) { m = d; r = k } }); if (r >= 0) { list[r].mb.push({ o, v: o.visible }); hit = true; continue } }
      const calc = () => { const G = new Map();
      const iy = .8, [m0, m1, m2, , m4, m5, m6, , m8, m9, m10, , m12, m13, m14] = M; let own = null, lx = NaN, lz = NaN, lb = -1;
      for (let k = 0; k < n; k++) { const x0 = A[3 * k], y0 = A[3 * k + 1], z0 = A[3 * k + 2], y = m1 * x0 + m5 * y0 + m9 * z0 + m13; if (y < iy) continue; const x = m0 * x0 + m4 * y0 + m8 * z0 + m12, z = m2 * x0 + m6 * y0 + m10 * z0 + m14; if (x !== lx || z !== lz) { lx = x; lz = z; const u = Math.floor((x + HALF) / C), v = Math.floor((z + HALF) / C); lb = u < 0 || v < 0 || u >= N || v >= N || !cell[v * N + u] ? -1 : who(x, z, far, tag) } if (lb >= 0) { if (!own) own = new Int16Array(n).fill(-1); own[k] = lb } }
      if (!own) return [];
      if (!wide && !tag && o.geometry.boundingSphere.radius < 60) { const c = new Map(); for (let k = 0; k < n; k++) if (own[k] >= 0) c.set(own[k], (c.get(own[k]) || 0) + 1); for (const [q, m] of c) if (m > n * .6) own.fill(q) }
      if (o.isMesh || o.isLine) { const I = o.geometry.index ? o.geometry.index.array : null, m = I ? I.length : n, w = o.isMesh ? 3 : 2; for (let r = I ? 2 : 1; r--;)for (let t = 0; t + w <= m; t += w) { let q = -1; for (let j = 0; j < w; j++) { const v = own[I ? I[t + j] : t + j]; if (v >= 0) q = v } if (q >= 0) for (let j = 0; j < w; j++) { const v = I ? I[t + j] : t + j; if (own[v] < 0) own[v] = q } } }
      for (let k = 0; k < n; k++) if (own[k] >= 0) { let g = G.get(own[k]); if (!g) G.set(own[k], g = []); g.push(k) }
      return Array.from(G, ([b, ks]) => [b, Uint32Array.from(ks)]) };
      const G = n > 1500 ? BOOTC.get(sig(o, 'v' + wide + tag + !!o.isMesh + !!o.isLine, A, o.geometry.index && o.geometry.index.array), calc) : calc();
      if (!G.length) continue; hit = true; let g = o.geometry; if (used.has(g) && used.get(g) !== o) { g = o.geometry = g.clone() } used.set(g, o); const p = g.attributes.position, sy = Math.hypot(M[4], M[5], M[6]) || 1;
      for (const [b, idx] of G) { const y = Float32Array.from(idx, k => p.array[3 * k + 1]); list[b].vb.push({ p, idx, y, low: (-60 - M[13]) / sy }) }
    }
    BOOTC.save(); if (fh) FC.hide(true); return hit;
  }
  function vis(b, on) {
    if (b.on === on && !b.dirty) return; b.on = on; b.dirty = false;
    for (const q of b.vb) { const A = q.p.array, I = q.idx; for (let k = 0; k < I.length; k++) A[3 * I[k] + 1] = on ? q.y[k] : q.low; const r = q.p.updateRange, a = 3 * I[0], z = 3 * I[I.length - 1] + 3; if (r.count > 0) { const e = Math.max(r.offset + r.count, z); r.offset = Math.min(r.offset, a); r.count = e - r.offset } else if (q.p.__y !== R.info.render.frame || r.count !== -1) { r.offset = a; r.count = z - a } q.p.needsUpdate = true }
    for (const q of b.mb) q.o.visible = on && q.v;
    for (const q of b.ib) { q.ks.forEach((k, j) => { if (on) q.o.instanceMatrix.array.set(q.m[j], k * 16); else q.o.instanceMatrix.array.fill(0, k * 16, k * 16 + 15) }); q.o.instanceMatrix.needsUpdate = true; if (on && typeof FC !== 'undefined') { if (FC.homeHide) FC.homeHide(q.o); if (FC.kept) FC.keep(q.o) } }
  }
  function setOld(b, on) {
    if (!b.oldIb.length || (b.oldOn === on && !b.oldDirty)) return;
    b.oldOn = on; b.oldDirty = false;
    for (const q of b.oldIb) {
      q.ks.forEach((k, j) => { if (on) q.o.instanceMatrix.array.set(q.m[j], k * 16); else q.o.instanceMatrix.array.fill(0, k * 16, k * 16 + 15) });
      q.o.instanceMatrix.needsUpdate = true;
    }
  }
  /* ---- 工地：開工（圍籬＋基坑＋基樁機）與施工（圍網／高樓鋼骨＋多塔吊） ---- */
  const site = new T.Group(); site.name = 'yr-site'; site.visible = false; S.add(site);
  let net, slab, crane, steel, glass, ochre, fence, pit;
  function mats() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#7c9bb0'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#67879d'; for (let i = 0; i < 64; i += 16) g.fillRect(i, 0, 2, 64); g.fillStyle = '#a9bcc8'; g.fillRect(0, 60, 64, 4); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    net = new T.MeshStandardMaterial({ map: t, roughness: .95, side: T.DoubleSide });
    slab = new T.MeshStandardMaterial({ color: new T.Color(0x9b968c).convertSRGBToLinear(), roughness: .95, side: T.DoubleSide });
    crane = new T.MeshStandardMaterial({ color: new T.Color(0xc8502e).convertSRGBToLinear(), roughness: .7 });
    {
      const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; g.fillRect(0, 0, 9, 64); g.fillRect(0, 50, 64, 14); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
      const c2 = document.createElement('canvas'); c2.width = c2.height = 32; const g2 = c2.getContext('2d'); g2.fillStyle = '#dfe8ee'; g2.fillRect(0, 0, 32, 32); g2.fillStyle = '#8ba0b0'; for (const y of [4, 15, 26]) g2.fillRect(0, y, 32, 3); const t2 = new T.CanvasTexture(c2); t2.wrapS = t2.wrapT = T.RepeatWrapping; t2.encoding = T.sRGBEncoding; t2.anisotropy = 4;
      steel = new T.MeshStandardMaterial({ color: new T.Color(0x7d7472).convertSRGBToLinear(), alphaMap: t, alphaTest: .22, roughness: .8, side: T.DoubleSide });
      glass = new T.MeshStandardMaterial({ map: t2, color: new T.Color(0x9fb6c6).convertSRGBToLinear(), roughness: .35, metalness: .2, side: T.DoubleSide });
    }
    ochre = steel.clone(); ochre.color = new T.Color(0xc08a3a).convertSRGBToLinear();
    /* 開工圍籬（藍綠安全條紋）與開挖基坑深灰土面 */
    {
      const cf = document.createElement('canvas'); cf.width = cf.height = 64; const gf = cf.getContext('2d');
      gf.fillStyle = '#2d7a6e'; gf.fillRect(0, 0, 64, 64);
      gf.fillStyle = '#d9e3df'; gf.fillRect(0, 6, 64, 10);
      gf.fillStyle = '#e6b23a'; gf.fillRect(0, 48, 64, 10);
      gf.fillStyle = '#1f5950'; for (let i = 0; i < 64; i += 16) gf.fillRect(i, 0, 2, 64);
      const tf = new T.CanvasTexture(cf); tf.wrapS = tf.wrapT = T.RepeatWrapping; tf.encoding = T.sRGBEncoding; tf.anisotropy = 4;
      fence = new T.MeshStandardMaterial({ map: tf, roughness: .85, side: T.DoubleSide });
      pit = new T.MeshStandardMaterial({ color: new T.Color(0x4b4238).convertSRGBToLinear(), roughness: .98, side: T.DoubleSide });
    }
    for (const m of [net, slab, crane, steel, glass, ochre, fence, pit]) dimN(m, .35);
    if (night) nightMats.slice(-8).forEach(m => m.emissiveIntensity = .75);
  }
  const box = (o, x, y, z, w, h, d) => { const b = new T.BoxGeometry(w, h, d).toNonIndexed(), p = b.attributes.position.array, n = b.attributes.normal.array; for (let i = 0; i < p.length; i += 3) o.p.push(p[i] + x, p[i + 1] + y, p[i + 2] + z), o.n.push(n[i], n[i + 1], n[i + 2]) };
  const beam = (o, a, b, w) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), g = new T.BoxGeometry(w, w, L).toNonIndexed(); g.applyMatrix4(new T.Matrix4().lookAt(new T.Vector3(...b), new T.Vector3(...a), new T.Vector3(0, 1, 0)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)); for (const v of g.attributes.position.array) o.p.push(v); for (const v of g.attributes.normal.array) o.n.push(v) };
  const luff = (o, x, y, z, k, a) => { const c = Math.cos(a), s = Math.sin(a), t = y + 11 * k; box(o, x, y + 5 * k, z, 1.6 * k, 13 * k, 1.6 * k); box(o, x, t, z, 3 * k, 2.2 * k, 3 * k); beam(o, [x, t, z], [x + c * 13 * k, t + 27 * k, z + s * 13 * k], 1 * k); beam(o, [x, t, z], [x - c * 7 * k, t + .6 * k, z - s * 7 * k], 1.8 * k); beam(o, [x - c * 5 * k, t, z - s * 5 * k], [x - c * 2 * k, t + 9 * k, z - s * 2 * k], .6 * k); beam(o, [x - c * 2 * k, t + 9 * k, z - s * 2 * k], [x + c * 11 * k, t + 23 * k, z + s * 11 * k], .3 * k) };
  const geo = (p, n, u) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); if (u) g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return g };
  const clearG = b => { if (b.g) { site.remove(b.g); b.g.traverse(m => { if (m.isMesh) m.geometry.dispose() }); b.g = null; b.w = [] } };
  const polyWall = (f, y0, y1, mt, s = 1, tileW = 14, tileH = 3.4) => {
    const c = JNF.cent(f), p = [], n = [], u = [], at = (x, z, y) => [c[0] + (x - c[0]) * s, y, c[1] + (z - c[1]) * s];
    let L = 0;
    for (const e of JNF.edges(f)) {
      const X = e.x0 + e.ux * e.L, Z = e.z0 + e.uz * e.L, A = at(e.x0, e.z0, y0), B = at(X, Z, y0), C = at(X, Z, y1), D = at(e.x0, e.z0, y1), l = L + e.L;
      p.push(...A, ...B, ...C, ...A, ...C, ...D);
      for (let i = 0; i < 6; i++) n.push(e.nx, 0, e.nz);
      u.push(L / tileW, y0 / tileH, l / tileW, y0 / tileH, l / tileW, y1 / tileH, L / tileW, y0 / tileH, l / tileW, y1 / tileH, L / tileW, y1 / tileH);
      L = l;
    }
    return new T.Mesh(geo(p, n, u), mt);
  };
  const polyCap = (f, y, mt, s = 1) => {
    const c = JNF.cent(f), v = [];
    for (let i = 0; i < f.length; i += 2) v.push(new T.Vector2(c[0] + (f[i] - c[0]) * s, c[1] + (f[i + 1] - c[1]) * s));
    const t = T.ShapeUtils.triangulateShape(v, []), p = [], n = [];
    for (const e of t) for (const i of e) { p.push(v[i].x, y, v[i].y); n.push(0, 1, 0) }
    return new T.Mesh(geo(p, n), mt);
  };

  /* 階段 1：開工（整塊基地安全圍籬＋深色開挖基坑＋鋼支撐＋低矮基樁機） */
  function startSite(b) {
    if (!net) mats();
    clearG(b); b.g = new T.Group();
    const f = b.site || b.P[0];
    b.g.add(polyWall(f, 0, 3.2, fence, 1.01, 10, 3.2));
    b.g.add(polyCap(f, .35, pit, .96));
    /* 交錯鋼支撐水平樑（十字＋外框） */
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < f.length; i += 2) { x0 = Math.min(x0, f[i]); x1 = Math.max(x1, f[i]); z0 = Math.min(z0, f[i + 1]); z1 = Math.max(z1, f[i + 1]) }
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const so = { p: [], n: [] };
    const nx = Math.max(1, Math.min(4, Math.floor(w / 24))), nz = Math.max(1, Math.min(4, Math.floor(d / 24)));
    for (let i = 1; i <= nx; i++) beam(so, [x0 + w * i / (nx + 1), .85, z0 + 2], [x0 + w * i / (nx + 1), .85, z1 - 2], .75);
    for (let j = 1; j <= nz; j++) beam(so, [x0 + 2, .85, z0 + d * j / (nz + 1)], [x1 - 2, .85, z0 + d * j / (nz + 1)], .75);
    b.g.add(new T.Mesh(geo(so.p, so.n), slab));
    /* 基地內 1 支低矮基樁機／小吊桿 */
    const co = { p: [], n: [] };
    const px = cx - w * .22, pz = cz + d * .18;
    box(co, px, 2.2, pz, 2.8, 3.6, 2.2);
    beam(co, [px, 3.8, pz], [px + 2.5, 16.5, pz - 1.5], .9);
    beam(co, [px - 1.4, 3.5, pz + .8], [px + 2.4, 15.8, pz - 1.4], .32);
    b.g.add(new T.Mesh(geo(co.p, co.n), crane));
    b.g.traverse(m => { m.__yr = 1; if (m.isMesh) m.castShadow = m.receiveShadow = true });
    site.add(b.g);
    b.g.visible = true;
    b.sub = 'start';
  }

  /* 階段 2a：有實景照的工地（台北雙星、僑蓮雄鋒、安家秀） */
  function frame(b, cap) {
    if (!net) mats(); const q = b.ob, tw = /雙星/.test(b.n) ? TWX[/D1/.test(b.n) ? 0 : 1] : null, r = cap / q.h, gl = (q.glass || 0) * r, nt = Math.max(gl, (q.net || 0) * r), Pl = tw ? [Array.from(tw.r)] : b.P, kf = tw ? tw.k : () => 1, FH = 4.4;
    clearG(b); b.g = new T.Group();
    const wall = (f, y0, y1, mt, s) => { const c = JNF.cent(f), p = [], n = [], u = [], N = Math.max(1, Math.ceil((y1 - y0) / 16)), at = (x, z, y) => { const k = kf(y) * s; return [c[0] + (x - c[0]) * k, y, c[1] + (z - c[1]) * k] }; for (let j = 0; j < N; j++) { const a = y0 + (y1 - y0) * j / N, d = y0 + (y1 - y0) * (j + 1) / N; let L = 0; for (const e of JNF.edges(f)) { const X = e.x0 + e.ux * e.L, Z = e.z0 + e.uz * e.L, A = at(e.x0, e.z0, a), B = at(X, Z, a), C = at(X, Z, d), D = at(e.x0, e.z0, d), l = L + e.L; p.push(...A, ...B, ...C, ...A, ...C, ...D); for (let i = 0; i < 6; i++) n.push(e.nx, 0, e.nz); const v = mt === steel || mt === ochre ? FH : mt === net ? 3.4 : 13, w = mt === steel || mt === ochre ? 6 : 14; u.push(L / w, a / v, l / w, a / v, l / w, d / v, L / w, a / v, l / w, d / v, L / w, d / v); L = l } } b.g.add(new T.Mesh(geo(p, n, u), mt)) };
    const top = (f, ys, s) => { const c = JNF.cent(f), v = []; for (let i = 0; i < f.length; i += 2) v.push(new T.Vector2(f[i], f[i + 1])); const t = T.ShapeUtils.triangulateShape(v, []), p = [], n = []; for (const y of ys) { const k = kf(y) * s; for (const e of t) for (const i of e) p.push(c[0] + (v[i].x - c[0]) * k, y, c[1] + (v[i].y - c[1]) * k), n.push(0, 1, 0) } b.g.add(new T.Mesh(geo(p, n), slab)) };
    for (const f of Pl) { const ys = [cap]; for (let y = Math.ceil((nt + 1) / FH) * FH; y < cap - 1; y += FH) ys.push(y); top(f, ys, .985); if (gl > 1) wall(f, 0, gl, glass, 1); if (nt > gl + 1) wall(f, gl, nt, net, 1.01); if (cap > nt + 1) { wall(f, nt, cap, q.oc ? ochre : steel, 1); wall(f, nt, cap, slab, .42) } if (q.core && r > .97) { wall(f, cap, cap + q.core, steel, .4); top(f, [cap + q.core / 2, cap + q.core], .4) } }
    const o = { p: [], n: [] }, f = Pl[0], [cx, cz] = JNF.cent(f), n = q.cr || 1, k = tw ? 1.25 : .9, y = cap + (q.core && r > .97 ? q.core : 0); let R0 = 1e9; for (let i = 0; i < f.length; i += 2) R0 = Math.min(R0, Math.hypot(f[i] - cx, f[i + 1] - cz)); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .7, d = n > 1 ? R0 * .55 * kf(cap) : R0 * .3; luff(o, cx + Math.cos(a) * d, y - 2, cz + Math.sin(a) * d, k, a * 1.7 + 2.4) } b.g.add(new T.Mesh(geo(o.p, o.n), crane));
    b.g.traverse(m => { m.__yr = 1; if (m.isMesh) m.castShadow = m.receiveShadow = true }); site.add(b.g);
    b.g.visible = true; b.sub = 'frame';
  }

  /* 階段 2b：超高樓施工（≥120 m，無 YRO）：下段帷幕/圍網＋上段外露鋼骨與逐層樓板＋1–3 座起伏臂塔吊 */
  function tallSite(b, cap) {
    if (!net) mats();
    clearG(b); b.g = new T.Group();
    const ratio = cap / (b.h || 1), co = { p: [], n: [] };
    if (b.site) b.g.add(polyWall(b.site, 0, 3.2, fence, 1.01, 10, 3.2));
    b.P.forEach((f, idx) => {
      const th = b.H[idx] || b.h, ch = Math.max(4, Math.round(th * ratio / 4.4) * 4.4);
      const gl = ch * .35, nt = ch * .55, FH = 4.4;
      if (gl > 1.5) b.g.add(polyWall(f, 0, gl, glass, 1, 14, 13));
      if (nt > gl + 1.5) b.g.add(polyWall(f, gl, nt, net, 1.01, 14, 3.4));
      if (ch > nt + 1.5) {
        b.g.add(polyWall(f, nt, ch, steel, 1, 6, FH));
        b.g.add(polyWall(f, nt, ch, slab, .42, 10, FH));
      }
      b.g.add(polyCap(f, ch, slab, .985));
      for (let y = Math.ceil((nt + 1) / FH) * FH; y < ch - 1; y += FH * 2) b.g.add(polyCap(f, y, slab, .98));
      const [cx, cz] = JNF.cent(f);
      let R0 = 1e9; for (let i = 0; i < f.length; i += 2) R0 = Math.min(R0, Math.hypot(f[i] - cx, f[i + 1] - cz));
      const crN = th >= 200 ? 3 : th >= 120 ? 2 : 1, ck = th >= 180 ? 1.15 : .9;
      if (ch > 6) for (let i = 0; i < crN; i++) {
        const a = i / crN * 6.283 + idx * 1.1 + .6, d = crN > 1 ? R0 * .48 : R0 * .22;
        luff(co, cx + Math.cos(a) * d, ch - 2, cz + Math.sin(a) * d, ck, a * 1.5 + 2.1);
      }
    });
    if (co.p.length) b.g.add(new T.Mesh(geo(co.p, co.n), crane));
    b.g.traverse(m => { m.__yr = 1; if (m.isMesh) m.castShadow = m.receiveShadow = true });
    site.add(b.g);
    b.g.visible = true;
    b.sub = 'tall';
  }

  /* 階段 2c：一般高度建案施工（<120 m）：圍網＋頂層樓板＋塔吊（多棟各依高度比例長高） */
  function netSite(b, cap) {
    if (!net) mats();
    if (b.sub !== 'build' || !b.g) {
      clearG(b); b.g = new T.Group(); b.w = [];
      if (b.site) b.g.add(polyWall(b.site, 0, 3.2, fence, 1.01, 10, 3.2));
      b.P.forEach((f, idx) => {
        const n = f.length / 2, p = [], nn = [], uv = []; let L = 0;
        for (const e of JNF.edges(f)) {
          const x0 = e.x0 + e.nx * .5, z0 = e.z0 + e.nz * .5, x1 = e.x0 + e.ux * e.L + e.nx * .5, z1 = e.z0 + e.uz * e.L + e.nz * .5;
          p.push(x0, 0, z0, x1, 0, z1, x1, 1, z1, x0, 0, z0, x1, 1, z1, x0, 1, z0);
          for (let i = 0; i < 6; i++) nn.push(e.nx, 0, e.nz);
          const a = L / 4, c = (L + e.L) / 4;
          uv.push(a, 0, c, 0, c, 1, a, 0, c, 1, a, 1); L += e.L;
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
        const m = new T.Mesh(g, net);
        const s = new T.Shape(); for (let i = 0; i < n; i++) i ? s.lineTo(f[2 * i], -f[2 * i + 1]) : s.moveTo(f[0], -f[1]);
        const t = new T.Mesh(new T.ShapeGeometry(s), slab); t.rotation.x = -Math.PI / 2;
        const o = { p: [], n: [] }, k = Math.min(1.5, Math.max(.85, (b.H[idx] || b.h) / 90)), [cx, cz] = JNF.cent(f);
        luff(o, cx, 0, cz, k * .82, b.i.x * .7 + idx * 1.4);
        const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); cg.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3));
        const cr = new T.Mesh(cg, crane);
        b.g.add(m, t, cr);
        b.w.push([m, t, cr, (b.H[idx] || b.h) / (b.h || 1)]);
      });
      b.g.traverse(m => { m.__yr = 1; if (m.isMesh) m.castShadow = m.receiveShadow = true });
      site.add(b.g);
      b.sub = 'build';
    }
    b.g.visible = true;
    for (const [m, t, cr, r] of b.w) {
      const h = Math.max(3, Math.round(cap * r / 3.3) * 3.3);
      m.scale.y = h;
      const u = m.geometry.attributes.uv;
      for (let i = 0; i < u.count; i++) { const k = i % 6; u.setY(i, k === 2 || k === 4 || k === 5 ? h / 3.3 : 0) }
      u.needsUpdate = true;
      t.position.y = Math.max(.12, h > 4 ? h - .4 : .12);
      cr.position.y = h > 4 ? h - 1 : 0;
      cr.visible = b.h > 30 && h > 4;
    }
  }


  /* 台北 101 專屬四階段建造模型（1999.5 → 2004.99）：精準對齊 TPELM.t101 竹節輪廓與座標 */
  let t101St = null, t101Gl = null, t101Gd = null, t101Bm = null;
  function ensure101Mats() {
    if (t101St) return;
    t101St = new T.MeshStandardMaterial({ color: new T.Color(0x7c4438).convertSRGBToLinear(), roughness: .75, metalness: .25, side: T.DoubleSide });
    t101Gl = new T.MeshStandardMaterial({ color: new T.Color(0x558486).convertSRGBToLinear(), roughness: .28, metalness: .25, side: T.DoubleSide });
    t101Gd = new T.MeshStandardMaterial({ color: new T.Color(0xc9a24a).convertSRGBToLinear(), roughness: .35, metalness: .65, side: T.DoubleSide });
    t101Bm = new T.MeshStandardMaterial({ color: new T.Color(0xa9b3b1).convertSRGBToLinear(), roughness: .5, metalness: .35, side: T.DoubleSide });
    for (const m of [t101St, t101Gl, t101Gd, t101Bm]) dimN(m, .45);
  }
  function t101Site(b, cap, sub) {
    if (!net) mats(); ensure101Mats();
    clearG(b); b.g = new T.Group();
    const [X, Z] = window.T101 || GEO(25.03367, 121.56481);
    const [JX, JZ] = GEO(25.03412, 121.56433);
    const a = 1.2 * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    const W = (u, y, v) => [X + sa * u + ca * v, y, Z - ca * u + sa * v];
    const plan = aw => {
      const r = [], s = aw * .09;
      for (let q = 0; q < 4; q++) {
        const c = Math.cos(q * Math.PI / 2), d = Math.sin(q * Math.PI / 2);
        for (const [x, z] of [[aw, -aw + 2 * s], [aw, aw - 2 * s], [aw - s, aw - 2 * s], [aw - s, aw - s], [aw - 2 * s, aw - s]]) {
          r.push([x * c - z * d, x * d + z * c]);
        }
      }
      return r;
    };
    const addBand = (a0, a1, y0, y1, m, pf = plan) => {
      const p = pf(a0), q = pf(a1), n = p.length, P = [], N = [];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const A = W(p[i][0], y0, p[i][1]), B = W(p[j][0], y0, p[j][1]), D = W(q[i][0], y1, q[i][1]), E = W(q[j][0], y1, q[j][1]);
        const ex = B[0] - A[0], ey = B[1] - A[1], ez = B[2] - A[2], fx = D[0] - A[0], fy = D[1] - A[1], fz = D[2] - A[2];
        let nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx;
        const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
        for (const v of [A, B, E, A, E, D]) { P.push(...v); N.push(nx, ny, nz) }
      }
      b.g.add(new T.Mesh(geo(P, N), m));
    };
    const addCap = (aw, y, m) => {
      const mesh = new T.Mesh(new T.BoxGeometry(aw * 2, 1.4, aw * 2), m);
      mesh.position.set(X, y, Z); mesh.rotation.y = -a; b.g.add(mesh);
    };
    const circ = r => Array.from({ length: 10 }, (_, i) => [Math.cos(i * .6283) * r, Math.sin(i * .6283) * r]);
    const crO = { p: [], n: [] };
    if (sub === 't101-1') {
      const fw = 148, fd = 140;
      for (const [du, dv, sv, su] of [[-fw / 2, 0, fd, 1.2], [fw / 2, 0, fd, 1.2], [0, -fd / 2, 1.2, fw], [0, fd / 2, 1.2, fw]]) {
        const w = new T.Mesh(new T.BoxGeometry(sv, 3.6, su), fence);
        const p = W(du, 1.8, dv); w.position.set(p[0], p[1], p[2]); w.rotation.y = -a; b.g.add(w);
      }
      const pt = new T.Mesh(new T.BoxGeometry(fd - 4, .2, fw - 4), pit);
      pt.position.set(X, .35, Z); pt.rotation.y = -a; b.g.add(pt);
      const so = { p: [], n: [] };
      for (let i = -3; i <= 3; i++) {
        beam(so, W(i * 19, 1.1, -60), W(i * 19, 1.1, 60), 1.1);
        beam(so, W(-64, 1.1, i * 17), W(64, 1.1, i * 17), 1.1);
      }
      b.g.add(new T.Mesh(geo(so.p, so.n), slab));
      for (const [u, v, ang] of [[-32, -20, .4], [28, -14, 2.1], [4, 26, -1.2]]) {
        const cp = W(u, 0, v); luff(crO, cp[0], 0, cp[2], .95, ang);
      }
    } else if (sub === 't101-2') {
      const mall = new T.Mesh(new T.BoxGeometry(96, 22, 92), slab); mall.position.set(JX, 11, JZ); mall.rotation.y = -a; b.g.add(mall);
      for (let i = 0; i < 3; i++) addBand(32.5 - i * 2.5, 30 - i * 2.5, i ? 16 + i * 32.6 : 0, 16 + (i + 1) * 32.6, i === 0 ? t101Gl : t101St);
      addCap(26.5, 114, t101Bm);
      const nT = cap > 152 ? 2 : 1;
      for (let i = 0; i < nT; i++) {
        const y = 118 + i * 33.6;
        addBand(23.2, 26.9, y, y + 32.6, t101St);
        addCap(26.5, y + 32.6, slab);
      }
      const cy = 118 + nT * 33.6;
      for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const cp = W(su * 18, 0, sv * 18); luff(crO, cp[0], cy - 3, cp[2], 1.1, Math.atan2(sv, su) + .8);
      }
    } else if (sub === 't101-3') {
      const mall = new T.Mesh(new T.BoxGeometry(98, 28, 94), t101Bm); mall.position.set(JX, 14, JZ); mall.rotation.y = -a; b.g.add(mall);
      for (let i = 0; i < 3; i++) addBand(32.5 - i * 2.5, 30 - i * 2.5, i ? 16 + i * 32.6 : 0, 16 + (i + 1) * 32.6, t101Gl);
      addCap(26.5, 114, t101Bm);
      const totalT = Math.max(3, Math.min(8, Math.round((cap - 118) / 33.6)));
      const glassT = Math.max(1, totalT - 2);
      for (let i = 0; i < totalT; i++) {
        const y = 118 + i * 33.6;
        addBand(23.2, 26.9, y, y + 32.6, i < glassT ? t101Gl : (i === glassT ? net : t101St));
        if (i < glassT) addCap(27.5, y + 32.8, t101Bm);
      }
      for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const p = W(du * 27.4, 117, dv * 27.4), cn = new T.Mesh(new T.TorusGeometry(5.6, 1.3, 8, 20), t101Gd);
        cn.position.set(p[0], p[1], p[2]); cn.rotation.y = -a + (du ? Math.PI / 2 : 0); b.g.add(cn);
      }
      const cy = 118 + totalT * 33.6;
      addCap(26.5, cy, slab);
      for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const cp = W(su * 17, 0, sv * 17); luff(crO, cp[0], cy - 3, cp[2], 1.15, Math.atan2(sv, su) + .6);
      }
    } else {
      const mall = new T.Mesh(new T.BoxGeometry(100, 28, 96), t101Bm); mall.position.set(JX, 14, JZ); mall.rotation.y = -a; b.g.add(mall);
      for (let i = 0; i < 3; i++) addBand(32.5 - i * 2.5, 30 - i * 2.5, i ? 16 + i * 32.6 : 0, 16 + (i + 1) * 32.6, t101Gl);
      addCap(26.5, 114, t101Bm);
      for (let i = 0; i < 8; i++) {
        const y = 118 + i * 33.6;
        addBand(23.2, 26.9, y, y + 32.6, t101Gl);
        addCap(27.5, y + 32.8, t101Bm);
      }
      for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const p = W(du * 27.4, 117, dv * 27.4), cn = new T.Mesh(new T.TorusGeometry(5.6, 1.3, 8, 20), t101Gd);
        cn.position.set(p[0], p[1], p[2]); cn.rotation.y = -a + (du ? Math.PI / 2 : 0); b.g.add(cn);
      }
      addCap(24.5, 389, t101Bm);
      addBand(13, 9, 390, 405, t101St);
      if (cap > 410) addBand(9, 11.4, 405, Math.min(430, cap), t101Gl);
      if (cap > 432) addCap(12, 431, t101Bm);
      if (cap > 445) addBand(2.8, 1.7, 438, Math.min(508, cap), t101St, circ);
      for (const [su, sv] of [[-1, -1], [1, 1]]) {
        const cp = W(su * 12, 0, sv * 12); luff(crO, cp[0], 390, cp[2], 1.25, Math.atan2(sv, su));
      }
    }
    if (crO.p.length) b.g.add(new T.Mesh(geo(crO.p, crO.n), crane));
    b.g.traverse(m => { m.__yr = 1; if (m.isMesh) m.castShadow = m.receiveShadow = true });
    site.add(b.g); b.g.visible = true; b.sub = sub;
  }

  function work(b, cap, sub) {
    if (sub && sub.startsWith('t101-')) return t101Site(b, cap, sub);
    if (sub === 'start') {
      if (b.sub === 'start' && b.g) { b.g.visible = true; return }
      return startSite(b);
    }
    if (b.ob) return frame(b, cap);
    if (b.h >= 120) return tallSite(b, cap);
    return netSite(b, cap);
  }

  /* 狀態：[k, cap, sub]
     k=0 還沒開工、k=1 施工中（sub='start' 開工圍籬基坑 | 'build' 施工長高）、k=2 完工 */
  const stage = (b, Y) => {
    if (b.n === '台北 101') {
      if (Y >= 2004.99) return [2, 0, ''];
      if (Y < 1999.5) return [0, 0, ''];
      if (Y < 2000.9) return [1, 1, 't101-1'];
      if (Y < 2002.2) return [1, Math.round(118 + 68 * ((Y - 2000.9) / 1.3)), 't101-2'];
      if (Y < 2003.8) return [1, Math.round(186 + 202 * ((Y - 2002.2) / 1.6)), 't101-3'];
      return [1, Math.round(388 + 120 * ((Y - 2003.8) / 1.19)), 't101-4'];
    }
    if (Y >= b.e || b.n === '僑蓮雄鋒' && !st.real && Y > NOW - .05) return [2, 0, ''];
    if (Y < b.s) return [0, 0, ''];
    if (b.ob) {
      const o = b.ob, a = b.s + .22 * (o.at - b.s), t = o.at + .35 * (b.e - o.at);
      if (Y < a) return [1, 3.2, 'start'];
      if (Y > b.e - .08 * (b.e - b.s)) return [1, -1, 'build'];
      const c = Y <= o.at ? 3 + (o.h - 3) * (Y - a) / (o.at - a) : Math.min(b.h, o.h + (b.h - o.h) * (Y - o.at) / (t - o.at));
      return [1, Math.max(3, Math.round(c / 4.4) * 4.4), 'build'];
    }
    const p = (Y - b.s) / (b.e - b.s);
    if (p > .92) return [1, -1, 'build'];
    if (p < .22) return [1, 3.2, 'start'];
    return [1, Math.max(3, Math.round(b.h * Math.min(1, (p - .22) / .58) / 3.3) * 3.3), 'build'];
  };

  /* 已經有「現況／完工後」兩套模型的，跟著年份換 */
  const ALT = [['西寧國宅', 2032.9], ['大稻埕碼頭', 2028.8], ['玉泉公園', 2028.4]]; let altY = null;
  const st = { Y: null, want: null, real: false, start: 0, work: 0, plan: 0 }; let lbs = null;
  function labels() {
    if (!lbs) {
      lbs = new Map();
      const by = new Map(list.map(b => [b.i, b]));
      for (const [l, i] of LBI) if (by.has(i)) {
        const b = by.get(i);
        l.__t = l.d.textContent;
        l.__b = l.d.querySelector('b');
        l.__i = l.d.querySelector('i');
        l.__it = l.__i ? l.__i.textContent : '';
        if (!lbs.has(b)) lbs.set(b, []);
        lbs.get(b).push(l);
      }
    }
    const Y = st.Y, isNow = Y === null || Math.abs(Y - NOW) < .05;
    for (const [b, ls] of lbs) {
      const [k, , sub] = Y === null ? [2, 0, ''] : stage(b, Y);
      for (const l of ls) {
        l.d.classList.toggle('yr-off', k === 0);
        const subTxt101 = { 't101-1': '開工基坑', 't101-2': '鋼骨興建', 't101-3': '竹節上樑', 't101-4': '尖塔吊裝' }[sub];
        if (l.__b && l.__i) {
          let subTxt;
          if (isNow) {
            subTxt = l.__it;
          } else {
            const parts = l.__it.split('・').filter(s => s && !/(開工|興建|預售|規劃|完工|改建|施工中|開工基坑|鋼骨興建|竹節上樑|尖塔吊裝)/.test(s));
            if (k === 1) parts.push(subTxt101 || (sub === 'start' ? '開工' : '施工中'));
            subTxt = parts.join('・');
          }
          if (l.__i.textContent !== subTxt || l.__i.hidden !== !subTxt) {
            l.__i.textContent = subTxt;
            l.__i.hidden = !subTxt;
            l.__i.style.display = subTxt ? '' : 'none';
            l.W = l.H = 0; l.wm = 0;
          }
        } else {
          const bare = l.__t.replace(/（[^（）]*(開工|興建|預售|規劃|完工|改建|施工中)[^（）]*）/, '');
          const t = isNow ? l.__t : k === 2 ? bare : subTxt101 ? `${bare}（${subTxt101}）` : sub === 'start' ? `${bare}（開工）` : `${bare}（施工中）`;
          if (l.d.textContent !== t) { l.d.textContent = t; l.W = l.H = 0; l.wm = 0 }
        }
      }
    }
  }
  function apply(Y) {
    if (Y === null && st.Y === null && !st.stale) return; st.Y = Y; let ch = !!st.stale; st.stale = false; if (!cell && Y !== null) scan();
    let start_ = 0, work_ = 0, plan = 0;
    for (const b of list) {
      const [k, cap, sub] = Y === null ? [2, 0, ''] : stage(b, Y);
      const on = k === 2 || k === 1 && cap < 0;
      if (k === 1) { if (sub === 'start') start_++; else work_++ } else if (!k) plan++;
      if (b.on !== on || b.dirty) { vis(b, on); ch = true }
      setOld(b, Y !== null && Y < b.s);
      if (k === 1 && cap > 0) {
        const keySub = (sub && sub.startsWith('t101-')) ? sub : sub === 'start' ? 'start' : b.ob ? 'frame' : b.h >= 120 ? 'tall' : 'build';
        if (b.cap !== cap || b.sub !== keySub || !b.g || !b.g.visible) { work(b, cap, sub); b.cap = cap; ch = true }
      } else if (b.g && b.g.visible) { b.g.visible = false; ch = true }
    }
    if (typeof CITYNEAR !== 'undefined' && CITYNEAR.setYear) CITYNEAR.setYear(Y);
    if (YROLD.set(Y !== null && Y < NOW - .05 ? Y : null, () => { markShadow(true, true); if (typeof MM !== 'undefined') MM.dirty = true })) ch = true;
    TWGRN.visible = !list.some(b => /雙星/.test(b.n) && !b.on);
    st.start = start_; st.work = work_; st.plan = plan; site.visible = Y !== null;
    const d8 = list.find(b => /^帝景8/.test(b.n)); if (d8) { const o = !JN.d8.solid.visible || Y !== null && Y < d8.s; if (JN.d8.old.visible !== o) { JN.d8.old.visible = o; ch = true } }
    if (ch || Y === null) { labels(); markShadow(true, true); if (typeof MM !== 'undefined') MM.dirty = true }
    const ay = Y === null ? 0 : Y; if (altY !== null || ay > NOW + .05) { for (const [n, y] of ALT) { const i = items.find(q => q.n === n && q.alt); if (!i) continue; const v = ay >= y ? 1 : 0; if (altY === null || (altY >= y ? 1 : 0) !== v) i.alt.set(v) } altY = ay }
    if (ZUSHI.year(Y)) { markShadow(true, true); if (typeof MM !== 'undefined') MM.dirty = true }
    if (XIE.year(Y)) { markShadow(true, true); if (typeof MM !== 'undefined') MM.dirty = true }   /* 艋舺謝宅修復後的想像 */
    if (typeof BEIMEN !== 'undefined' && BEIMEN.year(Y)) { markShadow(true, true); if (typeof MM !== 'undefined') MM.dirty = true }
  }
  /* ---- 面板 ---- */
  const pan = document.createElement('div'); pan.id = 'yrp'; pan.hidden = true; pan.innerHTML = `<div class="yr-hd"><b id="yr-y"></b><span id="yr-t"></span><button type="button" id="yr-x" aria-label="關閉年份">✕</button></div><input id="yr-r" type="range" min="${MIN}" max="${MAX}" step="0.25" aria-label="年份"><div class="yr-b" role="group" aria-label="常用年份">${[['1995', 1995], ['2005', 2005], ['2015', 2015], ['今天', 'now'], ['2030', 2030], ['全部完工', 'all']].map(([t, v]) => `<button type="button" data-y="${v}">${t}</button>`).join('')}</div><div class="yr-p"><button type="button" id="yr-r1" aria-pressed="false">僑蓮雄鋒：完工模樣</button></div><small>未來的時程多為預計或推估。一般房子的完工年取自內政部實價登錄與新北市使用執照，查不到的照現況顯示。</small>`; view.appendChild(pan);
  const btn = document.createElement('button'); btn.id = 'v-yr'; btn.type = 'button'; $('v-jn').before(btn);
  const txt = Y => Y === null ? '全部完工' : Math.abs(Y - NOW) < .05 ? '今天' : String(Math.floor(Y));
  function sync() {
    const Y = st.want; btn.textContent = '🗓 年份：' + txt(Y); btn.classList.toggle('on', Y !== null); if (pan.hidden) return;
    $('yr-y').textContent = txt(Y);
    $('yr-t').textContent = Y === null ? '所有建案都畫成完工的樣子' : `建案與高樓：開工 ${st.start} 棟、施工中 ${st.work} 棟，還沒開工 ${st.plan} 棟`;
    { const b = $('yr-r1'); b.hidden = Y === null || Y < NOW - .05 || Y >= 2027.9; b.textContent = st.real ? '僑蓮雄鋒：照工地現況' : '僑蓮雄鋒：完工模樣'; b.classList.toggle('on', st.real); b.setAttribute('aria-pressed', st.real) }
    $('yr-r').value = Y === null ? MAX : Y;
    pan.querySelectorAll('[data-y]').forEach(b => { const v = b.dataset.y, o = v === 'all' ? Y === null : v === 'now' ? Y !== null && Math.abs(Y - NOW) < .05 : Y !== null && Math.abs(Y - v) < .01; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o) });
  }
  const set = Y => { st.want = Y; apply(Y); sync() }, open = o => { pan.hidden = !o; document.body.classList.toggle('yrs', o); sync() };
  /* 自動播放（js/autoplay.js）：每換一次年份要重排房子，隔 0.12 秒換一次；「全部完工」時從最早的年份開始 */
  let held = false; $('yr-r').addEventListener('pointerdown', () => { held = true }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { held = false }, true);
  { const t = document.createDocumentFragment(); AUTOP.add(t, { get: () => st.want, set, min: () => MIN, max: () => MAX, ok: () => !pan.hidden && !(typeof TL !== 'undefined' && TL.on), hold: () => held, gap: 120 }); $('yr-r1').before(t) }
  let raf = 0; $('yr-r').addEventListener('input', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; set(+$('yr-r').value) }) });
  pan.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'yr-x') return open(false); if (b.id === 'yr-r1') { st.real = !st.real; apply(st.Y); return sync() } const v = b.dataset.y; if (v) set(v === 'all' ? null : v === 'now' ? NOW : +v) }); btn.addEventListener('click', () => { closeTogM(); open(true) });
  function want(i) { const b = list.find(q => q.i === i); if (!b || st.want === null || i === items[0]) return; const [k] = stage(b, st.want); if (k === 2) return; const y = Math.floor(b.e); set(null); if (window.__share) __share.toast(`${b.n}${b.f & 2 ? `預計 ${y} 年完工（${b.s > NOW ? '還沒開工，' : ''}時程為預計或推估）` : ` ${y} 年完工`}，先切到完工模擬。工具選單「年份」可回今天`) }
  let tlOn = false; { const f = TL.frame; TL.frame = (dt, now) => { const e = TL.st.e; tlOn = true; const ty = Math.abs(e - 4) < .004 ? NOW : TL.year ? TL.year() : GY.year(e); if (typeof CITYNEAR !== 'undefined' && CITYNEAR.setYear) CITYNEAR.setYear(ty); if (e > 3.55) apply(ty); f(dt, now) } }
  setInterval(() => { if (tlOn && !TL.on) { tlOn = false; apply(st.want); sync() } }, 200);
  setInterval(() => { if (st.Y === null || TL.on && TL.st.tw || !cell || document.hidden) return; if (st.Y < NOW - .05 && YROLD.set(st.Y)) markShadow(true, true); if (scan()) { for (const b of list) { if (!b.on) b.dirty = true; if (!b.oldOn) b.oldDirty = true } apply(st.Y) } }, 2500);
  { const a = JN.d8.apply; JN.d8.apply = () => { a(); if (st.Y !== null) apply(st.Y) }; for (const id of ['v-d8', 'v-jn']) $(id).addEventListener('click', () => { if (st.Y !== null) apply(st.Y) }) }
  const q = SHARE.q, qy = q ? (q.get('yr') || '').replace(/r$/, () => { st.real = true; return '' }) : '', y0 = q ? qy === 'n' ? NOW : +qy >= MIN && +qy <= MAX ? +qy : null : NOW; st.want = y0; sync(); setTimeout(async () => { await LOADP.step('@js/years.js'); try { if (y0 !== null) { apply(st.want); sync() } } finally { if (typeof loadDone === 'function') loadDone() } }, 0);
  const code = () => st.want === null ? '' : (Math.abs(st.want - NOW) < .05 ? 'n' : String(st.want)) + (st.real ? 'r' : '');
  return { st, list, NOW, MIN, MAX, set, apply, open, want, code, stage, back: () => apply(st.want) };
})();
