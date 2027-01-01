/* 貴陽街時間軸：剝皮寮、萬華林宅、慈惠醫院、金義合行的歷史變化。建模在 js/oldhouses-a.js、js/oldhouses-b.js，這支把各年代一起畫進歷史場景。
   史實與示意的分別寫在那兩支每一處的開頭。
   消失值加 80＝在約一季內直接換成下一個樣子，不從地面長出來（Sean 2026/12/30：「時代切換時房子不要拔地而起？」；規則在 js/gy-core.js 的 GY.patch）；少 .004 是讓舊的先收掉，新舊不會疊在一起 */
GY.oldh = () => {
  const e = y => y ? GY.e(y) : 9;
  /* 兩個場景共用同一份網格，淡接時年代才對得上 */
  const sets = [GY.root, GY.today], B = new GY.Batch(), signs = [];
  for (const s of Object.values(OLDH.SITE)) {
    const D = OLDH.ctx({ B, ox: GY.OX, oz: GY.OZ, hist: true, era: (a, b, fn) => { const o = B.E; B.E = [e(a), e(b) + 79.996]; fn(); B.E = o } });
    D.E = () => B.E.slice(); s.draw(D); signs.push(...D.signs)
  }
  BKHIST.gy();   /* 艋舺公園那塊地：js/bangka-park-hist.js */
  B.done(sets).forEach(m => { m.userData.mix = true });
  HGJWALL.add(sets, GY.OX, GY.OZ, [e(2004.18), 88.996], true);   /* 西本願寺外牆的石刻 */
  const { G, map } = OLDH.atlas(signs); G.setAttribute('color', new T.BufferAttribute(new Float32Array(G.attributes.position.count * 3).fill(1), 3));
  const m = GY.patch(new T.MeshStandardMaterial({ map, vertexColors: true, roughness: .7, side: T.DoubleSide }), GY.uE); m.customProgramCacheKey = () => 'gyOldh'; for (const g of sets) { const o = new T.Mesh(G, m); o.name = 'gy-oldh-signs'; o.userData.mix = true; g.add(o) }
};
