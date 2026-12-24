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
  ['4 米退縮人行步道', '', [...((p) => [p[0], 4, p[1]])(SW(-38, 19))], 350],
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
  ['台64 大漢溪橋', 'road', [P(700, 120)[0], 28, P(700, 120)[1]]],
  ...LMK.map(l => [l.name, 'far', [l.x, l.top + 4, l.z], 22000]),
  ...JN.labels,
  ['七星山（1120 m）', 'far', TER.peak(25.1706, 121.5534), 40000],
  ['大屯山（1092 m）', 'far', TER.peak(25.1772, 121.5224), 40000],
  ['面天山（977 m）', 'far', TER.peak(25.1741, 121.5049), 40000],
  ['觀音山 硬漢嶺（616 m）', 'far', TER.peak(25.1358, 121.4263), 40000],
  ['新北大橋（塔高 136 m）', 'far', [NB.top.x, NB.top.y + 4, NB.top.z], 9000],
  ['淡江大橋（被觀音山遮住）', 'far', [TK.c.x, 215, TK.c.z], 30000],
  ['大稻埕煙火施放河段', 'far', [...((q) => [q[0], 60, q[1]])(GEO(25.0594, 121.5067))], 30000],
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
    const near = cam.position.distanceToSquared(l.p) < l.mx * l.mx && !l.occ; if (near) v3.copy(l.p).project(cam);   /* 太遠的先剔除，不必投影 */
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
  if (!UIR || lf % 20 === 1) { const v = view.getBoundingClientRect(); UIR = []; for (const q of ['#top h1', '#top p', '#modesw', '#compass', '#tog>button', '#togm', '#bar', '#mmap', '#bldp', '#homep', '#backb', '#bldmin']) for (const e of document.querySelectorAll(q)) { const b = e.getBoundingClientRect(); if (b.width && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > .05) { let x1 = b.right; if (/^#top/.test(q)) { const g = document.createRange(); g.selectNodeContents(e); x1 = Math.min(x1, g.getBoundingClientRect().right) } UIR.push([b.left - v.left, b.top - v.top, x1 - v.left, b.bottom - v.top]) } } const m = document.getElementById('compass').getBoundingClientRect(); if (m.height && m.top - v.top > 20) UIR.push([0, 0, w, m.top - v.top - 4]) }   /* 狀態列與它下方的模糊區也不放標籤 */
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

/* ---------- 視角 ---------- */
const sx = SITE.x, sz = SITE.z, st = P(420, 640);

const FP = (p, t) => { const P0 = new T.Vector3(...p), d = new T.Vector3(...t).sub(P0).normalize().multiplyScalar(.3); return { p, t: [P0.x + d.x, P0.y + d.y, P0.z + d.z] } };
// 頂樓觀景站位：依官方 RF 公設圖，只站在戶外可到的地方——前半部空中電動車道邊、兩側翼背半部屋頂平台；挑目標方向那一側、走到欄杆邊
const RFSPOT = (() => {
  const regs = [[-14.2, 14.2, 3.6, 10.3], [-4.2, 4.2, 10.3, 12.4], [8.7, 13.2, -9.8, -4.3], [-14.2, -8.1, -9.8, -4.3]], C = [];
  regs.forEach(([x0, x1, z0, z1], ri) => { for (let x = x0; x <= x1 + .01; x += 1.1)for (let z = z0; z <= z1 + .01; z += 1.1)C.push([x, z, ri < 2 ? 'front' : 'wing']) });   /* front＝前側平台（新圖未標用途）、wing＝側翼屋頂平台 */
  const rc = new T.Raycaster(), o = new T.Vector3(), d = new T.Vector3(), Y = CORE_TOP + 3.0;
  const vis = o => { for (; o; o = o.parent) if (!o.visible) return false; return true };   /* 夜景洗牆光等隱藏群組裡的物件不算遮擋 */
  const blocked = h => h.some(x => { const m = x.object.material; return vis(x.object) && !(m && m.transparent && m.opacity < .6) });
  return (tx, tz, only) => {
    tower.updateMatrixWorld(true); const l = tower.worldToLocal(new T.Vector3(tx, 0, tz)), L = Math.hypot(l.x, l.z), dx = l.x / L, dz = l.z / L; let best = null, bs = -1e9;
    for (const [x, z, g] of C) {
      if (only && g !== only) continue;
      if (only && [[5.4, 12.3], [-5.4, 12.3], [10.4, 11.9], [-10.4, 11.9], [12.8, 11.8], [-12.8, 11.8], [15.7, 11.8], [-15.7, 11.8], [16, 3.5], [-16, 3.5]].some(([px, pz]) => { const vx = px - x, vz = pz - z, L2 = Math.hypot(vx, vz); return L2 < 5 && (vx * dx + vz * dz) / L2 > .7 })) continue;   /* 前方 45° 內 5 m 有柱子／頂冠框架就不站 */
      if (!only && x * dx + z * dz < 0) continue; o.set(...LW(x, Y, z)); let free = 0, n = 0;
      for (const ha of only ? [-.62, -.45, -.3, -.15, 0, .15, .3, .45, .62] : [-.2, -.1, 0, .1, .2]) for (const va of only ? [-.08, 0, .1, .25, .4] : [-.06, 0, .05]) {   /* 夕陽出圖要整個畫面都不被擋：掃更寬的角度＋上方 */
        const a = Math.atan2(dx, dz) + ha, ld = new T.Vector3(Math.sin(a), 0, Math.cos(a)), wp = new T.Vector3(...LW(x + ld.x, Y, z + ld.z)).sub(o); wp.y = 0; wp.normalize(); wp.y = va; wp.normalize();
        rc.set(o, wp); rc.far = 45; n++; { const hs = rc.intersectObject(tower, true).filter(x => vis(x.object) && !(x.object.material && x.object.material.transparent && x.object.material.opacity < .6)); if (!hs.length) free++; else if (only) free += Math.min(.9, hs[0].distance / 40) }   /* 夕陽：遮擋物越遠越好（柱子貼在旁邊扣分最多） */
      }
      const sc = free / n + .004 * (x * dx + z * dz); if (sc > bs) { bs = sc; best = [x, z] }
    }
    return LW(best[0], Y, best[1])
  }
})();
/* 頂樓站位要對整棟大樓打上千條射線（約 1 秒），改成第一次用到該視角時才算 */
const RE = (tx, ty, tz, zoom) => { let c = null; const f = () => c || (c = FP(RFSPOT(tx, tz), [tx, ty, tz])); return { get p() { return f().p }, get t() { return f().t }, zoom: zoom || 1 } };
const IV = (u, v, lu, lv, h = 1.55) => { const [x, z] = IN.PT(u, v), [a, b] = IN.PT(lu, lv); return FP(LW(x, IN.FY + h, z), LW(a, IN.FY + .75, b)) };
function IVIEWS() {
  const o = {}, big = IN.P.rad > 7, sx = -Math.sign(IN.cx), sz = -Math.sign(IN.cz);
  const por = view.clientWidth < view.clientHeight; o.iplan = por ? { p: LW(IN.cx + sx * (big ? 1.6 : 1), IN.FY + (big ? 21 : 14), IN.cz + sz * (big ? 5.3 : 3.8)), t: LW(IN.cx + sx * (big ? 1 : .6), IN.FY, IN.cz + sz * (big ? .1 : .2)) } : { p: LW(IN.cx + sx * (big ? 3 : 2), IN.FY + (big ? 20 : 16), IN.cz + sz * (big ? 11 : 9)), t: LW(IN.cx + sx * (big ? 1.2 : .8), IN.FY, IN.cz + sz * (big ? 4.5 : 3.5)) };
  if (IN.P && IN.P.r3) { const [px, pz] = IN.PT(770, -295), [tx, tz] = IN.PT(825, 200); o.icook = { p: LW(px, IN.FY + 2.55, pz), t: LW(tx, IN.FY + 2.15, tz) } } else o.icook = o.iplan;
  for (let i = 0; i < 10; i++) { const w = IN.P.views[i]; o['i' + i] = w ? IV(w[1], w[2], w[3], w[4]) : o.iplan }
  { const s = Math.sign(IN.cz) || 1, y = IN.FY + 1.55; o.i9 = FP(LW(1.2, y, s * .55), LW(-3.4, y - .25, -s * .62)) }   /* 標準層梯廳：從走道往電梯、天井窗看 */
  o.iroom = o.iplan;   /* 點平面圖標籤時才算（js/find.js room2） */
  return o
}
const V = {
  ...IVIEWS(), bq: (() => { const [x, z] = GEO(25.016, 121.465); return RE(x, 90, z, 1.3) })(), tp: (() => { const [x, z] = GEO(25.045, 121.52); return RE(x, 90, z, 1.5) })(), xz: (() => { const [x, z] = GEO(25.061, 121.452); return RE(x, 110, z, 1.3) })(), mtn: (() => { const q = TER.peak(25.1766, 121.5222); return RE(q[0], 500, q[2], 1.4) })(), fwv: (() => { const [dx, dz] = GEO(25.0594, 121.5067); return RE(dx, 190, dz, 1.6) })(), tk: RE(TK.c.x, 230, TK.c.z, 2.4), rooftop: { p: LW(-14, CORE_TOP + 30, -30), t: LW(0, CORE_TOP, 0) }, drive: { p: [...((p) => [p[0], 9, p[1]])(__GLOCAL(-9, -46))], t: [...((p) => [p[0], 1, p[1]])(__GLOCAL(-13, -15))] },
  roof: RE(T101[0], 170, T101[1], 3),   // 站在屋頂平台欄杆邊朝 101
  unit: null,
  offi: { p: LW(-40, 26, 165), t: LW(0, 58, 0), zoom: 1.12 },
  hero: { p: [...((p) => [p[0], 15, p[1]])(SW(20, -58))], t: [sx, 72, sz] },
  garden: { p: [...((p) => [p[0], 62, p[1]])(SW(-22, 108))], t: [...((p) => [p[0], 0, p[1]])(SW(-2, 52))] },
  width: { p: [...((p) => [p[0], 30, p[1]])(SW(4, -38))], t: [...((p) => [p[0], 0, p[1]])(SW(0, 8))] },
  street: { p: [...((p) => [p[0], 9, p[1]])(SW(-50, 2))], t: [...((p) => [p[0], 6, p[1]])(SW(8, 20))] },
  aerial: { p: [sx - 620, 520, sz + 760], t: [sx + 120, 0, sz - 40] },
  river: { p: [P(900, 300)[0], 90, P(900, 300)[1]], t: [sx, 50, sz] },
  entrance: { p: LW(0, 3, 44), t: LW(0, 7.5, 14) },
  lobby: { p: LW(5.6, 2, 13.5), t: LW(-1.5, 3, 4.5) },
  get a1f() { return AMEN.view(1) }, get a2f() { return AMEN.view(2) }, get a3f() { return AMEN.view(3) },
  plan: { p: [sx + 120, 2300, sz + 40], t: [sx + 120, 0, sz] },
  /* 台北市新高樓：信義計畫區從江子翠方向（西側）看、台北車站從南側看 */
  xy: { p: [7450, 330, 60], t: [8950, 130, -20] },
  ts: { p: [3700, 330, -20], t: [3700, 130, -1520] },
  ybv: { p: [sx + 40, 1150, sz + 620], t: [sx, 0, sz + 60] }
};
let anim = null;
function go(k) {
  const v = V[k]; cam.zoom = v.zoom || 1; cam.updateProjectionMatrix(); anim = { t0: performance.now(), p0: cam.position.clone(), t0v: ctl.target.clone(), p1: new T.Vector3(...v.p), t1: new T.Vector3(...v.t) };
  document.querySelectorAll('#views button:not(#v-door):not(#v-udoor):not(#v-style):not(#v-din):not(#v-airmode)').forEach(b => b.classList.toggle('on', b.id === 'v-' + k));
  document.querySelectorAll('#airbar button[data-av]').forEach(b => b.classList.toggle('on', b.dataset.av === k));
  curK = k; sheetOff = false; sheetSync(); titleFor(k); saveV(); DIM.visible = k === 'width'; IG.visible = isI(k) || k === 'unit';   // 室內模型只在室內與住戶視野時顯示，免得從外觀看到穿出立面
  if (!(k === 'unit' || k === 'home' || isI(k))) document.getElementById('unitp').classList.remove('open'); { const dh = k === 'iplan' || k === 'icook', am = k === 'a1f' ? 1 : k === 'a2f' ? 2 : k === 'a3f' ? 3 : 0; tower.visible = !dh && !am; AMEN.show(am); if (k === 'ybv' && !YB.visible) document.getElementById('v-yb').click(); IN.ceil.visible = !dh; if (IN.shadowCeil) IN.shadowCeil.visible = dh; if (IN.sbar) IN.sbar.visible = dh; (IN.arcs || []).forEach(a => a.visible = dh); hud.classList.toggle('dh', dh) } ufc(); if (typeof applyLit === 'function') applyLit(); if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.updateVisibility(isI(curK)); if (typeof AIRFLOW !== 'undefined') AIRFLOW.updateVisibility(isI(curK) || curK === 'unit'); markShadow(false, IG.visible); if (typeof MM !== 'undefined') MM.dirty = true
}
let curK = 'hero';
/* 建案／找我家的資訊面板＝底部卡片：開著時取代戶別與視角兩列，只留分頁列；點分頁就收起卡片（Sean 2026/12/23 版面優化） */
let sheetOff = false;
function sheetSync() { document.body.classList.toggle('sheet', !sheetOff && (curK === 'home' || curK === 'bld')); document.body.classList.toggle('shome', !sheetOff && curK === 'home'); }
/* 左上文字（Sean 2026/12/23：適時顯示、隱藏或變動）：首頁顯示建案名，動手轉畫面後淡出；換視角時改顯示視角名稱與朝向，4 秒後淡出；底部卡片已有名稱時不顯示 */
const TTL = { e: document.getElementById('top'), h: document.querySelector('#top h1'), s: document.querySelector('#top p'), t: 0 }; TTL.h0 = TTL.h.textContent; TTL.s0 = TTL.s.textContent;
function titleFor(k) {
  clearTimeout(TTL.t); const card = k === 'home' || k === 'bld', b = document.getElementById('v-' + k), v = V[k];
  if (k === 'hero') { TTL.h.textContent = TTL.h0; TTL.s.textContent = TTL.s0 }
  else if (b && !card) { const dx = v.t[0] - v.p[0], dz = v.t[2] - v.p[2], down = (v.p[1] - v.t[1]) / (Math.hypot(dx, dz) + .01); TTL.h.textContent = b.textContent.trim(); TTL.s.textContent = down > 1.5 ? '俯視' : '朝' + ['北', '東北', '東', '東南', '南', '西南', '西', '西北'][Math.round(((Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360) / 45) % 8] }
  TTL.e.classList.toggle('tfade', card || !b && k !== 'hero'); if (k !== 'hero') TTL.t = setTimeout(() => TTL.e.classList.add('tfade'), 4000)
}
view.addEventListener('pointerdown', e => { if (curK === 'hero' && e.target.tagName === 'CANVAS') { clearTimeout(TTL.t); TTL.t = setTimeout(() => TTL.e.classList.add('tfade'), 600) } });
function sheetPos(p, k) { const on = curK === k && !sheetOff; if (p.hidden === on) p.hidden = !on; if (!on) return; const u = document.getElementById('unitp').getBoundingClientRect(), a = u.height ? u : document.getElementById('tabs').getBoundingClientRect(), y = a.height ? Math.round(view.getBoundingClientRect().bottom - a.top + 7) + 'px' : 'calc(10px + env(safe-area-inset-bottom, 0px))'; if (p.style.bottom !== y) p.style.bottom = y }
const isI = k => /^i(plan|cook|room|\d)$/.test(k);
function ufc() { document.getElementById('ufc').textContent = `${UF}F ${UU}：${UNITS[UU][3]}（約離地 ${Math.round(PH + (UF - 5) * FH + 1.5)} m）`; const o = document.getElementById('unitp').classList.contains('open'); document.getElementById('usum').textContent = `${UF}F ${UU}・${UNITS[UU][3].split('，')[0]} ${o ? '▴' : '▾'}` }
function uopen(o) { const u = document.getElementById('unitp'); u.classList.toggle('open', o); document.getElementById('usum').setAttribute('aria-expanded', o); ufc() }
document.getElementById('usum').addEventListener('click', () => uopen(!document.getElementById('unitp').classList.contains('open')));
function ibtn() { const rn = FAM && IN.P.r3 ? { '第三房': '書房', '次臥': '孩子房' } : {}; IN.P.views.forEach((w, i) => { document.getElementById('v-i' + i).textContent = rn[w[0]] || w[0] }); document.getElementById('v-i9').textContent = '梯廳'; for (let i = 0; i < 9; i++)document.getElementById('v-i' + i).classList.toggle('nx', !IN.P.views[i]) }
let UF = 24, UU = 'A7';
function unitView(F, U) { const [, sd, sx] = UNITS[U], fy = PH + (F - 5) * FH, [x, z] = IN.win, dn = Math.hypot(sx, 1); const p = LW(x, fy + 1.5, z), t = LW(x + sx / dn * 300, fy - 28, z + sd / dn * 300); return FP(p, t) }
function setUnit(noGo) {
  buildInterior(UF, UU); r3ui(); drui(); Object.assign(V, IVIEWS()); roomLabels(); ibtn(); V.unit = unitView(UF, UU); document.getElementById('flsel').value = UF; document.getElementById('fl').value = UF;
  document.querySelectorAll('#unitp .ug button').forEach(b => { b.classList.toggle('on', b.dataset.u === UU); if (b.dataset.u === UU) { const g = b.parentElement; g.scrollLeft = Math.max(0, b.offsetLeft - g.offsetLeft - g.clientWidth / 2 + b.offsetWidth / 2) } });
  ufc(); if (!noGo) go(isI(curK) ? (curK !== 'iplan' && curK !== 'i9' && !IN.P.views[+curK.slice(1)] ? 'iplan' : curK) : 'unit'); markShadow(false, true); if (typeof MM !== 'undefined') MM.dirty = true
}
V.unit = unitView(UF, UU); ibtn();
// 房門／櫃門面板：點名稱選取，換種類與開向（立即重建，鏡頭不動），全開／全關
function togDC(q) { q.open = !q.open; DST[q.key] = q.open; DSEL = q.key; drui(); markShadow(false, true); if (typeof MM !== 'undefined') MM.dirty = true; if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.scheduleSolve(); if (typeof AIRFLOW !== 'undefined') AIRFLOW.scheduleSolve() }
function rebuildKeep() { setUnit(true); const dh = curK === 'iplan' || curK === 'icook'; tower.visible = !dh; IN.ceil.visible = !dh; if (IN.shadowCeil) IN.shadowCeil.visible = dh; if (IN.sbar) IN.sbar.visible = dh; (IN.arcs || []).forEach(a => a.visible = dh); if (typeof applyLit === 'function') applyLit(); if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.updateVisibility(isI(curK)); if (typeof AIRFLOW !== 'undefined') AIRFLOW.updateVisibility(isI(curK) || curK === 'unit'); markShadow(false, true); if (typeof MM !== 'undefined') MM.dirty = true }
function drui() {
  const q = (id) => document.getElementById(id); if (!q('drc')) return; const all = RDOORS.concat(CABS), sel = all.find(x => x.key === DSEL);
  const chip = (x) => `<button data-dk="${x.key}" class="${x === sel ? 'on' : ''}">${x.name}${(x.c ? x.c.t !== 'none' : 1) ? `<small>${x.open ? '開' : '關'}</small>` : ''}</button>`;
  q('drrow').hidden = !RDOORS.length; q('strow').hidden = !(FAM && IN.P && IN.P.r3); q('dustrow').hidden = !(FAM && IN.P && IN.P.r3); q('vacrow').hidden = !(FAM && IN.P && IN.P.r3); document.querySelectorAll('#stylep button[data-vac]').forEach(b => b.classList.toggle('on', b.dataset.vac === VAC)); document.querySelectorAll('#stylep button[data-du]').forEach(b => b.classList.toggle('on', b.dataset.du === DUST)); document.querySelectorAll('#stylep button[data-st]').forEach(b => b.classList.toggle('on', STOR.has(b.dataset.st))); q('cbrow').hidden = !CABS.length;
  q('drc').innerHTML = RDOORS.map(chip).join('') + '<button data-dall="d1">全開</button><button data-dall="d0">全關</button>';
  q('cbc').innerHTML = CABS.map(chip).join('') + '<button data-dall="c1">全開</button><button data-dall="c0">全關</button>';
  const dsel = sel && sel.c, csel = sel && !sel.c; q('drsub').hidden = !dsel; q('cbsub').hidden = !csel;
  if (dsel) {
    const c = sel.c, b = (a, t, on) => `<button data-da="${a}" class="${on ? 'on' : ''}">${t}</button>`; let h = b('t:swing', '平開門', c.t === 'swing') + b('t:slide', '推拉門', c.t === 'slide') + b('t:none', '不裝門', c.t === 'none');
    if (c.t === 'swing') h += b('o:in', '往房內開', c.o === sel.side) + b('o:out', '往外開', c.o !== sel.side) + b('h', '門軸換邊', 0);
    if (c.t === 'slide') h += b('p', '收到另一邊', 0) + b('f', '門片換到另一面', 0) + b('g:0', '木門', !c.g) + b('g:1', '玻璃門', !!c.g);
    if (c.t !== 'none') h += b('x', sel.open ? '關門' : '開門', 0); if (sel.bump) h += '<button disabled style="color:#ffb4a8;border-color:#ffb4a8">⚠ 開門會碰到家具</button>'; q('drs').innerHTML = h
  }
  if (csel) { const b = (a, t, on) => `<button data-ca="${a}" class="${on ? 'on' : ''}">${t}</button>`; q('cbs').innerHTML = sel.ty === 'lift' ? b('x', sel.open ? '放下床墊' : '掀起床墊', 0) : b('swing', '平開門片', sel.ty === 'swing') + b('slide', '推拉門片', sel.ty === 'slide') + b('x', sel.open ? '關櫃門' : '開櫃門', 0) }
}
{
  const sp = document.getElementById('stylep'); sp.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const all = RDOORS.concat(CABS), sel = all.find(x => x.key === DSEL);
    if (b.dataset.vac) { VAC = b.dataset.vac; try { localStorage.setItem('qiaolian-vac', VAC) } catch (_) { } rebuildKeep(); return }
    if (b.dataset.du) { DUST = b.dataset.du; try { localStorage.setItem('qiaolian-dust', DUST) } catch (_) { } rebuildKeep(); return }
    if (b.dataset.st) { const k = b.dataset.st; STOR.has(k) ? STOR.delete(k) : STOR.add(k); try { localStorage.setItem('qiaolian-stor', [...STOR].join(',')) } catch (_) { } rebuildKeep(); return }
    if (b.dataset.dk) { DSEL = DSEL === b.dataset.dk ? null : b.dataset.dk; drui(); return }
    if (b.dataset.dall) { const [g, v] = [b.dataset.dall[0], b.dataset.dall[1] === '1']; for (const x of (g === 'd' ? RDOORS : CABS)) { x.open = v; DST[x.key] = v } drui(); markShadow(false, true); if (typeof MM !== 'undefined') MM.dirty = true; if (g === 'd') { if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.scheduleSolve(); if (typeof AIRFLOW !== 'undefined') AIRFLOW.scheduleSolve() } return }
    if (b.dataset.da && sel && sel.c) {
      const [a, v] = b.dataset.da.split(':'), c = sel.c, o = DCFG[sel.key] = Object.assign({}, DCFG[sel.key] || {});
      if (a === 'x') { togDC(sel); return }
      if (a === 't') o.t = v; else if (a === 'o') o.o = v === 'in' ? sel.side : -sel.side; else if (a === 'h') o.h = c.h ? 0 : 1; else if (a === 'p') o.p = -c.p; else if (a === 'f') o.f = -c.f; else if (a === 'g') o.g = +v;
      saveDC(); rebuildKeep(); return
    }
    if (b.dataset.ca && sel && !sel.c) { if (b.dataset.ca === 'x') { togDC(sel); return } DCFG[sel.key] = { t: b.dataset.ca }; saveDC(); rebuildKeep(); return }
  })
}
drui();
document.getElementById('fl').addEventListener('input', e => { UF = +e.target.value; setUnit() });
document.getElementById('flsel').addEventListener('change', e => { UF = +e.target.value; setUnit() });
document.getElementById('bmin').addEventListener('click', e => { const m = document.getElementById('bar').classList.toggle('min'); e.currentTarget.textContent = m ? '▴' : '▾' });
{ const h = document.getElementById('hint'), off = () => h.classList.add('off'); setTimeout(off, 6000); view.addEventListener('pointerdown', off, { once: true }) }
document.getElementById('fdn').addEventListener('click', () => { UF = Math.max(5, UF - 1); setUnit() });
document.getElementById('fup').addEventListener('click', () => { UF = Math.min(35, UF + 1); setUnit() });
document.querySelectorAll('#unitp .ug button').forEach(b => b.addEventListener('click', () => { UU = b.dataset.u; setUnit(); uopen(false) }));
function setDin(d, init) { DIN = d; try { localStorage.setItem('qiaolian-dining', d) } catch (_) { } document.querySelectorAll('#stylep button[data-d]').forEach(b => b.classList.toggle('on', b.dataset.d === d)); if (!init) { setUnit(true); if (isI(curK)) go(curK) } }
setDin(DIN, 1);
let decoCat = 'decor';
const CAT_TITLES = { decor: '裝潢配置', light: '採光與光影', air: '💨 氣流模擬設定', doors: '門櫃與視角' };
function r3ui() { document.querySelectorAll('#stylep button[data-r]').forEach(b => b.classList.toggle('on', b.dataset.r === R3)); document.querySelectorAll('#stylep button[data-i]').forEach(b => b.classList.toggle('on', b.dataset.i === INS)); document.getElementById('insrow').hidden = !(IN.P && IN.P.r3 && (R3 === 'music' || FAM)); document.getElementById('r3row').hidden = !(IN.P && IN.P.r3) || FAM; document.querySelectorAll('#stylep button[data-p]').forEach(b => b.classList.toggle('on', (b.dataset.p === 'fam') === FAM)); document.getElementById('famrow').hidden = !(IN.P && IN.P.r3); document.getElementById('frdrow').hidden = !(IN.P && IN.P.r3); document.getElementById('barrow').hidden = DIN !== 'bar'; document.querySelectorAll('#stylep button[data-bh]').forEach(b => b.classList.toggle('on', b.dataset.bh === BARH)); document.querySelectorAll('#stylep button[data-fr]').forEach(b => b.classList.toggle('on', b.dataset.fr === FRD)); const mp = document.getElementById('meprow'), ms = document.getElementById('mepsub'), ar = document.getElementById('airrow'), cr = document.getElementById('cookrow'), hr = document.getElementById('hoodrow'), nr = document.getElementById('nbrrow'), wr = document.getElementById('windrow'), hasM = !!(IN.P && IN.P.r3), ta = document.getElementById('tab-air'), va = document.getElementById('v-airmode'); if (mp) mp.hidden = !hasM; if (ms) ms.hidden = !hasM || MEP === 'off'; if (ar) ar.hidden = !hasM || MEP === 'off'; if (cr) cr.hidden = !hasM || MEP === 'off'; if (nr) nr.hidden = !hasM || MEP === 'off'; if (ta) ta.hidden = !hasM; if (va) va.hidden = !hasM; if (!hasM && typeof decoCat !== 'undefined' && decoCat === 'air' && typeof setCat === 'function') setCat('decor'); document.querySelectorAll('#stylep button[data-mep]').forEach(b => b.classList.toggle('on', b.dataset.mep === MEP)); document.querySelectorAll('#stylep button[data-mepc]').forEach(b => b.classList.toggle('on', b.dataset.mepc === MEPC)); const mb = document.querySelector('#stylep button[data-mepb]'); if (mb) { mb.classList.toggle('on', MEPB === 'on'); mb.textContent = MEPB === 'on' ? 'B +1導氣（開）' : 'B +1打通省略' } const md = document.querySelector('#stylep button[data-mepd]'); if (md) { md.classList.toggle('on', MEPD === 'on'); md.textContent = MEPD === 'on' ? 'D 次臥支管（開）' : 'D 次臥支管（選配）' } const mk = document.querySelector('#stylep button[data-mepk]'); if (mk) { mk.classList.toggle('on', MEPK === 'guide'); mk.textContent = MEPK === 'guide' ? '🛡 防油煙隔開導流（開）' : '🛡 防油煙隔開導流' } if (typeof AIRFLOW !== 'undefined') { const af = AIRFLOW.getState(), ba = document.getElementById('v-air'), bh = document.getElementById('v-airh'), mu = document.querySelector('#stylep button[data-makeup]'); if (ba) ba.classList.toggle('on', !!af.pts); if (bh) bh.classList.toggle('on', !!af.heat); if (hr) hr.hidden = !hasM || MEP === 'off' || !af.cook; if (wr) wr.hidden = !hasM || MEP === 'off' || (!af.cook && af.neighbor === 'off'); document.querySelectorAll('#stylep button[data-cmode]').forEach(b => b.classList.toggle('on', b.dataset.cmode === af.cookMode)); document.querySelectorAll('#stylep button[data-hood]').forEach(b => b.classList.toggle('on', b.dataset.hood === af.hoodSpd)); document.querySelectorAll('#stylep button[data-nbr]').forEach(b => b.classList.toggle('on', b.dataset.nbr === af.neighbor)); if (mu) { const isCr = af.makeup === 'crack'; mu.classList.toggle('on', isCr); mu.textContent = isCr ? '🪟 陽台窗 開' : '🪟 陽台窗 關' } document.querySelectorAll('#stylep button[data-wind]').forEach(b => b.classList.toggle('on', b.dataset.wind === af.wind)) } if (typeof ventUI === 'function') ventUI() }
r3ui();
function setFam(f) { FAM = f; try { localStorage.setItem('qiaolian-plan', f ? 'fam' : 'show') } catch (_) { } if (f) { applyStyle('nordic'); setDin('bar', 1) } setUnit(true); if (isI(curK)) go(curK); ibtn() }
function setR3(r) { R3 = r; try { localStorage.setItem('qiaolian-r3', r) } catch (_) { } setUnit(true); if (isI(curK)) go(curK) }
let curT = 'ext'; function saveV() { try { localStorage.setItem('qiaolian-view', JSON.stringify({ k: curK, t: curT, F: UF, U: UU, n: night })) } catch (_) { } }
let SPH = null; function decoMode(on) {
  const sp = document.getElementById('stylep'), d = document.getElementById('deco'); if (!SPH) SPH = [sp.parentNode, sp.nextSibling];
  if (on === document.body.classList.contains('deco')) return; document.body.classList.toggle('deco', on); d.hidden = !on;
  if (on) { document.getElementById('decoslot').appendChild(sp); sp.hidden = false } else { SPH[0].insertBefore(sp, SPH[1]); sp.hidden = true; document.getElementById('v-style').classList.remove('on') }
  requestAnimationFrame(() => size())
}
let FS = false; function setFS(f) { FS = f; document.body.classList.toggle('fs', f); const b = document.getElementById('v-fs'); b.querySelector('span').textContent = f ? '結束全螢幕' : '全螢幕'; b.setAttribute('aria-label', f ? '結束全螢幕' : '全螢幕'); b.classList.toggle('on', f); if (f) window.scrollTo(0, 0); decoMode(curT === 'a7' && !f); requestAnimationFrame(() => size()) }
document.getElementById('v-fs').addEventListener('click', () => setFS(!FS));
/* 手機：建案資料不占版面，從「⋯」打開（Sean 2026/12/23） */
document.getElementById('v-info').addEventListener('click', () => { closeTogM(); document.body.classList.add('info'); document.querySelector('main').scrollTop = 0 });
document.getElementById('info-x').addEventListener('click', () => document.body.classList.remove('info'));
addEventListener('keydown', e => { if (e.key === 'Escape') document.body.classList.remove('info') });
document.getElementById('decoh').addEventListener('click', () => { const d = document.getElementById('deco'), c = d.classList.toggle('col'); document.body.classList.toggle('dcol', c); const h = document.getElementById('decoh'); h.setAttribute('aria-expanded', !c); h.querySelector('i').textContent = c ? '▴ 展開' : '▾ 收合'; requestAnimationFrame(() => size()) });
function closeTogM() { const tm = document.getElementById('togm'), vm = document.getElementById('v-more'); if (tm) tm.hidden = true; if (vm) { vm.setAttribute('aria-expanded', 'false'); vm.classList.remove('on') } }
function setAirFocus(on) {
  const active = !!on && !!(IN.P && IN.P.r3);
  const was = document.body.classList.contains('airfocus');
  document.body.classList.toggle('airfocus', active);
  const ab = document.getElementById('airbar'); if (ab) ab.hidden = !active;
  const va = document.getElementById('v-airmode'); if (va) va.classList.toggle('on', active);
  if (active) {
    closeTogM();
    if (MEP === 'off') { MEP = 'xray'; try { localStorage.setItem('qiaolian-mep', MEP) } catch (_) { } }
    const d = document.getElementById('deco');
    if (d && d.classList.contains('col')) { d.classList.remove('col'); document.body.classList.remove('dcol'); const h = document.getElementById('decoh'); if (h) { h.setAttribute('aria-expanded', 'true'); const i = h.querySelector('i'); if (i) i.textContent = '▾ 收合' } }
    if (typeof AIRFLOW !== 'undefined' && AIRFLOW.setLegendExpanded) AIRFLOW.setLegendExpanded(true);
    document.querySelectorAll('#airbar button[data-av]').forEach(b => b.classList.toggle('on', b.dataset.av === curK));
  } else {
    if (typeof AIRFLOW !== 'undefined' && AIRFLOW.setLegendExpanded) AIRFLOW.setLegendExpanded(false);
    if (curK === 'icook' && curT === 'a7') go('iplan');
  }
  /* 風管、透視天花、氣流粒子只在氣流模擬時顯示：進出時重建室內 */
  if (was !== active && typeof rebuildKeep === 'function' && IN.P && IN.P.r3) rebuildKeep();
  requestAnimationFrame(() => size());
}
function setCat(cat) {
  if (cat === 'air' && !(IN.P && IN.P.r3)) cat = 'decor';
  decoCat = cat;
  const sp = document.getElementById('stylep'); if (sp) sp.dataset.cat = cat;
  document.querySelectorAll('#decotabs button').forEach(b => b.classList.toggle('on', b.dataset.cat === cat));
  const dt = document.getElementById('decot'); if (dt) dt.textContent = CAT_TITLES[cat] || '空間設定';
  setAirFocus(cat === 'air' && curT === 'a7');
}
{
  const vm = document.getElementById('v-more'), tm = document.getElementById('togm'), tg = document.getElementById('tog');
  if (vm && tm) {
    vm.addEventListener('click', e => { e.stopPropagation(); const open = tm.hidden; tm.hidden = !open; vm.setAttribute('aria-expanded', String(open)); vm.classList.toggle('on', open) });
    document.addEventListener('click', e => { if (!tm.hidden && !tg.contains(e.target)) closeTogM() });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !tm.hidden) closeTogM() });
  }
  const dtb = document.getElementById('decotabs');
  if (dtb) dtb.addEventListener('click', e => { const b = e.target.closest('button[data-cat]'); if (b) setCat(b.dataset.cat) });
  const vam = document.getElementById('v-airmode');
  if (vam) vam.addEventListener('click', () => { setCat('air'); if (FS) { const sp = document.getElementById('stylep'), sb = document.getElementById('v-style'); if (sp) sp.hidden = false; if (sb) sb.classList.add('on') } });
  const ab = document.getElementById('airbar');
  if (ab) ab.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'v-airexit') setCat('decor'); else if (b.dataset.av) go(b.dataset.av) });
  const arm = document.getElementById('airref-m'), arx = document.getElementById('airref-x'), aro = document.getElementById('airref-ok');
  if (arm) {
    const closeRef = () => { arm.hidden = true };
    if (arx) arx.addEventListener('click', closeRef);
    if (aro) aro.addEventListener('click', closeRef);
    arm.addEventListener('click', e => { if (e.target === arm) closeRef() });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !arm.hidden) closeRef() });
  }
}
function tab(t) { curT = t; document.body.dataset.tab = t; decoMode(t === 'a7' && !FS); if (t === 'a7' && typeof isI === 'function' && !isI(curK)) setTimeout(() => go('iplan'), 0); setAirFocus(t === 'a7' && decoCat === 'air'); document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); document.querySelectorAll('#views button').forEach(b => b.classList.toggle('hide', !b.dataset.g.split(' ').includes(t))); document.getElementById('views').scrollLeft = 0 }
document.querySelectorAll('#tabs button[data-tab]').forEach(b => b.addEventListener('click', () => { sheetOff = true; sheetSync(); tab(b.dataset.tab) })); tab('ext');
Object.keys(V).forEach(k => { const el = document.getElementById('v-' + k); if (el) el.addEventListener('click', () => { go(k); if (k === 'lobby') setDoor(true) }) });
function setUD(o) { if (!UD) return; UD.open = o; UD.led.material.color.set(o ? 0x34c759 : 0xff3b30); const b = document.getElementById('v-udoor'); b.textContent = o ? '關大門' : '開大門'; b.classList.toggle('on', o); markShadow(false, true); if (typeof MM !== 'undefined') MM.dirty = true }
let doorOpen = false, doorA = 0; const doorBtn = document.getElementById('v-door');
function setDoor(o) { doorOpen = o; doorBtn.textContent = o ? '關門' : '開門'; doorBtn.classList.toggle('on', o) }
doorBtn.addEventListener('click', () => setDoor(!doorOpen));
document.getElementById('v-udoor').addEventListener('click', () => setUD(!(UD && UD.open)));
// 室內設計風格：換材質顏色（共用材質，切換即時生效，換樓層戶號也保留）
const STY = [
  { k: 'show', n: '樣品屋', sw: ['#22305c', '#ece7df', '#c9a35d'], m: {} },
  { k: 'nordic', n: '北歐', sw: ['#b7b4ad', '#f3e6d2', '#2a2a2a'], m: { mLeath2: [0xd9cfc0, { roughness: .95 }], mThrow: [0xa9a49b], mWall: [0xf7f5f0], mWood: [0xfff4e2], mWoodD: [0xd8c3a5], mVel: [0xb7b4ad, { roughness: 1 }], mVel2: [0xd8d2c6], mGold: [0x2a2a2a, { metalness: .2, roughness: .6, emissive: 0 }], mWal: [0xffffff, { map: 'mOak' }], mPanel: [0xeeeae3], mWool: [0xd9d4cb], mUph: [0xe6e1d8], mLeath: [0xc49a6c], mPink: [0xc7cfd6], mMarble: [0xf4f4f2] } },
  { k: 'muji', n: '日式無印', sw: ['#cbbb9f', '#f5dfc0', '#c9a77c'], m: { mLeath2: [0xd2c09f, { roughness: .9 }], mThrow: [0xb7a88d], mWall: [0xf1eadf], mWood: [0xf7e2c4], mWoodD: [0xc9a77c], mVel: [0xcbbb9f, { roughness: 1 }], mVel2: [0xbfae92], mGold: [0xc9a77c, { metalness: 0, roughness: .6, emissive: 0 }], mWal: [0xffe9cc, { map: 'mOak' }], mPanel: [0xe5d8c2], mWool: [0xd8cbb3], mUph: [0xd9ccb4], mLeath: [0xb08a5f], mPink: [0xa9b59a], mMarble: [0xf0e6d6], mCurt: [0xe9e1d1], mCurtD: [0xe6dccb] } },
  { k: 'mono', n: '現代黑白', sw: ['#3b3c40', '#f4f4f4', '#c0c4c8'], m: { mLeath2: [0x2b2b2d, { roughness: .35 }], mThrow: [0x9a9a9a], mWall: [0xf6f6f5], mWood: [0xcfcfcf], mWoodD: [0x3a3a3a], mVel: [0x3b3c40], mVel2: [0x6b6c70], mGold: [0xc0c4c8, { metalness: .7, roughness: .25, emissive: 0 }], mWal: [0x5a5a5a], mPanel: [0xdcdcdc], mWool: [0x7a7e83], mUph: [0xe8e8e8], mLeath: [0x2a2a2a], mPink: [0x9aa0a6], mMarble: [0xf6f6f6], mLac: [0xf2f2f2], mQuartz: [0x1f1f22] } },
  { k: 'ind', n: '工業風', sw: ['#7a4a2a', '#b9b5af', '#1e1e1e'], m: { mLeath2: [0x6b4226, { roughness: .45 }], mThrow: [0x6e665c], mWall: [0xbab6b0, { emissive: 0x1e1d1b }], mWood: [0x9c7652], mWoodD: [0x4a3a2c], mVel: [0x7a4a2a, { roughness: .5 }], mVel2: [0x5a3a22], mGold: [0x1e1e1e, { metalness: .5, roughness: .5, emissive: 0 }], mPanel: [0x6b6762], mWool: [0x8a7c6a], mUph: [0x8d8a84], mLeath: [0x6b4226], mPink: [0xb5651d], mMarble: [0xb3b0ab, { roughness: .5 }], mTileG: [0xa8a6a2], mLac: [0x4a4a4a], mCeil: [0xd9d6d1] } },
  { k: 'lux', n: '奢華深色', sw: ['#1f4a3d', '#6b5440', '#d4ad62'], m: { mLeath2: [0xb08d57, { roughness: .5 }], mWall: [0xe5ddd2], mWood: [0xa07d5c], mVel: [0x1f4a3d], mVel2: [0x2f5f50], mPanel: [0x6b5440], mWool: [0x6b625a], mUph: [0xd8c8b0], mPink: [0xb08d57], mMarble: [0xebe4da], mGold: [0xd4ad62, { metalness: .8, roughness: .22 }] } }];
