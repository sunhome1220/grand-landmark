#!/usr/bin/env node
/* 把新碩鼎和的內部模型加密成 data/dinghe-in.js（repo 是公開的，明文原始檔不放進來）。
   用法：DH_PASS='密碼' node tools/dinghe-pack.js <明文 .js>
   密碼只留小寫英文和數字（大小寫、空格、連字號都不計，和 js/dinghe-gate.js 相同），至少 12 個字。
   換密碼＝用新密碼重跑；舊密碼仍解得開 Git 紀錄裡的舊檔。 */
const fs = require('fs'), path = require('path'), { webcrypto: { subtle }, randomBytes } = require('crypto');
(async () => {
  const src = process.argv[2], pass = (process.env.DH_PASS || '').toLowerCase().replace(/[^a-z0-9]/g, ''), N = 600000;
  if (!src || pass.length < 12) { console.error('要給明文檔案，密碼至少 12 個英數字'); process.exit(1) }
  const code = fs.readFileSync(src); new Function('E', code.toString());   /* 語法有錯就停 */
  const salt = randomBytes(16), iv = randomBytes(12), base = await subtle.importKey('raw', Buffer.from(pass), 'PBKDF2', false, ['deriveBits']), bits = await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: N }, base, 256);
  const key = await subtle.importKey('raw', bits, 'AES-GCM', false, ['encrypt']), d = Buffer.from(await subtle.encrypt({ name: 'AES-GCM', iv }, key, code)), b = x => Buffer.from(x).toString('base64');
  fs.writeFileSync(path.join(__dirname, '../data/dinghe-in.js'), `/* 加密過的內部模型，由 tools/dinghe-pack.js 產生，請勿手動修改 */\nconst DHX = { s: '${b(salt)}', i: '${b(iv)}', n: ${N}, d: '${b(d)}' };\n`);
  console.log('data/dinghe-in.js', d.length, 'bytes')
})();
