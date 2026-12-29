/* 運鏡參數：一組參數就是一支影片要用的幾段鏡頭（Sean 2026/12/28：「這五段可以弄成一組參數？在url或是ui上貼上參數，我就能重現或產生影片？」）。
   由 js/timeline.js 在 js/timeline-rec.js 之前載入；內建的幾組在 data/shots.js，貼上的和網址帶的走同一套檢查，只當資料讀，不會執行。
   格式（JSON，欄位說明也寫在 data/shots.js 開頭）：
   { name, place:'fc'|'gy', frame:'9:16'|'16:9', shots:[{ name, file, sec, light:'am'|'dusk'|'night', camera:[[秒,鏡頭x,y,z,看向x,y,z]…], year:[[秒,年份或"今天"]…], labels:[[起秒,迄秒,文字,x,y,z]…], fireworks:第幾秒開始 }] }
   網址：?mode=time&shots=內建名稱，或 ?mode=time&shots=~壓縮後的整組參數 */
const SHOT = (() => {
  const BI = typeof SHOTS === 'undefined' ? {} : SHOTS, bad = m => { throw new Error(m) }, num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
  let set = null, key = '';   /* key＝內建名稱；貼上的是空字串 */
  /* ---------- 檢查：有錯就說清楚是哪一段、哪一欄 ---------- */
  function check(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o) || !Array.isArray(o.shots)) bad('參數裡找不到 shots（鏡頭清單）'); if (!o.shots.length || o.shots.length > 12) bad('shots 要有 1 到 12 段');
    const place = o.place || 'fc'; if (place !== 'fc' && place !== 'gy') bad('place 只能是 fc（台北城）或 gy（貴陽街）'); const frame = o.frame || '9:16'; if (frame !== '9:16' && frame !== '16:9') bad('frame 只能是 9:16 或 16:9');
    const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, '').trim().slice(0, n), seen = new Set(), y0 = place === 'fc' ? 1875 : 1709;
    return { name: txt(o.name, 24) || '自訂運鏡', place, frame, shots: o.shots.map((q, i) => {
      const nm = `第 ${i + 1} 段`; if (!q || typeof q !== 'object') bad(nm + '不是一段鏡頭'); const at = `${nm}「${txt(q.name, 12) || '沒有名稱'}」`, sec = q.sec; if (!num(sec, 3, 90)) bad(at + '的 sec 要是 3 到 90 之間的秒數');
      const rows = (f, min, max, w) => { const a = q[f]; if (!Array.isArray(a) || a.length < min || a.length > max) bad(`${at}的 ${f} 要有 ${min} 到 ${max} 筆`); a.forEach((r, k) => { if (!Array.isArray(r) || r.length !== w) bad(`${at}的 ${f} 第 ${k + 1} 筆要有 ${w} 個值`) }); return a };
      const order = (a, f) => { a.forEach((r, k) => { if (!num(r[0], 0, sec) || k && r[0] <= a[k - 1][0]) bad(`${at}的 ${f} 第 ${k + 1} 筆，秒數要由小到大，而且在 0 到 ${sec} 之間`) }); return a };
      const cam = order(rows('camera', 2, 40, 7), 'camera').map((r, k) => { if (!r.every(v => num(v, -12000, 12000)) || r[2] < 1.6 || r[2] > 4000) bad(`${at}的 camera 第 ${k + 1} 筆，位置超出範圍（高度要在 1.6 到 4000 公尺）`); if (Math.hypot(r[1] - r[4], r[2] - r[5], r[3] - r[6]) < 1) bad(`${at}的 camera 第 ${k + 1} 筆，鏡頭和看向的點太近`); return r.slice() });
      const year = order(rows('year', 1, 40, 2), 'year').map((r, k) => { if (r[1] !== '今天' && !num(r[1], y0, 2036)) bad(`${at}的 year 第 ${k + 1} 筆，年份要在 ${y0} 到 2036 之間，或寫「今天」`); return r.slice() });
      const labels = (q.labels == null ? [] : rows('labels', 0, 30, 6)).map((r, k) => { if (!num(r[0], 0, sec) || !num(r[1], 0, sec) || r[1] <= r[0]) bad(`${at}的 labels 第 ${k + 1} 筆，起訖秒數不對`); const t = txt(r[2], 20); if (!t) bad(`${at}的 labels 第 ${k + 1} 筆沒有文字`); if (!r.slice(3).every(v => num(v, -12000, 12000))) bad(`${at}的 labels 第 ${k + 1} 筆位置不對`); return [r[0], r[1], t, ...r.slice(3)] });
      const light = q.light || 'am'; if (!/^(am|dusk|night)$/.test(light)) bad(at + '的 light 只能是 am、dusk、night'); const fw = q.fireworks; if (fw != null && !num(fw, 0, sec)) bad(`${at}的 fireworks 要是 0 到 ${sec} 之間的秒數`);
      const file = txt(q.file, 40).replace(/[\\/:*?"<>|]/g, '').replace(/^\.+/, '') || String(i + 1).padStart(2, '0') + txt(q.name, 20).replace(/[\\/:*?"<>|.]/g, ''); if (seen.has(file)) bad(`有兩段的檔名都叫「${file}」`); seen.add(file);
      return { name: txt(q.name, 12) || nm, file, sec, light, camera: cam, year, labels, ...(fw != null ? { fireworks: fw } : {}) }
    }) }
  }
  function parse(t) {
    t = String(t).trim().replace(/^```\w*\s*|\s*```$/g, ''); if (!t) bad('還沒有貼上參數'); if (t.length > 60000) bad('參數太長'); let o; try { o = JSON.parse(t) } catch (e) { const m = /position (\d+)/.exec(e.message), n = m ? t.slice(0, +m[1]).split('\n').length : 0; bad('參數的格式不完整' + (n ? `，問題在第 ${n} 行附近` : '') + '。請確認從第一個 { 到最後一個 } 都有貼到') } return check(o)
  }
  /* 給人看的寫法：每個點一行 */
  const text = (o = set) => JSON.stringify(o, null, 1).replace(/\[\s+([^\[\]{}]*?)\s+\]/g, (_, a) => '[' + a.replace(/\s*\n\s*/g, ' ') + ']');
  /* ---------- 網址 ---------- */
  const b64 = u => { let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }, pipe = async (b, S, max) => { const r = new Blob([b]).stream().pipeThrough(S).getReader(), out = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; if ((n += value.length) > max) bad('參數太長'); out.push(value) } return new Uint8Array(await new Blob(out).arrayBuffer()) };
  async function link() { const u = new URL('./', location.href.split(/[?#]/)[0]); let v = key; if (!v) { const raw = new TextEncoder().encode(JSON.stringify(set)); v = typeof CompressionStream === 'undefined' ? '~0' + b64(raw) : '~1' + b64(await pipe(raw, new CompressionStream('deflate-raw'), 1e6)) } return `${u.href}?mode=time&shots=${v}` }
  async function decode(v) { v = String(v); if (v[0] !== '~') { if (!Object.prototype.hasOwnProperty.call(BI, v)) bad('找不到這組運鏡：' + v.slice(0, 30)); return use(check(BI[v]), v) } let b; try { b = Uint8Array.from(atob(v.slice(2).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); if (v[1] === '1') b = await pipe(b, new DecompressionStream('deflate-raw'), 60000) } catch (e) { bad('網址裡的參數不完整，可能複製時被截斷了，請改用貼上參數') } return use(parse(new TextDecoder().decode(b)), '') }
  const use = (o, k = '') => { set = o; key = k; for (const l of LB) l.d.remove(); LB = []; cur = null; return o };
  /* ---------- 播放：把一段換成 TREC 用的時間表 ---------- */
  let cur = null, LB = [], fw = null;
  const get = p => { const n = /^S(\d{1,2})$/.exec(p); return n && set && set.place === TL.place && set.shots[n[1] - 1] || null };
  function load(p) {
    const q = get(p); end(); if (!q) return null; const e = y => y === '今天' ? 4 : TL.G.e(y), Y = q.year.map(r => [r[0] / q.sec, e(r[1])]); if (Y[0][0] > 0) Y.unshift([0, Y[0][1]]); if (Y[Y.length - 1][0] < 1) Y.push([1, Y[Y.length - 1][1]]); const C = q.camera.map(r => [r[0] / q.sec, r.slice(1, 4), r.slice(4)]); if (C[0][0] > 0) C.unshift([0, C[0][1], C[0][2]]); if (C[C.length - 1][0] < 1) C.push([1, C[C.length - 1][1], C[C.length - 1][2]]);
    for (const l of LB) l.d.remove(); const lay = document.getElementById('tl-lab'); LB = q.labels.map(r => { const d = document.createElement('span'); d.className = 'sh'; d.textContent = r[2]; lay.append(d); return { d, a: r[0], b: r[1], v: new T.Vector3(r[3] + TL.G.OX, r[4], r[5] + TL.G.OZ), up: 0 } });
    if (q.fireworks != null && typeof FW !== 'undefined') { fw = { at: q.fireworks, EVD: FW.EVD, shows: FW.shows }; FW.EVD = []; FW.shows = [] /* 只放 101 的，不放大稻埕和淡江大橋 */; rewind() } return cur = { q, C, Y }
  }
  /* 101 節目的第 10 秒是倒數結束、第一輪齊放（js/fireworks.js） */
  function rewind() { if (!fw) return; for (const b of FW.pool) { b.then = null; b.t = b.life + 2; b.p.visible = false } if (FW.fx) for (const f of FW.fx) { f.t = f.life; f.s.visible = false } FW.sign.visible = false; FW.on = true; FW.t101 = (10 - fw.at + FW.LEN) % FW.LEN; FW.tick(0) }
  function end() { for (const l of LB) if (l.on) { l.on = false; l.d.style.opacity = 0 } if (fw) { rewind(); FW.on = false; FW.sign.visible = false; FW.EVD = fw.EVD; FW.shows = fw.shows; fw = null } cur = null }
  const tick = dt => { if (fw) FW.tick(dt) };
  /* 標籤：照參數的秒數出現。兩個疊到時，後面那個平順地往上讓開 */
  const pv = new T.Vector3();
  function labels(t, dt) {
    const F = TL.st.fr, used = [], g = 1 - Math.exp(-dt * 6);
    for (const l of LB) {
      if (!l.w) { l.w = l.d.offsetWidth || 80; l.h = l.d.offsetHeight || 24 } pv.copy(l.v).project(cam); const m = l.on ? 0 : 6, ax = F.x + (pv.x + 1) / 2 * F.w, ay = F.y + (1 - pv.y) / 2 * F.h, ok = t >= l.a && (t < l.b || l.b >= cur.q.sec) && pv.z < 1 && ax > F.x + m && ax < F.x + F.w - m && ay > F.y + l.h + m && ay < F.y + F.h * .93 - m;
      const x = Math.max(F.x + l.w / 2 + 6, Math.min(F.x + F.w - l.w / 2 - 6, ax)); let up = 0; if (ok) { for (let k = 0; k < 6; k++) { const u = used.find(u => Math.abs(u[0] - x) < (u[2] + l.w) / 2 + 5 && Math.abs(u[1] - (ay - up)) < (u[3] + l.h) / 2 + 5); if (!u) break; up = ay - (u[1] - (u[3] + l.h) / 2 - 6) } l.up = l.on ? l.up + (up - l.up) * g : up; used.push([x, ay - up, l.w, l.h]) }
      if (ok || l.on) { l.px = x; l.py = ay - l.up; l.d.style.transform = `translate(${(l.px - l.w / 2).toFixed(1)}px,${(l.py - l.h).toFixed(1)}px)` } if (!!l.on !== ok) { l.on = ok; l.d.style.opacity = ok ? 1 : 0 }
    }
  }
  /* ---------- 設定面板：選一段、整組依序錄、貼上參數、複製網址 ---------- */
  let sh = null, box = null, A = null, msg = '', openP = false; const esc = t => t.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), say = (t, e) => { msg = t; const p = box.querySelector('.sp-m'); p.textContent = t; p.classList.toggle('er', !!e) };
  function draw() {
    if (!box) return; if (!set) { const k = Object.keys(BI)[0]; if (k) use(check(BI[k]), k) } const here = set && set.place === TL.place, S = here ? set.shots : [];
    const G = Object.keys(BI).filter(k => (BI[k].place || 'fc') === TL.place);
    box.innerHTML = (G.length > 1 ? `<div class="tr-row sp"><span>整組</span><div>${G.map(k => `<button type="button" data-s="set" data-n="${k}"${k === key ? ' class="on"' : ''} aria-pressed="${k === key}">${esc(BI[k].name)}</button>`).join('')}</div></div>` : '') + (S.length ? `<div class="tr-row path sp"><span>參數</span><div>${S.map((q, i) => `<button type="button" data-k="path" data-x="S${i + 1}">${i + 1} ${esc(q.name)}</button>`).join('')}</div></div>` : '') + `<div class="tr-row sp"><span></span><div>${S.length > 1 ? `<button type="button" data-s="all">● ${S.length} 段依序錄</button>` : ''}<button type="button" data-s="paste" aria-expanded="${openP}">貼上參數</button>${S.length ? '<button type="button" data-s="link">複製網址</button>' : ''}</div></div><div class="sp-p"${openP ? '' : ' hidden'}><textarea rows="5" spellcheck="false" aria-label="運鏡參數" placeholder="把整段運鏡參數貼在這裡，從 { 到 }"></textarea><div class="tr-row"><span></span><div><button type="button" data-s="load" class="on">載入</button><button type="button" data-s="copy">複製目前這組</button></div></div></div><p class="sp-m" role="status"></p>`; say(msg)
  }
  const copy = async t => { try { await navigator.clipboard.writeText(t); return true } catch (_) { const a = box.querySelector('textarea'); a.value = t; openP = true; box.querySelector('.sp-p').hidden = false; a.select(); let ok = false; try { ok = document.execCommand('copy') } catch (_) { } return ok } };
  /* 載入後換到那個地點，停在第一段的起點 */
  function apply() { if (set.place !== TL.place) { TL.swap(set.place, true); A.show(true) } A.show(true); draw(); A.pick('S1') }
  const act = {
    paste() { openP = !openP; msg = ''; draw(); A.sync(); if (openP) box.querySelector('textarea').focus() },
    load() { try { const o = parse(box.querySelector('textarea').value); A.pick('E'); use(o); openP = false; msg = `已載入「${o.name}」，共 ${o.shots.length} 段`; apply() } catch (e) { say(e.message, true) } },
    async copy() { say(await copy(text()) ? '已複製這組參數' : '無法自動複製，請長按文字框裡的內容複製') },
    async link() { try { say(await copy(await link()) ? '已複製網址，打開就會載入這組參數' : '無法自動複製，請長按文字框裡的網址複製') } catch (e) { say('網址沒有產生成功，請改用複製參數', true) } },
    set(b) { const k = b.dataset.n; A.pick('E'); use(check(BI[k]), k); msg = ''; apply() },
    all() { run() }
  };
  /* 依序錄：每段錄完自動存檔，再接下一段；中途按「結束錄影」就停在那裡，已經錄好的都留著 */
  function run() {
    const n = set.shots.length, F = []; let i = 0; const next = () => { A.pick('S' + (i + 1)); A.sheet(false); OUT.start(() => A.play(), { note: `第 ${i + 1}／${n} 段`, done(f, full) { if (f) F.push(f); i++; if (full && f && i < n) setTimeout(next, 400); else if (F.length) OUT.show(F, n) } }) }; next()
  }
  function face(el, api) { sh = el; A = api; A.sheet = o => { sh.hidden = !o; A.sync() }; box = sh.querySelector('#tr-shots'); box.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) act[b.dataset.s](b) }); box.addEventListener('keydown', e => e.stopPropagation()) }
  /* 網址帶 shots 時，進時間軸後載入一次 */
  let booted = false; async function boot() { if (booted) return; booted = true; const v = new URLSearchParams(location.search).get('shots'); if (!v) return; try { await decode(v); msg = ''; apply() } catch (e) { A.show(true); msg = e.message; draw(); A.sheet(true); say(msg, true) } }
  return { draw, face, boot, run, check, parse, text, link, decode, use, get, load, end, rewind, tick, labels, BI, get set() { return set }, get key() { return key }, get cur() { return cur }, get labs() { return LB } }
})();
