/* ---------- 一般房子依完工年出現（Sean 2026/12/28） ----------
   完工年在 data/years-old.js（約 60 KB），第一次看過去的年份才載入；看今天和未來用不到。
   遠處方塊：把那一格的縮放歸零，位置不動。實際輪廓的房子已合併成大網格：逐一看三角形落在哪個輪廓裡，還沒完工的沉到地面下。
   一般房子只在完工那年出現，不畫施工中。YROLD.set(年份)：null＝全部顯示；回傳畫面有沒有變。 */
const YROLD = (() => {
  const L = [], box = new Map(), cell = new Map(), seen = new WeakSet(), CL = 24; let ready = null, ok = false, cur = null, tS = -1e9, tY = null;
  const need = () => ready || (ready = new Promise((y, n) => { const s = document.createElement('script'); s.src = fileUrl('data/years-old.js'); s.onload = () => { init(); y() }; s.onerror = () => { ready = null; n(new Error('years-old')) }; document.head.appendChild(s) }));
  const inP = (f, x, z) => { let c = false; for (let i = 0, n = f.length, j = n - 2; i < n; j = i, i += 2)if (f[i + 1] > z !== f[j + 1] > z && x < (f[j] - f[i]) * (z - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) c = !c; return c };
  const near = (f, x, z) => { let m = 1e9; for (let i = 0, n = f.length, j = n - 2; i < n; j = i, i += 2) { const dx = f[i] - f[j], dz = f[i + 1] - f[j + 1], t = Math.max(0, Math.min(1, ((x - f[j]) * dx + (z - f[j + 1]) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - f[j] - t * dx, z - f[j + 1] - t * dz)) } return m };
  const reg = (e, f) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < f.length; i += 2) { a = Math.min(a, f[i]); c = Math.max(c, f[i]); b = Math.min(b, f[i + 1]); d = Math.max(d, f[i + 1]) } for (let i = Math.floor((a - 1) / CL); i <= (c + 1) / CL; i++)for (let j = Math.floor((b - 1) / CL); j <= (d + 1) / CL; j++) { const k = i * 4096 + j, q = cell.get(k); q ? q.push(e) : cell.set(k, [e]) } };
  /* 這一點在哪一棟裡；tol＝容許超出輪廓的距離 */
  const at = (x, z, tol) => { const q = cell.get(Math.floor(x / CL) * 4096 + Math.floor(z / CL)); if (q) for (const e of q) if (inP(e.f, x, z) || tol && near(e.f, x, z) < tol) return e; return null };
  function init() {
    const rd = (s, m) => { const v = new DataView(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), o = []; for (let i = 0; i < v.byteLength; i += 5) o.push([v.getInt16(i, true) / m, v.getInt16(i + 2, true) / m, 1990 + v.getUint8(i + 4) / 5]); return o }, by = new Map();
    for (const q of CITYDATA.N) { const [x, z] = JNF.cent(q.slice(2)), k = Math.floor(x / 80) * 4096 + Math.floor(z / 80); by.has(k) ? by.get(k).push(q) : by.set(k, [q]) }
    for (const [x, z, y] of rd(YRG.P, 8)) { let f = null; for (let i = -1; i < 2 && !f; i++)for (let j = -1; j < 2 && !f; j++)for (const q of by.get((Math.floor(x / 80) + i) * 4096 + Math.floor(z / 80) + j) || []) { const p = q.slice(2); if (inP(p, x, z)) { f = p; break } } if (!f) continue; const e = { y, f, v: [], m: [], on: true }; L.push(e); reg(e, f) }
    for (const [x, z, y] of rd(YRG.B, 1)) { const e = { y, v: [], m: [], on: true }; L.push(e); box.set(x + ',' + z, e) }
    L.sort((a, b) => a.y - b.y); ok = true
  }
  function scan() {
    const todo = []; S.traverse(o => { if (!seen.has(o) && (o.isMesh || o.isPoints)) { let a = o, k = !o.__yr; while (a && k) { if (a.name === 'gy-today' || a.name === 'fc-today' || a === JN.d8.old) k = false; a = a.parent } seen.add(o); if (k) todo.push(o) } }); if (!todo.length) return false; let hit = false;
    for (const o of todo) {
      const M = o.matrixWorld.elements, g = o.geometry, P = g && g.attributes.position; if (M[0] !== 1 || M[5] !== 1 || M[10] !== 1 || M[12] || M[13] || M[14] || !P || !P.array || P.isInterleavedBufferAttribute) continue; const A = P.array;
      if (o.isInstancedMesh) {
        const B = o.instanceMatrix.array, bx = g.type === 'BoxGeometry', n = B.length / 16, G = new Map(); for (let k = 0; k < n; k++) { const q = k * 16, x = B[q + 12], z = B[q + 14]; let e = bx && Number.isInteger(x) && Number.isInteger(z) && box.get(x + ',' + z); if (!e) { if (B[q + 13] < 2) continue; e = at(x, z, 0) } if (e) { let t = G.get(e); if (!t) G.set(e, t = []); t.push(k) } }
        for (const [e, ks] of G) { e.m.push({ o, ks }); if (!e.on) e.on = null; hit = true } continue
      }
      const wide = g.boundingSphere && g.boundingSphere.radius > 800, G = new Map(), I = g.index ? g.index.array : null, add = (e, i) => { let t = G.get(e); if (!t) G.set(e, t = []); t.push(i) };
      if (o.isPoints) { for (let i = 0; i < P.count; i++) { if (A[3 * i + 1] < 1) continue; const e = at(A[3 * i], A[3 * i + 2], .7); if (e) add(e, i) } }
      else for (let t = 0, n = I ? I.length : P.count; t + 3 <= n; t += 3) {
        const a = I ? I[t] : t, b = I ? I[t + 1] : t + 1, c = I ? I[t + 2] : t + 2; if (Math.max(A[3 * a + 1], A[3 * b + 1], A[3 * c + 1]) < 1.2) continue;
        let x = (A[3 * a] + A[3 * b] + A[3 * c]) / 3, z = (A[3 * a + 2] + A[3 * b + 2] + A[3 * c + 2]) / 3; if (!cell.has(Math.floor(x / CL) * 4096 + Math.floor(z / CL))) continue;
        /* 牆在輪廓線上，往屋裡退 12 cm 再判斷，才不會算到隔壁連棟的房子 */
        const N = g.attributes.normal; if (wide && N) { x -= N.array[3 * a] * .12; z -= N.array[3 * a + 2] * .12 } const e = at(x, z, wide ? 0 : .5); if (e) add(e, a), add(e, b), add(e, c)
      }
      for (const [e, s] of G) { const i = Uint32Array.from(new Set(s)).sort(); e.v.push({ P, i, y: Float32Array.from(i, k => A[3 * k + 1]) }); if (!e.on) e.on = null; hit = true }
    }
    return hit
  }
  function show(e, on, T0) {
    e.on = on; for (const q of e.v) { const A = q.P.array; for (let k = 0; k < q.i.length; k++) A[3 * q.i[k] + 1] = on ? q.y[k] : -60; let r = T0.get(q.P); if (!r) T0.set(q.P, r = [1e9, 0]); r[0] = Math.min(r[0], q.i[0]); r[1] = Math.max(r[1], q.i[q.i.length - 1] + 1) }
    for (const q of e.m) { const A = q.o.instanceMatrix; q.s = q.s || q.ks.map(k => A.array.slice(k * 16, k * 16 + 11)); q.ks.forEach((k, j) => { if (on) A.array.set(q.s[j], k * 16); else A.array.fill(0, k * 16, k * 16 + 11) }); A.needsUpdate = true }
  }
  function apply(Y) {
    if (!ok) return false; const t = performance.now(), late = t - tS > 1500; if (Y === tY && !late) return false; tY = Y; let ch = false; if (Y !== null && late) { scan(); tS = performance.now() }   /* 時間軸每一格都會呼叫，掃描隔 1.5 秒才做 */
    if (typeof WENHUA !== 'undefined' && WENHUA.year(Y)) ch = true;   /* 文化路二段舊大樓整棟收起來 */
    const T0 = new Map(); for (const e of L) { const on = Y === null || Y >= e.y; if (e.on !== on) { show(e, on, T0); ch = true } }
    for (const [P, [a, b]] of T0) { const r = P.updateRange; if (r.count > 0) { const z = Math.max(r.offset + r.count, 3 * b); r.offset = Math.min(r.offset, 3 * a); r.count = z - r.offset } else { r.offset = 3 * a; r.count = 3 * (b - a) } P.needsUpdate = true } return ch
  }
  /* done：資料載入後畫面有變時呼叫 */
  function set(Y, done) { cur = Y; if (Y === null) return apply(null); if (ok) return apply(Y); const P = ready ? null : LOADP.pill('老房子的年份載入中', ['data/years-old.js']); if (P) P.at('data/years-old.js'); need().then(() => { if (apply(cur) && done) done() }).catch(() => { }).then(() => P && P.done()); return false }
  /* 這一格（中心 x,z）或這個輪廓的完工年，沒有資料回傳 0；給歷史時間軸 js/gy-out.js 用 */
  const year = (x, z) => { const e = box.get(x + ',' + z); return e ? e.y : 0 }, yearN = q => { const [x, z] = JNF.cent(q.slice(2)), e = at(x, z, 0); return e ? e.y : 0 };
  return { set, L, need, year, yearN, get ready() { return ok } }
})();
