#!/usr/bin/env node
// 更新 grand-landmark 的版本號（version.js）、快取參數（?v=...）與內嵌更新提示。
// 用法：node tools/bump_version.js [版本號] [更新說明]
// 或透過環境變數：NOTE="更新說明" bash tools/sync.sh [版本號]
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dir = path.resolve(__dirname, '..');
const now = new Date(Date.now() + 8 * 3600e3);
const pad = (n) => String(n).padStart(2, '0');
const defaultVer = `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())}.${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}`;

let ver = process.argv[2] || process.env.VER || defaultVer;
let note = process.argv[3] !== undefined ? process.argv[3] : (process.env.NOTE || '');

const files = [
  'css/style.css',
  'css/panels.css',
  'css/layout.css', 'css/parking.css', 'css/timeline.css', 'css/years.css', 'css/light101.css',
  'data/terrain.js',
  'data/peaks.js',
  'data/geo.js',
  'data/jiangcui.js',
  'data/floors.js',
  'data/city.js',
  'data/cityfar.js',
  'data/parks.js',
  'data/citywh.js', 'data/streetside.js', 'data/streetnames.js', 'data/streetnames-far.js',
  'data/citygq.js', 'data/cityzh.js',
  'data/citybq.js',
  'data/cityxy.js',
  'data/newbuild.js',
  'data/near1k.js',
  'data/nearroof.js',
  'data/jngreen.js',
  'data/futuretw.js',
  'js/core.js',
  'js/lens.js',
  'js/podium.js',
  'js/shops.js',
  'js/tower.js',
  'js/site.js',
  'js/facades.js', 'js/facades-park.js', 'data/facades-nb.js', 'js/facades-one.js', 'js/facades-nb.js',
  'js/tpelm.js',
  'js/nanhai.js', 'js/pier.js',
  'js/mvp.js', 'js/kangding.js', 'js/jingqi.js', 'js/zhonghe.js', 'js/dinghe.js', 'js/nanhaiduan.js', 'js/jzc-renew.js', 'js/wanhua-sty.js', 'js/wanhua-renew.js', 'js/wanhua-street.js', 'js/xiezhai.js', 'js/xie-future.js', 'js/xie-now.js', 'js/oldhouses.js', 'js/oldhouses-a.js', 'js/oldhouses-b.js', 'js/wanhua-towers.js', 'js/yijiazi.js', 'data/zushi-text.js', 'js/zushi-text.js', 'js/kangding-row.js', 'js/zushi-front.js', 'js/zushi.js', 'js/xining.js', 'js/dadaocheng.js', 'js/yuquan.js', 'js/infopark.js', 'js/zhmrt.js', 'js/streetside.js',
  'js/wenhua-towers.js', 'js/roofs.js',
  'js/surroundings.js',
  'js/xumu.js', 'js/bangka-park.js', 'js/cinepark.js', 'js/bangka-park-old.js', 'js/bangka-park-hist.js',
  'js/skyline.js',
  'js/terrain.js',
  'js/fireworks.js',
  'js/traffic.js',
  'js/southwest.js',
  'js/dijing8.js',
  'js/greenery.js',
  'js/campus.js',
  'js/cityfar.js',
  'js/parks.js',
  'js/cityxy.js',
  'js/futuretw.js',
  'js/oldtowers.js',
  'js/kitchenwin.js',
  'js/interior-plans.js',
  'js/interior-mep.js',
  'js/interior-core.js',
  'js/interior-furniture.js',
  'js/interior-fixtures.js',
  'js/interior-storage.js',
  'js/interior-doors.js',
  'js/interior-lobby.js',
  'js/interior-build.js',
  'js/daylight.js',
  'js/vent.js',
  'js/airflow-base.js',
  'js/airflow-field.js',
  'js/airflow-cook.js',
  'js/airflow-smoke.js',
  'js/airflow-legend.js',
  'js/airflow.js',
  'js/labels.js', 'js/streetnames.js',
  'js/views.js',
  'js/panels.js',
  'js/lighting.js',
  'js/hq.js',
  'js/install.js',
  'js/stage.js',
  'js/walk.js',
  'js/airflow-ui.js',
  'js/parking-plan.js', 'js/parking-vehicles.js', 'js/parking-model.js', 'js/parking.js', 'data/dates.js', 'data/years-old.js', 'data/cityyr.js', 'js/guiyang-gates.js', 'js/gy-out.js', 'js/gy-land.js', 'js/fc-west.js', 'js/fc-north.js', 'js/fc-gatehouse.js', 'js/fc-ximen.js', 'js/fc-zhongshan.js', 'data/fcnorth.js', 'data/qingland.js', 'js/years-old.js', 'js/years.js', 'js/fc-place.js', 'js/timeline.js', 'js/gy-core.js', 'js/gy-stages.js', 'js/gy-temple.js', 'js/gy-town.js', 'js/gy-xie.js', 'js/gy-oldhouses.js', 'js/gy-river.js', 'js/gy-today.js', 'js/gy-light.js', 'data/canals.js', 'js/canals.js', 'js/mp4-muxer.js', 'js/director.js', 'js/timeline-rec.js', 'js/timeline-out.js', 'js/timeline-fly.js', 'js/timeline-shot.js', 'js/timeline-fw.js', 'data/shots.js', 'data/cityfc.js', 'js/fc-core.js', 'js/fc-skin.js', 'js/fc-town.js', 'js/fc-life.js', 'js/fc-today.js', 'js/fc-rec.js', 'js/fc-1945.js', 'js/gy-lungshan.js', 'js/timeline-evt.js',
  'js/refresh.js',
  'js/app.js',
  'js/sunset.js',
  'js/moon.js',
  'js/clouds.js',
  'js/myhome.js',
  'js/skycalc.js',
  'js/phototime.js',
  'js/find-items.js',
  'js/find-sight.js',
  'js/find-view.js',
  'js/find.js', 'js/history-find.js',
  'js/share-boot.js',
  'js/river-streaks.js', 'js/river.js', 'js/light101.js', 'js/caption.js', 'js/share.js', 'js/back.js', 'js/drone.js', 'css/drone.css',
  'js/amenity.js',
  'js/history-stub.js',
  'js/history-app.js',
  'js/changelog.js',
];

