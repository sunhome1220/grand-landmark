// 多區氣流網路模型自我檢查：node tools/vent-test.js
// 隨機 3000 組條件，檢查每區風量平衡（質量守恆）、邊界總流量≈0、濃度在合理範圍
const V = require('../js/vent.js');
const pick = a => a[Math.floor(Math.random() * a.length)];
let bad = 0, maxErr = 0, maxB = 0;
for (let t = 0; t < 3000; t++) {
  Object.assign(V.cfg, { scheme: pick(['veb', 'vdb', 'cur', 'none']), speed: pick(['auto', 'off', 'L', 'M', 'H', 'Q']), scene: pick(['sleep', 'work', 'eve']), bath: pick(['24h', 'off', 'boost']), gap: pick(['1', '2', 'grille']), pmOut: pick([5, 15, 40, 80, 150]), vpos: pick(['bal', 'c40', 'c36']), win: pick(['', 'M', 'K', 'Lk', 'M,K', 'M,K,Lk']), winGap: pick(['2', '10']) });
  const doors = ['主臥', '書房', '孩子房', '浴室'].map(n => ({ name: n, open: Math.random() < .5, t: pick(['slide', 'swing', 'none']) }));
  const env = { doors, wind: pick(['ne', 'sw', 'se', 'nw', 'calm']), vMs: Math.random() * 8, F: 5 + Math.floor(Math.random() * 31), hoodQ: pick([0, 0, 300, 550, 850]), cookE: pick([0, 1.8, 4.5]), makeup: pick(['closed', 'crack']) };
  const r = V.run(env); let ok2 = true;
  maxErr = Math.max(maxErr, r.err); maxB = Math.max(maxB, Math.abs(r.bnd));
  const ok = r.err < 1e-5 && Math.abs(r.bnd) < 1e-4 && r.co2.every(c => c >= 419 && c < 8000) && r.extF.every(x => x >= -1e-6 && x <= 1 + 1e-6) && r.pm.every(x => x >= 0) && (!r.pmCook || r.pmCook.every(x => x >= 0));
  if (t % 50 === 0 && env.cookE > 0) { const tl = V.cookTimeline(env, 15, 90); if (!tl.series.every(c => c.every(x => x >= 0 && x < 1e5))) { ok2 = false; } }
  if ((!ok || !ok2) && ++bad < 4) console.log('BAD', JSON.stringify(V.cfg), JSON.stringify(env));
}
console.log(`3000 組：失敗 ${bad}、各區最大不平衡 ${maxErr.toExponential(1)} CMH、邊界總和最大 ${maxB.toExponential(1)} CMH`);
process.exit(bad ? 1 : 0);
