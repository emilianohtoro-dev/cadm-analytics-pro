/* =====================================================================
   C.A.D.M. ANALYTICS PRO v4.0 - ESTADO GLOBAL Y AGREGACIÓN DE DATOS
   Club Atlético Defensores de Moreno | MM - SUPERIOR 2026 - CABB / FEBAMBA
   ===================================================================== */

const APP_STATE = {
  currentTab: 'dashboard',
  matchFilter: 'ALL',
  condicionFilter: 'ALL',
  resultadoFilter: 'ALL',
  roleFilter: 'ALL',
  posFilter: 'ALL',
  searchQuery: '',
  sortKey: 'pts',
  sortAsc: false,
  rivalMatchKey: 'P1',
  lineup: {
    PG: 'BERTOGLIO',
    SG: 'DUARTE',
    SF: 'FENTE',
    PF: 'CHAVES',
    C: 'PAZ_ROJAS'
  },
  courtPositions: {
    PG: { x: 50, y: 74 },
    SG: { x: 84, y: 50 },
    SF: { x: 14, y: 34 },
    PF: { x: 82, y: 22 },
    C: { x: 46, y: 26 }
  },
  drawTool: 'move',
  drawnVectors: [],
  compPlayerA: 'FENTE',
  compPlayerB: 'ESPOSITO'
};

function loadSavedState() {
  try {
    const raw = localStorage.getItem('cadm_app_real_2026_v1');
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.lineup && saved.lineup.PG) APP_STATE.lineup = saved.lineup;
  } catch (e) {}
}

function saveState() {
  try {
    localStorage.setItem('cadm_app_real_2026_v1', JSON.stringify({
      lineup: APP_STATE.lineup
    }));
  } catch (e) {}
}

function showToast(title, message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const colors = {
    info: 'border-sky-500/50 bg-slate-900/95 text-sky-300',
    success: 'border-emerald-500/50 bg-slate-900/95 text-emerald-300',
    warning: 'border-amber-500/50 bg-slate-900/95 text-amber-300',
    error: 'border-rose-500/60 bg-slate-900/95 text-rose-300'
  };
  const icons = {
    info: 'info',
    success: 'check-circle-2',
    warning: 'alert-triangle',
    error: 'shield-alert'
  };
  const toast = document.createElement('div');
  toast.className = `flex items-start gap-3 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-md transition-all duration-300 max-w-sm ${colors[type] || colors.info}`;
  toast.innerHTML = `
    <i data-lucide="${icons[type] || 'info'}" class="w-5 h-5 shrink-0 mt-0.5"></i>
    <div class="text-xs">
      <p class="font-bold text-white">${title}</p>
      <p class="text-slate-300 mt-0.5 leading-snug">${message}</p>
    </div>
  `;
  container.appendChild(toast);
  if (window.lucide) lucide.createIcons();
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    setTimeout(() => toast.remove(), 280);
  }, 3800);
}

// Fórmula Oficial: True Shooting % = PTS / (2 * (FGA + 0.44 * FTA)) * 100
function computeTS(pts, fga, fta) {
  const tsa = 2 * (fga + 0.44 * fta);
  if (tsa <= 0) return 0;
  return (pts / tsa) * 100;
}

