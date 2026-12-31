// 標籤顯示鈕、帝景 8、煙火鈕，畫面尺寸與解析度，第一人稱縮放
{ let m = 0; const b = document.getElementById('v-lbl'), names = ['標籤：全部', '標籤：地標', '標籤：關']; b.addEventListener('click', () => { m = (m + 1) % 3; b.textContent = names[m]; hud.classList.toggle('m1', m === 1); hud.classList.toggle('m2', m === 2); b.classList.toggle('on', m > 0) }) }
document.getElementById('v-yb').addEventListener('click', e => { YB.visible = !YB.visible; e.currentTarget.classList.toggle('on', YB.visible) });
{ /* 帝景 8 號三種狀態（Sean 2026/12/23）：solid 完工模擬（大樓＋綠化）／dash 虛線輪廓＋現有房子／old 隱藏，只看現況的舊公寓、華廈。2026/12/23 起管所有規劃中的案，和「興建中・預售」分開 */
  const b = document.getElementById('v-d8'), M8 = { solid: '實體', dash: '虛線', old: '隱藏' }; let m8 = 'solid'; try { if (!SHARE.opened && !localStorage.getItem('qiaolian-planv')) { localStorage.removeItem('qiaolian-d8'); localStorage.setItem('qiaolian-planv', '1') } const v = localStorage.getItem('qiaolian-d8'); if (M8[v]) m8 = v } catch (_) { }
  const ap = () => { const m = m8 === 'solid' && ap.home ? 'dash' : m8; JN.d8.solid.visible = m === 'solid'; JN.d8.dash.visible = m === 'dash'; JN.d8.old.visible = m !== 'solid'; b.textContent = '📐 規劃中：' + M8[m] + (m !== m8 ? '（找我家時）' : ''); b.classList.toggle('on', m !== 'old'); document.body.classList.toggle('nod8', m === 'old'); markShadow(true, false); if (typeof MM !== 'undefined') MM.dirty = true };
  window.setD8 = v => { m8 = v; try { localStorage.setItem('qiaolian-d8', m8) } catch (_) { } ap() };
  b.addEventListener('click', () => setD8({ solid: 'dash', dash: 'old', old: 'solid' }[m8])); JN.d8.apply = ap; ap();
  window.d8Home = v => { if (!!ap.home !== v) { ap.home = v; ap() } }   /* 找我家「看整棟」站在帝景 8 後方，實體會擋住，暫時改虛線 */
}
document.getElementById('v-jn').addEventListener('click', e => { JN.todo.visible = !JN.todo.visible; e.currentTarget.classList.toggle('on', JN.todo.visible); e.currentTarget.textContent = '🏗 興建中・預售：' + (JN.todo.visible ? '顯示' : '隱藏'); document.body.classList.toggle('nojn', !JN.todo.visible); JN.d8.apply() });
fwBtn.addEventListener('click', () => { FW.on = !FW.on; FW.t101 = 0; if (FW.tk) FW.tk.start(); fwBtn.classList.toggle('on', FW.on); if (FW.on && !night) document.getElementById('v-night').click() });
/* 「大稻埕煙火」視角：順便切夜景、放煙火，從第一段開始 */
document.getElementById('v-fwv').addEventListener('click', () => { if (!FW.on) fwBtn.click(); FW.tD = 0 });
document.getElementById('v-tkf').addEventListener('click', () => { if (!FW.on) fwBtn.click(); FW.tk.start() });

S.traverse(o => { [].concat(o.material || []).forEach(m => { if (m.__lin) return; m.__lin = 1; if (m.color) m.color.convertSRGBToLinear(); if (m.emissive) m.emissive.convertSRGBToLinear() }) });
cam.position.set(...V.aerial.p); ctl.target.set(...V.aerial.t);
const MAX_DPR = Math.min(devicePixelRatio || 1, LITE ? 1 : 2); let curDpr = MAX_DPR, emaMs = 16.7, slowAcc = 0, fastAcc = 0, camKey = 0, idleT = 0;
function applyDpr(d) { if (Math.abs(d - R.getPixelRatio()) < 0.01) return; R.setPixelRatio(d); size(); if (typeof MM !== 'undefined') MM.dirty = true }
function size() { const X = typeof TL !== 'undefined' && TL.st.fix; if (X) { const k = Math.max(1, X.pw / TL.st.fr.w); R.setPixelRatio(k); R.setSize(X.pw / k + 1e-6, X.ph / k + 1e-6, false); /* 用畫布對螢幕的倍率，路燈、煙火的光點在 1080 影片裡才會和螢幕上看到的一樣亮 */ cam.aspect = X.pw / X.ph; const fb = cam.aspect < 1 ? 60 : 45; cam.fov = TL.st.fov || (typeof LENS !== 'undefined' ? LENS.fov(cam.aspect, fb) : fb); cam.updateProjectionMatrix(); return }   /* 時間軸錄影模式：畫布等於取景框（js/timeline-rec.js） */
  const w = view.clientWidth, h = view.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = (() => { try { return wantFov() } catch (_) { return w < h ? 62 : 45 } })(); cam.updateProjectionMatrix();   /* 不要先跳回 62° 再慢慢轉回（原本每次調解析度就會一縮一放） */ if (typeof MM !== 'undefined') MM.dirty = true }
const ro = new ResizeObserver(size); ro.observe(view); size();
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
// 第一人稱視角：拖曳方向同 Google 街景（畫面跟著手指走），雙指／滾輪只縮放
const FPM = { on: false };
{
  const pts = new Map(); let d0 = 0, z0 = 1; const el = R.domElement, setZ = z => { cam.zoom = Math.max(.8, Math.min(5, z)); cam.updateProjectionMatrix() };
  el.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = cam.zoom } });
  let mid = null; const midOf = () => { const [a, b] = [...pts.values()]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
  el.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (FPM.on && pts.size === 2 && d0) {
      const [a, b] = [...pts.values()]; setZ(z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / d0);
      /* 改為街景式操作：雙指只縮放，不再平移（避免縮放時人跟著亂跑） */
    }
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) { d0 = 0; mid = null } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', e => { if (FPM.on) { e.preventDefault(); setZ(cam.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1)) } }, { passive: false })
}
