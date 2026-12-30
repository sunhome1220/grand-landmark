/* ---------- 雙北歷史灌溉水圳 3D 著色器模組 ----------
   高空自適應加粗＋流動水光＋開鑿延伸與加蓋消退動畫；保留 logdepthbuf 片段以遵循全頁防閃爍規則。
   histMesh 直接掛在 GY.H（原點與主場景一致），nowMesh 直接掛在主場景 S，共用同一份 BufferGeometry。 */
const CANAL = (() => {
  let geo = null, histMesh = null, nowMesh = null, uHist = null, uNow = null, mainGhost = false;

  const VS = `#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec3 aNorm;
attribute vec4 aProg;
attribute vec4 aClose;
uniform float uGhost;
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
void main() {
  #include <logdepthbuf_fragment>
  float dist01 = vProg.x;
  float arc = vProg.y;
  float openS = vProg.z;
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

  float openP = clamp((uYear - openS) / max(1.0, openE - openS), 0.0, 1.0);
  if (openP <= 0.001) discard;
  float grow = smoothstep(dist01 - 0.04, dist01 + 0.01, openP);
  if (grow < 0.01) discard;

  float closeP = clamp((uYear - closeS) / max(1.0, closeE - closeS), 0.0, 1.0);
  if (closeP >= 0.995) discard;

  float widthKeep = mix(1.0, 0.58, smoothstep(0.0, 0.6, closeP));
  float e = edge / widthKeep;
  if (e > 1.05) discard;

  float dashFade = mix(1.0, smoothstep(0.32, 0.48, fract(arc / 42.0)), smoothstep(0.15, 0.58, closeP));
  float closeAlpha = 1.0 - smoothstep(0.55, 1.0, closeP);
  float frontGlow = step(0.01, openP) * step(openP, 0.99) * (1.0 - smoothstep(0.0, 0.045, abs(openP - dist01)));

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

  vec3 bankCol = mix(vec3(0.30, 0.38, 0.20), vec3(0.20, 0.24, 0.16), uNight * 0.6);
  vec3 col = mix(waterCol, bankCol, bankMix);
  float alpha = outerFade * grow * dashFade * closeAlpha * uOpacity * mix(0.92, 0.76, bankMix);
  if (alpha < 0.02) discard;
  gl_FragColor = vec4(col, alpha);
}`;

  function buildGeo() {
    if (geo) return geo;
    if (typeof CANALS === 'undefined' || !Array.isArray(CANALS)) return null;
    const pos = [], norm = [], prog = [], close = [], idx = [];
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
      const pts = curve.getSpacedPoints(segs);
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
        const dist01 = arc / totalLen;

        for (const sgn of [-1, 1]) {
          pos.push(p.x, 0, p.z);
          norm.push(nx, sgn, nz);
          prog.push(dist01, arc, c.open[0], c.open[1]);
          close.push(c.close[0], c.close[1], halfW, c.tier || 1);
        }
        if (i < pts.length - 1) {
          const k = vOff + i * 2;
          idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      vOff += pts.length * 2;
    }

    geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aNorm', new T.Float32BufferAttribute(norm, 3));
    geo.setAttribute('aProg', new T.Float32BufferAttribute(prog, 4));
    geo.setAttribute('aClose', new T.Float32BufferAttribute(close, 4));
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    return geo;
  }

  function makeMat() {
    const uniforms = {
      uYear: { value: 1884 },
      uTime: { value: 0 },
      uGhost: { value: 0 },
      uNight: { value: 0 },
      uOpacity: { value: 1 }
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
    const g = buildGeo(); if (!g) return null;
    const { mat, uniforms } = makeMat();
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
    const g = buildGeo(); if (!g) return null;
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