const S0 = {}; for (const [k, m] of Object.entries(IM)) if (m && m.isMaterial && m.color) { const lin = !!m.__lin, c = m.color.clone(), e = m.emissive ? m.emissive.clone() : null; if (lin) { c.convertLinearToSRGB(); e && e.convertLinearToSRGB() } S0[k] = { c: c.getHex(), e: e && e.getHex(), map: m.map, mt: m.metalness, ro: m.roughness } }
let STYK = 'show', _litReady = false;
function applyStyle(k, init) {
  const st = STY.find(x => x.k === k) || STY[0]; STYK = st.k;
  for (const [n, o] of Object.entries(S0)) {
    const m = IM[n], [c, x = {}] = st.m[n] || []; m.color.set(c != null ? c : o.c).convertSRGBToLinear(); if (m.emissive) m.emissive.set(x.emissive != null ? x.emissive : o.e).convertSRGBToLinear(); m.__lin = 1;
    m.metalness = x.metalness != null ? x.metalness : o.mt; m.roughness = x.roughness != null ? x.roughness : o.ro; const mp = x.map ? IM[x.map].map : o.map; if (m.map !== mp) { m.map = mp; m.needsUpdate = true }
  }
  if (IM.mDust) IM.mDust.color.copy(IM.mMarble.color).multiplyScalar(.38); if (IM.mCeilIn) { IM.mCeilIn.color.copy(IM.mCeil.color); if (IM.mCeilIn.emissive && IM.mCeil.emissive) IM.mCeilIn.emissive.copy(IM.mCeil.emissive); IM.mCeilIn.roughness = IM.mCeil.roughness } document.querySelectorAll('#stylec button').forEach(b => b.classList.toggle('on', b.dataset.s === st.k)); try { localStorage.setItem('qiaolian-style', st.k) } catch (_) { } if (!init) { if (typeof applyLit === 'function') applyLit(); if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.scheduleSolve(); markShadow(false, true); if (typeof MM !== 'undefined') MM.dirty = true }
}
{
  const sp = document.getElementById('stylep'), sb = document.getElementById('v-style');
  document.getElementById('stylec').innerHTML = STY.map(x => `<button data-s="${x.k}"><b>${x.sw.map(c => `<i style="background:${c}"></i>`).join('')}</b>${x.n}</button>`).join('');
  sp.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.s) applyStyle(b.dataset.s); if (b && b.dataset.d) setDin(b.dataset.d); if (b && b.dataset.r) setR3(b.dataset.r); if (b && b.dataset.p) setFam(b.dataset.p === 'fam'); if (b && b.dataset.bh) { BARH = b.dataset.bh; try { localStorage.setItem('qiaolian-barh', BARH) } catch (_) { } setUnit(true); if (isI(curK)) go(curK) } if (b && b.dataset.fr) { FRD = b.dataset.fr; try { localStorage.setItem('qiaolian-frd', FRD) } catch (_) { } setUnit(true); if (isI(curK)) go(curK) } if (b && b.dataset.i) { INS = b.dataset.i; try { localStorage.setItem('qiaolian-ins', INS) } catch (_) { } if (FAM) { setUnit(true); if (isI(curK)) go(curK) } else setR3('music') } if (b && b.dataset.mep) { MEP = b.dataset.mep; try { localStorage.setItem('qiaolian-mep', MEP) } catch (_) { } rebuildKeep() } if (b && b.dataset.mepc) { MEPC = b.dataset.mepc; try { localStorage.setItem('qiaolian-mepc', MEPC) } catch (_) { } rebuildKeep() } if (b && b.dataset.mepb) { MEPB = MEPB === 'on' ? 'off' : 'on'; try { localStorage.setItem('qiaolian-mepb', MEPB) } catch (_) { } rebuildKeep() } if (b && b.dataset.mepd) { MEPD = MEPD === 'on' ? 'off' : 'on'; try { localStorage.setItem('qiaolian-mepd', MEPD) } catch (_) { } rebuildKeep() } if (b && b.dataset.mepk) { MEPK = MEPK === 'guide' ? 'orig' : 'guide'; try { localStorage.setItem('qiaolian-mepk', MEPK) } catch (_) { } rebuildKeep() } if (b && b.id === 'v-air' && typeof AIRFLOW !== 'undefined') { AIRFLOW.setPts(!AIRFLOW.getState().pts); r3ui() } if (b && b.id === 'v-airh' && typeof AIRFLOW !== 'undefined') { AIRFLOW.setHeat(!AIRFLOW.getState().heat); r3ui() } if (b && b.id === 'v-airref') { const arm = document.getElementById('airref-m'); if (arm) arm.hidden = false } if (b && b.dataset.cmode && typeof AIRFLOW !== 'undefined') { AIRFLOW.setCookMode(b.dataset.cmode); r3ui() } if (b && b.dataset.hood && typeof AIRFLOW !== 'undefined') { AIRFLOW.setHoodSpd(b.dataset.hood); r3ui() } if (b && b.dataset.makeup && typeof AIRFLOW !== 'undefined') { AIRFLOW.setMakeup(AIRFLOW.getState().makeup === 'crack' ? 'closed' : 'crack'); r3ui() } if (b && b.dataset.nbr && typeof AIRFLOW !== 'undefined') { AIRFLOW.setNeighbor(b.dataset.nbr); r3ui() } if (b && b.dataset.wind && typeof AIRFLOW !== 'undefined') { AIRFLOW.setWind(b.dataset.wind); r3ui() } });
  sb.addEventListener('click', () => { sp.hidden = !sp.hidden; sb.classList.toggle('on', !sp.hidden) });
  document.querySelectorAll('#tabs button[data-tab]').forEach(b => b.addEventListener('click', () => { if (b.dataset.tab !== 'a7') { sp.hidden = true; sb.classList.remove('on') } }));
  let s0 = 'show'; try { s0 = localStorage.getItem('qiaolian-style') || (FAM ? 'nordic' : 'show') } catch (_) { } applyStyle(s0, true)
}