function formatMinToMMSS(decMin) {
  const totalSec = Math.round(decMin * 60);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function getActiveMatchKeys() {
  const allKeys = ['P1', 'P2', 'P3', 'P4', 'P5'];
  return allKeys.filter(k => {
    const meta = MATCHES_CATALOG[k];
    if (!meta) return false;
    if (APP_STATE.matchFilter !== 'ALL' && APP_STATE.matchFilter !== k) return false;
    if (APP_STATE.condicionFilter !== 'ALL' && meta.condicion !== APP_STATE.condicionFilter) return false;
    if (APP_STATE.resultadoFilter !== 'ALL' && meta.resultado !== APP_STATE.resultadoFilter) return false;
    return true;
  });
}

function getAggregatedPlayers(overrideOptions = {}) {
  const matchKeys = overrideOptions.matchKeys || getActiveMatchKeys();
  const roleKey = overrideOptions.roleFilter !== undefined ? overrideOptions.roleFilter : APP_STATE.roleFilter;
  const posKey = overrideOptions.posFilter !== undefined ? overrideOptions.posFilter : APP_STATE.posFilter;
  const query = overrideOptions.searchQuery !== undefined ? overrideOptions.searchQuery : APP_STATE.searchQuery;
  const includeZeroMin = overrideOptions.includeZeroMin !== undefined ? overrideOptions.includeZeroMin : false;

  let list = PLAYERS_BASE.map(p => {
    let pj = 0;
    let convocado = 0;
    let min = 0, pts = 0, t2m = 0, t2a = 0, t3m = 0, t3a = 0, ftm = 0, fta = 0;
    let rebDef = 0, rebOf = 0, reb = 0, ast = 0, rec = 0, per = 0, tapC = 0, tapR = 0, fc = 0, fr = 0, val = 0, masMenos = 0;

    matchKeys.forEach(k => {
      const g = p.games[k];
      if (!g) return;
      convocado++;
      if (g.min > 0) pj++;
      min += g.min;
      pts += g.pts;
      t2m += g.t2m; t2a += g.t2a;
      t3m += g.t3m; t3a += g.t3a;
      ftm += g.ftm; fta += g.fta;
      rebDef += g.rebDef; rebOf += g.rebOf; reb += g.reb;
      ast += g.ast; rec += g.rec; per += g.per;
      tapC += g.tapC; tapR += g.tapR;
      fc += g.fc; fr += g.fr;
      val += g.val;
      masMenos += g.masMenos;
    });

    const fgm = t2m + t3m;
    const fga = t2a + t3a;
    const t2Pct = t2a > 0 ? Math.round((t2m / t2a) * 100) : 0;
    const t3Pct = t3a > 0 ? Math.round((t3m / t3a) * 100) : 0;
    const ftPct = fta > 0 ? Math.round((ftm / fta) * 100) : 0;
    const ts = computeTS(pts, fga, fta);
    const efg = fga > 0 ? ((fgm + 0.5 * t3m) / fga) * 100 : 0;

    const gamesDivisor = pj > 0 ? pj : (convocado > 0 ? convocado : 1);
    const minPj = min / gamesDivisor;
    const ptsPj = pts / gamesDivisor;
    const fgaPj = fga / gamesDivisor;
    const rebPj = reb / gamesDivisor;
    const astPj = ast / gamesDivisor;
    const valPj = val / gamesDivisor;

    const pts40 = min > 0 ? (pts / min) * 40 : 0;
    const reb40 = min > 0 ? (reb / min) * 40 : 0;
    const ast40 = min > 0 ? (ast / min) * 40 : 0;
    const val40 = min > 0 ? (val / min) * 40 : 0;

    let fatigueStatus = 'Óptima';
    let fatigueColor = 'emerald';
    if (minPj >= 27.5) {
      fatigueStatus = 'Alta (Núcleo)';
      fatigueColor = 'rose';
    } else if (minPj >= 20.0) {
      fatigueStatus = 'Moderada';
      fatigueColor = 'amber';
    }

    return {
      id: p.id,
      dorsal: p.dorsal,
      dorsalesActa: p.dorsalesActa,
      nombre: p.nombre,
      nombreCorto: p.nombreCorto,
      pos: p.pos,
      posCode: p.posCode,
      rol: p.rol,
      especialidad: p.especialidad,
      season2026: p.season2026,
      pj,
      convocado,
      min: Number(min.toFixed(1)),
      minMMSS: formatMinToMMSS(min),
      minPj: Number(minPj.toFixed(1)),
      pts,
      ptsPj: Number(ptsPj.toFixed(1)),
      t2m, t2a, t2Pct,
      t3m, t3a, t3Pct,
      ftm, fta, ftPct,
      fgm, fga,
      fgaPj: Number(fgaPj.toFixed(1)),
      ts: Number(ts.toFixed(1)),
      efg: Number(efg.toFixed(1)),
      rebDef, rebOf, reb,
      rebPj: Number(rebPj.toFixed(1)),
      ast,
      astPj: Number(astPj.toFixed(1)),
      rec, per, tapC, tapR, fc, fr,
      val,
      valPj: Number(valPj.toFixed(1)),
      masMenos,
      pts40: Number(pts40.toFixed(1)),
      reb40: Number(reb40.toFixed(1)),
      ast40: Number(ast40.toFixed(1)),
      val40: Number(val40.toFixed(1)),
      fatigueStatus,
      fatigueColor
    };
  });

  if (matchKeys.length === 1 && !includeZeroMin) {
    const mk = matchKeys[0];
    list = list.filter(item => {
      const rawP = PLAYERS_BASE.find(x => x.id === item.id);
      return rawP && rawP.games[mk] !== undefined;
    });
  } else if (!includeZeroMin) {
    list = list.filter(item => item.convocado > 0);
  }

  if (roleKey !== 'ALL') {
    list = list.filter(item => item.rol === roleKey);
  }
  if (posKey !== 'ALL') {
    list = list.filter(item => item.posCode === posKey);
  }
  if (query && query.trim() !== '') {
    const q = query.toLowerCase().trim();
    list = list.filter(item =>
      item.nombre.toLowerCase().includes(q) ||
      String(item.dorsalesActa).toLowerCase().includes(q) ||
      item.pos.toLowerCase().includes(q)
    );
  }

  return list;
}

function getTSBadgeHTML(tsValue, fga = 1, fta = 0) {
  if (fga === 0 && fta === 0) {
    return `<span class="inline-flex items-center px-2 py-0.5 rounded-md font-mono text-xs bg-slate-800 text-slate-400">S/T</span>`;
  }
  const formatted = tsValue.toFixed(1) + '%';
  const lowSampleNote = fga < 12 ? ` · Muestra chica (${fga} FGA)` : '';
  if (tsValue >= 58.0) {
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" title="Élite (>=58%)${lowSampleNote}">${formatted}</span>`;
  } else if (tsValue >= 50.0) {
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40" title="Estándar (50-57.9%)${lowSampleNote}">${formatted}</span>`;
  }
  return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40" title="Bajo (<50%)${lowSampleNote}">${formatted}</span>`;
}

function getPlusMinusBadgeHTML(pm) {
  if (pm > 0) {
    return `<span class="px-2 py-0.5 rounded font-mono font-bold text-xs bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">+${pm}</span>`;
  } else if (pm < 0) {
    return `<span class="px-2 py-0.5 rounded font-mono font-bold text-xs bg-rose-500/15 text-rose-300 border border-rose-500/30">${pm}</span>`;
  }
  return `<span class="px-2 py-0.5 rounded font-mono text-xs bg-slate-800 text-slate-400">0</span>`;
}
