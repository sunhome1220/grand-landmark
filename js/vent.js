// A2/A3/A7/A8 新風／排風「多區氣流網路」模型（CONTAM 式）
// 每個房間是一個均勻混合的區（節點），房門縫、門洞、外牆滲漏、陽台窗是「開口」（冪次律 Q = C·ΔP^n），
// 新風機、浴室排風扇、抽油煙機是「風扇」（依風壓—風量曲線）。以牛頓法解出各區壓力，使每一區進出風量相等（質量守恆），
// 再用各開口的實際風量解 CO₂、PM2.5、走廊／鄰居空氣占比的穩態（及炒菜 20 分鐘的暫態）。
// 數值來源分三類：catalog＝台達型錄、lit＝研究文獻／法規、assume＝本模型假設（見 VENT.SOURCES）。
const VENT = (() => {
  const RHO = 1.2, G = 9.81, H_CEIL = 2.6;
  const ORI = (A, Cd = 0.6) => Cd * A * Math.sqrt(2 / RHO) * 3600; // 孔口：Q(m³/h) = C·ΔP^0.5

  // ── 區（平面 px 範圍與房名，1 px ≈ 0.98 cm）──
  const ZONES = [
    { id: 'L', name: '客餐廳', u0: 530, v0: 135, u1: 810, v1: 955 },
    { id: 'M', name: '主臥', u0: 275, v0: 350, u1: 518, v1: 715 },
    { id: 'K', name: '孩子房', u0: 815, v0: 405, u1: 1008, v1: 708 },
    { id: 'S', name: '書房', u0: 275, v0: 725, u1: 518, v1: 945 },
    { id: 'B', name: '浴室', u0: 815, v0: 715, u1: 1008, v1: 908 }
  ];
  const S_PX = 0.0098;
  for (const z of ZONES) { z.A = (z.u1 - z.u0) * (z.v1 - z.v0) * S_PX * S_PX; z.V = z.A * H_CEIL; }
  ZONES[4].A -= 0.55; ZONES[4].V = ZONES[4].A * H_CEIL; // 浴室扣管道間
  const NZ = ZONES.length, L = 0, M = 1, K = 2, S = 3, B = 4;
  // 邊界節點（壓力固定）
  const OUT_F = 5, OUT_B = 6, COR = 7, NBR = 8;
  const NODE_NAMES = ['客餐廳', '主臥', '孩子房', '書房', '浴室', '室外(外牆)', '工作陽台', '公共走廊', '鄰戶'];
  const VTOT = ZONES.reduce((a, z) => a + z.V, 0);

  // ── 機型（台達型錄 VEB／VDB；手冊未讀到前，曲線斜率為假設）──
  const UNITS = {
    veb: {
      // 台達 VEB 安裝及使用說明書（20240815）：強 250 m³/h／125 Pa／98 W／37 dB、中 145／95／50／35、弱 95／60／30／26；
      // 全熱交換效率（冷房）強 62%、中 66%、弱 67%；最少 4 個 4" 送風口；不可從油煙多的廚房回風；外牆兩風口相距 1.5 m 以上
      label: '台達 VEB250AT3 全熱交換', short: 'VEB250', kind: 'erv',
      spd: { L: { q: 95, esp: 60, w: 30, db: 26, eff: 0.67 }, M: { q: 145, esp: 95, w: 50, db: 35, eff: 0.66 }, H: { q: 250, esp: 125, w: 98, db: 37, eff: 0.62 } },
      eff: 0.62, filt: 0.97, size: '1088×620×218 mm，28 kg，Ø145 風口×4，檢修口 600×600',
      sup: { M: 0.34, K: 0.22, S: 0.20, L: 0.24 }, exh: { L: 1 }, exhRatio: 0.9
    },
    vdb: {
      // 台達 VDB 安裝與操作說明書（202312）：陽台型 VDB40AFXT2-F 強 350／弱 260、靜音低 180 m³/h（±10%），
      // 53／28／12 W，RS485 可連續調到 350；機外靜壓手冊未列 → 沿用舊型錄 VDB40AFXT-F 最大 280 Pa（假設）
      label: '台達 VDB40AFXT2-F 單向淨化新風（陽台型）', short: 'VDB40', kind: 'supply',
      spd: { Q: { q: 180, esp: 280, w: 12, db: 0 }, L: { q: 260, esp: 280, w: 28, db: 0 }, H: { q: 350, esp: 280, w: 53, db: 0 } },
      eff: 0, filt: 0.97, size: '302×446 mm 安裝孔距、10 kg、最多 5 個 4" 出風口',
      sup: { M: 0.34, K: 0.22, S: 0.20, L: 0.24 }, exh: {}
    },
    cur: { label: '原配置（陽台進氣 250＋A/B 導氣＋C 外排）', short: '原配置', kind: 'cur', spd: { H: { q: 250, esp: 100, w: 0, db: 0 } }, eff: 0, filt: 0.9 },
    none: { label: '不裝新風機', short: '無新風', kind: 'none', spd: {}, eff: 0, filt: 0 }
  };
  // VDB 擺法：陽台型（吊掛／壁掛同一台）或天花板標準型（台達 VDB 手冊 202312 規格表：靜音低／低／高）
  const VDBV = {
    bal: UNITS.vdb, wall: UNITS.vdb,
    c40: { label: '台達 VDB40AGXT-F 單向淨化新風（標準型・天花板）', short: 'VDB40AG', kind: 'supply',
      spd: { Q: { q: 200, esp: 280, w: 12, db: 0 }, L: { q: 300, esp: 280, w: 25, db: 0 }, H: { q: 400, esp: 280, w: 55, db: 0 } },
      eff: 0, filt: 0.97, size: '400×350×232 mm（含 Ø150 風口長 591）、10 kg、下方檢修口',
      sup: UNITS.vdb.sup, exh: {} },
    c36: { label: '台達 VDB36AEXT-F 單向淨化新風（標準型・天花板薄型）', short: 'VDB36AE', kind: 'supply',
      spd: { Q: { q: 120, esp: 200, w: 8, db: 0 }, L: { q: 150, esp: 200, w: 14, db: 0 }, H: { q: 250, esp: 200, w: 39, db: 0 } },
      eff: 0, filt: 0.97, size: '355×350×180 mm（含 4" 風口長 478）、8 kg、下方檢修口',
      sup: UNITS.vdb.sup, exh: {} }
  };
  const VPOS = { bal: '陽台吊掛', wall: '陽台壁掛', c40: '天花 VDB40AG', c36: '天花 VDB36AE' };
  const unit = () => cfg.scheme === 'vdb' ? (VDBV[cfg.vpos] || UNITS.vdb) : UNITS[cfg.scheme];
  const SPD_ORDER = { veb: ['off', 'L', 'M', 'H'], vdb: ['off', 'Q', 'L', 'H'], cur: ['H'], none: [] };

  // ── 人員 CO₂ 產生量（L/h）：Persily & de Jonge 2017（成人坐姿約 18、睡眠約 12，國中生略低）──
  const SCENES = {
    sleep: { label: '睡覺', gen: { M: 24, K: 10 }, occ: [M, K] },
    work: { label: '白天書房工作', gen: { S: 18 }, occ: [S] },
    eve: { label: '傍晚全家客廳', gen: { L: 52 }, occ: [L] }
  };

  // 抽油煙機前爐口捕集率（沿用原模型 LBNL Delp & Singer 2012 整理值）
  const CE_PTS = [[0, 0], [300, 0.32], [550, 0.68], [850, 0.88]];
  const hoodCE = q => {
    if (q <= 0) return 0;
    for (let i = 1; i < CE_PTS.length; i++) if (q <= CE_PTS[i][0]) {
      const [q0, c0] = CE_PTS[i - 1], [q1, c1] = CE_PTS[i];
      return c0 + (c1 - c0) * (q - q0) / (q1 - q0);
    }
    return 0.88;
  };

  // ── 設定（使用者切換）──
  const cfg = {
    scheme: 'vdb', speed: 'auto', scene: 'sleep', bath: '24h', gap: '1', pmOut: 15, vpos: 'bal', win: '', winGap: '2', bout: 'wall', duct: 'new'
  };
  try {
    const j = JSON.parse(localStorage.getItem('qiaolian-vent') || 'null');
    if (j && typeof j === 'object') for (const k of Object.keys(cfg)) if (j[k] != null && typeof j[k] === typeof cfg[k]) cfg[k] = j[k];
    if (!UNITS[cfg.scheme]) cfg.scheme = 'vdb';
    if (!VPOS[cfg.vpos]) cfg.vpos = 'bal';
  } catch (_) { }
  const save = () => { try { localStorage.setItem('qiaolian-vent', JSON.stringify(cfg)); } catch (_) { } };

  // ── 網路組裝 ──
  // env: { doors:[{name,open,t}], wind:'ne'|..., vMs, F, hoodQ:名義風量, cookE: mg/min, makeup:'closed'|'crack' }
  function build(env, speedKey) {
    const links = [];
    const pl = (a, b, C, n, kind, label, extra) => links.push(Object.assign({ a, b, C, n, kind, label }, extra || {}));
    const fan = (a, b, curve, kind, label, extra) => links.push(Object.assign({ a, b, fan: curve, kind, label }, extra || {}));

    // 外殼滲漏：ACH50 = 4（BSC BA-1506 公寓實測 1.2–14，常見 2–5；假設）
    const ACH50 = 4, nL = 0.65;
    const Ctot = ACH50 * VTOT / Math.pow(50, nL);
    const ext = [[L, 0.5], [M, 0.35], [K, 0.15]];           // 外牆（孩子房經工作陽台）
    const cor = [[L, 0.7], [S, 0.2], [B, 0.1]];             // 大門與走廊側牆
    const nbr = [[M, 0.25], [S, 0.25], [K, 0.25], [B, 0.25]]; // 分戶牆、樓板
    for (const [z, f] of ext) pl(z, z === K ? OUT_B : OUT_F, Ctot * 0.5 * f, nL, 'leak', '外牆滲漏');
    for (const [z, f] of cor) pl(z, COR, Ctot * 0.25 * f, nL, 'leak', '走廊側滲漏');
    for (const [z, f] of nbr) pl(z, NBR, Ctot * 0.25 * f, nL, 'leak', '鄰戶側滲漏');

    // 陽台窗（廚房旁玻璃門開 10 cm 縫 × 2.0 m）
    // 窗戶：推射窗／橫拉窗開縫面積 = 開口寬 × 窗高；除了壓差造成的淨流量，單側開窗另有風擾動與窗內上下溫差的雙向換氣
    // （CIBSE AM10 單側通風：風 Q≈0.025·A·v、溫差 Q≈Cd·A/3·√(g·h·ΔT/T)，室內外溫差取 2 K，窗口風速取樓層風速 ×0.5、陽台 ×0.3）
    const vM = env.vMs || 3;
    const winX = (A, h, vloc) => (0.025 * A * vloc + 0.6 * A / 3 * Math.sqrt(G * h * 2 / 295)) * 3600;
    const WIN = { M: [M, OUT_F, 1.11, '主臥窗（朝外牆凹槽）', [340, 352], 0.5], K: [K, OUT_B, 1.3, '孩子房窗（朝工作陽台）', [865, 408], 0.3], Lk: [L, OUT_F, 1.25, '廚房窗（水槽上方）', [700, 140], 0.5] };
    const gW = (cfg.winGap === '10' ? 10 : 2) / 100;
    for (const k of (cfg.win || '').split(',').filter(Boolean)) {
      const w = WIN[k]; if (!w) continue; const A = gW * w[2];
      pl(w[0], w[1], ORI(A), 0.5, 'win', w[3], { pos: w[4], E: winX(A, w[2], vM * w[5]) });
    }
    if (env.makeup === 'crack') pl(L, OUT_B, ORI(0.10 * 2.0), 0.5, 'win', '陽台門', { pos: [800, 245], E: winX(0.2, 2.0, vM * 0.3) });

    // 房門
    const gapCm = cfg.gap === '2' ? 2 : 1, grille = cfg.gap === 'grille';
    const zoneOfDoor = nm => /主臥/.test(nm) ? M : /孩子|次臥/.test(nm) ? K : /書房|第三房|琴/.test(nm) ? S : /浴/.test(nm) ? B : -1;
    const doors = (env.doors && env.doors.length) ? env.doors : [
      { name: '主臥', open: false, t: 'slide' }, { name: '孩子房', open: false, t: 'slide' },
      { name: '書房', open: false, t: 'slide' }, { name: '浴室', open: false, t: 'swing' }];
    const seen = new Set();
    for (const d of doors) {
      const z = zoneOfDoor(d.name || ''); if (z < 0 || seen.has(z)) continue; seen.add(z);
      const open = d.open || d.t === 'none';
      if (open) { pl(L, z, ORI(0.8 * 2.0), 0.5, 'door', d.name + '門', { zone: z, open: true }); continue; }
      // 關門：門下縫 ×0.8 m＋四周縫（平開約 0.002 m²、拉門約 0.008 m²，假設）＋通氣百葉 0.03 m²
      const A = gapCm / 100 * 0.8 + (d.t === 'slide' ? 0.008 : 0.002) + (grille ? 0.03 : 0);
      pl(L, z, ORI(A), 0.5, 'door', d.name + '門', { zone: z, open: false, area: A });
    }
    for (const z of [M, K, S, B]) if (!seen.has(z)) pl(L, z, ORI(0.8 * 2.0), 0.5, 'door', ZONES[z].name + '門洞', { zone: z, open: true });

    // 浴室排風扇（型號未知：假設 0 Pa 時 80 CMH、最大靜壓 70 Pa 線性曲線）
    if (cfg.bath === '24h') fan(B, OUT_F, dp => 80 * (1 - dp / 70), 'bath', '浴室排風扇');
    else if (cfg.bath === 'boost') fan(B, OUT_F, dp => 150 * (1 - dp / 150), 'bath', '浴室排風（加強 150）'); // 換管道式靜音扇，最大 150 m³/h、150 Pa（假設）

    // 抽油煙機（名義風量為裝機後 0 Pa 風量；最大靜壓 300 Pa 假設）
    if (env.hoodQ > 0) { const q0 = env.hoodQ; fan(L, OUT_F, dp => q0 * (1 - dp / 300), 'hood', '抽油煙機'); }

    // 新風機
    const U = unit();
    let sp = null;
    if (U.kind === 'erv' || U.kind === 'supply') {
      sp = speedKey && U.spd[speedKey] ? U.spd[speedKey] : null;
      if (sp) {
        // 型錄寫「微正壓設計」但沒寫比例：排風取送風的 90%（假設，待手冊）
        // 機外靜壓曲線：在型錄額定點（q, esp）附近，室內多 1 Pa 風量少 q/(2·esp)（斜率為假設，待手冊 P-Q 曲線）
        const curve = (q, esp) => dp => q * Math.min(1.15, 1 - dp / (2 * esp)); // 低背壓時風量最多 +15%（假設）
        for (const [zid, f] of Object.entries(U.sup)) {
          const z = ZONES.findIndex(x => x.id === zid);
          fan(OUT_B, z, curve(sp.q * f, sp.esp), 'sup', '新風→' + ZONES[z].name, { zone: z, filt: U.filt });
        }
        for (const [zid, f] of Object.entries(U.exh || {})) {
          const z = ZONES.findIndex(x => x.id === zid);
          fan(z, OUT_B, curve(sp.q * f * (U.exhRatio || 1), sp.esp), 'exh', ZONES[z].name + '→排氣', { zone: z });
        }
      }
    } else if (U.kind === 'cur') {
      // 原配置：陽台進氣 250（D 開時 55 分到孩子房）、A/B 室內導氣 130、C 外排 250（皆假設最大靜壓 150 Pa）
      const hasD = typeof MEPD !== 'undefined' && MEPD === 'on', hasB = typeof MEPB === 'undefined' || MEPB === 'on';
      const c = q => dp => q * (1 - dp / 150);
      fan(OUT_B, L, c(hasD ? 195 : 250), 'sup', '新風→客餐廳', { zone: L, filt: U.filt });
      if (hasD) fan(OUT_B, K, c(55), 'sup', '新風→孩子房', { zone: K, filt: U.filt });
      fan(L, M, c(130), 'xfer', 'A 導氣→主臥', { zone: M });
      if (hasB) fan(L, S, c(130), 'xfer', 'B 導氣→書房', { zone: S });
      fan(L, OUT_F, c(250), 'exh', 'C 外排', { zone: L });
      sp = U.spd.H;
    }

    // 邊界壓力：風壓（SE 立面單面開窗）＋煙囪效應（中性帶假設在 18F，熱壓係數 0.6）
    const vMs = env.vMs || 0;
    const cpF = { se: 0.5, nw: -0.3, ne: -0.5, sw: -0.5, calm: 0 }[env.wind || 'calm'] || 0;
    const pw = 0.5 * RHO * vMs * vMs;
    const dT = env.wind === 'ne' ? 5 : env.wind === 'sw' ? -6 : 0; // 冬天室內較暖、夏天冷氣房較冷
    const h = ((env.F || 24) - 18) * 3.2;
    const pStack = 0.6 * RHO * G * h * dT / 290;
    const Pb = new Float64Array(9);
    Pb[OUT_F] = pw * cpF; Pb[OUT_B] = pw * cpF * 0.8; Pb[COR] = pStack; Pb[NBR] = pStack * 0.5;
    return { links, Pb, sp, U, pw, pStack };
  }

  function flowOf(lk, P) {
    const dp = P[lk.a] - P[lk.b];
    if (lk.fan) return Math.max(0, lk.fan(-dp)); // 風扇：a→b，風扇壓升 = P_b − P_a
    const ad = Math.abs(dp), eps = 1e-3;
    if (ad < eps) return lk.C * Math.pow(eps, lk.n - 1) * dp; // 近零壓差線性化
    return lk.C * Math.sign(dp) * Math.pow(ad, lk.n);
  }

  // d(流量)/d(P_a − P_b)
  function dFlow(lk, P) {
    const dp = P[lk.a] - P[lk.b];
    if (lk.fan) { const h = 1e-3, q = lk.fan(-dp); if (q <= 0) return 0; return (lk.fan(-dp - h) - lk.fan(-dp + h)) / (2 * h); }
    const ad = Math.abs(dp), eps = 1e-3;
    if (ad < eps) return lk.C * Math.pow(eps, lk.n - 1);
    return lk.n * lk.C * Math.pow(ad, lk.n - 1);
  }

  // 牛頓法（解析 Jacobian＋回溯）解各區壓力，使每區淨流入 = 0
  // 少數純被動（無風扇）情況從 0 Pa 起算會卡住：換幾個起始值重解，取誤差最小者
  function solvePressures(net) {
    let best = null;
    const bs = [0, (net.Pb[OUT_F] + net.Pb[OUT_B] + net.Pb[COR] + net.Pb[NBR]) / 4, net.Pb[OUT_B], net.Pb[COR], net.Pb[NBR]];
    for (const p0 of bs) { const r = solveFrom(net, p0); if (!best || r.err < best.err) best = r; if (best.err < 1e-6) break; }
    return best;
  }
  function solveFrom(net, p0) {
    const P = new Float64Array(9); for (let i = 0; i < NZ; i++) P[i] = p0; for (let i = NZ; i < 9; i++) P[i] = net.Pb[i];
    const resid = () => {
      const r = new Float64Array(NZ);
      for (const lk of net.links) { const q = flowOf(lk, P); if (lk.a < NZ) r[lk.a] -= q; if (lk.b < NZ) r[lk.b] += q; }
      return r;
    };
    const norm = r => Math.max(...Array.from(r, Math.abs));
    let r = resid(), it = 0;
    for (; it < 300; it++) {
      const nr = norm(r);
      if (nr < 1e-7) break;
      const J = Array.from({ length: NZ }, () => new Array(NZ).fill(0));
      for (const lk of net.links) {
        const g = dFlow(lk, P); // q 對 P_a 的偏導 = g、對 P_b = −g；r_a −= q、r_b += q
        if (lk.a < NZ) { J[lk.a][lk.a] -= g; if (lk.b < NZ) J[lk.a][lk.b] += g; }
        if (lk.b < NZ) { J[lk.b][lk.b] -= g; if (lk.a < NZ) J[lk.b][lk.a] += g; }
      }
      const dx = lin(J, Array.from(r, v => -v));
      if (!dx) break;
      let lam = 1;
      const P0 = P.slice(0, NZ);
      for (let k = 0; k < 40; k++) {
        for (let i = 0; i < NZ; i++) P[i] = P0[i] + lam * Math.max(-50, Math.min(50, dx[i]));
        const rn = resid();
        if (norm(rn) < nr || k === 39) { r = rn; break; }
        lam *= 0.5;
      }
    }
    return { P, iters: it, err: norm(r) };
  }

  function lin(A0, b0) {
    const n = b0.length, A = A0.map(r => r.slice()), b = b0.slice();
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      if (Math.abs(A[p][c]) < 1e-14) return null;
      [A[c], A[p]] = [A[p], A[c]];[b[c], b[p]] = [b[p], b[c]];
      for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
    }
    const x = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k]; x[r] = s / A[r][r]; }
    return x;
  }

  // 污染物質量平衡：V dC/dt = Σ流入·C_來源 + 源 − (Σ流出 + 沉降·V)·C
  // 開著的門另加溫差雙向對流交換（ΔT 0.5 K：Q = Cd/3·W·√(gH³ΔT/T) ≈ 200 CMH，假設）
  function species(net, flows, bc, src, opt) {
    const A = Array.from({ length: NZ }, () => new Array(NZ).fill(0)), rhs = new Array(NZ).fill(0);
    const kdep = opt.kdep || 0;
    for (let i = 0; i < NZ; i++) A[i][i] += kdep * ZONES[i].V;
    net.links.forEach((lk, idx) => {
      const q = flows[idx]; if (Math.abs(q) < 1e-9) return;
      const from = q > 0 ? lk.a : lk.b, to = q > 0 ? lk.b : lk.a, Q = Math.abs(q);
      if (from < NZ) A[from][from] += Q;
      if (to < NZ) {
        if (from < NZ) A[to][from] -= Q;
        else {
          let c = bc[from];
          if (lk.kind === 'sup') c *= (1 - (opt.filt ? lk.filt || 0 : 0));
          else if (lk.kind === 'leak' && from <= OUT_B) c *= (opt.pen != null ? opt.pen : 1);
          rhs[to] += Q * c;
        }
      }
    });
    // 開門 200 CMH、關門門縫 5 CMH 雙向交換；外殼滲漏另有風擾動造成的雙向交換（等效 0.3 Pa，全戶約 0.14 次/h）（假設）
    net.links.forEach(lk => {
      if (lk.kind === 'door') {
        const EX = lk.open ? 200 : 5;
        A[lk.a][lk.a] += EX; A[lk.b][lk.b] += EX; A[lk.a][lk.b] -= EX; A[lk.b][lk.a] -= EX;
      } else if (lk.kind === 'win' && lk.E) {
        A[lk.a][lk.a] += lk.E; rhs[lk.a] += lk.E * bc[lk.b]; // 窗戶開口：室外微粒直接進來（不打滲透折減）
      } else if (lk.kind === 'leak') {
        const E = lk.C * Math.pow(0.3, lk.n);
        let c = bc[lk.b]; if (lk.b <= OUT_B) c *= (opt.pen != null ? opt.pen : 1);
        A[lk.a][lk.a] += E; rhs[lk.a] += E * c;
      }
    });
    for (let i = 0; i < NZ; i++) rhs[i] += src[i] || 0;
    return { A, rhs };
  }

  // 主求解（給定風量檔位）
  function runAt(env, speedKey) {
    const net = build(env, speedKey);
    const ps = solvePressures(net);
    const flows = net.links.map(lk => flowOf(lk, ps.P));
    // 質量守恆檢查
    const bal = new Array(NZ).fill(0); let bnd = 0;
    net.links.forEach((lk, i) => { const q = flows[i]; if (lk.a < NZ) bal[lk.a] -= q; else bnd -= q; if (lk.b < NZ) bal[lk.b] += q; else bnd += q; });
    const sc = SCENES[cfg.scene] || SCENES.sleep;
    // CO₂（ppm）：室外 420、走廊 550、鄰戶 700（假設）
    const gen = ZONES.map(z => (sc.gen[z.id] || 0) * 1000);
    const bcC = new Array(9).fill(0); bcC[OUT_F] = bcC[OUT_B] = 420; bcC[COR] = 550; bcC[NBR] = 700;
    const c1 = species(net, flows, bcC, gen, {});
    const co2 = lin(c1.A, c1.rhs) || new Array(NZ).fill(420);
    // 走廊／鄰戶空氣占比（異味、菸味、鄰居油煙的指標）
    const bcT = new Array(9).fill(0); bcT[COR] = 1; bcT[NBR] = 1;
    const c2 = species(net, flows, bcT, [], {});
    const extF = lin(c2.A, c2.rhs) || new Array(NZ).fill(0);
    // PM2.5（μg/m³）：外牆滲透率 0.8、沉降 0.2/h、走廊鄰戶 = 室外×0.6（假設）、新風濾網 97%（型錄）
    const pmO = cfg.pmOut;
    const bcP = new Array(9).fill(0); bcP[OUT_F] = bcP[OUT_B] = pmO; bcP[COR] = bcP[NBR] = pmO * 0.6;
    const c3 = species(net, flows, bcP, [], { filt: true, pen: 0.8, kdep: 0.2 });
    const pm = lin(c3.A, c3.rhs) || new Array(NZ).fill(pmO);
    // 開伙：炒菜 20 分鐘後的客餐廳 PM2.5（隱式尾拉法，起點＝上面穩態）
    const hoodI = net.links.findIndex(lk => lk.kind === 'hood');
    const hoodQ = hoodI >= 0 ? flows[hoodI] : 0, ce = hoodCE(hoodQ);
    let pmCook = null;
    if (env.cookE > 0) {
      const src = new Array(NZ).fill(0); src[L] = env.cookE * 60 * 1000 * (1 - ce);
      const c4 = species(net, flows, bcP, src, { filt: true, pen: 0.8, kdep: 0.2 });
      let C = pm.slice(); const dt = 1 / 120; // 30 秒
      for (let t = 0; t < 40; t++) {
        const AA = c4.A.map((r, i) => r.map((v, j) => v + (i === j ? ZONES[i].V / dt : 0)));
        const bb = c4.rhs.map((v, i) => v + ZONES[i].V / dt * C[i]);
        C = lin(AA, bb) || C;
      }
      pmCook = C;
    }
    // 浴室異味示蹤（相對濃度，估算）：浴室放 1 單位，其他房間 = 浴室濃度的幾成
    const srcB = new Array(NZ).fill(0); srcB[B] = 1000;
    const c5 = species(net, flows, new Array(9).fill(0), srcB, {});
    const bt = lin(c5.A, c5.rhs) || new Array(NZ).fill(0);
    const bathRel = bt.map(v => v / (1000 / 80)); // 以「浴室開 80 CMH 排風時的浴室濃度」為 1
    const cookRel = pmCook ? pmCook.map((v, i) => { const d0 = pmCook[L] - pm[L]; return d0 > 0 ? Math.max(0, (v - pm[i]) / d0) : 0; }) : null;
    // 夏季新風冷負荷：室外 33°C/60% → 室內 26°C/55% 焓差約 26 kJ/kg（台北夏季設計條件，假設）
    let qOut = 0, qSup = 0, qExh = 0;
    net.links.forEach((lk, i) => {
      const q = flows[i];
      if (lk.kind === 'sup') qSup += q;
      else if (lk.kind === 'exh' && net.U.kind === 'erv') qExh += q;
      else if ((lk.b === OUT_F || lk.b === OUT_B) && q < 0 && lk.kind !== 'hood') qOut += -q; // 外牆／陽台窗滲入
    });
    const rec = ((net.sp && net.sp.eff) || net.U.eff) * Math.min(qSup, qExh);
    const loadKW = RHO * (qOut + qSup - rec) * 26 / 3600;
    // 房門壓差與建議門縫（ΔP ≤ 2.5 Pa 所需開口）
    const doorInfo = [];
    net.links.forEach((lk, i) => {
      if (lk.kind !== 'door') return;
      const dp = ps.P[lk.b] - ps.P[lk.a];
      const Q = Math.abs(flows[i]);
      const need = Q / 3600 / (0.6 * Math.sqrt(2 * 2.5 / RHO));
      doorInfo.push({ zone: lk.zone, name: lk.label, open: !!lk.open, dp, q: flows[i], area: lk.area || 0, needCm: lk.open ? 0 : Math.max(0, (need - (lk.area - (cfg.gap === '2' ? 0.016 : 0.008))) / 0.8 * 100) });
      // needCm：門縫以外的縫隙不變時，讓 ΔP ≤ 2.5 Pa 所需的門下縫（cm）
    });
    return {
      net, P: ps.P, iters: ps.iters, err: ps.err, flows, bal, bnd, co2, extF, pm, pmCook, hoodQ, ce, bathRel, cookRel,
      qOut, qSup, qExh, loadKW, doorInfo, speed: speedKey, sp: net.sp, scene: sc
    };
  }

  // 自動控制。台達智能面板 VFRU-ERVT-03SS 原生「自動模式」（手冊 P.11）：CO₂ ≥1100 或 PM2.5 ≥70 → 強；800–1099／35–69 → 中；
  // 600–799／<35 → 弱；<600 且 PM2.5 <35 → 停機。但它只看面板（通常在客廳）一顆感測器，也不知道室外空品、煙機、陽台窗。
  // 本模擬的「自動」＝經 RS485 由智慧家庭控制：沿用台達門檻，但看「有人那幾間」的最高 CO₂，再加：
  //   開煙機 → 強（補風、減少負壓）；陽台窗開且沒開伙 → 最低檔；室外 PM2.5 再差也不停機（濾網 97%，正壓還能擋住未過濾的滲入）。
  function autoPick(env) {
    const order = SPD_ORDER[cfg.scheme] || [];
    if (!order.length) return { key: null, why: [] };
    if (cfg.scheme === 'cur') return { key: 'H', why: ['原配置無分檔，固定運轉'] };
    const why = [];
    const occMax = r => Math.max(...r.scene.occ.map(i => r.co2[i]));
    const lvCO2 = c => c >= 1100 ? 3 : c >= 800 ? 2 : c >= 600 ? 1 : 0;
    const lvPM = p => p >= 70 ? 3 : p >= 35 ? 2 : 0;
    const map = cfg.scheme === 'vdb' ? ['off', 'Q', 'L', 'H'] : ['off', 'L', 'M', 'H'];
    const want = r => Math.max(lvCO2(occMax(r)), lvPM(r.pm[L]));
    // 找最低的穩定檔位：在該檔運轉的穩態下，感測值不會再要求升檔
    let lv = 0, r = runAt(env, null);
    for (; lv < 3; lv++) {
      const w = want(r); if (w <= lv) break;
      why.push(`${spdName(map[lv])}時 CO₂ 會到 ${Math.round(occMax(r))}${r.pm[L] >= 35 ? `、PM2.5 ${Math.round(r.pm[L])}` : ''} → 升檔`);
      r = runAt(env, map[lv + 1]);
    }
    if (why.length) why.push(`${spdName(map[lv])}檔穩定在 CO₂ ${Math.round(occMax(r))}`);
    if (env.hoodQ > 0) { lv = 3; why.push('偵測到抽油煙機 → 強檔補風'); }
    else if (env.makeup === 'crack' && lv > 1) { lv = 1; why.push('陽台窗開著 → 降到最低檔'); }
    if (!why.length) why.push(`CO₂ ${Math.round(occMax(r))} ppm < 600 → 停機`);
    // 對照：原生面板只看客廳一顆感測器
    if (cfg.scheme === 'veb') {
      let nl = 0, rn = runAt(env, null);
      for (; nl < 3; nl++) { const w = Math.max(lvCO2(rn.co2[L]), lvPM(rn.pm[L])); if (w <= nl) break; rn = runAt(env, map[nl + 1]); }
      if (nl !== lv) why.push(`（台達面板原生自動只看客廳：會停在${spdName(map[nl])}，${SCENES[cfg.scene].occ.map(i => ZONES[i].name).join('、')} CO₂ ${SCENES[cfg.scene].occ.map(i => Math.round(rn.co2[i])).join('／')}）`);
    }
    return { key: map[lv], why };
  }
  const spdName = k => ({ off: '關', Q: '靜音', L: '弱', M: '中', H: '強' }[k] || k);

  function run(env) {
    const U = unit();
    let key = null, why = [];
    if (U.kind === 'erv' || U.kind === 'supply') {
      if (cfg.speed === 'auto') { const a = autoPick(env); key = a.key; why = a.why; }
      else if (cfg.speed === 'off') key = 'off';
      else key = U.spd[cfg.speed] ? cfg.speed : (U.kind === 'supply' ? 'L' : 'M');
    } else if (U.kind === 'cur') key = 'H';
    const r = runAt(env, key === 'off' ? null : key);
    r.speed = key; r.why = why; r.auto = cfg.speed === 'auto';
    return r;
  }

  // ── 炒菜油煙隨時間（每分鐘）：開伙 cookMin 分鐘（煙機照設定），之後關火、關煙機，看各房 PM2.5 多久散掉 ──
  // 產生量 env.cookE（mg/min）見 SOURCES；房間內視為均勻混合（實際爐邊更濃、遠處稍淡）
  function cookTimeline(env, cookMin = 15, total = 90) {
    const r1 = run(env), r2 = run(Object.assign({}, env, { hoodQ: 0, cookE: 0 }));
    const pmO = cfg.pmOut, bcP = new Array(9).fill(0); bcP[OUT_F] = bcP[OUT_B] = pmO; bcP[COR] = bcP[NBR] = pmO * 0.6;
    const src = new Array(NZ).fill(0); src[L] = (env.cookE || 0) * 60 * 1000 * (1 - r1.ce);
    const o = { filt: true, pen: 0.8, kdep: 0.2 };
    const s1 = species(r1.net, r1.flows, bcP, src, o), s2 = species(r2.net, r2.flows, bcP, [], o);
    const base = lin(s2.A, s2.rhs) || new Array(NZ).fill(pmO);
    const dt = 1 / 60, step = (S, C) => lin(S.A.map((row, i) => row.map((v, j) => v + (i === j ? ZONES[i].V / dt : 0))), S.rhs.map((v, i) => v + ZONES[i].V / dt * C[i])) || C;
    const series = [base.slice()]; let C = base.slice();
    for (let t = 1; t <= total; t++) { C = step(t <= cookMin ? s1 : s2, C); series.push(C.slice()); }
    const peak = ZONES.map((_, i) => Math.max(...series.map(c => c[i])));
    const clear = ZONES.map((_, i) => { if (peak[i] < 35) return 0; let t = total; while (t > cookMin && series[t][i] < 35) t--; return t >= total ? null : t + 1; });
    return { series, peak, clear, cookMin, total, base, hoodQ: r1.hoodQ, ce: r1.ce, dP: r1.P[L] - r1.P[OUT_F] };
  }

  // ── 問題房間診斷：CO₂、PM2.5、浴室異味、炒菜油煙、走廊／鄰戶空氣、管道間倒灌，並試單一開關找改善 ──
  // 門檻：CO₂ 1000 ppm、PM2.5 35 μg/m³＝環境部《室內空氣品質標準》；800 ppm＝台達面板中檔門檻；
  // 浴室連續排風 34 m³/h（20 cfm）＝ASHRAE 62.2；異味、外來空氣占比沒有法規門檻，為本模型自訂的估算門檻
  const ZN = ['客餐廳', '主臥', '孩子房', '書房', '浴室'];
  function metrics(r, env, tl) {
    const occ = (r.scene && r.scene.occ) || [];
    const bathI = r.net.links.findIndex(l => l.kind === 'bath');
    const iss = [];
    for (let i = 0; i < B; i++) {
      const c = r.co2[i], o = occ.includes(i);
      if (c >= 1000) iss.push({ k: 'co2' + i, z: i, lv: 2, v: c, ok: 800, t: `CO₂ ${Math.round(c)} ppm`, d: '超過環境部室內標準（8 小時平均 1000 ppm），會悶、想睡' });
      else if (o && c >= 800) iss.push({ k: 'co2' + i, z: i, lv: 1, v: c, ok: 800, t: `CO₂ ${Math.round(c)} ppm`, d: '偏高（台達面板 800 ppm 就升中檔）' });
      /* PM2.5 標準是 24 小時平均 35 μg/m³：平常（不開伙）的濃度直接比；炒菜用逐分鐘曲線換算成一天平均（一天開伙 2 次），短暫高峰另外提醒 */
      const pb = tl ? tl.base[i] : r.pm[i];
      if (pb >= 35) iss.push({ k: 'pm' + i, z: i, lv: 2, v: pb, ok: 35, t: `PM2.5 ${Math.round(pb)}`, d: '平常（不開伙）就超過環境部室內標準（24 小時平均 35 μg/m³），多半是室外空污進來' });
      if (tl) {
        const pk = tl.peak[i]; let ex = 0; for (let t = 1; t <= tl.total; t++) ex += Math.max(0, tl.series[t][i] - tl.base[i]);
        const avg = pb + 2 * ex / 1440, cl = tl.clear[i];
        if (avg >= 35) iss.push({ k: 'ck' + i, z: i, lv: 2, v: pk, avg, ok: 35, t: `炒菜油煙：一天平均 PM2.5 ${Math.round(avg)}`, d: `高峰 ${Math.round(pk)}，${cl == null ? '90 分鐘內降不回 35' : `約 ${cl} 分鐘降回 35`}；以一天開伙 2 次換算，超過 24 小時標準 35` });
        else if (pk >= 35) iss.push({ k: 'ck' + i, z: i, lv: 1, v: pk, avg, ok: 35, t: `炒菜高峰 PM2.5 ${Math.round(pk)}`, d: `短暫高峰，${cl == null ? '90 分鐘內降不回 35' : `約 ${cl} 分鐘降回 35`}；一天平均約 ${Math.round(avg)}，沒超過 24 小時標準` + (i === L ? '' : '（油煙從客廳飄進來）') });
      }
      if (r.bathRel[i] >= 0.15) iss.push({ k: 'ba' + i, z: i, lv: r.bathRel[i] >= 0.4 ? 2 : 1, v: r.bathRel[i] * 100, ok: 15, t: `浴室味 ${Math.round(r.bathRel[i] * 100)}%`, d: '浴室空氣流進來（以浴室開排風時的浴室＝100%，估算）' });
      if (r.extF[i] >= 0.3 && (o || i === L)) iss.push({ k: 'ex' + i, z: i, lv: r.extF[i] >= 0.5 ? 2 : 1, v: r.extF[i] * 100, ok: 30, t: `走廊／鄰戶空氣 ${Math.round(r.extF[i] * 100)}%`, d: '菸味、鄰居煮菜味會跟著進來（估算）' });
    }
    if (r.bathRel[B] >= 2) iss.push({ k: 'bb', z: B, lv: r.bathRel[B] >= 5 ? 2 : 1, v: r.bathRel[B] * 100, ok: 150, t: `浴室味 ${Math.round(r.bathRel[B] * 100)}%`, d: '浴室換氣不足，濕氣、異味留在浴室（以開排風時＝100%，估算）' });
    if (bathI >= 0 && r.flows[bathI] < 34) iss.push({ k: 'bf', z: B, lv: r.flows[bathI] < 15 ? 2 : 1, v: -r.flows[bathI], ok: -34, t: `浴室排風只剩 ${Math.round(r.flows[bathI])} CMH`, d: '全戶負壓把排風扇壓住，低於 ASHRAE 62.2 連續排風 34 CMH，濕氣、異味排不掉' });
    // 流向：浴室門應該是客廳→浴室；開著的窗若在往外出風，表示外氣沒從這扇窗進來（被走廊／鄰戶或風壓搶走）
    r.net.links.forEach((lk, i) => {
      const q = r.flows[i];
      if (lk.kind === 'door' && lk.zone === B && q < -3) iss.push({ k: 'fd', z: B, lv: 1, v: -q, ok: 0, t: `浴室空氣往客廳流 ${Math.round(-q)} CMH`, d: '方向反了：髒空氣從浴室流向生活區' });
      if (lk.kind === 'win' && q > 3 && lk.a !== L) iss.push({ k: 'fw' + lk.a, z: lk.a, lv: 1, v: q, ok: 0, t: `${lk.label.replace(/（.*/, '')}在往外出風 ${Math.round(q)} CMH`, d: '開窗卻沒進新鮮空氣：補進來的是走廊／鄰戶空氣（風壓、煙囪效應）' });
    });
    const dPc = r.P[L] - r.P[COR];
    if (dPc <= -10) iss.push({ k: 'sh', z: B, lv: dPc <= -30 ? 2 : 1, v: -dPc, ok: 10, t: `全戶負壓 ${dPc.toFixed(0)} Pa`, d: '管道間、排水孔、走廊的味道容易倒灌（估算）' });
    return iss.sort((a, b) => b.lv - a.lv || b.v - a.v);
  }
  function diagnose(env, r) {
    r = r || run(env);
    const ck = env.cookE > 0, TL = e => (e.cookE > 0 ? cookTimeline(e, 15, 90) : null);
    const iss = metrics(r, env, TL(env));
    if (!iss.length) return { issues: [], r };
    const save0 = Object.assign({}, cfg), U = unit();
    /* 每個動作＝一組設定差異（cfg 新風／浴扇／窗；env 煙機、陽台門、房門），可以組合、套用、復原 */
    const acts = [], A = (lab, c, e, dz) => acts.push({ lab, c: c || {}, e: e || {}, dz: !!dz });
    if ((U.kind === 'erv' || U.kind === 'supply')) {
      if (cfg.speed !== 'auto') A('新風機改自動', { speed: 'auto' });
      const ord = SPD_ORDER[cfg.scheme] || [], top = ord[ord.length - 1];
      if (r.speed !== top) A(`新風機開到${spdName(top)}`, { speed: top });
    } else if (cfg.scheme === 'none' || cfg.scheme === 'cur') A('裝台達 VDB 新風（自動）', { scheme: 'vdb', speed: 'auto' }, null, 1);
    if (cfg.bath === 'off') A('浴室排風開 24h', { bath: '24h' });
    else A('浴室排風關掉', { bath: 'off' });
    if (cfg.bath !== 'boost') A('浴室排風加強到 150', { bath: 'boost' });
    const wins = (cfg.win || '').split(',').filter(Boolean), zw = { 1: 'M', 2: 'K', 0: 'Lk' }, wn = { M: '主臥窗', K: '孩子房窗', Lk: '廚房窗' };
    const zs = new Set(iss.map(x => x.z)); if (ck) zs.add(L);
    for (const z of zs) { const k = zw[z]; if (k && !wins.includes(k)) A(`開${wn[k]} ${cfg.winGap === '10' ? 10 : 2} cm`, { win: wins.concat(k).join(',') }); }
    if (wins.length && cfg.winGap !== '10') A('窗開到 10 cm', { winGap: '10' });
    if (cfg.gap !== '2') A('門縫留 2 cm', { gap: '2' }, null, 1);
    if (env.makeup !== 'crack') A('陽台門開 10 cm', null, { makeup: 'crack' });
    const HT = env.hoodTbl || {}, hs = env.hoodSpd;
    if (ck && HT[hs] != null) for (const k of ['mid', 'high']) if (HT[k] > HT[hs]) A(`煙機開到${HT.names ? HT.names[k] : k}`, null, { hoodSpd: k, hoodQ: HT[k] });
    for (const d of env.doors || []) if (d.open && /^浴室/.test(d.name || '') && iss.some(x => x.k.startsWith('ba'))) A('浴室門關上', null, { door: [d.name, false] });
    for (const d of env.doors || []) if (!d.open) { const zi = ZN.findIndex(n => d.name && d.name.indexOf(n) === 0); if (zi > 0 && zs.has(zi)) A(`${d.name.replace(/門$/, '')}門打開`, null, { door: [d.name, true] }); }
    const envOf = es => { let e2 = Object.assign({}, env); for (const e of es) { if (e.makeup) e2.makeup = e.makeup; if (e.hoodQ != null) { e2.hoodQ = e.hoodQ; e2.hoodSpd = e.hoodSpd } if (e.door) e2.doors = e2.doors.map(x => x.name === e.door[0] ? Object.assign({}, x, { open: e.door[1] }) : x) } return e2 };
    const evalSet = set => { set.forEach(a => Object.assign(cfg, a.c)); const e2 = envOf(set.map(a => a.e)); let m = null; try { m = metrics(run(e2), e2, TL(e2)) } catch (_) { } Object.assign(cfg, save0); return m };
    const sev = m => m.reduce((a, x) => a + x.lv * 10 + x.v / 100, 0), s0 = sev(iss);
    const tries = acts.map(a => [[a], evalSet([a])]).filter(t => t[1]);
    const gainOf = (x, m) => { const y = m.find(q => q.k === x.k); return { y, g: y ? x.v - y.v : x.v - x.ok + 1 } };
    const ok = (x, set) => !((x.k === 'bf' || x.k.startsWith('ba')) && set.some(a => /浴室排風關/.test(a.lab)));   // 關掉排風不算解決
    const conflict = set => { const ks = set.flatMap(a => Object.keys(a.c).concat(Object.keys(a.e).filter(k => k !== 'hoodQ'))); return new Set(ks).size < ks.length };
    for (const x of iss) {
      let best = null;
      /* 排序：能解決的優先；再來只動日常開關的優先（改設計排後面）；同樣能解決時動作少的優先，都解決不了時改善多的優先 */
      const rank = (y, set, g) => [y ? 1 : 0, set.some(a => a.dz) ? 1 : 0, y ? -g : set.length];
      const better = (a, b) => { for (let i = 0; i < a.length; i++) { if (a[i] < b[i] - 1e-9) return true; if (a[i] > b[i] + 1e-9) return false } return false };
      const consider = (set, m) => { if (!ok(x, set)) return; const { y, g } = gainOf(x, m), worse = sev(m) > s0 + 0.5; if (g > 0.05 * Math.abs(x.v) && !worse) { const rk = rank(y, set, g); if (!best || better(rk, best.rk)) best = { set, g, y, s: sev(m), rk } } };
      for (const [set, m] of tries) consider(set, m);
      /* 單一開關解決不了：從改善最多的幾個動作試兩、三個的組合 */
      if (!best || best.y) {
        const top = tries.filter(([set]) => ok(x, set)).map(([set, m]) => [set[0], gainOf(x, m).g]).filter(t => t[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 6).map(t => t[0]);
        for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) {
          const p = [top[i], top[j]]; if (conflict(p)) continue; const m = evalSet(p); if (m) consider(p, m);
          for (let k = j + 1; k < top.length; k++) { const q = p.concat(top[k]); if (conflict(q)) continue; const m3 = evalSet(q); if (m3) consider(q, m3) }
        }
      }
      if (best) {
        const lab = best.set.map(a => a.lab).join('＋');
        x.fix = (best.set.some(a => a.dz) ? '（要改設計）' : '') + (best.y ? `${lab} → ${best.y.t}（這樣最低，仍未達標）` : `${lab} → 解決`);
        x.fixSet = { lab, c: Object.assign({}, ...best.set.map(a => a.c)), e: Object.assign({}, ...best.set.map(a => a.e)) };
      }
    }
    return { issues: iss, r };
  }

  const SOURCES = [
    ['manual', '台達 VEB150/250/350AT3 安裝及使用說明書 20240815（風量、靜壓、耗電、噪音、各檔熱交換效率、自動模式門檻、RS485、安裝限制）＋外型圖'],
    ['catalog', '台達型錄：PM2.5 過濾 ≥97%、微正壓設計（比例未載明）'],
    ['manual', '台達 VDB 安裝與操作說明書 202312（風量、耗電、RS485、出風口數、安裝限制）'],
    ['lit', 'CO₂ 產生量：Persily & de Jonge 2017（Indoor Air）'],
    ['lit', '公寓氣密度：BSC BA-1506（1.2–14 ACH50，常見 2–5）→ 模型取 4'],
    ['lit', '煙機捕集率：LBNL Delp & Singer 2012'],
    ['assume', '浴室排風扇 80 CMH／最大 70 Pa、煙機最大靜壓 300 Pa、新風機額定點附近曲線斜率'],
    ['assume', '門縫面積、開門雙向對流 200 CMH、關門門縫交換 5 CMH、外殼風擾動交換、外牆 PM2.5 滲透 0.8、沉降 0.2/h、走廊 CO₂ 550／鄰戶 700 ppm'],
    ['assume', '煙囪效應中性帶 18F、熱壓係數 0.6；冬季室內外溫差 5 K、夏季 −6 K']
  ];

  // 新方案風管路徑（平面 px）：主機在廚房天花（VEB）或工作陽台（VDB 陽台型），外氣／排氣口在工作陽台牆 u812
  /* 送風管兩種路徑：old＝原路徑；new＝走預留過樑孔（孔位、孔徑為假設，交屋後實測）。
     new：主幹沿 u790 到 v520 就轉向，不經過客廳冷氣（u785–807、v640–720）；主臥從房門旁 H2（520,520）進、書房從 H3（520,800）進 */
  const SUP_NEW = [
    [[840, 370], [812, 370], [790, 370], [790, 330]],
    [[790, 330], [790, 520], [540, 520]],
    [[790, 470], [812, 470], [950, 470]],
    [[790, 520], [790, 560], [690, 560]],
    [[540, 520], [520, 520], [372, 520], [372, 560]],
    [[540, 520], [540, 800], [520, 800], [400, 800]]
  ];
  const HOLES = { old: [['H1', 812, 470], ['H2', 520, 688], ['H3', 520, 772]], new: [['H1', 812, 470], ['H2', 520, 520], ['H3', 520, 800]] };
  /* 各出風口路徑比較（tools/duct-calc.py 算的；Darcy f=0.02、90° 彎頭 K=0.3、分歧 K=1.0 直通 0.2，主幹 Ø150、支管 Ø100，出風口與風門不計） */
  const DUCT_CMP = {
    old: { total: 18.5, L: [4.0, 14], K: [3.7, 9], M: [9.6, 29], S: [9.2, 16], ac: true },
    new: { total: 16.7, L: [4.0, 8], K: [3.7, 14], M: [7.1, 21], S: [9.2, 19], ac: false }
  };
  const DUCTS = {
    get sup() { return cfg.duct === 'old' ? SUP_OLD : SUP_NEW },
    get holes() { return HOLES[cfg.duct === 'old' ? 'old' : 'new'] },
    cmp: DUCT_CMP,
    sup0: [
      [[840, 370], [812, 370], [790, 370], [790, 330]],
      [[790, 330], [790, 560], [690, 560]],
      [[790, 470], [812, 470], [950, 470]],
      [[790, 560], [790, 688], [520, 688], [372, 688], [372, 560]],
      [[790, 688], [790, 772], [520, 772], [400, 772], [400, 800]]
    ],
    exh: [
      [[775, 862], [800, 862], [800, 345]],
      [[760, 290], [760, 180], [840, 180]]
    ]
  };

  const SUP_OLD = DUCTS.sup0;
  return {
    ZONES, NODE_NAMES, DUCTS, UNITS, VDBV, VPOS, unit, diagnose, cookTimeline, SCENES, SPD_ORDER, SOURCES, cfg, run, runAt, hoodCE, spdName,
    set(k, v) { if (k in cfg) { cfg[k] = v; save(); } },
    idx: { L, M, K, S, B, OUT_F, OUT_B, COR, NBR }
  };
})();
if (typeof module !== 'undefined') module.exports = VENT;
