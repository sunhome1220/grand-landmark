/* ---------- 空拍機飛行遊戲（Sean 2027/1/1：「可以來玩無人機飛行競賽」「任務說要去哪裡取貨，然後把貨送到哪裡」「兩種模式：簡單的計時賽、考驗認路能力的送貨賽」） ----------
   起飛後按上方「🏁 玩遊戲」，或從別人的挑戰連結（gm=成績）、直達選單的連結（gm=menu）進來；只有 3D 頁有，歷史場景沒有。
   計時賽：固定用「快」，依序穿過 10 個光圈，從小南門到 101。
   送貨賽：只給地名和一句線索，標籤收起來；飛近了才看得到光柱，降進去停 2 秒取貨或放貨。取貨與送貨點只用細部做過的景點。
   飛行本身（操作、擋牆、訊號範圍）在 js/drone.js，這裡用 DRONE.play() 接上去：每一格 step()，要不要鎖住 lock、固定速度 fix、靠近時放慢 cap()。
   時間照飛行的每一格累加，不看時鐘，所以畫面慢的手機不會吃虧。光圈高度、半徑、停留秒數、提示加秒是 Claude 定的。
   最佳成績存在自己的瀏覽器；挑戰連結把成績寫在網址（gm=），改得掉，只適合朋友間玩 */
