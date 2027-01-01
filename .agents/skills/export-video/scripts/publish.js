#!/usr/bin/env node
/* 把算好的影片放到 videos 分支並印出下載連結（只新增檔案，不動 main 和目前的工作目錄）。
   用法：node .agents/skills/export-video/scripts/publish.js <主題資料夾> <影片…> [--replace] */
'use strict';
const { execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const BRANCH = 'videos', MAX = 100 * 1024 * 1024;
const argv = process.argv.slice(2), replace = argv.includes('--replace'), [folder, ...files] = argv.filter(a => a !== '--replace');
const die = m => { console.error('❌ ' + m); process.exit(1) };
const OK = /^[a-z0-9][a-z0-9._-]*$/i;

if (!folder || !files.length) die('用法：publish.js <主題資料夾> <影片…> [--replace]');
if (!OK.test(folder)) die(`資料夾「${folder}」請用英文、數字和連字號`);
for (const f of files) {
  if (!fs.existsSync(f)) die(`找不到 ${f}`);
  if (!/\.mp4$/i.test(f) || !OK.test(path.basename(f))) die(`${path.basename(f)}：檔名請用英文、數字和連字號，副檔名 .mp4`);
  const n = fs.statSync(f).size;
  if (!n) die(`${f} 是空檔`);
  if (n >= MAX) die(`${f} 有 ${(n / 1048576).toFixed(1)} MB，超過 GitHub 單檔 100 MB 上限，請分段或重新壓縮`);
}
if (new Set(files.map(f => path.basename(f))).size !== files.length) die('有兩支影片同名');

const git = (args, cwd) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
const url = git(['remote', 'get-url', 'origin'], __dirname);
const slug = (url.match(/([^/:]+\/[^/]+?)(?:\.git)?\/?$/) || [])[1] || die(`看不懂 origin 網址：${url}`);

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gl-videos-')), dir = path.join(tmp, 'v');
  try {
    /* 只抓目錄，不下載已有的影片 */
    git(['clone', '-q', '--depth', '1', '--filter=blob:none', '--sparse', '--branch', BRANCH, url, dir]);
    for (const k of ['user.name', 'user.email']) { let v = ''; try { v = git(['config', k], __dirname) } catch (_) { } if (v) git(['config', k, v], dir) }
    const have = new Set(git(['ls-tree', '-r', '--name-only', 'HEAD'], dir).split('\n')), paths = files.map(f => `${folder}/${path.basename(f)}`);
    const dup = paths.filter(p => have.has(p));
    if (dup.length && !replace) throw new Error(`已經有同名影片：${dup.join('、')}。請換檔名，Sean 同意換掉時才加 --replace`);
    fs.mkdirSync(path.join(dir, folder), { recursive: true });
    files.forEach((f, i) => fs.copyFileSync(f, path.join(dir, paths[i])));
    git(['add', '--sparse', '--', ...paths], dir);
    if (git(['diff', '--cached', '--name-only'], dir)) {
      git(['commit', '-q', '-m', `加入影片 ${folder}：${files.map(f => path.basename(f)).join('、')}`], dir);
      for (let n = 1; ; n++) {
        try { git(['push', '-q', 'origin', `HEAD:${BRANCH}`], dir); break } catch (e) { if (n === 3) throw new Error('推送失敗，影片沒有上傳'); git(['pull', '-q', '--rebase', 'origin', BRANCH], dir) }
      }
    }
    let bad = 0;
    for (let i = 0; i < files.length; i++) {
      const link = `https://github.com/${slug}/raw/${BRANCH}/${paths[i]}`, size = fs.statSync(files[i]).size;
      let ok = false, why = '';
      for (let n = 0; n < 5 && !ok; n++) {
        if (n) await new Promise(r => setTimeout(r, 3000));
        try { const r = await fetch(link, { method: 'HEAD' }), got = +r.headers.get('content-length'); ok = r.ok && (!got || got === size); why = `HTTP ${r.status}，${got} bytes` } catch (e) { why = String(e.cause && e.cause.message || e.message) }
      }
      if (!ok) bad++;
      console.log(`${ok ? '✅ 已確認可下載' : `⚠️ 已推送，但連結還沒確認成功（${why}）`}｜${paths[i]}｜${(size / 1048576).toFixed(1)} MB\n${link}`);
    }
    if (bad) process.exitCode = 2;
  } finally { fs.rmSync(tmp, { recursive: true, force: true }) }
}
main().catch(e => die(e.message));
