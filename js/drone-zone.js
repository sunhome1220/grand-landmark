/* ---------- 空拍機的隱形結界（Sean 2026/12/31：「加個無形的結界，不然飛到某些沒建模的地方會很落漆，就說訊號不好飛不過去之類的」） ----------
   data/dronezone.js 記著哪些地方有房子（3D 頁一份；歷史場景一份，越晚的年代越大）。離最後一排房子約 250 公尺就擋住：靠近時往外的速度慢慢收掉，沿著邊緣走和往回飛不受影響。
   搜尋飛去的地方如果在外面，就以那裡為中心給 350 公尺的範圍。起飛、降落、搜尋的自動飛行不擋。 */
const DZONE = (() => {
  const { c: C, now, his } = DRONEZONE, FAR = 360, PAD = 350, fld = {};   /* FAR＝離有房子的格子中心多遠算出界；不能小於 354，不然市區裡的小空格會變成擋住的洞 */
  let hub = null; const n = { x: 0, z: 0 };
  const tl = () => typeof TL !== 'undefined' && TL.on, lev = () => tl() && TL.st.e < 3.95 ? Math.max(0, Math.min(35, Math.floor(GY.uE.value * 10 + 1e-6))) : -1;
  /* 每格到最近房子的距離：來回掃兩次就夠準；同一個年代只算一次 */
  function field(l) {
    if (fld[l]) return fld[l]; const g = l < 0 ? now : his, W = g.m[0].length, H = g.m.length, d = new Float32Array(W * H), k = C * Math.SQRT2;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) d[j * W + i] = parseInt(g.m[j][i], 36) <= Math.max(0, l) ? 0 : 1e5;
    const at = (i, j) => i < 0 || j < 0 || i >= W || j >= H ? 1e5 : d[j * W + i];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) d[j * W + i] = Math.min(d[j * W + i], at(i - 1, j) + C, at(i, j - 1) + C, at(i - 1, j - 1) + k, at(i + 1, j - 1) + k);
    for (let j = H - 1; j >= 0; j--) for (let i = W - 1; i >= 0; i--) d[j * W + i] = Math.min(d[j * W + i], at(i + 1, j) + C, at(i, j + 1) + C, at(i + 1, j + 1) + k, at(i - 1, j + 1) + k);
    return fld[l] = { g, W, H, d }
  }
  function map(l, x, z) { const { g, W, H, d } = field(l), u = Math.max(0, Math.min(W - 1.001, x / C - .5 - g.x)), v = Math.max(0, Math.min(H - 1.001, z / C - .5 - g.z)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * W + i; return FAR - (d[k] * (1 - a) + d[k + 1] * a) * (1 - b) - (d[k + W] * (1 - a) + d[k + W + 1] * a) * b }
  /* 離邊緣還有幾公尺，負的是在外面。歷史換到今天的淡接期間兩份都算 */
  function room(x, z) { const l = lev(); let r = map(l, x, z); if (l === 35 || l >= 0 && TL.st.e > 3.62) r = Math.max(r, map(-1, x, z)); return hub ? Math.max(r, PAD - Math.hypot(x - hub.x, z - hub.z)) : r }
  /* 從這裡開始飛：在外面就以這裡為中心 */
  const from = p => { hub = null; if (room(p.x, p.z) < 60) hub = { x: p.x, z: p.z } };
  /* 收掉往外的速度。傳回 0 訊號正常、1 變弱、2 過不去了 */
  function hold(p, v) {
    const r = room(p.x, p.z); if (r > 200) return 0; const h = 30, gx = room(p.x + h, p.z) - room(p.x - h, p.z), gz = room(p.x, p.z + h) - room(p.x, p.z - h), g = Math.hypot(gx, gz); if (g < 1) return r < 0 ? 1 : 0; n.x = gx / g; n.z = gz / g;
    const out = -(v.x * n.x + v.z * n.z), max = Math.max(0, r) * .8; if (out > max) { v.x += n.x * (out - max); v.z += n.z * (out - max) } return out > .6 && r < 25 ? 2 : r < 110 ? 1 : 0
  }
  return { room, from, hold, clear() { hub = null } }
})();