{
  const ray = new T.Raycaster(), m = new T.Vector2(); let d0 = null;
  R.domElement.addEventListener('pointerdown', e => { d0 = [e.clientX, e.clientY] });
  R.domElement.addEventListener('pointerup', e => {
    if (e.lbl || !d0 || Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > 6) return; const r = R.domElement.getBoundingClientRect(); m.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(m, cam);
    if (ray.intersectObjects(DOORS.map(d => d.piv), true).length) setDoor(!doorOpen);
    if (UD && IG.visible && ray.intersectObject(UD.leaf, true).length) setUD(!UD.open)
  })
}
let night = false;
document.getElementById('v-night').addEventListener('click', e => {
  night = !night; setTimeout(saveV); e.currentTarget.classList.toggle('on', night);
  if (!S.background || !S.background.isColor) S.background = new T.Color();   /* 夕陽模式會把背景換掉，切夜景前補回顏色 */
  S.background.set(night ? NIGHT.sky : DAY.sky); S.fog.color.set(night ? NIGHT.fog : DAY.fog); view.style.background = night ? '#0b1424' : '#9cc7ea';
  sun.intensity = night ? .12 : 1.35; hemi.intensity = night ? .22 : .75;
  nightMats.forEach(m => m.emissiveIntensity = night ? .75 : 0); M.stone.emissiveIntensity = night ? .025 : 0; TNL.visible = night; M.gold.emissiveIntensity = night ? .8 : 0;
  M.water.color.set(night ? 0x1b3448 : 0x2e7194).convertSRGBToLinear(); lamps.visible = night; R.toneMappingExposure = night ? 1.15 : 1; NL.visible = night; if (!night) { NB.cab.material.color.set(0xf4f4f4); FW.on = false; fwBtn.classList.remove('on') } markShadow(true, true); if (typeof MM !== 'undefined') MM.dirty = true
});
/* 夜景時段：工具選單「夜景」下方三顆，只在夜景出現；車流也跟著變少 */
const npUI = () => { const r = document.getElementById('npr'); r.hidden = !night; r.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.np === NP.p)) };
NP.reg(i => cars.forEach((c, k) => { c.m.visible = !night || k * 7 % 16 < [16, 9, 3][i] })); NP.run();
document.getElementById('npr').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; NP.set(+b.dataset.np); npUI(); if (typeof MM !== 'undefined') MM.dirty = true });
document.getElementById('v-night').addEventListener('click', () => { NP.run(); npUI() });
const fwBtn = document.getElementById('v-fw');
// 室內燈光：時段（沿用夜景開關）＋室內燈 全開／氛圍燈（間接照明、暖色低亮）／關燈（只剩窗外天光或夜色）
// 室內第一人稱的視角寬度（水平視角：標準 60°、廣角 80°、超廣角 100°），預設廣角
let FOVK = (() => { try { return localStorage.getItem('qiaolian-fov') || 'wide' } catch (_) { return 'wide' } })(); const FOVH = { std: 60, wide: 80, ultra: 100 };
let LBM = (() => { try { return localStorage.getItem('qiaolian-lbm') || 'all' } catch (_) { return 'all' } })();
function lbmUI() { document.body.classList.remove('lb-name', 'lb-dim', 'lb-off'); if (LBM !== 'all') document.body.classList.add('lb-' + LBM); document.querySelectorAll('#stylep button[data-lbm]').forEach(b => b.classList.toggle('on', b.dataset.lbm === LBM)) }
document.getElementById('stylep').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.lbm) { LBM = b.dataset.lbm; try { localStorage.setItem('qiaolian-lbm', LBM) } catch (_) { } lbmUI() } }); lbmUI();
function fovUI() { document.querySelectorAll('#stylep button[data-fv]').forEach(b => b.classList.toggle('on', b.dataset.fv === FOVK)) }
document.getElementById('stylep').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.fv) { FOVK = b.dataset.fv; try { localStorage.setItem('qiaolian-fov', FOVK) } catch (_) { } fovUI() } }); fovUI();
function wantFov() { const w = view.clientWidth, h = view.clientHeight; if (IG.visible && isI(curK) && curK !== 'iplan' && curK !== 'icook' && FPM.on) { const hf = FOVH[FOVK] * Math.PI / 180; return Math.min(115, 2 * Math.atan(Math.tan(hf / 2) / (w / h)) * 180 / Math.PI) } return w < h ? Math.max(62, 2 * Math.atan(.368 * h / w) * 180 / Math.PI) : 45 }   /* 直式：固定水平視角，畫面越高只是上下多看一點，大樓不會被放大裁掉 */
let LIT = (() => { try { return localStorage.getItem('qiaolian-lit') || 'on' } catch (_) { return 'on' } })(); _litReady = true;
function applyLit() {
  if (!_litReady) return; const L = LIT, base = night ? [1.9, 1.5, 1.4] : [.8, .6, .55], f = L === 'on' ? 1 : L === 'amb' ? .3 : 0;
  ILT.forEach((l, i) => { l.intensity = base[i] * f; l.visible = l.intensity > 0.005; l.color.set(L === 'amb' ? 0xffc48a : night ? 0xffe8cc : 0xfff8f0) });
  IM.mLed.color.set(L === 'off' ? 0x4a4844 : L === 'amb' ? 0xffcf94 : 0xfff1d2); IM.mShade.emissiveIntensity = L === 'off' ? 0 : L === 'amb' ? 1 : .6;
  if (IM.mWall.emissive) IM.mWall.emissiveIntensity = L === 'off' ? 0 : L === 'amb' ? .25 : .7;
  if (IM.mCeil.emissive) IM.mCeil.emissiveIntensity = L === 'off' ? 0 : L === 'amb' ? .25 : .75;
  if (IM.mCeilIn && IM.mCeilIn.emissive) IM.mCeilIn.emissiveIntensity = IM.mCeil.emissiveIntensity;
  { const ei = L === 'off' ? (night ? .01 : .03) : L === 'amb' ? (night ? .10 : .16) : .36; for (const m of Object.values(IM)) if (m && m.isMaterial && 'envMapIntensity' in m) m.envMapIntensity = m === IM.mMirror ? 1.3 : ei }
  IHEMI.intensity = (L === 'off' ? (night ? .008 : .025) : L === 'amb' ? (night ? .08 : .11) : (night ? .38 : .36));
  if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.applyLights();
  else WLP.forEach(l => { l.intensity = (l.userData.a || 0) * (night ? .06 : 1.5); l.visible = l.intensity > 0.005 });
  markShadow(false, true); if (typeof MM !== 'undefined') MM.dirty = true;
  const ds = typeof DAYLIGHT !== 'undefined' ? DAYLIGHT.getState() : { time: 'morn', season: 'eq', heat: false };
  const activeTm = night ? 'night' : ds.time;
  document.querySelectorAll('#stylep button[data-lt]').forEach(b => b.classList.toggle('on', b.dataset.lt === L));
  document.querySelectorAll('#stylep button[data-tm]').forEach(b => b.classList.toggle('on', b.dataset.tm === activeTm));
  document.querySelectorAll('#stylep button[data-se]').forEach(b => b.classList.toggle('on', b.dataset.se === ds.season));
  const hb = document.getElementById('v-heat'); if (hb) hb.classList.toggle('on', !!ds.heat);
  const sr = document.getElementById('seasrow'); if (sr) sr.hidden = activeTm === 'night' || activeTm === 'overcast'
}
document.getElementById('v-night').addEventListener('click', () => { applyLit(); if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.scheduleSolve() });
document.getElementById('stylep').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.lt) { LIT = b.dataset.lt; try { localStorage.setItem('qiaolian-lit', LIT) } catch (_) { } applyLit() }
  if (b.dataset.tm) {
    const tm = b.dataset.tm;
    if (tm === 'night') { if (!night) document.getElementById('v-night').click(); else if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.setTime('night') }
    else { if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.setTime(tm); if (night) document.getElementById('v-night').click() }
  }
  if (b.dataset.se && typeof DAYLIGHT !== 'undefined') DAYLIGHT.setSeason(b.dataset.se);
  if (b.id === 'v-heat' && typeof DAYLIGHT !== 'undefined') DAYLIGHT.setHeat(!DAYLIGHT.getState().heat)
});
applyLit();
if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.onRebuild();
if (typeof AIRFLOW !== 'undefined') AIRFLOW.onRebuild();
// 高畫質渲染：智慧混合模式——室內／大廳烘焙 6 面 360° 環景（可任意轉頭縮放＋隨時拍下）；外觀／俯視自動連拍 5 個微轉角度（預覽可滑動切角＋縮放裁切存相簿）
const HQ = { on: false, pano: false, mode: 'multi', n: 0, N: 24, idx: 0, total: 1, rt: null, acc: [null, null] };
{
  const PANO_SAMPLES = 24, MULTI_SAMPLES = 24, MULTI_DEGS = [-14, -7, 0, 7, 14], MULTI_LABELS = ['-14°', '-7°', '正中', '+7°', '+14°'];
  const PANO_FACES = [
    { dir: [1, 0, 0], up: [0, 1, 0] },   // +X
    { dir: [-1, 0, 0], up: [0, 1, 0] },  // -X
    { dir: [0, 1, 0], up: [0, 0, 1] },   // +Y
    { dir: [0, -1, 0], up: [0, 0, -1] }, // -Y
    { dir: [0, 0, -1], up: [0, 1, 0] },  // -Z
    { dir: [0, 0, 1], up: [0, 1, 0] },   // +Z
  ];
  const faceSz = R.capabilities.maxTextureSize >= 2048 ? 1024 : 512;
  const q2 = (s, o = 0) => [(0.5 + (s + o) * 0.7548776662) % 1, (0.5 + (s + o) * 0.5698402910) % 1];
  const qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new T.PlaneGeometry(2, 2);
  const vSh = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const blend = new T.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, w: { value: 1 } }, vertexShader: vSh, fragmentShader: 'uniform sampler2D a,b;uniform float w;varying vec2 vU;void main(){gl_FragColor=mix(texture2D(a,vU),texture2D(b,vU),w);}', depthTest: false, depthWrite: false });
  const show = new T.ShaderMaterial({ uniforms: { a: { value: null } }, vertexShader: vSh, fragmentShader: 'uniform sampler2D a;varying vec2 vU;void main(){gl_FragColor=texture2D(a,vU);}', depthTest: false, depthWrite: false });
  const panoShow = new T.ShaderMaterial({
    uniforms: { uF0: { value: null }, uF1: { value: null }, uF2: { value: null }, uF3: { value: null }, uF4: { value: null }, uF5: { value: null }, uFwd: { value: new T.Vector3(0, 0, -1) }, uRight: { value: new T.Vector3(1, 0, 0) }, uUp: { value: new T.Vector3(0, 1, 0) }, uAspect: { value: 1 }, uTanHalf: { value: 0.5 }, uHalfTexel: { value: 0.5 / faceSz } },
    vertexShader: vSh,
    fragmentShader: `uniform sampler2D uF0,uF1,uF2,uF3,uF4,uF5;uniform vec3 uFwd,uRight,uUp;uniform float uAspect,uTanHalf,uHalfTexel;varying vec2 vU;
   vec2 clampUV(vec2 uv){return clamp(uv*0.5+0.5,uHalfTexel,1.0-uHalfTexel);}
   void main(){
    vec2 n=vU*2.0-1.0;
    vec3 d=normalize(uFwd+uRight*(n.x*uAspect*uTanHalf)+uUp*(n.y*uTanHalf));
    vec3 ad=abs(d);vec4 c;
    if(ad.x>=ad.y&&ad.x>=ad.z){
     if(d.x>0.0)c=texture2D(uF0,clampUV(vec2(d.z/d.x,d.y/d.x)));
     else c=texture2D(uF1,clampUV(vec2(-d.z/-d.x,d.y/-d.x)));
    }else if(ad.y>=ad.x&&ad.y>=ad.z){
     if(d.y>0.0)c=texture2D(uF2,clampUV(vec2(d.x/d.y,d.z/d.y)));
     else c=texture2D(uF3,clampUV(vec2(d.x/-d.y,-d.z/-d.y)));
    }else{
     if(d.z<0.0)c=texture2D(uF4,clampUV(vec2(d.x/-d.z,d.y/-d.z)));
     else c=texture2D(uF5,clampUV(vec2(-d.x/d.z,d.y/d.z)));
    }
    gl_FragColor=c;
   }`, depthTest: false, depthWrite: false
  });
  const quad = new T.Mesh(geo, blend); quad.frustumCulled = false; qs.add(quad);
  const cubeCam = new T.PerspectiveCamera(90, 1, 0.08, 20000);
  const btn = document.getElementById('v-hq'), hqProg = document.getElementById('hqprog'), hqpLbl = document.getElementById('hqp-lbl'), hqpPct = document.getElementById('hqp-pct'), hqpFill = document.getElementById('hqp-fill'), hqpCancel = document.getElementById('hqp-cancel');
  const hqPanoEl = document.getElementById('hqpano'), hqpZOut = document.getElementById('hqp-zout'), hqpZRst = document.getElementById('hqp-zrst'), hqpZIn = document.getElementById('hqp-zin'), hqpSnap = document.getElementById('hqp-snap'), hqpExit = document.getElementById('hqp-exit');
  const hqmEl = document.getElementById('hqm'), hqmStage = document.getElementById('hqm-stage'), hqmImg = document.getElementById('hqm-img'), hqmMeta = document.getElementById('hqm-meta'), hqmMsg = document.getElementById('hqm-msg'), hqmShare = document.getElementById('hqm-share'), hqmDl = document.getElementById('hqm-dl'), hqmClose = document.getElementById('hqm-close'), hqmX = document.getElementById('hqm-x');
  const hqmZOut = document.getElementById('hqm-zout'), hqmZRst = document.getElementById('hqm-zrst'), hqmZIn = document.getElementById('hqm-zin'), hqmMulti = document.getElementById('hqm-multi'), hqmRng = document.getElementById('hqm-rng'), hqmThumbs = document.getElementById('hqm-thumbs');
  let base = [], saved = null, camSaved = null, meshSaved = [], isunSaved = null, panoFaces = [], bakedShots = [];
  let panoYaw = 0, panoPitch = 0, panoBaseFov = 45, panoZoom = 1, panoPts = new Map(), panoD0 = 0, panoZ0 = 1, panoLast = null;
  let hqShots = [], hqIdx = 0, hqZoom = 1, hqPanX = 0, hqPanY = 0, hqCropUrl = null, hqCropFile = null, hqCropName = '', hqCropTimer = null, hqCanShare = false;
  const canShareFile = file => { try { return !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) } catch (_) { return false } };
  const revokeUrl = u => { if (u && u.startsWith('blob:')) URL.revokeObjectURL(u) };
  const clearCrop = () => { clearTimeout(hqCropTimer); hqCropTimer = null; revokeUrl(hqCropUrl); hqCropUrl = null; hqCropFile = null; hqCropName = '' };
  const updateSaveLabels = () => {
    const cropped = hqZoom > 1.02 && !!hqCropUrl;
    if (hqCanShare) { hqmShare.hidden = false; hqmShare.textContent = cropped ? '📥 存目前構圖到相簿' : '📥 存這張到相簿 / 分享'; hqmDl.classList.remove('pri'); hqmDl.textContent = cropped ? '⬇ 下載目前構圖' : '⬇ 直接下載' }
    else { hqmShare.hidden = true; hqmDl.classList.add('pri'); hqmDl.textContent = cropped ? '⬇ 下載目前構圖 (PNG)' : '⬇ 下載圖片 (PNG)' }
  };
  const hqFilename = degTag => {
    const d = new Date(), p = n => String(n).padStart(2, '0'), ts = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
    const vb = document.getElementById('v-' + curK), raw = (vb && vb.textContent ? vb.textContent : curK).trim(), clean = raw.replace(/[\\/:*?"<>|\s]+/g, '') || curK;
    const dt = degTag ? `-${degTag.replace(/[°+\s]+/g, '')}` : '', dl = degTag ? `・${degTag}` : '';
    if (isI(curK) || curK === 'unit') return { name: `僑蓮雄鋒-${UF}F-${UU}-${clean}${dt}-${ts}.png`, label: `${UF}F ${UU}・${raw}${dl}` };
    return { name: `僑蓮雄鋒-${clean}${dt}-${ts}.png`, label: `${raw}${dl}` }
  };
  const closeHqPreview = () => { clearCrop(); hqmEl.hidden = true; hqmImg.removeAttribute('src'); hqmImg.style.transform = ''; hqShots.forEach(s => revokeUrl(s.url)); hqShots = []; hqmThumbs.innerHTML = ''; hqmMulti.hidden = true; hqZoom = 1; hqPanX = 0; hqPanY = 0 };
  const prepareCrop = () => {
    clearCrop(); const s = hqShots[hqIdx]; if (!s || hqZoom <= 1.02) return updateSaveLabels();
    const dispW = hqmImg.clientWidth, dispH = hqmImg.clientHeight; if (!dispW || !dispH) return;
    const u0 = Math.max(0, 0.5 - (dispW / 2 + hqPanX) / (dispW * hqZoom)), u1 = Math.min(1, 0.5 + (dispW / 2 - hqPanX) / (dispW * hqZoom));
    const v0 = Math.max(0, 0.5 - (dispH / 2 + hqPanY) / (dispH * hqZoom)), v1 = Math.min(1, 0.5 + (dispH / 2 - hqPanY) / (dispH * hqZoom));
    const sx = Math.round(u0 * s.w), sy = Math.round(v0 * s.h), sw = Math.max(1, Math.round((u1 - u0) * s.w)), sh = Math.max(1, Math.round((v1 - v0) * s.h));
    const cv = document.createElement('canvas'); cv.width = sw; cv.height = sh; cv.getContext('2d').drawImage(s.canvas, sx, sy, sw, sh, 0, 0, sw, sh);
    const name = s.name.replace(/\.png$/i, '-crop.png'), tok = hqIdx + ':' + hqZoom.toFixed(2) + ':' + Math.round(hqPanX) + ':' + Math.round(hqPanY);
    cv.toBlob(blob => {
      if (hqZoom <= 1.02 || tok !== (hqIdx + ':' + hqZoom.toFixed(2) + ':' + Math.round(hqPanX) + ':' + Math.round(hqPanY))) return;
      if (blob) { let f = null; try { f = new File([blob], name, { type: 'image/png' }) } catch (_) { } hqCropUrl = URL.createObjectURL(blob); hqCropFile = f; hqCropName = name }
      else { hqCropUrl = cv.toDataURL('image/png'); hqCropFile = null; hqCropName = name }
      hqmMeta.textContent = `${s.label}｜裁切 ${sw} × ${sh} PNG`; updateSaveLabels()
    }, 'image/png')
  };
  const setHqTransform = (z, px = hqPanX, py = hqPanY) => {
    hqZoom = Math.max(1, Math.min(3, z));
    const w = hqmImg.clientWidth || 1, h = hqmImg.clientHeight || 1, mx = Math.max(0, (w * hqZoom - w) / 2), my = Math.max(0, (h * hqZoom - h) / 2);
    hqPanX = hqZoom <= 1.01 ? 0 : Math.max(-mx, Math.min(mx, px)); hqPanY = hqZoom <= 1.01 ? 0 : Math.max(-my, Math.min(my, py));
    hqmImg.style.transform = hqZoom <= 1.01 ? '' : `translate(${hqPanX.toFixed(1)}px,${hqPanY.toFixed(1)}px) scale(${hqZoom.toFixed(3)})`;
    hqmZRst.textContent = Math.round(hqZoom * 100) + '%';
    const s = hqShots[hqIdx]; if (s) hqmMeta.textContent = `${s.label}｜${s.w} × ${s.h} PNG`;
    if (hqZoom <= 1.02) { clearCrop(); updateSaveLabels() } else { clearTimeout(hqCropTimer); hqCropTimer = setTimeout(prepareCrop, 140) }
  };
  const selectHqShot = (idx, keepZoom = false) => {
    if (!hqShots.length) return; hqIdx = Math.max(0, Math.min(hqShots.length - 1, idx)); const s = hqShots[hqIdx];
    hqmImg.src = s.url; hqmMeta.textContent = `${s.label}｜${s.w} × ${s.h} PNG`; hqmRng.value = hqIdx;
    hqmThumbs.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === hqIdx));
    hqCanShare = canShareFile(s.file); if (!keepZoom) setHqTransform(1, 0, 0); else setHqTransform(hqZoom, hqPanX, hqPanY);
    hqmMsg.textContent = hqShots.length > 1 ? (hqCanShare ? '左右滑動或點縮圖切角度；放大可微調構圖並存到相簿' : '左右滑動或點縮圖切角度；放大可裁切構圖並下載 PNG') : (hqCanShare ? '手機點「存這張到相簿 / 分享」選「儲存影像」，或放大裁切／長按存圖' : '確認預覽後點下方下載，或放大裁切／右鍵另存圖片');
    updateSaveLabels()
  };
  const getActiveSave = () => { if (hqZoom > 1.02 && hqCropUrl) return { url: hqCropUrl, file: hqCropFile, name: hqCropName }; const s = hqShots[hqIdx]; return s ? { url: s.url, file: s.file, name: s.name } : null };
  const triggerHqDownload = () => { const t = getActiveSave(); if (!t) return; const a = document.createElement('a'); a.href = t.url; a.download = t.name; document.body.appendChild(a); a.click(); a.remove() };
  const canvasToShot = raw => new Promise(res => {
    const { name, label } = hqFilename(raw.degLabel);
    raw.canvas.toBlob(blob => {
      if (blob) { let f = null; try { f = new File([blob], name, { type: 'image/png' }) } catch (_) { } res({ ...raw, name, label, url: URL.createObjectURL(blob), file: f }) }
      else res({ ...raw, name, label, url: raw.canvas.toDataURL('image/png'), file: null })
    }, 'image/png')
  });
  const openHqPreview = async (rawShots, startIdx = 0) => {
    closeHqPreview(); hqShots = await Promise.all(rawShots.map(canvasToShot));
    if (!hqShots.length) return;
    if (hqShots.length > 1) {
      hqmMulti.hidden = false; hqmRng.max = hqShots.length - 1;
      hqmThumbs.innerHTML = hqShots.map((s, i) => `<button type="button" data-i="${i}"><img src="${s.url}" alt="${s.degLabel}"><span>${s.degLabel}</span></button>`).join('');
      hqmThumbs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => selectHqShot(+b.dataset.i)))
    }
    else hqmMulti.hidden = true;
    hqmEl.hidden = false; selectHqShot(startIdx)
  };
  const mk = (w, h) => {
    const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping, encoding: T.sRGBEncoding };
    if (!HQ.rt || HQ.rt.width !== w || HQ.rt.height !== h) { [HQ.rt, ...HQ.acc].forEach(r => r && r.dispose()); HQ.rt = new T.WebGLRenderTarget(w, h, o); HQ.acc = [new T.WebGLRenderTarget(w, h, o), new T.WebGLRenderTarget(w, h, o)] }
  };
  const disposePanoFaces = () => { panoFaces.forEach(r => r && r.dispose()); panoFaces = [] };
  const setShadowSize = (l, sz) => { if (l.shadow.mapSize.x !== sz) { if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null } l.shadow.mapSize.set(sz, sz) } };
  const restoreScene = () => {
    for (const { l, kind, prev } of base) { l.position.copy(prev.pos); l.castShadow = prev.cast; if (kind === 'wlp') setShadowSize(l, 256); else { setShadowSize(l, prev.sz); if (!prev.cast && l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null } } }
    base = []; if (isunSaved && typeof ISUN !== 'undefined') { ISUN.position.copy(isunSaved.pos); ISUN.castShadow = isunSaved.cast; isunSaved = null }
    if (saved) sun.position.copy(saved[0]);
    for (const [o, cs, rs] of meshSaved) { o.castShadow = cs; o.receiveShadow = rs } meshSaved = [];
    if (camSaved) { cam.position.copy(camSaved.p); cam.lookAt(camSaved.t); cam.fov = camSaved.fov; cam.zoom = camSaved.zoom; cam.clearViewOffset(); cam.updateProjectionMatrix() }
    else cam.clearViewOffset();
    if (typeof DAYLIGHT !== 'undefined') DAYLIGHT.applyLights();
    if (typeof AIRFLOW !== 'undefined') AIRFLOW.setHqHidden(false);
    markShadow(true, true)
  };
  const applyLightJitter = s => {
    base.forEach(({ l, kind, prev }, i) => {
      const [fu, fv] = q2(s, 37 + i * 13);
      if (kind === 'wlp' && prev.win) { const w = prev.win; l.position.set(w.x0 + (w.x1 - w.x0) * fu - w.nx * .35, IN.FY + w.y0 + (w.y1 - w.y0) * fv, w.z0 + (w.z1 - w.z0) * fu - w.nz * .35) }
      else if (kind === 'ilt') { const r = .15; l.position.set(prev.pos.x + (fu - .5) * r * 2, prev.pos.y, prev.pos.z + (fv - .5) * r * 2) }
      else { const r = .25; l.position.set(prev.pos.x + (fu - .5) * r, prev.pos.y + (fv - .5) * r * .4, prev.pos.z + (fu - .5) * r) }
    });
    if (saved && saved[1] && isunSaved && typeof ISUN !== 'undefined') { const [fu, fv] = q2(s, 199), r = .45; ISUN.position.set(isunSaved.pos.x + (fu - .5) * r * 2, isunSaved.pos.y + (fv - .5) * r * 1.5, isunSaved.pos.z + (fu - .5) * r * 2) }
    else if (saved && !saved[1]) { const [fu, fv] = q2(s, 199); sun.position.set(saved[0].x + (fu - .5) * 12, saved[0].y, saved[0].z + (fv - .5) * 12) }
  };
  const setPanoZoom = z => { panoZoom = Math.max(0.55, Math.min(4.5, z)); hqpZRst.textContent = panoZoom.toFixed(1) + '×' };
  const enterPano = () => {
    const f = new T.Vector3().subVectors(camSaved.t, camSaved.p).normalize();
    panoYaw = Math.atan2(f.x, -f.z); panoPitch = Math.asin(Math.max(-1, Math.min(1, f.y))); panoBaseFov = camSaved.fov; setPanoZoom(camSaved.zoom || 1);
    panoShow.uniforms.uF0.value = panoFaces[0].texture; panoShow.uniforms.uF1.value = panoFaces[1].texture; panoShow.uniforms.uF2.value = panoFaces[2].texture;
    panoShow.uniforms.uF3.value = panoFaces[3].texture; panoShow.uniforms.uF4.value = panoFaces[4].texture; panoShow.uniforms.uF5.value = panoFaces[5].texture;
    panoShow.uniforms.uHalfTexel.value = 0.5 / faceSz;
    HQ.pano = true; document.body.classList.add('hqpano'); ctl.enabled = false; mmEl.style.visibility = 'hidden'; hud.style.visibility = 'hidden'; hqPanoEl.hidden = false;
    btn.classList.add('on'); btn.textContent = '✕ 退出環景'
  };
  HQ.exitPano = () => {
    if (!HQ.pano) return; HQ.pano = false; hqPanoEl.hidden = true; focFree(); document.body.classList.remove('hqpano'); panoPts.clear(); panoD0 = 0; panoLast = null;
    btn.classList.remove('on');  disposePanoFaces();
    ctl.enabled = true; mmEl.style.visibility = ''; hud.style.visibility = '';
    const dist = Math.max(0.3, cam.position.distanceTo(ctl.target)), cp = Math.cos(panoPitch);
    const dir = new T.Vector3(Math.sin(panoYaw) * cp, Math.sin(panoPitch), -Math.cos(panoYaw) * cp);
    ctl.target.copy(cam.position).addScaledVector(dir, dist); cam.zoom = Math.max(0.8, Math.min(5, panoZoom)); cam.updateProjectionMatrix(); applyDpr(curDpr); markShadow(true, true)
  };
  const foc = { key: '', t: 0, n: 0, N: PANO_SAMPLES, rts: null, w: 0, h: 0, lit: false };
  const focCam = new T.PerspectiveCamera(45, 1, .08, 20000);
  const focKey = () => [panoYaw.toFixed(4), panoPitch.toFixed(4), panoZoom.toFixed(3), view.clientWidth, view.clientHeight].join('|');
  const mkRts = (w, h) => { const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping, encoding: T.sRGBEncoding }; return [0, 1, 2].map(() => new T.WebGLRenderTarget(w, h, o)) };
  const focSetup = (w, h) => { if (!foc.rts || foc.w !== w || foc.h !== h) { if (foc.rts) foc.rts.forEach(r => r.dispose()); foc.rts = mkRts(w, h); foc.w = w; foc.h = h } };
  const focFree = () => { if (foc.lit) { restoreScene(); foc.lit = false } if (foc.rts) foc.rts.forEach(r => r.dispose()); foc.rts = null; foc.n = 0; foc.key = ''; foc.w = foc.h = 0 };
  const focSample = (rts, w, h, n) => {
    const [ju, jv] = q2(n); applyLightJitter(n); const cp = Math.cos(panoPitch), c = focCam;
    c.position.copy(camSaved.p); c.up.set(0, 1, 0); c.lookAt(camSaved.p.x + Math.sin(panoYaw) * cp, camSaved.p.y + Math.sin(panoPitch), camSaved.p.z - Math.cos(panoYaw) * cp);
    c.fov = 2 * Math.atan(Math.tan(panoBaseFov * Math.PI / 360) / panoZoom) * 180 / Math.PI; c.aspect = w / h; c.near = cam.near; c.far = cam.far; c.setViewOffset(w, h, ju - .5, jv - .5, w, h); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    R.setRenderTarget(rts[2]); R.clear(); R.shadowMap.needsUpdate = true; R.render(S, c); if (IG.visible) { R.autoClear = false; R.shadowMap.needsUpdate = true; R.render(IS, c); R.autoClear = true }
    quad.material = blend; blend.uniforms.a.value = rts[n % 2].texture; blend.uniforms.b.value = rts[2].texture; blend.uniforms.w.value = 1 / (n + 1); R.setRenderTarget(rts[(n + 1) % 2]); R.render(qs, qc)
  };
  /* 「拍下這個角度」：照目前角度重算，解析度為螢幕的 2 倍（iPhone 長邊上限 2048、電腦 4096） */
  const snapSharp = () => {
    const v = R.getDrawingBufferSize(new T.Vector2()), cap = IOS ? 2048 : 4096, sc = Math.min(2, cap / Math.max(v.x, v.y)), w = Math.round(v.x * sc), h = Math.round(v.y * sc);
    const rts = mkRts(w, h); prepLights(); for (let n = 0; n < PANO_SAMPLES; n++) focSample(rts, w, h, n); restoreScene();
    const out = rts[PANO_SAMPLES % 2], px = new Uint8Array(w * h * 4); R.readRenderTargetPixels(out, 0, 0, w, h, px); R.setRenderTarget(null); rts.forEach(r => r.dispose());
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
    for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; g.putImageData(im, 0, 0); return cv
  };
  HQ.renderPano = () => {
    const cp = Math.cos(panoPitch), sp = Math.sin(panoPitch), sy = Math.sin(panoYaw), cy = Math.cos(panoYaw);
    panoShow.uniforms.uFwd.value.set(sy * cp, sp, -cy * cp); panoShow.uniforms.uRight.value.set(cy, 0, sy); panoShow.uniforms.uUp.value.set(-sy * sp, cp, cy * sp);
    panoShow.uniforms.uAspect.value = view.clientWidth / Math.max(1, view.clientHeight);
    panoShow.uniforms.uTanHalf.value = Math.tan(panoBaseFov * Math.PI / 360) / panoZoom;
    /* 停下來 0.35 秒後，用目前方向與放大倍率直接重算一張（相機抖動＋光源抖動累積），不再只是把環景貼圖拉大 */
    const k = focKey(); if (k !== foc.key) { foc.key = k; foc.t = performance.now(); if (foc.n) { foc.n = 0; if (foc.lit) { restoreScene(); foc.lit = false } } }
    const v = R.getDrawingBufferSize(new T.Vector2());
    if (panoPts.size === 0 && performance.now() - foc.t > 350 && foc.n < foc.N) {
      if (!foc.lit) { prepLights(); foc.lit = true } focSetup(v.x, v.y);
      const t0 = performance.now(); while (foc.n < foc.N && performance.now() - t0 < 24) focSample(foc.rts, v.x, v.y, foc.n++);
      if (foc.n >= foc.N) { restoreScene(); foc.lit = false }
    }
    R.setRenderTarget(null);
    if (foc.n >= 3) { quad.material = show; show.uniforms.a.value = foc.rts[foc.n % 2].texture } else quad.material = panoShow;
    R.render(qs, qc);
    hqpZRst.classList.toggle('sharp', foc.n >= foc.N);
    needle.setAttribute('transform', `rotate(${-panoYaw * 180 / Math.PI})`)
  };
  const prepLights = () => {
    if (IG.visible) {
      if (typeof AIRFLOW !== 'undefined') AIRFLOW.setHqHidden(true);
      IG.traverse(o => {
        if (!o.isMesh) return; meshSaved.push([o, o.castShadow, o.receiveShadow]);
        const mats = [].concat(o.material); const isTrans = mats.some(m => m.transparent || m === CSHM || m === IM.mGlass || m === IM.mGlass2 || m === IM.mFrost);
        const isLed = mats.some(m => m === IM.mLed || m === IM.mLedB || m === IM.mLedC);
        if (o === IN.shadowCeil) { o.castShadow = true; o.receiveShadow = false }
        else if (o.userData.noShadow || o.userData.mepRaw || o.userData.mepVis) { o.castShadow = false }
        else if (!isTrans && !isLed && o !== (typeof DAYLIGHT !== 'undefined' && DAYLIGHT.getHeatMesh())) { o.castShadow = true; o.receiveShadow = true }
      });
      if (typeof ISUN !== 'undefined' && ISUN.intensity > 0) isunSaved = { pos: ISUN.position.clone(), cast: ISUN.castShadow };
      const activeWlp = WLP.filter(l => l.intensity > 0.05 && l.userData.win).slice(0, 4);
      const activeIlt = ILT.filter(l => l.intensity > 0);
      for (const l of activeWlp) { const prev = { pos: l.position.clone(), cast: l.castShadow, sz: l.shadow.mapSize.x, win: l.userData.win }; l.castShadow = true; l.visible = true; setShadowSize(l, 512); l.shadow.bias = -.003; l.shadow.camera.near = .15; l.shadow.camera.far = 9; base.push({ l, kind: 'wlp', prev }) }
      for (const l of activeIlt) { const prev = { pos: l.position.clone(), cast: l.castShadow, sz: l.shadow.mapSize.x }; l.castShadow = true; l.visible = true; setShadowSize(l, 512); l.shadow.bias = -.003; l.shadow.camera.near = .1; l.shadow.camera.far = 9; base.push({ l, kind: 'ilt', prev }) }
    }
  };
  HQ.start = () => {
    if (HQ.pano) HQ.exitPano(); if (HQ.on) HQ.stop(); closeHqPreview(); anim = null; applyDpr(MAX_DPR); cam.fov = wantFov(); cam.updateProjectionMatrix();
    HQ.mode = (FPM.on || curK === 'lobby') ? 'pano' : 'multi';
    camSaved = { p: cam.position.clone(), t: ctl.target.clone(), fov: cam.fov, zoom: cam.zoom };
    saved = [sun.position.clone(), IG.visible]; meshSaved = []; base = []; isunSaved = null; bakedShots = [];
    if (HQ.mode === 'pano') {
      disposePanoFaces(); mk(faceSz, faceSz);
      const fo = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping, encoding: T.sRGBEncoding };
      panoFaces = [...Array(6)].map(() => new T.WebGLRenderTarget(faceSz, faceSz, fo));
      HQ.idx = 0; HQ.n = 0; HQ.N = PANO_SAMPLES; HQ.total = 6; hqpLbl.textContent = '📷 高畫質 360° 環景渲染中（1/6 面）'
    }
    else {
      const v = R.getDrawingBufferSize(new T.Vector2()); mk(v.x, v.y);
      HQ.idx = 0; HQ.n = 0; HQ.N = MULTI_SAMPLES; HQ.total = MULTI_DEGS.length; hqpLbl.textContent = `📷 高畫質多角度渲染中（1/${HQ.total} 張）`
    }
    prepLights();
    HQ.on = true; btn.classList.add('on'); btn.textContent = '渲染中 0%'; hqpPct.textContent = '0%'; hqpFill.style.width = '0%'; hqProg.hidden = false; ctl.enabled = false; mmEl.style.visibility = 'hidden'
  };
  HQ.stop = () => {
    if (!HQ.on) return; HQ.on = false; btn.classList.remove('on');  hqProg.hidden = true; ctl.enabled = true; mmEl.style.visibility = '';
    if (HQ.mode === 'pano') disposePanoFaces(); bakedShots = []; restoreScene(); camSaved = null; applyDpr(curDpr); markShadow(true, true)
  };
  HQ.step = () => {
    const t0 = performance.now(), v = R.getDrawingBufferSize(new T.Vector2());
    if (HQ.mode === 'multi' && (!HQ.rt || HQ.rt.width !== v.x || HQ.rt.height !== v.y)) { mk(v.x, v.y); HQ.n = 0 }
    let done = 0;
    while (HQ.on && done < 2 && (done === 0 || performance.now() - t0 < 22)) {
      const [ju, jv] = q2(HQ.n), jx = ju - .5, jy = jv - .5; applyLightJitter(HQ.n);
      if (HQ.mode === 'pano') {
        const face = PANO_FACES[HQ.idx];
        cubeCam.position.copy(camSaved.p); cubeCam.up.set(...face.up); cubeCam.lookAt(camSaved.p.x + face.dir[0], camSaved.p.y + face.dir[1], camSaved.p.z + face.dir[2]);
        cubeCam.setViewOffset(faceSz, faceSz, jx, jy, faceSz, faceSz); cubeCam.updateMatrixWorld(true);
        R.setRenderTarget(HQ.rt); R.clear(); R.shadowMap.needsUpdate = true; R.render(S, cubeCam); if (IG.visible) { R.autoClear = false; R.shadowMap.needsUpdate = true; R.render(IS, cubeCam); R.autoClear = true }
        const isLast = HQ.n === HQ.N - 1, src = HQ.acc[HQ.n % 2], dst = isLast ? panoFaces[HQ.idx] : HQ.acc[(HQ.n + 1) % 2];
        quad.material = blend; blend.uniforms.a.value = src.texture; blend.uniforms.b.value = HQ.rt.texture; blend.uniforms.w.value = 1 / (HQ.n + 1);
        R.setRenderTarget(dst); R.render(qs, qc); HQ.n++; done++;
        const pct = Math.round((HQ.idx * HQ.N + HQ.n) / (6 * HQ.N) * 100) + '%';
        btn.textContent = `環景 ${pct}`; hqpPct.textContent = pct; hqpFill.style.width = pct;
        hqpLbl.textContent = `📷 高畫質 360° 環景渲染中（${Math.min(6, HQ.idx + 1)}/6 面）`;
        if (HQ.n >= HQ.N) { HQ.idx++; HQ.n = 0; if (HQ.idx >= 6) { restoreScene(); HQ.on = false; hqProg.hidden = true; enterPano(); return } }
      } else {
        const deg = MULTI_DEGS[HQ.idx], ang = deg * Math.PI / 180, ca = Math.cos(ang), sa = Math.sin(ang);
        const dx = camSaved.p.x - camSaved.t.x, dy = camSaved.p.y - camSaved.t.y, dz = camSaved.p.z - camSaved.t.z;
        cam.position.set(camSaved.t.x + dx * ca + dz * sa, Math.max(1.5, camSaved.t.y + dy), camSaved.t.z - dx * sa + dz * ca);
        cam.fov = camSaved.fov; cam.zoom = camSaved.zoom; cam.lookAt(camSaved.t); cam.setViewOffset(v.x, v.y, jx, jy, v.x, v.y); cam.updateMatrixWorld(true);
        R.setRenderTarget(HQ.rt); R.clear(); R.shadowMap.needsUpdate = true; R.render(S, cam); if (IG.visible) { R.autoClear = false; R.shadowMap.needsUpdate = true; R.render(IS, cam); R.autoClear = true }
        const src = HQ.acc[HQ.n % 2], dst = HQ.acc[(HQ.n + 1) % 2]; quad.material = blend; blend.uniforms.a.value = src.texture; blend.uniforms.b.value = HQ.rt.texture; blend.uniforms.w.value = 1 / (HQ.n + 1);
        R.setRenderTarget(dst); R.render(qs, qc); HQ.n++; done++;
        const pct = Math.round((HQ.idx * HQ.N + HQ.n) / (HQ.total * HQ.N) * 100) + '%';
        btn.textContent = `渲染中 ${pct}`; hqpPct.textContent = pct; hqpFill.style.width = pct;
        hqpLbl.textContent = `📷 高畫質多角度渲染中（${Math.min(HQ.total, HQ.idx + 1)}/${HQ.total} 張）`;
        if (HQ.n >= HQ.N) {
          R.setRenderTarget(null); quad.material = show; show.uniforms.a.value = HQ.acc[HQ.n % 2].texture; R.render(qs, qc);
          const srcCv = R.domElement, snap = document.createElement('canvas'); snap.width = srcCv.width; snap.height = srcCv.height; snap.getContext('2d').drawImage(srcCv, 0, 0);
          bakedShots.push({ canvas: snap, w: snap.width, h: snap.height, deg, degLabel: MULTI_LABELS[HQ.idx] });
          HQ.idx++; HQ.n = 0;
          if (HQ.idx >= HQ.total) { const shots = bakedShots.slice(); HQ.stop(); openHqPreview(shots, 2); return }
        }
      }
    }
    R.setRenderTarget(null); quad.material = show; show.uniforms.a.value = (HQ.mode === 'pano' && HQ.n === 0 && HQ.idx > 0 ? panoFaces[HQ.idx - 1] : HQ.acc[HQ.n % 2]).texture; R.render(qs, qc)
  };
  const stopAllHQ = () => { if (HQ.on) HQ.stop(); if (HQ.pano) HQ.exitPano() };
  btn.addEventListener('click', () => { if (HQ.pano) HQ.exitPano(); else if (HQ.on) HQ.stop(); else HQ.start() });
  hqpCancel.addEventListener('click', () => HQ.stop());
  hqpExit.addEventListener('click', () => HQ.exitPano());
  hqpZOut.addEventListener('click', () => setPanoZoom(panoZoom / 1.25));
  hqpZRst.addEventListener('click', () => setPanoZoom(1));
  hqpZIn.addEventListener('click', () => setPanoZoom(panoZoom * 1.25));
  hqpSnap.addEventListener('click', () => { if (!HQ.pano) return; const t = hqpSnap.textContent; hqpSnap.textContent = '⏳ 重新計算中…'; hqpSnap.disabled = true; setTimeout(() => { let cv = null; try { cv = snapSharp() } catch (e) { console.warn('snap', e) } hqpSnap.textContent = t; hqpSnap.disabled = false; foc.key = ''; if (cv) openHqPreview([{ canvas: cv, w: cv.width, h: cv.height, deg: null, degLabel: '目前角度・' + cv.width + '×' + cv.height }], 0) }, 60) });
  hqPanoEl.addEventListener('pointerdown', e => {
    if (e.target.closest('.hqp-bar')) return; hqPanoEl.setPointerCapture(e.pointerId); panoPts.set(e.pointerId, [e.clientX, e.clientY]);
    if (panoPts.size === 1) { panoLast = [e.clientX, e.clientY]; hqPanoEl.classList.add('drag') }
    else if (panoPts.size === 2) { const [a, b] = [...panoPts.values()]; panoD0 = Math.hypot(a[0] - b[0], a[1] - b[1]); panoZ0 = panoZoom; panoLast = null }
  });
  hqPanoEl.addEventListener('pointermove', e => {
    if (!panoPts.has(e.pointerId)) return; panoPts.set(e.pointerId, [e.clientX, e.clientY]);
    if (panoPts.size === 2 && panoD0) { const [a, b] = [...panoPts.values()]; setPanoZoom(panoZ0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / panoD0) }
    else if (panoPts.size === 1 && panoLast) {
      const dx = e.clientX - panoLast[0], dy = e.clientY - panoLast[1]; panoLast = [e.clientX, e.clientY];
      const sens = (2 * Math.atan(Math.tan(panoBaseFov * Math.PI / 360) / panoZoom)) / Math.max(200, view.clientHeight);
      panoYaw -= dx * sens; panoPitch = Math.max(-1.42, Math.min(1.42, panoPitch + dy * sens))
    }
  });
  const panoUp = e => { panoPts.delete(e.pointerId); if (panoPts.size < 2) panoD0 = 0; if (panoPts.size === 1) { panoLast = [...panoPts.values()][0] } else if (panoPts.size === 0) { panoLast = null; hqPanoEl.classList.remove('drag') } };
  hqPanoEl.addEventListener('pointerup', panoUp); hqPanoEl.addEventListener('pointercancel', panoUp);
  hqPanoEl.addEventListener('wheel', e => { e.preventDefault(); setPanoZoom(panoZoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12)) }, { passive: false });
  hqmX.addEventListener('click', closeHqPreview);
  hqmClose.addEventListener('click', closeHqPreview);
  hqmEl.addEventListener('click', e => { if (e.target === hqmEl) closeHqPreview() });
  hqmZOut.addEventListener('click', () => setHqTransform(hqZoom / 1.25));
  hqmZRst.addEventListener('click', () => setHqTransform(1, 0, 0));
  hqmZIn.addEventListener('click', () => setHqTransform(hqZoom * 1.25));
  hqmRng.addEventListener('input', e => selectHqShot(+e.target.value));
  {
    const pts = new Map(); let d0 = 0, z0 = 1, lastP = null, scrubX = 0, scrubIdx = 0;
    hqmStage.addEventListener('pointerdown', e => {
      hqmStage.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) { lastP = [e.clientX, e.clientY]; scrubX = e.clientX; scrubIdx = hqIdx; hqmStage.classList.add('drag') }
      else if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = hqZoom; lastP = null }
    });
    hqmStage.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2 && d0) { const [a, b] = [...pts.values()]; setHqTransform(z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / d0) }
      else if (pts.size === 1 && lastP) {
        const dx = e.clientX - lastP[0], dy = e.clientY - lastP[1]; lastP = [e.clientX, e.clientY];
        if (hqZoom > 1.02) setHqTransform(hqZoom, hqPanX + dx, hqPanY + dy);
        else if (hqShots.length > 1) { const step = Math.round((e.clientX - scrubX) / 38), ni = Math.max(0, Math.min(hqShots.length - 1, scrubIdx + step)); if (ni !== hqIdx) selectHqShot(ni) }
      }
    });
    const mUp = e => { pts.delete(e.pointerId); if (pts.size < 2) d0 = 0; if (pts.size === 1) { lastP = [...pts.values()][0] } else if (pts.size === 0) { lastP = null; hqmStage.classList.remove('drag') } };
    hqmStage.addEventListener('pointerup', mUp); hqmStage.addEventListener('pointercancel', mUp);
    hqmStage.addEventListener('wheel', e => { e.preventDefault(); setHqTransform(hqZoom * (e.deltaY < 0 ? 1.14 : 1 / 1.14)) }, { passive: false })
  }
  hqmDl.addEventListener('click', () => { triggerHqDownload(); hqmMsg.textContent = hqZoom > 1.02 ? '✅ 已開始下載目前裁切構圖 PNG' : '✅ 已開始下載 PNG（手機亦可長按上方圖片存入相簿）' });
  hqmShare.addEventListener('click', async () => {
    const t = getActiveSave(); if (!t || !t.file || !navigator.share) { triggerHqDownload(); return }
    try { await navigator.share({ files: [t.file], title: '僑蓮雄鋒 3D 高畫質渲染圖' }); hqmMsg.textContent = '✅ 已開啟儲存／分享選單' }
    catch (err) { if (err && err.name === 'AbortError') return; triggerHqDownload(); hqmMsg.textContent = '已改用下載；若未存入相簿，請長按上方圖片儲存' }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!hqmEl.hidden) closeHqPreview(); else if (HQ.on) HQ.stop(); else if (HQ.pano) HQ.exitPano() } });
  document.getElementById('bar').addEventListener('click', stopAllHQ); document.getElementById('deco').addEventListener('click', stopAllHQ);
  for (const id of ['v-night', 'v-fw', 'v-yb', 'v-jn', 'v-d8', 'v-lbl', 'v-fs', 'v-app']) document.getElementById(id).addEventListener('click', stopAllHQ)
}
// PWA / 加到主畫面提醒與安裝按鈕
(() => {
  const KEY = 'qiaolian-a2hs-seen';
  const btnApp = document.getElementById('v-app');
  const banner = document.getElementById('a2hs');
  const btnGo = document.getElementById('a2hs-go');
  const btnNo = document.getElementById('a2hs-no');
  const modal = document.getElementById('a2hs-m');
  const body = document.getElementById('a2hsm-body');
  const btnX = document.getElementById('a2hsm-x');
  const btnOk = document.getElementById('a2hsm-ok');
  const sub = document.getElementById('a2hs-sub');
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => { });
  }
  const isStandalone = (() => { try { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true } catch (_) { return false } })();
  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isInApp = /Line\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(ua);
  let deferredPrompt = null;
  const markSeen = () => { try { localStorage.setItem(KEY, '1') } catch (_) { } };
  const hasSeen = () => { try { return localStorage.getItem(KEY) === '1' } catch (_) { return true } };
  const syncBtns = () => {
    if (isStandalone) { btnApp.hidden = true; banner.hidden = true; modal.hidden = true; return }
    btnApp.hidden = false;
    btnApp.textContent = deferredPrompt ? '📲 安裝 App' : '📲 加到主畫面';
    btnGo.textContent = deferredPrompt ? '📲 立即安裝' : '📲 加到主畫面';
    if (sub) sub.textContent = deferredPrompt ? '一鍵安裝到桌面，全螢幕開啟更順手' : '全螢幕操作更順手、免每次找網址';
  };
  const buildGuide = () => {
    const steps = [];
    if (isInApp) {
      steps.push('<div class="a2-warn">目前在 LINE / FB / IG 內建瀏覽器中，無法直接建立 App 圖示。請先點選右上角或右下角「<b>在預設瀏覽器開啟</b>」（' + (isIOS ? 'Safari' : 'Chrome') + '）。</div>');
    }
    if (isIOS) {
      steps.push('<div class="a2-step"><i>1</i><span>用 <b>Safari</b> 點下方工具列的 <b>分享圖示（方框＋向上箭頭 ⬆）</b></span></div>');
      steps.push('<div class="a2-step"><i>2</i><span>往下滑找到並點選「<b>加入主畫面</b>」，再按右上角「<b>新增</b>」即可</span></div>');
    } else if (isAndroid) {
      steps.push('<div class="a2-step"><i>1</i><span>用 <b>Chrome / Edge</b> 點右上角選單 <b>⋮</b></span></div>');
      steps.push('<div class="a2-step"><i>2</i><span>點選「<b>加到主畫面</b>」或「<b>安裝應用程式</b>」並確認即可</span></div>');
    } else {
      steps.push('<div class="a2-step"><i>1</i><span>在 <b>Chrome / Edge</b> 點網址列右側的「<b>安裝</b>」圖示（電腦螢幕＋向下箭頭）</span></div>');
      steps.push('<div class="a2-step"><i>2</i><span>若使用 Mac <b>Safari</b>，點右上角「<b>分享 → 加入 Dock</b>」即可像獨立 App 開啟</span></div>');
    }
    steps.push('<p class="a2-tip">加入後會保留專屬圖示與全螢幕視窗，且更新版本時仍會自動收到新版提醒。</p>');
    body.innerHTML = steps.join('');
  };
  const closeModal = () => { modal.hidden = true };
  const triggerInstall = async () => {
    markSeen(); banner.hidden = true;
    if (deferredPrompt) {
      const dp = deferredPrompt; deferredPrompt = null;
      try { dp.prompt(); await dp.userChoice } catch (_) { }
      syncBtns();
      return;
    }
    buildGuide(); modal.hidden = false;
  };
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; syncBtns() });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; markSeen(); btnApp.hidden = true; banner.hidden = true; modal.hidden = true });
  btnApp.addEventListener('click', triggerInstall);
  btnGo.addEventListener('click', triggerInstall);
  btnNo.addEventListener('click', () => { markSeen(); banner.hidden = true });
  btnX.addEventListener('click', closeModal);
  btnOk.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal() });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal() });
  syncBtns();
  if (!isStandalone && !hasSeen() && !SHARE.opened) {
    setTimeout(() => { if (!isStandalone && !hasSeen() && modal.hidden) banner.hidden = false }, 2200);
  }
})();
{ let m = 0; const b = document.getElementById('v-lbl'), names = ['標籤：全部', '標籤：地標', '標籤：關']; b.addEventListener('click', () => { m = (m + 1) % 3; b.textContent = names[m]; hud.classList.toggle('m1', m === 1); hud.classList.toggle('m2', m === 2); b.classList.toggle('on', m > 0) }) }
document.getElementById('v-yb').addEventListener('click', e => { YB.visible = !YB.visible; e.currentTarget.classList.toggle('on', YB.visible) });
{ /* 帝景 8 號三種狀態（Sean 2026/12/23）：solid 完工模擬（大樓＋綠化）／dash 虛線輪廓＋現有房子／old 隱藏，只看現況的舊公寓、華廈。2026/12/23 起管所有規劃中的案，和「興建中・預售」分開 */
  const b = document.getElementById('v-d8'), M8 = { solid: '實體', dash: '虛線', old: '隱藏' }; let m8 = 'solid'; try { if (!SHARE.opened && !localStorage.getItem('qiaolian-planv')) { localStorage.removeItem('qiaolian-d8'); localStorage.setItem('qiaolian-planv', '1') } const v = localStorage.getItem('qiaolian-d8'); if (M8[v]) m8 = v } catch (_) { }
  const ap = () => { const m = m8 === 'solid' && ap.home ? 'dash' : m8; JN.d8.solid.visible = m === 'solid'; JN.d8.dash.visible = m === 'dash'; JN.d8.old.visible = m !== 'solid'; b.textContent = '📐 規劃中：' + M8[m] + (m !== m8 ? '（找我家時）' : ''); b.classList.toggle('on', m !== 'old'); document.body.classList.toggle('nod8', m === 'old'); markShadow(true, false); if (typeof MM !== 'undefined') MM.dirty = true };
  window.setD8 = v => { m8 = v; try { localStorage.setItem('qiaolian-d8', m8) } catch (_) { } ap() };
  b.addEventListener('click', () => setD8({ solid: 'dash', dash: 'old', old: 'solid' }[m8])); JN.d8.apply = ap; ap();
  window.d8Home = v => { if (!!ap.home !== v) { ap.home = v; ap() } }   /* 找我家「看整棟」站在帝景 8 後方，實體會擋住，暫時改虛線 */
}
document.getElementById('v-jn').addEventListener('click', e => { JN.todo.visible = !JN.todo.visible; e.currentTarget.classList.toggle('on', JN.todo.visible); e.currentTarget.textContent = '🏗 興建中・預售：' + (JN.todo.visible ? '顯示' : '隱藏'); document.body.classList.toggle('nojn', !JN.todo.visible); JN.d8.apply() });
fwBtn.addEventListener('click', () => { FW.on = !FW.on; FW.t101 = 0; fwBtn.classList.toggle('on', FW.on); if (FW.on && !night) document.getElementById('v-night').click() });

