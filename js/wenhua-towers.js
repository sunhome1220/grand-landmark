/* ---------- 文化路二段、雄鋒西南側的舊大樓（Sean 2026/12/30：「這幾棟應該沒那麼醜？真實呈現不黑不吹」「屋頂這麼差？」） ----------
   位置、輪廓、高度＝data/near1k.js（官方實測），這裡取代原本的素色牆和屋頂。編號＝NEAR1K.B 的順序。
   照實景照：台北溫哥華（22F，1999）、九泰企業天下、首都天廈（12F，1988）、文化國寶（14F，1998）、盈松華廈（16F，1995）的臨路面。
   推估：上面五棟的側面和背面；懷德街 2 號只看得到空拍斜角的西南面；其他五棟只有空拍圖或鄰棟照片，樓層與窗戶是照高度估的。
   屋頂：照國土測繪中心 114 年正射影像的顏色、女兒牆、屋突位置。原本的判讀把斜拍到的外牆當成屋頂顏色，才會有大塊橘紅。店招只畫色帶，不寫店名。 */
const WENHUA = (() => {
  const U = [.634, -.773], IDS = new Set([1202, 1201, 1200, 1248, 1260, 2340, 2157, 1263, 1199, 1183, 1182]), OUT = [], GR = [];   /* U＝沿文化路往東北 */
  const has = q => !!q.k && IDS.has(q.k.i), inside = (x, z) => OUT.some(f => JNF.within(f, x, z));
  /* 完工年：591 社區頁與新北市資料（js/years-old.js）；查不到的照現況一直顯示 */
  const YEAR = { 1202: 1999.5, 1200: 1988.5, 1248: 1998.4, 1260: 1995.8, 2340: 1995.8, 2157: 1999.6 };
  const year = Y => { let ch = false; for (const q of GR) { const on = Y === null || !q.y || Y >= q.y; if (q.g.visible !== on) { q.g.visible = on; ch = true } } return ch };
  function init() { for (const q of CITYDATA.N) if (has(q)) OUT.push(JNF.scale(q.slice(2), 1.04)) }
  function build() {
    const PA = [], cc = {}, C = h => { if (cc[h]) return cc[h]; const c = new T.Color(h).convertSRGBToLinear().multiplyScalar(.8), g = c.r * .3 + c.g * .59 + c.b * .11; return cc[h] = c.lerp(new T.Color(g, g, g), .34) }, B = new Map(CITYDATA.N.filter(has).map(q => [q.k.i, q]));
    let o, pts, pc;   /* 每棟分開一份，看過去的年份才能整棟收起來 */
    const quad = (v, N, c) => { const a = v[1].map((k, i) => k - v[0][i]), b = v[2].map((k, i) => k - v[0][i]), s = (a[1] * b[2] - a[2] * b[1]) * N[0] + (a[2] * b[0] - a[0] * b[2]) * N[1] + (a[0] * b[1] - a[1] * b[0]) * N[2]; for (const i of s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { o.pos.push(...v[i]); o.nor.push(...N); o.col.push(c.r, c.g, c.b) } };
    /* 牆上的構件：t 沿牆、y 中心高、w 寬、h 高、d 凸出。薄的（窗、色塊）只畫正面 */
    const on = (e, t, y, w, h, d, c) => {
      c = C(c); const p = (a, b, q) => [e.x0 + e.ux * a + e.nx * q, b, e.z0 + e.uz * a + e.nz * q], a = t - w / 2, b = t + w / 2, m = y - h / 2, n = y + h / 2;
      quad([p(a, m, d), p(b, m, d), p(b, n, d), p(a, n, d)], [e.nx, 0, e.nz], c); if (d < .2) return;
      quad([p(a, n, 0), p(b, n, 0), p(b, n, d), p(a, n, d)], [0, 1, 0], c); quad([p(a, m, 0), p(b, m, 0), p(b, m, d), p(a, m, d)], [0, -1, 0], c);
      quad([p(a, m, 0), p(a, n, 0), p(a, n, d), p(a, m, d)], [-e.ux, 0, -e.uz], c); quad([p(b, m, 0), p(b, n, 0), p(b, n, d), p(b, m, d)], [e.ux, 0, e.uz], c)
    };
    const lamp = (e, t, y, r) => { const h = Math.abs(Math.sin(t * 12.9 + y * 78.2 + e.x0 * 37.7) * 43758.5) % 1; if (h > r) return; pts.push(e.x0 + e.ux * t + e.nx * .9, y, e.z0 + e.uz * t + e.nz * .9); const b = .5 + h, k = h * 50 % 1 < .75; pc.push(b, b * (k ? .84 : .92), b * (k ? .56 : .95)) };
    const G = '#3a464e', G2 = '#4c5a60', DK = '#33312f';
    const win = (e, t, y, w, h, r = .3) => { on(e, t, y, w, h, .12, G); on(e, t, y - h / 2 - .06, w + .15, .14, .22, '#a39c92'); if (w > 2.4) on(e, t, y, .09, h, .16, '#b9b7b1'); lamp(e, t, y, r) };
    const ac = (e, t, y) => on(e, t, y, .75, .55, .5, '#c9c8c2');
    /* 弧形陽台：三段折出弧度 */
    const arc = (e, t, y, w, h, d, c) => { on(e, t, y, w, h, d * .55, c); on(e, t, y, w * .72, h * 1.001, d * .85, c); on(e, t, y, w * .4, h * 1.002, d, c) };
    /* 一樓店面：深色玻璃、柱、招牌色帶（示意，不寫店名） */
    const shops = (e, c, y = 4.2, sg = ['#8f3b34', '#c9c4b8', '#35506e', '#a5483f', '#5f7a55']) => { const n = Math.max(1, Math.round(e.L / 5.4)), w = e.L / n; on(e, e.L / 2, y / 2, e.L, y, .1, DK); for (let i = 0; i <= n; i++) on(e, Math.min(Math.max(w * i, .4), e.L - .4), y / 2, .8, y, .55, c); for (let i = 0; i < n; i++) { on(e, w * (i + .5), 3.5, w * .8, .8, .75, sg[(i * 3 + Math.round(e.L)) % sg.length]); lamp(e, w * (i + .5), 1.8, .9) } };

    /* 牆＋屋頂板＋女兒牆。回傳每一面牆：cls＝front 臨路、back 背面、side 側面；T(p)＝由西南往東北的比例位置；y0＝被隔壁擋住的高度 */
    const body = (id, wall, roof, cap, face, ph = 1.2) => {
      o = { pos: [], nor: [], col: [] }; pts = []; pc = []; PA.push({ id, o, pts, pc }); const q = B.get(id), f = q.slice(2), h = q[0], n = f.length / 2, w = JNF.wind(f), ctr = [], E = [];
      /* 屋頂板往內縮 15 cm，藏在女兒牆裡，邊緣才不會從牆外漏出細線 */
      const nm = i => { const j = (i + 1) % n, L = Math.hypot(f[2 * j] - f[2 * i], f[2 * j + 1] - f[2 * i + 1]) || 1; return [(f[2 * j + 1] - f[2 * i + 1]) / L * w, -(f[2 * j] - f[2 * i]) / L * w] };
      for (let i = 0; i < n; i++) { const a = nm((i + n - 1) % n), b = nm(i); ctr.push(new T.Vector2(f[2 * i] - (a[0] + b[0]) * .11, f[2 * i + 1] - (a[1] + b[1]) * .11)) }
      for (const t of T.ShapeUtils.triangulateShape(ctr, [])) { const v = t.map(i => [ctr[i].x, h, ctr[i].y]); quad([v[0], v[1], v[2], v[2]], [0, 1, 0], C(roof)) }
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, x0 = f[2 * i], z0 = f[2 * i + 1], x1 = f[2 * j], z1 = f[2 * j + 1], L = Math.hypot(x1 - x0, z1 - z0); if (L < .05) continue; const ux = (x1 - x0) / L, uz = (z1 - z0) / L, b = q.k.base[i], e = { x0, z0, ux, uz, nx: uz * w, nz: -ux * w, L, y0: b < 0 ? h : b };
        quad([[x0, 0, z0], [x1, 0, z1], [x1, h + ph, z1], [x0, h + ph, z0]], [e.nx, 0, e.nz], C(wall));
        /* 女兒牆內側與壓頂 */
        const I = .32, X0 = x0 - e.nx * I, Z0 = z0 - e.nz * I, X1 = x1 - e.nx * I, Z1 = z1 - e.nz * I; quad([[X0, h, Z0], [X1, h, Z1], [X1, h + ph, Z1], [X0, h + ph, Z0]], [-e.nx, 0, -e.nz], C(wall)); quad([[x0, h + ph, z0], [x1, h + ph, z1], [X1, h + ph, Z1], [X0, h + ph, Z0]], [0, 1, 0], C(cap));
        if (L < 1.6 || b < 0 || b > h - 2) continue; const s = e.nx * face[0] + e.nz * face[1], k = ux * U[0] + uz * U[1]; e.cls = s > .7 ? 'front' : s < -.7 ? 'back' : 'side'; e.sw = e.cls === 'side' && e.nx * U[0] + e.nz * U[1] < 0; e.T = p => (k >= 0 ? p : 1 - p) * L; E.push(e)
      }
      return { E, h, f }
    };
    /* 屋頂上的東西：O＝臨路邊西南角，p 沿路、q 往裡（公尺） */
    const top = (O, h, inn) => {
      const at = (p, q) => [O[0] + U[0] * p + inn[0] * q, O[1] + U[1] * p + inn[1] * q], box = (p, q, w, d, y0, H, c) => { const [x, z] = at(p, q); JNF.obox(o, x, h + y0 + H / 2, z, U[0], U[1], w, H, d, C(c)) };
      return {
        at, box,
        /* 屋突：牆、屋頂板、上面的小水箱 */
        pent(p, q, w, d, H, c, c2) { box(p, q, w, d, 0, H, c); box(p, q, w + .5, d + .5, H, .3, c2); box(p + w * .15, q, w * .35, d * .4, H + .3, 1.3, c) },
        flat(p, q, w, d, c, y = .06) { box(p, q, w, d, 0, y, c) },
        shed(p, q, w, d, H, c) { box(p, q, w, d, 0, H, '#9a958c'); box(p, q, w + .5, d + .5, H, .14, c) },
        tank(p, q, r = 1) { const [x, z] = at(p, q), g = new T.CylinderGeometry(r, r, 2.2, 10).toNonIndexed(), a = g.attributes; for (let i = 0; i < a.position.count; i++) { o.pos.push(a.position.getX(i) + x, a.position.getY(i) + h + 1.9, a.position.getZ(i) + z); o.nor.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); const c = C('#b4bbbe'); o.col.push(c.r, c.g, c.b) } box(p, q, r * 1.5, r * 1.5, 0, .8, '#7d7a75') },
        post(p, q) { box(p, q, .7, .7, 0, 1.5, '#c9c5bd') },
        acs(p, q, n, along = 1) { for (let i = 0; i < n; i++) box(p + (along ? i * 1.2 : 0), q + (along ? 0 : i * 1.2), .9, .8, .1, .9, '#c4c6c4') }
      }
    };
    const W = [.773, .634], Ea = [-.773, -.634];   /* 路西側的樓面向東南、路東側的面向西北 */
    /* 其他面共用：窗和小陽台輪流 */
    const plain = (e, h, bh, fl, c, { sp = 4.4, bal = 1, sl = null } = {}) => { const s = (h - bh) / fl, n = Math.max(1, Math.round(e.L / sp)), w = e.L / n; for (let i = 0; i < fl; i++) { const y = bh + s * i; if (y < e.y0 - .5) continue; if (sl) on(e, e.L / 2, y, e.L, .22, .14, sl); for (let j = 0; j < n; j++) { const t = w * (j + .5); if (bal && w > 3 && j % 3 === 1) { on(e, t, y + s * .6, w * .74, s * .62, .1, DK); on(e, t, y + .55, w * .78, 1.05, .8, c); lamp(e, t, y + s * .6, .3) } else { win(e, t, y + s * .55, Math.min(2, w * .42), s * .42); if ((i * 7 + j * 5) % 4 === 0) ac(e, t + Math.min(1.7, w * .38), y + s * .42) } } } };

    /* 台北溫哥華：中央與兩端磚紅、兩側白牆，每層一條紅色橫塊；下面四層深一號的石材 */
    {
      const RD = '#a5695c', WT = '#dcd9d0', PN = '#93493f', BS = '#8d6257', CR = '#d8c5a8', { E, h } = body(1202, CR, '#8b857f', '#cfc8bc', W, 1.4), bh = 4.4, s = (h - bh) / 21, y4 = bh + s * 3;
      for (const e of E) {
        const { L, T: P } = e;
        if (e.cls === 'front' && L > 30) {
          on(e, L / 2, (h + 1.4) / 2, L, h + 1.4, .06, RD); on(e, L / 2, y4 / 2, L, y4, .1, BS); shops(e, BS, 4.4); on(e, L / 2, y4, L, .5, .5, '#a98478'); on(e, L / 2, bh, L, .35, .7, '#a98478');
          for (const [a, b] of [[.095, .365], [.635, .905]]) { const c = P((a + b) / 2), w = (b - a) * L; on(e, c, (y4 + h + 1.4) / 2, w, h + 1.4 - y4, .11, WT); on(e, c, h + 1.1, w + .3, .6, .4, WT) }
          on(e, L / 2, h + 1.6, L * .27, 1, .4, RD);
          for (let i = 0; i < 21; i++) {
            const y = bh + s * i + s * .55; for (const t of [.045, .955]) win(e, P(t), y, 1.5, 1.3);
            for (const [a, b] of [[.095, .365], [.635, .905]]) { const w = b - a; for (const t of [.12, .27, .77, .91]) win(e, P(a + w * t), y, 1.35, 1.3); if (i > 2 && i < 20) on(e, P(a + w * .52), y, L * w * .27, 1.15, .17, PN); else win(e, P(a + w * .52), y, 3, 1.3) }
            win(e, P(.4), y, 1.1, 1.2); win(e, P(.6), y, 1.1, 1.2); win(e, P(.5), y, L * .115, 1.35, .45)
          }
        } else if (e.cls === 'side' && L > 9 && e.nx * U[0] + e.nz * U[1] !== 0 && Math.abs((e.x0 + e.ux * L / 2 + 90.6) * W[0] + (e.z0 + e.uz * L / 2 - 30.8) * W[1]) < 9) {   /* 靠馬路那段的側牆：前半磚紅、後半米白 */
          const fr = e.ux * W[0] + e.uz * W[1] > 0 ? t => L * (1 - t) : t => L * t; on(e, fr(.24), (h + 1.4) / 2, L * .48, h + 1.4, .08, RD); on(e, L / 2, y4 / 2, L, y4, .13, BS); for (let i = 1; i < 21; i++) { const y = bh + s * i + s * .55; win(e, fr(.24), y, 1.3, 1.2); if (i > 3) on(e, fr(.4), y, 1.6, 1.1, .16, WT); win(e, fr(.75), y, 1.6, 1.2) }
        } else plain(e, h, bh, 21, '#c4a78c', { sp: 4.6, sl: '#c9b394' })
      }
      const r = top([-107.9, 51.9], h, [-W[0], -W[1]]); for (const [p, q] of [[10.3, 6], [20.5, 4.5], [36.6, 6.4], [46.4, 6]]) r.post(p, q);
      r.pent(10.6, 16.6, 6.6, 6.2, 4, CR, '#746b67'); r.pent(47, 15.6, 6.4, 6, 4, CR, '#746b67'); r.flat(27, 6.5, 4.5, 3.6, '#a89c8e'); r.tank(31, 3.4, 1.1); r.tank(33.6, 3.4, 1.1); r.acs(4, 9, 3)
    }
    /* 九泰企業天下：藍色玻璃帶、白色橫帶、兩層高的柱列 */
    {
      const WB = '#d3d7da', { E, h } = body(1201, '#b5b4b1', '#908681', '#e6e3dc', W, 1.6), bh = 7.8, fl = 10, s = (h - bh) / fl;
      for (const e of E) { const L = e.L; if (e.cls !== 'front' || L < 20) { plain(e, h, bh, fl, '#a9a8a5', { sp: 5, bal: 0 }); continue }
        on(e, L / 2, bh / 2, L, bh, .08, DK); for (let i = 0; i <= 4; i++) on(e, Math.min(Math.max(L * i / 4, .7), L - .7), bh / 2, 1.4, bh, 1, '#aaa59e'); on(e, L / 2, bh - .5, L, 1.6, .9, '#b7b3ac'); on(e, L / 2, 4, L, .7, .7, '#8f8a84');
        for (let i = 0; i < fl; i++) { const y = bh + s * i; on(e, L / 2, y + s * .5, L, s * .62, .16, i < 3 ? '#24465a' : '#2f6d90'); for (let t = L / 12; t < L - .5; t += L / 6) on(e, t, y + s * .5, L / 12, s * .62, .19, i % 2 ? '#3b83a6' : '#28607f'); on(e, L / 2, y + s * .98, L + .4, s * .42, .7, WB); for (let t = 2; t < L; t += 3.4) lamp(e, t, y + s * .5, .3) }
        for (const t of [.35, L - .35]) on(e, t, (h + bh) / 2, .7, h - bh + 1.6, .75, WB) }
      const r = top([-140.7, 91.8], h, [-W[0], -W[1]]); r.pent(15, 8.4, 7.4, 7.6, 4.6, '#b7a58c', '#b08a5a'); r.shed(5.2, 3.4, 8, 5, 2.5, '#a7b0a9'); r.box(24.4, 2.4, 8.6, 2.2, 0, 2, '#9fb0bb'); for (let i = 0; i < 9; i++) r.box(20.5 + i, 2.4, .25, 2.4, 0, 2.15, '#5d7080'); r.acs(20.6, 5, 7); r.flat(6, 11.5, 10, 9, '#7b7370'); r.tank(9.6, 13)
    }
    /* 首都天廈：米白磚、兩側凸窗、陽台、中央內凹 */
    {
      const T1 = '#dcd6c8', T2 = '#cdc6b7', { E, h } = body(1200, T1, '#a29a94', '#e3ded3', W, 1.3), bh = 4.6, fl = 11, s = (h - bh) / fl;
      for (const e of E) { const { L, T: P } = e; if (e.cls !== 'front' || L < 20) { plain(e, h, bh, fl, T2, { sp: 4.2 }); continue }
        shops(e, T1, bh, ['#2f7a55']); on(e, P(.52), (bh + h) / 2, L * .11, h - bh, .1, '#4a4440'); on(e, P(.52), 4.8, L * .12, 5, .3, '#8a5a4c'); on(e, P(.52), 2.2, L * .07, 4.4, .36, '#2c2927'); for (const t of [.2, .455, .585, .79]) on(e, P(t), (bh + h) / 2, .8, h - bh + 1.3, .5, T1);
        for (let i = 0; i < fl; i++) { const y = bh + s * i; for (const t of [.1, .895]) { on(e, P(t), y + .5, 2.9, 1.1, .75, T1); on(e, P(t), y + s * .62, 2.5, 1.35, .6, '#5a4a40'); on(e, P(t), y + s * .97, 2.9, .3, .75, T2); lamp(e, P(t), y + s * .62, .35) }
          for (const t of [.325, .69]) { on(e, P(t), y + s * .62, L * .15, s * .6, .1, DK); on(e, P(t), y + .55, L * .165, 1.05, 1.2, T2); on(e, P(t), y + 1.2, L * .11, .5, 1.05, '#4b4642'); if ((i + (t > .5)) % 3 === 0) ac(e, P(t + .05), y + s * .8); lamp(e, P(t), y + s * .6, .35) }
          on(e, P(.52), y + .2, L * .11, .4, .2, '#8f867b'); on(e, P(.52), y + s * .6, 1.6, 1.4, .16, G2) } }
      const r = top([-158.9, 114.6], h, [-W[0], -W[1]]); r.flat(21.6, 5.6, 10, 9.5, '#cdbbb2', .5); r.shed(13.5, 5, 4.4, 9, 2.4, '#b0b7b3'); r.flat(5.6, 5.4, 9.6, 9, '#99928d', .4); r.pent(13, 16.4, 7, 6, 3.8, '#c9c1b2', '#938a84'); r.shed(3.2, 17.6, 4, 3, 2.3, '#c9b893'); r.shed(3.4, 21.6, 3, 2.4, 2.2, '#b9b6ae'); r.flat(22, 18, 7, 9, '#a5978f'); r.acs(8, 14.6, 3); r.tank(6.8, 21); r.post(24, 2.4); r.post(4, 3)
    }
    /* 文化國寶：橘紅磚、弧形陽台、兩條白色直線、灰白腰帶與簷口 */
    {
      const BK = '#b2694d', B2 = '#9c573f', ST = '#c9bfb2', { E, h } = body(1248, BK, '#b5694d', '#8f4d3b', W, 1.3), bh = 7.6, fl = 12, s = (h - bh) / fl;
      for (const e of E) { const { L, T: P } = e; if (e.cls !== 'front' || L < 20) { plain(e, h, bh, fl, B2, { sp: 4.4 }); continue }
        on(e, L / 2, bh / 2, L, bh, .07, '#93695c'); shops(e, '#93695c', 4.2); for (const t of [.12, .3, .7, .88]) on(e, P(t), 5.6, L * .14, 1.7, .12, G2); on(e, L / 2, bh - .5, L + .3, 1.1, .9, ST); on(e, P(.5), 5.6, L * .16, 3, .5, '#a98d80'); on(e, L / 2, h + 1, L + .8, .9, .9, ST);
        for (const t of [.165, .835]) on(e, P(t), (bh + h) / 2, .42, h - bh, 1.15, '#ddd7cb');
        for (let i = 0; i < fl; i++) { const y = bh + s * i, v = y + s * .6;
          for (const t of [.09, .91]) { on(e, P(t), y + .45, 3.2, .9, .5, BK); win(e, P(t), v, 2.6, 1.35, .35) }
          for (const t of [.225, .775]) { on(e, P(t), v, 3, 1.7, .1, DK); arc(e, P(t), y + .5, 3.2, 1, 1.15, B2) }
          for (const t of [.325, .675]) { on(e, P(t), y + .4, 2.4, .8, .7, BK); on(e, P(t), v, 2.2, 1.4, .6, G2); on(e, P(t), v + .8, 2.4, .2, .7, ST) }
          for (const t of [.4, .6]) win(e, P(t), v, .8, .8, .2);
          on(e, P(.5), v, 4.6, 1.8, .1, DK); on(e, P(.5), v, 2.6, 1.4, .16, G2); arc(e, P(.5), y + .5, 4.9, 1, 1.35, BK); if (i % 2) ac(e, P(.565), y + 1.3); lamp(e, P(.5), v, .4) } }
      const r = top([-185.1, 145.5], h, [-W[0], -W[1]]); r.pent(8, 14.6, 5.8, 5.4, 4.4, B2, '#6b6462'); r.pent(24, 14.4, 6, 5.4, 4.4, B2, '#6b6462'); r.box(8.6, 4.6, 3, 1.6, .1, 1.2, '#dcdad4'); r.box(13.5, 4.3, 2.6, 1.6, .1, 1.2, '#dcdad4'); r.post(5, 6); r.acs(16, 8.5, 2)
    }
    /* 盈松華廈：深棕紅磚、長條窗、中央內凹陽台、冷氣機多 */
    {
      const BK = '#92634f', B2 = '#7d5143', BS = '#5f3f3b', { E, h } = body(1260, BK, '#c4a78a', '#b2694c', Ea, 1.2), bh = 7.4, fl = 14, s = (h - bh) / fl;
      for (const e of E) { const { L, T: P } = e; if (e.cls !== 'front' || L < 20) { plain(e, h, bh, fl, B2, { sp: 3.8 }); continue }
        on(e, L / 2, bh / 2, L, bh, .08, BS); shops(e, BS, 4.4); for (const t of [.12, .27, .73, .88]) on(e, P(t), 5.9, L * .1, 1.4, .13, G2); on(e, L / 2, bh, L + .2, .35, .6, BS);
        for (const t of [.015, .37, .63, .985]) on(e, P(t), (bh + h) / 2, .8, h - bh + 1.2, .75, BK);
        for (let i = 0; i < fl; i++) { const y = bh + s * i, v = y + s * .62; on(e, L / 2, y + .5, L, 1, .5, BK);
          for (const t of [.095, .905]) { win(e, P(t), v, 1.9, 1.25); ac(e, P(t < .5 ? .045 : .955), v - .4) }
          for (const t of [.25, .75]) { on(e, P(t), v, 5.2, 1.4, .12, G); on(e, P(t), y + .55, 5.4, .9, .85, B2); on(e, P(t), v, .1, 1.4, .2, '#c1bfb8'); on(e, P(t + .06), v, .1, 1.4, .2, '#c1bfb8'); on(e, P(t - .06), v, .1, 1.4, .2, '#c1bfb8'); lamp(e, P(t), v, .4) }
          on(e, P(.5), v, 6, 1.75, .1, DK); on(e, P(.5), v, 3.2, 1.4, .16, G2); on(e, P(.5), y + .5, 6, .95, .8, B2); if (i % 3 !== 1) ac(e, P(.59), y + 1.35); lamp(e, P(.5), v, .35) } }
      const r = top([-110.8, 117.9], h, [W[0], W[1]]); r.pent(14.4, 12.2, 7.6, 6.6, 5, BK, '#71665f'); for (let i = 0; i < 7; i++) r.box(1.6, 2 + i * 2, 1, 1.2, 0, .9, i % 2 ? '#5b6b42' : '#6c7a4c'); for (let i = 0; i < 4; i++) r.box(4 + i * 1.7, 9 + i % 2 * 2, .9, .9, 0, .7, '#66733f'); r.post(20.5, 4); r.tank(22, 10); r.tank(22, 12.8)
    }
    /* 懷德街 2 號：橘棕磚、三道直縫、白色防水屋頂（空拍斜角看得到西南面） */
    {
      const BK = '#b27450', B2 = '#96603f', { E, h } = body(2340, BK, '#cfd1d6', '#a8573d', [-U[0], -U[1]], 1.3), bh = 4.6, fl = 15, s = (h - bh) / fl;
      for (const e of E) { const L = e.L, n = Math.max(1, Math.round(L / 7)), w = L / n; if (L < 7) { plain(e, h, bh, fl, B2); continue } shops(e, '#7d5a48', bh); on(e, L / 2, bh, L, .4, .5, '#8a6a58');
        for (let j = 0; j <= n; j++) on(e, Math.min(Math.max(w * j, .2), L - .2), (bh + h) / 2, .35, h - bh, .3, B2);
        for (let i = 0; i < fl; i++) { const y = bh + s * i, v = y + s * .58; if (y < e.y0) continue; for (let j = 0; j < n; j++) { const t = w * (j + .5); win(e, t - w * .3, v, 1.1, 1.25); win(e, t + w * .32, v, 1.1, 1.25); on(e, t, v, w * .34, 1.6, .1, DK); on(e, t, v, w * .2, 1.4, .15, '#5d7a6d'); on(e, t, y + .5, w * .37, .95, .75, B2); if ((i + j) % 3 === 0) ac(e, t + w * .2, y + 1.5); lamp(e, t, v, .3) } } }
      const r = top([-92.1, 131.1], h, [W[0], W[1]]); r.pent(12.6, 15.4, 9, 8.4, 5, BK, '#645952'); r.shed(6.4, 12, 2.4, 2.2, 2.4, '#b5663f'); r.shed(6.4, 16.4, 2.4, 2.2, 2.4, '#b5663f'); r.box(1.9, 13.4, 3, 3.6, 0, .7, '#a8654a'); r.box(1.9, 13.4, 2.4, 3, .1, .65, '#332d2b'); r.post(4, 5); r.post(2.4, 21); r.tank(20.5, 22)
    }
    /* 文化路二段 518–526 號：粉紅磚、深灰屋頂、三個屋突（牆面照空拍斜角與女兒牆顏色，窗是推估） */
    {
      const BK = '#ae7a6e', B2 = '#946257', { E, h } = body(2157, BK, '#675d59', '#c08377', Ea, 1.2), bh = 4.4, fl = 11, s = (h - bh) / fl;
      for (const e of E) { const { L } = e; if (e.cls !== 'front' || L < 20) { plain(e, h, bh, fl, e.cls === 'back' ? '#8f9a86' : B2, { sp: 4.3 }); continue }
        shops(e, '#7c625b', bh); on(e, L / 2, bh, L, .4, .7, B2); const n = 6, w = L / n; for (let j = 0; j <= n; j++) on(e, Math.min(Math.max(w * j, .45), L - .45), (bh + h) / 2, .9, h - bh + 1.2, .55, BK);
        for (let i = 0; i < fl; i++) { const y = bh + s * i, v = y + s * .6; for (let j = 0; j < n; j++) { const t = w * (j + .5); on(e, t - w * .2, v, w * .36, 1.6, .1, DK); on(e, t - w * .2, y + .5, w * .4, .95, .9, B2); lamp(e, t - w * .2, v, .35); win(e, t + w * .22, v, 2.3, 1.3); if ((i * 3 + j) % 4 === 0) ac(e, t + w * .4, y + 1.1) } } }
      const r = top([-85.2, 86.5], h, [W[0], W[1]]); r.pent(13.9, 8, 7, 4.2, 4, BK, '#5d5350'); r.pent(39, 7.4, 6.6, 3.8, 4, BK, '#5d5350'); r.flat(4.6, 5, 5.4, 5, '#7c6f62'); r.post(24, 5); r.post(28, 4); r.post(33, 5); r.tank(47.6, 4.2); r.acs(20, 3, 3)
    }
    /* 478 巷 1 號：灰米色磁磚、白色樓板線（推估） */
    {
      const BK = '#b9ae9f', { E, h } = body(1263, BK, '#a3a19a', '#cbbfae', Ea, 1.2), bh = 4.4, fl = 9, s = (h - bh) / fl; for (const e of E) { if (e.cls === 'front' && e.L > 20) { shops(e, '#8d857b', bh); on(e, e.L / 2, bh, e.L, .4, .8, '#a0968a') } plain(e, h, bh, fl, e.cls === 'front' ? '#cfc6b8' : '#a99e90', { sp: 4.4, sl: e.L > 20 ? '#cbc1b2' : null }) }
      const r = top([-142.2, 156.6], h, [W[0], W[1]]); r.flat(20.6, 9, 11, 15, '#9a969d'); r.flat(6, 13.4, 9.5, 6.4, '#6a5d59'); r.pent(12.6, 9, 5.8, 5.6, 4, '#a2978a', '#7d7066'); r.post(20, 5); r.tank(5, 6); r.acs(17, 15, 2)
    }
    /* 477–479 號：灰色長窗的辦公樓（照片左緣），屋頂有綠色防水層與隔牆 */
    {
      const BK = '#b4b6b5', { E, h } = body(1199, BK, '#6f8278', '#d9d5c8', W, 1.3), bh = 4.4, fl = 6, s = (h - bh) / fl;
      for (const e of E) { const { L } = e; if (e.cls !== 'front') { plain(e, h, bh, fl, '#a3a5a3', { sp: 4.6, bal: 0 }); continue } shops(e, '#9a9c9b', bh); const n = 5, w = L / n; for (let j = 0; j <= n; j++) on(e, Math.min(Math.max(w * j, .35), L - .35), (bh + h) / 2, .7, h - bh, .45, BK); for (let i = 0; i < fl; i++) { const y = bh + s * i; on(e, L / 2, y, L, .5, .3, '#a5a8a7'); for (let j = 0; j < n; j++) win(e, w * (j + .5), y + s * .56, w * .62, s * .5, .35) } }
      const r = top([-116.2, 62], h, [-W[0], -W[1]]); r.pent(5.6, 11, 5, 4.6, 3.2, '#b9b4a6', '#8a8379'); r.box(5.8, 6.6, 10.5, .25, 0, 1.1, '#cfcabb'); r.box(8.6, 3.4, .25, 6, 0, 1.1, '#cfcabb'); r.flat(9.6, 11.4, 3, 6, '#7d7168'); r.acs(2, 3.2, 3)
    }
    /* 441 巷 2 弄 2–6 號、475 巷 1–5 號（推估：米色與淺灰磁磚） */
    for (const [id, c, c2, rf, cap, fl, O, D, F] of [[1183, '#cfc5b2', '#b8ad99', '#9d9791', '#ddd6c6', 12, [-157.7, 81.2], (r) => { r.pent(13, 9, 6, 6.4, 3.8, '#c4bba8', '#a7a29b'); r.shed(20, 6, 4, 5, 2.4, '#b9bfc0'); r.shed(5, 11, 4.6, 4, 2.3, '#b8b4aa'); r.flat(20.5, 14, 6, 9, '#7d7a6e'); r.tank(6, 5); r.tank(8.8, 5); r.acs(14, 3.4, 4) }], [1182, '#bdb8ae', '#a5a096', '#928a84', '#a9b3a7', 7, [-176.8, 62.6], (r) => { r.pent(8, 10, 6, 5.4, 3, '#b0aaa0', '#8b837c'); r.shed(18, 5, 5, 4.4, 2.3, '#c2bfb8'); r.flat(3.6, 6, 5, 6, '#7c9086'); r.tank(12, 4); r.tank(14.6, 4) }]]) {
      const { E, h } = body(id, c, rf, cap, W, 1.2), bh = 4; for (const e of E) plain(e, h, bh, fl, c2, { sp: 4.2, sl: e.L > 12 ? c2 : null }); D(top(O, h, [-W[0], -W[1]]))
    }

    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), pm = new T.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }), Q = []; dimN(m, .42);
    for (const a of PA) {
      const g = new T.Group(), w = new T.Mesh(JN.mk(a.o.pos, a.o.nor, null, a.o.col), m), b = new T.BufferGeometry(); w.castShadow = w.receiveShadow = true; b.setAttribute('position', new T.Float32BufferAttribute(a.pts, 3)); b.setAttribute('color', new T.Float32BufferAttribute(a.pc, 3));
      const P = new T.Points(b, pm); P.visible = false; NP.pts(P); Q.push(P); w.__yr = P.__yr = 1; g.add(w, P); S.add(g); GR.push({ g, y: YEAR[a.id] || 0 })
    }
    { let e = 0; nightMats.push({ get emissiveIntensity() { return e }, set emissiveIntensity(v) { e = v; for (const P of Q) P.visible = v > .03; pm.opacity = Math.min(1, v * 1.3) } }) }
    /* 搜尋與頂樓視角 */
    for (const [id, n, a, fl, note] of [[1202, '台北溫哥華', '文化路二段 481–495 號', 22, '國廷建設，1999 年'], [1201, '九泰企業天下', '文化路二段 445–453 號', 11, '辦公大樓；樓層是照高度推估'], [1200, '首都天廈', '文化路二段 443 號', 12, '1988 年'], [1248, '文化國寶', '文化路二段 431–439 號', 14, '1998 年'], [1260, '盈松華廈', '文化路二段 498–500 號', 16, '1995 年']]) {
      const q = B.get(id), f = q.slice(2), [x, z] = JNF.cent(f); SWB.push({ n, a, s: '已完工', dt: '板橋', h: q[0], fl, f, va: 0, bn: ['大樓'], B: [[f, q[0], fl]], note: note + '；臨路面照實景照、屋頂照空拍圖，側面和背面是推估' }); JN.labels.push([n, 'jnb', [x, q[0] + 8, z], 420])
    }
  }
  return { has, inside, init, build, year }
})();
