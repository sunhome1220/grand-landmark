// 畫面上的標籤：位置、遮擋、不互相重疊，以及指北針
// HUD 標籤、指北針、視角(V)、裝潢面板(STY/門櫃/燈光/FOV)、HQ 高畫質累積渲染、街景移動、小地圖(MM)與主迴圈
const MM = { on: false, x: 12, y: 76, w: 128, h: 128, cam: new T.OrthographicCamera(-5, 5, 5, -5, .05, 3), rt: null, dirty: true, key: '' }; MM.cam.layers.enable(1);
/* ---------- 標籤 ---------- */
/* 標高只留高山（600 m 以上）和特別高的樓（240 m 以上），其他標籤不寫（Sean 2026/12/24）；點開後的資料卡仍有高度 */
const noH = t => t.replace(/ ?(?:約 ?|塔高 ?|[A-Z]棟 ?)?(\d+(?:\.\d+)?)(?:／\d+)? m(?![a-z])/g, (a, h) => +h >= 240 ? a : '').replace(/（・/, '（').replace(/・）/, '）').replace(/（）/, '');
const L = [
  ['僑蓮雄鋒', 'main', [SITE.x, CORE_TOP + 20, SITE.z]],
  ['🌳 資訊公園', 'pk', [__PARKC[0], 9, __PARKC[1]], 700],
  ['中庭花園（廣場式開放空間）', '', [...((p) => [p[0], 6, p[1]])(__GLOCAL(10, -20.5))], 95],
  ['車道出入口（民治街8巷）', '', [...((p) => [p[0], 4, p[1]])(__GLOCAL(-13.5, -24))], 140],
  ['公立托嬰中心（公益設施，3 層）', '', [...((p) => [p[0], 15, p[1]])(__GLOCAL(-26.6, -20.1))], 180],
  ['民治街8巷', 'road', [...((p) => [p[0], 2, p[1]])(SW(20, SV + 36.3))], 400],
  ['一樓店面（招牌為示意，實際進駐未定）', '', LW(12, 6.6, 17), 90],
  ['4 米退縮人行步道', '', [...((p) => [p[0], 4, p[1]])(SW(-14, 23.6))], 350],
  ['文化路二段', 'road', [-363, 2, 379]],
  ['華江橋', 'road', [P(720, 413)[0], 24, P(720, 413)[1]]],
  ['往台北市萬華區', 'far', [P(1130, 416)[0], 14, P(1130, 416)[1]]],
  ['新店溪', 'water', [P(890, 560)[0], 4, P(890, 560)[1]]],
  ['大漢溪', 'water', [P(420, 170)[0], 4, P(420, 170)[1]]],
  ['🚇 江子翠站（板南線）', 'mrt', [P(318, 718)[0], 10, P(318, 718)[1]]],
  ['長江路三段', 'road', [P(380, 504)[0], 2, P(380, 504)[1]]], ['華江二路', 'road', [P(452, 405)[0], 2, P(452, 405)[1]]], ['華江三路', 'road', [P(350, 414)[0], 2, P(350, 414)[1]]],
  ['華江一路', 'road', [P(250, 492)[0], 2, P(250, 492)[1]]],
  ['雙十路', 'road', [P(420, 797)[0], 2, P(420, 797)[1]]],
  ['台64 快速道路', 'road', [P(300, 385)[0], 22, P(300, 385)[1]]],
  ['台64 重翠大橋', 'road', [375, 28, -785]],
  ...LMK.map(l => [l.name, 'far', [l.x, l.top + 4, l.z], l.mx || 22000]),
  ...JN.labels,
  ['七星山（1120 m）', 'far', TER.peak(25.1706, 121.5534), 40000],
  ['大屯山（1092 m）', 'far', TER.peak(25.1772, 121.5224), 40000],
  ['面天山（977 m）', 'far', TER.peak(25.1741, 121.5049), 40000],
  ['觀音山 硬漢嶺（616 m）', 'far', TER.peak(25.1358, 121.4263), 40000],
  ['新北大橋（塔高 136 m）', 'far', [NB.top.x, NB.top.y + 4, NB.top.z], 9000],
  ['淡江大橋（被觀音山遮住）', 'far', [TK.c.x, 215, TK.c.z], 30000],
  ['大稻埕煙火施放河段', 'far', [...((q) => [q[0], 60, q[1]])(GEO(25.0538, 121.5028))], 30000],
  ['環河快速道路', 'road', [P(805, 760)[0], 16, P(805, 760)[1]]],
  ['華翠大橋', 'road', [P(880, 880)[0], 22, P(880, 880)[1]]],
  ['台北 101（508 m）', 'far', [T101[0], 512, T101[1]], 20000],
  ['台北雙星 D1（360 m）', 'far', [TW_D1[0], 364, TW_D1[1]], 20000],
  ['台北雙星 C1（280 m）', 'far', [TW_C1[0], 284, TW_C1[1]], 20000],
  ...YBS.map(([n, la, lo, c, d], i) => { const [x, z] = YBP[i]; return ['🚲 ' + n + '（' + c + ' 柱' + (d >= '2025' ? '，' + d + ' 新設' : '') + '）', 'yb', [x, 6, z], 1500] }),
  ['RF 星空宴會區・品酒吧台', '', [...((p) => [p[0], p[1] + 6, p[2]])(LW(0, CORE_TOP + 4.6, -7.25))], 260],
  ['R1–R3 屋突（機房・水箱）', '', [...((p) => [p[0], p[1] + 3, p[2]])(LW(0, CORE_TOP + 1.4 + 3 * FH, -1.5))], 260],
  ['RF 空中電動車道（依原規劃圖）', '', [...((p) => [p[0], p[1] + 3, p[2]])(LW(0, CORE_TOP + 1.4, 6.2))], 260],
  ['2F 影音室・兒童保齡球・高爾夫', '', [...LW(9, PH - 6, -14)], 160],
  ['3F 拳擊擂台・健身區・兒童遊戲區', '', [...LW(-9, PH - 1.5, -14)], 160]
].map(([t, c, p, mx, o]) => { if (/far|jn/.test(c)) t = noH(t); const d = document.createElement('div'); d.className = 'lbl ' + c; d.textContent = t; { const g = o ? o.gap : c === 'far' ? 28 : 14, dx = o ? o.dx : c === 'far' ? 22 : 12; d.style.setProperty('--L', Math.hypot(g, dx) + 'px'); d.style.setProperty('--a', (Math.atan2(dx, g) * 180 / Math.PI) + 'deg') } hud.appendChild(d); return { d, p: new T.Vector3(...p), mx: mx || 3200, pri: o ? 1 : /^台北 101|雙星 D1/.test(t) ? 2 : 0, gap: o ? o.gap : c === 'road' ? 0 : c === 'far' ? 28 : 14, dx: o ? o.dx : c === 'road' ? 0 : c === 'far' ? 22 : 12, yb: c === 'yb' } });
function roomLabels() {
  for (let i = L.length - 1; i >= 0; i--)if (L[i].room) { L[i].d.remove(); L.splice(i, 1) }
  for (const [t, x, z, y] of IN.R) { const d = document.createElement('div'); d.className = 'lbl room'; { const [n, m] = t.split('\n'); const bn = document.createElement('b'); bn.textContent = n; d.appendChild(bn); if (m) { const im = document.createElement('i'); im.textContent = m; d.appendChild(im) } else d.classList.add('nd'); if (/比例尺/.test(n)) d.classList.add('sb') } d.style.setProperty('--L', Math.hypot(10, 8) + 'px'); d.style.setProperty('--a', (Math.atan2(8, 10) * 180 / Math.PI) + 'deg'); hud.appendChild(d); L.push({ d, p: new T.Vector3(...LW(x, IN.FY + (y == null ? .4 : y), z)), mx: 80, gap: 10, dx: 8, room: 1, ln: t.split('\n'), pri: /\n|比例尺/.test(t) ? 1 : 0 }) }
}
roomLabels();
const v3 = new T.Vector3();
let lf = 0, lf2 = false; const occRay = new T.Raycaster(), occDir = new T.Vector3(), lastOccPos = new T.Vector3(1e9, 1e9, 1e9); let lastOccVis = null;
/* 標籤有沒有被雄鋒大樓擋住。只試會擋視線的零件，視線沒碰到大樓外框的標籤直接略過；太遠或不在畫面附近的標籤也不算 */
let OCB = null;
function occBox() {
  OCB = { list: [], box: new T.Box3(), inv: new T.Matrix4() }; tower.updateMatrixWorld(true); OCB.inv.copy(tower.matrixWorld).invert(); const m = new T.Matrix4(), b = new T.Box3();
  tower.traverse(o => { if (!o.isMesh || o.material.transparent || o.material.side === T.DoubleSide) return; OCB.list.push(o); const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
    for (let i = 0, n = o.isInstancedMesh ? o.count : 1; i < n; i++) { if (o.isInstancedMesh) o.getMatrixAt(i, m); else m.identity(); m.premultiply(o.matrixWorld).premultiply(OCB.inv); OCB.box.union(b.copy(g.boundingBox).applyMatrix4(m)) } });
  OCB.box.expandByScalar(.5)
}
const occA = new T.Vector3(), occHit = [], occLR = new T.Ray(), occSort = (a, b) => (b.occN | 0) - (a.occN | 0);
function occl() {
  const dh = hud.classList.contains('dh'), c = cam.position; if (!OCB) occBox(); OCB.list.sort(occSort);   /* 常擋到的零件先試 */
  for (const l of L) {
    l.occ = false; if (!tower.visible || (l.yb && !YB.visible) || (l.room && !dh)) continue; const d = c.distanceTo(l.p); if (d >= l.mx) continue;
    occDir.subVectors(l.p, c).normalize(); occLR.origin.copy(c); occLR.direction.copy(occDir); occLR.applyMatrix4(OCB.inv);
    if (!OCB.box.containsPoint(occLR.origin)) { const h = occLR.intersectBox(OCB.box, occA); if (!h || h.distanceTo(occLR.origin) > d - 3) continue }
    occRay.set(c, occDir); occRay.far = d - 3;
    for (const o of OCB.list) { if (!o.visible || o.parent && !o.parent.visible) continue; occHit.length = 0; o.raycast(occRay, occHit); if (occHit.length) { l.occ = true; o.occN = (o.occN | 0) + 1; break } }
  }
}
let TBX = null, LK = null, UIR = null; const camDir = new T.Vector3();
function labels() {
  const w = view.clientWidth, h = view.clientHeight; const inside = (Math.hypot(cam.position.x - SITE.x, cam.position.z - SITE.z) < 22 && cam.position.y < 12) || (tower.visible && cam.position.distanceTo(IN.C) < IN.P.rad); hud.style.display = inside ? 'none' : ''; if (inside || hud.classList.contains('m2')) return;
  if ((++lf % 12 === 1 || cam.position.distanceToSquared(lastOccPos) > 2500) && (cam.position.distanceToSquared(lastOccPos) > .25 || tower.visible !== lastOccVis)) { lastOccPos.copy(cam.position); lastOccVis = tower.visible; occl(); lf2 = true }
  cam.getWorldDirection(camDir);
  const cand = [];
  for (const l of L) {
    const near = cam.position.distanceToSquared(l.p) < l.mx * l.mx && !l.occ && !l.rn; if (near) v3.copy(l.p).project(cam);   /* 太遠的先剔除，不必投影 */
    const vis = near && v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1 && !(l.blk && curK === 'bld') && !(l.yb && (!YB.visible || document.body.classList.contains('deco') || (IG.visible && isI(curK))));
    if (!vis) { l.d.style.display = 'none'; continue }
    l.sx = (v3.x * .5 + .5) * w; l.sy = (-v3.y * .5 + .5) * h; l.dist = cam.position.distanceTo(l.p); cand.push(l)
  }
  // 標籤避讓：主建案優先，其次由近到遠；與已放置的標籤重疊就先隱藏
  cand.sort((a, b) => (b.d.classList.contains('main') - a.d.classList.contains('main')) || ((b.pri | 0) - (a.pri | 0)) || a.dist - b.dist);
  /* 後方標籤別穿透前方的建築（Sean 2026/12/23）：錨點被樓擋住，或標籤框會蓋在更近的樓上，就不顯示。正在看的那棟（📍）不套用 */
  if (typeof FIND !== 'undefined' && FIND.hidden && (lf2 || LK === null || cand.some(l => l.bh === undefined))) { lf2 = false; const c = cam.position;
    for (const l of cand) { if (l.room || l.pri === 9 || l.d.classList.contains('main') && l.dist < 500) { l.bh = false; continue } const e = /jn|main|far|sch/.test(l.d.className) ? 32 : 8; l.bh = FIND.hidden(c.x, c.y, c.z, l.p.x, l.p.y, l.p.z, e, l.p);
      if (!l.bh) for (const k of [-.4, 0, .4]) { v3.set((l.sx + l.dx + k * (l.W || 60)) / w * 2 - 1, 1 - (l.sy - l.gap - 3) / h * 2, .5).unproject(cam).sub(c); const H = Math.hypot(v3.x, v3.z), R = Math.hypot(l.p.x - c.x, l.p.z - c.z); if (H < 1e-6) continue; v3.multiplyScalar(R / H); if (FIND.hidden(c.x, c.y, c.z, c.x + v3.x, c.y + v3.y, c.z + v3.z, Math.max(e, R * .06), l.p)) { l.bh = true; break } } } }
  for (let i = cand.length; i--;) if (cand[i].bh) { cand[i].d.style.display = 'none'; cand.splice(i, 1) }
  const placed = [];
  /* 介面避讓（Sean 2026/12/23）：標題、模式切換、右上按鈕、下方控制列的範圍不放標籤 */
  if (!UIR || lf % 20 === 1) { const v = view.getBoundingClientRect(); UIR = []; for (const q of ['#top h1', '#top p', '#modesw', '#compass', '#tog>button', '#togm', '#bar', '#mmap', '#bldp', '#homep', '#backb', '#homeb', '#bldmin', '#cap']) for (const e of document.querySelectorAll(q)) { const b = e.getBoundingClientRect(); if (b.width && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > .05) { let x1 = b.right; if (/^#top/.test(q)) { const g = document.createRange(); g.selectNodeContents(e); x1 = Math.min(x1, g.getBoundingClientRect().right) } UIR.push([b.left - v.left, b.top - v.top, x1 - v.left, b.bottom - v.top]) } } const m = document.getElementById('compass').getBoundingClientRect(); if (m.height && m.top - v.top > 20) UIR.push([0, 0, w, m.top - v.top - 4]) }   /* 狀態列與它下方的模糊區也不放標籤 */
  const off = (x, W) => x < -W * .3 || x + W > w + W * .3;   /* 超過三成在畫面外就不顯示 */
  const onUI = (a, b, c, d) => UIR.some(p => a < p[2] + 3 && c > p[0] - 3 && b < p[3] + 3 && d > p[1] - 3);
  /* 標籤穩定（Sean 12/22）：鏡頭轉不到 45°、俯仰不到 20°、遠近不到 1.4 倍時，沿用上次顯示/隱藏的決定，只跟著移動，不重新避讓 */
  { const az = Math.atan2(camDir.x, camDir.z), po = Math.asin(Math.max(-1, Math.min(1, camDir.y))), ds = cam.position.distanceTo(ctl.target) + .01; let da = LK && Math.abs(az - LK.az); if (da > Math.PI) da = 2 * Math.PI - da;
    if (!LK || anim || LK.k !== curK || LK.n !== L.length || da > Math.PI / 4 || Math.abs(po - LK.po) > .35 || ds / LK.ds > 1.4 || LK.ds / ds > 1.4) LK = { az, po, ds, k: curK, n: L.length, m: new Map() } }
  /* 遠處標籤別擋到近景（Sean）：比大樓遠的標籤，框框蓋到大樓（塔身、基座兩個框）在畫面上的範圍就不顯示 */
  const tRs = []; let tD = 0; if (tower.visible && Math.hypot(cam.position.x - SITE.x, cam.position.z - SITE.z) > 24) {   /* 人就站在大樓上（頂樓）時不套用，否則 101 等標籤全部消失 */
    if (!TBX) TBX = [[-17, PH, -13.4, 17, CORE_TOP + 22, 13.4], [-18, 0, -13.4, 18, PH + 6, 17]]; tD = cam.position.distanceTo(SITE.p3 || (SITE.p3 = new T.Vector3(SITE.x, 60, SITE.z))) + 20;
    for (const q of TBX) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9, front = false; for (let i = 0; i < 8; i++) { v3.set(q[i & 1 ? 3 : 0], q[i & 2 ? 4 : 1], q[i & 4 ? 5 : 2]); tower.localToWorld(v3); if (v3.clone().sub(cam.position).dot(camDir) > 0) front = true; v3.project(cam); const x = (v3.x * .5 + .5) * w, y = (-v3.y * .5 + .5) * h; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y) } if (front) tRs.push([a, b, c, d]) } }
  /* 101 的塔身（和煙火）不要被別的標籤蓋住 */
  const kp = []; { const t = [[-34, 60], [34, 60], [-34, 505], [34, 505]].map(([o, y]) => { const a = Math.atan2(T101[0] - cam.position.x, -(T101[1] - cam.position.z)); v3.set(T101[0] + Math.cos(a) * o, y, T101[1] + Math.sin(a) * o); const f = v3.clone().sub(cam.position).dot(camDir) > 0; v3.project(cam); return [(v3.x * .5 + .5) * w, (-v3.y * .5 + .5) * h, f] }); const y0 = t[2][1], y1 = t[0][1]; if (t.every(q => q[2]) && y1 - y0 > 24) kp.push([Math.min(t[0][0], t[1][0]), y0, Math.max(t[0][0], t[1][0]), y1]) }
  const on101 = (l, x0, y0) => !l.room && kp.length && cam.position.distanceTo(l.p) > 900 && x0 < kp[0][2] && x0 + l.W > kp[0][0] && y0 < kp[0][3] && y0 + l.H > kp[0][1] + 6;
  for (const l of cand) {
    if (LK.m.has(l)) { const on = LK.m.get(l); l.d.style.display = on ? '' : 'none'; if (on) { l.d.style.transform = `translate(${l.sx}px,${l.sy}px) translate(calc(-50% + ${l.dx}px),calc(-100% - ${l.gap}px))`; const x0 = l.sx + l.dx - l.W / 2, y0 = l.sy - l.gap - l.H; if (!l.room && (on101(l, x0, y0) || onUI(x0, y0, x0 + l.W, y0 + l.H) || off(x0, l.W) || placed.some(p => x0 < p[2] - 4 && x0 + l.W > p[0] + 4 && y0 < p[3] - 4 && y0 + l.H > p[1] + 4))) l.d.style.display = 'none'; else placed.push([x0, y0, x0 + l.W, y0 + l.H]) } continue }   /* 沿用舊決定時若轉到互相疊住，後面的先藏 */
    if (l.room ? document.getElementById('hud').classList.contains('dh') : !l.wm) { l.wm = 1; if (l.d.style.display === 'none') l.d.style.display = ''; if (l.d.offsetWidth) { l.W = l.d.offsetWidth; l.H = l.d.offsetHeight } }   /* 房間標籤（兩行小字）用實際尺寸算避讓 */
    if (!l.W) { const ln = l.ln || l.d.textContent.split('\n'), fs = l.room ? 11 : 13; l.W = Math.max(...ln.map(x => [...x].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? fs : fs * .58), 0))) + 18; l.H = ln.length * fs * 1.3 + 8 }
    const x0 = l.sx + l.dx - l.W / 2, y0 = l.sy - l.gap - l.H, r = [x0, y0, x0 + l.W, y0 + l.H];
    if (!l.room && !l.d.classList.contains('main') && l.dist > tD && tRs.some(tR => r[0] < tR[2] && r[2] > tR[0] && r[1] < tR[3] && r[3] > tR[1])) { l.d.style.display = 'none'; LK.m.set(l, 0); continue }
    if (!l.room && (off(x0, l.W) || on101(l, x0, y0))) { l.d.style.display = 'none'; continue }
    if (placed.some(p => r[0] < p[2] + 4 && r[2] > p[0] - 4 && r[1] < p[3] + 2 && r[3] > p[1] - 2)) { l.d.style.display = 'none'; LK.m.set(l, 0); continue }
    LK.m.set(l, 1); placed.push(r); l.d.style.display = ''; l.d.style.transform = `translate(${l.sx}px,${l.sy}px) translate(calc(-50% + ${l.dx}px),calc(-100% - ${l.gap}px))`
  }
}
const needle = document.getElementById('needle'), needleN = document.getElementById('needle-n'), N = new T.Vector3(0, 0, -1);
function compass() {
  const f = new T.Vector3().subVectors(ctl.target, cam.position); f.y = 0; f.normalize(); const r = new T.Vector3(-f.z, 0, f.x);
  const a = Math.atan2(N.dot(r), N.dot(f)) * 180 / Math.PI; needle.setAttribute('transform', `rotate(${a})`); needleN.setAttribute('transform', `rotate(${-a} 0 -20.7)`)   /* N 字保持正立 */
}