S.traverse(o => { [].concat(o.material || []).forEach(m => { if (m.__lin) return; m.__lin = 1; if (m.color) m.color.convertSRGBToLinear(); if (m.emissive) m.emissive.convertSRGBToLinear() }) });
cam.position.set(...V.aerial.p); ctl.target.set(...V.aerial.t);
const MAX_DPR = Math.min(devicePixelRatio || 1, LITE ? 1 : 2); let curDpr = MAX_DPR, emaMs = 16.7, slowAcc = 0, fastAcc = 0, camKey = 0, idleT = 0;
function applyDpr(d) { if (Math.abs(d - R.getPixelRatio()) < 0.01) return; R.setPixelRatio(d); size(); if (typeof MM !== 'undefined') MM.dirty = true }
function size() { const w = view.clientWidth, h = view.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = (() => { try { return wantFov() } catch (_) { return w < h ? 62 : 45 } })(); cam.updateProjectionMatrix();   /* 不要先跳回 62° 再慢慢轉回（原本每次調解析度就會一縮一放） */ if (typeof MM !== 'undefined') MM.dirty = true }
const ro = new ResizeObserver(size); ro.observe(view); size();
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
// 第一人稱視角：拖曳方向同 Google 街景（畫面跟著手指走），雙指／滾輪只縮放
const FPM = { on: false };
{
  const pts = new Map(); let d0 = 0, z0 = 1; const el = R.domElement, setZ = z => { cam.zoom = Math.max(.8, Math.min(5, z)); cam.updateProjectionMatrix() };
  el.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = cam.zoom } });
  let mid = null; const midOf = () => { const [a, b] = [...pts.values()]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
  el.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (FPM.on && pts.size === 2 && d0) {
      const [a, b] = [...pts.values()]; setZ(z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / d0);
      /* 改為街景式操作：雙指只縮放，不再平移（避免縮放時人跟著亂跑） */
    }
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) { d0 = 0; mid = null } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', e => { if (FPM.on) { e.preventDefault(); setZ(cam.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1)) } }, { passive: false })
}
// 室內移動：限制在該戶範圍內，視線高度固定
function clampIn(p) {
  if (!IG.visible || !IN.P) return p; const [a0, b0] = IN.PT(IN.P.bb[0], IN.P.bb[1]), [a1, b1] = IN.PT(IN.P.bb[2], IN.P.bb[3]);
  if (curK === 'i9') { const l = tower.worldToLocal(p.clone()), c = (v, a, b) => Math.min(Math.max(v, a), b); l.z = c(l.z, -4.8, 4.8); l.x = c(l.x, Math.abs(l.z) > 3.3 ? -2.8 : -5, 1.25); if (l.x < 0 && Math.abs(l.z) < 3.3) l.z = c(l.z, -.55, .55); return tower.localToWorld(l) }   /* 梯廳：只在公共走道裡走 */
  const l = tower.worldToLocal(p.clone()); l.x = Math.min(Math.max(l.x, Math.min(a0, a1) + .35), Math.max(a0, a1) - .35); l.z = Math.min(Math.max(l.z, Math.min(b0, b1) + .35), Math.max(b0, b1) - .35); return tower.localToWorld(l)
}
const ROOF = k => k === 'bld' && typeof FIND !== 'undefined' && FIND.roof();   /* 各棟頂樓：點屋頂地面走動（Sean 2026/12/23） */
const WALK = k => isI(k) || k === 'lobby' || k === 'street' || ROOF(k);
const vis = o => { for (; o; o = o.parent)if (!o.visible) return false; return true };
function walk(d) { if (!WALK(curK)) return; anim = null; const n = cam.position.clone().add(d); const c = IG.visible && isI(curK) ? clampIn(n) : ROOF(curK) ? FIND.stroll(n) : n; const dd = c.sub(cam.position); cam.position.add(dd); ctl.target.add(dd) }
// 街景式移動：室內（第一人稱）單指拖曳只轉頭；「點一下地板」才走過去，地上先出現落點圈；外觀仍是雙擊移過去
// 小地圖：左上角俯視該戶平面，藍點＋扇形＝人站的位置與面向；點小地圖也能直接走到那裡
const PEG = new T.Group(); PEG.layers.set(1); const PEGScene = new T.Scene(); PEGScene.add(PEG);
const mmS = new T.Scene(), mmC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), mmShow = new T.ShaderMaterial({ uniforms: { a: { value: null } }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D a;varying vec2 vU;void main(){gl_FragColor=texture2D(a,vU);}', depthTest: false, depthWrite: false }), mmQuad = new T.Mesh(new T.PlaneGeometry(2, 2), mmShow); mmQuad.frustumCulled = false; mmS.add(mmQuad);
{
  const dot = new T.Mesh(new T.CircleGeometry(.32, 24), new T.MeshBasicMaterial({ color: 0x1a73e8, depthTest: false, transparent: true }));
  const rim = new T.Mesh(new T.RingGeometry(.32, .42, 24), new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true }));
  const fan = new T.Mesh(new T.CircleGeometry(1.6, 24, Math.PI / 2 - .55, 1.1), new T.MeshBasicMaterial({ color: 0x1a73e8, transparent: true, opacity: .35, depthTest: false }));
  for (const o of [fan, rim, dot]) { o.rotation.x = -Math.PI / 2; o.renderOrder = 20; o.layers.set(1); PEG.add(o) }
}
const RING = new T.Mesh(new T.RingGeometry(.22, .3, 32), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); RING.rotation.x = -Math.PI / 2; RING.renderOrder = 15; S.add(RING);
const mmEl = document.createElement('div'); mmEl.id = 'mmap'; mmEl.innerHTML = '<span>點圖移動・拖曳換位</span><button class="mmc" aria-label="關閉小地圖">✕</button><button class="mmx" aria-label="放大平面圖">⤢</button><button class="mmo" aria-label="打開小地圖">🗺️</button>'; view.appendChild(mmEl);
mmEl.querySelector('.mmx').addEventListener('click', e => { e.stopPropagation(); MM.big = !MM.big; MM.dirty = true; mmEl.classList.toggle('big', MM.big); e.currentTarget.textContent = MM.big ? '✕' : '⤢'; e.currentTarget.setAttribute('aria-label', MM.big ? '縮小平面圖' : '放大平面圖') });
/* 小地圖位置（Sean 12/23：可關閉或換位置）：靠左或靠右、上下自由，記在 qiaolian-mm；上下界避開上方按鈕與下方選單 */
const MP = (() => { try { const v = JSON.parse(localStorage.getItem('qiaolian-mm')); if (v && (v.s === 'l' || v.s === 'r') && v.f >= 0 && v.f <= 1) return { s: v.s, f: v.f, off: !!v.off } } catch (_) { } return { s: 'l', f: 0, off: false } })();
const mpSave = () => { try { localStorage.setItem('qiaolian-mm', JSON.stringify(MP)) } catch (_) { } };
const mpB = { t: -1e9, l: 76, r: 76, bl: 400, br: 400 };
function mpBounds() {
  const now = performance.now(); if (now - mpB.t < 400) return mpB; mpB.t = now; const v = view.getBoundingClientRect();
  const bot = (...ids) => ids.reduce((m, id) => { const e = document.getElementById(id), r = e && e.getBoundingClientRect(); return r && r.height ? Math.max(m, r.bottom - v.top) : m }, 0);
  mpB.l = bot('modesw', 'airbar') + 8; mpB.r = Math.max(bot('v-more') + 8, mpB.l); const br = document.getElementById('bar').getBoundingClientRect(); const bb = (br.height ? br.top - v.top : v.height) - 8, W = v.width; mpB.bl = mpB.br = mpB.bb = bb;
  for (const id of ['airleg', 'luxleg']) { const e = document.getElementById(id), q = e && e.getBoundingClientRect(); if (!q || !q.height) continue; const y = q.top - v.top - 8; if (q.left - v.left < 140) mpB.bl = Math.min(mpB.bl, y); if (q.right - v.left > W - 140) mpB.br = Math.min(mpB.br, y) }   // 圖例卡片在下方時讓到它上面
  return mpB
}
{
  let d = null;
  mmEl.addEventListener('pointerdown', e => { if (!e.isPrimary || e.target.closest('button')) return; e.preventDefault(); d = { x: e.clientX, y: e.clientY, mx: MM.x, my: MM.y, t: performance.now(), mv: false }; mmEl.setPointerCapture(e.pointerId) });
  mmEl.addEventListener('pointermove', e => {
    if (!d || !e.isPrimary || MM.big) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.mv && Math.hypot(dx, dy) < 8) return; d.mv = true;
    MM.drag = [Math.min(Math.max(d.mx + dx, 4), view.clientWidth - MM.w - 4), Math.min(Math.max(d.my + dy, 4), view.clientHeight - MM.h - 4)]
  });
  const end = (e, ok) => {
    if (!d || !e.isPrimary) return; const q = d; d = null;
    if (q.mv) { const [x, y] = MM.drag, b = mpBounds(); MM.drag = null; MP.s = x + MM.w / 2 > view.clientWidth / 2 ? 'r' : 'l'; const lo = MP.s === 'r' ? b.r : b.l, hi = (MP.s === 'r' ? b.br : b.bl) - MM.h; MP.f = hi > lo ? Math.min(1, Math.max(0, (y - lo) / (hi - lo))) : 0; mpSave() }
    else if (ok && MM.tap && performance.now() - q.t < 500 && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 10) MM.tap(e.clientX, e.clientY)
  };
  mmEl.addEventListener('pointerup', e => end(e, true)); mmEl.addEventListener('pointercancel', e => end(e, false));
  const off = v => { MP.off = v; MM.dirty = true; mpSave() };
  mmEl.querySelector('.mmc').addEventListener('click', () => off(true)); mmEl.querySelector('.mmo').addEventListener('click', () => off(false));
}
function walkTo(p, keepDir = true) {
  const dir = new T.Vector3(); cam.getWorldDirection(dir); const eye = cam.position.y, p1 = (IG.visible && isI(curK) ? clampIn(p.clone()) : ROOF(curK) ? FIND.stroll(p.clone()) : p.clone()); p1.y = eye;
  anim = { t0: performance.now(), p0: cam.position.clone(), t0v: ctl.target.clone(), p1, t1: p1.clone().add(dir.multiplyScalar(.3)) }; anim.dur = 650
}
function showRing(pt, stay) { RING.position.set(pt.x, pt.y + .02, pt.z); RING.material.opacity = .9; RING.userData.fade = stay ? 0 : 1 }
{
  const ray = new T.Raycaster(), m = new T.Vector2(), el = R.domElement; let lt = 0, lp = [0, 0], dn = null, multi = false, hv = 0;
  const pick = (cx, cy, objs) => {
    const r = el.getBoundingClientRect(); m.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(m, cam);
    return ray.intersectObjects(objs, true).filter(h => vis(h.object) && !(FPM.on && h.distance > 40) && !(h.object.material && h.object.material.transparent && h.object.material.opacity < .5))
  };
  /* 屋頂：直接和腳下的平面求交點，點到護欄外就走到最靠近的邊緣 */
  const onRoof = (cx, cy) => { const r = el.getBoundingClientRect(); m.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(m, cam); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -.03) return null; const k = 1.65 / -d.y; return k > 70 ? null : FIND.stroll(new T.Vector3(o.x + d.x * k, o.y, o.z + d.z * k)) };
  const inMM = (cx, cy) => { if (!MM.on) return false; const r = el.getBoundingClientRect(), x = cx - r.left, y = cy - r.top; return x >= MM.x && x <= MM.x + MM.w && y >= MM.y && y <= MM.y + MM.h };
  const isDoor = o => { for (; o; o = o.parent)if (UD && o === UD.leaf) return true; return false };
  el.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; if (!e.isPrimary) multi = true });
  // 滑鼠移動時（電腦）在地板上預覽落點圈
  el.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.buttons || !FPM.on || !WALK(curK)) return; const now = performance.now(); if (now - hv < 60) return; hv = now;
    if (inMM(e.clientX, e.clientY)) { RING.material.opacity = 0; return } if (ROOF(curK)) { const q = onRoof(e.clientX, e.clientY); if (q) showRing(q.setY(q.y - 1.65), true); else RING.material.opacity = 0; return } const hs = pick(e.clientX, e.clientY, IG.visible ? [IG] : S.children); const h = hs[0];
    if (h && h.face && Math.abs(h.face.normal.clone().transformDirection(h.object.matrixWorld).y) > .7 && h.point.y < cam.position.y - .8) showRing(h.point, true); else RING.material.opacity = 0
  });
  el.addEventListener('pointerup', e => {
    const now = performance.now(); if (!e.isPrimary || e.lbl) return;
    if (!dn || multi || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 10 || now - dn[2] > 350) { multi = false; lt = 0; return }
    if (IG.visible && isI(curK) && !inMM(e.clientX, e.clientY)) { const h = pick(e.clientX, e.clientY, [IG])[0]; let o = h && h.object, q = null; if (o && o.userData.bathFan && typeof AIRFLOW !== 'undefined') { AIRFLOW.bathFanCycle(); return } for (; o && !q; o = o.parent)q = o.userData && (o.userData.dr || o.userData.cb); if (q) { togDC(q); return } }   // 點房門／櫃門：開關
    if (FPM.on && WALK(curK)) { tap(e.clientX, e.clientY); return }                     // 室內：點一下就走
    if (now - lt < 400 && Math.hypot(e.clientX - lp[0], e.clientY - lp[1]) < 30) { lt = 0; dbl(e.clientX, e.clientY) } else { lt = now; lp = [e.clientX, e.clientY] }
  });
  function tap(cx, cy) {
    if (ROOF(curK)) { const q = onRoof(cx, cy); if (q) { showRing(new T.Vector3(q.x, q.y - 1.65, q.z)); walkTo(q) } return }
    if (inMM(cx, cy)) {
      const r = el.getBoundingClientRect(), u = (cx - r.left - MM.x) / MM.w * 2 - 1, v = -((cy - r.top - MM.y) / MM.h * 2 - 1);
      const p = new T.Vector3(u, v, 0).unproject(MM.cam); p.y = cam.position.y; showRing(new T.Vector3(p.x, IN.FY || 0, p.z)); walkTo(p); return
    }
    const hs = pick(cx, cy, IG.visible && isI(curK) ? [IG] : S.children); if (!hs.length) return; const h = hs[0]; if (isDoor(h.object)) return;
    const flo = h.face && Math.abs(h.face.normal.clone().transformDirection(h.object.matrixWorld).y) > .7;
    // 點到牆或家具：走到它前面一點；點到地板：走到那一點
    const q = flo ? h.point.clone() : h.point.clone().sub(ray.ray.direction.clone().setY(0).normalize().multiplyScalar(.6));
    showRing(flo ? h.point : new T.Vector3(q.x, (IN.FY || 0) + .01, q.z)); walkTo(q)
  }
  MM.tap = tap;
  function dbl(cx, cy) {
    if (FPM.on) return; const hs = pick(cx, cy, S.children); if (!hs.length) return; const h = hs[0];
    const d = cam.position.clone().sub(ctl.target), t1 = h.point.clone(), p1 = t1.clone().add(d.multiplyScalar(.65)); anim = { t0: performance.now(), p0: cam.position.clone(), t0v: ctl.target.clone(), p1, t1 }; anim.dur = 900
  }
}
function miniMap() {
  const off = MP.off && !MM.big; let can = FPM.on && IG.visible && isI(curK) && !!IN.P;
  if (can && !MM.big && !MM.drag) { const q = mpBounds(), y1 = MP.s === 'r' ? q.br : q.bl; if (y1 < q.bb && y1 - (MP.s === 'r' ? q.r : q.l) < (off ? 36 : 128)) can = false }   // 圖例展開佔滿時先收起來，不要露出半張
  MM.on = can && !off; mmEl.style.display = can ? 'block' : 'none'; mmEl.classList.toggle('off', off); PEG.visible = MM.on; document.body.classList.toggle('mmbig', !!MM.big && can); if (!can) return;
  const mb = mpBounds(), place = (w, h) => { const lo = MP.s === 'r' ? mb.r : mb.l; MM.w = w; MM.h = h; if (MM.drag) [MM.x, MM.y] = MM.drag; else { MM.x = MP.s === 'r' ? view.clientWidth - w - 12 : 12; MM.y = Math.round(lo + Math.max(0, (MP.s === 'r' ? mb.br : mb.bl) - h - lo) * MP.f) } };
  if (off) { place(36, 36); Object.assign(mmEl.style, { left: MM.x + 'px', top: MM.y + 'px', width: '36px', height: '36px' }); return }
  const [a0, b0] = IN.PT(IN.P.bb[0], IN.P.bb[1]), [a1, b1] = IN.PT(IN.P.bb[2], IN.P.bb[3]), hw = Math.max(Math.abs(a1 - a0), Math.abs(b1 - b0)) / 2 + .6, c = new T.Vector3(...LW((a0 + a1) / 2, 0, (b0 + b1) / 2));
  if (MM.big) { const bh = document.getElementById('bar').offsetHeight; MM.x = 8; MM.y = mb.l; MM.w = view.clientWidth - 16; MM.h = Math.max(160, view.clientHeight - bh - mb.l - 8) } else place(128, 128);
  Object.assign(mmEl.style, { left: MM.x + 'px', top: MM.y + 'px', width: MM.w + 'px', height: MM.h + 'px' });
  const ar = MM.w / MM.h, ex = ar >= 1 ? ar : 1, ey = ar >= 1 ? 1 : 1 / ar; const o = MM.cam; o.left = -hw * ex; o.right = hw * ex; o.top = hw * ey; o.bottom = -hw * ey; o.position.set(c.x, IN.FY + 2.65, c.z); const up = new T.Vector3(...LW(0, 0, 1)).sub(new T.Vector3(...LW(0, 0, 0))); o.up.copy(up); o.lookAt(c.x, IN.FY, c.z); o.updateProjectionMatrix();
  const f = new T.Vector3(); cam.getWorldDirection(f); PEG.position.set(cam.position.x, IN.FY + 2.45, cam.position.z); PEG.rotation.y = Math.atan2(-f.x, -f.z);
  const key = `${UF}:${UU}:${MM.w}x${MM.h}:${MM.big ? 1 : 0}`;
  if (MM.dirty || MM.key !== key || !MM.rt) {
    const tw = Math.min(512, Math.max(128, Math.round(MM.w * R.getPixelRatio()))), th = Math.min(512, Math.max(128, Math.round(MM.h * R.getPixelRatio())));
    if (!MM.rt || MM.rt.width !== tw || MM.rt.height !== th) { if (MM.rt) MM.rt.dispose(); MM.rt = new T.WebGLRenderTarget(tw, th, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, encoding: T.sRGBEncoding }) }
    const bg = S.background, fg = S.fog; S.background = new T.Color(0xf4efe6); S.fog = null;
    R.setRenderTarget(MM.rt); R.shadowMap.needsUpdate = false; R.clear(); R.render(S, o);
    { const hi = IHEMI.intensity, wc = IM.mWall.color.clone(), we = IM.mWall.emissive.clone(), wei = IM.mWall.emissiveIntensity, hm = typeof DAYLIGHT !== 'undefined' && DAYLIGHT.getHeatMesh(), hv = hm && hm.visible, mv = IN.mep && IN.mep.visible, ag = typeof AIRFLOW !== 'undefined' && AIRFLOW.getGroup(), av = ag && ag.visible; if (hm) hm.visible = false; if (IN.mep) IN.mep.visible = false; if (ag) ag.visible = false; IHEMI.intensity = 1.1; IM.mWall.color.setRGB(.035, .035, .04); IM.mWall.emissive.setRGB(0, 0, 0); IM.mWall.emissiveIntensity = 0; R.autoClear = false; R.shadowMap.needsUpdate = false; R.render(IS, o); R.autoClear = true; IHEMI.intensity = hi; IM.mWall.color.copy(wc); IM.mWall.emissive.copy(we); IM.mWall.emissiveIntensity = wei; if (hm) hm.visible = hv; if (IN.mep) IN.mep.visible = mv; if (ag) ag.visible = av }
    R.setRenderTarget(null); S.background = bg; S.fog = fg; MM.dirty = false; MM.key = key
  }
  const H = view.clientHeight; R.setScissorTest(true); R.setScissor(MM.x, H - MM.y - MM.h, MM.w, MM.h); R.setViewport(MM.x, H - MM.y - MM.h, MM.w, MM.h);
  mmShow.uniforms.a.value = MM.rt.texture; R.render(mmS, mmC);
  R.autoClear = false; R.clearDepth(); R.shadowMap.needsUpdate = false; R.render(PEGScene, o); R.autoClear = true;
  R.setScissorTest(false); R.setViewport(0, 0, view.clientWidth, H)
}
let last = performance.now();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* 窗景快取：人在室內時，窗外的周邊（地形、街道、建物、車流）拍一次成環景背景，不再每幀重畫；
   走動超過 3 m（停下來後）、換戶、日夜、季節／時段改變才重拍。自家大樓外殼與燈光仍即時畫。 */
