/* ---------- 祖師廟康定路山門的題字 ----------
   Sean 2026/12/30：「牌樓上的金字請用原字體」「對聯缺的自己去找？」。
   橫匾八字、石柱上「解厄除灾風」「修身養」是從 Sean 的照片描出的原字形（data/zushi-text.js）；其餘的字照片太小看不清筆畫，用一般楷書或明體代替。
   聯文出處：微曦山房雜記「寺廟楹聯(002) 萬華 清水巖祖師廟」https://apexjotting.com/xuite-135008788/ ，正面四柱和照片對得上；
   該文「修身褒□」照片看是「修身養性」。外側：林明德撰、杜忠誥書；內側：曾永義撰、薛平南書。背面四柱的位置是推定。 */
const ZSTX = (() => {
  const KF = '"BiauKai","Kaiti TC","DFKai-SB","KaiTi","Noto Serif TC","Songti TC",serif';
  /* 由內側往外看不到的左右：u 向北，正面（朝馬路）看左邊是北 */
  const FRONT = [[4.05, '萬華淨土聲聲梵唱空人心', -1], [2.15, '解厄除灾風調雨順德業渡蓬萊', 1], [-2.15, '修身養性廣濟博施神庥著泉府', 2], [-4.05, '古剎莊嚴盞盞禪燈顯佛力', -1]];
  const BACK = [[-4.05, '清水悠悠接蓬萊法脈'], [-2.15, '清心清正國泰民安高瞻烏面祖'], [2.15, '水涌水仙意誠物薄參拜落鼻師'], [4.05, '祖師默默安艋舺黎民']];
  function build(quad, V) {
    const mesh = (u0, u1, y0, y1, v, c, glow) => {
      const t = new T.CanvasTexture(c); t.anisotropy = 8; t.encoding = T.sRGBEncoding; const m = new T.MeshStandardMaterial({ map: t, roughness: .45, metalness: .15, transparent: true, alphaTest: .35, side: T.DoubleSide, emissive: 0xffd48a, emissiveMap: t, emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); nightMats.push({ get emissiveIntensity() { return m.emissiveIntensity / glow }, set emissiveIntensity(e) { m.emissiveIntensity = e * glow } });
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(quad(u0, u1, y0, y1, v), 3)); G.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); G.setIndex([0, 1, 2, 0, 2, 3]); G.computeVertexNormals(); S.add(new T.Mesh(G, m)); return t;
    };
    const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
    /* 遮罩（黑底白字）→ 金字：先畫暗邊當作陰刻的深度 */
    const gold = (img, W, H) => { const c = cv(W, H), g = c.getContext('2d'); g.drawImage(img, 0, 0, W, H); const d = g.getImageData(0, 0, W, H), p = d.data; for (let i = 0; i < p.length; i += 4) { const a = p[i], y = (i / 4 / W | 0) / H; p[i] = 178 - y * 26; p[i + 1] = 126 - y * 26; p[i + 2] = 34; p[i + 3] = a } g.putImageData(d, 0, 0); return c };
    const load = (src, f) => { const i = new Image(); i.onload = () => { f(i); if (typeof markShadow === 'function') markShadow(true, true) }; i.src = src };
    const ct = cv(1200, 195), tt = mesh(1.82, -1.82, 3.5, 4.1, V - .222, ct, .55); load(ZSTXT.T, i => { ct.getContext('2d').drawImage(gold(i, 1200, 195), 0, 0); tt.needsUpdate = true });
    const cols = [], col = (u, s, v, n) => {
      const o = Math.abs(u) > 3, h = o ? 3.5 : 3.7, y0 = 1, c = cv(96, 1248), g = c.getContext('2d'), N = 13, st = 1248 / Math.max(N, s.length), w = .3; g.fillStyle = '#a8761f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 82px ' + KF;
      const L = [...s], d = 1248 / L.length, at = i => d * (i + .5); L.forEach((k, i) => { if (!(n > 0 && ZSTXT.I.some(q => q[0] === n && q[1] === i))) g.fillText(k === L[i - 1] ? '〻' : k, 48, at(i)) });
      const f = v < V ? 1 : -1, t = mesh(u + f * w / 2, u - f * w / 2, y0, h, v, c, .45); if (n > 0) cols.push([n, g, at, t]);
    };
    for (const [u, s, n] of FRONT) col(u, s, V - (Math.abs(u) > 3 ? .226 : .256), n); for (const [u, s] of BACK) col(u, s, V + (Math.abs(u) > 3 ? .226 : .256), 0);
    load(ZSTXT.G, i => { const q = gold(i, i.width, i.height); for (const [n, g, at, t] of cols) { ZSTXT.I.forEach(([a, b], k) => { if (a === n) g.drawImage(q, k * 96, 0, 96, 96, 0, at(b) - 46, 96, 92) }); t.needsUpdate = true } });
  }
  return { build };
})();
