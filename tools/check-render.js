/* 上線前檢查：每個可搜尋的建案
   1. 頂樓有沒有蓋屋頂（從上往下打點，打不到屋頂就是空心）
      網頁預設顯示「今天」，沒開工的建案本來就沒有樓，所以先切到「全部完工」（YRS.set(null)）再查；
      施工中的建案另外在「今天」查一次：蓋到的那一層有沒有封頂
   2. 外觀與頂樓俯視有沒有雜點：和加倍取樣的畫面比，平整的面上不該有顏色不同的單點
   用法：在專案資料夾開 8123 測試伺服器後，NODE_PATH=$(npm root -g) THREE_DIR=<three@0.128.0 資料夾> node tools/check-render.js [第幾份/共幾份]
   ONLY=建案名,高度 只看一棟；DUMP=資料夾 另存圖，雜點位置寫在同名 .json
   雜點超過 LIMIT（預設 600，修好前最多的一棟有 18 萬點）或屋頂有洞（超過 2 點）時結束碼是 1 */
const { chromium } = require('playwright'), N = (process.env.THREE_DIR || '/tmp/npm/node_modules/three') + '/', [PART, PARTS] = (process.argv[2] || '0/1').split('/').map(Number), LIMIT = +(process.env.LIMIT || 600), ONLY = process.env.ONLY || '', DUMP = process.env.DUMP || '';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 300, height: 400 } });
  p.on('pageerror', e => { console.log('PAGEERR', e.message); process.exitCode = 1 });
  for (const [g, f] of [['three.min.js', 'build/three.min.js'], ['OrbitControls.js', 'examples/js/controls/OrbitControls.js'], ['RoundedBoxGeometry.js', 'examples/js/geometries/RoundedBoxGeometry.js'], ['RoomEnvironment.js', 'examples/js/environments/RoomEnvironment.js']]) await p.route('**/' + g, r => r.fulfill({ path: N + f }));
  await p.route(/fonts\.g/, r => r.abort()); await p.addInitScript(() => localStorage.setItem('qiaolian-a2hs', '1'));
  await p.goto('http://localhost:' + (process.env.PORT || 8123) + '/', { timeout: 90000 }); await p.waitForFunction(() => !document.getElementById('load'), null, { timeout: 120000 }); await p.waitForTimeout(800);
  /* 今天：施工中的建案，照年份功能蓋到的高度查頂面 */
  const now = await p.evaluate(({ PART, PARTS, ONLY }) => {
    const names = new Set(SWB.map(i => i.n)), only = ONLY.split(';').map(q => q.split(',')[0]), rc = new T.Raycaster(), dn = new T.Vector3(0, -1, 0), out = []; rc.layers.mask = -1; S.updateMatrixWorld(true);
    YRS.list.filter(b => names.has(b.n)).forEach((b, k) => {
      if (ONLY ? !only.includes(b.n) : k % PARTS !== PART) return; const [st, cap, sub] = YRS.stage(b, YRS.st.Y); if (st !== 1 || !(cap > 0)) return; let hole = 0, tot = 0; const top = Math.max(...b.H);
      b.P.forEach((f, i) => { const X = f.filter((_, j) => j % 2 === 0), Z = f.filter((_, j) => j % 2), g = JNF.scale(f, .85), x0 = Math.min(...X), z0 = Math.min(...Z), w = Math.max(...X) - x0, d = Math.max(...Z) - z0, min = sub === 'start' ? .1 : cap * b.H[i] / top * .7;
        for (let u = 1; u < 5; u++) for (let v = 1; v < 5; v++) { const x = x0 + w * u / 5 + .13, z = z0 + d * v / 5 + .17; if (!JNF.within(g, x, z)) continue; tot++; rc.set(new T.Vector3(x, 600, z), dn); const q = b.g && rc.intersectObject(b.g, true)[0]; if (!q || q.point.y < min) hole++ } });
      out.push({ n: b.n, cap: Math.round(cap), sub, hole, tot }) });
    YRS.set(null); return out
  }, { PART, PARTS, ONLY }); await p.waitForTimeout(1500);
  const res = await p.evaluate(({ PART, PARTS, ONLY, DUMP }) => {
    window.requestAnimationFrame = () => 1;
    const L = []; for (const i of SWB) { if (i.alt && i.alt.win) continue; for (const b of i.B || (i.f ? [[i.f, i.h]] : [])) if (Array.isArray(b[0]) && b[0].length > 5) L.push({ n: i.n, f: b[0], h: b[1], y0: i.y0 || 0 }) }
    const mine = L.filter((b, k) => k % PARTS === PART && (!ONLY || ONLY.split(';').includes(b.n + ',' + Math.round(b.h)))), W = 240, H = 320, D = 2, U = 2, k = new T.PerspectiveCamera(50, W / H, .3, 20000), cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
    k.layers.mask = cam.layers.mask; R.setSize(W, H, false);
    const lum = q => { R.setPixelRatio(q); R.setSize(W, H, false); R.render(S, k); cv.width = W * D; cv.height = H * D; g.imageSmoothingQuality = 'high'; g.drawImage(R.domElement, 0, 0, W * D, H * D); const d = g.getImageData(0, 0, W * D, H * D).data, o = new Float32Array(W * D * H * D); for (let i = 0; i < o.length; i++) o[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3; return o };
    const pics = [], dots = tag => { const a = lum(D), pa = DUMP && cv.toDataURL('image/png'), r = lum(D * U), w = W * D; let c = 0; const at = []; for (let y = 2; y < H * D - 2; y++) for (let x = 2; x < w - 2; x++) { const i = y * w + x; let lo = 999, hi = -1; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const q = r[i + v * w + u]; if (q < lo) lo = q; if (q > hi) hi = q } if (hi - lo < 9 && Math.min(Math.abs(a[i] - lo), Math.abs(a[i] - hi)) > 14) { c++; at.push(x, y) } } if (DUMP) pics.push([tag, pa, at]); return c };
    /* 屋頂：每棟打 16 個點，所有三角形只走一遍，記下每個點最高的面 */
    const C = 20, G = new Map(), v = [0, 1, 2].map(() => new T.Vector3());
    for (const b of mine) { b.P = []; const X = b.f.filter((_, i) => i % 2 === 0), Z = b.f.filter((_, i) => i % 2), g8 = JNF.scale(b.f, .85); for (let i = 1; i < 5; i++) for (let j = 1; j < 5; j++) { const x = Math.min(...X) + (Math.max(...X) - Math.min(...X)) * i / 5 + .13, z = Math.min(...Z) + (Math.max(...Z) - Math.min(...Z)) * j / 5 + .17; if (!JNF.within(g8, x, z)) continue; const q = [x, z, -99], c = Math.floor(x / C) + ',' + Math.floor(z / C); b.P.push(q); if (!G.has(c)) G.set(c, []); G.get(c).push(q) } }
    S.updateMatrixWorld(); S.traverseVisible(m => { const A = m.isMesh && !m.isInstancedMesh && m.geometry.attributes.position; if (!A || A.isInterleavedBufferAttribute) return; const ix = m.geometry.index, n = ix ? ix.count : A.count;
      for (let t = 0; t + 2 < n; t += 3) { v.forEach((q, e) => q.fromBufferAttribute(A, ix ? ix.getX(t + e) : t + e).applyMatrix4(m.matrixWorld)); const [a, b, c] = v, d = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z); if (Math.abs(d) < 1e-6) continue; const x0 = Math.min(a.x, b.x, c.x), x1 = Math.max(a.x, b.x, c.x), z0 = Math.min(a.z, b.z, c.z), z1 = Math.max(a.z, b.z, c.z); if (x1 - x0 > 800 || z1 - z0 > 800) continue;
        for (let i = Math.floor(x0 / C); i <= x1 / C; i++) for (let j = Math.floor(z0 / C); j <= z1 / C; j++) for (const q of G.get(i + ',' + j) || []) { const u = ((b.z - c.z) * (q[0] - c.x) + (c.x - b.x) * (q[1] - c.z)) / d, w = ((c.z - a.z) * (q[0] - c.x) + (a.x - c.x) * (q[1] - c.z)) / d; if (u >= 0 && w >= 0 && u + w <= 1) q[2] = Math.max(q[2], u * a.y + w * b.y + (1 - u - w) * c.y) } } });
    R.render(S, k); R.shadowMap.autoUpdate = false;
    return mine.map(b => {
      const [cx, cz] = JNF.cent(b.f), top = b.y0 + b.h, tot = b.P.length, hole = b.P.filter(q => q[2] < b.y0 + b.h * .7).length;
      const rr = Math.max(40, b.h * 1.5); k.position.set(cx + rr * .6, top + b.h * .3, cz - rr * .8); k.lookAt(cx, b.y0 + b.h * .6, cz); k.updateMatrixWorld(); const out = dots(b.n + Math.round(b.h) + '-out');
      k.position.set(cx + 2, top + 14, cz - 14); k.lookAt(cx, top, cz + 4); k.updateMatrixWorld(); return { n: b.n, h: Math.round(b.h), hole, tot, out, roof: dots(b.n + Math.round(b.h) + '-roof'), pics: pics.splice(0) }
    })
  }, { PART, PARTS, ONLY, DUMP });
  for (const r of res) for (const [t, u, at] of r.pics) { const f = require('path').join(DUMP, t); require('fs').writeFileSync(f + '.png', Buffer.from(u.split(',')[1], 'base64')); require('fs').writeFileSync(f + '.json', JSON.stringify(at)) }
  for (const r of res) { const bad = r.hole > 2 || r.out > LIMIT || r.roof > LIMIT; if (bad) process.exitCode = 1; console.log([bad ? '要修' : 'OK', r.n, r.h + ' m', '屋頂沒蓋 ' + r.hole + '/' + r.tot, '外觀雜點 ' + r.out, '頂樓雜點 ' + r.roof].join('｜')) }
  for (const r of now) { const bad = r.hole > 2; if (bad) process.exitCode = 1; console.log([bad ? '要修' : 'OK', '今天', r.n, r.sub === 'start' ? '剛開工' : '蓋到 ' + r.cap + ' m', '頂面沒封 ' + r.hole + '/' + r.tot].join('｜')) }
  console.log('共 ' + res.length + ' 棟');
  await b.close()
})();