const WC = (() => {
  const L = 3, rt = new T.WebGLCubeRenderTarget(IOS ? 512 : 1024, { generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, encoding: T.sRGBEncoding });
  const cc = new T.CubeCamera(.5, 15000, rt);
  const sky = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.ShaderMaterial({
    uniforms: { env: { value: rt.texture } },
    vertexShader: 'varying vec3 vD;\nvoid main(){ vD=(modelMatrix*vec4(position,0.)).xyz; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: 'uniform samplerCube env;\nvarying vec3 vD;\nvoid main(){ gl_FragColor=sRGBToLinear(textureCube(env,vD));\n#include <encodings_fragment>\n}',
    side: T.BackSide, depthWrite: false, depthTest: false, toneMapped: false, fog: false
  }));
  sky.frustumCulled = false; sky.renderOrder = -1e9; sky.layers.set(3); S.add(sky);
  const at = new T.Vector3(1e9, 0, 0), lp = new T.Vector3(); let on = false, sig = '', still = 0, n = 0;
  const key = () => [UF, UU, night, curK === 'iplan' || curK === 'icook', sun.position.x.toFixed(0), sun.position.y.toFixed(0), sun.position.z.toFixed(0), sun.intensity.toFixed(2), hemi.intensity.toFixed(2), R.toneMappingExposure, S.background.getHexString(), YB.visible, JN.todo.visible, JN.d8.dash.visible, JN.d8.solid.visible].join('|');
  function capture() {
    tower.traverse(o => o.layers.enable(3)); RING.layers.enable(3); S.traverse(o => { if (o.isLight) o.layers.enable(3) });
    const hide = [tower, RING, IG, sky].map(o => [o, o.visible]); hide.forEach(([o]) => o.visible = false);
    cc.position.copy(cam.position); cc.updateMatrixWorld(true); const sm = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; cc.update(R, S); R.shadowMap.autoUpdate = sm;
    hide.forEach(([o, v]) => o.visible = v); at.copy(cam.position); sig = key(); n++
  }
  return {
    dis: false, get on() { return on }, get n() { return n },
    tick(dt) {
      on = !LITE && (!IOS || /[?&]try=1/.test(location.search)) && !this.dis && !HQ.on && !HQ.pano && IG.visible && isI(curK) && !FW.on && !(typeof MOON !== 'undefined' && MOON.low);   /* 月亮低時要靠真實景深被山擋住，不用快取背景 */
      if (!on) { at.set(1e9, 0, 0); return }
      if (cam.position.distanceToSquared(lp) > 1e-6) still = 0; else still += dt; lp.copy(cam.position);
      if (at.x > 1e8 || key() !== sig || (cam.position.distanceTo(at) > L && still > .35 && !anim)) capture()
    },
    render() { sky.position.copy(cam.position); const m = cam.layers.mask; cam.layers.set(3); R.render(S, cam); cam.layers.mask = m }
  }
})();
function loop(now) {
  /* 畫面靜止超過 1 秒、只剩車子在動時，降到每秒約 30 格，手機較不發熱；一碰畫面就恢復全速 */
  if (idleT > 1 && now - last < 28 && !anim && !HQ.on && !HQ.pano && !FW.on) { requestAnimationFrame(loop); return }
  const rawMs = now - last, dt = Math.min(.05, rawMs / 1000); last = now;
  /* 自動解析度：只在「鏡頭在動」時依幀率調降（拖曳順暢）；停下來 0.6 秒後回到最高解析度，靜止畫面清楚且不再來回切換 */
  { const k = cam.position.x + cam.position.y * 3 + cam.position.z * 7 + ctl.target.x * 11 + ctl.target.y * 13 + ctl.target.z * 17 + cam.fov * 19; if (Math.abs(k - camKey) > 1e-4 || anim) { camKey = k; idleT = 0 } else idleT += dt }
  if (!HQ.on && !HQ.pano && !document.hidden) {
    if (idleT > .6) { if (R.getPixelRatio() !== MAX_DPR) applyDpr(MAX_DPR); slowAcc = fastAcc = 0 }
    else if (rawMs > 4 && rawMs < 120) {
      if (R.getPixelRatio() !== curDpr) applyDpr(curDpr);
      emaMs = emaMs * .92 + rawMs * .08;
      if (emaMs > 28) { slowAcc += dt; fastAcc = 0; if (slowAcc > .8 && curDpr > .85) { curDpr = Math.max(.85, Math.round((curDpr - .25) * 100) / 100); applyDpr(curDpr); slowAcc = 0; emaMs = 20 } }
      else if (emaMs < 16) { fastAcc += dt; slowAcc = 0; if (fastAcc > 2 && curDpr < MAX_DPR) { curDpr = Math.min(MAX_DPR, Math.round((curDpr + .25) * 100) / 100); applyDpr(curDpr); fastAcc = 0; emaMs = 20 } }
      else { slowAcc = 0; fastAcc = 0 }
    }
  }
  if (anim) { const t = Math.min(1, (now - anim.t0) / (reduce ? 1 : (anim.dur || 1800))), e = ease(t); cam.position.lerpVectors(anim.p0, anim.p1, e); ctl.target.lerpVectors(anim.t0v, anim.t1, e); if (t >= 1) anim = null }
  CITYNEAR.tick(); WHST.tick(); WC.tick(dt); if (!WC.on) for (const c of cars) { c.s += c.dir * c.v * dt; const q = at(c.pth, c.s, c.off); c.m.position.set(q.x, SURF(q.y) + .01, q.z); c.m.rotation.y = q.ry + (c.dir < 0 ? Math.PI : 0) }
  GLASSU.sync(); if (!WC.on) FW.tick(dt); if (IG.visible) SCR.tick(now); if (IG.visible && (isI(curK) || curK === 'unit') && !HQ.on && !HQ.pano && typeof AIRFLOW !== 'undefined') AIRFLOW.tick(dt); if (night) { const h = (now / 6000) % 1; NB.cab.material.color.setHSL(h, .9, .6); NB.pyM.emissive.setHSL((h + .5) % 1, .8, .5) }
  { const da = doorA; doorA += ((doorOpen ? 1.35 : 0) - doorA) * Math.min(1, dt * 3); if (Math.abs(doorA - da) > .0005) SHD.s = true; DOORS.forEach(d => d.piv.rotation.y = -d.s * doorA) }
  if (SLD) { const st = SLD.t; SLD.t += ((slOpen ? 1 : 0) - SLD.t) * Math.min(1, dt * 3); if (Math.abs(SLD.t - st) > .0005) SHD.s = true; for (const q of SLD.p) { q.m.position.x = q.x + q.dx * SLD.t; q.m.position.z = q.z + q.dz * SLD.t } }
  {
    let dm = false; for (const q of RDOORS.concat(CABS)) { const g = q.open ? 1 : 0; if (q.t !== g) { q.t += (g - q.t) * Math.min(1, dt * 4); if (Math.abs(g - q.t) < .003) q.t = g; q.ap(q.t); dm = true } }
    if (UD && IG.visible) { const ua = UD.a; UD.a += ((UD.open ? 1.55 : 0) - UD.a) * Math.min(1, dt * 3); if (Math.abs(UD.a - ua) > .001) { UD.leaf.rotation.y = UD.s * UD.a; dm = true } }
    if (dm) { SHD.is = true; MM.dirty = true }
  }
  { const fp = cam.position.distanceTo(ctl.target) < 4; ctl.rotateSpeed = fp ? -.28 / cam.zoom : 1; ctl.minDistance = fp ? .05 : 1.5; ctl.enableZoom = !fp; ctl.enablePan = !fp; FPM.on = fp }
  { const fv = wantFov(); if (Math.abs(cam.fov - fv) > .05) { cam.fov = Math.abs(cam.fov - fv) < .4 ? fv : cam.fov + (fv - cam.fov) * Math.min(1, dt * 8); cam.updateProjectionMatrix() } }
  ctl.update(); if (cam.position.y < 1.5) cam.position.y = 1.5; { const d = cam.position.distanceTo(ctl.target); S.fog.near = Math.max(d * .8 + 500, cam.position.y * 40); S.fog.far = S.fog.near + 3000 + cam.position.y * 150 }
  /* 室內白天曝光降到 0.85：白牆、白床、淺木地板原本幾乎都 ≥235 亮度糊成一片 */
  { const ie = IG.visible && isI(curK) && !night; if (ie) { if (R.toneMappingExposure !== .85) R.toneMappingExposure = .85; loop.ie = 1 } else if (loop.ie) { R.toneMappingExposure = night ? 1.15 : 1; loop.ie = 0 } }
  /* 看室內時收起塔樓自己在那一戶的窗框（不能只放在找我家裡，沒開那個功能就不會執行） */
  if (typeof TFAC !== 'undefined') { const c = IG.visible && IN.P ? IN.PT(...IN.P.c) : null; c ? TFAC.hole(UF, Math.sign(c[0]), Math.sign(c[1])) : TFAC.hole(null) }
  if (!HQ.on) KWIN.tick();
  if (HQ.pano) { HQ.renderPano() } else if (HQ.on && !anim) { HQ.step() } else { if (HQ.on && anim) HQ.stop(); R.shadowMap.needsUpdate = SHD.s; SHD.s = false; if (WC.on) WC.render(); else R.render(S, cam); if (IG.visible) { R.shadowMap.needsUpdate = SHD.is; SHD.is = false; R.autoClear = false; R.render(IS, cam); R.autoClear = true } miniMap() }
  if (RING.userData.fade && RING.material.opacity > 0) RING.material.opacity = Math.max(0, RING.material.opacity - dt * 1.2); if (!HQ.pano) { labels(); compass() } requestAnimationFrame(loop)
}
mergeStatic(); zoneInstances([tower, IG]);
document.getElementById('load').remove();
if (LITE) setTimeout(() => { const b = document.getElementById('newver'); if (b) { b.innerHTML = '上次沒有開成功，這次先用輕量模式（畫質較低）。下次開啟會恢復正常。'; b.hidden = false; b.onclick = () => b.hidden = true; setTimeout(() => b.hidden = true, 8000) } }, 1500)
requestAnimationFrame(loop);
/* ---------- 三種模式：完整（原本全部）／裝潢（只有室內與裝潢設定）／氣流（只有氣流設定與問題提示） ----------
   網址 ?mode=deco、?mode=air 直接進 24F A7。各模式記住自己的鏡頭；裝潢↔氣流都在室內，切換時鏡頭不動。 */
