// 視角清單、鏡頭移動、分頁標題與選戶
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
  ...IVIEWS(), bq: (() => { const [x, z] = GEO(25.016, 121.465); return RE(x, 90, z, 1.3) })(), tp: (() => { const [x, z] = GEO(25.045, 121.52); return RE(x, 90, z, 1.5) })(), xz: (() => { const [x, z] = GEO(25.061, 121.452); return RE(x, 110, z, 1.3) })(), mtn: (() => { const q = TER.peak(25.1766, 121.5222); return RE(q[0], 500, q[2], 1.4) })(), fwv: (() => { const [dx, dz] = GEO(25.0538, 121.5028); return RE(dx, 150, dz, 2.3) })(), tk: RE(TK.c.x, 230, TK.c.z, 2.4), rooftop: { p: LW(-14, CORE_TOP + 30, -30), t: LW(0, CORE_TOP, 0) }, drive: { p: [...((p) => [p[0], 13, p[1]])(__GLOCAL(-13.5, -36))], t: [...((p) => [p[0], 0, p[1]])(__GLOCAL(-10.8, -11.5))] },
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
  shops: { p: LW(3, 2.6, 33), t: LW(11.5, 3.6, 15) },
  lobby: { p: LW(-5.2, 2, 13.5), t: LW(1.5, 3, 4.5) },
  /* 淡江大橋煙火：橫的畫面從八里這側看整排，直的畫面從淡水老街外的河面上空順著河往橋看 */
  get tkf() { return view.clientWidth > view.clientHeight ? { p: [-4150, 150, -13850], t: [-4620, 215, -15400] } : { p: [-3300, 130, -14350], t: [-4900, 230, -15500] } },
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
/* 左上文字（Sean 2026/12/23：適時顯示、隱藏或變動）：首頁顯示建案名，動手轉畫面後淡出，改由常駐小字（js/caption.js）寫地點、朝向、時間 */
const TTL = { e: document.getElementById('top'), h: document.querySelector('#top h1'), s: document.querySelector('#top p'), t: 0 }; TTL.h0 = TTL.h.textContent; TTL.s0 = TTL.s.textContent;
function titleFor(k) {
  clearTimeout(TTL.t);
  if (k === 'hero') { TTL.h.textContent = TTL.h0; TTL.s.textContent = TTL.s0 }
  TTL.e.classList.toggle('tfade', k !== 'hero')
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
