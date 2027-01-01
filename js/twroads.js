/* ---------- 臺北市的車道與分隔島（Sean 2027/1/1：「有些樹的位置很怪，路沒法走了」「房子也別卡馬路」） ----------
   資料 data/twroads.js：車道已經讓開實際的樹和房子，樹列底下是分隔島。萬華、板橋、中和的車道在各自的 city*.js，這裡只補它們的分隔島。
   頁面閒下來時跟 js/cityxy.js 一起載入。切成 1 km 一塊，畫面外的不畫；不看鏡頭在哪一邊，轉角度才不會整批消失 */
const TWRD = (() => {
  /* 環數 u8；每環：點數 int16、第一點 int16×2、之後差值 int8×2（−128 後面接 int16×2）。單位 0.5 m */
  const read = s => {
    const v = new DataView(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), L = []; let p = 0;
    while (p < v.byteLength) {
      const R = []; for (let k = v.getUint8(p++); k--;) {
        const n = v.getInt16(p, true); let x = v.getInt16(p + 2, true), z = v.getInt16(p + 4, true); p += 6; const q = [[x / 2, z / 2]];
        for (let i = 1; i < n; i++) { const a = v.getInt8(p++); if (a === -128) { x = v.getInt16(p, true); z = v.getInt16(p + 2, true); p += 4 } else { x += a; z += v.getInt8(p++) } q.push([x / 2, z / 2]) }
        R.push(q)
      } L.push(R)
    } return L
  };
  /* 外框加洞切成三角形，一律朝上（朝下的面斜看時會沉到地面下） */
  const tris = (R, f) => {
    const v = R.map(r => r.map(q => new T.Vector2(q[0], q[1]))); v.forEach((r, i) => { if (T.ShapeUtils.isClockWise(r) !== i > 0) r.reverse() });
    const a = v.flat(); for (const t of T.ShapeUtils.triangulateShape(v[0], v.slice(1))) { const [p, q, r] = t.map(i => a[i]), up = (q.y - p.y) * (r.x - p.x) - (q.x - p.x) * (r.y - p.y) > 0; for (const c of up ? [p, q, r] : [p, r, q]) f(c.x, c.y) } return v
  };
  function build(par) {
    const mk = (c, k) => { const m = new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: 1 }); m.__lin = 1; /* 開頁後才建的材質不會自動換成線性色，不換會變成很淡的灰 */ dimN(m, k); return m }, lamps = [];
    const put = (L, m, top, wall) => {
      const Z = new Map(); for (const R of L) { const k = Math.floor(R[0][0][0] / 1024) + ',' + Math.floor(R[0][0][1] / 1024); if (!Z.has(k)) Z.set(k, { P: [], N: [] }); const o = Z.get(k), y = top(R[0][0][0]);
        const v = tris(R, (x, z) => { o.P.push(x, y, z); o.N.push(0, 1, 0) });
        if (wall) for (const r of v) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, n = [-(b.y - a.y) / l, 0, (b.x - a.x) / l]; for (const s of [[a, y], [a, y - .6], [b, y - .6], [a, y], [b, y - .6], [b, y]]) { o.P.push(s[0].x, s[1], s[0].y); o.N.push(-n[0], 0, -n[2]) } }
        else for (const r of R) { let d = 20; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; d < l; d += 42) lamps.push(a[0] + (b[0] - a[0]) * d / l, 9, a[1] + (b[1] - a[1]) * d / l); d -= l } } }
      for (const o of Z.values()) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(o.N, 3)); const q = new T.Mesh(g, m); q.receiveShadow = true; par.add(q) }
    };
    const green = mk(0x6f8f4c, .42); green.side = T.DoubleSide;
    put(read(TWROADS.R), mk(0x5b5e63, .42), () => .72); put(read(TWROADS.G), green, x => x > 4352 ? .92 : .62, true); return lamps
  }
  return { build, tris }
})();