let MODE = 'full';
const MST = { full: null, deco: null, air: null }, MODES = { full: '完整', deco: '裝潢', air: '氣流' };
const poseNow = () => ({ k: curK, t: curT, cat: decoCat, p: cam.position.toArray(), g: ctl.target.toArray(), z: cam.zoom });
function poseGo(q) { go(q.k); if (q.p && anim) { anim.p1.fromArray(q.p); anim.t1.fromArray(q.g) } }
function modeUI() {
  ['full', 'deco', 'air'].forEach(m => document.body.classList.toggle('m-' + m, MODE === m));
  document.querySelectorAll('#modesw button').forEach(b => { const on = b.dataset.m === MODE; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) });
  try { const u = new URL(location.href); if (MODE === 'full') u.searchParams.delete('mode'); else u.searchParams.set('mode', MODE); u.searchParams.delete('v'); history.replaceState(null, '', u.pathname + u.search + u.hash) } catch (_) { }
}
function setMode(m, first) {
  if (!MODES[m]) m = 'full';
  if (!first && m === MODE) return;
  if (!first) MST[MODE] = poseNow();
  const inside = curT === 'a7' && isI(curK), prev = MODE; MODE = m; closeTogM(); uopen(false);
  if (m === 'full') {
    const q = MST.full;
    if (prev === 'air' || decoCat === 'air') setCat(MST.deco && MST.deco.cat !== 'air' ? MST.deco.cat : 'decor');
    if (q && !(q.t === 'a7' && inside)) { if (isI(q.k)) poseGo(q); tab(q.t); if (!isI(q.k)) poseGo(q) }
    else if (!q && !inside) tab(curT);
  } else {
    const q = MST[m] || (m === 'deco' ? MST.air : MST.deco);
    if (!inside) { if (q && isI(q.k)) poseGo(q); else go('iplan') }
    tab('a7');
    if (m === 'air') setCat('air'); else setCat(MST.deco && MST.deco.cat && MST.deco.cat !== 'air' ? MST.deco.cat : 'decor');
  }
  modeUI(); requestAnimationFrame(() => size())
}
document.getElementById('modesw').addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if (b) setMode(b.dataset.m) });
/* 原本面板裡的「💨 氣流模擬」分頁與「✕ 退出氣流」改走模式切換，三者狀態一致 */
{
  const ta = document.getElementById('tab-air'); if (ta) ta.addEventListener('click', e => { if (MODE !== 'air') { e.stopImmediatePropagation(); setMode('air') } }, true);
  const ax = document.getElementById('v-airexit'); if (ax) ax.addEventListener('click', e => { e.stopImmediatePropagation(); setMode(MST.air && MST.full && !MST.deco ? 'full' : 'deco') }, true);
  document.querySelectorAll('#decotabs button[data-cat]:not([data-cat=air])').forEach(b => b.addEventListener('click', e => { if (MODE === 'air') { e.stopImmediatePropagation(); MST.deco = Object.assign(MST.deco || {}, { cat: b.dataset.cat }); setMode('deco') } }, true));
}

