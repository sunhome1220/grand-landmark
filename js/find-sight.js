// 搜尋：高度格網、標籤遮擋、屋頂站位與走動、窗邊房間
(() => {
  const { st, D, cen, items } = FINDX;
  Object.assign(FINDX, { hidden, build, eye, spot, stroll, railOn, roomOn, hideOwn, showOwn });
  /* ---- 高度格網：15 m 一格，記最高的樓 ---- */
  const CS = 15, key = (x, z) => (Math.floor(x / CS) + 4096) * 8192 + Math.floor(z / CS) + 4096; FINDX.grid = null; let own = null; FINDX.box = [], FINDX.pol = [], FINDX.gk = '', FINDX.self = null;
  const put = (x, z, h, f) => { const k = key(x, z); if (h > (FINDX.grid.get(k) || 0)) { FINDX.grid.set(k, h); if (f) own.set(k, f); else own.delete(k) } };
  const gh = (x, z) => { const k = key(x, z); return FINDX.self && own.get(k) === FINDX.self ? 0 : FINDX.grid.get(k) };   /* self＝自己這棟，從窗戶往外看時不算遮擋 */
  /* ---- 標籤遮擋（Sean 2026/12/23：「後方標籤別穿透前方的建築」）：每棟的實際輪廓放進 60 m 格子，從鏡頭到標籤拉一條線，中間有樓就算擋住 ---- */
  const CL = 60; let cel = null, xyIn = false, stamp = 0; const reg = (e, a, b, c, d) => { for (let i = Math.floor(a / CL); i <= Math.floor(c / CL); i++) for (let j = Math.floor(b / CL); j <= Math.floor(d / CL); j++) { const k = i * 4096 + j, q = cel.get(k); if (q) q.push(e); else cel.set(k, [e]) } };
  const regR = (x, z, w, d, a, h) => { const R = Math.hypot(w, d) / 2; reg({ x, z, w: w / 2, d: d / 2, c: Math.cos(a), s: Math.sin(a), h, n: 0 }, x - R, z - R, x + R, z + R) };
  /* 水平線段 (ox,oz)→(px,pz) 進出這棟的位置（0–1），沒碰到回傳 null */
  const cross = (e, ox, oz, px, pz) => {
    let t0 = 0, t1 = 1; if (!e.f) { const X = ox - e.x, Z = oz - e.z, D = px - ox, E = pz - oz; for (const [o, d, r] of [[X * e.c + Z * e.s, D * e.c + E * e.s, e.w], [-X * e.s + Z * e.c, -D * e.s + E * e.c, e.d]]) { if (Math.abs(d) < 1e-9) { if (Math.abs(o) > r) return null; continue } let a = (-r - o) / d, b = (r - o) / d; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 >= t1) return null } return [t0, t1] }
    const f = e.f, dx = px - ox, dz = pz - oz; let a = 9, b = -9; for (let i = 0; i < f.length; i += 2) { const j = (i + 2) % f.length, ex = f[j] - f[i], ez = f[j + 1] - f[i + 1], q = dx * ez - dz * ex; if (Math.abs(q) < 1e-9) continue; const wx = f[i] - ox, wz = f[i + 1] - oz, t = (wx * ez - wz * ex) / q, u = (wx * dz - wz * dx) / q; if (u < 0 || u > 1 || t < 0 || t > 1) continue; a = Math.min(a, t); b = Math.max(b, t) } return b < a ? null : a === b ? inP(f, ox, oz) ? [0, a] : [a, 1] : [a, b]
  };
  /* end：終點前多少公尺內的樓不算（標籤自己那棟） */
  function hidden(ox, oy, oz, px, py, pz, end, own) {
    const has = (e, x, z) => { if (e.f) return inP(e.f, x, z); const X = x - e.x, Z = z - e.z; return Math.abs(X * e.c + Z * e.s) <= e.w && Math.abs(-X * e.s + Z * e.c) <= e.d };
    build(); if (!xyIn && typeof CITYXY !== 'undefined') { xyIn = true; const b = atob(CITYXY.B), v = new DataView(Uint8Array.from(b, c => c.charCodeAt(0)).buffer); for (let i = 0; i < b.length; i += 8) regR(v.getInt16(i, true), v.getInt16(i + 2, true), v.getUint8(i + 4), v.getUint8(i + 5), v.getUint8(i + 6) * Math.PI / 180, v.getUint8(i + 7)) }
    const dx = px - ox, dz = pz - oz, dy = py - oy, L = Math.hypot(dx, dz); if (L < 1) return false; stamp++; let T1 = Math.min(1 - end / L, 14000 / L), T0 = 0; if (dy > 0) T1 = Math.min(T1, (300 - oy) / dy); else if (dy < 0) T0 = Math.max(0, (300 - oy) / dy); if (T1 <= T0) return false;
    let x = ox + dx * T0, z = oz + dz * T0, i = Math.floor(x / CL), j = Math.floor(z / CL); const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ax = Math.abs(CL / (dx || 1e-9)), az = Math.abs(CL / (dz || 1e-9)); let tx = T0 + ((dx > 0 ? (i + 1) * CL - x : x - i * CL)) / Math.abs(dx || 1e-9), tz = T0 + ((dz > 0 ? (j + 1) * CL - z : z - j * CL)) / Math.abs(dz || 1e-9), t = T0;
    while (t < T1) { const q = cel.get(i * 4096 + j); if (q) for (const e of q) { if (e.n === stamp) continue; e.n = stamp; const c = cross(e, ox, oz, px, pz); if (!c || c[0] > T1 || c[0] <= 0 && oy < e.h + 4) continue;   /* 人就在這棟裡面或屋頂上時不算 */ if (Math.min(oy + dy * c[0], oy + dy * Math.min(c[1], T1)) < e.h - .5 && !(own && has(e, own.x, own.z))) return true } if (tx < tz) { t = tx; tx += ax; i += sx } else { t = tz; tz += az; j += sz } } return false
  }
  const inP = (f, x, z) => { let r = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if (f[i + 1] > z !== f[j + 1] > z && x < (f[j] - f[i]) * (z - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) r = !r; return r };
  const poly = (f, h) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const q = []; for (let i = 0; i < f.length; i += 2) { a = Math.min(a, f[i]); c = Math.max(c, f[i]); b = Math.min(b, f[i + 1]); d = Math.max(d, f[i + 1]); q.push([f[i], f[i + 1]]); put(f[i], f[i + 1], h, f) } FINDX.pol.push([(a + c) / 2, (b + d) / 2, Math.hypot(c - a, d - b) / 2, f, h]); reg({ f, h, n: 0 }, a, b, c, d); for (let x = a + 3; x < c; x += 7) for (let z = b + 3; z < d; z += 7) if (inPoly(x, z, q)) put(x, z, h, f) };
  const rect = (x, z, w, d, a, h) => { if (Math.abs(x) < 2800 && Math.abs(z) < 2800) FINDX.box.push([x, z, w, d, a, h]); regR(x, z, w, d, a, h); const c = Math.cos(a), s = Math.sin(a), n = Math.ceil(w / 12), m = Math.ceil(d / 12); for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = (i / n - .5) * w, v = (j / m - .5) * d; put(x + u * c - v * s, z + u * s + v * c, h) } };
  function build() {
    const k = [JN.todo.visible, JN.d8.solid.visible].join(); if (FINDX.grid && FINDX.gk === k) return; FINDX.gk = k; FINDX.grid = new Map(); own = new Map(); FINDX.box = []; FINDX.pol = []; cel = new Map(); xyIn = false;
    CITYDATA.N.forEach(q => poly(q.slice(2), q[0])); CITYDATA.F.forEach(q => rect(q[0], q[1], q[2], q[3], q[4] * Math.PI / 180, q[5]));
    const b = atob(CITYFAR.B), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const v = new DataView(u.buffer); for (let i = 0; i < u.length; i += 8) rect(v.getInt16(i, true), v.getInt16(i + 2, true), u[i + 4], u[i + 5], u[i + 6] * Math.PI / 180, u[i + 7]);
    const todo = s => s !== '已完工'; D.B.forEach(q => { const p = D.P[q[0]]; if (p[1] === '規劃中' ? JN.plan.visible : JN.todo.visible || !todo(p[1])) poly(q[3], q[1] + (/^帝景8號/.test(p[0]) ? 9 : 4)) });   /* 資料樓高不含屋突：帝景8 計畫書寫屋突 9 m，其他抓 4 m */
    items.forEach(i => { if (i.k !== 'p' && (JN.plan.visible || !/規劃/.test(i.s)) && !D.P.some(p => p[0] === i.n)) i.b.forEach(q => poly(q[0], q[1])) })
  }
  /* ---- 屋頂邊緣站位與視線 ---- */
  function eye(f, h, a) { const [cx, cz] = cen(f), dx = Math.sin(a), dz = -Math.cos(a); let t = 0; for (let i = 0; i < f.length; i += 2) { const j = (i + 2) % f.length, ex = f[j] - f[i], ez = f[j + 1] - f[i + 1], det = ex * dz - ez * dx; if (Math.abs(det) < 1e-6) continue; const wx = f[i] - cx, wz = f[i + 1] - cz, r = (ex * wz - ez * wx) / det, s = (dx * wz - dz * wx) / det; if (s >= -.001 && s <= 1.001 && r > t) t = r } t = Math.max(t * .6, t - 1.3); return [cx + dx * t, h + 1.65, cz + dz * t] }
  /* 自己這棟的三角形：從場景已合併的網格裡挑出來。near＝屋頂附近（算站位用）、all＝整棟（窗外視野時暫時收起） */
  const own3 = new Map();
  function mine(f, h) {
    const id = f[0] + ',' + f[1] + ',' + h; let o = own3.get(id); if (o && o.gk === FINDX.gk) return o; o = { gk: FINDX.gk, near: [], all: [] };
    const [cx, cz] = cen(f), q = [], v = new T.Vector3(), w = [0, 1, 2].map(() => new T.Vector3()); let R2 = 0; for (let i = 0; i < f.length; i += 2) { const x = f[i] - cx, z = f[i + 1] - cz, L = Math.hypot(x, z), k = (L + 2.5) / L; q.push([cx + x * k, cz + z * k]); R2 = Math.max(R2, L + 3) }
    S.traverseVisible(m => {
      if (!m.isMesh || m.isInstancedMesh || m.material === FINDX.glow || m.material === FINDX.beam || m === FINDX.rail || m === FINDX.room || !m.geometry.attributes.position) return; const g = m.geometry, P0 = g.attributes.position, ix = g.index; if (!g.boundingSphere) g.computeBoundingSphere();
      v.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld); if (Math.hypot(v.x - cx, v.z - cz) > g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis() + R2) return;
      const id3 = m.matrixWorld.equals(I4), n = ix ? ix.count : P0.count, A = P0.array, hitT = []; if (P0.isInterleavedBufferAttribute) return;
      for (let t = 0; t + 2 < n; t += 3) { const a = ix ? ix.getX(t) : t; let x = A[a * 3], z = A[a * 3 + 2]; if (!id3) { v.fromArray(A, a * 3).applyMatrix4(m.matrixWorld); x = v.x; z = v.z } if (Math.abs(x - cx) > R2 || Math.abs(z - cz) > R2) continue;
        let ok = true, top = -1e9; for (let k = 0; k < 3 && ok; k++) { w[k].fromArray(A, (ix ? ix.getX(t + k) : t + k) * 3); if (!id3) w[k].applyMatrix4(m.matrixWorld); top = Math.max(top, w[k].y); if (!inPoly(w[k].x, w[k].z, q)) ok = false } if (!ok || top < 1.2) continue;
        hitT.push(t); if (top > h - 60) o.near.push(w.map(p => p.clone())) }
      if (hitT.length) o.all.push([m, hitT])
    }); own3.set(id, o); return o
  }
  const I4 = new T.Matrix4(), ray = new T.Ray(), tmp = new T.Vector3();
  const cast = (o, x, y, z, dx, dy, dz) => { ray.origin.set(x, y, z); ray.direction.set(dx, dy, dz).normalize(); let d = 1e9; for (const t of o.near) if (ray.intersectTriangle(t[0], t[1], t[2], false, tmp)) d = Math.min(d, tmp.distanceTo(ray.origin)); return d };
  const deck = (o, x, z, h) => { const d = cast(o, x, h + .6, z, 0, -1, 0); return d < 14 ? h + .6 - d : h };   /* 腳下的屋頂面 */
  /* 實際站位：朝方位 a 的那幾側，沿屋頂邊緣內 1.3 m 找冠頂裝飾擋最少的地方 */
  function spot(i, f, h, a) {
    if (i === items[0]) return RFSPOT(i.x + Math.sin(a) * 4000, i.z - Math.cos(a) * 4000);
    const o = mine(f, h), dx = Math.sin(a), dz = -Math.cos(a), e0 = eye(f, h, a);
    if (i.k !== 'b') {   /* 地標輪廓只是概略方框：從中心往外找最外側的屋頂平面 */
      const [cx, cz] = cen(f); let r0 = 0, y0 = h, pv = -1e9; for (let r = 1; r < 70; r++) { const d = cast(o, cx + dx * r, h + 6, cz + dz * r, 0, -1, 0), y = h + 6 - d; if (d > 1e8 || y < h * .72) { if (r > 24 || r0) break; continue } if (Math.abs(y - pv) < .4 || !r0) { r0 = r; y0 = y } pv = y }
      let k = Math.max(r0 * .6, r0 - 1.3); const d = cast(o, cx + dx * k, y0 + 1.65, cz + dz * k, dx, 0, dz); if (d < 9) k += d + .5;   /* 四周是玻璃帷幕的樓：站在玻璃邊往外看 */
      return [cx + dx * k, y0 + 1.65, cz + dz * k]
    }
    const q = []; for (let k = 0; k < f.length; k += 2) q.push([f[k], f[k + 1]]); const C = [[e0[0], e0[2]]];
    for (const e of JNF.edges(f)) if (e.nx * dx + e.nz * dz > .45) { const n = Math.max(1, Math.min(7, Math.floor((e.L - 2.6) / 3))); for (let k = 0; k <= n; k++) { const t = 1.3 + (e.L - 2.6) * k / n; C.push([e.x0 + e.ux * t - e.nx * 1.3, e.z0 + e.uz * t - e.nz * 1.3]) } }
    let b = null; for (const [x, z] of C) { if (!inPoly(x, z, q)) continue; const y = deck(o, x, z, h) + 1.65; if (y < h - 3) continue; let s = Math.hypot(x - e0[0], z - e0[2]) * .015; for (let k = -3; k <= 3; k++) { const g = a + k * .13, d = cast(o, x, y, z, Math.sin(g), -.02, -Math.cos(g)); if (d < 70) s += k ? 1 : 2 } if (!b || s < b.s) b = { s, p: [x, y, z] } }
    return b ? b.p : e0
  }
  /* 在屋頂上走動（Sean 2026/12/23）：從現在的位置直線走向 p，遇到護欄、女兒牆、屋突或高低差就停在前面 */
  const roof = () => !!st.cur && /^(riv|city|mn|sr)$/.test(st.view) && !!st.rf;
  function stroll(p) {
    const [f, h, py] = st.rf, o = mine(f, h), y = cam.position.y, fy = y - 1.65, E = JNF.edges(f), q = [], c = cam.position.clone(); for (let k = 0; k < f.length; k += 2) q.push([f[k], f[k + 1]]);
    const near = (x, z) => { let b = null; for (const e of E) { const t = Math.min(e.L, Math.max(0, (x - e.x0) * e.ux + (z - e.z0) * e.uz)), d = Math.hypot(x - e.x0 - e.ux * t, z - e.z0 - e.uz * t); if (!b || d < b.d) b = { d, e } } return b }, r0 = Math.min(1.2, near(c.x, c.z).d - .02);
    const floor = (x, z) => { const g = fy + .6 - cast(o, x, fy + .6, z, 0, -1, 0); return py ? g < fy + .3 && (g > fy - .5 || g < -1e8) : Math.abs(g - fy) < .3 };
    for (let pass = 0; pass < 3; pass++) {
      let dx = p.x - c.x, dz = p.z - c.z, e = null; if (pass) { e = near(c.x, c.z).e; if (!py) break; const t = dx * e.ux + dz * e.uz; dx = e.ux * t; dz = e.uz * t } const D = Math.hypot(dx, dz); if (D < .2) break; const ux = dx / D, uz = dz / D;   /* 第二段起沿著最近的護欄滑過去 */
      let m = D, s = 0, edge = false; for (const k of [.55, 1.1, 1.6]) m = Math.min(m, cast(o, c.x, fy + k, c.z, ux, 0, uz) - .6);
      for (let k = .35; s < m; k += .35) { const t = Math.min(k, m), x = c.x + ux * t, z = c.z + uz * t; if (py && (!inPoly(x, z, q) || near(x, z).d < r0 - pass * .01)) { edge = true; break } if (!floor(x, z) || !py && !floor(x + ux, z + uz)) break; s = t }
      c.x += ux * s; c.z += uz * s; if (!edge) break
    }
    return c
  }
  /* 站在屋頂時腳邊的欄杆（高 1.15 m） */
  FINDX.rail = null, FINDX.room = null, FINDX.gone = null; const vcM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 }), rmM = new T.MeshBasicMaterial({ vertexColors: true });
  const drop = m => { if (m) { S.remove(m); m.geometry.dispose() } return null };
  function railOn(f, y) { const o = { pos: [], nor: [], col: [] }, c = JNF.col('#6d655a'), g = JNF.col('#c9c4ba'); JNF.edges(f).forEach(e => { const x = e.mx - e.nx * .5, z = e.mz - e.nz * .5; JNF.obox(o, x, y + .16, z, e.ux, e.uz, e.L - .9, .32, .22, g); for (const q of [1.15, .74]) JNF.obox(o, x, y + q, z, e.ux, e.uz, e.L - .9, .06, .06, c); const n = Math.max(1, Math.round((e.L - 1) / 1.5)); for (let k = 0; k <= n; k++) { const t = .5 + (e.L - 1) * k / n; JNF.obox(o, e.x0 + e.ux * t - e.nx * .5, y + .6, e.z0 + e.uz * t - e.nz * .5, e.ux, e.uz, .05, 1.1, .05, c) } }); FINDX.rail = new T.Mesh(JN.mk(o.pos, o.nor, null, o.col), vcM); S.add(FINDX.rail) }
  /* 窗外視野：人站在室內、離窗 1.8 m。整棟外牆先收起，換成一間簡單的房間（窗寬 3.4 m、窗台 0.8 m，示意） */
  function roomOn(x, y, z, a) { FINDX.room = drop(FINDX.room); const o = { pos: [], nor: [], col: [] }, nx = Math.sin(a), nz = -Math.cos(a), ux = -nz, uz = nx, c = JNF.col, W1 = c('#d9d5cc'), W2 = c('#c6c1b6'), F1 = c('#a98d6c'), K = c('#3a3d41'), bx = (u, v, w, L, H, Dp, col) => JNF.obox(o, x + ux * u + nx * w, y + v, z + uz * u + nz * w, ux, uz, L, H, Dp, col);
    bx(0, -.1, -1.9, 4.8, .2, 4, F1); bx(0, 2.8, -1.9, 4.8, .2, 4, c('#e4e1da')); for (const s of [-1, 1]) { bx(s * 2.3, 1.35, -1.9, .2, 2.7, 4, W2); bx(s * 1.95, 1.35, 0, .5, 2.7, .2, W1); bx(s * 1.68, 1.62, 0, .06, 1.7, .1, K) } bx(0, 1.35, -3.9, 4.8, 2.7, .2, W2);
    bx(0, .4, 0, 4.4, .8, .2, W1); bx(0, 2.58, 0, 4.4, .25, .2, W1); bx(0, .81, -.06, 3.5, .05, .34, c('#efece5')); bx(0, .87, 0, 3.4, .07, .1, K); bx(0, 2.43, 0, 3.4, .07, .1, K); bx(-.55, 1.65, 0, .06, 1.55, .08, K);
    FINDX.room = new T.Mesh(JN.mk(o.pos, o.nor, null, o.col), rmM); rmM.color.setScalar(typeof night !== 'undefined' && night ? .3 : 1); S.add(FINDX.room) }
  function hideOwn(f, h) { if (FINDX.gone && FINDX.gone.f === f && FINDX.gone.gk === FINDX.gk) return; showOwn(); const o = mine(f, h); FINDX.gone = { f, gk: FINDX.gk, b: [] };
    for (const [m, ts] of o.all) { const g = m.geometry, a = g.index || g.attributes.position, A = a.array, n = g.index ? 1 : 3, old = new A.constructor(ts.length * 3 * n); ts.forEach((t, k) => { for (let j = 0; j < 3 * n; j++) old[k * 3 * n + j] = A[t * n + j]; for (let j = n; j < 3 * n; j++) A[t * n + j] = A[t * n + j % n] }); a.needsUpdate = true; FINDX.gone.b.push([a, ts, old, n]) } }
  function showOwn() { if (!FINDX.gone) return; for (const [a, ts, old, n] of FINDX.gone.b) { ts.forEach((t, k) => { for (let j = 0; j < 3 * n; j++) a.array[t * n + j] = old[k * 3 * n + j] }); a.needsUpdate = true } FINDX.gone = null }
  const indoor = () => { FINDX.rail = drop(FINDX.rail); FINDX.room = drop(FINDX.room); showOwn() };
  Object.assign(FINDX, { key, gh, roof, rmM, drop, indoor });
})();
