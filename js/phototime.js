/* ---------- 建案頂樓的兩個拍照選項：「月亮與 101」「夕陽與河、橋」（Sean 2026/12/24） ----------
   太陽、月亮位置用 js/skycalc.js（與 PyEphem 差 0.03° 以內）。有沒有被樓擋住、看不看得到河，用頁面上的建物輪廓、地形和河面算；
   看不到就照實寫，不移動、不放大。畫面不含地球曲率，6 km 外約差 0.03°。 */
const PHOTO = (() => {
  const D = 180 / Math.PI, YR = 2027, WK = '日一二三四五六', DAY = 864e5;
  const ll = (x, z) => [25.0342874 - z / 111320, 121.4766518 + x / 100890], az = (e, x, z) => (Math.atan2(x - e[0], -(z - e[2])) * D + 360) % 360, ad = (a, b) => ((a - b + 540) % 360) - 180;
  const tw = ms => new Date(ms + 288e5), md = ms => `${tw(ms).getUTCMonth() + 1}/${tw(ms).getUTCDate()}`, hm = ms => { const d = tw(Math.round(ms / 6e4) * 6e4); return `${d.getUTCHours()}:${String(d.getUTCMinutes()).padStart(2, '0')}` };
  const full = ms => `${tw(ms).getUTCFullYear()}/${md(ms)}（${WK[tw(ms).getUTCDay()]}）`;
  /* 這個方位上，山的稜線有多高（度） */
  const ridge = (e, a) => { const s = Math.sin(a / D), c = -Math.cos(a / D); let m = -9; for (let r = 1500; r < 24000; r += 150) { const x = e[0] + s * r, z = e[2] + c * r; m = Math.max(m, (Math.max(TER.at(x, z), TER.mesh(x, z)) - e[1]) / r) } return Math.atan(m) * D };
  /* ---- 月亮與 101 ---- hid：FIND.hidden；e：站位。回傳 {vis 101 露出比例, tip 塔尖看得到, ev:[…]} */
  function moon(e, hid) {
    const [X, Z] = T101, L = Math.hypot(X - e[0], Z - e[2]), HT = [505, 440, 390, 300, 200, 100], ok = HT.map(h => !hid(e[0], e[1], e[2], X, h, Z, 45)), low = HT.filter((h, k) => ok[k]).pop();
    const r = { az: az(e, X, Z), L, vis: ok.filter(Boolean).length / HT.length, tip: ok[0], ev: [] }; if (!ok[0]) return r;
    const [la, lo] = ll(e[0], e[2]), t = SKYCALC.aim(la, lo, e[1], ...ll(X, Z), 508), fl = Math.max(ridge(e, r.az), Math.atan2(low - e[1], L) * D, .3); r.alt = t.alt; r.off = r.az - t.az;   /* off：頁面座標和真實方位的微小差，畫月亮時補回來，和塔的相對位置才對 */
    for (const days of [400, 800]) {
      const from = Date.now() + (days > 400 ? 400 * DAY : 0); for (const q of SKYCALC.moonPass(la, lo, t, from, 400, fl)) {
        if (q.lit < .3 || q.gap < -2.6) continue; const h = tw(q.ms).getUTCHours() + tw(q.ms).getUTCMinutes() / 60, late = h < 5 ? h + 24 : h;
        const s = q.lit * 1.6 + (q.gap > .3 ? 1.6 - Math.min(1.5, Math.abs(q.gap - .6) * .5) : .5) + (q.sunAlt > -9 ? .7 : 0) - Math.max(0, late - 22.5) * .25; r.ev.push(Object.assign(q, { s })) }
      if (r.ev.length > 2) break
    }
    r.ev = r.ev.sort((a, b) => b.s - a.s).slice(0, 5); if (r.ev[0]) r.ev[0].best = true; r.ev.sort((a, b) => a.ms - b.ms); const y = r.ev[0] && tw(r.ev[0].ms).getUTCFullYear(); for (const q of r.ev) q.lab = (tw(q.ms).getUTCFullYear() === y ? '' : tw(q.ms).getUTCFullYear() + '/') + md(q.ms) + ' ' + hm(q.ms); return r
  }
  /* 某一刻的月亮：頁面方位、高度、亮面比例、亮面朝向（從正上方順時針） */
  function moonAt(e, ms, off) {
    const [la, lo] = ll(e[0], e[2]), m = SKYCALC.moon(ms, la, lo), s = SKYCALC.sun(ms, la, lo), d = (s.az - m.az) / D, a = m.alt / D, b = s.alt / D;
    return { az: m.az + (off || 0), alt: m.alt, lit: m.lit, size: m.size, rot: Math.atan2(Math.sin(d) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(d)), sun: s.alt, np: (h => h >= 18 ? h >= 21 ? 1 : 0 : h < 6 ? 2 : 0)(tw(ms).getUTCHours()) }
  }
  function moonText(q) {
    const g = q.gap, w = g > 2.2 ? `在塔尖上方 ${g.toFixed(1)}°，隔一段距離` : g > .3 ? `整顆停在塔尖正上方 ${g.toFixed(1)}°` : g > -.3 ? '塔尖剛好切過月亮' : '從塔身後面穿過';
    return `${full(q.ms)}${hm(q.ms)}・${q.lit > .985 ? '滿月' : '月面 ' + Math.round(q.lit * 100) + '%'}${q.sunAlt > -9 ? '・有暮光' : ''}\n月亮${w}`
  }
  /* ---- 夕陽與河、橋 ---- water(a)：方位 a（度）看得到的河面量 */
  /* 橋：[名稱, 高, 沿線的點]；新北大橋只算橋塔。看得到的那幾段才算 */
  const B = () => [['新北大橋', 132, [[NB.top.x, NB.top.z]]], ['華江橋', 16, [[100, -140], [350, -172], [600, -165], [850, -155], [1100, -146]]], ['重翠大橋', 21, [[430, -660], [375, -785], [310, -920], [240, -1060]]], ['中興橋', 10, [[1300, -1812], [1460, -1718], [1620, -1622], [1780, -1525]]], ['忠孝橋', 10, [[1850, -2310], [2024, -2229], [2400, -2010], [2750, -1810]]]];
  function sun(e, hid, water) {
    const n0 = Math.floor((Date.now() + 288e5) / DAY), days = [], W = new Map(), wat = a => { const k = Math.round(a); if (!W.has(k)) W.set(k, water(k)); return W.get(k) }, Rg = new Map(), rg = a => { const k = Math.round(a); if (!Rg.has(k)) Rg.set(k, Math.max(.2, ridge(e, k))); return Rg.get(k) };
    for (let k = 0; k < 365; k++) { const d = new Date((n0 + k) * DAY), m = d.getUTCMonth() + 1, dd = d.getUTCDate(), t = SUNSET.sunsetMin(m, dd), a = SUNSET.solar(m, dd, t - 12).az; days.push({ m, d: dd, ms: (n0 + k) * DAY - 288e5, a, w: (wat(a - 2) + wat(a) * 2 + wat(a + 2)) / 4 }) }
    const clear = q => { const s = Math.sin(q.a / D), c = -Math.cos(q.a / D), h = Math.tan(1.6 / D) * 13500; return !hid(e[0], e[1], e[2], e[0] + s * 13500, e[1] + h, e[2] + c * 13500, 10) };
    for (const q of days) q.ok = q.w > .05 && clear(q);
    /* 連續日期併成一段，取前兩段 */
    const runs = f => { const r = []; days.forEach((q, k) => { if (!q.ok || !f(q)) return; const l = r[r.length - 1]; if (l && l[1] === k - 1) l[1] = k; else r.push([k, k]) }); return r }, out = [], put = (n, f, c) => { const r = runs(f); if (!r.length) return; const g = r[0], b = days.slice(g[0], g[1] + 1).sort((p, q) => c(p) - c(q))[0]; out.push({ n, q: b, r: r.slice(0, 2).map(([i, j]) => i === j ? md(days[i].ms) : `${md(days[i].ms)}–${md(days[j].ms)}`) }) };
    for (const [n, y, P] of B()) { const A = P.filter(([x, z]) => { const L = Math.hypot(x - e[0], z - e[2]); return L > 250 && L < 5200 && !hid(e[0], e[1], e[2], x, y, z, 60) }).map(([x, z]) => az(e, x, z)); if (!A.length) continue; const c = A.reduce((s, a) => s + ad(a, A[0]), 0) / A.length + A[0], w = Math.min(3, Math.max(...A.map(a => Math.abs(ad(a, c)))) * .8 + 1); put(n, q => Math.abs(ad(q.a, c)) < w, q => Math.abs(ad(q.a, c))) }
    const mx = Math.max(0, ...days.filter(q => q.ok).map(q => q.w)); if (mx > 0) { const c = days.filter(q => q.ok && q.w > mx * .97)[0].a; put('河面最長', q => q.w > mx * .8 && Math.abs(q.a - c) < 5, q => -q.w) }
    out.sort((p, q) => p.q.ms - q.q.ms); const eq = days.reduce((p, q) => Math.abs(q.a - 270) < Math.abs(p.a - 270) ? q : p); return { opt: out, eq, blk: !out.length && days.some(q => q.w > .05), rg }
  }
  /* 三個時刻：倒影最亮、碰到山稜、藍調；回傳相對日落的分鐘 */
  function sunOff(q, k, rg) { const ss = SUNSET.sunsetMin(q.m, q.d), al = [Math.max(2.2, rg + 1), rg + .15, -5][k]; let a = ss - 90, b = ss + 45; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; if (SUNSET.solar(q.m, q.d, c).alt > al) a = c; else b = c } return [a - ss, a] }
  const mh = t => { t = Math.round(t); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') };
  return { moon, moonAt, moonText, sun, sunOff, ridge, md, hm, full, mh }
})();
