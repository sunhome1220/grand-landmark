#!/usr/bin/env node
/* 產生分享預覽小頁 s/<代碼>-<視角>.html（o 外觀、w 窗外、r 頂樓河景、c 頂樓市景、b 101 觀景台）與 404.html。
   LINE、Facebook 抓預覽時看不到網址 # 後面的內容，所以把建案名寫在各自的頁面裡，打開後帶著 # 轉回主頁。
   建案有增減或改名時重跑：先在專案根目錄開 python3 -m http.server 8123，再 NODE_PATH=$(npm root -g) node tools/gen-share.js [three 目錄] */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const dir = path.resolve(__dirname, '..'), out = path.join(dir, 's'), T = process.argv[2] || '/tmp/npm/node_modules/three', BASE = 'https://sunhome1220.github.io/grand-landmark/';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
/* 沒帶 # 時（有些軟體會切掉）用建案代碼打開同一種視角 */
const page = (f, title, desc, hash) => `<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="noindex">
<meta property="og:type" content="website"><meta property="og:site_name" content="板橋建案 3D 視野"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}s/${f}"><meta property="og:image" content="${BASE}icons/icon-512.png"><meta name="twitter:card" content="summary">
<script>location.replace('../'+(/^#[pv]=/.test(location.hash)?location.hash:'${hash}'))</script></head>
<body><a href="../${hash}">打開 ${esc(title)}</a></body></html>
`;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await (await b.newContext({ viewport: { width: 400, height: 300 }, serviceWorkers: 'block' })).newPage();
  for (const [g, f] of [['three.min.js', 'build/three.min.js'], ['OrbitControls.js', 'examples/js/controls/OrbitControls.js'], ['RoundedBoxGeometry.js', 'examples/js/geometries/RoundedBoxGeometry.js'], ['RoomEnvironment.js', 'examples/js/environments/RoomEnvironment.js']]) await p.route('**/' + g, r => r.fulfill({ path: path.join(T, f) }));
  await p.route(/fonts\.g/, r => r.abort()); await p.goto('http://localhost:8123/', { timeout: 60000 }); await p.waitForFunction(() => !document.getElementById('load') && window.__share, null, { timeout: 120000 });
  const L = await p.evaluate(async () => { try { await CITYNEAR.load() } catch (_) { } return FIND.dump() }); await b.close();
  if (new Set(L.map(i => i.c)).size !== L.length) throw new Error('代碼重複');
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out); let n = 0; const w = (i, v, t, d, h) => { const f = `${i.c}-${v}.html`; fs.writeFileSync(path.join(out, f), page(f, i.n + '｜' + t, d, `#v=bld&b=${i.c}&w=${h}`)); n++ };
  for (const i of L) {
    const info = [i.s, i.ob ? '高 508 m' : i.h ? `高約 ${i.h} m` : '', i.d].filter(Boolean).join('・');
    w(i, 'o', i.k === 'p' ? '3D 周邊' : '3D 外觀', [info, i.e.replace(/。$/, ''), i.g ? '外觀為示意' : '', '可旋轉、縮放'].filter(Boolean).join('・'), 'out'); if (i.k === 'p') continue;
    if (i.w) w(i, 'w', '窗外視野', `選樓層和朝向，看窗外被哪棟擋住、看得到哪些地標（3D 模擬）・${info}`, 'win');
    if (i.ob) { w(i, 'b', '觀景台視野', '站在 89F 室內、91F 戶外觀景台往外看（3D 模擬）', 'obs.91.0'); continue }
    w(i, 'r', '頂樓河景', `${i.r[1] ? `河面在${i.r[0]}邊，${['', '露出一小段', '看得到一段', '視野開闊'][i.r[1]]}` : '河面被周圍的樓擋住'}（3D 模擬）・${info}`, 'riv');
    w(i, 'c', '頂樓市景', `${i.t.length ? '看得到 ' + i.t.join('、') : '主要地標多被擋住'}（3D 模擬）・${info}`, 'city')
  }
  /* 還沒產生小頁的新建案：找不到時一樣轉回主頁 */
  fs.writeFileSync(path.join(dir, '404.html'), `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>板橋建案 3D 視野</title><script>location.replace('/grand-landmark/'+location.hash)</script></head><body><a href="/grand-landmark/">打開 3D 頁</a></body></html>\n`);
  console.log(`${L.length} 項，${n} 頁`)
})();