/* ---------- 重新整理：確保拿到最新版（PWA 加到主畫面後沒有瀏覽器的重新整理鈕） ---------- */
{
  const rb = document.getElementById('v-rel'), ver = (typeof VERSION_TAG === 'string' && VERSION_TAG) || (document.querySelector('script[src*="app.js?v="]') || { src: '' }).src.split('v=')[1] || '';
  const vtxt = ver.replace(/^\d{4}-(\d\d)-(\d\d)\.(\d\d)(\d\d)$/, (_, m, d, h, i) => `${+m}/${+d} ${h}:${i}`);
  const lbl = n => { rb.setAttribute('aria-label', n ? '有新版，點此更新' : '重新整理'); /* Sean 12/22：簡化、不寫時間；有新版時變紅 */ rb.classList.toggle('new', !!n); rb.innerHTML = n ? '<span class="nv">有新版，點我更新</span>' : ''; /* Sean 12/23：有更版才寫中文，更新完回到純符號 */ rb.title = '目前版本 ' + ver + (n ? '；新版 ' + n : '') };
  lbl(''); window.__markNewVer = v => lbl(v);
  rb.addEventListener('click', async () => {
    rb.disabled = true; rb.classList.add('spin'); { const t = rb.querySelector('.nv'); if (t) t.textContent = '更新中…' }
    try { saveV(); localStorage.setItem('qiaolian-pose', JSON.stringify(Object.assign(poseNow(), { F: UF, U: UU, at: Date.now() }))) } catch (_) { }
    try { if ('serviceWorker' in navigator) { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r => r.update().catch(() => { }))) } } catch (_) { }
    try { if (self.caches) { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))) } } catch (_) { }
    const u = new URL(location.href); u.searchParams.set('v', Date.now()); location.replace(u.pathname + u.search + u.hash)
  });
}

