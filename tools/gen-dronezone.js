/* 產生 data/dronezone.js：空拍機「訊號不好」的範圍（js/drone-zone.js）。量場景裡哪些地方真的有房子，新增一大片街區或地標後重跑。
   用法：先在 repo 開 python3 -m http.server 8123，再 node tools/gen-dronezone.js [http://localhost:8123/]。要能 require('playwright')；THREE_DIR＝three@0.128 的資料夾（不給就用網頁原本的 CDN） */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), URL0 = process.argv[2] || 'http://localhost:8123/', N = process.env.THREE_DIR, C = 250;
async function survey(his) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 320, height: 400 }, serviceWorkers: 'block' }); p.setDefaultTimeout(120000);
  if (N) for (const [g, f] of [['three.min.js', 'build/three.min.js'], ['OrbitControls.js', 'examples/js/controls/OrbitControls.js'], ['RoundedBoxGeometry.js', 'examples/js/geometries/RoundedBoxGeometry.js'], ['RoomEnvironment.js', 'examples/js/environments/RoomEnvironment.js']]) await p.route('**/' + g, r => r.fulfill({ path: path.join(N, f), contentType: 'text/javascript' }));
  await p.route(/fonts\.g/, r => r.abort()); await p.goto(URL0 + (his ? 'taipei/' : '')); await p.waitForFunction(() => !document.getElementById('load')); if (his) await p.waitForFunction(() => TL.on);
  const out = await p.evaluate(async ([his, C]) => {
    window.requestAnimationFrame = () => 0; await CITYNEAR.load(true); if (his) for (let i = 0; i < 100 && !GY.farM; i++) await new Promise(r => setTimeout(r, 200)); await new Promise(r => setTimeout(r, 2500));
    if (!his) await new Promise((y, n) => { const s = document.createElement('script'); s.src = 'data/danjiang.js'; s.onload = y; s.onerror = n; document.head.append(s) });
    const v = new T.Vector3(), m4 = new T.Matrix4(), M = {}, key = (x, z) => Math.floor(x / C) + ',' + Math.floor(z / C); let sc = his ? GY.H : S; sc.updateMatrixWorld(true);
    sc.traverse(o => {
      if (!o.isMesh || !o.geometry.attributes.position) return; if (!his) for (let q = o; q; q = q.parent) if (!q.visible) return;
      const L = {}, E = o.geometry.attributes.aE, add = (x, z, e) => { const k = key(x, z); (L[k] = L[k] || []).push(e) };   /* aE.x＝這棟在歷史時間軸出現的 e */
      if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); m4.premultiply(o.matrixWorld); v.setFromMatrixPosition(m4); add(v.x, v.z, E ? E.getX(i) : 0) }
      else { const a = o.geometry.attributes.position, s = Math.max(1, Math.floor(a.count / 60000)); for (let i = 0; i < a.count; i += s) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); const h = v.y - DRONE.gy(v.x, v.z); if (h > 3.5 && h < 400) add(v.x, v.z, 0) } }
      for (const k in L) if (L[k].length > 2) (M[k] = M[k] || []).push(...L[k])
    });
    if (!his) {
      const b = new DataView(Uint8Array.from(atob(DANJIANG.B), c => c.charCodeAt(0)).buffer), all = {}; for (let i = 0; i < b.byteLength; i += 8) { const k = key(b.getInt16(i, true), b.getInt16(i + 2, true)); all[k] = (all[k] || 0) + 1 } for (const k in all) if (all[k] > 2) M[k] = [0, 0, 0];
      const disc = (x, z, r) => { for (let i = -r; i <= r; i += C / 2) for (let j = -r; j <= r; j += C / 2) if (i * i + j * j <= r * r) M[key(x + i, z + j)] = [0, 0, 0] };
      disc(TK.c.x, TK.c.z, 900); for (const n of ['觀音山 硬漢嶺', '七星山', '大屯山', '面天山']) { const q = L.find(q => q.d && q.d.textContent.startsWith(n)); if (!q) throw Error('找不到 ' + n); disc(q.p.x, q.p.z, 600) }
    }
    const R = []; for (const k in M) { const l = M[k].sort((a, b) => a - b), [x, z] = k.split(',').map(Number); R.push([x, z, l[Math.min(5, l.length - 1)]]) } return R
  }, [his, C]);
  await b.close(); return out
}
/* 每格一個字：. 沒有，0–z＝年代座標 e × 10（歷史），3D 頁只有 0。先補掉四面都是房子的洞（河面、機場、大公園），再丟掉零星幾格 */
function pack(R, max) {
  const g = new Map(); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z, e] of R) { const l = Math.max(0, Math.ceil(e * 10 - 1e-6)); if (l > max) continue; g.set(x + ',' + z, l); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) }
  x0 -= 3; z0 -= 3; const W = x1 - x0 + 4, H = z1 - z0 + 4, A = Array.from({ length: H }, (_, j) => Array.from({ length: W }, (_, i) => g.has(i + x0 + ',' + (j + z0)) ? g.get(i + x0 + ',' + (j + z0)) : 99));
  const near = (B, i, j, r) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (B[j + a] && B[j + a][i + b]) return true; return false };
  const flood = (free, i, j, seen) => { const q = [[i, j]], c = []; seen[j][i] = 1; while (q.length) { const [a, b] = q.pop(); c.push([a, b]); for (const [u, w] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (free(u, w) && !seen[w][u]) { seen[w][u] = 1; q.push([u, w]) } } return c };
  const inb = (i, j) => i >= 0 && j >= 0 && i < W && j < H, zero = () => Array.from({ length: H }, () => new Uint8Array(W));
  for (let l = 0; l <= max; l++) {   /* 每個年代各補一次，補的格子從那一年起有訊號 */
    const D = A.map((r, j) => r.map((_, i) => near(A.map(r => r.map(c => c <= l)), i, j, 1))); if (l && !A.some(r => r.includes(l))) continue;
    const s = zero(); flood((i, j) => inb(i, j) && !D[j][i], 0, 0, s); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (A[j][i] > l && !D[j][i] && !s[j][i]) A[j][i] = l
  }
  const B = A.map(r => r.map(c => c < 99)), D = B.map((r, j) => r.map((_, i) => near(B, i, j, 1))), s = zero();
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (D[j][i] && !s[j][i]) { const c = flood((a, b) => inb(a, b) && D[b][a], i, j, s); if (c.filter(([a, b]) => B[b][a]).length < 12) for (const [a, b] of c) A[b][a] = 99 }
  return { x: x0, z: z0, m: A.map(r => r.map(c => c > max ? '.' : c.toString(36)).join('')) }
}
(async () => {
  const [a, b] = await Promise.all([survey(false), survey(true)]), t = pack(a, 0), h = pack(b, 35);
  fs.writeFileSync(path.join(__dirname, '../data/dronezone.js'), `/* 空拍機有訊號的範圍，由 tools/gen-dronezone.js 量場景產生，請勿手動修改。每格 ${C} m；x、z＝左上角是第幾格；. 沒有房子，0–z＝從年代座標 e × 10 起有（3D 頁都是 0） */\nconst DRONEZONE = ${JSON.stringify({ c: C, now: t, his: h }).replace(/"m":\[|","/g, s => s === '","' ? '",\n"' : '"m":[\n')};\n`);
  console.log(t.m.map((r, j) => String((t.z + j) / 4).padStart(6) + ' ' + r).join('\n')); console.log(h.m.map((r, j) => String((h.z + j) / 4).padStart(6) + ' ' + r).join('\n')); console.log(t.x, h.x, fs.statSync(path.join(__dirname, '../data/dronezone.js')).size)
})().catch(e => { console.error(String(e).slice(0, 600)); process.exit(1) });
