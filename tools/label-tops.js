/* 產生 data/labtops.js：時間軸地標標籤的引線要點到哪裡（Sean 2026/12/31 轉 Muse：「只剩標籤引線沒連到建築」）
   逐年量每個地標範圍（LM 的 box）裡實際看得到的最高處，房子還在蓋、受損、改建時引線會跟著換高度。
   改了歷史建築的高度或位置後要重跑：開 8123 測試伺服器，NODE_PATH=$(npm root -g) THREE_DIR=<three@0.128.0 資料夾> node tools/label-tops.js
   只看不寫：加 --dry。實例化的樹、街屋不算 */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), N = (process.env.THREE_DIR || '/tmp/npm/node_modules/three') + '/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 300, height: 400 } });
  p.on('pageerror', e => { console.log('PAGEERR', e.message); process.exitCode = 1 });
  for (const [g, f] of [['three.min.js', 'build/three.min.js'], ['OrbitControls.js', 'examples/js/controls/OrbitControls.js'], ['RoundedBoxGeometry.js', 'examples/js/geometries/RoundedBoxGeometry.js'], ['RoomEnvironment.js', 'examples/js/environments/RoomEnvironment.js']]) await p.route('**/' + g + '*', r => r.fulfill({ path: N + f, contentType: 'text/javascript' }));
  await p.route(/fonts\.g/, r => r.abort()); await p.addInitScript(() => localStorage.setItem('qiaolian-a2hs', '1'));
  await p.goto('http://localhost:' + (process.env.PORT || 8123) + '/', { timeout: 90000 }); await p.waitForFunction(() => !document.getElementById('load'), null, { timeout: 120000 });
  await p.evaluate(async () => { await TL.enter({ place: 'gy' }) });
  const out = await p.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), res = {}, EY = (N2, y) => N2.e(y);
    const L = []; for (const [k, G] of [['gy', GY], ['fc', FC]]) for (const l of G.LM) { const bx = l.box || [l.at[0], l.at[2], 16, 16, l.at[1]], hw = Math.max(3, bx[2] / 2, Math.abs(bx[0] - l.at[0]) + 4), hd = Math.max(3, bx[3] / 2, Math.abs(bx[1] - l.at[2]) + 4), ax = l.at[0] - bx[0], az = l.at[2] - bx[1]; L.push({ k, G, l, cx: bx[0] + G.OX, cz: bx[1] + G.OZ, hw, hd, ax, az, T: [], N: [] }) }
    /* 地標範圍裡的取樣點：中心附近密、外圍疏 */
    for (const q of L) { q.P = []; const st = Math.max(1, Math.min(3, Math.min(q.hw, q.hd) / 6)); for (let x = -q.hw; x <= q.hw + .01; x += st) for (let z = -q.hd; z <= q.hd + .01; z += st) q.P.push([q.cx + x + .013, q.cz + z + .017, Math.hypot(x - q.ax, z - q.az)]); for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) q.P.push([q.cx + q.ax + x + .013, q.cz + q.az + z + .017, Math.hypot(x, z)]) }
    /* 一個網格落在各地標範圍裡的三角形 */
    const box = new T.Box3(), v = new T.Vector3(), scan = (o, Q, fn) => { const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (!isNaN(g.boundingBox.min.x)) { box.copy(g.boundingBox).applyMatrix4(o.matrixWorld); Q = Q.filter(q => box.max.x >= q.cx - q.hw && box.min.x <= q.cx + q.hw && box.max.z >= q.cz - q.hd && box.min.z <= q.cz + q.hd) } if (!Q.length) return; const P = g.attributes.position, I = g.index, n = I ? I.count : P.count, W = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z }
      for (let i = 0; i < n; i += 3) { const a = (I ? I.getX(i) : i) * 3, c = (I ? I.getX(i + 1) : i + 1) * 3, d = (I ? I.getX(i + 2) : i + 2) * 3; for (const q of Q) { const x0 = q.cx - q.hw, x1 = q.cx + q.hw, z0 = q.cz - q.hd, z1 = q.cz + q.hd; if (W[a] < x0 && W[c] < x0 && W[d] < x0 || W[a] > x1 && W[c] > x1 && W[d] > x1 || W[a + 2] < z0 && W[c + 2] < z0 && W[d + 2] < z0 || W[a + 2] > z1 && W[c + 2] > z1 && W[d + 2] > z1) continue; fn(q, [W[a], W[c], W[d]], [W[a + 2], W[c + 2], W[d + 2]], [W[a + 1], W[c + 1], W[d + 1]], a / 3) } } };
    const at = (P, X, Z, Y, fn) => { const x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), D = (Z[1] - Z[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Z[0] - Z[2]); if (Math.abs(D) < 1e-6) return; P.forEach(([x, z], j) => { if (x < x0 || x > x1 || z < z0 || z > z1) return; const u = ((Z[1] - Z[2]) * (x - X[2]) + (X[2] - X[1]) * (z - Z[2])) / D, w = ((Z[2] - Z[0]) * (x - X[2]) + (X[0] - X[2]) * (z - Z[2])) / D; if (u < 0 || w < 0 || u + w > 1) return; const y = u * Y[0] + w * Y[1] + (1 - u - w) * Y[2]; if (y > .8) fn(j, y) }) };
    /* 今天：主頁的房子也算，直接打點 */
    for (const k of ['gy', 'fc']) { if (TL.place !== k) TL.swap(k, true); TL.st.tw = null; TL.st.e = 4; await wait(2500); S.updateMatrixWorld(true); const M = []; S.traverseVisible(o => { if (o.isMesh && !o.isInstancedMesh && o.geometry.attributes.position && !/land|sky|water|river/i.test(o.name || '')) M.push(o) });
      const Q = L.filter(q => q.k === k); for (const o of M) { const E = o.geometry.attributes.aE; scan(o, Q, (q, X, Z, Y, a) => { const b = E ? E.getY(a) : 9; if (b - (b > 60 ? 80 : b > 20 ? 40 : 0) > 3.99) q.N.push([X, Z, Y]) }) }   /* 今天已經不在的（例：西本願寺燒掉的本堂）不算 */ }
    window.requestAnimationFrame = () => 1;
    /* 年代刻度照它自己的場景（GY 或 FC）；兩個場景可能互相包含，所以每個網格只算一次 */
    const seen = new Set(), nOf = o => { for (let q = o; q; q = q.parent) if (q.userData.N === GY || q.userData.N === FC) return q.userData.N; return null };
    for (const G of [GY, FC]) { G.H.updateMatrixWorld(true); G.H.traverse(o => { if (seen.has(o) || !o.isMesh || o.isInstancedMesh || !o.geometry.attributes.aE || /land|ground|sky|water|river/i.test(o.name || '')) return; seen.add(o); const E = o.geometry.attributes.aE, g = nOf(o) || G; scan(o, L, (q, X, Z, Y, a) => q.T.push([X, Z, Y, E.getX(a), E.getY(a), g])) }) }
    for (const q of L) {
      q.C = q.P.map(() => []); for (const [X, Z, Y, a, b2, G] of q.T) { const ss = b2 > 60, fs = !ss && b2 > 20, ye = b2 - (ss ? 80 : fs ? 40 : 0); at(q.P, X, Z, Y, (j, y) => q.C[j].push([y, ss || fs ? a - .001 : a - .14, ss ? ye + .001 : fs ? ye + .006 : ye + .1, G])) } for (const c of q.C) c.sort((a, b) => b[0] - a[0]);
      const now = q.P.map(() => 0); for (const [X, Z, Y] of q.N) at(q.P, X, Z, Y, (j, y) => { if (y > now[j]) now[j] = y });
      /* 挑點：靠近原本標籤位置 6 公尺內的最高處；中心是空的（天井、廣場）才往外找 */
      const pick = f => { let best = null; for (const R of [6, 14, 1e9]) { q.P.forEach((p, j) => { if (p[2] > R) return; const y = f(j); if (y > 1.2 && (!best || y > best[1] + .15 || y > best[1] - .15 && p[2] < best[3] - .5)) best = [p[0], y, p[1], p[2]] }); if (best && best[1] > 2) break } return best };
      const rows = [], r1 = x => Math.round(x * 10) / 10, G = q.G, y0 = q.l.E[0] < 0 ? 1700 : G.year(q.l.E[0]) - 1, y1 = Math.min(2016, q.l.E[1] >= 5 ? 2016 : G.year(q.l.E[1]) + 1); let last = null;
      for (let y = Math.floor(y0 * 4) / 4; y <= y1; y += .25) { const b3 = pick(j => { for (const [h, a, b2, N2] of q.C[j]) { const e = EY(N2, y); if (e >= a && e < b2) return h } return 0 }); if (!b3) continue; const w = [r1(b3[0] - G.OX), r1(b3[1]), r1(b3[2] - G.OZ)]; if (!last || Math.abs(w[1] - last[1]) > .6 || Math.hypot(w[0] - last[0], w[2] - last[2]) > 2) { rows.push([+y.toFixed(2), ...w]); last = w } }
      if (q.l.E[1] >= 3.9) { const b3 = pick(j => now[j]); if (b3) { const w = [r1(b3[0] - G.OX), r1(b3[1]), r1(b3[2] - G.OZ)]; if (!rows.length) rows.push([1700, ...w]); rows.push([2017, ...w]) } }
      if (rows.length) res[q.k + '|' + q.l.n] = { at: q.l.at, rows }
    } return res
  }); await b.close();
  const txt = '/* 由 tools/label-tops.js 產生，請勿手動修改。地標標籤引線的落點：地點|名稱 → [從哪一年起, x, 高, z] */\nconst LABTOP = {\n' + Object.entries(out).map(([k, o]) => '  ' + JSON.stringify(k) + ': ' + JSON.stringify(o.rows)).join(',\n') + '\n};\n';
  for (const [k, o] of Object.entries(out)) console.log(k, 'at', o.at.join(','), '→', o.rows.map(r => r.join('/')).join('  '));
  if (!process.argv.includes('--dry')) fs.writeFileSync(path.join(__dirname, '../data/labtops.js'), txt)
})();
