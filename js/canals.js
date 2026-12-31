/* ---------- 雙北歷史灌溉水圳 3D 著色器模組 ----------
   高空自適應加粗＋流動水光＋開鑿延伸與加蓋消退動畫；保留 logdepthbuf 片段以遵循全頁防閃爍規則。
   尾端（mouth）照河岸切齊：歷史場景依當年的陸地、河床高與水位，今天的疊圖依今天的水面，河岸變了出口就跟著移。
   histMesh 直接掛在 GY.H（原點與主場景一致），nowMesh 直接掛在主場景 S，各用一份幾何（切齊的岸線不同）。 */
const CANAL = (() => {
  let histMesh = null, nowMesh = null, uHist = null, uNow = null, mainGhost = false;

  const VS = `#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec3 aNorm;
attribute vec4 aProg;   /* 全長比例、弧長、這裡挖到的年份、通水年 */
attribute vec4 aClose;
attribute vec2 aSd;
attribute vec3 aB0;
attribute vec3 aB1;
uniform float uGhost;
uniform float uA;
uniform float uB;
uniform float uL;
varying vec2 vCut;
varying vec4 vProg;
varying vec4 vClose;
varying float vSide;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  float camDist = length(cameraPosition - wp.xyz);
  float adapt = mix(1.0, 3.8, smoothstep(250.0, 2200.0, camDist));
  float ghostBoost = mix(1.0, 1.25, uGhost);
  float halfW = aClose.z * adapt * ghostBoost;
  vec3 pos = position;
  /* 離岸的距離（陸地為正）、河床比水面高多少：中線和最寬處各有一份，依目前的寬度內插，斜的河岸才切得齊 */
  float wk = clamp(halfW / (aClose.z * 4.75), 0.0, 1.0);
  vec3 bed = mix(aB0, aB1, wk);
  float bedY = mix(mix(bed.x, bed.y, uA), bed.z, uB);
  vCut = vec2(mix(aSd.x, aSd.y, wk), bedY - uL);
  pos.y += clamp(max(bedY, uL), -2.5, 0.0) * smoothstep(0.0, 14.0, -vCut.x);
  pos.x += aNorm.x * aNorm.y * halfW;
  pos.z += aNorm.z * aNorm.y * halfW;
  vProg = aProg;
  vClose = aClose;
  vSide = aNorm.y;
  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <logdepthbuf_vertex>
}`;

  const FS = `#include <common>
#include <logdepthbuf_pars_fragment>
uniform float uYear;
uniform float uTime;
uniform float uGhost;
uniform float uNight;
uniform float uOpacity;
varying vec4 vProg;
varying vec4 vClose;
varying float vSide;
varying vec2 vCut;
void main() {
  #include <logdepthbuf_fragment>
  if (vCut.x < 0.0 && vCut.y < 0.0) discard;
  float dist01 = vProg.x;
  float arc = vProg.y;
  float digY = vProg.z;
  float openE = vProg.w;
  float closeS = vClose.x;
  float closeE = vClose.y;
  float tier = vClose.w;
  float edge = abs(vSide);

  if (uGhost > 0.5) {
    float dash = smoothstep(0.28, 0.42, fract(arc / 54.0 - uTime * 0.18));
    float core = 1.0 - smoothstep(0.45, 0.96, edge);
    float ga = core * dash * (tier < 1.5 ? 0.72 : 0.52) * uOpacity;
    if (ga < 0.02) discard;
    vec3 gc = mix(vec3(0.22, 0.70, 0.98), vec3(0.66, 0.92, 1.0), 1.0 - edge);
    gl_FragColor = vec4(gc, ga);
    return;
  }

  if (uYear <= digY) discard;
  /* 完工那年放水，約一年內從上游流到尾端 */
  float wetP = smoothstep(dist01 - 0.06, dist01 + 0.02, (uYear - openE) * 1.1);

  float closeP = clamp((uYear - closeS) / max(1.0, closeE - closeS), 0.0, 1.0);
  if (closeP >= 0.995) discard;

  float widthKeep = mix(1.0, 0.58, smoothstep(0.0, 0.6, closeP));
  float e = edge / widthKeep;
  if (e > 1.05) discard;

  float dashFade = mix(1.0, smoothstep(0.32, 0.48, fract(arc / 42.0)), smoothstep(0.15, 0.58, closeP));
  float closeAlpha = 1.0 - smoothstep(0.55, 1.0, closeP);
  float frontGlow = wetP * (1.0 - wetP) * 4.0;

  float bankMix = smoothstep(0.68, 0.84, e);
  float outerFade = 1.0 - smoothstep(0.84, 1.04, e);

  float w1 = 0.5 + 0.5 * sin(arc * 0.075 - uTime * 2.5);
  float w2 = 0.5 + 0.5 * sin(arc * 0.16 - uTime * 4.1 + vSide * 2.2);
  float flow = w1 * 0.65 + w2 * 0.35;

  vec3 waterDay = mix(vec3(0.07, 0.36, 0.56), vec3(0.24, 0.72, 0.90), flow * 0.75 + (1.0 - e) * 0.25);
  vec3 waterCulv = mix(vec3(0.12, 0.24, 0.34), vec3(0.26, 0.44, 0.56), flow * 0.45);
  vec3 waterCol = mix(waterDay, waterCulv, smoothstep(0.0, 0.55, closeP));
  waterCol += vec3(0.35, 0.88, 1.0) * (frontGlow * 0.65 + uNight * 0.14);
  if (uNight > 0.01) waterCol = mix(waterCol, vec3(0.12, 0.34, 0.52) + vec3(0.10, 0.24, 0.36) * flow, uNight * 0.55);

  /* 還沒通水：挖開的乾土溝 */
  vec3 dryCol = mix(vec3(0.34, 0.24, 0.14), vec3(0.45, 0.33, 0.20), smoothstep(0.1, 0.8, e)) * mix(1.0, 0.45, uNight);
  waterCol = mix(dryCol, waterCol, wetP);

  vec3 bankCol = mix(vec3(0.30, 0.38, 0.20), vec3(0.20, 0.24, 0.16), uNight * 0.6);
  vec3 col = mix(waterCol, bankCol, bankMix);
  float alpha = outerFade * dashFade * closeAlpha * uOpacity * mix(0.92, 0.76, bankMix);
  if (alpha < 0.02) discard;
  gl_FragColor = vec4(col, alpha);
}`;

  /* 點到多邊形邊線的距離；ring 是 [x,z,x,z…] */
  const edgeD = (r, x, z, d) => { for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const ax = r[j], az = r[j + 1], dx = r[i] - ax, dz = r[i + 1] - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - ax - k * dx, z - az - k * dz)) } return d };
  const inR = (f, x, z) => { let q = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if (f[i + 1] > z !== f[j + 1] > z && x < (f[j] - f[i]) * (z - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) q = !q; return q };
  /* 離水邊多遠（陸地為正，最多算到 ±200 m）。今天的水面切成 600 m 一格，接縫不是岸，所以只用「附近有沒有水」來找 */
  const sdLand = (x, z) => { let d = 200; for (const g of QINGLAND) for (const r of g) d = edgeD(r, x, z, d); return GY.onLand(x, z) ? d : -d };
  let WN = null;
  const wetNow = (x, z) => { WN = WN || CITYFAR.W.map(p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const f = p[0]; for (let i = 0; i < f.length; i += 2) { a = Math.min(a, f[i]); c = Math.max(c, f[i]); b = Math.min(b, f[i + 1]); d = Math.max(d, f[i + 1]) } return [a, b, c, d, p] }); return WN.some(([a, b, c, d, p]) => x >= a && x <= c && z >= b && z <= d && p.reduce((s, r) => s !== inR(r, x, z), false)) };

  /* hist：歷史場景用當年的岸線與河床；否則用今天的水面 */
  function buildGeo(hist) {
    if (typeof CANALS === 'undefined' || !Array.isArray(CANALS)) return null;
    const pos = [], norm = [], prog = [], close = [], idx = [], sd = [], b0 = [], b1 = [], MW = 4.75, DRY = [9, 9, 9];   /* MW＝高空加粗的上限（3.8 × 1.25） */
    let vOff = 0;

    for (const c of CANALS) {
      const worldPts = c.pts.map(([lat, lon]) => {
        const [x, z] = GEO(lat, lon);
        return new T.Vector3(x, 0, z);
      });
      if (worldPts.length < 2) continue;
      const curve = new T.CatmullRomCurve3(worldPts, false, 'centripetal');
      const totalLen = Math.max(1, curve.getLength());
      const segs = Math.max(12, Math.min(240, Math.round(totalLen / 40)));
      /* 出口附近 1.2 公里切細一點，才能對準水邊 */
      const m0 = c.mouth ? Math.max(0, totalLen - 1200) : totalLen, us = [];
      for (let i = 0, n = Math.max(4, Math.round(segs * m0 / totalLen)); i <= n; i++) us.push(m0 / totalLen * i / n);
      if (c.mouth) for (let i = 1, n = Math.round((totalLen - m0) / 8); i <= n; i++) us.push((m0 + (totalLen - m0) * i / n) / totalLen);
      const pts = us.map(u => curve.getPointAt(Math.min(1, u)));
      const stage = c.stage || [[c.open[0], 0], [c.open[1], 1]];
      const digYear = q => { for (let i = 1; i < stage.length; i++) if (q <= stage[i][1]) { const [y0, a] = stage[i - 1], [y1, b] = stage[i]; return y0 + (y1 - y0) * (q - a) / (b - a) } return c.open[1] };
      const cutAt = (x, z, q) => {
        if (!c.mouth || q * totalLen < m0) return [200, DRY];
        if (!hist) return [wetNow(x, z) ? -1 : 1, null];
        const b = GY.bedAt ? GY.bedAt(x - GY.OX, z - GY.OZ) : null;
        return [sdLand(x, z), b || [-9, -9, -9]];
      };
      const lane = [[], [], []];
      const halfW = (c.w || 8) * 0.5;
      let arc = 0;

      for (let i = 0; i < pts.length; i++) {
        if (i > 0) arc += pts[i].distanceTo(pts[i - 1]);
        const p = pts[i];
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        let tx = b.x - a.x, tz = b.z - a.z;
        const tl = Math.hypot(tx, tz) || 1;
        tx /= tl; tz /= tl;
        const nx = -tz, nz = tx;
        const dist01 = us[i];
        [-1, 0, 1].forEach((k, j) => lane[j].push(cutAt(p.x + nx * k * halfW * MW, p.z + nz * k * halfW * MW, dist01)));

        for (const sgn of [-1, 1]) {
          pos.push(p.x, 0, p.z);
          norm.push(nx, sgn, nz);
          prog.push(dist01, arc, digYear(dist01), c.open[1]);
          close.push(c.close[0], c.close[1], halfW, c.tier || 1);
        }
        if (i < pts.length - 1) {
          const k = vOff + i * 2;
          idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      /* 切過一次水邊以後就不再回到岸上（對岸不畫）；泥灘上的小水窪不算，一直接到外側的水邊 */
      for (const L of lane) {
        if (!hist) { const f = L.findIndex(q => q[0] < 0); L.forEach((q, i) => { q[0] = f < 0 ? 200 : Math.max(-200, (f - .5 - i) * 8); q[1] = [-9, -9, -9] }) }
        else { let hi = -9; for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if (q[1] === DRY) continue; hi = Math.max(hi, q[1][1]); q[1] = [q[1][0], hi, q[1][2]] } let was = 0; for (const q of L) { if (was) q[0] = Math.min(q[0], -1); if (q[0] < 0) was = 1 } }
      }
      for (let i = 0; i < pts.length; i++) for (const j of [0, 2]) { sd.push(lane[1][i][0], lane[j][i][0]); b0.push(...lane[1][i][1]); b1.push(...lane[j][i][1]) }
      vOff += pts.length * 2;
    }

    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aNorm', new T.Float32BufferAttribute(norm, 3));
    geo.setAttribute('aProg', new T.Float32BufferAttribute(prog, 4));
    geo.setAttribute('aClose', new T.Float32BufferAttribute(close, 4));
    geo.setAttribute('aSd', new T.Float32BufferAttribute(sd, 2));
    geo.setAttribute('aB0', new T.Float32BufferAttribute(b0, 3));
    geo.setAttribute('aB1', new T.Float32BufferAttribute(b1, 3));
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    return geo;
  }

  function makeMat(river) {
    const uniforms = {
      uYear: { value: 1884 },
      uTime: { value: 0 },
      uGhost: { value: 0 },
      uNight: { value: 0 },
      uOpacity: { value: 1 },
      uA: river ? river.uA : { value: 0 },
      uB: river ? river.uB : { value: 0 },
      uL: river ? river.uL : { value: 0 }
    };
    const mat = new T.ShaderMaterial({
      uniforms, vertexShader: VS, fragmentShader: FS,
      transparent: true, depthWrite: false, side: T.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
    });
    return { mat, uniforms };
  }

  function initHist() {
    if (histMesh || typeof GY === 'undefined' || !GY.H) return histMesh;
    const g = buildGeo(true); if (!g) return null;
    const { mat, uniforms } = makeMat(GY.RU);
    uHist = uniforms;
    histMesh = new T.Mesh(g, mat);
    histMesh.position.y = 0.62;   /* 要高過東區、信義區農田（js/cityxy.js，0.42–0.46），否則水圳會斷斷續續 */
    histMesh.renderOrder = 2;
    histMesh.frustumCulled = false;
    histMesh.visible = false;
    histMesh.__yr = 1;
    GY.H.add(histMesh);
    return histMesh;
  }

  function initNow() {
    if (nowMesh || typeof S === 'undefined') return nowMesh;
    const g = buildGeo(false); if (!g) return null;
    const { mat, uniforms } = makeMat();
    uNow = uniforms;
    nowMesh = new T.Mesh(g, mat);
    nowMesh.position.y = 0.95;
    nowMesh.renderOrder = 2;
    nowMesh.frustumCulled = false;
    nowMesh.visible = false;
    nowMesh.__yr = 1;
    S.add(nowMesh);
    return nowMesh;
  }

  function update({ year = 2026, t = 0, showHist = false, showNow = false, ghost = false, night = false } = {}) {
    if (histMesh && uHist) {
      histMesh.visible = !!showHist;
      uHist.uYear.value = year;
      uHist.uTime.value = t;
      uHist.uGhost.value = ghost ? 1 : 0;
      uHist.uNight.value = night ? 1 : 0;
      uHist.uOpacity.value = 1;
    }
    if (nowMesh && uNow) {
      nowMesh.visible = !!showNow;
      uNow.uYear.value = year;
      uNow.uTime.value = t;
      uNow.uGhost.value = ghost ? 1 : 0;
      uNow.uNight.value = night ? 1 : 0;
      uNow.uOpacity.value = 1;
    }
  }

  function labelDefs() {
    if (typeof CANALS === 'undefined' || !Array.isArray(CANALS)) return [];
    const seen = new Set();
    return CANALS.filter(c => {
      if (c.tier !== 1) return false;
      const base = c.name.replace(/（.*$/, '');
      if (seen.has(base)) return false;
      seen.add(base);
      return true;
    }).map(c => {
      const mid = c.labelAt || c.pts[Math.floor(c.pts.length / 2)];
      const [x, z] = GEO(mid[0], mid[1]);
      const base = c.name.replace(/（.*$/, '');
      return {
        id: c.id,
        text: `${base}（${c.open[1]}–${c.close[1]}）`,
        x, y: 12, z,
        openYr: c.open[0],
        closeYr: c.close[1]
      };
    });
  }

  function setMainGhost(on) {
    mainGhost = !!on;
    if (mainGhost && !nowMesh) initNow();
    if (nowMesh && uNow) {
      nowMesh.visible = mainGhost;
      uNow.uGhost.value = 1;
      uNow.uOpacity.value = 1;
    }
    return mainGhost;
  }

  function toggleMainGhost() { return setMainGhost(!mainGhost) }

  function tickMain(t, isNight) {
    if (!mainGhost || !nowMesh || !uNow) return;
    nowMesh.visible = true;
    uNow.uTime.value = t;
    uNow.uGhost.value = 1;
    uNow.uNight.value = isNight ? 1 : 0;
  }

  return {
    initHist, initNow, update, labelDefs,
    setMainGhost, toggleMainGhost, tickMain,
    get mainGhost() { return mainGhost },
    get ready() { return !!(histMesh || nowMesh) }
  };
})();