const DGAME = (() => {
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n)), say = m => { if (window.__share && __share.toast) __share.toast(m) }, turn = a => Math.atan2(Math.sin(a), Math.cos(a));
  /* ---------- 路線與任務 ---------- 名稱、x、z、高度。高度 60 以上才不會被城門旁的自動放慢拖住；中正紀念堂要 112 以上 */
  const RINGS = [['小南門', 3170, -291, 60], ['總統府前', 3640, -640, 60], ['東門', 4138, -527, 60], ['自由廣場牌樓', 4143, -263, 65], ['中正紀念堂', 4557, -39, 116], ['永康街', 5250, 236, 105], ['大安森林公園', 5957, 511, 60], ['大安站附近', 6950, 365, 120], ['信義安和站附近', 7900, 215, 170], ['台北 101', 8800, 83, 300]].map(([n, x, z, y]) => ({ n, p: new T.Vector3(x, y, z) })), RR = 25;
  /* 落點：x、z、落地面的高度、線索 */
  const SPOT = {
    bpl: ['剝皮寮', 2580, -262, 0, '龍山寺東邊，一長排紅瓦老屋'],
    nmh: ['國立歷史博物館', 3479, 345, 0, '植物園旁邊，綠瓦紅牆的宮殿式建築'],
    bm: ['北門', 3452, -1490, 0, '台北車站西邊，紅色城樓旁的廣場'],
    zy: ['自由廣場', 4245, -208, 0, '藍瓦牌樓後面，兩座橘色屋頂中間'],
    gs: ['國語實小司令台', 3431, 427, 0, '植物園東南邊，降落在操場上', 8],
    ddc: ['大稻埕碼頭', 3096, -2462, 0, '北門往北，淡水河邊的碼頭'],
    lss: ['艋舺龍山寺', 2347, -232, 0, '萬華的大廟，降落在廟前的公園'],
    xb: ['西本願寺廣場', 3048, -646, 0, '西門町南邊，中華路旁有鐘樓的廣場'],
    xf: ['僑蓮雄鋒', 20, 42, 0, '過河到板橋，江子翠站附近的高樓', 8],
    t101: ['台北 101', 8820, 20, 30.4, '最高的那一棟，放在旁邊裙樓的屋頂上']
  };
  /* 貨物、取貨、送到、起飛的 x、z（單挑一趟時） */
  const JOBS = [['老照片', 'bpl', 'nmh', 2347, -200], ['信件', 'bm', 'zy', 3650, -645], ['運動會獎盃', 'zy', 'gs', 4138, -500], ['茶葉', 'ddc', 'lss', 3452, -1470], ['入厝賀禮', 'xb', 'xf', 3190, -270], ['平安符', 'lss', 't101', 3048, -620]];
  const HOLD = 2, PEN = 10, SEE = 320, KEY = 'qiaolian-dgame';
  /* 代號：r＝計時賽，1–6＝單趟，a＝六趟連跑。n＝中途成績的筆數 */
  const MODE2 = { r: { t: '計時賽', n: RINGS.length - 1 }, a: { t: '送貨賽・六趟連跑', n: JOBS.length * 2 } }; JOBS.forEach((j, i) => { MODE2[i + 1] = { t: `送貨賽・${j[0]}`, n: 2 } });
  const fmt = (s, d = 1) => { const u = 10 ** d, n = Math.round(s * u), m = Math.floor(n / u / 60); return m + ':' + ((n - m * 60 * u) / u).toFixed(d).padStart(d + 3, '0') };

  /* ---------- 成績 ---------- {代號: [中途秒數…, 完成秒數]} */
  const okRow = (k, a) => Object.prototype.hasOwnProperty.call(MODE2, k) && Array.isArray(a) && a.length === MODE2[k].n && a.every((v, i) => Number.isFinite(v) && v > 0 && v < 36000 && (!i || v >= a[i - 1]));
  const load = () => { let o = {}; try { o = JSON.parse(localStorage.getItem(KEY)) || {} } catch (_) { } return o }, best = k => { const a = load()[k]; return okRow(k, a) ? a : null };
  const keep = (k, a) => { const o = load(); o[k] = a; try { localStorage.setItem(KEY, JSON.stringify(o)) } catch (_) { } };
  const code = (k, a) => k + '.' + a.map(v => Math.round(v * 100).toString(36)).join('.');
  const parse = s => { if (typeof s !== 'string' || !/^[ra1-6](\.[0-9a-z]{1,5}){2,12}$/.test(s)) return null; const [k, ...r] = s.split('.'), a = r.map(v => parseInt(v, 36) / 100); return okRow(k, a) ? { k, a } : null };

  /* ---------- 畫面 ---------- */
  const el = document.createElement('div'); el.id = 'dgm';
  el.innerHTML = `<div id="dgm-t" hidden><div id="dgm-c" role="timer"><b></b><small></small></div><div id="dgm-j"><b></b><span></span></div><div id="dgm-r"><button type="button" id="dgm-re">↻ 重來</button><button type="button" id="dgm-hi">💡 提示 +${PEN} 秒</button></div><div id="dgm-d" role="status"></div></div>
<div id="dgm-a" hidden><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 40 40 24 32 8 40Z"/></svg><b></b></div><div id="dgm-n" aria-live="assertive" hidden></div><div id="dgm-h" hidden><i></i><b></b></div>
<div id="dgm-b" hidden aria-hidden="true"><svg viewBox="0 0 96 120"><path d="M36 0 30 50M60 0 66 50" stroke="#20242a" stroke-width="2.5"/><path d="M48 40 90 56 48 74 6 56Z" fill="#e2bd86"/><path d="M6 56 48 74V118L6 98Z" fill="#b98a52"/><path d="M90 56 48 74V118L90 98Z" fill="#9c7140"/><path d="M27 48 69 65V109L62 112V68L20 51Z" fill="#f2e6cc" opacity=".85"/></svg></div>
<div id="dgm-p" role="dialog" aria-labelledby="dgm-pt" hidden><div class="dgm-h"><b id="dgm-pt"></b><button type="button" data-a="x" aria-label="關閉">✕</button></div><div id="dgm-pb"></div></div>`;
  view.appendChild(el); const $ = n => el.querySelector('#dgm-' + n), show = (n, o) => { const e = $(n); if (e.hidden === o) e.hidden = !o }, txt = (e, s) => { if (e.textContent !== s) e.textContent = s };
  let duel = null;   /* 朋友的成績 {k, a} */
  const time = k => { const b = best(k); return b ? '最佳 ' + fmt(b[b.length - 1]) : '還沒飛過' }, B = (a, t, c = '') => `<button type="button" data-a="${a}" class="${c}">${t}</button>`;
  function panel(title, html) { $('pt').textContent = title; $('pb').innerHTML = html; show('p', true); document.body.classList.add('dgpan'); const b = $('pb').querySelector('button'); if (b && matchMedia('(pointer:fine)').matches) b.focus() }
  const shut = () => { show('p', false); document.body.classList.remove('dgpan') };
  function menu() {
    if (G) stop(true); panel('🏁 飛行遊戲', `<h4>計時賽</h4>${B('go:r', `<b>小南門 → 台北 101</b><span>穿過 10 個光圈・${time('r')}</span>`, 'big')}<h4>送貨賽<small>只給地名和線索，自己認路</small></h4>`
      + JOBS.map((j, i) => B('go:' + (i + 1), `<b>${j[0]}</b><span>${SPOT[j[1]][0]} → ${SPOT[j[2]][0]}</span><span>${time(i + 1)}</span>`, 'big')).join('') + B('go:a', `<b>六趟連跑</b><span>上面六趟接著送・${time('a')}</span>`, 'big'))
  }
  function invite(d) { duel = d; panel('🏁 朋友向你挑戰', `<p>${MODE2[d.k].t}</p><p class="num">${fmt(d.a[d.a.length - 1], 2)}</p><p>${d.k === 'r' ? '從小南門依序穿過 10 個光圈，飛到台北 101。' : '照任務去取貨，再送到指定的地方。只給地名和線索，路要自己認。'}</p>${B('go:' + d.k, '接受挑戰', 'main')}${B('x', '先逛逛')}`) }
  const diff = (d, who) => Math.abs(d) < .005 ? `和${who}一樣` : `比${who}${d < 0 ? '快' : '慢'} ${Math.abs(d).toFixed(2)} 秒`;
  function result(g, old) {
    const t = g.sp[g.sp.length - 1], row = [], rec = !old || t < old[old.length - 1]; if (duel && duel.k === g.k) row.push(diff(t - duel.a[duel.a.length - 1], '朋友')); if (old) row.push(rec ? `新紀錄，快了 ${(old[old.length - 1] - t).toFixed(2)} 秒` : `最佳 ${fmt(old[old.length - 1], 2)}`); else row.push('第一次完成'); if (g.hints) row.push(`用了 ${g.hints} 次提示，已加 ${g.hints * PEN} 秒`);
    panel(g.k === 'r' ? '🏁 抵達台北 101' : g.k === 'a' ? '📦 六趟都送到了' : '📦 送到了', `<p>${MODE2[g.k].t}</p><p class="num">${fmt(t, 2)}</p><p>${row.join('<br>')}</p>${B('share', '📤 找朋友挑戰', 'main')}${B('go:' + g.k, '↻ 再飛一次')}${B('menu', '換一種玩法')}`); last = { k: g.k, a: g.sp }
  }
  let last = null;
  async function share() {
    if (!last) return; const n = fmt(last.a[last.a.length - 1], 2), url = new URL('./', location.href.split('#')[0].split('?')[0]).href + SHARE.wrap('v=hero&gm=' + code(last.k, last.a)), t = `空拍機${MODE2[last.k].t}，我飛了 ${n}，來挑戰看看`;
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: t, text: t, url }); return } catch (e) { if (e && e.name === 'AbortError') return } }
    let ok = false; try { await navigator.clipboard.writeText(t + '\n' + url); ok = true } catch (_) { } if (ok) say('已複製挑戰連結，貼給朋友就能比'); else prompt('複製這個挑戰連結', url)
  }
  el.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const [a, k] = b.dataset.a.split(':'); if (a === 'x') shut(); else if (a === 'menu') menu(); else if (a === 'share') share(); else if (a === 'go') start(k) });

  /* ---------- 場景裡的光圈與光柱 ---------- 不寫深度：空拍機的擋牆是看深度圖（js/drone-wall.js），寫了會被光圈擋住 */
  const glow = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide });
  let rings = null, beam = null; const nor = [];
  function build() {
    if (rings) return; rings = new T.Group(); const g = new T.TorusGeometry(RR, 1.7, 10, 56), d = new T.CircleGeometry(RR, 56);
    RINGS.forEach((q, i) => { const a = new T.Vector3(), b = RINGS[i - 1], c = RINGS[i + 1]; if (b) a.add(q.p.clone().sub(b.p).setY(0).normalize()); if (c) a.add(c.p.clone().sub(q.p).setY(0).normalize()); a.normalize(); nor.push(a); const m = new T.Group(); m.add(new T.Mesh(g, glow(0xffc23d, .95)), new T.Mesh(d, glow(0xffc23d, .12))); m.position.copy(q.p); m.lookAt(q.p.clone().add(a)); rings.add(m) });
    beam = new T.Group(); beam.add(new T.Mesh(new T.CylinderGeometry(1, 1, 1, 40, 1, true), glow(0xffc23d, .3)), new T.Mesh(new T.RingGeometry(.82, 1, 48), glow(0xffc23d, .9))); beam.children[0].scale.y = 80; beam.children[0].position.y = 40; beam.children[1].rotation.x = -Math.PI / 2; beam.children[1].position.y = .7
  }
  const paint = i => rings.children.forEach((m, k) => { m.visible = k >= i; const c = k === i ? k === RINGS.length - 1 ? 0xff6a4d : 0xffc23d : 0xfff0c4; m.children[0].material.color.set(c); m.children[0].material.opacity = k === i ? .95 : .4; m.children[1].visible = k === i });

  /* ---------- 一場 ---------- */
  let G = null; const q0 = new T.Vector3(), q1 = new T.Vector3();
  const rad = s => s[5] || 10, legs = k => (k === 'a' ? JOBS : [JOBS[k - 1]]).flatMap(j => [[SPOT[j[1]], j[0], 0], [SPOT[j[2]], j[0], 1]]);
  function start(k) {
    if (!Object.prototype.hasOwnProperty.call(MODE2, k)) return; if (typeof TL !== 'undefined' && TL.on) { say('飛行遊戲在 3D 模式裡玩，請先換成 3D 模式'); return } if (!DRONE.on && !DRONE.can()) { say('請先回到室外的畫面再開始'); return }
    if (G) stop(true); shut(); build(); if (typeof YRS !== 'undefined' && YRS.st.Y != null) YRS.set(null); if (TL.loadHome) Promise.resolve(TL.loadHome()).catch(() => { });
    const race = k === 'r', g = { k, race, t: 0, i: race ? 1 : 0, sp: [], hints: 0, st: 'fly', cd: 3.2, hold: 0, hint: 0, msg: 0, legs: race ? null : legs(k), cmp: duel && duel.k === k ? duel.a : best(k), who: duel && duel.k === k ? '朋友' : '最佳', fix: race, lock: true, last: null, warn: 0 };
    let from, to; if (race) { const a = RINGS[0].p, n = nor[0]; from = a.clone().addScaledVector(n, -8); to = RINGS[1].p } else { const j = JOBS[k === 'a' ? 0 : k - 1]; from = new T.Vector3(j[3], 120, j[4]); to = from.clone().add(new T.Vector3(0, -25, -100)) }   /* 送貨賽一律朝北起飛，不透露方向 */
    if (!DRONE.play(Object.assign(g, { step, cap, stop, end }), from, to)) { say('降落中，請等一下再開始'); return }
    G = g; S.add(race ? rings : beam); if (race) paint(1); else beam.visible = false; document.body.classList.add('dgame', race ? 'dgrace' : 'dgship'); show('t', true); show('b', false); txt($('d'), ''); card(); clock()
  }
  function end() { if (!G) return; G = null; if (rings) S.remove(rings); if (beam) S.remove(beam); document.body.classList.remove('dgame', 'dgrace', 'dgship'); for (const n of ['t', 'a', 'n', 'h', 'b']) show(n, false) }   /* 空拍機那邊收工時也會叫 */
  function stop(quiet) { if (!G) return; end(); DRONE.play(null); if (!quiet) menu() }
  function done() { const g = G, old = best(g.k); if (!old || g.sp[g.sp.length - 1] < old[old.length - 1]) keep(g.k, g.sp); stop(true); DRONE.brake(); result(g, old) }
  const clock = s => { txt($('c').firstChild, fmt(G.t)); txt($('c').lastChild, G.race ? `光圈 ${Math.min(G.i + 1, RINGS.length)}/${RINGS.length}` : (G.legs.length > 2 ? `第 ${(G.i >> 1) + 1}/${G.legs.length >> 1} 趟・` : '') + (s || '朝北')) };
  function card() { if (G.race) return; const [s, n, put] = G.legs[G.i], j = $('j'); txt(j.children[0], put ? `把${n}送到 ${s[0]}` : `去 ${s[0]} 取${n}`); txt(j.children[1], '線索：' + s[4]) }
  function split(t) { const g = G, i = g.sp.length; g.sp.push(Math.round(t * 100) / 100); if (g.cmp) { const d = g.sp[i] - g.cmp[i]; txt($('d'), diff(d, g.who)); $('d').className = d <= 0 ? 'up' : 'dn'; g.msg = 3 } }
  function cap(p) { if (!G || G.race) return null; const s = G.legs[G.i][0], d = Math.hypot(p.x - s[1], p.z - s[2]), h = p.y - s[3]; return h > 90 || d > 140 ? null : [7 + 103 * clamp((d - rad(s)) / 125, 0, 1) ** 1.3, d < 40 ? 5 + Math.max(0, h - 4) * .9 : 999] }   /* 靠近落點自動放慢：水平、下降 */
  function arrow(x, z, yaw, p, extra) { $('a').firstChild.style.transform = `rotate(${(turn(Math.atan2(x - p.x, p.z - z) - yaw) * 180 / Math.PI).toFixed(0)}deg)`; txt($('a').lastChild, extra) }
  const far = (x, z, p) => { const d = Math.hypot(x - p.x, z - p.z); return d < 950 ? Math.round(d / 10) * 10 + ' 公尺' : (d / 1000).toFixed(1) + ' 公里' };

  /* 每一格（飛行位置更新之後） */
  function step(dt, p, v, yaw, status) {
    const g = G; if (!g) return; if (g.st === 'fly') { g.st = 'count'; show('n', true) }
    if (g.st === 'count') { g.cd -= dt; const n = Math.ceil(g.cd - .2); if (n > 0) { txt($('n'), String(Math.min(3, n))); return } g.st = 'run'; g.lock = false; g.gone = .8; txt($('n'), '出發！'); g.last = p.clone(); return }
    if (g.gone > 0 && (g.gone -= dt) <= 0) show('n', false); g.t += dt; if (g.msg > 0 && (g.msg -= dt) <= 0) txt($('d'), '');
    if (g.race) race(g, dt, p, yaw); else ship(g, dt, p, v, yaw); if (G) { g.last.copy(p); clock(status) }
  }
  function race(g, dt, p, yaw) {
    const r = RINGS[g.i], n = nor[g.i], a = q0.copy(g.last).sub(r.p).dot(n), b = q1.copy(p).sub(r.p).dot(n);
    if (a !== b && (a <= 0) !== (b <= 0)) { const k = a / (a - b), d = q0.copy(g.last).lerp(p, k).distanceTo(r.p);
      if (d < RR) { split(g.t - dt * (1 - k)); g.i++; if (g.i >= RINGS.length) { done(); return } paint(g.i); g.warn = 0 } else if (d < 220 && g.t - g.warn > 4) { g.warn = g.t; say('沒有穿到光圈，回頭再穿一次') } }
    const t = RINGS[g.i].p; q0.copy(t).project(cam); const out = q0.z > 1 || Math.abs(q0.x) > .92 || Math.abs(q0.y) > .92; show('a', out); if (out) arrow(t.x, t.z, yaw, p, far(t.x, t.z, p))
  }
  function ship(g, dt, p, v, yaw) {
    const [s, , put] = g.legs[g.i], R0 = rad(s), d = Math.hypot(p.x - s[1], p.z - s[2]), h = p.y - s[3], o = clamp((SEE - Math.hypot(d, Math.max(0, h - 80))) / 120, 0, 1);
    beam.visible = o > 0; if (o > 0) { beam.position.set(s[1], s[3], s[2]); beam.children[0].scale.x = beam.children[0].scale.z = R0; beam.children[1].scale.set(R0, R0, 1); beam.children[0].material.opacity = .32 * o * clamp((d + 4) / 24, .35, 1); beam.children[1].material.opacity = .9 * o }
    const inn = d < R0 && h < 15, calm = Math.hypot(v.x, v.z) < 5; g.hold = inn && calm ? g.hold + dt : 0; show('h', d < R0 + 15 && h < 60);
    if (d < R0 + 15 && h < 60) { txt($('h').lastChild, !inn ? d < R0 ? '再降低一點' : '移到光柱裡' : calm ? put ? '放貨中…' : '取貨中…' : '停住不動'); $('h').firstChild.style.transform = `scaleX(${clamp(g.hold / HOLD, 0, 1)})` }
    if (g.hold >= HOLD) { split(g.t); g.hold = g.hint = 0; g.i++; show('h', false); if (g.i >= g.legs.length) { done(); return } show('b', !put); card(); say(put ? '送到了，接下一趟' : `取到${g.legs[g.i][1]}了`); return }
    if (!$('b').hidden) { const c = Math.cos(yaw), n = Math.sin(yaw), rt = v.x * c + v.z * n; g.sw = (g.sw || 0) + (clamp(-rt * .35, -22, 22) - (g.sw || 0)) * (1 - Math.exp(-dt * 3)); $('b').style.transform = `translateX(-50%) rotate(${(-g.sw).toFixed(1)}deg)` }
    if (g.hint > 0) { g.hint -= dt; arrow(s[1], s[2], yaw, p, far(s[1], s[2], p)) } show('a', g.hint > 0)
  }
  $('re').addEventListener('click', e => { e.currentTarget.blur(); if (DRONE.locked) { DRONE.lockWarn(); return } if (G) start(G.k) });
  $('hi').addEventListener('click', e => { e.currentTarget.blur(); const g = G; if (!g || g.race || g.st !== 'run' || g.hint > 0) return; g.hint = 3; g.hints++; g.t += PEN });
  addEventListener('keydown', e => { if (e.code !== 'Escape' || $('p').hidden) return; shut(); e.preventDefault(); e.stopImmediatePropagation() }, true);
  /* 挑戰連結：等畫面還原好再跳出來 */
  if (typeof SHARE !== 'undefined' && SHARE.q && SHARE.opened) { const c = SHARE.q.get('gm'), d = parse(c); if (d || c === 'menu') { const t = setInterval(() => { if (!window.__share || !__share.ready || document.getElementById('load')) return; clearInterval(t); if (d) invite(d); else menu() }, 200) } }
  /* 給小地圖（js/drone-map.js）：計時賽是還沒穿過的光圈；送貨賽只說哪個名字要藏起來，按提示的幾秒才給位置 */
  const mark = () => { if (!G) return null; if (G.race) return { pts: RINGS.slice(G.i).map(r => [r.p.x, r.p.z]) }; const s = G.legs[G.i][0]; return G.hint > 0 ? { pts: [[s[1], s[2]]] } : { hide: s[0] } };
  return { menu, start, parse, code, RINGS, SPOT, JOBS, get mark() { return mark() }, get on() { return !!G }, get state() { return G && { k: G.k, t: G.t, i: G.i, st: G.st, hints: G.hints, sp: G.sp } } }
})();
