/* ---------- 台北城與貴陽街時間軸：精緻動態人群與防撞分道交通（2026/12/29） ----------
   全面升級：
   1. 細緻化人物造型（圓潤八角頭、髮型／帽子、頸肩、腰帶、分節雙臂雙腿、鞋、背包／公事包／斗笠）
      並以頂點著色器（aLimb + uWalkT）驅動自然交錯跨步擺臂動畫（保留 #include <color_fragment> 與 logdepthbuf）。
   2. 嚴格防對撞：sample() 的右側向量 (-dz, +dx) 已隨行進方向 dir 翻轉，所有車道偏移一律用正值 +laneAbs（靠右行駛），
      同條車道／同方向的實例採等速均勻間距排布，杜絕迎面對撞與同向穿模追撞。
   3. 嚴格人車分道與防撞建物：現代台北城直接採用 data/cityfc.js 真實繪製道路中心線，自動裁切避開四座城門圓環、
      北門廣場草丘與 CITYFC.N / FCNORTH.N / FC.OWN 所有建物輪廓；汽車、公車、機車分道走馬路，行人走人行道。
   座標慣例：模型正面朝 +x，右側 +z，地面 y = 0；旋轉角 ry = -atan2(dz, dx)。 */
FC.life = () => {
  const C = GY.col;
  const FE = (a, b) => [FC.e(a), (b == null ? 9 : FC.e(b) - .01) + 40];
  const GE = (a, b) => [GY.e(a), (b == null ? 9 : GY.e(b) - .01) + 40];
  const r = GY.rand(18841229);

  /* ---------- 多關節仿真人行走與跑步材質（髖/膝/踝＋肩/肘＋軀幹起伏與反向扭轉＋保留 GY.dis / logdepthbuf） ---------- */
  const uWalkT = { value: 0 };
  const mkWalkMat = (uE, isDepth, runMode = 0) => {
    const m = isDepth
      ? new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide })
      : new T.MeshStandardMaterial({ vertexColors: true, roughness: .88, side: T.DoubleSide });
    m.onBeforeCompile = s => {
      GY.dis(s, uE);
      s.uniforms.uN = GY.uN;
      s.uniforms.uWalkT = uWalkT;
      s.uniforms.uRun = { value: runMode };
      s.vertexShader = 'attribute vec3 aE;attribute float aLimb;uniform float uE,uWalkT,uRun;varying float vGy;\n'
        + 'vec2 gyR2(vec2 p,float pv,float a){float c=cos(a),s=sin(a),dy=p.y-pv;return vec2(p.x*c-dy*s,pv+p.x*s+dy*c);}\n'
        + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 {
  float ss=step(60.,aE.y),fs=step(20.,aE.y)*(1.-ss),ye=aE.y-fs*40.-ss*80.,rp=ss>.5?.002:fs>.5?.012:abs(ye-8.)<.1?.05:${GY.RAMP},rq=ss>.5?.002:fs>.5?.012:${GY.RAMP},wm=ss>.5?.002:fs>.5?.012:.28;vGk=vec2(gyF(uE-aE.x+rp*.5,wm),1.-gyF(uE-ye-rq*.5,wm));
  float ph = uWalkT * mix(5.4, 9.2, uRun);
  #ifdef USE_INSTANCING
    ph += instanceMatrix[3].x * 0.43 + instanceMatrix[3].z * 0.37;
  #endif
  float lb = abs(aLimb);
  float sgn = aLimb >= 0.0 ? 1.0 : -1.0;
  float lean = mix(0.035, 0.18, uRun);
  float twist = mix(0.055, 0.11, uRun) * sin(ph);
  /* 走路：單腳支撐最高、跨步最低；跑步：騰空最高、著地緩衝最低 */
  float bobY = mix(0.028 * abs(cos(ph)) - 0.010, 0.082 * abs(sin(ph)) - 0.022, uRun);
  if (lb > 0.5 && lb < 3.5) {
    float phS = ph + (sgn > 0.0 ? 0.0 : 3.1415926);
    float hAng = mix(0.42 * sin(phS) + 0.04, 0.82 * sin(phS) + 0.14, uRun);
    float swingK = max(0.0, cos(phS - 0.35));
    float stanceK = max(0.0, sin(phS - 0.40)) * 0.25;
    float kAng = -mix(0.08 + 0.72 * swingK + 0.14 * stanceK, 0.16 + 1.38 * swingK + 0.30 * stanceK, uRun);
    float aAng = mix(0.18, 0.30, uRun) * sin(phS + 0.45) - 0.08 * uRun;
    vec2 px = vec2(transformed.x, transformed.y);
    if (lb > 2.5) px = gyR2(px, 0.08, aAng);
    if (lb > 1.5) px = gyR2(px, 0.42, kAng);
    px = gyR2(px, 0.80, hAng);
    transformed.x = px.x; transformed.y = px.y;
  } else if (lb > 3.5 && lb < 5.5) {
    float phS = ph + (sgn > 0.0 ? 0.0 : 3.1415926);
    float phA = phS + 3.1415926;
    float sAng = mix(0.34 * sin(phA), 0.78 * sin(phA) - 0.08, uRun);
    float eAng = mix(0.22 + 0.30 * max(0.0, sin(phA) + 0.30), 1.35 + 0.35 * sin(phA), uRun);
    vec2 px = vec2(transformed.x, transformed.y);
    if (lb > 4.5) px = gyR2(px, 1.04, eAng);
    px = gyR2(px, 1.30, sAng);
    float ct = cos(twist), st = sin(twist);
    transformed.x = px.x * ct - transformed.z * st;
    transformed.z = px.x * st + transformed.z * ct;
    transformed.y = px.y;
    vec2 tp = gyR2(vec2(transformed.x, transformed.y), 0.80, -lean);
    transformed.x = tp.x; transformed.y = tp.y;
  } else if (lb > 5.5) {
    float hFactor = clamp((transformed.y - 0.80) / 0.50, 0.0, 1.0);
    float isHead = step(1.36, transformed.y);
    float tw = twist * mix(hFactor, 0.18, isHead);
    float ct = cos(tw), st = sin(tw);
    float tx = transformed.x * ct - transformed.z * st;
    float tz = transformed.x * st + transformed.z * ct;
    transformed.x = tx; transformed.z = tz;
    vec2 tp = gyR2(vec2(transformed.x, transformed.y), 0.80, -lean);
    transformed.x = tp.x; transformed.y = tp.y;
  }
  transformed.y += bobY;
  vGy = aE.z;
  vGh = 0.;
  if (min(vGk.x, vGk.y) < .003) transformed = vec3(0., -60., 0.);
 }`);
      if (s.fragmentShader.includes('#include <emissivemap_fragment>')) {
        s.fragmentShader = 'uniform float uN;varying float vGy;\n'
          + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vGy*uN*vec3(1.,.6,.26)*(.35+vColor.rgb);');
      }
    };
    m.customProgramCacheKey = () => 'gyWalk2_' + (runMode ? 'R' : 'W') + (isDepth ? 'D' : 'M');
    return m;
  };
  const walkMats = {
    fc: { mat: mkWalkMat(FC.uE, false, 0), depth: mkWalkMat(FC.uE, true, 0) },
    gy: { mat: mkWalkMat(GY.uE, false, 0), depth: mkWalkMat(GY.uE, true, 0) }
  };
  const runMats = {
    fc: { mat: mkWalkMat(FC.uE, false, 1), depth: mkWalkMat(FC.uE, true, 1) },
    gy: { mat: mkWalkMat(GY.uE, false, 1), depth: mkWalkMat(GY.uE, true, 1) }
  };

  /* 支援 aLimb 的 Batch，用於組裝細緻可動人偶 */
  class LimbBatch extends GY.Batch {
    constructor() { super(); this.L = []; this.limb = 0 }
    put(P, col) {
      const k0 = this.p.length / 3;
      super.put(P, col);
      const added = this.p.length / 3 - k0;
      for (let i = 0; i < added; i++) this.L.push(this.limb);
    }
  }
  const geoLimb = fn => {
    const B = new LimbBatch();
    fn(B, (u, y, v) => [u, y, v]);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(B.p, 3));
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(B.n), 3, true));
    g.setAttribute('color', new T.BufferAttribute(new Uint8Array(B.c), 3, true));
    g.setAttribute('aLimb', new T.Float32BufferAttribute(B.L, 1));
    g.setIndex(B.i);
    return g;
  };

  /* ---------- 路徑與防撞幾何工具 ---------- */
  const prepPath = pts => {
    const clean = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      if (Math.hypot(pts[i][0] - clean[clean.length - 1][0], pts[i][2] - clean[clean.length - 1][2]) > .2) clean.push(pts[i]);
    }
    const S = [0];
    for (let i = 1; i < clean.length; i++) {
      S.push(S[i - 1] + Math.hypot(clean[i][0] - clean[i - 1][0], clean[i][2] - clean[i - 1][2]));
    }
    const L = Math.max(.001, S[S.length - 1]);
    return {
      pts: clean, S, L,
      sample(dist, laneOff, dir) {
        const w = dir > 0 ? dist : L - dist;
        const c = Math.max(0, Math.min(L, w));
        let i = 1;
        while (i < clean.length - 1 && S[i] < c) i++;
        const a = clean[i - 1], b = clean[i], seg = Math.max(1e-4, S[i] - S[i - 1]), u = (c - S[i - 1]) / seg;
        let dx = (b[0] - a[0]) / seg, dz = (b[2] - a[2]) / seg;
        const dl = Math.hypot(dx, dz) || 1;
        dx = dx / dl * dir; dz = dz / dl * dir;
        // 右側法向量 (-dz, +dx) 已隨行進方向 dir 翻轉，因此 laneOff > 0 恆代表行進方向右側
        const x = a[0] + (b[0] - a[0]) * u - dz * laneOff;
        const y = a[1] + (b[1] - a[1]) * u;
        const z = a[2] + (b[2] - a[2]) * u + dx * laneOff;
        return [x, y, z, dx, dz];
      }
    };
  };

  const inPoly = (x, z, poly) => {
    let q = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) q = !q;
    }
    return q;
  };
  const segDist2 = (x, z, ax, az, bx, bz) => {
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
    return (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2;
  };

  /* 收集台北城所有現代建物輪廓（FC 區域座標），用於裁切路線與自動防撞 */
  const bPolys = [];
  if (typeof CITYFC !== 'undefined' && CITYFC.N) {
    for (const q of CITYFC.N.concat(typeof FCNORTH !== 'undefined' && FCNORTH.N ? FCNORTH.N : [])) {
      if ((q[0] || 0) < 3) continue;
      const p = [];
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let i = 1; i + 1 < q.length; i += 2) {
        const px = q[i] / 2, pz = q[i + 1] / 2;
        p.push([px, pz]);
        if (px < x0) x0 = px; if (px > x1) x1 = px;
        if (pz < z0) z0 = pz; if (pz > z1) z1 = pz;
      }
      if (p.length >= 3) bPolys.push({ p, x0, x1, z0, z1 });
    }
  }
  const ownRects = (FC.OWN || []).map(o => ({ x0: o[2] - FC.OX, x1: o[0] - FC.OX, z0: o[3] - FC.OZ, z1: o[1] - FC.OZ }));
  const hitBld = (x, z, margin = 1.2) => {
    for (let i = 0; i < ownRects.length; i++) {
      const r = ownRects[i];
      if (x >= r.x0 - margin && x <= r.x1 + margin && z >= r.z0 - margin && z <= r.z1 + margin) return true;
    }
    const m2 = margin * margin;
    for (let i = 0; i < bPolys.length; i++) {
      const b = bPolys[i];
      if (x < b.x0 - margin || x > b.x1 + margin || z < b.z0 - margin || z > b.z1 + margin) continue;
      if (inPoly(x, z, b.p)) return true;
      for (let j = 0; j < b.p.length; j++) {
        const a = b.p[j], c = b.p[(j + 1) % b.p.length];
        if (segDist2(x, z, a[0], a[1], c[0], c[1]) < m2) return true;
      }
    }
    return false;
  };
  const gateCircles = FC.GATES.filter(g => !g.gone).map(g => {
    const p = FC.w(g.u, 0, g.v);
    const rad = g.face === 1 ? 40 : g.face === 2 && g.k === 'grand' ? 33 : g.face === 0 ? 27 : 25;
    return [p[0], p[2], rad];
  });
  const hitGate = (x, z, pad = 0) => gateCircles.some(([gx, gz, gr]) => Math.hypot(x - gx, z - gz) < gr + pad);
  const clipClean = (pts, isBad, minLen = 30, step = 4) => {
    const out = [];
    let cur = [];
    const flush = () => {
      if (cur.length >= 2) {
        const p = prepPath(cur);
        if (p.L >= minLen) out.push(p);
      }
      cur = [];
    };
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const n = Math.max(1, Math.ceil(len / step));
      for (let s = 0; s < n; s++) {
        const t = s / n;
        const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t;
        if (isBad(x, z)) flush(); else cur.push([x, y, z]);
      }
    }
    const last = pts[pts.length - 1];
    if (last && !isBad(last[0], last[2])) cur.push(last);
    flush();
    return out;
  };

  /* ---------- 細緻化人物幾何模型 ---------- */
  const wheel = (Q, f, u, v, y, rad, th, col) => {
    const n = 10, hv = th / 2;
    for (let i = 0; i < n; i++) {
      const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832;
      const p0 = [u + Math.cos(a0) * rad, y + Math.sin(a0) * rad];
      const p1 = [u + Math.cos(a1) * rad, y + Math.sin(a1) * rad];
      Q.quad(f(p0[0], p0[1], v - hv), f(p1[0], p1[1], v - hv), f(p1[0], p1[1], v + hv), f(p0[0], p0[1], v + hv), col);
      Q.tri(f(u, y, v - hv), f(p1[0], p1[1], v - hv), f(p0[0], p0[1], v - hv), col);
      Q.tri(f(u, y, v + hv), f(p0[0], p0[1], v + hv), f(p1[0], p1[1], v + hv), col);
    }
  };
  const setLimb = (Q, v) => { if ('limb' in Q) Q.limb = v };

  /* 細緻人偶：圓潤八角頭、髮型／帽款、頸部、微收肩軀幹、腰帶、雙臂（袖＋前臂＋手）、雙腿（大腿＋小腿＋鞋）、配件 */
  const person = (Q, f, u, v, opt = {}) => {
    const bodyCol = opt.body || C('#344c63');
    const pantCol = opt.pant || C('#2a2e36');
    const hatCol = opt.hat || null;
    const hairCol = opt.hair || C('#1e1c1a');
    const skin = opt.skin || C('#e4c29e');
    const shoeCol = opt.shoe || C('#22201e');
    const beltCol = opt.belt || C('#3b2f26');
    const robe = !!opt.robe;
    const hatWide = opt.hatWide || 0;
    const anim = opt.anim !== false;

    const shorts = !!opt.shorts;
    const shinCol = shorts ? skin : pantCol;
    const thighCol = robe ? bodyCol : pantCol;
    const jCap = (x, z, y, r0, col) => Q.cyl(f, x, z, y - r0 * .75, r0 * .95, r0 * .95, r0 * 1.5, col, 6);

    // 雙腿（aLimb: ±1 大腿, ±2 小腿, ±3 腳掌；左 + / 右 -）
    for (const [sv, sgn] of [[-.10, 1], [.10, -1]]) {
      setLimb(Q, anim ? sgn * 3 : 0);
      Q.box(f, u + .04, v + sv, 0, .24, .11, .08, shoeCol);           // 鞋底與鞋頭
      jCap(u, v + sv, .08, .058, shinCol);                            // 踝關節
      setLimb(Q, anim ? sgn * 2 : 0);
      Q.cyl(f, u, v + sv, .08, .056, .068, .34, shinCol, 6);          // 小腿
      jCap(u, v + sv, .42, .071, shorts ? skin : pantCol);            // 膝關節補圓
      setLimb(Q, anim ? sgn * 1 : 0);
      Q.cyl(f, u, v + sv, .42, .072, .084, .38, thighCol, 6);         // 大腿
      jCap(u, v + sv, .80, .080, thighCol);                           // 髖關節補圓
    }

    // 骨盆與腰帶（aLimb: 0）
    setLimb(Q, 0);
    if (robe) Q.cyl(f, u, v, .50, .22, .19, .30, bodyCol, 8);          // 長衫／洋裝下擺
    Q.box(f, u, v, .78, .22, .36, .08, beltCol);                       // 腰帶

    // 上半身、胸背、頸肩、頭帽與後背包（aLimb: 6，隨步行／跑步前傾並反向微扭）
    setLimb(Q, anim ? 6 : 0);
    Q.cyl(f, u, v, .86, .165, .205, .44, bodyCol, 8);                  // 胸背上衣
    Q.box(f, u, v, 1.24, .20, .42, .11, bodyCol);                      // 肩線
    Q.cyl(f, u, v, 1.34, .058, .054, .09, skin, 6);                    // 頸部
    // 圓潤八角頭部
    Q.cyl(f, u, v, 1.42, .085, .115, .09, skin, 8);
    Q.cyl(f, u, v, 1.51, .115, .112, .11, skin, 8);
    Q.cyl(f, u, v, 1.62, .112, .075, .06, skin, 8);
    // 髮型或帽子
    if (hatWide > 0) {
      Q.cyl(f, u, v, 1.62, hatWide, .06, .18, hatCol || C('#cca95e'), 8);
    } else if (opt.hatType === 'cap') {
      Q.cyl(f, u, v, 1.60, .122, .105, .08, hatCol || C('#2a3a4a'), 8);
      Q.box(f, u + .11, v, 1.60, .14, .16, .03, hatCol || C('#2a3a4a'));
    } else if (opt.hatType === 'fedora') {
      Q.cyl(f, u, v, 1.60, .20, .20, .025, hatCol || C('#4a3c32'), 10);
      Q.cyl(f, u, v, 1.62, .118, .10, .10, hatCol || C('#4a3c32'), 8);
      Q.cyl(f, u, v, 1.625, .12, .12, .025, C('#1f1c1a'), 8);
    } else if (opt.hatType === 'long') {
      Q.cyl(f, u, v, 1.56, .124, .09, .14, hairCol, 8);
      Q.box(f, u - .10, v, 1.40, .08, .20, .24, hairCol);
    } else if (opt.hatType === 'braid') {
      Q.cyl(f, u, v, 1.61, .118, .085, .08, hatCol || C('#222428'), 8);
      Q.box(f, u - .11, v, 1.18, .045, .05, .42, hairCol);             // 清代辮髮
    } else {
      Q.cyl(f, u, v, 1.59, .120, .085, .10, hatCol || hairCol, 8);
    }
    if (opt.bag === 'pack') {
      Q.box(f, u - .18, v, .92, .14, .28, .36, opt.bagCol || C('#3d4c5c'));
    } else if (opt.bag === 'brief') {
      setLimb(Q, anim ? -5 : 0);
      Q.box(f, u + .02, v + .28, .66, .32, .08, .24, opt.bagCol || C('#5c3e2b'));
      setLimb(Q, anim ? 6 : 0);
    }

    // 雙臂（aLimb: ±4 上臂, ±5 前臂與手；左 + / 右 -）
    for (const [sv, sgn] of [[-.25, 1], [.25, -1]]) {
      const ax = opt.armFwd ? u + .18 : u;
      setLimb(Q, anim ? sgn * 4 : 0);
      jCap(ax, v + sv, 1.29, .063, bodyCol);                          // 肩關節補圓
      Q.cyl(f, ax, v + sv, 1.04, .052, .062, .26, bodyCol, 6);        // 上臂衣袖
      jCap(ax, v + sv, 1.04, .052, shorts ? skin : bodyCol);          // 肘關節補圓
      setLimb(Q, anim ? sgn * 5 : 0);
      Q.cyl(f, ax, v + sv, .84, .042, .050, .20, skin, 6);            // 前臂
      Q.box(f, ax, v + sv, .77, .07, .06, .08, skin);                 // 手掌
    }
    setLimb(Q, 0);
  };

  /* ---------- 各年代細緻人物與交通工具 ---------- */
  // 清代
  const qPed = geoLimb((Q, f) => person(Q, f, 0, 0, { body: C('#334d68'), pant: C('#232830'), hatType: 'braid', robe: true }));
  const qPed2 = geoLimb((Q, f) => person(Q, f, 0, 0, { body: C('#735a46'), pant: C('#2d2925'), hatType: 'braid', hat: C('#3e332a'), robe: true }));
  const qCarry = geoLimb((Q, f) => {
    const BAM = C('#b89352'), BSK = C('#8a653d');
    person(Q, f, 0, 0, { body: C('#7b5f42'), pant: C('#332c26'), hat: C('#cca95e'), hatWide: .42, anim: true });
    setLimb(Q, 6);
    Q.box(f, 0, 0, 1.32, 1.9, .07, .07, BAM);
    for (const u of [-.86, .86]) {
      Q.box(f, u, 0, .74, .04, .04, .58, BAM);
      Q.cyl(f, u, 0, .38, .21, .31, .36, BSK, 7);
    }
    setLimb(Q, 0);
  });
  const qGuard = geoLimb((Q, f) => {
    person(Q, f, 0, 0, { body: C('#9e3428'), pant: C('#26282e'), hat: C('#c4a04c'), hatWide: .34, robe: true });
    setLimb(Q, -5);
    Q.box(f, .18, .26, .20, .05, .05, 2.05, C('#6d5036'));
    Q.box(f, .18, .26, 2.25, .08, .04, .34, C('#c8cfd4'));
    setLimb(Q, 0);
  });
  const qSedan = GY.geo((Q, f) => {
    const BAM = C('#b89352'), CAB = C('#2b4662'), GOLD = C('#d4a94c'), RF = C('#23272c');
    person(Q, f, 1.48, 0, { body: C('#8c3329'), pant: C('#27292e'), hat: C('#cca95e'), hatWide: .36, anim: false });
    person(Q, f, -1.48, 0, { body: C('#8c3329'), pant: C('#27292e'), hat: C('#cca95e'), hatWide: .36, anim: false });
    for (const v of [-.42, .42]) Q.box(f, 0, v, .92, 3.6, .08, .09, BAM);
    Q.box(f, 0, 0, .52, 1.38, .92, .44, CAB);
    Q.box(f, 0, 0, .96, 1.32, .88, 1.05, CAB);
    Q.box(f, 0, 0, 1.98, 1.48, 1.04, .18, RF);
    Q.box(f, 0, 0, 2.16, 1.05, .74, .22, RF);
    Q.box(f, 0, 0, 2.38, .18, .18, .18, GOLD);
    for (const s of [-1, 1]) Q.box(f, 0, s * .46, 1.42, .56, .04, .44, GOLD);
  });
  const qOx = GY.geo((Q, f) => {
    const OX = C('#5a524b'), OX2 = C('#453e38'), WD = C('#8c6844'), WH = C('#4a3728'), SACK = C('#d6c6a4'), CRATE = C('#9c7348');
    Q.box(f, 1.25, 0, .62, 1.45, .72, .78, OX);
    Q.box(f, 2.02, 0, .98, .58, .48, .48, OX2);
    for (const v of [-.26, .26]) Q.box(f, 2.16, v, 1.46, .08, .18, .22, C('#dfd5be'));
    for (const u of [.72, 1.78]) for (const v of [-.24, .24]) Q.box(f, u, v, 0, .18, .18, .64, OX2);
    for (const v of [-.42, .42]) Q.box(f, .45, v, .78, 1.65, .09, .09, WD);
    Q.box(f, -.72, 0, .58, 1.95, 1.22, .16, WD);
    for (const v of [-.56, .56]) Q.box(f, -.72, v, .74, 1.85, .1, .34, WD);
    wheel(Q, f, -.75, -.68, .6, .6, .14, WH);
    wheel(Q, f, -.75, .68, .6, .6, .14, WH);
    Q.box(f, -.45, -.16, .74, .88, .54, .46, SACK);
    Q.box(f, -.45, .24, .74, .82, .42, .38, SACK);
    Q.box(f, -1.16, 0, .74, .68, .86, .64, CRATE);
  });

  // 日治時期
  const jPed = geoLimb((Q, f) => person(Q, f, 0, 0, { body: C('#3f4b5a'), pant: C('#2a2e35'), hatType: 'fedora', hat: C('#5c4c3f'), bag: 'brief' }));
  const jPed2 = geoLimb((Q, f) => person(Q, f, 0, 0, { body: C('#c7b49e'), pant: C('#4a433d'), hatType: 'long', robe: true, belt: C('#8f342d') }));
  const jRick = GY.geo((Q, f) => {
    const DK = C('#252930'), PASS = C('#dfd7c6');
    person(Q, f, 1.12, 0, { body: C('#2f3844'), pant: C('#22262c'), hat: C('#e2cc8e'), hatWide: .30, anim: false });
    for (const v of [-.38, .38]) Q.box(f, .35, v, .86, 1.85, .07, .07, DK);
    Q.box(f, -.52, 0, .56, 1.05, .92, .46, DK);
    Q.box(f, -.72, 0, 1.02, .62, .92, .86, DK);
    Q.box(f, -.58, 0, 1.82, .96, .98, .22, DK);
    Q.box(f, -.42, 0, 1.02, .36, .52, .68, PASS);
    wheel(Q, f, -.55, -.56, .54, .54, .09, DK);
    wheel(Q, f, -.55, .56, .54, .54, .09, DK);
  });
  const jBike = GY.geo((Q, f) => {
    const FR = C('#2e343c'), TI = C('#1c1e22');
    wheel(Q, f, .62, 0, .35, .35, .06, TI);
    wheel(Q, f, -.62, 0, .35, .35, .06, TI);
    Q.box(f, 0, 0, .74, 1.15, .06, .08, FR);
    Q.box(f, .52, 0, .74, .08, .08, .5, FR);
    Q.box(f, .52, 0, 1.18, .08, .58, .06, FR);
    person(Q, f, -.12, 0, { body: C('#c8d2dc'), pant: C('#2d333b'), hatType: 'fedora', hat: C('#d8c492'), anim: false, armFwd: true });
  });
  const jCar = GY.geo((Q, f) => {
    const BD = C('#242b33'), GL = C('#8ba2b0'), TI = C('#17191c'), HL = C('#ffeec4');
    Q.box(f, 0, 0, .42, 3.85, 1.56, .68, BD);
    Q.box(f, -.25, 0, 1.1, 2.05, 1.48, .72, BD);
    Q.box(f, -.25, 0, 1.18, 1.9, 1.52, .52, GL);
    for (const u of [1.22, -1.25]) for (const v of [-.78, .78]) wheel(Q, f, u, v, .38, .38, .18, TI);
    for (const v of [-.52, .52]) Q.box(f, 1.94, v, .78, .08, .24, .22, HL);
  });

  // 現代行人（三種穿搭變化：西裝通勤／休閒背包／長髮洋裝）與車輛
  const mPed = geoLimb((Q, f) => person(Q, f, 0, 0, { body: C('#2d4d6e'), pant: C('#22262e'), bag: 'brief' }));
  const mPed2 = geoLimb((Q, f) => person(Q, f, 0, 0, { body: C('#c86848'), pant: C('#333e4c'), hatType: 'long', robe: true, belt: C('#4a3428') }));
  const mPed3 = geoLimb((Q, f) => person(Q, f, 0, 0, { body: C('#e0dbd0'), pant: C('#3b4652'), hatType: 'cap', hat: C('#3a4a5e'), bag: 'pack', bagCol: C('#2d3740') }));
  // 現代慢跑者（運動背心／短褲／跑鞋）
  const mRun1 = geoLimb((Q, f) => person(Q, f, 0, 0, { body: C('#e05a3a'), pant: C('#232a33'), shoe: C('#f0f2f4'), belt: C('#232a33'), hatType: 'cap', hat: C('#e8ecee'), shorts: true }));
  const mRun2 = geoLimb((Q, f) => person(Q, f, 0, 0, { body: C('#2ea89c'), pant: C('#242930'), shoe: C('#f4d23c'), belt: C('#242930'), hatType: 'long', shorts: true }));
  const mCar = GY.geo((Q, f) => {
    const BD = C('#dfe3e6'), GL = C('#273642'), TI = C('#181a1d'), HL = C('#fff5d6'), TL = C('#d93025');
    Q.box(f, 0, 0, .36, 4.3, 1.72, .64, BD);
    Q.box(f, -.2, 0, 1.0, 2.25, 1.52, .54, BD);
    Q.box(f, -.2, 0, 1.04, 2.1, 1.56, .42, GL);
    for (const u of [1.35, -1.35]) for (const v of [-.84, .84]) wheel(Q, f, u, v, .34, .34, .2, TI);
    for (const v of [-.58, .58]) { Q.box(f, 2.16, v, .58, .08, .3, .16, HL); Q.box(f, -2.16, v, .6, .08, .3, .16, TL) }
  });
  const mCar2 = GY.geo((Q, f) => {
    const BD = C('#d49e2a'), GL = C('#22303a'), TI = C('#181a1d'), HL = C('#fff5d6'), TL = C('#d93025');
    Q.box(f, 0, 0, .36, 4.2, 1.7, .64, BD);
    Q.box(f, -.18, 0, 1.0, 2.2, 1.5, .54, BD);
    Q.box(f, -.18, 0, 1.04, 2.05, 1.54, .42, GL);
    Q.box(f, -.1, 0, 1.54, .45, .36, .16, C('#f5e4b0'));
    for (const u of [1.32, -1.32]) for (const v of [-.83, .83]) wheel(Q, f, u, v, .34, .34, .2, TI);
    for (const v of [-.56, .56]) { Q.box(f, 2.11, v, .58, .08, .3, .16, HL); Q.box(f, -2.11, v, .6, .08, .3, .16, TL) }
  });
  const mBus = GY.geo((Q, f) => {
    const BD = C('#35679e'), WH = C('#ecebe4'), GL = C('#21303d'), TI = C('#16181a'), HL = C('#fff5d6'), TL = C('#d93025');
    Q.box(f, 0, 0, .48, 10.6, 2.42, 1.15, BD);
    Q.box(f, 0, 0, 1.63, 10.6, 2.42, 1.35, WH);
    Q.box(f, .06, 0, 1.85, 10.1, 2.46, .78, GL);
    for (const u of [3.4, -3.2]) for (const v of [-1.18, 1.18]) wheel(Q, f, u, v, .48, .48, .28, TI);
    for (const v of [-.84, .84]) { Q.box(f, 5.32, v, .9, .08, .34, .2, HL); Q.box(f, -5.32, v, .9, .08, .34, .2, TL) }
  });
  const mScoot = GY.geo((Q, f) => {
    const BD = C('#3d4854'), TI = C('#181a1d');
    wheel(Q, f, .65, 0, .28, .28, .12, TI);
    wheel(Q, f, -.62, 0, .28, .28, .12, TI);
    Q.box(f, -.1, 0, .38, 1.25, .44, .42, BD);
    Q.box(f, .52, 0, .62, .22, .48, .58, BD);
    person(Q, f, -.18, 0, { body: C('#4a5c72'), pant: C('#252a32'), hat: C('#333840'), anim: false, armFwd: true });
  });

  // 護城河運石舢舨與竹篷小舢舨
  const hull = (Q, f, L, w, h, c) => {
    const DK = C('#5d432c');
    const st = [[-.5, .45, 1.3], [-.34, .88, 1.0], [0, 1.0, .82], [.34, .86, 1.0], [.5, .3, 1.25]];
    const q = st.map(([u, k, y]) => [
      f(u * L * .86, 0, -k * w * .34),
      f(u * L, y * h, -k * w / 2),
      f(u * L, y * h, k * w / 2),
      f(u * L * .86, 0, k * w * .34)
    ]);
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[i + 1];
      Q.quad(a[0], b[0], b[1], a[1], c);
      Q.quad(a[3], b[3], b[2], a[2], c);
      Q.quad([a[1][0], a[1][1] - h * .28, a[1][2]], [b[1][0], b[1][1] - h * .28, b[1][2]], [b[2][0], b[2][1] - h * .28, b[2][2]], [a[2][0], a[2][1] - h * .28, a[2][2]], DK);
    }
    for (const a of [q[0], q[4]]) Q.quad(a[0], a[1], a[2], a[3], c);
  };
  const mStoneBoat = GY.geo((Q, f) => {
    hull(Q, f, 6.4, 1.85, .64, C('#78563a'));
    const S1 = C('#8e8a82'), S2 = C('#7b7770'), S3 = C('#a19c91');
    Q.box(f, .2, -.34, .28, 1.05, .56, .42, S1);
    Q.box(f, .25, .32, .28, .98, .56, .42, S2);
    Q.box(f, -.75, -.3, .28, .85, .56, .42, S3);
    Q.box(f, -.7, .32, .28, .9, .54, .4, S1);
    Q.box(f, .1, 0, .7, .92, .62, .38, S2);
    Q.box(f, -.62, 0, .7, .74, .58, .36, S3);
    person(Q, f, -2.0, 0, { body: C('#6f5846'), pant: C('#2e2b28'), hat: C('#cca95e'), hatWide: .38, anim: false });
    Q.box(f, -1.7, .38, .35, 1.85, .06, .06, C('#b89352'));
  });
  const mSampan = GY.geo((Q, f) => {
    hull(Q, f, 5.6, 1.65, .58, C('#7c5b3f'));
    for (let i = 0; i < 4; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 4, b = a + Math.PI / 4;
      Q.quad(f(-.9, .45 + Math.cos(a) * .9, Math.sin(a) * .76), f(.9, .45 + Math.cos(a) * .9, Math.sin(a) * .76), f(.9, .45 + Math.cos(b) * .9, Math.sin(b) * .76), f(-.9, .45 + Math.cos(b) * .9, Math.sin(b) * .76), C('#a89062'));
    }
    person(Q, f, -1.75, 0, { body: C('#344c63'), pant: C('#282e36'), hat: C('#cca95e'), hatWide: .36, anim: false });
  });

  /* ---------- 建立防撞群組（同車道等速＋均勻間距＋正値靠右偏移） ---------- */
  const groups = [];
  const o = new T.Object3D();
  const makeGroup = (name, geo, items, sets, y0, y1, isGy, bob = 0, pingPong = false, isWalk = false) => {
    if (!items.length) return;
    const meshes = GY.inst(geo, items, sets);
    if (isWalk) {
      const bank = isWalk === 2 ? runMats : walkMats;
      const wm = isGy ? bank.gy : bank.fc;
      for (const m of meshes) { m.material = wm.mat; m.customDepthMaterial = wm.depth; m.frustumCulled = false }
    } else {
      for (const m of meshes) m.frustumCulled = false;
    }
    groups.push({ name, items, meshes, y0, y1, isGy, bob, pingPong, isWalk });
  };

  /* 均勻排布：依路徑分配，同條路徑、同方向、同車道共用完全相同的車速與安全間距，零追撞零對撞 */
  const spawn = (paths, count, E, speedBase, laneAbs, oneWay = false, minGap = 9) => {
    const valid = paths.filter(Boolean);
    if (!valid.length || !count) return [];
    const buckets = new Map();
    const out = [];
    for (let i = 0; i < count; i++) {
      const pi = i % valid.length;
      const p = valid[pi];
      const dir = oneWay ? 1 : (Math.floor(i / valid.length) & 1 ? -1 : 1);
      const lane = Math.abs(laneAbs); // 恆 >= 0：台灣靠右行駛，永不迎面對撞
      const key = pi + ':' + dir;
      if (!buckets.has(key)) buckets.set(key, { p, dir, lane, list: [] });
      buckets.get(key).list.push(i);
    }
    for (const bk of buckets.values()) {
      const { p, dir, lane, list } = bk;
      const cap = Math.max(1, Math.floor(p.L / Math.max(4, minGap)));
      const useN = Math.min(list.length, cap);
      const step = p.L / useN;
      const v = speedBase * (0.94 + r() * 0.12); // 同車道同速度，絕不互相超車穿模
      for (let k = 0; k < useN; k++) {
        out.push({
          p, dir, lane,
          off: (k + 0.15 + r() * 0.25) * step % p.L,
          v,
          ph: r() * 6.2832,
          x: 0, z: 0, s: 1, E
        });
      }
    }
    return out;
  };
  const stPts = (names, y, toArr = FC.ST) => names.map(n => {
    const s = toArr.find(q => q[0] === n);
    if (!s) return null;
    const pts = [];
    for (let i = 2; i + 1 < s.length; i += 2) pts.push([s[i], y, s[i + 1]]);
    return prepPath(pts);
  }).filter(Boolean);

  /* ========== 台北城路線（FC 區域座標） ========== */
  const fcSets = [FC.root, FC.today];

  // 清代城門拱洞與甕城石橋（1882–1903）：官轎／牛車正右 0.65m、行人靠兩側 1.15m
  const gatePaths = FC.GATES.map(g => {
    const s0 = FC.side(g.face), t = FC.gt(g);
    const local = g.bar
      ? [[0, .16, -55], [0, .18, 0], [0, .18, 6], [0, .18, 11.5], [2.5, .18, 13.7], [6, .18, 14], [15, .18, 14], [19.5, .16, 14.3], [22, .16, 16.5], [23, .16, 20], [23, .15, 25.6], [23, .52, 28.2], [23, .52, 40.8], [23, .15, 43.4], [23, .15, 115]]
      : [[0, .16, -55], [0, .18, 0], [0, .16, 25.6], [0, .52, 28.2], [0, .52, 40.8], [0, .15, 43.4], [0, .15, 115]];
    return prepPath(local.map(([u, y, v]) => s0(t + u, y, v)));
  });
  const wallGuardPaths = [];
  for (let s = 0; s < 4; s++) {
    const f = FC.side(s), L = s % 2 ? FC.HV : FC.HU;
    wallGuardPaths.push(prepPath([f(-L * .75, 4.82, 0), f(-L * .28, 4.82, 0)]));
    wallGuardPaths.push(prepPath([f(L * .28, 4.82, 0), f(L * .75, 4.82, 0)]));
  }
  const fcInnerQing = stPts(['西門街', '北門街', '府前街', '府後街', '府直街', '東門街', '南門街'], .17);
  const fcQingAll = [...gatePaths, ...fcInnerQing];

  // 日治三線路（1896–1948）：切開四座現存城門，每段退讓 >= 32m，車道與綠園人行道分離
  const threeLinesVeh = [], threeLinesPed = [];
  for (let s = 0; s < 4; s++) {
    const f = FC.side(s), L = s % 2 ? FC.HV : FC.HU;
    const raw = [f(-L + 16, .26, 6), f(L - 16, .26, 6)];
    const segs = clipClean(raw, (x, z) => hitGate(x, z, -2), 45, 5);
    threeLinesVeh.push(...segs);
    const rawPed = [f(-L + 16, .30, 12.2), f(L - 16, .30, 12.2)];
    threeLinesPed.push(...clipClean(rawPed, (x, z) => hitGate(x, z, 2), 45, 5));
  }
  const fcInnerJP = stPts(['西門街', '北門街', '府前街', '府後街', '文武廟街'], .24);
  const fcJPVeh = [...threeLinesVeh, ...fcInnerJP];
  const fcJPPed = [...threeLinesPed, ...fcInnerJP];

  // 現代台北城（1948–2036）：直接取自 data/cityfc.js 真實繪製道路中心線，自動避開城門與建物
  const rdPts = (idx, y) => {
    const e = typeof CITYFC !== 'undefined' && CITYFC.E ? CITYFC.E[idx] : null;
    if (!e) return null;
    const out = [];
    for (let i = 2; i + 1 < e.length; i += 2) out.push([e[i] / 2, y, e[i + 1] / 2]);
    return out;
  };
  // 驗證 CITYFC.E 對應索引（按 road name 動態尋找，避免資料微調錯位）
  const findRoads = (name, minPts = 2) => {
    if (typeof CITYFC === 'undefined' || !CITYFC.E) return [];
    return CITYFC.E.filter(e => e[0] === name && (e.length - 2) / 2 >= minPts).map(e => {
      const pts = [];
      for (let i = 2; i + 1 < e.length; i += 2) pts.push([e[i] / 2, .40, e[i + 1] / 2]);
      return { w: e[1], pts };
    });
  };
  const clipRoad = (rObj, isBad, minLen = 40) => rObj ? clipClean(rObj.pts, isBad, minLen, 4) : [];

  // 挑選不重複的單向雙車道幹道（中華路一段、忠孝西路一段、中山南路、仁愛路一段）
  const modOneWayCar = [], modOneWayBus = [], modOneWayScoot = [], modSidewalkPed = [];
  const addOneWay = (rObj, wantDirSign) => {
    if (!rObj || rObj.pts.length < 2) return;
    const p0 = rObj.pts[0], p1 = rObj.pts[rObj.pts.length - 1];
    const segs = clipRoad(rObj, (x, z) => hitGate(x, z, 0) || hitBld(x, z, 1.5), 55);
    for (const seg of segs) {
      modOneWayCar.push(seg);
      modOneWayBus.push(seg);
      modOneWayScoot.push(seg);
    }
    // 右側人行道偏移：沿道路外側檢查不撞建物、不落在城門圓環內
    const swOff = Math.min(11.5, Math.max(7.2, rObj.w * .26));
    const swPts = rObj.pts.map((pt, i) => {
      const a = rObj.pts[Math.max(0, i - 1)], b = rObj.pts[Math.min(rObj.pts.length - 1, i + 1)];
      const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1;
      return [pt[0] - dz / l * swOff, .44, pt[2] + dx / l * swOff];
    });
    modSidewalkPed.push(...clipClean(swPts, (x, z) => hitGate(x, z, 2) || hitBld(x, z, 1.1), 40, 4));
    void p0; void p1; void wantDirSign;
  };

  // 從 CITYFC.E 選出各方向代表道路
  const zhonghua = findRoads('中華路一段', 6);
  for (const rObj of zhonghua) {
    const a = rObj.pts[0], b = rObj.pts[rObj.pts.length - 1];
    if (b[2] - a[2] > 200) { addOneWay(rObj, 1); break }
  }
  for (const rObj of zhonghua) {
    const a = rObj.pts[0], b = rObj.pts[rObj.pts.length - 1];
    if (a[2] - b[2] > 200) { addOneWay(rObj, -1); break }
  }
  const zhongxiao = findRoads('忠孝西路一段', 6);
  for (const rObj of zhongxiao) {
    const a = rObj.pts[0], b = rObj.pts[rObj.pts.length - 1];
    if (b[0] - a[0] > 200) { addOneWay(rObj, 1); break }
  }
  for (const rObj of zhongxiao) {
    const a = rObj.pts[0], b = rObj.pts[rObj.pts.length - 1];
    if (a[0] - b[0] > 200) { addOneWay(rObj, -1); break }
  }
  const zhongshan = findRoads('中山南路', 5);
  for (const rObj of zhongshan) {
    const a = rObj.pts[0], b = rObj.pts[rObj.pts.length - 1];
    if (b[2] - a[2] > 200 && a[2] < 0) { addOneWay(rObj, 1); break }
  }
  for (const rObj of zhongshan) {
    const a = rObj.pts[0], b = rObj.pts[rObj.pts.length - 1];
    if (a[2] - b[2] > 200 && a[2] > 100) { addOneWay(rObj, -1); break }
  }

  // 雙向市區幹道（公園路、館前路、襄陽路、凱達格蘭大道）：正值靠右偏移、嚴格在柏油路寬內
  const modTwoWayCar = [], modTwoWayScoot = [];
  for (const [nm, minP] of [['公園路', 6], ['館前路', 2], ['襄陽路', 2], ['凱達格蘭大道', 3]]) {
    const found = findRoads(nm, minP);
    if (!found.length) continue;
    // 取最長的一條避免重複重疊
    const best = found.sort((a, b) => b.pts.length - a.pts.length)[0];
    const segs = clipRoad(best, (x, z) => hitGate(x, z, 0) || hitBld(x, z, 1.5), 45);
    modTwoWayCar.push(...segs);
    modTwoWayScoot.push(...segs);
    // 兩側人行道
    for (const sgn of [1, -1]) {
      const swOff = Math.max(best.w / 2 + .8, 6.2) * sgn;
      const swPts = best.pts.map((pt, i) => {
        const a = best.pts[Math.max(0, i - 1)], b = best.pts[Math.min(best.pts.length - 1, i + 1)];
        const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1;
        return [pt[0] - dz / l * swOff, .44, pt[2] + dx / l * swOff];
      });
      modSidewalkPed.push(...clipClean(swPts, (x, z) => hitGate(x, z, 2) || hitBld(x, z, 1.1), 40, 4));
    }
  }

  // 北門高架橋車流（1978.8–2016.08）：沿高架橋面順向雙向分道
  const overpassPts = FC.path([[-720, -850, 9.7], [-561, -805, 9.5], [-440, -778, 8.1], [-330, -757, 7.7], [-250, -741, 7.7], [-195, -733, 7.7], [-145, -713, 7.7], [-88, -686, 7.5], [-20, -663, 6.1], [60, -640, 3.1], [120, -624, .7]], 16).map(p => [p[0], p[2], p[1]]);
  const overpassPath = [prepPath(overpassPts)];

  // 北門廣場平坦花崗岩步道路線（2017.65 起，避開承恩門本體、城牆石基與三座草丘）
  const gN = FC.GATES[0], sN = FC.side(gN.face), tN = FC.gt(gN);
  const plazaPaths = [
    prepPath([[-16, .48, -14.8], [13, .48, -14.8]].map(([u, y, v]) => sN(tN + u, y, v))),
    prepPath([[-14, .48, -10.2], [11, .48, -10.2]].map(([u, y, v]) => sN(tN + u, y, v))),
    prepPath([[-8, .48, 10.6], [11, .48, 10.6]].map(([u, y, v]) => sN(tN + u, y, v))),
    prepPath([[-7.5, .48, 7.6], [10, .48, 7.6]].map(([u, y, v]) => sN(tN + u, y, v)))
  ];

  // 1. 清代台北城（1882–1903）：細緻可動行人＋不對撞城門人車
  makeGroup('fc-q-ped1', qPed, spawn(fcQingAll, 24, FE(1882, 1903), 1.45, 1.15, false, 6), fcSets, 1882, 1903, false, 0, false, 1);
  makeGroup('fc-q-ped2', qPed2, spawn(fcQingAll, 20, FE(1882, 1903), 1.38, 1.35, false, 6), fcSets, 1882, 1903, false, 0, false, 1);
  makeGroup('fc-q-carry', qCarry, spawn(gatePaths, 12, FE(1882, 1903), 1.32, 1.25, false, 9), fcSets, 1882, 1903, false, 0, false, 1);
  makeGroup('fc-q-sedan', qSedan, spawn(gatePaths, 8, FE(1883, 1903), 2.3, .72, false, 18), fcSets, 1883, 1903, false, .04);
  makeGroup('fc-q-ox', qOx, spawn(gatePaths, 8, FE(1883, 1903), 1.85, .82, false, 20), fcSets, 1883, 1903, false, 0);
  makeGroup('fc-q-guard', qGuard, spawn(wallGuardPaths, 16, FE(1884, 1901), 1.0, 0, false, 20), fcSets, 1884, 1901, false, 0, false, 1);

  // 護城河與西北角引水道：避開 5 座石橋與沒入淡水河斜坡，正值水線偏移雙向不對撞
  const mPt = (s, t) => { const p = FC.side(s)(t, .08, 34.5); return [p[0], .08, p[2]] };
  const rawIntake = FC.MOAT_INTAKE || [];
  const intakePts = rawIntake.slice(1, Math.floor(rawIntake.length * .80)).map(([x, z]) => [x, .08, z]).reverse();
  const moatPaths = [
    prepPath([...intakePts, mPt(0, -543), mPt(0, -400)]),
    prepPath([mPt(0, -320), mPt(0, 543), mPt(1, -657), mPt(1, 115)]),
    prepPath([mPt(1, 192), mPt(1, 657), mPt(2, -543), mPt(2, -395)]),
    prepPath([mPt(2, -345), mPt(2, 335)]),
    prepPath([mPt(3, -30), mPt(3, 657), ...intakePts.slice().reverse()])
  ];
  makeGroup('fc-q-stoneboat', mStoneBoat, spawn(moatPaths, 14, FE(1882, 1885.5), 1.9, 1.8, false, 24), fcSets, 1881.5, 1886, false, .04, true);
  makeGroup('fc-q-sampan', mSampan, spawn(moatPaths, 12, FE(1884, 1902.5), 1.8, 1.7, false, 26), fcSets, 1883.5, 1903, false, .04, true);

  // 2. 日治台北城（1896–1948）：三線路切開城門，車走車道、人走人行道
  makeGroup('fc-j-ped', jPed, spawn(fcJPPed, 26, FE(1896, 1948), 1.48, 0, false, 9), fcSets, 1896, 1948, false, 0, false, 1);
  makeGroup('fc-j-ped2', jPed2, spawn(fcJPPed, 18, FE(1896, 1948), 1.38, .45, false, 11), fcSets, 1896, 1948, false, 0, false, 1);
  makeGroup('fc-j-rick', jRick, spawn(fcJPVeh, 16, FE(1898, 1946), 3.6, 1.9, false, 22), fcSets, 1898, 1946, false, .03);
  makeGroup('fc-j-bike', jBike, spawn(fcJPVeh, 16, FE(1910, 1966), 4.9, 3.0, false, 18), fcSets, 1910, 1966, false, 0);
  makeGroup('fc-j-car', jCar, spawn(threeLinesVeh, 14, FE(1922, 1956), 7.6, 1.6, false, 28), fcSets, 1922, 1956, false, 0);
  makeGroup('fc-j-bus', mBus, spawn(threeLinesVeh, 8, FE(1928, 1956), 6.4, 3.4, false, 36), fcSets, 1928, 1956, false, 0);

  // 3. 戰後與現代台北城（1948–2036）：真實馬路分道＋避開建物人行道
  makeGroup('fc-m-ped1', mPed, spawn(modSidewalkPed, 24, FE(1948, null), 1.46, 0, false, 8), fcSets, 1948, 2040, false, 0, false, 1);
  makeGroup('fc-m-ped3', mPed3, spawn(modSidewalkPed, 20, FE(1975, null), 1.56, .65, false, 9), fcSets, 1975, 2040, false, 0, false, 1);
  makeGroup('fc-m-ped2', mPed2, spawn(plazaPaths, 14, FE(2017.6, null), 1.25, .6, false, 6), fcSets, 2017, 2040, false, 0, false, 1);
  makeGroup('fc-m-run1', mRun1, spawn(modSidewalkPed, 12, FE(1985, null), 3.2, .35, false, 14), fcSets, 1985, 2040, false, 0, false, 2);
  makeGroup('fc-m-run2', mRun2, spawn(plazaPaths, 8, FE(2017.6, null), 3.0, .25, false, 10), fcSets, 2017, 2040, false, 0, false, 2);
  // 單向多車道幹道（汽車內線 0m、公車中線 +3.4m、機車慢車道 +6.4m）
  makeGroup('fc-m-car-ow', mCar, spawn(modOneWayCar, 26, FE(1956, null), 10.8, 0, true, 24), fcSets, 1956, 2040, false, 0);
  makeGroup('fc-m-bus-ow', mBus, spawn(modOneWayBus, 12, FE(1955, null), 8.2, 3.4, true, 38), fcSets, 1955, 2040, false, 0);
  makeGroup('fc-m-scoot-ow', mScoot, spawn(modOneWayScoot, 22, FE(1968, null), 9.6, 6.2, true, 16), fcSets, 1968, 2040, false, 0);
  // 雙向幹道（汽車靠右 +2.2m、機車靠右 +4.8m，絕不對撞）
  makeGroup('fc-m-car-tw', mCar2, spawn(modTwoWayCar, 16, FE(1958, null), 9.2, 2.2, false, 24), fcSets, 1958, 2040, false, 0);
  makeGroup('fc-m-scoot-tw', mScoot, spawn(modTwoWayScoot, 16, FE(1968, null), 8.8, 4.8, false, 18), fcSets, 1968, 2040, false, 0);
  // 北門高架橋（1978.8–2016.08）：靠右分道，汽車 +2.8m、公車 +6.2m
  makeGroup('fc-ov-car', mCar, spawn(overpassPath, 16, FE(1978.8, 2016.08), 13.0, 2.8, false, 24), fcSets, 1978, 2016.2, false, 0);
  makeGroup('fc-ov-bus', mBus, spawn(overpassPath, 6, FE(1978.8, 2016.08), 10.6, 6.2, false, 36), fcSets, 1978, 2016.2, false, 0);

  // 城門圓環連續逆時針車流（台灣靠右行駛：東門、南門、小南門 1966 起；北門 1978.8–2016.08 拆高架橋前）
  const ringLoop = (cx, cz, rx, rz, y, rot = 0, seg = 48) => {
    const c = Math.cos(rot), s = Math.sin(rot), pts = [];
    for (let i = 0; i <= seg; i++) {
      // 在 (x 東, z 南) 座標系下，遞減角度為逆時針行駛
      const a = -i / seg * Math.PI * 2;
      const u = Math.cos(a) * rx, v = Math.sin(a) * rz;
      pts.push([cx + u * c - v * s, y, cz + u * s + v * c]);
    }
    return prepPath(pts);
  };
  {
    const gE = FC.GATES[1], pE = FC.w(gE.u, 0, gE.v);
    const eInner = [ringLoop(pE[0], pE[2], 28.2, 28.2, .42, 0, 56)];
    const eOuter = [ringLoop(pE[0], pE[2], 34.8, 34.8, .42, 0, 64)];
    const eScoot = [ringLoop(pE[0], pE[2], 37.3, 37.3, .42, 0, 64)];
    makeGroup('fc-re-car1', mCar, spawn(eInner, 6, FE(1966, null), 7.6, 0, true, 18), fcSets, 1966, 2040, false, 0);
    makeGroup('fc-re-car2', mCar2, spawn(eOuter, 6, FE(1966, null), 8.2, 0, true, 20), fcSets, 1966, 2040, false, 0);
    makeGroup('fc-re-bus', mBus, spawn(eOuter, 2, FE(1966, null), 6.8, 0, true, 48), fcSets, 1966, 2040, false, 0);
    makeGroup('fc-re-scoot', mScoot, spawn(eScoot, 6, FE(1968, null), 8.0, 0, true, 16), fcSets, 1968, 2040, false, 0);
  }
  {
    const gS = FC.GATES[2], pS = FC.w(gS.u, 0, gS.v);
    const sInner = [ringLoop(pS[0], pS[2], 23.2, 23.2, .42, 0, 48)];
    const sOuter = [ringLoop(pS[0], pS[2], 28.6, 28.6, .42, 0, 52)];
    const sScoot = [ringLoop(pS[0], pS[2], 30.8, 30.8, .42, 0, 56)];
    makeGroup('fc-rs-car1', mCar, spawn(sInner, 4, FE(1966, null), 7.2, 0, true, 18), fcSets, 1966, 2040, false, 0);
    makeGroup('fc-rs-car2', mCar2, spawn(sOuter, 5, FE(1966, null), 7.8, 0, true, 18), fcSets, 1966, 2040, false, 0);
    makeGroup('fc-rs-scoot', mScoot, spawn(sScoot, 5, FE(1968, null), 7.6, 0, true, 16), fcSets, 1968, 2040, false, 0);
  }
  {
    const gX = FC.GATES[3], pX = FC.w(gX.u, 0, gX.v);
    const xCar = [ringLoop(pX[0], pX[2], 22.2, 14.0, .42, FC.A, 48)];
    const xScoot = [ringLoop(pX[0], pX[2], 24.2, 15.6, .42, FC.A, 48)];
    makeGroup('fc-rx-car', mCar, spawn(xCar, 4, FE(1966, null), 6.8, 0, true, 18), fcSets, 1966, 2040, false, 0);
    makeGroup('fc-rx-scoot', mScoot, spawn(xScoot, 4, FE(1968, null), 7.0, 0, true, 16), fcSets, 1968, 2040, false, 0);
  }
  {
    const gB = FC.GATES[0], pB = FC.w(gB.u, 0, gB.v);
    const bCar = [ringLoop(pB[0], pB[2] + 1, 18.8, 18.8, .30, 0, 40)];
    const bScoot = [ringLoop(pB[0], pB[2] + 1, 21.8, 21.8, .30, 0, 44)];
    makeGroup('fc-rb-car', mCar2, spawn(bCar, 4, FE(1978.8, 2016.08), 6.6, 0, true, 18), fcSets, 1978.5, 2016.2, false, 0);
    makeGroup('fc-rb-scoot', mScoot, spawn(bScoot, 4, FE(1978.8, 2016.08), 6.9, 0, true, 16), fcSets, 1978.5, 2016.2, false, 0);
  }

  /* ========== 貴陽街／艋舺路線（GY 區域座標）：止於 x=242 不撞祖師廟，嚴格分道 ========== */
  const gySets = [GY.root, GY.today];
  const gyOldPts = [];
  for (let x = -206; x <= 238; x += 14) gyOldPts.push([x, .14, GY.zo(x)]);
  const gyNewPts = [];
  for (let x = -196; x <= 240; x += 14) gyNewPts.push([x, .14, GY.zc(x)]);
  const gyXiyuan = prepPath([[0, .14, -40], [0, .14, 290]]);
  const gyOldPaths = [prepPath(gyOldPts), gyXiyuan];
  const gyNewPaths = [prepPath(gyNewPts), gyXiyuan];

  // 清代番薯市街（1720–1908）
  makeGroup('gy-q-ped', qPed, spawn(gyOldPaths, 18, GE(1720, 1908), 1.45, 1.55, false, 7), gySets, 1715, 1909, true, 0, false, 1);
  makeGroup('gy-q-carry', qCarry, spawn(gyOldPaths, 12, GE(1720, 1908), 1.32, 1.30, false, 10), gySets, 1715, 1909, true, 0, false, 1);
  makeGroup('gy-q-sedan', qSedan, spawn([gyOldPaths[0]], 4, GE(1750, 1908), 2.2, .62, false, 24), gySets, 1745, 1909, true, .04);
  makeGroup('gy-q-ox', qOx, spawn([gyOldPaths[0]], 4, GE(1740, 1908), 1.8, .66, false, 28), gySets, 1735, 1909, true, 0);

  // 日治歡慈市街（1908–1948）
  makeGroup('gy-j-ped', jPed, spawn(gyNewPaths, 16, GE(1908, 1948), 1.45, 4.1, false, 8), gySets, 1907, 1949, true, 0, false, 1);
  makeGroup('gy-j-rick', jRick, spawn(gyNewPaths, 8, GE(1908, 1946), 3.6, 1.8, false, 22), gySets, 1907, 1947, true, .03);
  makeGroup('gy-j-bike', jBike, spawn(gyNewPaths, 8, GE(1912, 1966), 4.8, 2.8, false, 18), gySets, 1911, 1967, true, 0);
  makeGroup('gy-j-car', jCar, spawn([gyNewPaths[0]], 4, GE(1924, 1956), 6.8, 1.5, false, 28), gySets, 1923, 1957, true, 0);

  // 戰後與現代貴陽街（1948–2036）
  makeGroup('gy-m-ped', mPed2, spawn(gyNewPaths, 16, GE(1948, null), 1.42, 4.9, false, 8), gySets, 1947, 2040, true, 0, false, 1);
  makeGroup('gy-m-run', mRun1, spawn(gyNewPaths, 6, GE(1985, null), 3.1, 4.2, false, 16), gySets, 1985, 2040, true, 0, false, 2);
  makeGroup('gy-m-car', mCar, spawn(gyNewPaths, 8, GE(1956, 2025), 8.2, 1.8, false, 24), [GY.root], 1955, 2026, true, 0);
  makeGroup('gy-m-scoot', mScoot, spawn(gyNewPaths, 10, GE(1968, 2025), 9.0, 3.3, false, 18), [GY.root], 1967, 2026, true, 0);
  // 今天的貴陽街二段是單行道，只往東（Sean 2027/1/1；哪一年改的沒查，較早年代先不動）；西園路維持雙向
  makeGroup('gy-n-car', mCar, spawn([gyNewPaths[0]], 5, GE(2025, null), 8.2, 1.8, true, 24), gySets, 2024, 2040, true, 0);
  makeGroup('gy-n-scoot', mScoot, spawn([gyNewPaths[0]], 6, GE(2025, null), 9.0, 3.3, true, 18), gySets, 2024, 2040, true, 0);
  makeGroup('gy-n-car2', mCar, spawn([gyXiyuan], 4, GE(2025, null), 8.2, 1.8, false, 24), gySets, 2024, 2040, true, 0);
  makeGroup('gy-n-scoot2', mScoot, spawn([gyXiyuan], 5, GE(2025, null), 9.0, 3.3, false, 18), gySets, 2024, 2040, true, 0);

  /* ---------- 串接每格更新 ---------- */
  FC.lifeStats = groups.map(g => ({ name: g.name, count: g.items.length, y0: g.y0, y1: g.y1 }));
  FC.lifeGroups = groups; // 供驗證腳本執行幾何防撞稽核
  const prevTick = FC.tick;
  FC.tick = t => {
    if (prevTick) prevTick(t);
    uWalkT.value = t;
    const yFc = FC.year(FC.uE.value), yGy = GY.year(GY.uE.value);
    for (const grp of groups) {
      const y = grp.isGy ? yGy : yFc;
      if (y < grp.y0 - 2 || y > grp.y1 + 2) continue;
      const its = grp.items, bob = grp.bob, pp = grp.pingPong;
      for (let k = 0; k < its.length; k++) {
        const it = its[k], p = it.p;
        let d, dir;
        if (pp) {
          const cyc = ((it.off + t * it.v) % (p.L * 2) + p.L * 2) % (p.L * 2);
          const fwd = cyc < p.L;
          d = fwd ? cyc : p.L * 2 - cyc;
          dir = fwd ? it.dir : -it.dir;
        } else {
          d = (it.off + t * it.v) % p.L;
          dir = it.dir;
        }
        const [x, py, z, dx, dz] = p.sample(d, it.lane, dir);
        const by = bob ? (pp ? Math.sin(t * 2.2 + it.ph) * bob : Math.abs(Math.sin(t * 5.2 + it.ph)) * bob) : 0;
        o.position.set(x, py + by, z);
        o.rotation.set(0, -Math.atan2(dz, dx), 0);
        o.scale.set(1, 1, 1);
        o.updateMatrix();
        for (const m of grp.meshes) m.setMatrixAt(k, o.matrix);
      }
      for (const m of grp.meshes) m.instanceMatrix.needsUpdate = true;
    }
  };
  FC.KIT = { person, geoLimb, walkMats, runMats, prepPath };   /* js/timeline-evt.js 的進城隊伍用同一套人偶 */
  FC.tick(0);
};
