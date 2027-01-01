/* ---------- 語意化導演腳本引擎 v2（Sean 2026/12/29） ----------
   讓 AI 或人不必手算裸座標：用「地標名稱＋高階航拍運鏡（fly/orbit/helix/dronie/rocket/dolly_zoom/align/hold/waypoints）」
   描述一支跨年代（1709–2036）與跨場景（時間軸／主場景）的影片，自動適配 9:16 直式與 16:9 橫式。
   座標統一使用主場景世界座標（x 東、y 高、z 南，單位公尺）。 */
const DIRECTOR = (() => {
  const DEG = Math.PI / 180, RAD = 180 / Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const nz = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[\s()（）・·,，.。\-_]/g, '').replace(/臺/g, '台');
  const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
  const bad = m => { throw new Error(m) };

  /* 內建地標表：[x, y(look中心), z, h(高度), r(半徑)]，統一使用主場景座標 */
  const BASE = {
    '台北城': [3685, 10, -792, 40, 560],
    '北門': [3488, 12, -1495, 18, 16],
    '承恩門': [3488, 12, -1495, 18, 16],
    '北門廣場': [3515, 4, -1472, 6, 45],
    '西門': [3182, 12, -881, 18, 16],
    '寶成門': [3182, 12, -881, 18, 16],
    '東門': [4138, 12, -527, 18, 16],
    '景福門': [4138, 12, -527, 18, 16],
    '南門': [3871, 12, -92, 18, 16],
    '麗正門': [3871, 12, -92, 18, 16],
    '小南門': [3170, 12, -291, 18, 16],
    '重熙門': [3170, 12, -291, 18, 16],
    '台北府署': [3770, 10, -1256, 12, 70],
    '巡撫衙門': [3309, 10, -1114, 12, 60],
    '天后宮': [3872, 10, -944, 16, 45],
    '台灣博物館': [3872, 10, -944, 16, 45],
    '文武廟': [3685, 12, -404, 15, 60],
    '總統府': [3720, 30, -680, 60, 75],
    '台北車站': [3865, 25, -1440, 48, 100],
    '中華商場': [3225, 10, -1040, 14, 120],
    '二二八和平公園': [3935, 8, -782, 12, 120],
    '艋舺': [2485, 10, -752, 14, 300],
    '貴陽街': [2270, 8, -642, 10, 120],
    '番薯市街': [2270, 8, -642, 10, 120],
    '艋舺碼頭': [2123, 6, -636, 8, 80],
    '大溪口': [2123, 6, -636, 8, 80],
    '龍山寺': [2345, 12, -334, 16, 45],
    '新富町文化市場': [2577, 3, -170, 8, 28],
    '新富市場': [2577, 3, -170, 8, 28],
    '東三水街市場': [2577, 3, -201, 6, 36],
    '台大醫院舊館': [4109, 10, -822, 22, 46],
    '台大醫院東址': [4415, 28, -742, 68, 56],
    '台大兒童醫院': [4327, 42, -880, 100, 40],
    '清水巖祖師廟': [2625, 10, -665, 15, 40],
    '祖師廟': [2625, 10, -665, 15, 40],
    '青山宮': [2310, 10, -637, 14, 30],
    '大稻埕': [3165, 10, -2122, 14, 300],
    '大稻埕碼頭': [2950, 8, -2220, 10, 120],
    '淡水河': [2100, 4, -1450, 4, 400],
    '台北101': [8894, 250, 69, 508, 40],
    '101': [8894, 250, 69, 508, 40],
    '僑蓮雄鋒': [0, 58, 0, 122, 22],
    '我家': [0, 58, 0, 122, 22],
    '台北雙星': [3420, 170, -1430, 360, 45],
    '台北雙星d1': [3420, 170, -1430, 360, 45],
    '台北雙星c1': [3560, 135, -1460, 280, 40],
    '新光摩天大樓': [3730, 110, -1350, 244, 32],
    '台北盆地': [3000, 10, -500, 20, 2200],
    '瑠公圳': [5640, 6, -150, 8, 900],
    '新生南北路': [5640, 6, -150, 8, 900],
    '霧裡薛圳': [5050, 6, 850, 8, 600],
    '大坪林圳': [6380, 6, 5600, 8, 500],
    '大安圳': [-1270, 6, 2030, 8, 800],
    '永豐圳': [2980, 6, 3050, 8, 600],
    '瓦磘溝': [2980, 6, 3050, 8, 600],
    '後村圳': [-2580, 6, -1200, 8, 900],
    '中港大排': [-2580, 6, -1200, 8, 900]
  };

  function dynamicEntry(key) {
    if (key === '台北101' || key === '101') {
      if (typeof T101 !== 'undefined' && Array.isArray(T101)) return { x: T101[0], y: 250, z: T101[1], h: 508, r: 40, name: '台北101' };
    }
    if ((key === '台北雙星' || key === '台北雙星d1') && typeof TW_D1 !== 'undefined' && Array.isArray(TW_D1)) {
      return { x: TW_D1[0], y: 170, z: TW_D1[1], h: 360, r: 45, name: '台北雙星 D1' };
    }
    if (key === '台北雙星c1' && typeof TW_C1 !== 'undefined' && Array.isArray(TW_C1)) {
      return { x: TW_C1[0], y: 135, z: TW_C1[1], h: 280, r: 40, name: '台北雙星 C1' };
    }
    if ((key === '僑蓮雄鋒' || key === '我家') && typeof SITE !== 'undefined' && SITE) {
      const h = typeof CORE_TOP !== 'undefined' ? CORE_TOP : 122;
      return { x: SITE.x, y: h * 0.48, z: SITE.z, h, r: 22, name: '僑蓮雄鋒' };
    }
    return null;
  }

  function resolve(ref) {
    if (typeof ref !== 'string') return null;
    const raw = ref.trim(), k = nz(raw);
    const dyn = dynamicEntry(k);
    if (dyn) return dyn;
    if (Object.prototype.hasOwnProperty.call(BASE, raw)) {
      const [x, y, z, h, r] = BASE[raw];
      return { x, y, z, h, r, name: raw };
    }
    for (const [n, v] of Object.entries(BASE)) {
      if (nz(n) === k) return { x: v[0], y: v[1], z: v[2], h: v[3], r: v[4], name: n };
    }
    // 查詢已載入的時間軸地標（GY.LM / FC.LM）
    for (const [N, defH] of [[typeof GY !== 'undefined' ? GY : null, 16], [typeof FC !== 'undefined' ? FC : null, 18]]) {
      if (N && Array.isArray(N.LM)) {
        const hit = N.LM.find(l => nz(l.n) === k || nz(l.n).includes(k) || k.includes(nz(l.n).replace(/（.*$/, '')));
        if (hit) return { x: hit.at[0] + N.OX, y: hit.at[1], z: hit.at[2] + N.OZ, h: hit.box ? hit.box[4] : defH, r: hit.box ? Math.max(hit.box[2], hit.box[3]) / 2 : 30, name: hit.n };
      }
    }
    // 查詢主場景搜尋清單（FINDX.items）
    if (typeof FINDX !== 'undefined' && Array.isArray(FINDX.items)) {
      let hit = FINDX.items.find(i => nz(i.n) === k);
      if (!hit) hit = FINDX.items.find(i => nz(i.n).includes(k) || (i.a && nz(i.a).includes(k)));
      if (hit) {
        const h = hit.h || 20, y0 = hit.y0 || 0;
        return { x: hit.x, y: y0 + h * 0.45, z: hit.z, h, r: clamp(h * 0.35, 16, 120), name: hit.n };
      }
    }
    return null;
  }

  function resolvePoint(spec, fallbackName) {
    if (spec == null) return null;
    if (typeof spec === 'string') {
      const p = resolve(spec);
      if (!p) bad(`找不到地標「${spec}」`);
      return p;
    }
    if (Array.isArray(spec)) {
      if (spec.length !== 3 || !spec.every(v => Number.isFinite(v))) bad(`座標格式不對：${JSON.stringify(spec)}`);
      return { x: spec[0], y: spec[1], z: spec[2], h: 0, r: 0, name: fallbackName || '' };
    }
    if (typeof spec === 'object') {
      const base = spec.at != null ? resolvePoint(spec.at) : { x: 0, y: 0, z: 0, h: 0, r: 0, name: '' };
      if (Array.isArray(spec.offset) && spec.offset.length === 3) {
        return { x: base.x + spec.offset[0], y: base.y + spec.offset[1], z: base.z + spec.offset[2], h: base.h, r: base.r, name: base.name };
      }
      if (spec.dist != null || spec.az != null || spec.height != null) {
        const dist = num(spec.dist, 0, 12000) ? spec.dist : (base.r ? base.r * 3 : 200);
        const az = (spec.az || 0) * DEG;
        const y = spec.height != null ? spec.height : base.y + Math.max(20, base.h * 0.5);
        return { x: base.x + Math.sin(az) * dist, y, z: base.z - Math.cos(az) * dist, h: base.h, r: base.r, name: base.name };
      }
      return base;
    }
    bad(`無法辨識的位置格式：${JSON.stringify(spec)}`);
  }

  // 台北盆地平地基準為 y = 0（js/core.js 的 SURF(y) 參數為高程而非 xz 座標）
  const terrainY = () => 0;

  /* ---------- 緩動曲線 ---------- */
  const EASE = {
    linear: t => t,
    smooth: t => t * t * t * (t * (t * 6 - 15) + 10),
    in: t => t * t * t,
    out: t => 1 - (1 - t) ** 3,
    fast_in: t => 1 - (1 - t) ** 4,
    ramp: t => t < 0.2 ? 2.5 * t * t : t > 0.8 ? 1 - 2.5 * (1 - t) ** 2 : 0.1 + (t - 0.2) * (0.8 / 0.6)
  };
  const easeFn = k => EASE[k] || EASE.smooth;

  /* ---------- 檢查與正規化 ---------- */
  const MOVES = ['fly', 'orbit', 'helix', 'dronie', 'rocket', 'dolly_zoom', 'align', 'hold', 'waypoints'];
  const isDirector = o => !!(o && typeof o === 'object' && Array.isArray(o.segments));
  const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, '').trim().slice(0, n);

  const parseYearVal = v => {
    if (v === '今天' || v === 'now' || v === 'today') return 2026;
    if (typeof v === 'number' && Number.isFinite(v) && v >= 1709 && v <= 2036) return v;
    bad(`年份「${v}」超出範圍（需在 1709 到 2036 之間，或寫「今天」）`);
  };

  function validate(o) {
    if (!isDirector(o)) bad('腳本缺少 segments（分鏡清單）');
    if (!o.segments.length || o.segments.length > 24) bad('segments 要有 1 到 24 段');
    const aspect = o.aspect || '9:16';
    if (!['9:16', '16:9', 'both'].includes(aspect)) bad('aspect 只能是 9:16、16:9 或 both');
    const fps = o.fps || 30;
    if (![15, 24, 30, 60].includes(fps)) bad('fps 只能是 24、30 或 60');
    const resolution = o.resolution || 1080;
    if (![720, 1080, 2160].includes(resolution)) bad('resolution 只能是 720、1080 或 2160');
    const scene = o.scene || 'auto';
    if (!['auto', 'timeline', 'main'].includes(scene)) bad('scene 只能是 auto、timeline 或 main');
    const minAlt = o.minAlt != null ? o.minAlt : 2.5;
    if (!num(minAlt, 1.6, 500)) bad('minAlt 要在 1.6 到 500 之間');

    let total = 0, needTL = scene === 'timeline';
    const segs = o.segments.map((q, i) => {
      if (!q || typeof q !== 'object') bad(`第 ${i + 1} 段不是物件`);
      const name = txt(q.name, 20) || `第 ${i + 1} 段`, at = `第 ${i + 1} 段「${name}」`;
      if (!num(q.sec, 1, 180)) bad(`${at} 的 sec 要是 1 到 180 之間的秒數`);
      total += q.sec;
      const move = q.move || 'fly';
      if (!MOVES.includes(move)) bad(`${at} 的 move「${move}」不支援（可用：${MOVES.join(', ')}）`);
      if (q.light && !['am', 'dusk', 'night'].includes(q.light)) bad(`${at} 的 light 只能是 am、dusk、night`);
      let year = null;
      if (q.year != null) {
        year = Array.isArray(q.year) ? [parseYearVal(q.year[0]), parseYearVal(q.year[1] != null ? q.year[1] : q.year[0])] : [parseYearVal(q.year), parseYearVal(q.year)];
        if (year[0] < 1990 || year[1] < 1990) needTL = true;
      }
      let fov = null;
      if (q.fov != null) {
        const a = Array.isArray(q.fov) ? q.fov : [q.fov, q.fov];
        if (!num(a[0], 5, 118) || !num(a[1] != null ? a[1] : a[0], 5, 118)) bad(`${at} 的 fov 要在 5 到 118 度之間`);
        fov = [a[0], a[1] != null ? a[1] : a[0]];
      }
      let focal = null;
      if (q.focal != null) {
        const a = Array.isArray(q.focal) ? q.focal : [q.focal, q.focal];
        if (!num(a[0], 13, 200) || !num(a[1] != null ? a[1] : a[0], 13, 200)) bad(`${at} 的 focal（等效焦段 mm）要在 13 到 200 之間`);
        focal = [a[0], a[1] != null ? a[1] : a[0]];
      }
      let aperture = null;
      if (q.aperture != null) {
        const a = Array.isArray(q.aperture) ? q.aperture : [q.aperture, q.aperture];
        if (!num(a[0], 1.4, 16) || !num(a[1] != null ? a[1] : a[0], 1.4, 16)) bad(`${at} 的 aperture（光圈 f 值）要在 1.4 到 16 之間`);
        aperture = [a[0], a[1] != null ? a[1] : a[0]];
      }
      let focus = null;
      if (q.focus != null) {
        if (q.focus === 'auto') focus = 'auto';
        else if (typeof q.focus === 'number') {
          if (!num(q.focus, 1, 10000)) bad(`${at} 的 focus 距離要在 1 到 10000 公尺之間`);
          focus = [q.focus, q.focus];
        } else if (Array.isArray(q.focus)) {
          if (q.focus.length !== 2 || !num(q.focus[0], 1, 10000) || !num(q.focus[1], 1, 10000)) bad(`${at} 的 focus 陣列需為 [起公尺, 迄公尺]（1 到 10000）`);
          focus = [q.focus[0], q.focus[1]];
        } else if (typeof q.focus === 'string') {
          focus = txt(q.focus, 32);
        } else {
          bad(`${at} 的 focus 格式不正確`);
        }
      }
      const ease = q.ease || 'smooth';
      const cut = !!q.cut;
      const blend = cut ? 0 : (q.blend != null ? clamp(+q.blend, 0, Math.min(3, q.sec * 0.4)) : 0.8);
      const dip = q.dip != null ? clamp(+q.dip, 0, 2) : 0;
      const bank = q.bank != null ? clamp(+q.bank, -1, 1) : 0;
      const card = q.card == null ? null : Array.isArray(q.card) ? [txt(q.card[0], 30), txt(q.card[1], 48)] : [txt(q.card, 30), ''];
      const labels = Array.isArray(q.labels) ? q.labels.map((r, k) => {
        if (!Array.isArray(r) || r.length < 4) bad(`${at} 的 labels 第 ${k + 1} 筆格式不對`);
        const t0 = clamp(+r[0] || 0, 0, q.sec), t1 = clamp(+r[1] || q.sec, t0 + 0.1, q.sec);
        const text = txt(r[2], 24);
        const target = r.length >= 6 ? [r[3], r[4], r[5]] : r[3];
        return { t0, t1, text, target };
      }) : [];
      let fireworks = null;
      if (q.fireworks != null && q.fireworks !== false) {
        if (typeof q.fireworks === 'number') fireworks = { at: clamp(q.fireworks, 0, q.sec), type: '101' };
        else if (typeof q.fireworks === 'object') fireworks = { at: clamp(+q.fireworks.at || 0, 0, q.sec), type: q.fireworks.type || '101' };
      }
      return Object.assign({}, q, { name, move, ease, cut, blend, dip, bank, year, fov, focal, aperture, focus, light: q.light || null, card, labels, fireworks });
    });
    if (total > 300) bad(`總長度 ${total.toFixed(1)} 秒超過上限 300 秒`);
    if (scene === 'main') needTL = false;
    const file = txt(o.file || o.name, 40).replace(/[\\/:*?"<>|]/g, '').replace(/^\.+/, '') || 'director';
    const canals = o.canals === false ? 'off' : o.canals === 'ghost' ? 'ghost' : o.canals === true ? 'on' : (needTL ? 'on' : null);
    return { v: 2, name: txt(o.name, 28) || '導演腳本', file, scene, needTimeline: needTL, aspect, fps, resolution, minAlt, light: o.light || 'am', canals, segments: segs };
  }

  function parse(raw) {
    const t = String(raw || '').trim().replace(/^```\w*\s*|\s*```$/g, '');
    if (!t) bad('還沒有貼上腳本');
    if (t.length > 80000) bad('腳本內容太長');
    let o;
    try { o = JSON.parse(t) } catch (e) {
      const m = /position (\d+)/.exec(e.message), n = m ? t.slice(0, +m[1]).split('\n').length : 0;
      bad('JSON 格式有誤' + (n ? `（第 ${n} 行附近）` : '') + '，請確認 { 到 } 完整貼上');
    }
    return validate(o);
  }

  /* ---------- 智慧雙地標對齊（align） ---------- */
  function solveAlign(seg, aspect, minAlt) {
    const targets = seg.targets;
    if (!Array.isArray(targets) || targets.length < 2) bad(`「${seg.name}」的 align 需要 targets: [前景地標, 背景地標]`);
    const fg = resolvePoint(targets[0]), bg = resolvePoint(targets[1]);
    const vfov = seg.fov ? seg.fov[0] : (aspect < 1 ? 46 : 38);
    const hfov = 2 * Math.atan(Math.tan(vfov * DEG / 2) * aspect);
    const dx = bg.x - fg.x, dz = bg.z - fg.z, L = Math.hypot(dx, dz) || 1;
    const dirX = dx / L, dirZ = dz / L;
    const rightX = -dirZ, rightZ = dirX;
    const baseDist = seg.distance != null ? +seg.distance : (aspect < 1 ? clamp(fg.r * 6.5, 75, 160) : clamp(fg.r * 5.2, 65, 140));
    const sepRad = seg.sep != null ? seg.sep * DEG : Math.min(0.18 * hfov, 9 * DEG);
    const vantage = seg.vantage ? resolvePoint(seg.vantage) : null;
    const baseH = seg.height != null ? +seg.height : (vantage ? Math.max(vantage.y + 8, fg.y + 6) : Math.max(fg.y + 8, terrainY(fg.x, fg.z) + 18));

    const preferredSide = seg.side === 'right' ? 1 : -1;
    const cands = [];
    for (const sgn of [preferredSide, -preferredSide]) {
      for (const dh of [0, 6, 14]) {
        for (const ds of [1.0, 0.85, 1.2]) {
          const d = baseDist * ds;
          let cx, cz;
          if (vantage && ds === 1.0 && dh === 0) {
            // 若指定站位（如北門廣場），以站位為基準微調，確保站在前景遠離背景的一側
            const vDot = (vantage.x - fg.x) * dirX + (vantage.z - fg.z) * dirZ;
            const back = vDot < -10 ? 0 : baseDist * 0.7;
            cx = vantage.x - dirX * back + rightX * sgn * Math.tan(sepRad) * d * 0.55;
            cz = vantage.z - dirZ * back + rightZ * sgn * Math.tan(sepRad) * d * 0.55;
          } else {
            const ang = sgn * sepRad;
            const bx = -dirX * Math.cos(ang) + rightX * Math.sin(ang);
            const bz = -dirZ * Math.cos(ang) + rightZ * Math.sin(ang);
            cx = fg.x + bx * d;
            cz = fg.z + bz * d;
          }
          const cy = Math.max(baseH + dh, terrainY(cx, cz) + minAlt);
          cands.push({ x: cx, y: cy, z: cz, score: (sgn === preferredSide ? 0.3 : 0) + (dh === 0 ? 0.15 : 0) + (ds === 1.0 ? 0.15 : 0) });
        }
      }
    }

    // 單次射線遮擋檢查（若 Three.js 場景已就緒；只檢查可見且不透明的 Mesh，略過 Sprite/Points/Line）
    let best = cands[0];
    if (typeof T !== 'undefined' && typeof S !== 'undefined' && S.updateMatrixWorld) {
      const rc = new T.Raycaster(), orig = new T.Vector3(), toFg = new T.Vector3(), toBg = new T.Vector3();
      if (typeof cam !== 'undefined') rc.camera = cam;
      const fgAim = new T.Vector3(fg.x, fg.y + Math.max(2, fg.h * 0.35), fg.z);
      const bgAim = new T.Vector3(bg.x, bg.y + Math.max(20, bg.h * 0.3), bg.z);
      const roots = [S];
      if (typeof GY !== 'undefined' && GY.H && GY.H !== S && GY.H.children.length) roots.push(GY.H);
      const meshes = [];
      const collect = o => {
        if (!o || !o.visible) return;
        if (o.isMesh && !o.isSprite) {
          const m = o.material;
          if (!(m && !Array.isArray(m) && m.transparent && m.opacity < 0.6)) meshes.push(o);
        }
        if (o.children && o.children.length) for (const ch of o.children) collect(ch);
      };
      for (const rt of roots) { rt.updateMatrixWorld(true); collect(rt) }
      let bestScore = -1e9;
      for (const c of cands) {
        let sc = c.score;
        orig.set(c.x, c.y, c.z);
        // 檢查前景遮擋（略過距離前景本身太近的命中）
        toFg.subVectors(fgAim, orig); const dFg = toFg.length(); toFg.normalize();
        rc.set(orig, toFg); rc.near = 2; rc.far = Math.max(3, dFg - fg.r - 4);
        let hFg = 0;
        if (meshes.length) {
          try { hFg = rc.intersectObjects(meshes, false).length > 0 ? 1 : 0 } catch (_) { hFg = 0 }
        }
        sc -= hFg * 2.0;
        // 檢查背景上半部遮擋
        toBg.subVectors(bgAim, orig); const dBg = toBg.length(); toBg.normalize();
        rc.set(orig, toBg); rc.near = Math.max(4, dFg + fg.r); rc.far = Math.max(10, dBg - bg.r - 20);
        let hBg = 0;
        if (meshes.length) {
          try { hBg = rc.intersectObjects(meshes, false).length > 0 ? 1 : 0 } catch (_) { hBg = 0 }
        }
        sc -= hBg * 1.0;
        if (sc > bestScore) { bestScore = sc; best = c }
      }
    }

    // 計算注視點：前景放進畫面下三分之一、背景尖頂留上方約 12% 餘裕
    const dFg = Math.hypot(fg.x - best.x, fg.z - best.z) || 1;
    const dBg = Math.hypot(bg.x - best.x, bg.z - best.z) || 1;
    const aimX = lerp(fg.x, best.x + (bg.x - best.x) * (dFg / dBg), aspect < 1 ? 0.42 : 0.48);
    const aimZ = lerp(fg.z, best.z + (bg.z - best.z) * (dFg / dBg), aspect < 1 ? 0.42 : 0.48);
    const fgTopElev = ((fg.y + fg.h * 0.5) - best.y) / dFg;
    const bgTopElev = ((bg.y + bg.h * 0.55) - best.y) / dBg;
    const desiredPitch = Math.atan((fgTopElev * 0.55 + bgTopElev * 0.45) * 0.85) + (vfov * DEG * (aspect < 1 ? 0.06 : 0.02));
    const dAim = Math.hypot(aimX - best.x, aimZ - best.z) || 1;
    const aimY = Math.max(fg.y * 0.7, best.y + Math.tan(desiredPitch) * dAim);
    return {
      pos: [best.x, best.y, best.z],
      target: [aimX, aimY, aimZ],
      fov: vfov
    };
  }

  /* ---------- 編譯整支腳本（所有段落首尾相接） ---------- */
  function compile(script, aspect = 9 / 16) {
    const V3 = (x = 0, y = 0, z = 0) => ({ x, y, z });
    const vCopy = a => ({ x: a.x, y: a.y, z: a.z });
    const vLerp = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t) });
    const vDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    const defaultFov = aspect < 1 ? 56 : 45;
    const minAlt = script.minAlt || 2.5;

    const sensorH = aspect >= 1 ? 36 / Math.max(0.1, aspect) : 36;
    const f2fov = mm => clamp(2 * Math.atan(sensorH / (2 * clamp(mm, 13, 200))) * RAD, 5, 118);
    let prev = {
      pos: V3(2050, 220, -640),
      target: V3(2345, 10, -650),
      fov: defaultFov,
      year: script.needTimeline ? 1709 : 2026,
      light: script.light || 'am',
      aperture: null,
      focus: null
    };

    const compiled = [];
    const allLabels = [];
    let tCursor = 0;

    for (let idx = 0; idx < script.segments.length; idx++) {
      const seg = script.segments[idx];
      const segFov = seg.focal ? [f2fov(seg.focal[0]), f2fov(seg.focal[1])] : seg.fov;
      const segAp = seg.aperture ? [seg.aperture[0], seg.aperture[1]] : (prev.aperture != null ? [prev.aperture, prev.aperture] : null);
      let segFocus = null;
      if (seg.focus === 'auto') segFocus = { type: 'auto' };
      else if (Array.isArray(seg.focus)) segFocus = { type: 'dist', a: seg.focus[0], b: seg.focus[1] };
      else if (typeof seg.focus === 'string') segFocus = { type: 'pt', pt: resolvePoint(seg.focus) };
      else if (prev.focus) segFocus = prev.focus;
      const t0 = tCursor, t1 = tCursor + seg.sec;
      const ef = easeFn(seg.ease);
      const y0 = seg.year ? seg.year[0] : prev.year;
      const y1 = seg.year ? seg.year[1] : y0;
      const light = seg.light || prev.light;
      let evalPose, endPose;

      if (seg.move === 'fly') {
        const p0 = seg.from ? resolvePoint(seg.from) : prev.pos;
        const g0 = seg.from && seg.from.look != null ? resolvePoint(seg.from.look) : (seg.lookFrom ? resolvePoint(seg.lookFrom) : prev.target);
        const p1 = seg.to ? resolvePoint(seg.to) : prev.pos;
        const g1 = seg.to && seg.to.look != null ? resolvePoint(seg.to.look) : (seg.lookTo || seg.look ? resolvePoint(seg.lookTo || seg.look) : (seg.to ? resolvePoint(seg.to.at || seg.to) : prev.target));
        const f0 = segFov ? segFov[0] : prev.fov;
        const f1 = segFov ? segFov[1] : f0;
        const arcY = seg.arc || 0;
        evalPose = u => {
          const k = ef(u), pos = vLerp(p0, p1, k);
          pos.y += Math.sin(k * Math.PI) * arcY;
          return { pos, target: vLerp(g0, g1, k), fov: lerp(f0, f1, k) };
        };
        endPose = evalPose(1);
      } else if (seg.move === 'orbit' || seg.move === 'helix') {
        const ctr = resolvePoint(seg.around || seg.target || seg.center || '台北城');
        const radius0 = seg.radius != null ? +seg.radius : Math.max(80, (ctr.r || 60) * (aspect < 1 ? 1.8 : 1.45));
        const radius1 = seg.radiusEnd != null ? +seg.radiusEnd : radius0;
        const h0 = seg.height != null ? +seg.height : Math.max(ctr.y + 40, ctr.h * 1.4 + 40);
        const h1 = seg.heightEnd != null ? +seg.heightEnd : (seg.move === 'helix' ? h0 + 180 : h0);
        const startDeg = seg.startAz != null ? +seg.startAz : (Math.atan2(prev.pos.x - ctr.x, -(prev.pos.z - ctr.z)) * RAD);
        const sweepDeg = seg.angle != null ? +seg.angle : 360;
        const f0 = segFov ? segFov[0] : prev.fov;
        const f1 = segFov ? segFov[1] : f0;
        const lookBias = seg.lookOffset ? V3(seg.lookOffset[0] || 0, seg.lookOffset[1] || 0, seg.lookOffset[2] || 0) : V3(0, 0, 0);
        evalPose = u => {
          const k = ef(u), az = (startDeg + sweepDeg * k) * DEG, r = lerp(radius0, radius1, k), h = lerp(h0, h1, k);
          return {
            pos: V3(ctr.x + Math.sin(az) * r, h, ctr.z - Math.cos(az) * r),
            target: V3(ctr.x + lookBias.x, ctr.y + lookBias.y, ctr.z + lookBias.z),
            fov: lerp(f0, f1, k)
          };
        };
        endPose = evalPose(1);
      } else if (seg.move === 'dronie' || seg.move === 'rocket') {
        const ctr = resolvePoint(seg.around || seg.target || seg.at || prev.target);
        const az = (seg.az != null ? +seg.az : Math.atan2(prev.pos.x - ctr.x, -(prev.pos.z - ctr.z)) * RAD) * DEG;
        const r0 = seg.dist != null ? +seg.dist : Math.max(25, (ctr.r || 20) * 2.2);
        const h0 = seg.height != null ? +seg.height : Math.max(12, ctr.h * 0.45);
        const r1 = seg.move === 'rocket' ? r0 * 1.15 : r0 * (seg.factor || 3.4);
        const h1 = seg.move === 'rocket' ? h0 + (seg.rise || Math.max(120, ctr.h * 1.8)) : h0 + (seg.rise || Math.max(60, ctr.h * 0.9));
        const f0 = segFov ? segFov[0] : prev.fov;
        const f1 = segFov ? segFov[1] : f0;
        evalPose = u => {
          const k = ef(u), r = lerp(r0, r1, k), h = lerp(h0, h1, k);
          return { pos: V3(ctr.x + Math.sin(az) * r, h, ctr.z - Math.cos(az) * r), target: V3(ctr.x, ctr.y, ctr.z), fov: lerp(f0, f1, k) };
        };
        endPose = evalPose(1);
      } else if (seg.move === 'dolly_zoom') {
        const ctr = resolvePoint(seg.target || seg.around || seg.at || prev.target);
        const startPos = seg.from ? resolvePoint(seg.from) : prev.pos;
        const dx = startPos.x - ctr.x, dy = startPos.y - ctr.y, dz = startPos.z - ctr.z;
        const L0 = Math.hypot(dx, dy, dz) || 1;
        const ux = dx / L0, uy = dy / L0, uz = dz / L0;
        const d0 = seg.distStart != null ? +seg.distStart : L0;
        const d1 = seg.distEnd != null ? +seg.distEnd : d0 * (seg.zoomIn ? 0.52 : 1.9);
        const f0 = segFov ? segFov[0] : clamp(prev.fov, 24, 68);
        const K = d0 * Math.tan(f0 * DEG / 2);
        evalPose = u => {
          const k = ef(u), d = lerp(d0, d1, k);
          const fov = clamp(2 * Math.atan(K / Math.max(1, d)) * RAD, 10, 108);
          return { pos: V3(ctr.x + ux * d, ctr.y + uy * d, ctr.z + uz * d), target: V3(ctr.x, ctr.y, ctr.z), fov };
        };
        endPose = evalPose(1);
      } else if (seg.move === 'align') {
        const solved = solveAlign(segFov ? Object.assign({}, seg, { fov: segFov }) : seg, aspect, minAlt);
        const p1 = V3(...solved.pos), g1 = V3(...solved.target), f1 = segFov ? segFov[1] : solved.fov;
        const p0 = seg.from ? resolvePoint(seg.from) : (idx === 0 ? p1 : prev.pos);
        const g0 = seg.from ? g1 : (idx === 0 ? g1 : prev.target);
        const f0 = segFov ? segFov[0] : (idx === 0 ? f1 : prev.fov);
        evalPose = u => {
          const k = ef(u);
          return { pos: vLerp(p0, p1, k), target: vLerp(g0, g1, k), fov: lerp(f0, f1, k) };
        };
        endPose = { pos: p1, target: g1, fov: f1 };
      } else if (seg.move === 'hold') {
        const basePos = seg.at ? resolvePoint(seg.at) : prev.pos;
        const baseTgt = seg.look ? resolvePoint(seg.look) : prev.target;
        const f0 = segFov ? segFov[0] : prev.fov;
        const f1 = segFov ? segFov[1] : f0;
        const drift = seg.drift || 'none';
        const dVec = V3(baseTgt.x - basePos.x, baseTgt.y - basePos.y, baseTgt.z - basePos.z);
        const dLen = Math.hypot(dVec.x, dVec.y, dVec.z) || 1;
        evalPose = u => {
          const k = ef(u);
          let pos = vCopy(basePos), target = vCopy(baseTgt);
          if (drift === 'push') {
            const amt = Math.min(dLen * 0.25, 35) * k;
            pos = V3(basePos.x + dVec.x / dLen * amt, basePos.y + dVec.y / dLen * amt, basePos.z + dVec.z / dLen * amt);
          } else if (drift === 'pull') {
            const amt = Math.min(dLen * 0.35, 60) * k;
            pos = V3(basePos.x - dVec.x / dLen * amt, basePos.y + amt * 0.2, basePos.z - dVec.z / dLen * amt);
          } else if (drift === 'orbit' || drift === 'pan') {
            const ang = (drift === 'orbit' ? 14 : 6) * DEG * k;
            const rx = basePos.x - baseTgt.x, rz = basePos.z - baseTgt.z;
            pos.x = baseTgt.x + rx * Math.cos(ang) - rz * Math.sin(ang);
            pos.z = baseTgt.z + rx * Math.sin(ang) + rz * Math.cos(ang);
          }
          return { pos, target, fov: lerp(f0, f1, k) };
        };
        endPose = evalPose(1);
      } else {
        // waypoints（Centripetal Catmull-Rom 弧長等速曲線）
        const rawPts = Array.isArray(seg.points) ? seg.points.map(p => resolvePoint(p)) : [];
        if (rawPts.length < 2) bad(`「${seg.name}」的 waypoints 至少需要 2 個點`);
        const f0 = segFov ? segFov[0] : prev.fov;
        const f1 = segFov ? segFov[1] : f0;
        const lockTgt = seg.look && seg.look !== 'forward' ? resolvePoint(seg.look) : null;
        if (typeof T !== 'undefined' && T.CatmullRomCurve3) {
          const curve = new T.CatmullRomCurve3(rawPts.map(p => new T.Vector3(p.x, p.y, p.z)), false, 'centripetal');
          curve.arcLengthDivisions = 600;
          const tmp = new T.Vector3(), tmp2 = new T.Vector3();
          evalPose = u => {
            const k = ef(u), tt = curve.getUtoTmapping(clamp(k, 0, 1));
            curve.getPoint(tt, tmp);
            if (lockTgt) return { pos: V3(tmp.x, tmp.y, tmp.z), target: vCopy(lockTgt), fov: lerp(f0, f1, k) };
            curve.getPoint(Math.min(1, tt + 0.04), tmp2);
            if (vDist(tmp, tmp2) < 0.5) curve.getTangent(tt, tmp2).multiplyScalar(20).add(tmp);
            return { pos: V3(tmp.x, tmp.y, tmp.z), target: V3(tmp2.x, tmp2.y, tmp2.z), fov: lerp(f0, f1, k) };
          };
        } else {
          evalPose = u => {
            const k = ef(u), s = k * (rawPts.length - 1), i = Math.min(rawPts.length - 2, Math.floor(s)), f = s - i;
            const pos = vLerp(rawPts[i], rawPts[i + 1], f);
            const target = lockTgt ? vCopy(lockTgt) : vCopy(rawPts[Math.min(rawPts.length - 1, i + 1)]);
            return { pos, target, fov: lerp(f0, f1, k) };
          };
        }
        endPose = evalPose(1);
      }

      for (const l of seg.labels) {
        const pt = resolvePoint(l.target);
        const topY = pt.h > 0 ? Math.max(pt.y, pt.h + Math.min(24, Math.max(3, pt.h * 0.06))) : pt.y;
        allLabels.push({ a: t0 + l.t0, b: t0 + l.t1, text: l.text, x: pt.x, y: topY, z: pt.z, pin: pt.h > 0 });
      }

      compiled.push({ idx, seg, t0, t1, y0, y1, light, ap: segAp, focusSpec: segFocus, evalPose, endPose, ef });
      prev = { pos: endPose.pos, target: endPose.target, fov: endPose.fov, year: y1, light, aperture: segAp ? segAp[1] : null, focus: segFocus };
      tCursor = t1;
    }

    const totalSec = tCursor;
    const evalFocusAt = (c, pos, u) => {
      const fs = c.focusSpec;
      if (!fs || fs.type === 'auto') return null;
      if (fs.type === 'dist') return lerp(fs.a, fs.b, c.ef(u));
      if (fs.type === 'pt' && fs.pt) return Math.max(1, vDist(pos, fs.pt));
      return null;
    };

    function rawEval(t) {
      t = clamp(t, 0, totalSec);
      let c = compiled[compiled.length - 1];
      for (const q of compiled) { if (t <= q.t1) { c = q; break } }
      const u = c.seg.sec > 0 ? clamp((t - c.t0) / c.seg.sec, 0, 1) : 1;
      const p = c.evalPose(u);
      const year = lerp(c.y0, c.y1, c.ef(u));
      const aperture = c.ap ? lerp(c.ap[0], c.ap[1], c.ef(u)) : null;
      const focus = evalFocusAt(c, p.pos, u);
      let dip = 0;
      if (c.seg.dip > 0) {
        if (c.idx > 0 && t - c.t0 < c.seg.dip) dip = Math.max(dip, 1 - (t - c.t0) / c.seg.dip);
        if (c.idx < compiled.length - 1 && c.t1 - t < c.seg.dip) dip = Math.max(dip, 1 - (c.t1 - t) / c.seg.dip);
      }
      return {
        pos: p.pos, target: p.target, fov: p.fov, aperture, focus, year, light: c.light,
        card: c.seg.card, dip, fireworks: c.seg.fireworks ? { at: c.t0 + c.seg.fireworks.at, type: c.seg.fireworks.type } : null,
        segIndex: c.idx, segName: c.seg.name, bank: c.seg.bank, blend: c.seg.blend, cut: c.seg.cut
      };
    }

    function evalAt(t) {
      t = clamp(t, 0, totalSec);
      const r = rawEval(t);
      const pos = vCopy(r.pos), target = vCopy(r.target);
      let fov = r.fov, aperture = r.aperture, focus = r.focus;
      // 跨段平滑銜接（非 cut 時在交界處做 C1 混合）
      const c = compiled[r.segIndex];
      if (c && c.seg.blend > 0 && c.idx > 0) {
        const dt = t - c.t0;
        if (dt < c.seg.blend) {
          const prevC = compiled[c.idx - 1];
          const w = EASE.smooth(clamp(dt / c.seg.blend, 0, 1));
          const pA = prevC.evalPose(1);
          pos.x = lerp(pA.pos.x, pos.x, w); pos.y = lerp(pA.pos.y, pos.y, w); pos.z = lerp(pA.pos.z, pos.z, w);
          target.x = lerp(pA.target.x, target.x, w); target.y = lerp(pA.target.y, target.y, w); target.z = lerp(pA.target.z, target.z, w);
          fov = lerp(pA.fov, fov, w);
          if (prevC.ap && aperture != null) aperture = lerp(prevC.ap[1], aperture, w);
          const fA = evalFocusAt(prevC, pA.pos, 1);
          if (fA != null && focus != null) focus = lerp(fA, focus, w);
        }
      }
      // 地面碰撞保護
      const floorY = terrainY(pos.x, pos.z) + minAlt;
      if (pos.y < floorY) pos.y = floorY;
      // 轉彎壓坡（banking roll）
      let roll = 0;
      if (r.bank) {
        const eps = 0.08, a = rawEval(Math.max(0, t - eps)), b = rawEval(Math.min(totalSec, t + eps));
        const h1 = Math.atan2(a.target.x - a.pos.x, -(a.target.z - a.pos.z));
        const h2 = Math.atan2(b.target.x - b.pos.x, -(b.target.z - b.pos.z));
        let dh = h2 - h1; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI;
        roll = clamp(dh / (2 * eps) * 0.25, -1, 1) * 0.16 * r.bank;
      }
      return {
        pos, target, fov, aperture, focus, roll, year: r.year, light: r.light, card: r.card,
        dip: r.dip, fireworks: r.fireworks, segIndex: r.segIndex, segName: r.segName
      };
    }

    return { script, totalSec, aspect, needTimeline: script.needTimeline, evalAt, labels: allLabels, segs: compiled };
  }

  /* ---------- AI 導演 Prompt 規格書 ---------- */
  const LANDMARK_NAMES = ['台北盆地', '台北城', '北門', '北門廣場', '西門', '東門', '南門', '小南門', '臺北府署', '巡撫衙門', '天后宮（臺灣博物館）', '文武廟', '總統府', '台北車站', '中華商場', '二二八和平公園', '艋舺', '貴陽街', '艋舺碼頭', '龍山寺', '清水巖祖師廟', '青山宮', '大稻埕', '大稻埕碼頭', '淡水河', '瑠公圳', '霧裡薛圳', '大坪林圳', '大安圳', '永豐圳', '後村圳', '台北101', '台北雙星', '僑蓮雄鋒'];
  function prompt() {
    return `你現在是「僑蓮雄鋒 / 台北城 3D 時間軸」的空拍導演。請把我給你的中文鏡頭描述，轉換成 **Director v2 JSON 設定文字**（只輸出 \`\`\`json 區塊，不要多餘解釋）。

## 格式規範
- 頂層欄位：\`name\`（片名）、\`file\`（檔名不含副檔名）、\`aspect\`（"9:16" / "16:9" / "both"）、\`fps\`（30 或 60）、\`resolution\`（720 / 1080）、\`scene\`（"auto" / "timeline" / "main"）、\`canals\`（選填，true / "ghost" / false）、\`segments\`（分鏡陣列，1–24 段，總長 ≤ 300 秒）。
- 每段自動銜接上一段結尾位置，欄位：
  - \`name\`（段名）、\`sec\`（秒數）、\`move\`（運鏡）、\`year\`（單一年份或 [起, 迄]，範圍 1709–2036 或 "今天"；早於 1990 會自動使用歷史時間軸）、\`fov\`（選填，單值或 [起, 迄]，5–118°）、\`focal\`（選填，等效 35mm 焦段，單值或 [起, 迄]，13–200mm；iPhone 對應：13=0.5× / 24=1× / 28=1.2× / 35=1.5× / 48=2× / 77=3× / 120=5×）、\`aperture\`（選填，光圈 f 值，單值或 [起, 迄]，1.4–16；16 為關閉景深）、\`focus\`（選填，"auto" 自動對焦注視點、距離公尺 1–10000、[起, 迄] 或地標名稱以實現拉焦）、\`light\`（"am" / "dusk" / "night"）、\`ease\`（"smooth" / "linear" / "in" / "out" / "fast_in" / "ramp"）、\`bank\`（選填，-1~1 轉彎壓坡）、\`blend\`（選填，段間銜接秒數，預設 0.8）、\`cut\`（true 時硬切）、\`dip\`（選填，淡黑秒數）、\`card\`（選填，[主標, 副標]）、\`labels\`（選填，[[起秒, 迄秒, 文字, 地標名或[x,y,z]]]）、\`fireworks\`（選填，第幾秒放 101 煙火）。

## 可用運鏡（move）
1. \`fly\`: { from?, to, arc?, look? } — 飛向目標，from 省略則從上一段結尾接續。位置支援地標名、{ at: 地標名, offset: [東, 高, 南] }、{ at: 地標名, dist, az, height } 或 [x,y,z]。
2. \`orbit\`: { around, radius, height, startAz?, angle } — 繞地標等半徑圓弧飛行（angle 360 為整圈）。
3. \`helix\`: { around, radius, radiusEnd?, height, heightEnd, angle } — 螺旋升空環繞。
4. \`dronie\`: { around, dist?, height?, az?, factor?, rise? } — 邊退邊升高。
5. \`rocket\`: { around, dist?, height?, az?, rise? } — 垂直拉升俯瞰。
6. \`dolly_zoom\`: { target, distStart?, distEnd?, zoomIn? } — 希區考克變焦（主體大小不變、背景壓縮或拉開）。
7. \`align\`: { targets: [前景地標, 背景地標], vantage?, height?, distance?, sep?, side? } — **智慧雙地標自動構圖**，引擎自動計算 9:16 與 16:9 最佳站位並避開遮擋（例如 ["北門", "台北101"]）。
8. \`hold\`: { at?, look?, drift?: "none"|"push"|"pull"|"orbit"|"pan" } — 停留原地或微移，適合純時間快轉。
9. \`waypoints\`: { points: [...], look?: "forward" | 地標名 } — 多點等速平滑路徑。

## 常用地標名
${LANDMARK_NAMES.join('、')}

## 範例
\`\`\`json
{
  "name": "艋舺到台北城與101",
  "file": "mengjia-to-101",
  "aspect": "9:16",
  "fps": 30,
  "resolution": 1080,
  "segments": [
    { "name": "舊市區鳥瞰", "sec": 8, "move": "fly", "from": { "at": "艋舺", "offset": [-480, 220, 120] }, "to": { "at": "西門", "offset": [-220, 260, 40], "look": "台北城" }, "year": [1709, 1884], "fov": [48, 56], "card": ["1709 → 1884", "從艋舺番薯市街到臺北建城"] },
    { "name": "繞台北城一圈", "sec": 12, "move": "orbit", "around": "台北城", "radius": 880, "height": 420, "angle": 360, "bank": 0.4, "year": 1884 },
    { "name": "北門廣場對齊101", "sec": 6, "move": "align", "targets": ["北門", "台北101"], "vantage": "北門廣場", "height": 18, "year": 1884 },
    { "name": "建城到現代與未來", "sec": 12, "move": "hold", "drift": "push", "year": [1884, 2036], "card": ["1884 → 2036", "臺北城的百年變遷"] }
  ]
}
\`\`\``;
  }

  return { BASE, MOVES, isDirector, validate, parse, resolve, resolvePoint, compile, solveAlign, prompt, landmarks: () => Object.keys(BASE) };
})();
