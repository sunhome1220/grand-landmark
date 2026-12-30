/* 時間軸歷史場景的陸地與遠山：貴陽街和台北城共用一片（Sean 2026/12/28：「應該只是不同視角，模型應該同步？」）。
   依據：今天的河道（data/cityfar.js）、遠山＝主頁的實際地形。
   示意：清代河岸線（data/qingland.js；艋舺一帶用今環河南路外緣，其他河段的舊岸線不明，用今天的）、市街土色地面的範圍 */
GY.NOI = 'float gH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float gN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gH(i),gH(i+vec2(1.,0.)),f.x),mix(gH(i+vec2(0.,1.)),gH(i+vec2(1.,1.)),f.x),f.y);}\n';
/* 某點是不是清代的陸地（主頁座標） */
GY.onLand = (() => { const inP = (f, x, z) => { let q = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if (f[i + 1] > z !== f[j + 1] > z && x < (f[j] - f[i]) * (z - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) q = !q; return q }; return (x, z) => QINGLAND.some(g => inP(g[0], x, z) && !g.slice(1).some(h => inP(h, x, z))) })();
GY.land = () => {
  const C = GY.col, OX = GY.OX, OZ = GY.OZ;
  /* 沿格線切開：對數深度在超大三角形上會不準，貼地的路和田會被蓋掉 */
  const P = [], CELL = 250, cut = (p, k, v, s) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], da = (a[k] - v) * s, db = (b[k] - v) * s; if (da >= 0) o.push(a); if (da > 0 && db < 0 || da < 0 && db > 0) { const lo = a[k] < b[k] ? a : b, hi = lo === a ? b : a, t = (v - lo[k]) / (hi[k] - lo[k]), q = [0, 0]; q[k] = v; q[1 - k] = lo[1 - k] + (hi[1 - k] - lo[1 - k]) * t; o.push(q) } } return o };
  const span = (p, k) => { const v = p.map(a => a[k]); return [Math.floor(Math.min(...v) / CELL), Math.ceil(Math.max(...v) / CELL)] };
  for (const g of QINGLAND) {
    const V = q => { const o = []; for (let i = 0; i < q.length; i += 2) o.push(new T.Vector2(q[i], q[i + 1])); return o }, ct = V(g[0]), hs = g.slice(1).map(V); if (T.ShapeUtils.isClockWise(ct)) ct.reverse(); hs.forEach(h => { if (!T.ShapeUtils.isClockWise(h)) h.reverse() }); const al = ct.concat(...hs);
    for (const t of T.ShapeUtils.triangulateShape(ct, hs)) { const p = [t[0], t[2], t[1]].map(i => [al[i].x, al[i].y]), [i0, i1] = span(p, 0); for (let i = i0; i < i1; i++) { const a = cut(cut(p, 0, i * CELL, 1), 0, (i + 1) * CELL, -1); if (a.length < 3) continue; const [j0, j1] = span(a, 1); for (let j = j0; j < j1; j++) { const b = cut(cut(a, 1, j * CELL, 1), 1, (j + 1) * CELL, -1); for (let n = 1; n < b.length - 1; n++) for (const q of [b[0], b[n], b[n + 1]]) P.push(q[0] - OX, 0, q[1] - OZ) } } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(P.length).map((_, i) => i % 3 === 1 ? 127 : 0), 3, true));
  /* 地面顏色：外圍草地與田；艋舺、城內、大稻埕的市街是土色，範圍隨年代擴大（示意）；近代整片變灰 */
  const U = GY.LU = { uS: { value: new T.Color(0xffffff) }, uR: { value: 20 }, uG: { value: C('#8a9f58') }, uC: { value: 0 }, uTn: { value: 0 }, uDd: { value: 0 } }, m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, side: T.DoubleSide }), n = v => v.toFixed(5);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = 'varying vec3 vW;uniform float uR,uC,uTn,uDd;uniform vec3 uG,uS;\n' + GY.NOI + s.fragmentShader.replace('#include <color_fragment>', `vec2 q=vW.xz-vec2(${OX}.,${OZ}.),p=vW.xz-vec2(${FC.OX}.,${FC.OZ}.),w=vec2(p.x*${n(Math.cos(FC.A))}+p.y*${n(Math.sin(FC.A))},-p.x*${n(Math.sin(FC.A))}+p.y*${n(Math.cos(FC.A))});float gn=gN(q*.03)*.65+gN(q*.13)*.35;
 float d1=length(vec2(max(0.,abs(q.x-20.)-205.),q.y)),d2=length(vec2(q.x,max(0.,abs(q.y-165.)-165.))),d3=length((q-vec2(288.,-12.))*vec2(.85,1.45))+(uR<30.?65.-uR*2.:0.);
 vec3 g=mix(uS,uG*(.8+.4*gn),smoothstep(uR*.75,uR*1.15+14.,min(min(d1,d3),d2+(uR<40.?60.-uR*1.5:0.))+(gn-.5)*30.)),ea=vec3(.42,.33,.2)*(.9+.2*gn);
 float tw=(1.-smoothstep(120.,330.,length((p-vec2(-90.,-250.))*vec2(1.,1.15))+(gn-.5)*120.))*uTn,mk=(1.-smoothstep(.85,1.15,length((p-vec2(-640.,-1330.))/vec2(210.,420.))+(gn-.5)*.3))*uDd,ins=step(max(abs(w.x)-${FC.HU.toFixed(1)},abs(w.y)-${FC.HV.toFixed(1)}),0.);
 diffuseColor.rgb=mix(mix(g,ea,max(tw*(.35+.65*ins),mk*.85)),vec3(.40,.39,.36)*(.95+.1*gn),uC);
#include <color_fragment>`) }; m.customProgramCacheKey = () => 'gyland';
  const o = new T.Mesh(g, m); o.receiveShadow = true; GY.root.add(o);
  /* 遠山：主頁的實際地形；城周圍 5 公里內壓平（高程資料把大樓算成小丘） */
  for (const m of S.children) if (m.isMesh && m.geometry.parameters && /Plane/.test(m.geometry.type) && m.geometry.parameters.widthSegments > 60 && m.geometry.parameters.widthSegments !== 80) { const g = m.geometry.clone(), P = g.attributes.position, o = new T.Mesh(g, m.material), v = new T.Vector3(), c = new T.Vector3(FC.OX - OX, 0, FC.OZ - OZ); o.position.copy(m.position).sub(GY.root.position); o.rotation.copy(m.rotation); o.scale.copy(m.scale); o.updateMatrix(); const iv = o.matrix.clone().invert(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrix); const d = Math.hypot(v.x - c.x, v.z - c.z); if (d < 6000) { v.y -= 260 * Math.min(1, (6000 - d) / 1200); v.applyMatrix4(iv); P.setXYZ(i, v.x, v.y, v.z) } } GY.root.add(o) }
};
