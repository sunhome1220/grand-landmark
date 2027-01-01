#!/usr/bin/env node
/* 零外部依賴的本機 AI 影片算圖 CLI（使用 Node 24 內建 http / WebSocket 與本機 Chrome/Edge）。
   有裝 ffmpeg 時可走 PNG pipe libx264；沒有時自動用瀏覽器內建 WebCodecs H.264 + MP4Muxer。
   用法：
     node tools/render-video.js script.json [--aspect 9:16|16:9|both] [--fps 30] [--res 1080] [--max-sec 5] [--out renders] [--encoder auto|webcodecs|ffmpeg]
     node tools/render-video.js --preset taipei-epic --aspect both --res 1080 --fps 30 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn, spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2'
};

function parseArgs(argv) {
  const opts = { file: null, preset: null, aspect: null, fps: null, res: null, maxSec: null, out: path.join(ROOT, 'renders'), encoder: 'auto', chrome: null, gpu: false, noSandbox: false, entry: 'auto' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--preset') opts.preset = argv[++i];
    else if (a === '--aspect') opts.aspect = argv[++i];
    else if (a === '--fps') opts.fps = Number(argv[++i]);
    else if (a === '--res') opts.res = Number(argv[++i]);
    else if (a === '--max-sec') opts.maxSec = Number(argv[++i]);
    else if (a === '--out') opts.out = path.resolve(argv[++i]);
    else if (a === '--encoder') opts.encoder = argv[++i];
    else if (a === '--chrome') opts.chrome = argv[++i];
    else if (a === '--gpu') opts.gpu = true;
    else if (a === '--no-sandbox') opts.noSandbox = true;
    else if (a === '--entry') opts.entry = argv[++i];
    else if (a === '-h' || a === '--help') { printHelp(); process.exit(0) }
    else if (!a.startsWith('-')) opts.file = a;
  }
  return opts;
}

function printHelp() {
  console.log([
    '用法：',
    '  node tools/render-video.js <script.json> [選項]',
    '  node tools/render-video.js --preset <名稱> [選項]',
    '',
    '選項：',
    '  --aspect 9:16|16:9|both   畫面比例（預設讀腳本設定或 9:16）',
    '  --fps 15|24|30|60         影格率（預設 30）',
    '  --res 720|1080|2160       短邊解析度（預設 1080）',
    '  --max-sec <秒>            只算前 N 秒（快速預覽驗證用）',
    '  --out <資料夾>            輸出資料夾（預設 renders）',
    '  --entry auto|taipei|house 指定入口頁（預設 auto）',
    '  --gpu                     使用硬體 GPU（比軟體算圖快 10 倍以上）',
    '  --no-sandbox              Linux 容器（root）環境必加',
    '  --encoder auto|webcodecs|ffmpeg',
    '  --chrome <路徑>           指定 Chrome/Edge 執行檔'
  ].join('\n'));
}

function findChrome(override) {
  if (override && fs.existsSync(override)) return override;
  const cands = process.platform === 'win32' ? [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ] : process.platform === 'darwin' ? [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
  ] : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  for (const p of cands) if (fs.existsSync(p)) return p;
  throw new Error('找不到 Chrome 或 Edge，請用 --chrome 指定執行檔路徑');
}

function hasFfmpeg() {
  const r = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  return r.status === 0;
}

function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = (urlPath.endsWith('/') ? urlPath + 'index.html' : urlPath).replace(/^\/+/, '');
      const full = path.resolve(ROOT, rel);
      if (!full.startsWith(ROOT)) { res.writeHead(403); res.end('Forbidden'); return }
      fs.readFile(full, (err, data) => {
        if (err) { res.writeHead(404); res.end('Not found'); return }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}/` });
    });
  });
}

function launchChrome(chromePath, userDataDir, opts = {}) {
  return new Promise((resolve, reject) => {
    const args = [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu-sandbox',
      '--ignore-gpu-blocklist',
      '--enable-webgl',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--window-size=1280,900',
      'about:blank'
    ];
    if (opts.noSandbox) args.unshift('--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage');
    if (opts.gpu) args.push('--use-gl=angle');
    else args.push('--use-gl=angle', '--use-angle=swiftshader-webgl', '--enable-unsafe-swiftshader');
    const proc = spawn(chromePath, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let buf = '', settled = false;
    const timer = setTimeout(() => { if (!settled) { settled = true; reject(new Error('啟動 Chrome 逾時\n' + buf)) } }, 20000);
    proc.stderr.on('data', chunk => {
      buf += chunk.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m && !settled) { settled = true; clearTimeout(timer); resolve({ proc, wsUrl: m[1] }) }
    });
    proc.on('exit', code => { if (!settled) { settled = true; clearTimeout(timer); reject(new Error(`Chrome 異常結束 (${code})\n${buf}`)) } });
  });
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', rej, { once: true });
    });
    this.ws.addEventListener('message', ev => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message || JSON.stringify(msg.error)));
        else res(msg.result);
      } else if (msg.method && this.listeners.has(msg.method)) {
        for (const fn of this.listeners.get(msg.method)) fn(msg.params);
      }
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify(payload));
    });
  }
  async eval(sessionId, expression, awaitPromise = true) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise }, sessionId);
    if (r.exceptionDetails) {
      const ex = r.exceptionDetails;
      throw new Error((ex.exception && (ex.exception.description || ex.exception.value)) || ex.text || '頁面執行錯誤');
    }
    return r.result ? r.result.value : undefined;
  }
  close() { try { this.ws.close() } catch (_) { } }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.file && !opts.preset) { printHelp(); process.exit(1) }
  let input = opts.preset;
  if (opts.file) input = fs.readFileSync(path.resolve(opts.file), 'utf8');

  fs.mkdirSync(opts.out, { recursive: true });
  const encoder = opts.encoder === 'auto' ? (hasFfmpeg() ? 'ffmpeg' : 'webcodecs') : opts.encoder;
  const chromePath = findChrome(opts.chrome);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gl-render-'));
  console.log(`🎬 算圖引擎：${encoder}｜瀏覽器：${path.basename(chromePath)}`);

  const { server, url } = await startServer();
  let proc = null, cdp = null, hadPageErr = false;
  const cleanup = () => {
    try { if (cdp) cdp.close() } catch (_) { }
    try { if (proc) proc.kill() } catch (_) { }
    try { server.close() } catch (_) { }
    try { fs.rmSync(tmpDir, { recursive: true, force: true }) } catch (_) { }
  };
  process.on('SIGINT', () => { cleanup(); process.exit(130) });

  try {
    const launched = await launchChrome(chromePath, tmpDir, opts);
    proc = launched.proc;
    cdp = new CDP(launched.wsUrl);
    await cdp.ready;

    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
    await cdp.send('Page.enable', {}, sessionId);
    await cdp.send('Runtime.enable', {}, sessionId);
    cdp.on('Runtime.exceptionThrown', p => {
      const d = p && p.exceptionDetails;
      console.error('PAGEERR:', (d && d.exception && d.exception.description) || (d && d.text) || p);
      hadPageErr = true;
    });
    cdp.on('Runtime.consoleAPICalled', p => {
      if (p.type === 'error') console.error('CONSOLE_ERR:', p.args.map(a => a.value || a.description || '').join(' '));
    });

    // 決定入口頁：taipei/（輕量歷史專版）或 /（看房主頁）
    let useTaipei = opts.entry === 'taipei';
    if (opts.entry === 'auto') {
      if (opts.preset && /^taipei-/.test(opts.preset)) useTaipei = true;
      else if (opts.file) {
        try { const o = JSON.parse(input); if (o.scene === 'timeline' || (Array.isArray(o.segments) && o.segments.some(s => (Array.isArray(s.year) ? Math.min(...s.year) : (typeof s.year === 'number' ? s.year : 2026)) < 1990))) useTaipei = true } catch (_) { }
      }
    }
    const targetUrl = useTaipei ? `${url}taipei/` : url;

    // 略過首次加入主畫面提示
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('qiaolian-a2hs','1');localStorage.removeItem('qiaolian-boot')}catch(_){}` }, sessionId);
    console.log(`🌐 載入場景 ${targetUrl}（${useTaipei ? '大台北歷史專版' : '看房主版'}${opts.gpu ? '｜GPU 加速' : '｜軟體算圖'}）`);
    await cdp.send('Page.navigate', { url: targetUrl }, sessionId);

    // 等待 #load 移除與 TL 就緒。歷史頁開頁後會自己進入時間軸，要等到 TL.on；
    // 太早載入腳本會算到今天的主場景（年份字卡是 1884，畫面卻是現代馬路）
    const tBoot = Date.now();
    let ready = false;
    while (Date.now() - tBoot < 150000) {
      ready = await cdp.eval(sessionId, `Boolean(!document.getElementById('load') && typeof TL !== 'undefined' && typeof TL.loadRec === 'function'${useTaipei ? ' && TL.on' : ''})`, false);
      if (ready) break;
      await new Promise(r => setTimeout(r, 400));
    }
    if (!ready) throw new Error('等待 3D 場景載入逾時');

    // 載入導演模組與腳本
    await cdp.eval(sessionId, `TL.loadRec()`);
    const meta = await cdp.eval(sessionId, `window.__DIRECTOR_CLI.loadScript(${JSON.stringify(input)})`);
    console.log(`📋 腳本：「${meta.name}」｜${meta.needTL ? '時間軸模式' : '主場景模式'}｜長度 ${meta.totalSec.toFixed(1)}s`);

    const aspectOpt = opts.aspect || meta.aspect || '9:16';
    const aspects = aspectOpt === 'both' ? ['9:16', '16:9'] : [aspectOpt];
    const fps = opts.fps || 30;
    const res = opts.res || 1080;

    for (const ak of aspects) {
      const t0 = Date.now();
      if (encoder === 'ffmpeg') {
        const info = await cdp.eval(sessionId, `window.__DIRECTOR_CLI.prepare(${JSON.stringify({ aspect: ak, fps, res, maxSec: opts.maxSec })})`);
        const outFile = path.join(opts.out, `${info.fileBase}.mp4`);
        console.log(`▶ [ffmpeg] ${ak} ${info.width}×${info.height} @ ${fps}fps，共 ${info.totalFrames} 格 → ${outFile}`);
        const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-vcodec', 'png', '-r', String(fps), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', outFile], { stdio: ['pipe', 'ignore', 'pipe'] });
        let ffErr = '';
        ff.stderr.on('data', d => { ffErr += d.toString() });
        for (let i = 0; i < info.totalFrames; i++) {
          const dataUrl = await cdp.eval(sessionId, `window.__DIRECTOR_CLI.renderFrame(${i})`, false);
          const png = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
          if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
          if ((i + 1) % 10 === 0 || i === info.totalFrames - 1) process.stdout.write(`\r   進度 ${i + 1}/${info.totalFrames} (${Math.round((i + 1) / info.totalFrames * 100)}%)`);
        }
        process.stdout.write('\n');
        ff.stdin.end();
        const code = await new Promise(r => ff.on('close', r));
        await cdp.eval(sessionId, `window.__DIRECTOR_CLI.cleanup()`, false);
        if (code !== 0) throw new Error(`ffmpeg 失敗 (${code})\n${ffErr.slice(-500)}`);
        const sz = fs.statSync(outFile).size;
        console.log(`✅ 完成：${outFile}（${(sz / 1048576).toFixed(2)} MB，耗時 ${((Date.now() - t0) / 1000).toFixed(1)}s）`);
      } else {
        console.log(`▶ [webcodecs] ${ak} @ ${res}p ${fps}fps 開始逐格編碼…`);
        const info = await cdp.eval(sessionId, `window.__DIRECTOR_CLI.exportMP4(${JSON.stringify({ aspect: ak, fps, res, maxSec: opts.maxSec })})`);
        const outFile = path.join(opts.out, info.name);
        const ws = fs.createWriteStream(outFile);
        const CHUNK = 512 * 1024;
        for (let off = 0; off < info.size; off += CHUNK) {
          const b64 = await cdp.eval(sessionId, `window.__DIRECTOR_CLI.readChunk(${off}, ${CHUNK})`, false);
          if (b64) ws.write(Buffer.from(b64, 'base64'));
        }
        await new Promise((resolve, reject) => { ws.on('finish', resolve); ws.on('error', reject); ws.end() });
        await cdp.eval(sessionId, `window.__DIRECTOR_CLI.clearBuf()`, false);
        console.log(`✅ 完成：${outFile}（${info.width}×${info.height}，${(info.size / 1048576).toFixed(2)} MB，耗時 ${((Date.now() - t0) / 1000).toFixed(1)}s）`);
      }
    }
    if (hadPageErr) process.exitCode = 1;
  } finally {
    cleanup();
  }
}

main().catch(err => {
  console.error('❌ 算圖失敗：', err.message || err);
  process.exit(1);
});
