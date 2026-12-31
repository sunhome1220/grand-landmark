/* 貴陽街時間軸：艋舺謝宅 1890 年以來的變化。位置與今天的樣子在 js/xiezhai.js。
   史實：歐陽長庚約 1890 年蓋三落帶護龍的泉州式大厝，開「建發船頭行」（文化局資料另寫嘉慶年間已是郊行）；日治中期拓寬道路，門廳被拆，改成兩側臨街的兩層磚造騎樓街屋（文化資產局）；1945 年賣給謝溪圳；1952 年第一進改星光旅社、第三進改兩層磚木造的月光浴室；1971 年浴室因燃煤的灰煙被投訴而停業，拆除改建四層公寓；1999 年旅社結束營業，同年 1 月 7 日指定市定古蹟（blog.xuite.net/liangcw/blog/15688468）。
   示意：拓寬年份（資料只寫日治中期，畫 1912 拆門廳、1920 街屋蓋好）、門廳與護龍的大小、浴室外形與煙囪、招牌的樣式、公寓的立面 */
GY.XIE_Y = { b: 1890, d: 1912, w: 1920, h: 1952, f: 1971, x: 1999 };
GY.xie = () => {
  const B = new GY.Batch(), s = XIE.site(GY.OX, GY.OZ), { f, at } = s, Q = XIE.Q, H = XIE.VH, Y = GY.XIE_Y, e = GY.e, C = GY.col, K = 40;
  const GL = C('#53626a'), CM = C('#a39d92'), C2 = C('#b8b3a8'), DK = Q.dk;
  /* 護龍：長條矮屋，屋脊沿 v */
  const wing = (u, v0, v1, w, h = 2.9) => { const m = (v0 + v1) / 2, L = v1 - v0, g = (a, y, b) => f(u + b, y, m + a); B.box(f, u, m, 0, w - .3, L, h, Q.bk); GY.gable(B, g, -L / 2, L / 2, -w / 2 - .1, 0, w / 2 + .1, h, h + w * .3, Q.tl, { ridge: Q.rg, n: 6 }); for (const k of [-1, 1]) B.tri(g(k * (L / 2 - .05), h, -w / 2 + .15), g(k * (L / 2 - .05), h, w / 2 - .15), g(k * (L / 2 - .05), h + w * .28, 0), Q.bk); for (let v = v0 + 1.6; v < v1 - 1; v += 3) { const k = u < 0 ? 1 : -1; B.box(f, u + k * (w / 2 - .12), v, .3, .1, .9, 1.9, Q.dr) } };

  /* 1890：三落帶護龍 */
  B.E = [e(Y.b), 9 + K]; B.box(f, 0, 21, 0, 17.6, 30, .13, Q.pv); XIE.hall(B, at(0, H - 5.4), { w: 10.6, d: 10.8, e: 3.9, r: 7 });
  B.E = [e(Y.b), e(Y.d) + K]; B.box(f, 0, 3, 0, 17.6, 8, .13, Q.pv); XIE.hall(B, at(0, .8), { w: 11, d: 6.8, e: 3.5, r: 5.7 }); wing(-7.2, 1, 41, 3.2);
  for (const u of [-3.6, 3.6]) { B.g = 1; GY.lamp(f(u, 2.7, .1), 1.2, B.E); B.cyl(f, u, .2, 2.4, .2, .2, .5, C('#c5402c'), 6); B.g = 0 }
  XIEW.prime(B, s, [e(Y.b), e(Y.d) + K], [e(Y.b), e(Y.d) + K]);   /* 全盛時的木雕、盆栽、貨物、人（js/xie-now.js） */
  B.E = [e(Y.b), e(Y.d) + K]; wing(7.2, 1, 14.5, 3.2); B.E = [e(Y.b), e(Y.f) + K]; wing(7.2, 14.5, 41, 3.2);
  B.E = [e(Y.b), e(Y.h) + K]; XIE.hall(B, at(0, 42.5), { w: 11, d: 8.6, e: 3.5, r: 5.9 });

  /* 日治中期：門廳拆掉，轉角改成兩層騎樓街屋 */
  B.E = [e(Y.w), 9 + K]; B.prism(s.poly, 0, 8.45, Q.ws, Q.tl); XIE.corner(B, s, .5); XIE.cornerRoof(B, s);
  for (const [g, t] of [[s.N, 5], [s.X, 5], [s.C, 2]]) GY.lamp(g(t, 3.2, .5), 1.8, B.E);

  /* 1952：第三進改成月光浴室，兩層磚木造；燒煤的煙囪位置與高度示意 */
  B.E = [e(Y.h), e(Y.f) + K]; { const g = at(0, 42.5); XIE.hall(B, g, { w: 11.4, d: 10, e: 6.3, r: 8.7, front: Q.b2, door: false, vent: false }); B.box(g, 0, -.05, 3.2, 11.4, .2, .2, Q.w2); B.g = .6; for (const y of [.9, 4]) for (const u of [-4, -1.4, 1.4, 4]) B.box(g, u, .1, y, 1.2, .14, 1.5, GL); B.g = 0; for (const u of [-5.75, 5.75]) { B.g = .5; for (const y of [.9, 4]) for (const v of [2.2, 5, 7.8]) B.box(g, u, v, y, .1, 1.2, 1.4, GL); B.g = 0 } B.cyl(g, 3.6, 11.6, 0, .75, .5, 14, Q.bk, 10); for (const y of [12.8, 13.7]) B.cyl(g, 3.6, 11.6, y, .62, .62, .3, Q.w2, 10) }
  /* 1971：拆掉浴室，改建四層公寓（官方實測輪廓，高 13.4 m） */
  B.E = [e(Y.f), 9 + K]; { const p = []; for (let i = 0; i < 8; i += 2) p.push([XIE.BATH[i] - GY.OX, XIE.BATH[i + 1] - GY.OZ]); B.prism(p, 0, 13.4, CM, C2); const cx = p.reduce((a, q) => a + q[0] / 4, 0), cz = p.reduce((a, q) => a + q[1] / 4, 0); p.forEach((a, i) => { const b = p[(i + 1) % 4], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, g = XIE.site().wall(a[0], a[1], b[0], b[1], mx - cx, mz - cz), n = Math.round(g.L / 3), w = g.L / n; for (let j = 0; j < 4; j++) { B.box(g, g.L / 2, .1, 3.35 * j + 3.1, g.L, .24, .2, C2); for (let k = 0; k < n; k++) { B.g = (j * 5 + k * 3 + i) % 4 ? .1 : .7; B.box(g, w * (k + .5), .06, 3.35 * j + 1.1, w * .55, .24, 1.45, GL); B.g = 0; if (j && i % 2) B.box(g, w * (k + .5), .4, 3.35 * j + .3, w * .8, .75, .85, C2) } } }) }
  B.done([GY.root]);

  /* 招牌：字的內容照文獻，樣式示意 */
  const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = 1024; cv.height = 512; const T1 = (t, X, Y0, w, h, bg, fg, vert) => { x.fillStyle = bg; x.fillRect(X, Y0, w, h); x.strokeStyle = fg; x.lineWidth = 5; x.strokeRect(X + 9, Y0 + 9, w - 18, h - 18); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; const n = t.length, q = vert ? h / n : w / n; x.font = `700 ${Math.min(q, vert ? w : h) * .72}px "Noto Serif TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",serif`;[...t].forEach((c, i) => x.fillText(c, vert ? X + w / 2 : X + q * (i + .5), vert ? Y0 + q * (i + .5) : Y0 + h / 2)) };
  T1('星光旅社', 0, 0, 512, 128, '#e9e2cf', '#8f2a22'); T1('星光旅社', 896, 0, 128, 512, '#28527a', '#f3ecd8', 1); T1('月光浴室', 0, 128, 512, 128, '#e9e2cf', '#28527a'); T1('建發', 0, 256, 256, 128, '#3a2418', '#d3a64e'); T1('建發船頭行', 0, 384, 512, 100, '#2b1a12', '#e2b04a'); T1('建發', 512, 0, 128, 256, '#a5342a', '#f3e3b8', 1); T1('船頭行', 640, 0, 128, 384, '#2c4a6e', '#f3e3b8', 1);
  const P = [], U = [], E = [], N = [], I = [], put = (g, a, b, y0, y1, v, [X, Y0, w, h], E0, E1) => { const n = P.length / 3, p = [g(a, y0, v), g(b, y0, v), g(b, y1, v), g(a, y1, v)]; p.forEach((q, i) => { P.push(...q); const r = i === 1 || i === 2, t = i > 1; U.push((X + (r ? w : 0)) / 1024, 1 - (Y0 + (t ? 0 : h)) / 512); E.push(E0, E1 + K, .05) }); I.push(n, n + 1, n + 2, n, n + 2, n + 3) };
  put(f, 2.5, -2.5, 3.05, 4.05, .18, [0, 384, 512, 100], e(Y.b), e(Y.d));   /* 門楣上的行號 */
  put(at(0, H - 5.4), 1.1, -1.1, 3.45, 4.4, -.62, [0, 256, 256, 128], e(Y.b), e(Y.d));   /* 正廳匾 */
  for (const u of [-6.6, 6.6]) for (const d of [0, .03]) { const w = u < 0 ? .5 : -.5, k = d ? 1 : -1; put(f, u + w * k, u - w * k, 1.9, u < 0 ? 4 : 4.4, -1.1 + d, u < 0 ? [512, 0, 128, 256] : [640, 0, 128, 384], e(Y.b), e(Y.d)) }   /* 門口的布招 */
  { const L = s.N.L; put(s.N, L / 2 - 2.6, L / 2 + 2.6, 7.0, 8.3, .62, [0, 0, 512, 128], e(Y.h), e(Y.x)) }
  { const g = s.C, m = .12, k = (a, y, v) => g(m + v, y, a); put(k, .45, 1.55, 3.9, 8.3, .02, [896, 0, 128, 512], e(Y.h), e(Y.x)); put(k, 1.55, .45, 3.9, 8.3, -.02, [896, 0, 128, 512], e(Y.h), e(Y.x)) }
  { const g = at(0, 42.5), k = (a, y, v) => g(-5.85 - v, y, a); put(k, 7.4, 2.6, 2.6, 3.8, .12, [0, 128, 512, 128], e(Y.h), e(Y.f)) }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setAttribute('aE', new T.Float32BufferAttribute(E, 3)); G.setAttribute('color', new T.BufferAttribute(new Float32Array(P.length).fill(1), 3)); G.setIndex(I); G.computeVertexNormals();
  const map = new T.CanvasTexture(cv); map.encoding = T.sRGBEncoding; map.anisotropy = 8; const mt = GY.patch(new T.MeshStandardMaterial({ map, vertexColors: true, roughness: .7, side: T.DoubleSide }), GY.uE); mt.customProgramCacheKey = () => 'gyXie'; const o = new T.Mesh(G, mt); o.name = 'gy-xie-signs'; GY.root.add(o)
};
/* 謝宅的範圍（貴陽街座標）：1890 年以後，附近隨機鋪的街屋和樹要讓開 */
GY.xieIn = (x, z, m = 0) => { const dx = x - 74, dz = z + 84.5, v = -.977 * dx - .213 * dz, u = -.213 * dx + .977 * dz; return u > -9.4 - m && u < 9.4 + m && v > -2 - m && v < 54 + m };
