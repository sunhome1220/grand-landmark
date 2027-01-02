/* ---------- 分享連結第二段：把目前畫面寫進網址、還原連結裡的畫面、「分享」按鈕（Sean 2026/12/23） ----------
   網址是 #p=代碼（share-boot.js 的 wrap），解開後的內容：v 視角、m 模式、t 分頁、g 設定分類、u 樓層戶號、c 鏡頭（x,y,z,方位,仰角,距離）、z 縮放、n 夜景、fw 煙火、jn 未完工、yb YouBike、l 標籤、
   b 建案代碼、w 建案視角、hv 找我家、mo 賞月、s 設定 */
{
  const $ = id => document.getElementById(id), D = 180 / Math.PI, f = (n, d) => String(+n.toFixed(d));
  const lblM = () => hud.classList.contains('m2') ? 2 : hud.classList.contains('m1') ? 1 : 0;
  const inside = () => isI(curK) || curK === 'unit';
  function raw() {
    const tl = TL.on && TL.end(), p = [], a = (k, v) => p.push(k + '=' + v), P = tl ? tl.p : anim ? anim.p1 : cam.position, G = tl ? tl.t : anim ? anim.t1 : ctl.target,   /* 還在飛的時候記終點 */
      d = G.clone().sub(P), L = d.length() || 1, dg = inside() ? 2 : 1;
    a('v', curK); if (MODE !== 'full') a('m', MODE); if (curT !== 'ext') a('t', curT); if (curT === 'a7' && decoCat !== 'decor') a('g', decoCat); if (inside() || curK === 'home' || MODE !== 'full' || (MOON.state.on && !MOON.state.x && MOON.state.spot === 'a7')) a('u', UF + UU);   /* 樓層戶號只在畫面用得到時才帶，看外觀或其他建案不帶 */
    a('c', [f(P.x, dg), f(P.y, dg), f(P.z, dg), f(Math.atan2(d.x, -d.z) * D, 2), f(Math.asin(d.y / L) * D, 2), f(L, L < 2 ? 2 : 0)].join(',')); if (Math.abs(cam.zoom - 1) > .01) a('z', f(cam.zoom, 2));
    const moon = MOON.state.on; if (night && !moon) a('n', 1); if (FW.on) a('fw', 1); if (LIGHT101.code()) a('lt', encodeURIComponent(LIGHT101.code()));   /* 101 點燈文字 */
    if (STREETT.code()) a('tm', STREETT.code());   /* 路樹的月份；沒有這一項＝今天的月份 */
    if (!JN.todo.visible) a('jn', 0); if (YB.visible) a('yb', 1); if (lblM()) a('l', lblM());
    const b = FIND.code(); if (b) { a('b', b[0]); a('w', b[1]) }
    if (curK === 'home') a('hv', MYHOME.state.view); if (moon && !MOON.state.x) a('mo', MOON.state.t + '.' + MOON.state.spot);
    const yr = YRS.code(); if (yr) a('yr', yr);   /* 年份；沒有這一項＝全部完工 */
    if (TL.on) { a('gy', TL.pack()); if (TL.place !== 'gy') a('gp', TL.place); if (TL.st && TL.st.lmSel) a('gl', encodeURIComponent(TL.st.lmSel.key)); const spd = document.querySelector('.tl-sp1 select.ap-sp'); if (spd && spd.value && spd.value !== '5') a('gs', spd.value) }   /* 時間軸模式（含景點焦點與播放速度）；舊連結沒有這些項，行為不變 */
    const s = SHARE.pack(inside()); if (s) a('s', s); return p.join('&')
  }
  const pack = () => SHARE.wrap(raw());
  const setCam = c => { const a = c.split(',').map(Number); if (a.length !== 6 || !a.every(Number.isFinite) || Math.hypot(a[0], a[1], a[2]) > 12000 || a[5] <= 0 || a[5] > 9000) return; const y = a[3] / D, p = a[4] / D, h = Math.cos(p) * a[5]; anim = null; cam.position.set(a[0], a[1], a[2]); ctl.target.set(a[0] + Math.sin(y) * h, a[1] + Math.sin(p) * a[5], a[2] - Math.cos(y) * h); cam.lookAt(ctl.target) };
  function restore(q) {
    const g = k => q.get(k) || '', um = g('u').match(/^(\d{1,2})(A\d)$/), has = Object.prototype.hasOwnProperty; let k = g('v'), t = document.querySelector(`#tabs button[data-tab="${CSS.escape(g('t') || 'ext')}"]`) ? g('t') || 'ext' : 'ext';
    if (um && has.call(UNITS, um[2]) && +um[1] >= 5 && +um[1] <= 35) { UF = +um[1]; UU = um[2]; setUnit(true) }
    if (g('jn') === '0' && JN.todo.visible) $('v-jn').click(); if (g('yb') === '1' && !YB.visible) $('v-yb').click(); if (g('n') === '1' && !night) $('v-night').click();
    for (let i = 0; i < 2 && lblM() < Math.min(2, +g('l') || 0); i++) $('v-lbl').click();
    const m = has.call(MODES, g('m')) ? g('m') : 'full', cat = /^(light|air|doors)$/.test(g('g')) ? g('g') : 'decor';
    if (!/^(bld|home|sunset|moon)$/.test(k) && !has.call(V, k)) k = 'hero';
    if (k === 'bld') { if (!FIND.restore(g('b'), g('w'))) { tab('ext'); go('hero'); modeUI(); return } modeUI() }
    else if (m !== 'full') { go(isI(k) ? k : 'iplan'); tab('a7'); if (cat !== 'air') MST.deco = { cat }; setMode(m, true) }
    else {
      if (isI(k)) go(k); tab(t); if (t === 'a7') setCat(cat);
      if (k === 'home') { $('v-home').click(); const b = document.querySelector(`#homep [data-hv="${CSS.escape(g('hv'))}"]`); if (b) b.click() }
      else if (k === 'sunset') $('v-sunset').click();
      else if (!isI(k) && k !== 'moon') go(k);
      modeUI()
    }
    if (/^([1-9]|1[0-3])$/.test(g('tm'))) STREETT.month(+g('tm'), true);
    if (g('lt')) LIGHT101.restore(g('lt'));   /* 時間軸連結也帶 101 點燈的字 */
    if (g('gy')) { const lm = g('gl'), gs = g('gs'); TL.enter({ code: g('gy'), cam: g('c'), place: g('gp') || 'gy' }).then(() => { if (lm && TL.setLm) TL.setLm(decodeURIComponent(lm)); if (gs) { const spd = document.querySelector('.tl-sp1 select.ap-sp'); if (spd) { spd.value = gs; spd.dispatchEvent(new Event('change')) } } }); return }
    const mo = g('mo').match(/^(\d{4})\.(roof|a7)$/); if (mo && +mo[1] >= 1050 && +mo[1] <= 1320) { MOON.state.t = +mo[1]; MOON.state.spot = mo[2]; $('v-moon').click() }
    if (g('fw') === '1' && !FW.on) fwBtn.click();
    const put = () => { const z = +g('z') || 1; cam.zoom = Math.max(.3, Math.min(8, z)); cam.updateProjectionMatrix(); setCam(g('c')) };
    requestAnimationFrame(() => { size(); put() }); if (mo && mo[2] === 'a7') setTimeout(put, 1750)
  }
  /* 網址跟著畫面：鏡頭停下來才寫；一打開什麼都沒動時不寫 */
  let last = location.hash, prev = '', base = SHARE.q ? '' : null, ready = false;
  const write = h => { if (h === last) return; last = h; try { const u = new URL(location.href); u.searchParams.delete('v'); history.replaceState(null, '', u.pathname + u.search + h); SHARE.mark(h) } catch (_) { } };
  setInterval(() => { if (!ready || document.hidden || anim || HQ.on || HQ.pano) return; const h = pack(); if (h === prev) { if (base === null) base = h; if (h !== base) write(h) } prev = h }, 800);
  addEventListener('hashchange', () => { if (location.hash !== last && /[#&][vp]=/.test(location.hash)) location.reload() });   /* 同一頁再點別的分享連結 */
  /* 標題：給分享選單和訊息用 */
  function title() {
    if (TL.on) return TL.title(); if (curK === 'lt') return '台北 101 點燈'; const b = FIND.title(); if (b) return b; const u = `${UF}F ${UU}`, e = $('v-' + curK), n = e ? e.textContent.trim().replace(/^[^\u4e00-\u9fffA-Za-z0-9]+/, '') : '';
    return '僑蓮雄鋒' + (curK === 'hero' ? '' : curK === 'home' ? ` ${u} 位置` : inside() ? ` ${u}・${n}` : n ? `・${n}` : '') + (FW.on ? '・煙火' : night && !MOON.state.on ? '・夜景' : '')
  }
  let tt = 0; const toast = m => { const e = $('toast'); e.textContent = m; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => { e.hidden = true }, 3200) };
  const copy = async u => { try { await navigator.clipboard.writeText(u); return true } catch (_) { const a = document.createElement('textarea'); a.value = u; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy') } catch (_) { } a.remove(); return ok } };
  $('v-share').addEventListener('click', async () => {
    closeTogM(); const h = pack(); write(h); const url = new URL(FIND.page() || './', location.href.split('#')[0].split('?')[0]).href + h, t = title();
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: t, text: t, url }); return } catch (e) { if (e && e.name === 'AbortError') return } }
    toast(await copy(url) ? '已複製連結，打開就是這個畫面' : '無法複製，請直接複製網址列')
  });
  view.appendChild($('toast'));
  setTimeout(() => { if (SHARE.q) { try { restore(SHARE.q) } catch (e) { console.warn('分享連結還原失敗', e); tab('ext'); go('hero'); modeUI() } if (SHARE.shared) toast('這是分享的畫面，不會改到你自己的設定') } ready = true }, 700);
  window.__share = { pack, raw, restore, title, toast, get ready() { return ready } }
}
