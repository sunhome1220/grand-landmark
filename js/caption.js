// 常駐小字：這是從哪裡、朝哪個方向、什麼時間看出去的（Sean 2026/12/24：「找邊緣空位說明這是在何時何地的景觀」）
// 地點照鏡頭實際位置判斷，走動、轉頭、換時段都會跟著變。橫拿放在上排模式鈕右邊，直拿與電腦放在模式鈕下方；室內直拿時左上是小地圖，改放在戶別鈕右邊、只寫朝向和時間（戶別鈕已有地點）。
const CAP = (() => {
  const e = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'); e.id = 'cap'; e.hidden = true; e.append(b, s); view.appendChild(e);
  /* 雄鋒以外的空中、街上視角：用最近的地名 */
  const AREA = [['江子翠', 25.0300, 121.4735], ['新板特區', 25.0135, 121.4645], ['萬華', 25.0360, 121.4990], ['中正紀念堂一帶', 25.0350, 121.5190], ['台北車站一帶', 25.0478, 121.5170], ['大稻埕', 25.0575, 121.5085], ['三重', 25.0620, 121.4880], ['新莊', 25.0360, 121.4520], ['新莊副都心', 25.0600, 121.4500], ['蘆洲', 25.0850, 121.4730], ['士林', 25.0930, 121.5250], ['信義計畫區', 25.0340, 121.5640], ['大安', 25.0300, 121.5430], ['南港', 25.0525, 121.6065], ['中和', 25.0000, 121.4990], ['永和', 25.0080, 121.5160], ['淡江大橋一帶', 25.1755, 121.4179], ['淡水老街一帶', 25.1700, 121.4390], ['大屯山一帶', 25.1766, 121.5222], ['觀音山一帶', 25.1358, 121.4263]].map(([n, la, lo]) => [n, ...GEO(la, lo)]);
  const D8 = ['北', '東北', '東', '東南', '南', '西南', '西', '西北'], P = new T.Vector3(), F = new T.Vector3();
  const hm = t => { t = Math.round(t); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') };
  function where() {
    const N = '僑蓮雄鋒 ', c = cam.position; if (curK === 'bld') return FIND.place();
    if (/^a[123]f$/.test(curK)) return N + curK[1] + 'F 公設'; if (curK === 'i9') return N + UF + 'F 梯廳'; if (isI(curK)) return `${N}${UF}F ${UU} ` + (curK === 'iplan' || curK === 'icook' ? '平面圖' : '室內'); if (curK === 'unit') return `${N}${UF}F ${UU} 窗外`;
    P.copy(c); tower.worldToLocal(P); if (Math.abs(P.x) < 18 && Math.abs(P.z) < 15) { if (P.y > CORE_TOP - 1 && P.y < CORE_TOP + 14) return N + '頂樓'; if (P.y < 10) return N + '1F 大廳' }
    let a = AREA[0], m = 1e18; for (const q of AREA) { const d = (q[1] - c.x) ** 2 + (q[2] - c.z) ** 2; if (d < m) { m = d; a = q } } return a[0] + (c.y < 14 ? '街上' : `上空約 ${c.y < 200 ? Math.round(c.y / 10) * 10 : Math.round(c.y / 50) * 50} m`)
  }
  function facing() { cam.getWorldDirection(F); return F.y < -.87 ? '俯視' : '朝' + D8[Math.round(((Math.atan2(F.x, -F.z) * 180 / Math.PI + 360) % 360) / 45) % 8] }
  function when() {
    if (SUNSET.state.on) { const q = SUNSET.state; return `${q.m}/${q.d} 夕陽 ${hm(SUNSET.sunsetMin(q.m, q.d) + q.off)}` }
    if (MOON.state.on && MOON.state.x) return `${PHOTO.md(MOON.state.x.ms)} ${PHOTO.hm(MOON.state.x.ms)} 月亮`;
    if (MOON.state.on) return `2027 中秋 9/15 ${hm(MOON.state.t)}`;
    if (night && FW.on && FW.tk && FW.tk.near()) return '新北 1314 跨河煙火 2026/12/31（示意）';
    if (night && FW.on && curK === 'fwv') return '大稻埕夏日節煙火 20:00（示意）';
    if (night) return '夜景 ' + ['18–21 點', '21–24 點', '0–6 點'][NP.p] + (FW.on ? '・煙火' : '');
    const q = DAYLIGHT.getState(), t = { morn: '上午 9:00', noon: '中午 12:00', aft: '下午 3:30' }[q.time]; return q.time === 'overcast' ? '白天・陰天' : t ? `${{ eq: '春秋分', sum: '夏至', win: '冬至' }[q.season]} ${t}` : '白天'
  }
  const vis = q => { const o = document.getElementById(q); if (!o) return null; const r = o.getBoundingClientRect(); return r.width ? r : null };
  let last = 0, txt = '';
  function tick(now) {
    if (now - last < 250) return; last = now; const B = document.body.classList, top = document.getElementById('top'), wide = view.clientHeight <= 500 && view.clientWidth > view.clientHeight;
    /* 首頁的建案標題還在時、氣流模式、高畫質環景不顯示 */
    const title = !wide && curK === 'hero' && !B.contains('deco') && !top.classList.contains('tfade'), off = title || B.contains('airfocus') || B.contains('hqpano') || HQ.pano, low = B.contains('deco') && !wide && view.clientWidth < 700, a = !off && (low ? vis('usum') : (wide && vis('homeb')) || (document.body.classList.contains('hasback') && !B.contains('other') && wide && vis('modesw')) || vis('backb') || vis('modesw')); if (e.hidden !== !a) e.hidden = !a; if (!a) return;
    const w = where(), x = facing() + '・' + when(); if (w + x !== txt) { txt = w + x; b.textContent = w; s.textContent = x }
    const v = view.getBoundingClientRect(), l = Math.round(wide || low ? a.right - v.left + 8 : a.left - v.left), y = Math.round(wide || low ? a.top - v.top + a.height / 2 : a.bottom - v.top + 6), k = `translate(${l}px,${y}px)` + (wide || low ? ' translateY(-50%)' : ''), mw = Math.max(120, v.width - l - (low ? 8 : wide ? 70 : 64)) + 'px';
    if (e.style.transform !== k) e.style.transform = k; if (e.style.maxWidth !== mw) e.style.maxWidth = mw; e.classList.toggle('low', low);
  }
  return { tick, get text() { return b.textContent + '｜' + s.textContent } };
})();
