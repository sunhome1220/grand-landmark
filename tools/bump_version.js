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

// css／js／data 底下的程式和資料都算（新增檔案不用另外登記）。changelog 和 filever 由這支工具寫，不列入 HASH
const SELF = ['data/changelog.js', 'js/filever.js'];
const files = ['css', 'data', 'js'].flatMap(d => fs.readdirSync(path.join(dir, d)).filter(f => /\.(js|css)$/.test(f)).sort().map(f => `${d}/${f}`)).filter(f => !SELF.includes(f));

const indexPath = path.join(dir, 'index.html');
const taipeiIndex = path.join(dir, 'taipei', 'index.html');
const verPath = path.join(dir, 'version.js');
const normHtmlFn = s => s
  .replace(/\?v=[0-9a-f.-]+/g, '?v=VER')
  .replace(/const VERSION = '[^']+', NOTE = .*, box =/, "const VERSION = 'VER', NOTE = \"\", box =");
const rawHtml = fs.readFileSync(indexPath, 'utf8');
const rawTaipei = fs.existsSync(taipeiIndex) ? fs.readFileSync(taipeiIndex, 'utf8') : '';

// 換行不分 CRLF／LF，在 Windows 上跑結果也一樣（sw.js 核對指紋時也不計 \r）
const read = p => Buffer.from(fs.readFileSync(p, 'latin1').replace(/\r/g, ''), 'latin1');
const h = crypto.createHash('md5');
h.update(normHtmlFn(rawHtml));
if (rawTaipei) h.update(normHtmlFn(rawTaipei));
for (const rel of files) {
  const p = path.join(dir, rel);
  h.update(rel).update(read(p));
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

// 每個檔案各自的版本：內容沒變就沿用上次的，使用者更新時只需要下載有改的檔案
const fvPath = path.join(dir, 'js/filever.js');
const old = {};
if (fs.existsSync(fvPath)) for (const m of fs.readFileSync(fvPath, 'utf8').matchAll(/"([^"]+)": "([^"]+)"/g)) old[m[1]] = m[2];
const stamp = (rel, hash) => old[rel] && old[rel].endsWith('-' + hash) ? old[rel] : `${ver}-${hash}`;
const print = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 8);
const fv = {};
for (const rel of [...files, 'data/changelog.js']) fv[rel] = stamp(rel, print(read(path.join(dir, rel))));
const fvText = [
  '// 由 tools/bump_version.js 產生，請勿手動修改。每個檔案最後修改的版本號和內容指紋',
  `const SITE_VER = '${ver}';`,
  'const FILEV = {',
  Object.keys(fv).sort().map(k => `  "${k}": "${fv[k]}"`).join(',\n'),
  '};',
  '/* 之後才載入的檔案用這個取得網址 */',
  "const fileUrl = p => p + (FILEV[p] ? '?v=' + FILEV[p] : '');",
  '',
].join('\n');
fs.writeFileSync(fvPath, fvText, 'utf8');
fv['js/filever.js'] = `${ver}-${print(Buffer.from(fvText))}`;
const setVer = html => html.replace(/((?:css|data|js)\/[a-zA-Z0-9_.-]+)\?v=[0-9a-f.-]+/g, (m, p) => {
  if (!fv[p]) throw new Error('網頁引用了不存在的檔案：' + p);
  return `${p}?v=${fv[p]}`;
});

const updatedHtml = setVer(rawHtml)
  .replace(
    /const VERSION = '[^']+', NOTE = .*, box =/,
    `const VERSION = '${ver}', NOTE = ${JSON.stringify(note)}, box =`
  );
fs.writeFileSync(indexPath, updatedHtml, 'utf8');
// 同步更新獨立入口 taipei/index.html 的快取參數 ?v=... 與內嵌版號
if (rawTaipei) {
  const th = setVer(rawTaipei)
    .replace(
      /const VERSION = '[^']+', NOTE = .*, box =/,
      `const VERSION = '${ver}', NOTE = ${JSON.stringify(note)}, box =`
    );
  fs.writeFileSync(taipeiIndex, th, 'utf8');
}
console.log(`synced grand-landmark (${files.length + 1} files), VERSION ${ver}, HASH ${hash}`);