const indexPath = path.join(dir, 'index.html');
const taipeiIndex = path.join(dir, 'taipei', 'index.html');
const verPath = path.join(dir, 'version.js');
const normHtmlFn = s => s
  .replace(/\?v=[0-9.-]+/g, '?v=VER')
  .replace(/const VERSION = '[^']+', NOTE = .*, box =/, "const VERSION = 'VER', NOTE = \"\", box =");
const rawHtml = fs.readFileSync(indexPath, 'utf8');
const rawTaipei = fs.existsSync(taipeiIndex) ? fs.readFileSync(taipeiIndex, 'utf8') : '';

const h = crypto.createHash('md5');
h.update(normHtmlFn(rawHtml));
if (rawTaipei) h.update(normHtmlFn(rawTaipei));
for (const rel of files) {
  const p = path.join(dir, rel);
  if (fs.existsSync(p)) h.update(fs.readFileSync(p));
}
const hash = h.digest('hex').slice(0, 8);

if (fs.existsSync(verPath) && !process.env.FORCE_BUMP) {
  const prev = fs.readFileSync(verPath, 'utf8');
  if (prev.includes(`HASH = '${hash}'`)) {
    const mv = prev.match(/const VERSION = '([^']+)'/);
    const mn = prev.match(/^const NOTE = (.*);$/m);
    if (mv) ver = mv[1];
    if (mn && !note) note = JSON.parse(mn[1]);
  }
}

const verContent = [
  '// 由 tools/sync.sh（tools/bump_version.js）產生，請勿手動修改',
  `const VERSION = '${ver}';`,
  `const HASH = '${hash}';`,
  `const NOTE = ${JSON.stringify(note)};`,
  '',
].join('\n');
fs.writeFileSync(verPath, verContent, 'utf8');

// 更新紀錄：把這次的 NOTE 加到 data/changelog.js 最前面（說明沒變＝同一次發布重跑，只更新版本號）
// 不列入 files，避免自己改自己造成 HASH 每次都不同
const logPath = path.join(dir, 'data/changelog.js');
if (note && fs.existsSync(logPath)) {
  const src = fs.readFileSync(logPath, 'utf8');
  const head = src.includes('const CHANGELOG = [\r\n') ? 'const CHANGELOG = [\r\n' : 'const CHANGELOG = [\n';
  const eol = head.endsWith('\r\n') ? '\r\n' : '\n';
  const at = src.indexOf(head) + head.length;
  if (at < head.length) throw new Error('data/changelog.js 找不到 CHANGELOG 開頭');
  const end = src.indexOf('\n', at);
  const top = JSON.parse(src.slice(at, end).trim().replace(/,$/, ''));
  const line = `  ${JSON.stringify({ v: ver, t: note })},`;
  const rest = top.t === note || top.v === ver ? src.slice(end) : eol + src.slice(at);
  fs.writeFileSync(logPath, src.slice(0, at) + line + rest, 'utf8');
}

const updatedHtml = rawHtml
  .replace(/((?:css|data|js)\/[a-zA-Z0-9_.-]+)\?v=[0-9.-]+/g, `$1?v=${ver}`)
  .replace(
    /const VERSION = '[^']+', NOTE = .*, box =/,
    `const VERSION = '${ver}', NOTE = ${JSON.stringify(note)}, box =`
  );
fs.writeFileSync(indexPath, updatedHtml, 'utf8');
// 同步更新獨立入口 taipei/index.html 的快取參數 ?v=... 與內嵌版號
if (rawTaipei) {
  const th = rawTaipei
    .replace(/((?:css|data|js)\/[a-zA-Z0-9_.-]+)\?v=[0-9.-]+/g, `$1?v=${ver}`)
    .replace(
      /const VERSION = '[^']+', NOTE = .*, box =/,
      `const VERSION = '${ver}', NOTE = ${JSON.stringify(note)}, box =`
    );
  fs.writeFileSync(taipeiIndex, th, 'utf8');
}
console.log(`synced grand-landmark (${files.length + 1} files), VERSION ${ver}, HASH ${hash}`);
