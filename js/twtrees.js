/* ---------- 臺北市全市的行道樹，依月份開花、變色（Sean 2026/12/31：「有些行道樹是有花的，查一下並更新，這樣遠景時色彩會豐富些」「樹是指整個北市」「有林蔭大道的幾條大路也要補樹」） ----------
   位置、樹種、樹高：臺北市公園路燈工程管理處「臺北市行道樹分布圖」「臺北市公園樹木」（data/twtrees.js，2026/12 版）。全部行道樹都收，公園只收會開花、變色的。
   花期、變色月份：公園處與各報導整理（洋紅風鈴木 1–3 月、山櫻花 1–3 月、流蘇 3–4 月、阿勃勒 5–7 月、臺灣欒樹 9–10 月黃花、10–11 月紅褐蒴果、楓香與無患子 12–1 月…）。
   示意：同一種樹每棵早晚不同，用固定亂數決定哪幾棵已經開；顏色深淺、樹形胖瘦是概略的。
   頁面閒下來才載入；載入後 data/streetside.js 萬華、中正那批重複的樹先收起來，時間軸模式只在「今天」之後顯示，更早的年代換回去 */
window.STREETT = (() => {
  /* 每一種：樹冠寬、樹冠高（1＝一般）、平常的葉色；月份：顏色、開的比例；前面加 * ＝花開在葉子上面（樹冠下半還是綠的）。順序和資料檔一致，不能調換 */
  const SP = [
    [1, 1, '4d6a36'], [1.25, .95, '3d5a2e'], [1.1, 1, '4a6a34', { 2: ['9a8a3e', .2] }], [1.15, 1, '55753a', { 3: ['8fa84e', .8], 4: ['86a24a', .5] }],   /* 其他、榕樹、茄苳、樟樹 */
    [.85, 1.3, '55793a', { 12: ['b8602e', .6], 1: ['c0562a', .7], 2: ['8a6a48', .7], 3: ['9dbb58', .9] }],   /* 楓香 */
    [1, 1, '557a3a', { 9: ['*e0b92e', .7], 10: ['*c8703e', .85], 11: ['*a8553c', .9], 12: ['8a6a4a', .6], 1: ['86745a', .6], 2: ['86745a', .5] }],   /* 臺灣欒樹 */
    [.65, 1.35, '6f8060'], [.85, 1.25, '48683a', { 10: ['*b9c79a', .6], 11: ['*b9c79a', .4] }], [1.05, 1.15, '6a8f3e', { 1: ['92845a', .6], 2: ['8c8060', .7], 3: ['93b850', .9] }],   /* 白千層、黑板樹、小葉欖仁 */
    [.9, 1, '54743a', { 5: ['*a763b4', .4], 6: ['*a85fb8', .85], 7: ['*a85fb8', .8], 8: ['*9d62ab', .5], 12: ['a8492e', .5], 1: ['b0432a', .7], 2: ['96503a', .5] }],   /* 大花紫薇 */
    [.95, .95, '4c7034', { 9: ['*b79ac4', .6], 10: ['*b79ac4', .6] }], [.85, 1.05, '66873f', { 5: ['*c9d0a4', .6] }], [1.1, .95, '688a44', { 3: ['b6a0cc', .85], 4: ['b6a0cc', .5], 12: ['a99a50', .5], 1: ['9a8a5c', .7], 2: ['8d8068', .7] }],   /* 水黃皮、光蠟樹、苦楝 */
    [.62, .62, '5e7c40'], [.95, 1.05, '5d7f3c', { 3: ['dd6a24', .9], 4: ['dd7428', .6], 1: ['9a8a58', .5], 2: ['8c7c62', .7] }], [1.1, 1, '4f7236'],   /* 棕櫚類、木棉、菩提樹 */
    [.85, .95, '577a3c', { 1: ['c93a68', .4], 2: ['cf3a6a', .95], 3: ['c64a72', .5], 12: ['9a6a44', .4] }], [.75, .85, '5a7c3e', { 6: ['*d0588e', .7], 7: ['*d0588e', .9], 8: ['*d0588e', .8], 9: ['*c8608e', .5] }], [.75, .95, '5d7f42', { 6: ['*dcdcc8', .7], 7: ['*dcdcc8', .7], 12: ['a8643a', .6], 1: ['a05c38', .5] }],   /* 山櫻花、紫薇、九芎 */
    [1.05, 1, '4c6e34', { 5: ['*d8b22c', .5], 6: ['*dcb42a', .9], 7: ['*d8b22c', .7], 8: ['*a8793c', .6], 9: ['*94633c', .5] }], [.9, 1, '5b7e3c', { 11: ['b5702e', .4], 12: ['b9482c', .8], 1: ['ad4a30', .7], 2: ['8c6c52', .6], 3: ['9dbb58', .8] }],   /* 盾柱木；烏桕、黃連木、櫸、青楓 */
    [.95, 1.05, '55783a', { 5: ['*e6c428', .5], 6: ['*ecc924', .95], 7: ['*e6c428', .6] }], [.8, .95, '5f8040', { 1: ['d878a6', .6], 2: ['de74a8', .9], 3: ['de7cac', .8], 4: ['d88ab0', .3] }], [.9, 1.1, '5d8040', { 9: ['d98ab0', .5], 10: ['df86b2', .9], 11: ['d98ab0', .7] }],   /* 阿勃勒、風鈴木（粉紅）、美人樹 */
    [1.15, 1, '557a38', { 11: ['b06a34', .4], 12: ['b2452a', .7], 1: ['b53f28', .8], 2: ['9a5436', .5], 3: ['9dbb58', .7] }], [.9, 1.15, '47692f', { 11: ['*d8522a', .4], 12: ['*dc5026', .6], 1: ['*dc5026', .7], 2: ['*dc5026', .7], 3: ['*dc5026', .6], 4: ['*d8522a', .4] }], [.95, .9, '5b7c40', { 11: ['*b8488c', .7], 12: ['*bd478e', .9], 1: ['*bd478e', .9], 2: ['*bd478e', .8], 3: ['*c05a98', .7], 4: ['*c86aa2', .4] }],   /* 欖仁、火焰木、羊蹄甲與豔紫荊 */
    [1, .95, '8a9a3c', { 1: ['*c83a2a', .3], 2: ['*cc3626', .6], 3: ['*cc3626', .7], 4: ['*c83a2a', .5] }], [.9, .9, '5c7d42', { 2: ['ecb6c8', .5], 3: ['efbccd', .9], 4: ['e8c4cf', .3], 12: ['94704e', .4], 1: ['8c7a66', .5] }], [.95, .95, '577a3c', { 3: ['eceade', .8], 4: ['efeee2', .9] }],   /* 刺桐、櫻花、流蘇 */
    [1.35, .75, '5a8040', { 5: ['*d6381e', .5], 6: ['*da3a1e', .95], 7: ['*d6401e', .7], 8: ['*cc4a2a', .3] }], [.65, 1.45, '64883e', { 11: ['a86a38', .5], 12: ['aa5a2c', .95], 1: ['a25a32', .9], 2: ['84705c', .7], 3: ['94b456', .8] }], [.8, .9, '66863f', { 3: ['edc61e', .95], 4: ['e6c42c', .4], 2: ['a09452', .3] }],   /* 鳳凰木、落羽杉、黃花風鈴木 */
    [1, 1.05, '587c3a', { 11: ['c9a234', .4], 12: ['d8a826', .9], 1: ['d2a62c', .8], 2: ['8c7c62', .6] }], [.9, 1, '52743a', { 8: ['*d8b92e', .5], 9: ['*dcbc2c', .8], 10: ['*dcbc2c', .7], 11: ['*d8b92e', .5] }], [.55, 1.35, '3c5a36'], [1.15, 1.05, '55793a', { 4: ['*d2b63c', .5], 1: ['8f8458', .4] }],   /* 無患子與銀杏、鐵刀木、針葉樹、印度紫檀 */
    [.8, .7, '476632'], [.75, .8, '587a40', { 12: ['ead9dc', .4], 1: ['efdde0', .9], 2: ['ecdcdf', .6] }], [1.05, 1, '5c7a40', { 4: ['*d9bf36', .8], 5: ['*d9bf36', .6] }], [1.15, 1, '4a6430', { 12: ['*a39a48', .4], 1: ['*aca04a', .8], 2: ['*b0a24c', .8], 3: ['*a3964a', .5] }]   /* 矮灌木、梅、相思樹、芒果（冬末開黃綠色花） */
  ], PEAK = [, , , , 1, 9, , 10, , 6, 9, 5, 3, , 3, , 2, 7, 6, 6, 12, 6, 2, 10, 1, 2, 12, 3, 3, 4, 6, 12, 3, 12, 9, , , , 1, 4, 2], HT = [3.2, 5, 7, 9.5, 13, 18], ZONE = 768;
  const st = { m: 0, on: false, ready: null, n: 0 }, real = () => new Date().getMonth() + 1, G = new T.Group(); let D = null, Z = [], cap = null, trunk = null, rich = null, tp = null, gone = [];
  const hash = i => { const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s) };
  const flatG = (g, w) => { g = w || g; if (!g.attributes.color) g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); return g };
  /* 遠近四級：80 面葉團、20 面、8 面、4 面（只有上半，遠處俯視或平視都夠） */
  const LV = [crownGeo('far'), flatG(new T.IcosahedronGeometry(1, 0)), flatG(new T.OctahedronGeometry(1.15, 0)), (() => { const g = new T.ConeGeometry(1.2, 2, 4, 1, true); return flatG(g) })()];
  function decode() {
    const b = Uint8Array.from(atob(TWTREES), c => c.charCodeAt(0)), v = new DataView(b.buffer), L = new Map(); let n = 0, id = 0;
    for (let p = 0; p < b.length;) {
      const cx = v.getInt16(p, true) * 256, cz = v.getInt16(p + 2, true) * 256, c = v.getInt16(p + 4, true); p += 6;
      for (let i = 0; i < c; i++) {
        id++; const x = cx + b[p + i], z = cz + b[p + c + i], k = b[p + 2 * c + i];
        if (BKPARK.mine(x, z) || HGJ.tree(x, z) || (typeof OLDH !== 'undefined' && OLDH.laosongTree && OLDH.laosongTree(x, z)) || inPoly(x, z, [[3066, -1785], [3144, -1764], [3140, -1746], [3090, -1751], [3083, -1735], [3058, -1742]])) continue;   /* 艋舺公園的樹在 js/bangka-park.js；老松國小操場中央無樹；玉泉公園這幾棵官方座標偏到泳池屋頂 */
        const q = Math.floor(x / ZONE) + ',' + Math.floor(z / ZONE); if (!L.has(q)) L.set(q, []); L.get(q).push([x, z, k, hash(id)]); n++
      } p += 3 * c
    } st.n = n; return [...L.values()]
  }
  /* 這個月的樣子：[顏色, 是不是花開在葉上]；0＝平常葉色 */
  const look = (k, r) => { const s = SP[k] || SP[0], e = s[3] && s[3][st.m === 13 ? PEAK[k] : st.m]; if (!e || r > (st.m === 13 ? .95 : e[1])) return [s[2], 0]; return e[0][0] === '*' ? [e[0].slice(1), 1] : [e[0], 2] };
  const o = new T.Object3D(), c = new T.Color(), c2 = new T.Color(), HSL = {};
  const dims = (k, h, r) => { const s = SP[k] || SP[0], palm = k === 13, H = HT[h] * (.88 + r * .24), w = Math.min(6, Math.max(1, H * (palm ? .24 : .37))) * s[0], t = Math.min(H * .41, w * 1.08 * s[1] / (palm ? 1 : Math.min(1, s[0]))); return [H, w, t, palm ? H - t * .6 : Math.max(t + .9, H - t)] };
  function paint(z) {   /* 一區的樹：有顏色的排前面，遠處只畫前面那些 */
    const A = z.a.map(t => { const k = Math.floor(t[2] / 6), q = look(k, t[3]); return [q[1] ? t[3] - 1 : t[3], t, k, q] }).sort((a, b) => a[0] - b[0]); z.nc = A.filter(a => a[0] < 0).length; z.A = A;
    const I = z.im; A.forEach(([, t, k, q], i) => {
      const [H, w, v, y] = dims(k, t[2] % 6, t[3]), r2 = hash(t[3] * 999); o.position.set(t[0], z.g(t[0], t[1]) + y, t[1]); o.rotation.set(0, r2 * 6.28, 0); o.scale.set(w, v, w); o.updateMatrix(); I.setMatrixAt(i, o.matrix);
      c.set('#' + q[0]); if (q[1] === 1) c.lerp(c2.set('#' + SP[k][2]), .3); c.getHSL(HSL); c.setHSL(HSL.h + (r2 - .5) * .025, HSL.s, HSL.l * (.9 + t[3] * .2)).convertSRGBToLinear(); I.setColorAt(i, c)
    }); I.instanceMatrix.needsUpdate = true; if (I.instanceColor) I.instanceColor.needsUpdate = true
  }
  function build() {
    Z = decode().map(a => {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of a) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) }
      const gy = a.map(t => Math.max(0, TER.mesh(t[0], t[1]))), top = Math.max(...gy), M = new Map(a.map((t, i) => [t[0] + ',' + t[1], gy[i]])), sp = new T.Sphere(new T.Vector3((x0 + x1) / 2, top / 2 + 8, (z0 + z1) / 2), Math.hypot(x1 - x0, z1 - z0, top) / 2 + 14);
      const geo = LV.map(g => { const q = new T.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(g.index); q.boundingSphere = sp; return q }), im = new T.InstancedMesh(geo[2], LEAFV, a.length);
      im.frustumCulled = true; im.raycast = () => { }; im.userData.noRefl = im.userData.twt = true; im.instanceMatrix.setUsage(T.StaticDrawUsage); G.add(im); const z = { a, im, geo, sp, g: (x, y) => M.get(x + ',' + y) || 0, lv: -1 }; paint(z); return z
    });
    /* 鏡頭附近：樹幹，以及開在葉子上的花 */
    trunk = new T.InstancedMesh(new T.CylinderGeometry(.16, .24, 1, 5), M.trunk, LITE ? 500 : 1800); cap = new T.InstancedMesh(crownGeo('far'), LEAFV, LITE ? 200 : 900); rich = new T.InstancedMesh(crownGeo('round'), LEAFV, LITE ? 40 : IOS ? 90 : 160); for (const q of [cap, rich]) q.setColorAt(0, c.set(0xffffff));
    for (const q of [trunk, cap, rich]) { q.count = 0; q.frustumCulled = false; q.raycast = () => { }; q.userData.noRefl = true; G.add(q) }
    G.userData.noRefl = true; S.add(G); thin()
  }
  /* 其他檔案示意種的遠景樹，和實際的樹擠在一起時收掉（只收 4 m 內的），顏色才不會被蓋住；時間軸模式還原 */
  const TH = [];
  function thin() {
    const H = new Set(); for (const z of Z) for (const [x, y] of z.a) H.add((x >> 2) * 65536 + (y >> 2)); const near = (x, z) => { const a = Math.round(x) >> 2, b = Math.round(z) >> 2; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (H.has((a + i) * 65536 + b + j)) return true; return false };
    for (const q of S.children) if (q.isInstancedMesh && q.material === LEAFV && !q.geometry.userData.crown && q.count > 30) { const e = q.instanceMatrix.array, L = []; for (let i = 0; i < q.count; i++) { const j = i * 16; if (e[j + 12] > 1800 && near(e[j + 12], e[j + 14])) L.push(j, e[j + 13]) } if (L.length) TH.push([q, L]) }
  }
  const swap = on => { for (const [q, L] of TH) { const e = q.instanceMatrix.array; for (let i = 0; i < L.length; i += 2) e[L[i] + 13] = on ? -900 : L[i + 1]; q.instanceMatrix.needsUpdate = true } if (STSIDE.wh) STSIDE.wh.visible = !on };
  const v0 = new T.Vector3();
  function tick(force) {
    if (!Z.length) return; const on = !(typeof TL !== 'undefined' && TL.on) || TL.st.e >= 3.98; if (on !== st.on) { st.on = on; G.visible = on; swap(on) } if (!on) return;
    const k = Math.tan(cam.fov * Math.PI / 360) / Math.tan(Math.PI / 8) / (cam.zoom || 1), P = cam.position, lim = LITE ? .55 : IOS ? .75 : 1;
    for (const z of Z) {
      const d = Math.max(0, v0.copy(z.sp.center).distanceTo(P) - z.sp.radius) * k / lim, w = z.lv < 0 || force === true ? 0 : .08, f = (a, l) => d > a * (1 + (z.lv < l ? w : -w)), l = f(3800, 3) ? 3 : f(1100, 2) ? 2 : f(160, 1) ? 1 : 0;
      if (l !== z.lv) { z.lv = l; z.im.geometry = z.geo[l] }
      const r = z.a.length - z.nc; z.im.count = d < 2600 ? z.a.length : z.nc + Math.round(r * (d < 5000 ? .6 : d < 8500 ? .35 : .15)); z.im.visible = z.im.count > 0
    }
    if (force === true || !tp || tp.distanceTo(P) > 25) { tp = P.clone(); close(P) }
  }
  function close(P) {
    for (const [z, i, y] of gone) { z.im.instanceMatrix.array[i * 16 + 13] = y; z.im.instanceMatrix.needsUpdate = true } gone = [];
    const L = []; if (P.y < 400) for (const z of Z) if (z.lv < 2 && v0.copy(z.sp.center).distanceTo(P) < z.sp.radius + 420) for (let n = 0; n < z.A.length; n++) { const a = z.A[n], d = Math.hypot(a[1][0] - P.x, a[1][1] - P.z); if (d < 420) L.push([d, a, z, n]) }
    L.sort((a, b) => a[0] - b[0]); let i = 0, j = 0, e = 0;
    for (const [d, [, t, k, q], z, n] of L) {
      const [H, w, v, y] = dims(k, t[2] % 6, t[3]), g = z.g(t[0], t[1]), r2 = hash(t[3] * 999);
      if (i < trunk.instanceMatrix.count) { o.rotation.set(0, 0, 0); o.position.set(t[0], g + y / 2, t[1]); o.scale.set(H / 9, y, H / 9); o.updateMatrix(); trunk.setMatrixAt(i++, o.matrix) }
      if (d < 130 && e < rich.instanceMatrix.count) {   /* 最近的幾棵換成多團葉冠，原本那一團先移到地下 */
        const a = z.im.instanceMatrix.array, m = n * 16; gone.push([z, n, a[m + 13]]); a[m + 13] = -900; z.im.instanceMatrix.needsUpdate = true;
        o.rotation.set(0, r2 * 6.28, 0); o.position.set(t[0], g + y, t[1]); o.scale.set(w * 1.06, v * 1.08, w * 1.06); o.updateMatrix(); rich.setMatrixAt(e, o.matrix); z.im.getColorAt(n, c); rich.setColorAt(e++, c)
      }
      if (q[1] && j < cap.instanceMatrix.count) {   /* 花團：比樹冠高一點、小一點，從葉間露出來 */
        o.rotation.set(.3, r2 * 6.28 + 1.9, .2); o.position.set(t[0], g + y + v * .22, t[1]); o.scale.set(w * .96, v * .9, w * .96); o.updateMatrix(); cap.setMatrixAt(j, o.matrix); c.set('#' + q[0]); c.getHSL(HSL); c.setHSL(HSL.h, HSL.s, Math.min(.92, HSL.l * (1.02 + r2 * .14))).convertSRGBToLinear(); cap.setColorAt(j++, c)
      }
    }
    trunk.count = i; cap.count = j; rich.count = e; rich.castShadow = true; rich.instanceMatrix.needsUpdate = rich.instanceColor.needsUpdate = true; trunk.instanceMatrix.needsUpdate = cap.instanceMatrix.needsUpdate = true; cap.instanceColor.needsUpdate = true
  }
  const sel = document.getElementById('v-tree');
  function month(m, quiet) { m = +m; if (!(m >= 1 && m <= 13)) m = real(); st.m = m; if (sel) sel.value = m === real() ? '0' : String(m); if (Z.length) { gone = []; Z.forEach(paint); tp = null; tick(true); if (typeof markShadow === 'function') markShadow(true, true) } else if (!quiet) load() }
  st.m = real();
  if (sel) { sel.options[0].textContent = `今天（${st.m} 月）`; for (const q of [...sel.options]) if (+q.value === st.m) q.remove(); sel.addEventListener('change', () => month(+sel.value || real())) }
  const load = () => st.ready || (st.ready = new Promise((ok, no) => { const s = document.createElement('script'); s.src = fileUrl('data/twtrees.js'); s.onload = () => { try { build(); tick(true); setInterval(tick, 250); ok() } catch (e) { console.error(e); no(e) } }; s.onerror = () => { st.ready = null; s.remove(); no(new Error('twtrees')) }; document.head.appendChild(s) }));
  /* 歷史頁沒有季節選單：拉到「今天」才載 */
  if (sel) setTimeout(() => load().catch(() => { }), 3800); else { const t = setInterval(() => { if (typeof TL !== 'undefined' && TL.on && TL.st.e > 3.9) { clearInterval(t); load().catch(() => { }) } }, 600) }
  return { st, load, tick, month, code: () => st.m === real() ? 0 : st.m }
})();