{
  let sv = null; try { sv = JSON.parse(localStorage.getItem('qiaolian-view') || 'null') } catch (_) { }
  /* 按「重新整理」前存下的位置（2 分鐘內有效）：回到同一個鏡頭 */
  let ps = null; try { ps = JSON.parse(localStorage.getItem('qiaolian-pose') || 'null'); localStorage.removeItem('qiaolian-pose'); if (ps && !(Date.now() - ps.at < 120000)) ps = null } catch (_) { }
  const um = (new URLSearchParams(location.search).get('mode') || '').toLowerCase(), m = MODES[um] && um !== 'full' ? um : 'full';
  if (ps && UNITS[ps.U]) { UF = ps.F; UU = ps.U; setUnit(true) }
  else if (m !== 'full' && !SHARE.q) { UF = 24; UU = 'A7'; setUnit(true) }   /* 專用網址：直接進自己家 */
  else if (sv && UNITS[sv.U] && sv.F >= 5 && sv.F <= 35) { UF = sv.F; UU = sv.U; setUnit(true) }
  const k = sv && V[sv.k] ? sv.k : 'hero', t = sv && document.querySelector(`#tabs button[data-tab="${sv.t}"]`) ? sv.t : 'ext';
  if (!SHARE.q) setTimeout(() => {   /* 有分享連結時由 js/share.js 還原 */
    if (m !== 'full') { if (ps && isI(ps.k)) MST[m] = ps; else go('iplan'); if (ps && ps.cat && ps.cat !== 'air') MST.deco = { cat: ps.cat }; setMode(m, true) }
    else if (ps && V[ps.k]) { tab(ps.t); if (ps.cat && ps.t === 'a7') setCat(ps.cat); poseGo(ps); modeUI() }
    else { tab(t); go(k); modeUI() }
    if (sv && sv.n && !night) document.getElementById('v-night').click()
  }, 700)
}

// 採光圖例與氣流圖例同時顯示時，氣流圖例依採光圖例實際高度往上疊，不互相蓋住（原本固定 bottom:214px，房間標籤換行變高時會重疊）
(() => {
  const L = document.getElementById('luxleg'), A = document.getElementById('airleg');
  if (!L || !A) return;
  const shown = el => !el.hidden && getComputedStyle(el).display !== 'none';
  const fit = () => {
    if (shown(L) && shown(A) && !document.body.classList.contains('airfocus')) {
      A.style.bottom = (parseFloat(getComputedStyle(L).bottom) + L.offsetHeight + 8) + 'px';
    } else A.style.bottom = '';
  };
  if (window.ResizeObserver) { const ro = new ResizeObserver(fit); ro.observe(L); ro.observe(A); }
  const mo = new MutationObserver(fit);
  mo.observe(L, { attributes: true, attributeFilter: ['hidden', 'style', 'class'] });
  mo.observe(A, { attributes: true, attributeFilter: ['hidden', 'class'] });
  mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  fit();
})();

// 氣流分頁「進階」收合（記住狀態）
(() => {
  const b = document.getElementById('v-adv'), sp = document.getElementById('stylep'); if (!b || !sp) return;
  let adv = false; try { adv = localStorage.getItem('qiaolian-airadv') === '1' } catch (_) { }
  const ap = () => { sp.classList.toggle('adv', adv); b.textContent = '⚙ 進階：管線施工・門縫・鄰居・風向・房門 ' + (adv ? '▴' : '▾'); b.classList.toggle('on', adv) };
  b.addEventListener('click', () => { adv = !adv; try { localStorage.setItem('qiaolian-airadv', adv ? '1' : '0') } catch (_) { } ap() });
  ap();
})();

// 新風機方案／風量（含自動）／情境／浴室排風／室外 PM2.5／門縫：多區氣流網路模擬的條件切換
function ventUI() {
  if (typeof VENT === 'undefined') return;
  const c = VENT.cfg, q = id => document.getElementById(id), hasM = !!(IN.P && IN.P.r3);
  for (const id of ['ventrow', 'vposrow', 'vsprow', 'scnrow', 'condrow', 'winrow', 'pmorow', 'gaprow']) { const r = q(id); if (r) r.hidden = !hasM || (id === 'vsprow' && !(VENT.SPD_ORDER[c.scheme] || []).length || (id === 'vsprow' && c.scheme === 'cur') || (id === 'vposrow' && c.scheme !== 'vdb')) }
  document.querySelectorAll('#stylep button[data-vs]').forEach(b => b.classList.toggle('on', b.dataset.vs === c.scheme));
  document.querySelectorAll('#stylep button[data-vpos]').forEach(b => b.classList.toggle('on', b.dataset.vpos === c.vpos));
  document.querySelectorAll('#stylep button[data-scn]').forEach(b => b.classList.toggle('on', b.dataset.scn === c.scene));
  document.querySelectorAll('#stylep button[data-gap]').forEach(b => b.classList.toggle('on', b.dataset.gap === c.gap));
  document.querySelectorAll('#stylep button[data-bout]').forEach(b => b.classList.toggle('on', b.dataset.bout === (c.bout || 'wall')));
  document.querySelectorAll('#stylep button[data-duct]').forEach(b => b.classList.toggle('on', b.dataset.duct === (c.duct || 'new')));
  const bb = document.querySelector('#stylep button[data-bath]'); if (bb) { bb.classList.toggle('on', c.bath !== 'off'); bb.textContent = c.bath === '24h' ? '🚿 浴室排風 24h（80）' : c.bath === 'boost' ? '🚿 浴室排風 加強 150' : '🚿 浴室排風 關（洗澡才開）' }
  const ws = (c.win || '').split(',').filter(Boolean); document.querySelectorAll('#stylep button[data-win]').forEach(b => b.classList.toggle('on', ws.includes(b.dataset.win)));
  const wg = document.querySelector('#stylep button[data-wgap]'); if (wg) { wg.textContent = c.winGap === '10' ? '開 10 cm' : '縫 2 cm'; wg.classList.toggle('on', c.winGap === '10') }
  const vc = q('vspc'); if (vc) {
    const U = VENT.unit(), keys = Object.keys(U.spd || {}), R = typeof AIRFLOW !== 'undefined' && AIRFLOW.getVent ? AIRFLOW.getVent() : null;
    vc.innerHTML = `<button data-vsp="auto">🤖 自動${c.speed === 'auto' && R && R.speed ? '：' + VENT.spdName(R.speed) : ''}</button>` + '<button data-vsp="off">關</button>' + keys.map(k => `<button data-vsp="${k}">${VENT.spdName(k)} ${U.spd[k].q}</button>`).join('');
    vc.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.vsp === c.speed || (c.speed !== 'auto' && !U.spd[c.speed] && b.dataset.vsp === (U.kind === 'supply' ? 'L' : 'M'))));
  }
  { const ds = q('grp-dsum'); if (ds) { const U = VENT.unit(); ds.textContent = (c.scheme === 'none' ? '不裝新風' : c.scheme === 'cur' ? '原配置' : U.short + (c.scheme === 'vdb' ? '・' + (VENT.VPOS[c.vpos] || '') : '')) + '・門縫 ' + ({ 1: '1 cm', 2: '2 cm', grille: '通氣百葉' }[c.gap] || c.gap) + '・風管' + (c.duct === 'old' ? '原路徑' : '走過樑孔') } }
  const pr = q('v-pmo'), pv = q('v-pmov'); if (pr && document.activeElement !== pr) pr.value = c.pmOut; if (pv) { const v = c.pmOut; pv.textContent = v + (v <= 15.4 ? ' 優' : v <= 35.4 ? ' 普' : v <= 54.4 ? ' 橘' : ' 紅') }
}
(() => {
  const sp = document.getElementById('stylep'); if (!sp || typeof VENT === 'undefined') return;
  { const gd = document.getElementById('grp-design'); if (gd) gd.addEventListener('click', () => { const o = sp.classList.toggle('dopen'); gd.setAttribute('aria-expanded', o); gd.querySelector('i').textContent = o ? '▾' : '▸' }); sp.classList.add('adv') }
  const set = (k, v, geo) => { if (typeof AIRFLOW !== 'undefined') AIRFLOW.setVent(k, v); else VENT.set(k, v); if (geo) rebuildKeep(); ventUI() };
  sp.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.vs) set('scheme', b.dataset.vs, true);
    else if (b.dataset.vpos) set('vpos', b.dataset.vpos, true);
    else if (b.dataset.vsp) set('speed', b.dataset.vsp);
    else if (b.dataset.scn) set('scene', b.dataset.scn);
    else if (b.dataset.gap) set('gap', b.dataset.gap);
    else if (b.dataset.bout) set('bout', b.dataset.bout);
    else if (b.dataset.duct) set('duct', b.dataset.duct, true);
    else if (b.dataset.bath) set('bath', ({ off: '24h', '24h': 'boost', boost: 'off' })[VENT.cfg.bath] || '24h');
    else if (b.dataset.win) { const w = (VENT.cfg.win || '').split(',').filter(Boolean), k = b.dataset.win, i = w.indexOf(k); if (i >= 0) w.splice(i, 1); else w.push(k); set('win', w.join(',')) }
    else if (b.dataset.wgap) set('winGap', VENT.cfg.winGap === '10' ? '2' : '10');
    else if (b.dataset.makeup || b.dataset.hood || b.dataset.cmode || b.dataset.wind || b.dataset.dall || b.closest('#drc')) setTimeout(ventUI, 120);
  });
  const pr = document.getElementById('v-pmo');
  if (pr) { let t = 0; pr.addEventListener('input', () => { VENT.set('pmOut', +pr.value); ventUI(); clearTimeout(t); t = setTimeout(() => { if (typeof AIRFLOW !== 'undefined') AIRFLOW.setVent('pmOut', +pr.value); ventUI() }, 150) }) }
  ventUI();
})();
