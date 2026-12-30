/* 時間軸的煙火選項（Sean 2026/12/30：「加個選項 現代的夜晚就能放煙火」）。
   節目沿用 js/fireworks.js：台北 101、大稻埕；淡江大橋通車後才加上。預設不放，2005 年起的夜間才有（101 在 2004 年底完工，見 js/years.js）。
   這時畫面已經是今天的場景 S（e > 3.62 就會畫，見 js/timeline.js），煙火不必搬到歷史場景 */
const TLFW = (() => {
  const Y0 = 2005, YB = 2026.3; let want = false, live = false; const all = FW.shows;
  const ok = y => y >= Y0 - .01;
  const clear = () => { for (const b of FW.pool) { b.then = null; b.t = b.life + 2; b.p.visible = false } for (const f of FW.fx || []) { f.t = f.life; f.s.visible = false } if (FW.sign) FW.sign.visible = false };
  /* 導演腳本自己排了煙火時，由 js/timeline-shot.js 接手，這裡不插手 */
  const shot = () => typeof SHOT !== 'undefined' && SHOT.fwOn;
  function stop() { if (!live) return; live = false; FW.shows = all; FW.yr = null; if (!shot()) { FW.on = false; clear() } }
  /* 按下去：101 從倒數 3 秒開始，大稻埕同時升空 */
  function set(v) { want = !!v; if (want) { FW.t101 = 7; FW.tD = 0 } else stop() }
  /* 每畫一格：年代拉回 2005 年以前先停，拉回來再繼續 */
  function tick(dt, y, today) {
    if (!want || !ok(y) || TLSUN.k !== 'night' || shot()) { stop(); return }
    live = true; FW.on = true; FW.shows = y >= YB || today ? all : []; FW.yr = today ? null : String(Math.floor(y + .01) + 1);   /* 101 外牆打的是跨到的那一年 */
    FW.tick(dt)
  }
  /* 大稻埕或 101 有沒有在畫面裡（下面 hid 比例被控制列蓋住） */
  const seen = (c, hid) => { c.updateMatrixWorld(); const v = new T.Vector3(); return [[FW.DD[1][0], 180, FW.DD[1][1]], [T101[0], 380, T101[1]]].some(a => { v.set(...a).project(c); return v.z < 1 && Math.abs(v.x) < .85 && v.y < .9 && v.y > -1 + 2 * hid + .1 }) };
  /* 從西門町上空往大稻埕河面看（鏡頭是示意）。注視點放低，煙火才會在控制列上面 */
  const view = () => ({ p: new T.Vector3(3450, 330, -500), t: new T.Vector3(FW.DD[1][0], -260, FW.DD[1][1]) });
  return { ok, seen, view, set, tick, get want() { return want } }
})();
