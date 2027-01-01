/* ---------- 空拍機的擋牆（Sean 2026/12/31 選「平常擋住，選項可開穿牆」） ----------
   不用每棟房子的外框去算：從空拍機往移動的方向另外畫一張很小的深度圖，畫面上看得到的面才會擋。
   所以歷史場景裡還沒蓋、正在蓋的房子不會擋，開口和門洞飛得過去；樹、橋、車也會擋。
   碰到面只去掉「往牆裡走」的那一份速度，剩下的照走，會貼著牆滑過去。平常半徑 0.35 公尺，進入狹窄空間自動縮到 0.16 公尺 */
const DWALL = (() => {
  const N = 40, HALF = Math.tan(62.5 * Math.PI / 180), RAD = .35, MIN_RAD = .16, ok = R.capabilities.isWebGL2;
  let rad = RAD;
  const eye = new T.PerspectiveCamera(125, 1, .12, 40), dir = new T.Vector3(), d = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), up = new T.Vector3(), at = new T.Vector3(), from = new T.Vector3();
  let rt = null, out = null, qs, qc, mat, px, W, P, C = [], t0 = -1e9, gap = 120, has = false, sc0 = null;
  function init() {
    const o = { minFilter: T.NearestFilter, magFilter: T.NearestFilter, stencilBuffer: false };
    rt = new T.WebGLRenderTarget(N, N, o); rt.depthTexture = new T.DepthTexture(N, N, T.UnsignedIntType); out = new T.WebGLRenderTarget(N, N, { ...o, depthBuffer: false });
    mat = new T.ShaderMaterial({ uniforms: { t: { value: rt.depthTexture } }, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: 'uniform highp sampler2D t;varying vec2 u;void main(){float d=min(texture2D(t,u).r,.999999)*255.;float a=floor(d);d=(d-a)*255.;float b=floor(d);gl_FragColor=vec4(a/255.,b/255.,floor((d-b)*255.+.5)/255.,1.);}' });
    qs = new T.Scene(); qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); const m = new T.Mesh(new T.PlaneGeometry(2, 2), mat); m.frustumCulled = false; qs.add(m);
    px = new Uint8Array(N * N * 4); W = new Float32Array(N * N); P = new Float32Array(N * N * 3)
  }
  /* 從 p 往 dir 看一次，整理成一群「面上的點＋朝外的方向」 */
  function probe(sc, p, sp) {
    const a = performance.now(); if (!rt) init(); eye.far = Math.min(90, Math.max(20, sp * .6 + 10)); eye.updateProjectionMatrix(); eye.position.copy(p); up.set(0, 1, 0); if (Math.abs(dir.y) > .9) up.set(1, 0, 0); eye.up.copy(up); eye.lookAt(at.copy(p).add(dir)); eye.updateMatrixWorld();
    const bg = sc.background, sm = R.shadowMap.needsUpdate, au = R.shadowMap.autoUpdate, r0 = R.getRenderTarget(), ac = R.autoClear;
    sc.background = null; R.shadowMap.autoUpdate = R.shadowMap.needsUpdate = false; R.autoClear = true;
    try { R.setRenderTarget(rt); R.clear(); R.render(sc, eye); R.setRenderTarget(out); R.render(qs, qc); R.readRenderTargetPixels(out, 0, 0, N, N, px) }
    finally { R.setRenderTarget(r0); sc.background = bg; R.shadowMap.needsUpdate = sm; R.shadowMap.autoUpdate = au; R.autoClear = ac }
    eye.matrixWorld.extractBasis(X, Y, Z); const L = Math.log2(eye.far + 1);
    for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) {
      const z = (px[k * 4] + px[k * 4 + 1] / 255 + px[k * 4 + 2] / 65025) / 255, w0 = z > .9995 ? 0 : 2 ** (z * L) - 1, w = w0 < .13 ? 0 : w0,   /* 比鏡頭最近距離還近的不是牆，是不寫深度格式的特效 */ x = ((i + .5) / N * 2 - 1) * HALF * w, y = ((j + .5) / N * 2 - 1) * HALF * w; W[k] = w;
      P[k * 3] = p.x + X.x * x + Y.x * y - Z.x * w; P[k * 3 + 1] = p.y + X.y * x + Y.y * y - Z.y * w; P[k * 3 + 2] = p.z + X.z * x + Y.z * y - Z.z * w
    }
    const md = mid(); rad = md < 4 ? Math.max(MIN_RAD, Math.min(RAD, md * .09)) : RAD;
    C = []; const near = (k, a, b, A, B) => { const p1 = A && W[a] ? Math.abs(W[a] - W[k]) : 1e9, p2 = B && W[b] ? Math.abs(W[b] - W[k]) : 1e9; return p1 === 1e9 && p2 === 1e9 ? -1 : p1 < p2 ? a : b };
    for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) {
      if (!W[k]) continue; const g = near(k, k - 1, k + 1, i > 0, i < N - 1), h = near(k, k - N, k + N, j > 0, j < N - 1), x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2]; let nx = p.x - x, ny = p.y - y, nz = p.z - z; const l0 = Math.hypot(nx, ny, nz) || 1;
      if (g >= 0 && h >= 0) { const ax = P[g * 3] - x, ay = P[g * 3 + 1] - y, az = P[g * 3 + 2] - z, bx = P[h * 3] - x, by = P[h * 3 + 1] - y, bz = P[h * 3 + 2] - z, cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, l = Math.hypot(cx, cy, cz); if (l > 1e-9) { const s = cx * nx + cy * ny + cz * nz < 0 ? -1 / l : 1 / l; nx = cx * s; ny = cy * s; nz = cz * s } else { nx /= l0; ny /= l0; nz /= l0 } } else { nx /= l0; ny /= l0; nz /= l0 }
      C.push([x, y, z, nx, ny, nz, rad + Math.min(.08, W[k] * HALF / N)])
    }
    from.copy(p); has = true; sc0 = sc; t0 = performance.now(); gap = Math.min(300, Math.max(100, (t0 - a) * 8))   /* 慢的手機量得疏一點，最多佔一成多的時間 */
  }
  /* 自動飛行（起飛、搜尋）停在樹叢或房子裡時，前後都貼著東西：先放行，出來後再開始擋 */
  let loose = false, t1 = 0; const mid = () => { const a = Array.from(W, w => w || 1e3).sort((a, b) => a - b); return a[a.length >> 1] };
  function stuck(sc, p, sp) { if (performance.now() - t1 < 700 || mid() > 2.5) return; t1 = performance.now(); dir.negate(); probe(sc, p, sp); loose = mid() < 2.5; has = false }
  /* 依牆修正速度 v（直接改），傳回有沒有碰到 */
  function hold(sc, p, v, dt) {
    const sp = v.length(); if (!ok || sp < .05 || dt <= 0) return false; d.copy(v).divideScalar(sp);
    if (!has || sc !== sc0 || d.dot(dir) < .82 || performance.now() - t0 > gap || from.distanceTo(p) > eye.far * .4) { dir.copy(d); probe(sc, p, sp) }
    if (loose) { if (mid() > 4) loose = false; else return false }
    let hit = false; const k = Math.min(1 / dt, 4);
    for (let r = 0; r < 3; r++) {
      let any = false;
      for (const c of C) {
        const n = v.x * c[3] + v.y * c[4] + v.z * c[5]; if (n >= -.01) continue; const x = p.x - c[0], y = p.y - c[1], z = p.z - c[2], s = x * c[3] + y * c[4] + z * c[5]; if (s < 0) continue;
        const m = Math.max(0, s - rad) * k; if (-n <= m) continue; const t = Math.max(0, s - rad) / -n, lx = x + v.x * t, ly = y + v.y * t, lz = z + v.z * t, h = lx * c[3] + ly * c[4] + lz * c[5]; if (lx * lx + ly * ly + lz * lz - h * h > c[6] * c[6]) continue;
        const f = -n - m; v.x += c[3] * f; v.y += c[4] * f; v.z += c[5] * f; any = true; if (s < rad + .25) hit = true
      }
      if (!any) break; if (r === 2) { v.set(0, 0, 0); hit = true }   /* 牆角：修三次還是往牆裡走，就停住 */
    }
    if (hit && v.length() < sp * .1) stuck(sc, p, sp);
    return hit
  }
  return { hold, reset: () => { has = loose = false; rad = RAD; C = [] }, get cloud() { return C }, get radius() { return rad }, get cost() { return gap / 8 } }
})();
