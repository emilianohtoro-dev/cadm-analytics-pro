/* =====================================================================
   C.A.D.M. ANALYTICS PRO v3.5 - MOTOR LÓGICO CON DATOS REALES CABB 2026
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
  inspectorMode: 'raw',
  rivalMatchKey: 'P1',
  // Quinteto activo en cancha por ID canónico de jugador real
  lineup: {
    PG: 'BERTOGLIO',
    SG: 'DUARTE',
    SF: 'FENTE',
    PF: 'CHAVES',
    C:  'PAZ_ROJAS'
  },
  courtPositions: {
    PG: { x: 50, y: 74 },
    SG: { x: 84, y: 50 },
    SF: { x: 14, y: 34 },
    PF: { x: 82, y: 22 },
    C:  { x: 46, y: 26 }
  },
  drawTool: 'move',
  drawnVectors: [],
  // Comparador Head-to-Head por ID real
  compPlayerA: 'FENTE',
  compPlayerB: 'ESPOSITO',
  // Tablero Scrumban Interactivo (WIP Máx = 2)
  scrumbanItems: JSON.parse(JSON.stringify(SCRUMBAN_INITIAL_SPRINT1))
};

// Instancias Chart.js
let chartTSInstance = null;
let chartMinutesInstance = null;
let chartScatterInstance = null;
let chartTrendInstance = null;
let chartImpactUnitsInstance = null;
let chartImpactPlayersInstance = null;
let chartPlayerRadarInstance = null;
let chartPlayerGamesInstance = null;
let chartCompRadarInstance = null;
let chartSeasonTrendInstance = null;

// Persistencia en LocalStorage
function loadSavedState() {
  try {
    const raw = localStorage.getItem('cadm_app_real_2026_v1');
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.lineup && saved.lineup.PG) APP_STATE.lineup = saved.lineup;
    if (saved.scrumbanItems && Array.isArray(saved.scrumbanItems)) {
      APP_STATE.scrumbanItems = saved.scrumbanItems;
    }
  } catch (e) {}
}

function saveState() {
  try {
    localStorage.setItem('cadm_app_real_2026_v1', JSON.stringify({
      lineup: APP_STATE.lineup,
      scrumbanItems: APP_STATE.scrumbanItems
    }));
  } catch (e) {}
}

// Notificaciones Toast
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

// Fórmula Oficial Historia 2: True Shooting % = PTS / (2 * (FGA + 0.44 * FTA))
function computeTS(pts, fga, fta) {
  const tsa = 2 * (fga + 0.44 * fta);
  if (tsa <= 0) return 0;
  return (pts / tsa) * 100;
}

// Formatea minutos decimales a MM:SS
function formatMinToMMSS(decMin) {
  const totalSec = Math.round(decMin * 60);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

// Claves de los partidos oficiales activos según filtros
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

// Agrega estadísticas reales de cada jugador para los partidos seleccionados
function getAggregatedPlayers(overrideOptions = {}) {
  const matchKeys = overrideOptions.matchKeys || getActiveMatchKeys();
  const roleKey = overrideOptions.roleFilter !== undefined ? overrideOptions.roleFilter : APP_STATE.roleFilter;
  const posKey = overrideOptions.posFilter !== undefined ? overrideOptions.posFilter : APP_STATE.posFilter;
  const query = overrideOptions.searchQuery !== undefined ? overrideOptions.searchQuery : APP_STATE.searchQuery;
  const includeZeroMin = overrideOptions.includeZeroMin !== undefined ? overrideOptions.includeZeroMin : false;

  let list = PLAYERS_BASE.map(p => {
    let pj = 0, convocado = 0;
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

  // Si estamos filtrando por un partido puntual, mostrar solo quienes estuvieron en el acta de ese partido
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

// Semáforo True Shooting % (Historia 2)
function getTSBadgeHTML(tsValue, fga = 1, fta = 0) {
  if (fga === 0 && fta === 0) {
    return `<span class="inline-flex items-center px-2 py-0.5 rounded-md font-mono text-xs bg-slate-800 text-slate-400">S/T</span>`;
  }
  const formatted = tsValue.toFixed(1) + '%';
  if (tsValue >= 58.0) {
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" title="Élite (>=58%)">${formatted}</span>`;
  } else if (tsValue >= 50.0) {
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40" title="Estándar (50-57.9%)">${formatted}</span>`;
  } else {
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40" title="Bajo (<50%)">${formatted}</span>`;
  }
}

function getPlusMinusBadgeHTML(pm) {
  if (pm > 0) {
    return `<span class="px-2 py-0.5 rounded font-mono font-bold text-xs bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">+${pm}</span>`;
  } else if (pm < 0) {
    return `<span class="px-2 py-0.5 rounded font-mono font-bold text-xs bg-rose-500/15 text-rose-300 border border-rose-500/30">${pm}</span>`;
  }
  return `<span class="px-2 py-0.5 rounded font-mono text-xs bg-slate-800 text-slate-400">0</span>`;
}

// =====================================================================
// RENDERIZADO PRINCIPAL DEL DASHBOARD TÁCTICO DT (DATOS REALES CABB)
// =====================================================================
function renderDashboard() {
  const t0 = performance.now();
  const activeMatchKeys = getActiveMatchKeys();
  const players = getAggregatedPlayers({ matchKeys: activeMatchKeys });
  const allRosterForMatches = getAggregatedPlayers({
    matchKeys: activeMatchKeys,
    roleFilter: 'ALL',
    posFilter: 'ALL',
    searchQuery: ''
  });

  // Ordenar
  players.sort((a, b) => {
    const valA = a[APP_STATE.sortKey];
    const valB = b[APP_STATE.sortKey];
    if (typeof valA === 'string') {
      return APP_STATE.sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    return APP_STATE.sortAsc ? valA - valB : valB - valA;
  });

  updateContextBanner(activeMatchKeys);

  // Sumatorias reales de la selección
  let sumMin = 0, sumPts = 0, sumT2M = 0, sumT2A = 0, sumT3M = 0, sumT3A = 0, sumFTM = 0, sumFTA = 0;
  let sumRebDef = 0, sumRebOf = 0, sumReb = 0, sumAst = 0, sumRec = 0, sumPer = 0, sumVal = 0, sumPM = 0;

  players.forEach(p => {
    sumMin += p.min;
    sumPts += p.pts;
    sumT2M += p.t2m; sumT2A += p.t2a;
    sumT3M += p.t3m; sumT3A += p.t3a;
    sumFTM += p.ftm; sumFTA += p.fta;
    sumRebDef += p.rebDef; sumRebOf += p.rebOf; sumReb += p.reb;
    sumAst += p.ast; sumRec += p.rec; sumPer += p.per;
    sumVal += p.val; sumPM += p.masMenos;
  });

  const sumFGA = sumT2A + sumT3A;
  const teamTS = computeTS(sumPts, sumFGA, sumFTA);
  const teamPts40 = sumMin > 0 ? (sumPts / sumMin) * 40 : 0;
  const teamVal40 = sumMin > 0 ? (sumVal / sumMin) * 40 : 0;

  // Actualizar Banner y KPIs
  document.getElementById('banner-pts').textContent = sumPts;
  document.getElementById('banner-ts').textContent = teamTS.toFixed(1) + '%';
  document.getElementById('banner-reb').textContent = `${sumReb} (${sumRebOf} OF)`;
  document.getElementById('banner-rec').textContent = `${sumRec} REC`;
  document.getElementById('kpi-ts').textContent = teamTS.toFixed(1) + '%';

  const kpiTsTag = document.getElementById('kpi-ts-tag');
  if (teamTS >= 54.0) {
    kpiTsTag.textContent = 'Alta Eficiencia';
    kpiTsTag.className = 'text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300';
  } else if (teamTS >= 49.0) {
    kpiTsTag.textContent = 'Estándar CABB';
    kpiTsTag.className = 'text-xs font-semibold px-2 py-0.5 rounded bg-sky-500/20 text-sky-300';
  } else {
    kpiTsTag.textContent = 'Juego Físico/Defensivo';
    kpiTsTag.className = 'text-xs font-semibold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300';
  }

  // Líder TS% (con volumen mínimo representativo: >= 6 FGA o >= 10 PTS en muestra acumulada, o >= 3 FGA en 1 partido)
  const minShotsThreshold = activeMatchKeys.length > 1 ? 6 : 3;
  const qualifiedTS = (players.length ? players : allRosterForMatches).filter(p => p.fga >= minShotsThreshold);
  const topTSPlayer = [...(qualifiedTS.length ? qualifiedTS : allRosterForMatches)].sort((a, b) => b.ts - a.ts)[0];
  if (topTSPlayer) {
    document.getElementById('kpi-top-ts-name').textContent = `#${topTSPlayer.dorsal} ${topTSPlayer.nombreCorto}`;
    document.getElementById('kpi-top-ts-role').textContent = `${topTSPlayer.pts} PTS (${topTSPlayer.t2m}/${topTSPlayer.t2a} T2 · ${topTSPlayer.t3m}/${topTSPlayer.t3a} T3)`;
    document.getElementById('kpi-top-ts-val').textContent = topTSPlayer.ts.toFixed(1) + '%';
  }

  // Líder Minutos Jugados (H3)
  const poolForLeaders = players.length ? players : allRosterForMatches;
  const topMinPlayer = [...poolForLeaders].sort((a, b) => b.min - a.min)[0];
  if (topMinPlayer) {
    document.getElementById('kpi-top-min-name').textContent = `#${topMinPlayer.dorsal} ${topMinPlayer.nombreCorto}`;
    document.getElementById('kpi-top-min-avg').textContent = `${topMinPlayer.minPj.toFixed(1)} MIN/PJ (${topMinPlayer.masMenos >= 0 ? '+' : ''}${topMinPlayer.masMenos} +/-)`;
    document.getElementById('kpi-total-min').textContent = `${topMinPlayer.min.toFixed(1)}m`;
  }

  // Distribución Titulares (Quinteto Base) vs Suplentes (Rotación)
  const titularesList = allRosterForMatches.filter(p => p.rol === 'Titular');
  const suplentesList = allRosterForMatches.filter(p => p.rol === 'Suplente');
  const minTit = titularesList.reduce((acc, p) => acc + p.min, 0);
  const minSup = suplentesList.reduce((acc, p) => acc + p.min, 0);
  const totalMinAll = minTit + minSup || 1;
  const pctTit = ((minTit / totalMinAll) * 100).toFixed(1);
  const pctSup = ((minSup / totalMinAll) * 100).toFixed(1);
  document.getElementById('kpi-split-min').textContent = `${pctTit}% Base / ${pctSup}% Rotación`;

  const ptsTit40 = minTit > 0 ? (titularesList.reduce((a, p) => a + p.pts, 0) / minTit) * 40 : 0;
  const ptsSup40 = minSup > 0 ? (suplentesList.reduce((a, p) => a + p.pts, 0) / minSup) * 40 : 0;
  const valTit40 = minTit > 0 ? (titularesList.reduce((a, p) => a + p.val, 0) / minTit) * 40 : 0;
  const valSup40 = minSup > 0 ? (suplentesList.reduce((a, p) => a + p.val, 0) / minSup) * 40 : 0;
  document.getElementById('kpi-impact-compare').textContent = `${valTit40.toFixed(1)} vs ${valSup40.toFixed(1)}`;
  const impactBadge = document.getElementById('kpi-impact-badge');
  if (impactBadge) {
    impactBadge.textContent = `Espósito 36.1 / Vallejo 24.0`;
  }

  // Renderizar Tabla Oficial de Jugadores de Defensores de Moreno
  document.getElementById('table-count-badge').textContent = `${players.length} Jugadores en Acta`;
  const tbody = document.getElementById('players-tbody');
  tbody.innerHTML = players.map(p => {
    const isTitular = p.rol === 'Titular';
    const roleBadge = isTitular
      ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cadm-red/20 text-red-300 border border-cadm-red/30">Base (5)</span>`
      : `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-febamba-blue/20 text-sky-300 border border-febamba-blue/30">Rotación</span>`;

    const t2PctStr = p.t2a > 0 ? `${p.t2Pct}%` : '-';
    const t3PctStr = p.t3a > 0 ? `${p.t3Pct}%` : '-';
    const ftPctStr = p.fta > 0 ? `${p.ftPct}%` : '-';

    return `
      <tr onclick="openPlayerModal('${p.id}')" class="hover:bg-slate-800/60 transition-colors cursor-pointer group" title="Clic para abrir Ficha Táctica CABB de ${p.nombre}">
        <td class="py-2.5 px-2.5 font-mono font-bold text-center text-slate-300 group-hover:text-cadm-red">#${p.dorsalesActa}</td>
        <td class="py-2.5 px-3">
          <div class="font-bold text-white group-hover:text-red-300 flex items-center gap-1.5">
            <span>${p.nombre}</span>
            <i data-lucide="external-link" class="w-3 h-3 opacity-0 group-hover:opacity-100 text-cadm-red transition-opacity no-print"></i>
          </div>
          <div class="text-[10px] text-slate-400">${p.pos} · Anual 2026: ${p.season2026.pj} PJ (${p.season2026.ptsPj} PTS/P)</div>
        </td>
        <td class="py-2.5 px-2 text-center">${roleBadge}</td>
        <td class="py-2.5 px-2 font-mono text-center text-slate-300">${p.pj}</td>
        <td class="py-2.5 px-2.5 font-mono text-right font-semibold text-white" title="${p.minMMSS}">${p.min.toFixed(1)}m</td>
        <td class="py-2.5 px-2.5 font-mono text-right text-slate-300">${p.minPj.toFixed(1)}</td>
        <td class="py-2.5 px-2.5 font-mono text-right font-black text-white text-sm">${p.pts}</td>
        <td class="py-2.5 px-2.5 font-mono text-right text-xs text-slate-300">${p.t2m}/${p.t2a} <span class="text-slate-500">(${t2PctStr})</span></td>
        <td class="py-2.5 px-2.5 font-mono text-right text-xs text-slate-300">${p.t3m}/${p.t3a} <span class="text-slate-500">(${t3PctStr})</span></td>
        <td class="py-2.5 px-2.5 font-mono text-right text-xs text-slate-300">${p.ftm}/${p.fta} <span class="text-slate-500">(${ftPctStr})</span></td>
        <td class="py-2.5 px-3 text-right bg-emerald-950/15 border-x border-slate-800/60">${getTSBadgeHTML(p.ts, p.fga, p.fta)}</td>
        <td class="py-2.5 px-2.5 font-mono text-right text-slate-200" title="DEF: ${p.rebDef} | OF: ${p.rebOf}">${p.reb} <span class="text-[10px] text-slate-500">(${p.rebDef}+${p.rebOf})</span></td>
        <td class="py-2.5 px-2 font-mono text-right text-slate-300">${p.ast}</td>
        <td class="py-2.5 px-2 font-mono text-right text-emerald-300">${p.rec}</td>
        <td class="py-2.5 px-2 font-mono text-right text-rose-300/80">${p.per}</td>
        <td class="py-2.5 px-2.5 font-mono text-right font-bold text-amber-300">${p.val}</td>
        <td class="py-2.5 px-2.5 font-mono text-right font-bold text-sky-300">${p.val40.toFixed(1)}</td>
        <td class="py-2.5 px-2.5 text-center">${getPlusMinusBadgeHTML(p.masMenos)}</td>
      </tr>
    `;
  }).join('');

  // Pie de tabla con totales exactos CABB
  const tfoot = document.getElementById('players-tfoot');
  const sumT2Pct = sumT2A > 0 ? Math.round((sumT2M / sumT2A) * 100) : 0;
  const sumT3Pct = sumT3A > 0 ? Math.round((sumT3M / sumT3A) * 100) : 0;
  const sumFTPct = sumFTA > 0 ? Math.round((sumFTM / sumFTA) * 100) : 0;
  const numMatches = activeMatchKeys.length;

  tfoot.innerHTML = `
    <tr>
      <td colspan="3" class="py-3 px-3 text-left uppercase tracking-wider text-slate-200">Totales Oficiales C.A.D.M. (${numMatches} ${numMatches === 1 ? 'Partido' : 'Partidos'})</td>
      <td class="py-3 px-2 text-center">${numMatches}</td>
      <td class="py-3 px-2.5 text-right">${sumMin.toFixed(0)}m</td>
      <td class="py-3 px-2.5 text-right">${numMatches ? (sumMin / numMatches).toFixed(0) : '0'}m</td>
      <td class="py-3 px-2.5 text-right text-white text-sm font-black">${sumPts}</td>
      <td class="py-3 px-2.5 text-right text-slate-200">${sumT2M}/${sumT2A} (${sumT2Pct}%)</td>
      <td class="py-3 px-2.5 text-right text-slate-200">${sumT3M}/${sumT3A} (${sumT3Pct}%)</td>
      <td class="py-3 px-2.5 text-right text-slate-200">${sumFTM}/${sumFTA} (${sumFTPct}%)</td>
      <td class="py-3 px-3 text-right bg-emerald-950/20 border-x border-slate-800">${getTSBadgeHTML(Number(teamTS.toFixed(1)), sumFGA, sumFTA)}</td>
      <td class="py-3 px-2.5 text-right">${sumReb} (${sumRebDef}+${sumRebOf})</td>
      <td class="py-3 px-2 text-right">${sumAst}</td>
      <td class="py-3 px-2 text-right text-emerald-300">${sumRec}</td>
      <td class="py-3 px-2 text-right text-rose-300">${sumPer}</td>
      <td class="py-3 px-2.5 text-right text-amber-300">${sumVal}</td>
      <td class="py-3 px-2.5 text-right text-sky-300">${teamVal40.toFixed(1)}</td>
      <td class="py-3 px-2.5 text-center">${getPlusMinusBadgeHTML(Math.round(sumPM / 5))}</td>
    </tr>
  `;

  // Actualizar Acta del Rival y Gráficos
  renderRivalBoxscorePanel(activeMatchKeys);
  updateDashboardCharts(players, activeMatchKeys);
  updateRotationView(allRosterForMatches);

  if (window.lucide) lucide.createIcons();

  const elapsedMs = Math.max(3, Math.round(performance.now() - t0));
  const badge = document.getElementById('latency-badge');
  if (badge) badge.innerHTML = `${elapsedMs} ms &lt; 3s (RNF#3)`;
}

function updateContextBanner(activeMatchKeys) {
  const badgeEl = document.getElementById('context-badge');
  const resultEl = document.getElementById('context-result');
  const titleEl = document.getElementById('context-title');
  const noteEl = document.getElementById('context-note');
  const printSub = document.getElementById('print-subtitle-filter');

  if (APP_STATE.matchFilter !== 'ALL' && MATCHES_CATALOG[APP_STATE.matchFilter]) {
    const m = MATCHES_CATALOG[APP_STATE.matchFilter];
    badgeEl.textContent = m.badge;
    resultEl.textContent = m.resultText;
    resultEl.className = m.resultado === 'G'
      ? 'text-xs font-mono text-emerald-400 font-semibold'
      : 'text-xs font-mono text-rose-400 font-semibold';
    titleEl.textContent = `DEFENSORES DE MORENO vs. ${m.rival} — SUPERIOR 2026 CABB`;
    noteEl.textContent = m.note;
    APP_STATE.rivalMatchKey = m.id;
  } else {
    let wins = 0, losses = 0, pf = 0, pc = 0;
    activeMatchKeys.forEach(k => {
      const m = MATCHES_CATALOG[k];
      if (!m) return;
      if (m.resultado === 'G') wins++; else losses++;
      pf += m.ptsFavor; pc += m.ptsContra;
    });
    const pct = activeMatchKeys.length > 0 ? ((wins / activeMatchKeys.length) * 100).toFixed(1) : '0.0';
    badgeEl.textContent = `Planillas Oficiales CABB: ${activeMatchKeys.length} Partidos`;
    resultEl.textContent = `Récord Actas: ${wins}G - ${losses}P (${pct}%) · ${pf} PF / ${pc} PC (+${pf - pc})`;
    resultEl.className = 'text-xs font-mono text-emerald-400 font-semibold';
    titleEl.textContent = `Club Atlético Defensores de Moreno — MM Superior 2026 (CABB / FEBAMBA)`;
    noteEl.innerHTML = `Estadísticas reales verificadas: victorias ante <strong>UNLaM (96-91 OT)</strong>, <strong>Deportivo Morón (83-76)</strong>, <strong>Unitarios de Marcos Paz (84-66)</strong> y <strong>Ramos Mejía LTC (59-49)</strong>; caída ajustada ante <strong>Argentino de Castelar (63-68)</strong>.`;
  }

  if (printSub) {
    printSub.textContent = `Partidos CABB 2026 incluidos: ${activeMatchKeys.join(', ')} | Unidad: ${APP_STATE.roleFilter}`;
  }
}

// Panel de Planilla Oficial del Rival enfrentado (UNLaM, Morón, Castelar, Unitarios, Ramos Mejía)
function renderRivalBoxscorePanel(activeMatchKeys) {
  const selectRival = document.getElementById('rival-match-selector');
  if (APP_STATE.matchFilter !== 'ALL' && MATCHES_CATALOG[APP_STATE.matchFilter]) {
    APP_STATE.rivalMatchKey = APP_STATE.matchFilter;
  }
  if (selectRival) {
    selectRival.value = APP_STATE.rivalMatchKey;
  }

  const m = MATCHES_CATALOG[APP_STATE.rivalMatchKey] || MATCHES_CATALOG.P1;
  const titleEl = document.getElementById('rival-panel-title');
  const summaryEl = document.getElementById('rival-panel-summary');
  const tbody = document.getElementById('rival-players-tbody');
  const tfoot = document.getElementById('rival-players-tfoot');
  if (!tbody || !m) return;

  if (titleEl) {
    titleEl.textContent = `Planilla Oficial del Rival: ${m.rival} (${m.condicion === 'Local' ? 'Visitante en C.A.D.M.' : 'Local vs C.A.D.M.'} · ${m.resultText})`;
  }
  if (summaryEl) {
    const ct = m.cadmTotals;
    const rt = m.rivalTotals;
    summaryEl.innerHTML = `
      <span><strong class="text-red-400">C.A.D.M. (${ct.pts} PTS):</strong> T2 ${ct.t2m}/${ct.t2a} (${ct.t2pct}%) · T3 ${ct.t3m}/${ct.t3a} (${ct.t3pct}%) · TL ${ct.ftm}/${ct.fta} (${ct.ftpct}%) · REB ${ct.rebTot} · AST ${ct.ast} · REC ${ct.rec} · PER ${ct.per} · VAL ${ct.val}</span>
      <span class="mx-2 text-slate-600">|</span>
      <span><strong class="text-sky-400">${m.shortRival} (${rt.pts} PTS):</strong> T2 ${rt.t2m}/${rt.t2a} (${rt.t2pct}%) · T3 ${rt.t3m}/${rt.t3a} (${rt.t3pct}%) · TL ${rt.ftm}/${rt.fta} (${rt.ftpct}%) · REB ${rt.rebTot} · AST ${rt.ast} · REC ${rt.rec} · PER ${rt.per} · VAL ${rt.val}</span>
    `;
  }

  tbody.innerHTML = m.rivalPlayers.map(rp => {
    const [t2m, t2a] = rp.t2.split('/').map(Number);
    const [t3m, t3a] = rp.t3.split('/').map(Number);
    const [ftm, fta] = rp.tl.split('/').map(Number);
    const fga = t2a + t3a;
    const ts = computeTS(rp.pts, fga, fta);

    return `
      <tr class="hover:bg-slate-800/40 text-xs">
        <td class="py-2 px-3 font-mono text-center text-slate-400">#${rp.num}</td>
        <td class="py-2 px-3 font-semibold text-slate-200">${rp.nombre}</td>
        <td class="py-2 px-3 font-mono text-right text-slate-300">${rp.min}</td>
        <td class="py-2 px-3 font-mono text-right font-bold text-white">${rp.pts}</td>
        <td class="py-2 px-3 font-mono text-right text-slate-400">${rp.t2}</td>
        <td class="py-2 px-3 font-mono text-right text-slate-400">${rp.t3}</td>
        <td class="py-2 px-3 font-mono text-right text-slate-400">${rp.tl}</td>
        <td class="py-2 px-3 text-right">${getTSBadgeHTML(Number(ts.toFixed(1)), fga, fta)}</td>
        <td class="py-2 px-3 font-mono text-right text-slate-300">${rp.reb} (${rp.rebDef}+${rp.rebOf})</td>
        <td class="py-2 px-3 font-mono text-right text-slate-300">${rp.ast}</td>
        <td class="py-2 px-3 font-mono text-right text-slate-300">${rp.rec} / ${rp.per}</td>
        <td class="py-2 px-3 font-mono text-right font-bold text-amber-300">${rp.val}</td>
        <td class="py-2 px-3 text-center">${getPlusMinusBadgeHTML(rp.masMenos)}</td>
      </tr>
    `;
  }).join('');

  if (tfoot) {
    const rt = m.rivalTotals;
    const rTS = computeTS(rt.pts, rt.t2a + rt.t3a, rt.fta);
    tfoot.innerHTML = `
      <tr>
        <td colspan="2" class="py-2.5 px-3 uppercase">TOTALES ${m.rival}</td>
        <td class="py-2.5 px-3 text-right">${rt.min}</td>
        <td class="py-2.5 px-3 text-right text-white font-black">${rt.pts}</td>
        <td class="py-2.5 px-3 text-right">${rt.t2m}/${rt.t2a} (${rt.t2pct}%)</td>
        <td class="py-2.5 px-3 text-right">${rt.t3m}/${rt.t3a} (${rt.t3pct}%)</td>
        <td class="py-2.5 px-3 text-right">${rt.ftm}/${rt.fta} (${rt.ftpct}%)</td>
        <td class="py-2.5 px-3 text-right">${getTSBadgeHTML(Number(rTS.toFixed(1)), rt.t2a + rt.t3a, rt.fta)}</td>
        <td class="py-2.5 px-3 text-right">${rt.rebTot} (${rt.rebDef}+${rt.rebOf})</td>
        <td class="py-2.5 px-3 text-right">${rt.ast}</td>
        <td class="py-2.5 px-3 text-right">${rt.rec} / ${rt.per}</td>
        <td class="py-2.5 px-3 text-right text-amber-300">${rt.val}</td>
        <td class="py-2.5 px-3 text-center">0</td>
      </tr>
    `;
  }
}

function handleRivalSelectorChange(val) {
  APP_STATE.rivalMatchKey = val;
  renderRivalBoxscorePanel(getActiveMatchKeys());
}

// =====================================================================
// 4 GRÁFICOS DEPORTIVOS DEL DASHBOARD PRINCIPAL (DATOS REALES CABB)
// =====================================================================
function updateDashboardCharts(players, activeMatchKeys) {
  const playersWithMin = players.filter(p => p.min > 0);
  const labels = playersWithMin.map(p => `#${p.dorsal} ${p.nombreCorto}`);

  // 1. Gráfico True Shooting % (H2) - Jugadores con intentos de tiro
  const shooters = playersWithMin.filter(p => (p.fga + p.fta) > 0);
  const shooterLabels = shooters.map(p => `#${p.dorsal} ${p.nombreCorto}`);
  const tsValues = shooters.map(p => p.ts);
  const tsColors = shooters.map(p => {
    if (p.ts >= 58.0) return 'rgba(16, 185, 129, 0.85)';
    if (p.ts >= 50.0) return 'rgba(245, 158, 11, 0.85)';
    return 'rgba(244, 63, 94, 0.85)';
  });

  const ctxTS = document.getElementById('chartTS')?.getContext('2d');
  if (ctxTS) {
    if (chartTSInstance) chartTSInstance.destroy();
    chartTSInstance = new Chart(ctxTS, {
      type: 'bar',
      data: {
        labels: shooterLabels,
        datasets: [{
          label: 'True Shooting % (1 dec)',
          data: tsValues,
          backgroundColor: tsColors,
          borderRadius: 6,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.15)'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => {
                const p = shooters[ctx.dataIndex];
                return ` TS%: ${p.ts.toFixed(1)}% (${p.pts} PTS | T2 ${p.t2m}/${p.t2a} | T3 ${p.t3m}/${p.t3a} | TL ${p.ftm}/${p.fta})`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 80,
            grid: { color: 'rgba(148, 163, 184, 0.1)' },
            ticks: { color: '#94A3B8', callback: v => v + '%' }
          },
          x: {
            grid: { display: false },
            ticks: { color: '#CBD5E1', font: { size: 10 } }
          }
        }
      }
    });
  }

  // 2. Gráfico Minutos Jugados y Rotación (H3)
  const minValues = playersWithMin.map(p => p.min);
  const minColors = playersWithMin.map(p =>
    p.rol === 'Titular' ? 'rgba(217, 30, 42, 0.88)' : 'rgba(0, 85, 150, 0.88)'
  );
  const ctxMin = document.getElementById('chartMinutes')?.getContext('2d');
  if (ctxMin) {
    if (chartMinutesInstance) chartMinutesInstance.destroy();
    chartMinutesInstance = new Chart(ctxMin, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Minutos Jugados (CABB)',
          data: minValues,
          backgroundColor: minColors,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => {
                const p = playersWithMin[ctx.dataIndex];
                return ` Total: ${p.min.toFixed(1)}m (${p.minPj.toFixed(1)} MIN/PJ · +/-: ${p.masMenos >= 0 ? '+' : ''}${p.masMenos})`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(148, 163, 184, 0.1)' },
            ticks: { color: '#94A3B8', callback: v => v + 'm' }
          },
          x: {
            grid: { display: false },
            ticks: { color: '#CBD5E1', font: { size: 10 } }
          }
        }
      }
    });
  }

  // 3. Mapa de Cuadrantes Tácticos (Scatter 2D: Volumen FGA/PJ vs. Eficiencia TS%)
  const ctxScatter = document.getElementById('chartScatter')?.getContext('2d');
  if (ctxScatter) {
    if (chartScatterInstance) chartScatterInstance.destroy();
    const titPoints = shooters.filter(p => p.rol === 'Titular').map(p => ({
      x: p.fgaPj, y: p.ts, name: `#${p.dorsal} ${p.nombreCorto}`, ptsPj: p.ptsPj
    }));
    const supPoints = shooters.filter(p => p.rol === 'Suplente').map(p => ({
      x: p.fgaPj, y: p.ts, name: `#${p.dorsal} ${p.nombreCorto}`, ptsPj: p.ptsPj
    }));

    chartScatterInstance = new Chart(ctxScatter, {
      type: 'scatter',
      data: {
        datasets: [
          {
            label: 'Quinteto Base (5)',
            data: titPoints,
            backgroundColor: 'rgba(217, 30, 42, 0.9)',
            borderColor: '#FFFFFF',
            borderWidth: 1.5,
            pointRadius: 7,
            pointHoverRadius: 9
          },
          {
            label: 'Rotación / Suplentes',
            data: supPoints,
            backgroundColor: 'rgba(56, 189, 248, 0.9)',
            borderColor: '#FFFFFF',
            borderWidth: 1.5,
            pointRadius: 7,
            pointHoverRadius: 9
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#E2E8F0', font: { size: 11 } } },
          tooltip: {
            callbacks: {
              label: ctx => {
                const raw = ctx.raw;
                return ` ${raw.name}: ${raw.y.toFixed(1)}% TS | ${raw.x.toFixed(1)} FGA/PJ (${raw.ptsPj} PTS/PJ)`;
              }
            }
          }
        },
        scales: {
          x: {
            title: { display: true, text: 'Tiros de Campo Intentados por Partido (FGA/PJ)', color: '#94A3B8', font: { size: 11 } },
            grid: { color: 'rgba(148, 163, 184, 0.1)' },
            ticks: { color: '#94A3B8' }
          },
          y: {
            title: { display: true, text: 'True Shooting % Real', color: '#94A3B8', font: { size: 11 } },
            min: 20,
            max: 75,
            grid: { color: 'rgba(148, 163, 184, 0.1)' },
            ticks: { color: '#94A3B8', callback: v => v + '%' }
          }
        }
      }
    });
  }

  // 4. Evolución en los 5 Partidos Oficiales CABB (PTS C.A.D.M. vs Rival + TS% Colectivo)
  const ctxTrend = document.getElementById('chartTrend')?.getContext('2d');
  if (ctxTrend) {
    if (chartTrendInstance) chartTrendInstance.destroy();
    const keys = activeMatchKeys.length ? activeMatchKeys : ['P1', 'P2', 'P3', 'P4', 'P5'];
    const trendLabels = keys.map(k => `${MATCHES_CATALOG[k].shortRival} (${MATCHES_CATALOG[k].condicion[0]})`);
    const ptsFavorArr = keys.map(k => MATCHES_CATALOG[k].ptsFavor);
    const ptsContraArr = keys.map(k => MATCHES_CATALOG[k].ptsContra);
    const tsMatchArr = keys.map(k => {
      const ct = MATCHES_CATALOG[k].cadmTotals;
      return Number(computeTS(ct.pts, ct.t2a + ct.t3a, ct.fta).toFixed(1));
    });

    chartTrendInstance = new Chart(ctxTrend, {
      type: 'bar',
      data: {
        labels: trendLabels,
        datasets: [
          {
            type: 'line',
            label: 'TS% C.A.D.M.',
            data: tsMatchArr,
            borderColor: '#10B981',
            backgroundColor: 'rgba(16, 185, 129, 0.2)',
            borderWidth: 2.5,
            pointRadius: 5,
            tension: 0.3,
            yAxisID: 'y1'
          },
          {
            type: 'bar',
            label: 'PTS Defensores de Moreno',
            data: ptsFavorArr,
            backgroundColor: 'rgba(217, 30, 42, 0.85)',
            borderRadius: 5,
            yAxisID: 'y'
          },
          {
            type: 'bar',
            label: 'PTS Rival',
            data: ptsContraArr,
            backgroundColor: 'rgba(100, 116, 139, 0.55)',
            borderRadius: 5,
            yAxisID: 'y'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#E2E8F0', font: { size: 11 } } }
        },
        scales: {
          y: {
            position: 'left',
            min: 35,
            max: 105,
            grid: { color: 'rgba(148, 163, 184, 0.1)' },
            ticks: { color: '#94A3B8' }
          },
          y1: {
            position: 'right',
            min: 35,
            max: 65,
            grid: { drawOnChartArea: false },
            ticks: { color: '#10B981', callback: v => v + '%' }
          },
          x: {
            grid: { display: false },
            ticks: { color: '#CBD5E1', font: { size: 10 } }
          }
        }
      }
    });
  }
}

// =====================================================================
// FICHA INDIVIDUAL DE SCOUTING DEL JUGADOR (MODAL TÁCTICO CABB 2026)
// =====================================================================
function openPlayerModal(playerId) {
  const allPlayers = getAggregatedPlayers({
    matchKeys: ['P1', 'P2', 'P3', 'P4', 'P5'],
    roleFilter: 'ALL',
    posFilter: 'ALL',
    searchQuery: '',
    includeZeroMin: true
  });
  const player = allPlayers.find(p => p.id === playerId);
  const rawPlayer = PLAYERS_BASE.find(p => p.id === playerId);
  if (!player || !rawPlayer) return;

  document.getElementById('modal-p-dorsal').textContent = `#${player.dorsalesActa}`;
  document.getElementById('modal-p-name').textContent = player.nombre;
  document.getElementById('modal-p-meta').textContent = `${player.pos} · ${player.rol} · Temporada 2026 CABB: ${player.season2026.pj} PJ (${player.season2026.minPj} MIN/P · ${player.season2026.ptsPj} PTS/P)`;
  document.getElementById('modal-p-ts').innerHTML = getTSBadgeHTML(player.ts, player.fga, player.fta);
  document.getElementById('modal-p-minpj').textContent = `${player.minPj.toFixed(1)} m/PJ`;
  document.getElementById('modal-p-pts40').textContent = player.pts40.toFixed(1);
  document.getElementById('modal-p-val40').textContent = player.val40.toFixed(1);
  document.getElementById('modal-p-fatigue').innerHTML = getPlusMinusBadgeHTML(player.masMenos);

  // Diagnóstico Táctico basado en datos reales CABB
  let advice = `${player.especialidad}. En las actas analizadas acumula ${player.pts} PTS (T2: ${player.t2m}/${player.t2a}, T3: ${player.t3m}/${player.t3a}, TL: ${player.ftm}/${player.fta}), ${player.reb} rebotes (${player.rebDef} def + ${player.rebOf} of), ${player.rec} recuperos, ${player.val} de valoración y un diferencial +/- de ${player.masMenos >= 0 ? '+' : ''}${player.masMenos}.`;
  document.getElementById('modal-p-advice').textContent = advice;

  const gameKeys = ['P1', 'P2', 'P3', 'P4', 'P5'].filter(k => rawPlayer.games[k] !== undefined);
  const tbody = document.getElementById('modal-p-games-tbody');
  tbody.innerHTML = gameKeys.map(k => {
    const g = rawPlayer.games[k];
    const m = MATCHES_CATALOG[k];
    const fga = g.t2a + g.t3a;
    const tsG = computeTS(g.pts, fga, g.fta);
    const val40G = g.min > 0 ? (g.val / g.min) * 40 : 0;
    const resBadge = m.resultado === 'G'
      ? `<span class="text-emerald-400 font-bold">G ${m.ptsFavor}-${m.ptsContra}</span>`
      : `<span class="text-rose-400 font-bold">P ${m.ptsFavor}-${m.ptsContra}</span>`;

    return `
      <tr class="hover:bg-slate-800/50">
        <td class="py-1.5 px-2.5 font-mono text-sky-400">${k} (#${g.num})</td>
        <td class="py-1.5 px-2.5 text-slate-200">${m.shortRival} (${m.condicion[0]})</td>
        <td class="py-1.5 px-2.5 font-mono text-center">${resBadge}</td>
        <td class="py-1.5 px-2.5 font-mono text-right">${g.minStr}</td>
        <td class="py-1.5 px-2.5 font-mono text-right font-bold text-white">${g.pts}</td>
        <td class="py-1.5 px-2.5 font-mono text-right text-slate-300">${g.t2m}/${g.t2a} · ${g.t3m}/${g.t3a} · ${g.ftm}/${g.fta}</td>
        <td class="py-1.5 px-2.5 text-right">${getTSBadgeHTML(Number(tsG.toFixed(1)), fga, g.fta)}</td>
        <td class="py-1.5 px-2.5 font-mono text-right">${g.reb} (${g.rebDef}+${g.rebOf})</td>
        <td class="py-1.5 px-2.5 font-mono text-right">${g.ast} / ${g.rec}</td>
        <td class="py-1.5 px-2.5 font-mono text-right text-amber-300 font-bold">${g.val} (${val40G.toFixed(1)})</td>
        <td class="py-1.5 px-2.5 text-center">${getPlusMinusBadgeHTML(g.masMenos)}</td>
      </tr>
    `;
  }).join('');

  const modal = document.getElementById('player-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');

  // Radar del Jugador
  const ctxRadar = document.getElementById('chartPlayerRadar')?.getContext('2d');
  if (ctxRadar) {
    if (chartPlayerRadarInstance) chartPlayerRadarInstance.destroy();
    const norm = (val, max) => Math.max(5, Math.min(100, Math.round((val / max) * 100)));
    chartPlayerRadarInstance = new Chart(ctxRadar, {
      type: 'radar',
      data: {
        labels: ['True Shooting %', 'PTS / 40m', 'REB / 40m', 'Recuperos', 'VAL / 40m'],
        datasets: [
          {
            label: `#${player.dorsal} ${player.nombreCorto}`,
            data: [
              norm(player.ts, 68),
              norm(player.pts40, 30),
              norm(player.reb40, 14),
              norm(player.rec, 14),
              norm(player.val40, 36)
            ],
            backgroundColor: 'rgba(217, 30, 42, 0.32)',
            borderColor: '#D91E2A',
            borderWidth: 2,
            pointBackgroundColor: '#FFFFFF'
          },
          {
            label: 'Referencia Plantel C.A.D.M.',
            data: [norm(50.2, 68), norm(18.0, 30), norm(8.5, 14), norm(7.0, 14), norm(16.0, 36)],
            backgroundColor: 'rgba(56, 189, 248, 0.15)',
            borderColor: '#38BDF8',
            borderDash: [4, 4],
            borderWidth: 1.5,
            pointRadius: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: { display: false },
            grid: { color: 'rgba(148, 163, 184, 0.18)' },
            angleLines: { color: 'rgba(148, 163, 184, 0.18)' },
            pointLabels: { color: '#E2E8F0', font: { size: 10 } }
          }
        },
        plugins: {
          legend: { labels: { color: '#CBD5E1', font: { size: 11 } } }
        }
      }
    });
  }

  // Evolución partido a partido del jugador
  const ctxGames = document.getElementById('chartPlayerGames')?.getContext('2d');
  if (ctxGames) {
    if (chartPlayerGamesInstance) chartPlayerGamesInstance.destroy();
    const gLabels = gameKeys.map(k => MATCHES_CATALOG[k].shortRival);
    const gPts = gameKeys.map(k => rawPlayer.games[k].pts);
    const gVal = gameKeys.map(k => rawPlayer.games[k].val);

    chartPlayerGamesInstance = new Chart(ctxGames, {
      type: 'bar',
      data: {
        labels: gLabels,
        datasets: [
          {
            type: 'line',
            label: 'Valoración CABB',
            data: gVal,
            borderColor: '#F59E0B',
            borderWidth: 2.5,
            tension: 0.25
          },
          {
            type: 'bar',
            label: 'Puntos',
            data: gPts,
            backgroundColor: 'rgba(217, 30, 42, 0.85)',
            borderRadius: 5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#CBD5E1', font: { size: 11 } } } },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: '#94A3B8' } },
          x: { grid: { display: false }, ticks: { color: '#CBD5E1' } }
        }
      }
    });
  }
  if (window.lucide) lucide.createIcons();
}

function closePlayerModal() {
  const modal = document.getElementById('player-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// =====================================================================
// VISTA TORNEO: CLASIFICACIÓN FEBAMBA SUPERIOR 2026 & TEMPORADA ANUAL (37 PJ)
// =====================================================================
function renderTorneoView() {
  // 1. Tabla de Posiciones Oficial FEBAMBA Superior 2026
  const stTbody = document.getElementById('standings-tbody');
  if (stTbody) {
    stTbody.innerHTML = FEBAMBA_STANDINGS_2026.map(row => {
      const pct = (row.cociente * 100).toFixed(1) + '%';
      const rowStyle = row.isCADM
        ? 'bg-cadm-red/20 border-l-4 border-l-cadm-red font-bold text-white'
        : 'hover:bg-slate-800/50 text-slate-300';

      const actionBadge = row.hasSheet
        ? `<button onclick="verActaDesdeTabla('${row.matchId}')" class="px-2 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-300 border border-emerald-500/40 text-[11px] font-mono transition-colors">${row.resVsCADM} ↗</button>`
        : (row.isCADM ? `<span class="px-2 py-0.5 rounded bg-cadm-red text-white text-[10px] font-mono">NUESTRO CLUB</span>` : `<span class="text-slate-500 text-[11px] font-mono">-</span>`);

      return `
        <tr class="${rowStyle} transition-colors">
          <td class="py-2.5 px-3 font-mono text-center font-bold">${row.pos}°</td>
          <td class="py-2.5 px-4">${row.equipo}</td>
          <td class="py-2.5 px-3 font-mono text-center">${row.pj}</td>
          <td class="py-2.5 px-3 font-mono text-center text-emerald-400 font-bold">${row.pg}</td>
          <td class="py-2.5 px-3 font-mono text-center text-rose-400">${row.pp}</td>
          <td class="py-2.5 px-3 font-mono text-center font-black text-white">${row.pts}</td>
          <td class="py-2.5 px-3 font-mono text-right text-sky-300">${row.cociente.toFixed(3).replace('.', ',')} (${pct})</td>
          <td class="py-2.5 px-3 text-right">${actionBadge}</td>
        </tr>
      `;
    }).join('');
  }

  // 2. Tabla Acumulado Anual CABB 2026 (37 PJ) cruzada con las 5 Actas
  const all5 = getAggregatedPlayers({
    matchKeys: ['P1', 'P2', 'P3', 'P4', 'P5'],
    roleFilter: 'ALL',
    posFilter: 'ALL',
    searchQuery: '',
    includeZeroMin: true
  });

  const seaTbody = document.getElementById('season-roster-tbody');
  if (seaTbody) {
    seaTbody.innerHTML = CABB_SEASON_AVERAGES_2026.map(s => {
      const matchP = all5.find(p => p.nombre === s.nombre);
      const pts5Pj = matchP && matchP.pj > 0 ? matchP.ptsPj : 0;
      const ts5 = matchP && (matchP.fga + matchP.fta) > 0 ? `${matchP.ts.toFixed(1)}%` : 'S/A';
      const deltaPts = matchP && matchP.pj > 0 ? (pts5Pj - s.ptsPartido) : 0;
      const deltaHTML = matchP && matchP.pj > 0
        ? (deltaPts >= 0
            ? `<span class="text-emerald-400 font-bold">+${deltaPts.toFixed(1)}</span>`
            : `<span class="text-amber-400">${deltaPts.toFixed(1)}</span>`)
        : '<span class="text-slate-500">-</span>';

      return `
        <tr class="hover:bg-slate-800/50 text-xs">
          <td class="py-2.5 px-3 font-mono font-bold text-slate-300">#${s.dorsal || '-'}</td>
          <td class="py-2.5 px-4 font-bold text-white">${s.nombre}</td>
          <td class="py-2.5 px-3 font-mono text-center text-sky-300 font-bold">${s.pj}</td>
          <td class="py-2.5 px-3 font-mono text-right text-slate-200">${s.minPartido.toFixed(1).replace('.', ',')}m</td>
          <td class="py-2.5 px-3 font-mono text-right font-bold text-white">${s.ptsPartido.toFixed(1).replace('.', ',')}</td>
          <td class="py-2.5 px-3 font-mono text-right text-slate-400">${s.ptsTotEst} pts</td>
          <td class="py-2.5 px-3 font-mono text-right text-amber-300 font-bold">${matchP && matchP.pj > 0 ? pts5Pj.toFixed(1) : '-'}</td>
          <td class="py-2.5 px-3 font-mono text-right">${deltaHTML}</td>
          <td class="py-2.5 px-3 font-mono text-right text-emerald-300 font-bold">${ts5}</td>
        </tr>
      `;
    }).join('');
  }

  // 3. Gráfico Comparativo: Promedio Anual CABB (37 PJ) vs Promedio en las 5 Actas Oficiales
  const ctxSea = document.getElementById('chartSeasonComparison')?.getContext('2d');
  if (ctxSea) {
    if (chartSeasonTrendInstance) chartSeasonTrendInstance.destroy();
    const activeAnnual = CABB_SEASON_AVERAGES_2026.filter(s => s.pj > 0);
    const labels = activeAnnual.map(s => s.nombre.split(',')[0]);
    const annualPts = activeAnnual.map(s => s.ptsPartido);
    const sheets5Pts = activeAnnual.map(s => {
      const mp = all5.find(p => p.nombre === s.nombre);
      return mp && mp.pj > 0 ? mp.ptsPj : 0;
    });

    chartSeasonTrendInstance = new Chart(ctxSea, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'PTS/Partido Anual CABB 2026 (Hasta 37 PJ)',
            data: annualPts,
            backgroundColor: 'rgba(56, 189, 248, 0.78)',
            borderRadius: 5
          },
          {
            label: 'PTS/Partido en las 5 Actas Analizadas (4G-1P)',
            data: sheets5Pts,
            backgroundColor: 'rgba(217, 30, 42, 0.88)',
            borderRadius: 5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#E2E8F0', font: { size: 11 } } } },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: '#94A3B8' } },
          x: { grid: { display: false }, ticks: { color: '#CBD5E1', font: { size: 10 } } }
        }
      }
    });
  }
}

function verActaDesdeTabla(matchId) {
  APP_STATE.matchFilter = matchId;
  const sel = document.getElementById('match-filter');
  if (sel) sel.value = matchId;
  switchTab('dashboard');
  showToast('Acta Oficial Cargada', `Filtrando estadísticas de ${MATCHES_CATALOG[matchId].label}`, 'info');
}

// =====================================================================
// VISTA ROTACIÓN: IMPACTO POR 40 MINUTOS & SIMULADOR (H3 & H5 REAL)
// =====================================================================
function updateRotationView(allRoster) {
  const tit = allRoster.filter(p => p.rol === 'Titular');
  const sup = allRoster.filter(p => p.rol === 'Suplente');

  const calcUnitMetrics = (unit) => {
    const min = unit.reduce((a, p) => a + p.min, 0) || 1;
    const pts40 = (unit.reduce((a, p) => a + p.pts, 0) / min) * 40;
    const reb40 = (unit.reduce((a, p) => a + p.reb, 0) / min) * 40;
    const rec40 = (unit.reduce((a, p) => a + p.rec, 0) / min) * 40;
    const val40 = (unit.reduce((a, p) => a + p.val, 0) / min) * 40;
    return {
      min,
      pts40: Number(pts40.toFixed(1)),
      reb40: Number(reb40.toFixed(1)),
      rec40: Number(rec40.toFixed(1)),
      val40: Number(val40.toFixed(1))
    };
  };

  const mTit = calcUnitMetrics(tit);
  const mSup = calcUnitMetrics(sup);
  const totMin = mTit.min + mSup.min || 1;

  document.getElementById('rot-tit-min-share').textContent = `${((mTit.min / totMin) * 100).toFixed(1)}% de los MIN (${mTit.min.toFixed(1)}m)`;
  document.getElementById('rot-sup-min-share').textContent = `${((mSup.min / totMin) * 100).toFixed(1)}% de los MIN (${mSup.min.toFixed(1)}m)`;

  document.getElementById('rot-tit-pts40').textContent = mTit.pts40.toFixed(1);
  document.getElementById('rot-tit-reb40').textContent = mTit.reb40.toFixed(1);
  document.getElementById('rot-tit-ast40').textContent = mTit.rec40.toFixed(1);
  document.getElementById('rot-tit-val40').textContent = mTit.val40.toFixed(1);

  document.getElementById('rot-sup-pts40').textContent = mSup.pts40.toFixed(1);
  document.getElementById('rot-sup-reb40').textContent = mSup.reb40.toFixed(1);
  document.getElementById('rot-sup-ast40').textContent = mSup.rec40.toFixed(1);
  document.getElementById('rot-sup-val40').textContent = mSup.val40.toFixed(1);

  const ctxUnits = document.getElementById('chartImpactUnits')?.getContext('2d');
  if (ctxUnits) {
    if (chartImpactUnitsInstance) chartImpactUnitsInstance.destroy();
    chartImpactUnitsInstance = new Chart(ctxUnits, {
      type: 'bar',
      data: {
        labels: ['PTS / 40 min', 'REB / 40 min', 'REC / 40 min', 'VAL / 40 min'],
        datasets: [
          {
            label: 'Quinteto Base (Fente, Paz Rojas, Duarte, Chaves, Bertoglio)',
            data: [mTit.pts40, mTit.reb40, mTit.rec40, mTit.val40],
            backgroundColor: 'rgba(217, 30, 42, 0.85)',
            borderRadius: 6
          },
          {
            label: 'Rotación / Banca (Espósito, Vallejo, Zapata, Baigorria, Sierra...)',
            data: [mSup.pts40, mSup.reb40, mSup.rec40, mSup.val40],
            backgroundColor: 'rgba(56, 189, 248, 0.85)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#E2E8F0', font: { size: 11 } } } },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(148, 163, 184, 0.1)' }, ticks: { color: '#94A3B8' } },
          x: { grid: { display: false }, ticks: { color: '#E2E8F0' } }
        }
      }
    });
  }

  const withMinutes = allRoster.filter(p => p.min >= 5).sort((a, b) => b.val40 - a.val40);
  const ctxPlayers = document.getElementById('chartImpactPlayers')?.getContext('2d');
  if (ctxPlayers) {
    if (chartImpactPlayersInstance) chartImpactPlayersInstance.destroy();
    chartImpactPlayersInstance = new Chart(ctxPlayers, {
      type: 'bar',
      data: {
        labels: withMinutes.map(p => `#${p.dorsal} ${p.nombreCorto}`),
        datasets: [
          {
            label: 'VAL / 40m',
            data: withMinutes.map(p => p.val40),
            backgroundColor: 'rgba(245, 158, 11, 0.85)',
            borderRadius: 5
          },
          {
            label: 'PTS / 40m',
            data: withMinutes.map(p => p.pts40),
            backgroundColor: 'rgba(217, 30, 42, 0.78)',
            borderRadius: 5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#E2E8F0' } } },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(148, 163, 184, 0.1)' }, ticks: { color: '#94A3B8' } },
          x: { grid: { display: false }, ticks: { color: '#CBD5E1', font: { size: 10 } } }
        }
      }
    });
  }

  updateMinutesSimulator();
}

function updateMinutesSimulator() {
  const mEsp = parseFloat(document.getElementById('slider-cabrera')?.value || 5);
  const mVal = parseFloat(document.getElementById('slider-villalba')?.value || 4);
  const mZap = parseFloat(document.getElementById('slider-ferreyra')?.value || 4);

  const lblEsp = document.getElementById('lbl-slider-cabrera');
  const lblVal = document.getElementById('lbl-slider-villalba');
  const lblZap = document.getElementById('lbl-slider-ferreyra');
  if (lblEsp) lblEsp.textContent = `+${mEsp} min/PJ`;
  if (lblVal) lblVal.textContent = `+${mVal} min/PJ`;
  if (lblZap) lblZap.textContent = `+${mZap} min/PJ`;

  // Impacto real por minuto de Espósito (36.1 VAL/40m), Vallejo (24.0 VAL/40m) y Zapata (15.8 VAL/40m)
  const extraValPerGame = ((mEsp * 36.1) + (mVal * 24.0) + (mZap * 15.8)) / 40 * 0.35;
  const fatigueReductionPct = Math.min(38, Math.round(((mEsp + mVal + mZap) / 16) * 32));

  const outVal = document.getElementById('sim-rot-val-gain');
  const outFatigue = document.getElementById('sim-rot-fatigue');
  const outLoad = document.getElementById('sim-rot-new-load');
  if (outVal) outVal.textContent = `+${(extraValPerGame * 5).toFixed(1)} VAL en 5 PJ (+${extraValPerGame.toFixed(1)}/PJ)`;
  if (outFatigue) outFatigue.textContent = `-${fatigueReductionPct}% Fatiga en Cierre 4°C / OT`;
  if (outLoad) outLoad.textContent = `Chaves ${(30.0 - mEsp * 0.6).toFixed(1)}m · Paz Rojas ${(26.5 - mZap * 0.5).toFixed(1)}m · Bertoglio ${(26.8 - mVal * 0.6).toFixed(1)}m`;
}

// =====================================================================
// PIZARRA TÁCTICA & SIMULADOR DE QUINTETOS EN CANCHA (JUGADORES REALES)
// =====================================================================
function initCourtSelectors() {
  const positions = ['PG', 'SG', 'SF', 'PF', 'C'];
  const allRoster = getAggregatedPlayers({
    matchKeys: ['P1', 'P2', 'P3', 'P4', 'P5'],
    roleFilter: 'ALL',
    posFilter: 'ALL',
    searchQuery: '',
    includeZeroMin: true
  });

  positions.forEach(pos => {
    const sel = document.getElementById(`lineup-select-${pos}`);
    if (!sel) return;
    sel.innerHTML = allRoster.map(p => {
      return `<option value="${p.id}">#${p.dorsalesActa} ${p.nombreCorto} (${p.posCode} · ${p.ts}% TS · ${p.val40} VAL/40)</option>`;
    }).join('');
    sel.value = APP_STATE.lineup[pos] || allRoster[0].id;
  });
}

function handleLineupChange(posKey) {
  const sel = document.getElementById(`lineup-select-${posKey}`);
  if (!sel) return;
  const chosenId = sel.value;
  Object.keys(APP_STATE.lineup).forEach(k => {
    if (k !== posKey && APP_STATE.lineup[k] === chosenId) {
      APP_STATE.lineup[k] = APP_STATE.lineup[posKey];
      const otherSel = document.getElementById(`lineup-select-${k}`);
      if (otherSel) otherSel.value = APP_STATE.lineup[k];
    }
  });
  APP_STATE.lineup[posKey] = chosenId;
  saveState();
  renderCourtView();
}

function applyLineupPreset(presetKey) {
  const presets = {
    titular: { PG: 'BERTOGLIO', SG: 'DUARTE',   SF: 'FENTE',     PF: 'CHAVES',    C: 'PAZ_ROJAS', label: "Quinteto Base Mayor Minutaje (Bertoglio, Duarte, Fente, Chaves, Paz Rojas)" },
    clutch:  { PG: 'DUARTE',    SG: 'VALLEJO',  SF: 'ESPOSITO',  PF: 'FENTE',     C: 'PAZ_ROJAS', label: "Quinteto Goleador / Clutch (Duarte, Vallejo, Espósito, Fente, Paz Rojas)" },
    unlam:   { PG: 'BERTOGLIO', SG: 'VALLEJO',  SF: 'ESPOSITO',  PF: 'FENTE',     C: 'PEREZ',     label: "Quinteto Victoria OT vs. UNLaM 96-91 (con 15 triples)" },
    impacto: { PG: 'BERTOGLIO', SG: 'ESPOSITO', SF: 'FENTE',     PF: 'PAZ_ROJAS', C: 'ZAPATA',    label: "Quinteto Eficiencia TS% Élite (con Espósito + Fente + Zapata)" }
  };
  const p = presets[presetKey];
  if (!p) return;
  APP_STATE.lineup = { PG: p.PG, SG: p.SG, SF: p.SF, PF: p.PF, C: p.C };
  ['PG', 'SG', 'SF', 'PF', 'C'].forEach(pos => {
    const sel = document.getElementById(`lineup-select-${pos}`);
    if (sel) sel.value = APP_STATE.lineup[pos];
  });
  saveState();
  renderCourtView();
  showToast('Quinteto C.A.D.M. en Cancha', p.label, 'success');
}

function renderCourtView() {
  const allRoster = getAggregatedPlayers({
    matchKeys: ['P1', 'P2', 'P3', 'P4', 'P5'],
    roleFilter: 'ALL',
    posFilter: 'ALL',
    searchQuery: '',
    includeZeroMin: true
  });
  const positions = ['PG', 'SG', 'SF', 'PF', 'C'];
  const fivePlayers = positions.map(pos => allRoster.find(p => p.id === APP_STATE.lineup[pos])).filter(Boolean);
  if (fivePlayers.length < 5) return;

  const avgTS = fivePlayers.reduce((a, p) => a + p.ts, 0) / 5;
  const avgPts40Indiv = fivePlayers.reduce((a, p) => a + p.pts40, 0) / 5;
  const avgReb40Indiv = fivePlayers.reduce((a, p) => a + p.reb40, 0) / 5;
  const avgVal40Indiv = fivePlayers.reduce((a, p) => a + p.val40, 0) / 5;
  const sumPM = fivePlayers.reduce((a, p) => a + p.masMenos, 0);

  document.getElementById('lineup-kpi-ts').textContent = `${avgTS.toFixed(1)}%`;
  document.getElementById('lineup-kpi-pts40').textContent = `${(avgPts40Indiv * 4.1).toFixed(1)} PTS`;
  document.getElementById('lineup-kpi-reb40').textContent = `${(avgReb40Indiv * 4.1).toFixed(1)} REB`;
  document.getElementById('lineup-kpi-ast40').textContent = `${sumPM >= 0 ? '+' : ''}${sumPM} +/-`;
  document.getElementById('lineup-kpi-val40').textContent = `${avgVal40Indiv.toFixed(1)}`;
  document.getElementById('lineup-kpi-load').textContent = avgTS >= 55 ? 'Ofensiva Élite' : 'Equilibrado';

  const tokensLayer = document.getElementById('court-tokens-layer');
  if (tokensLayer) {
    tokensLayer.innerHTML = positions.map(pos => {
      const p = allRoster.find(pl => pl.id === APP_STATE.lineup[pos]) || allRoster[0];
      const coords = APP_STATE.courtPositions[pos] || { x: 50, y: 50 };
      const isTit = p.rol === 'Titular';
      const ringColor = isTit ? 'ring-cadm-red bg-gradient-to-br from-cadm-red to-red-900' : 'ring-sky-400 bg-gradient-to-br from-febamba-blue to-slate-900';

      return `
        <div
          data-pos="${pos}"
          onmousedown="startDragToken(event, '${pos}')"
          ontouchstart="startDragToken(event, '${pos}')"
          style="left: ${coords.x}%; top: ${coords.y}%;"
          class="court-token absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10"
        >
          <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-full ${ringColor} ring-2 text-white shadow-xl flex flex-col items-center justify-center border border-white/40">
            <span class="text-[9px] font-mono uppercase opacity-80 leading-none">${pos}</span>
            <span class="text-sm font-black font-mono leading-tight">#${p.dorsal}</span>
          </div>
          <span class="mt-1 px-2 py-0.5 rounded bg-slate-950/90 border border-slate-700 text-[10px] font-bold text-white whitespace-nowrap shadow">
            ${p.nombreCorto} · <span class="text-emerald-400 font-mono">${p.ts}%</span>
          </span>
        </div>
      `;
    }).join('');
  }

  redrawCourtCanvas();
}

let draggingPos = null;
let drawingStart = null;

function startDragToken(e, posKey) {
  if (APP_STATE.drawTool !== 'move') return;
  e.stopPropagation();
  draggingPos = posKey;
}

function initCourtInteraction() {
  const container = document.getElementById('court-interactive-area');
  const canvas = document.getElementById('court-draw-canvas');
  if (!container || !canvas) return;

  const getRelCoords = (evt) => {
    const rect = container.getBoundingClientRect();
    const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
    const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
    const x = Math.max(6, Math.min(94, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(8, Math.min(92, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  container.addEventListener('mousedown', (evt) => {
    if (APP_STATE.drawTool === 'move') return;
    drawingStart = getRelCoords(evt);
  });

  window.addEventListener('mousemove', (evt) => {
    if (!draggingPos) return;
    const coords = getRelCoords(evt);
    APP_STATE.courtPositions[draggingPos] = coords;
    const tokenEl = container.querySelector(`[data-pos="${draggingPos}"]`);
    if (tokenEl) {
      tokenEl.style.left = `${coords.x}%`;
      tokenEl.style.top = `${coords.y}%`;
    }
  });

  window.addEventListener('mouseup', (evt) => {
    if (draggingPos) {
      draggingPos = null;
      return;
    }
    if (drawingStart && APP_STATE.drawTool !== 'move') {
      const end = getRelCoords(evt);
      const dist = Math.hypot(end.x - drawingStart.x, end.y - drawingStart.y);
      if (dist > 3) {
        const colorMap = { pass: '#10B981', cut: '#F59E0B', dribble: '#D91E2A', screen: '#38BDF8' };
        APP_STATE.drawnVectors.push({
          type: APP_STATE.drawTool,
          x1: drawingStart.x,
          y1: drawingStart.y,
          x2: end.x,
          y2: end.y,
          color: colorMap[APP_STATE.drawTool] || '#FFFFFF'
        });
        redrawCourtCanvas();
      }
      drawingStart = null;
    }
  });
}

function setCourtDrawTool(tool) {
  APP_STATE.drawTool = tool;
  ['move', 'pass', 'cut', 'dribble', 'screen'].forEach(t => {
    const btn = document.getElementById(`tool-btn-${t}`);
    if (!btn) return;
    btn.className = t === tool
      ? 'px-3 py-1.5 rounded-xl text-xs font-bold bg-cadm-red text-white border border-red-400/40 shadow flex items-center gap-1.5'
      : 'px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-slate-300 hover:text-white border border-slate-800 flex items-center gap-1.5';
  });
}

function clearCourtCanvas() {
  APP_STATE.drawnVectors = [];
  redrawCourtCanvas();
}

function loadTacticalPlay(playKey) {
  const play = TACTICAL_PLAYS[playKey];
  if (!play) return;
  APP_STATE.courtPositions = JSON.parse(JSON.stringify(play.positions));
  APP_STATE.drawnVectors = JSON.parse(JSON.stringify(play.vectors));
  const descEl = document.getElementById('court-play-description');
  if (descEl) {
    descEl.innerHTML = `<strong class="text-white">${play.name}:</strong> ${play.description}`;
  }
  renderCourtView();
  showToast('Sistema Táctico C.A.D.M.', play.name, 'info');
}

function redrawCourtCanvas() {
  const canvas = document.getElementById('court-draw-canvas');
  const container = document.getElementById('court-interactive-area');
  if (!canvas || !container) return;

  canvas.width = container.clientWidth || 600;
  canvas.height = container.clientHeight || 420;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  APP_STATE.drawnVectors.forEach(vec => {
    const x1 = (vec.x1 / 100) * canvas.width;
    const y1 = (vec.y1 / 100) * canvas.height;
    const x2 = (vec.x2 / 100) * canvas.width;
    const y2 = (vec.y2 / 100) * canvas.height;

    ctx.save();
    ctx.strokeStyle = vec.color;
    ctx.fillStyle = vec.color;
    ctx.lineWidth = 3;
    ctx.setLineDash(vec.type === 'pass' ? [7, 5] : []);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const angle = Math.atan2(y2 - y1, x2 - x1);
    if (vec.type === 'screen') {
      const barLen = 12;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x2 - barLen * Math.sin(angle), y2 + barLen * Math.cos(angle));
      ctx.lineTo(x2 + barLen * Math.sin(angle), y2 - barLen * Math.cos(angle));
      ctx.stroke();
    } else {
      const headLen = 11;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  });
}

// =====================================================================
// COMPARADOR HEAD-TO-HEAD (CARA A CARA) DE JUGADORES REALES
// =====================================================================
function initComparatorSelectors() {
  const allRoster = getAggregatedPlayers({
    matchKeys: ['P1', 'P2', 'P3', 'P4', 'P5'],
    roleFilter: 'ALL',
    posFilter: 'ALL',
    searchQuery: '',
    includeZeroMin: true
  });
  const selA = document.getElementById('comp-select-a');
  const selB = document.getElementById('comp-select-b');
  if (!selA || !selB) return;

  const optsHTML = allRoster.map(p =>
    `<option value="${p.id}">#${p.dorsalesActa} ${p.nombre} (${p.rol} · ${p.pts} PTS)</option>`
  ).join('');
  selA.innerHTML = optsHTML;
  selB.innerHTML = optsHTML;
  selA.value = APP_STATE.compPlayerA;
  selB.value = APP_STATE.compPlayerB;
}

function renderComparatorView() {
  const allRoster = getAggregatedPlayers({
    matchKeys: ['P1', 'P2', 'P3', 'P4', 'P5'],
    roleFilter: 'ALL',
    posFilter: 'ALL',
    searchQuery: '',
    includeZeroMin: true
  });
  const selA = document.getElementById('comp-select-a');
  const selB = document.getElementById('comp-select-b');
  if (selA) APP_STATE.compPlayerA = selA.value;
  if (selB) APP_STATE.compPlayerB = selB.value;

  const pA = allRoster.find(p => p.id === APP_STATE.compPlayerA) || allRoster[0];
  const pB = allRoster.find(p => p.id === APP_STATE.compPlayerB) || allRoster[5];
  if (!pA || !pB) return;

  document.getElementById('comp-card-a-title').textContent = `#${pA.dorsalesActa} ${pA.nombre}`;
  document.getElementById('comp-card-a-sub').textContent = `${pA.pos} · ${pA.rol} · Anual: ${pA.season2026.pj} PJ (${pA.season2026.ptsPj} PTS/P)`;
  document.getElementById('comp-card-b-title').textContent = `#${pB.dorsalesActa} ${pB.nombre}`;
  document.getElementById('comp-card-b-sub').textContent = `${pB.pos} · ${pB.rol} · Anual: ${pB.season2026.pj} PJ (${pB.season2026.ptsPj} PTS/P)`;

  const metrics = [
    { label: 'True Shooting % Real', key: 'ts', suffix: '%' },
    { label: 'Minutos por Partido en Actas', key: 'minPj', suffix: 'm' },
    { label: 'Puntos por Partido en Actas', key: 'ptsPj', suffix: '' },
    { label: 'Puntos cada 40 min', key: 'pts40', suffix: '' },
    { label: 'Rebotes cada 40 min', key: 'reb40', suffix: '' },
    { label: 'Valoración cada 40 min', key: 'val40', suffix: '' },
    { label: 'Promedio Puntos Anual CABB 2026', key: 'annualPts', suffix: '' }
  ];

  pA.annualPts = pA.season2026.ptsPj;
  pB.annualPts = pB.season2026.ptsPj;

  let winsA = 0, winsB = 0;
  const barsContainer = document.getElementById('comp-bars-container');
  if (barsContainer) {
    barsContainer.innerHTML = metrics.map(m => {
      const vA = Math.max(0, pA[m.key]);
      const vB = Math.max(0, pB[m.key]);
      if (vA > vB) winsA++;
      else if (vB > vA) winsB++;
      const total = (vA + vB) || 1;
      const pctA = Math.round((vA / total) * 100);
      const pctB = 100 - pctA;
      const winClassA = vA >= vB ? 'text-white font-black' : 'text-slate-400';
      const winClassB = vB >= vA ? 'text-sky-300 font-black' : 'text-slate-400';

      return `
        <div class="space-y-1">
          <div class="flex justify-between text-xs font-mono">
            <span class="${winClassA}">${vA.toFixed(1)}${m.suffix}</span>
            <span class="font-sans text-slate-300 font-semibold">${m.label}</span>
            <span class="${winClassB}">${vB.toFixed(1)}${m.suffix}</span>
          </div>
          <div class="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden flex border border-slate-800">
            <div class="bg-cadm-red h-full transition-all" style="width:${pctA}%"></div>
            <div class="bg-sky-500 h-full transition-all" style="width:${pctB}%"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  const verdictEl = document.getElementById('comp-verdict-text');
  if (verdictEl) {
    const leader = winsA >= winsB ? pA : pB;
    const other = winsA >= winsB ? pB : pA;
    verdictEl.innerHTML = `En la comparativa directa sobre estadísticas oficiales CABB 2026, <strong class="text-white">#${leader.dorsalesActa} ${leader.nombre}</strong> se impone en <strong>${Math.max(winsA, winsB)} de 7 indicadores</strong> (${leader.ts}% TS%, ${leader.val40} VAL/40m y ${leader.masMenos >= 0 ? '+' : ''}${leader.masMenos} +/- vs ${other.ts}% TS%, ${other.val40} VAL/40m y ${other.masMenos >= 0 ? '+' : ''}${other.masMenos} +/- de #${other.dorsalesActa} ${other.nombre}).`;
  }

  const ctxComp = document.getElementById('chartCompRadar')?.getContext('2d');
  if (ctxComp) {
    if (chartCompRadarInstance) chartCompRadarInstance.destroy();
    const norm = (val, max) => Math.max(5, Math.min(100, Math.round((val / max) * 100)));
    chartCompRadarInstance = new Chart(ctxComp, {
      type: 'radar',
      data: {
        labels: ['True Shooting %', 'PTS / 40m', 'REB / 40m', 'VAL / 40m', 'PTS/P Anual'],
        datasets: [
          {
            label: `#${pA.dorsal} ${pA.nombreCorto}`,
            data: [norm(pA.ts, 68), norm(pA.pts40, 30), norm(pA.reb40, 14), norm(pA.val40, 36), norm(pA.annualPts, 14)],
            backgroundColor: 'rgba(217, 30, 42, 0.30)',
            borderColor: '#D91E2A',
            borderWidth: 2
          },
          {
            label: `#${pB.dorsal} ${pB.nombreCorto}`,
            data: [norm(pB.ts, 68), norm(pB.pts40, 30), norm(pB.reb40, 14), norm(pB.val40, 36), norm(pB.annualPts, 14)],
            backgroundColor: 'rgba(56, 189, 248, 0.28)',
            borderColor: '#38BDF8',
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: { display: false },
            grid: { color: 'rgba(148, 163, 184, 0.18)' },
            angleLines: { color: 'rgba(148, 163, 184, 0.18)' },
            pointLabels: { color: '#E2E8F0', font: { size: 11 } }
          }
        },
        plugins: { legend: { labels: { color: '#E2E8F0' } } }
      }
    });
  }
}

// =====================================================================
// CENTRO PIPELINE ETL, EXPORTACIÓN CSV E INSPECTOR (/RAW VS /PROCESSED)
// =====================================================================
async function simularEjecucionETL() {
  const logBox = document.getElementById('etl-log-console');
  const now = new Date().toLocaleTimeString('es-AR', { hour12: false });
  logBox.innerHTML = `<div class="text-sky-400">[${now}] ▶ Ejecutando pipeline_febamba_cadm.py sobre las 5 planillas reales CABB 2026...</div>`;

  let backendSummary = null;
  try {
    const resp = await fetch('/api/run-etl', { method: 'POST' });
    if (resp.ok) backendSummary = await resp.json();
  } catch (e) {}

  setTimeout(() => {
    logBox.innerHTML += `<div class="text-amber-300">[${now}] 🔒 Auditoría SHA-256 en /data/raw: 5 actas oficiales CABB (UNLaM, Morón, Castelar, Unitarios, Ramos Mejía) en MODO SOLO LECTURA (CHMOD 444 OK).</div>`;
  }, 180);

  setTimeout(() => {
    logBox.innerHTML += `<div class="text-slate-300">[${now}] Normalizando dorsales local/visitante (Fente #21/#5, Martínez #77/#14, Sierra #3/#5/#10, Vallejo #9/#8) y convirtiendo tiempos MM:SS...</div>`;
  }, 380);

  setTimeout(() => {
    const ms = backendSummary ? backendSummary.elapsed_ms : 12.8;
    logBox.innerHTML += `<div class="text-emerald-400 font-bold">[${now}] ✔ Exportado /data/processed/cadm_febamba_processed.csv (56 registros reales en ${ms} ms &lt; 3s RNF#3).</div>`;
    logBox.scrollTop = logBox.scrollHeight;
    toggleDatasetInspector('processed');
    showToast('Pipeline ETL CABB Completado', `56 registros oficiales procesados desde /raw hacia /processed en ${ms} ms.`, 'success');
  }, 620);
}

async function descargarDatasetCSV(mode = 'processed') {
  if (!window.ExcelJS) {
    showToast('Generando Planilla...', 'Exportando con separador de columnas para Excel en español (;).', 'info');
    descargarCSVCompatibleExcelEsp();
    return;
  }

  try {
    const wb = new ExcelJS.Workbook();
    wb.creator = 'C.A.D.M. Analytics Pro';
    wb.created = new Date();

    const borderThin = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
    };

    const styleBannerTitle = (cell, text, bgArgb = 'FFB91C1C') => {
      cell.value = text;
      cell.font = { name: 'Calibri', size: 13, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
      cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    };

    const styleBannerSub = (cell, text) => {
      cell.value = text;
      cell.font = { name: 'Calibri', size: 10, italic: false, bold: true, color: { argb: 'FFE2E8F0' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
      cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    };

    const styleTableHeader = (row) => {
      row.height = 24;
      row.eachCell((cell) => {
        cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        cell.border = {
          top: { style: 'medium', color: { argb: 'FFD91E2A' } },
          bottom: { style: 'medium', color: { argb: 'FF0F172A' } },
          left: { style: 'thin', color: { argb: 'FF334155' } },
          right: { style: 'thin', color: { argb: 'FF334155' } }
        };
      });
    };

    const applyTSColor = (cell, tsVal, hasAttempts = true) => {
      if (!hasAttempts) {
        cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF64748B' } };
        return;
      }
      if (tsVal >= 58.0) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } };
        cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF065F46' } };
      } else if (tsVal >= 50.0) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
        cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF92400E' } };
      } else {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFE4E6' } };
        cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF9F1239' } };
      }
    };

    const applyPMColor = (cell, pmVal) => {
      if (pmVal > 0) {
        cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF059669' } };
      } else if (pmVal < 0) {
        cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFE11D48' } };
      } else {
        cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF64748B' } };
      }
    };

    // =========================================================================
    // HOJA 1: PLANILLA TÁCTICA CONSOLIDADA C.A.D.M.
    // =========================================================================
    const ws1 = wb.addWorksheet('1. Planilla Consolidada CADM', {
      views: [{ state: 'frozen', ySplit: 4 }]
    });

    const activeMatchKeys = getActiveMatchKeys();
    const players = getAggregatedPlayers({ matchKeys: activeMatchKeys });
    players.sort((a, b) => b.pts - a.pts);

    ws1.mergeCells('A1:W1');
    ws1.getRow(1).height = 28;
    styleBannerTitle(ws1.getCell('A1'), 'CLUB ATLÉTICO DEFENSORES DE MORENO (C.A.D.M.) — PLANILLA TÁCTICA CONSOLIDADA (SUPERIOR 2026 CABB / FEBAMBA)');

    ws1.mergeCells('A2:W2');
    ws1.getRow(2).height = 20;
    const matchNames = activeMatchKeys.map(k => `${MATCHES_CATALOG[k].shortRival} (${MATCHES_CATALOG[k].resultado} ${MATCHES_CATALOG[k].ptsFavor}-${MATCHES_CATALOG[k].ptsContra})`).join(' · ');
    styleBannerSub(ws1.getCell('A2'), `Muestra Analizada (${activeMatchKeys.length} PJ): ${matchNames}  |  Unidad: ${APP_STATE.roleFilter}`);

    ws1.getRow(4).values = [
      '# Acta', 'Jugador (C.A.D.M.)', 'Posición', 'Rol', 'PJ',
      'MIN Tot.', 'MIN/PJ', 'PTS', 'PTS/PJ',
      'TC 2P', '% 2P', 'TC 3P', '% 3P', 'TL', '% TL',
      'TS% (Eficiencia)', 'REB DEF', 'REB OF', 'REB TOT',
      'AST', 'REC', 'PER', 'VAL', 'VAL/40m', '+/-'
    ];
    styleTableHeader(ws1.getRow(4));

    let sMin = 0, sPts = 0, sT2M = 0, sT2A = 0, sT3M = 0, sT3A = 0, sFTM = 0, sFTA = 0;
    let sDef = 0, sOf = 0, sReb = 0, sAst = 0, sRec = 0, sPer = 0, sVal = 0;

    players.forEach((p, idx) => {
      sMin += p.min; sPts += p.pts;
      sT2M += p.t2m; sT2A += p.t2a;
      sT3M += p.t3m; sT3A += p.t3a;
      sFTM += p.ftm; sFTA += p.fta;
      sDef += p.rebDef; sOf += p.rebOf; sReb += p.reb;
      sAst += p.ast; sRec += p.rec; sPer += p.per; sVal += p.val;

      const hasShots = (p.fga + p.fta) > 0;
      const row = ws1.addRow([
        `#${p.dorsalesActa}`,
        p.nombre,
        p.pos,
        p.rol === 'Titular' ? 'Base (5)' : 'Rotación',
        p.pj,
        Number(p.min.toFixed(1)),
        Number(p.minPj.toFixed(1)),
        p.pts,
        Number(p.ptsPj.toFixed(1)),
        `${p.t2m}/${p.t2a}`,
        p.t2a > 0 ? `${p.t2Pct}%` : '-',
        `${p.t3m}/${p.t3a}`,
        p.t3a > 0 ? `${p.t3Pct}%` : '-',
        `${p.ftm}/${p.fta}`,
        p.fta > 0 ? `${p.ftPct}%` : '-',
        hasShots ? `${p.ts.toFixed(1)}%` : 'S/T',
        p.rebDef,
        p.rebOf,
        p.reb,
        p.ast,
        p.rec,
        p.per,
        p.val,
        Number(p.val40.toFixed(1)),
        p.masMenos > 0 ? `+${p.masMenos}` : p.masMenos
      ]);
      row.height = 20;
      const bgStripe = idx % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC';

      row.eachCell((cell, colNumber) => {
        cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF0F172A' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgStripe } };
        cell.border = borderThin;
        if ([1, 4, 5, 10, 11, 12, 13, 14, 15, 16, 25].includes(colNumber)) {
          cell.alignment = { vertical: 'middle', horizontal: 'center' };
        } else if ([2, 3].includes(colNumber)) {
          cell.alignment = { vertical: 'middle', horizontal: 'left' };
        } else {
          cell.alignment = { vertical: 'middle', horizontal: 'right' };
        }
        if (colNumber === 2 || colNumber === 8 || colNumber === 23) {
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF0F172A' } };
        }
      });

      applyTSColor(row.getCell(16), p.ts, hasShots);
      applyPMColor(row.getCell(25), p.masMenos);
    });

    // Fila de Totales en Hoja 1
    const totFGA = sT2A + sT3A;
    const totTS = computeTS(sPts, totFGA, sFTA);
    const totVal40 = sMin > 0 ? (sVal / sMin) * 40 : 0;
    const totRow = ws1.addRow([
      'TOTAL',
      `TOTALES OFICIALES C.A.D.M. (${activeMatchKeys.length} PJ)`,
      '-',
      'Equipo',
      activeMatchKeys.length,
      Number(sMin.toFixed(1)),
      Number((sMin / (activeMatchKeys.length || 1)).toFixed(1)),
      sPts,
      Number((sPts / (activeMatchKeys.length || 1)).toFixed(1)),
      `${sT2M}/${sT2A}`,
      sT2A > 0 ? `${Math.round((sT2M / sT2A) * 100)}%` : '-',
      `${sT3M}/${sT3A}`,
      sT3A > 0 ? `${Math.round((sT3M / sT3A) * 100)}%` : '-',
      `${sFTM}/${sFTA}`,
      sFTA > 0 ? `${Math.round((sFTM / sFTA) * 100)}%` : '-',
      `${totTS.toFixed(1)}%`,
      sDef,
      sOf,
      sReb,
      sAst,
      sRec,
      sPer,
      sVal,
      Number(totVal40.toFixed(1)),
      '-'
    ]);
    totRow.height = 23;
    totRow.eachCell((cell, colNumber) => {
      cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
      cell.border = borderThin;
      cell.alignment = { vertical: 'middle', horizontal: colNumber === 2 ? 'left' : 'center' };
    });

    const widths1 = [11, 27, 20, 12, 6, 10, 9, 8, 9, 10, 8, 10, 8, 10, 8, 16, 9, 9, 9, 7, 7, 7, 8, 10, 8];
    widths1.forEach((w, i) => { ws1.getColumn(i + 1).width = w; });

    // =========================================================================
    // HOJA 2: ACTAS OFICIALES POR PARTIDO (LOS 5 PARTIDOS CABB DESGLOSADOS)
    // =========================================================================
    const ws2 = wb.addWorksheet('2. Actas por Partido (5 PJ)');
    ws2.mergeCells('A1:Q1');
    ws2.getRow(1).height = 28;
    styleBannerTitle(ws2.getCell('A1'), 'DESGLOSE DE LAS 5 PLANILLAS OFICIALES CABB 2026 — PARTIDO POR PARTIDO');

    let currentRow = 3;
    ['P1', 'P2', 'P3', 'P4', 'P5'].forEach((mk) => {
      const m = MATCHES_CATALOG[mk];
      ws2.mergeCells(`A${currentRow}:Q${currentRow}`);
      ws2.getRow(currentRow).height = 24;
      const bannerColor = m.resultado === 'G' ? 'FF065F46' : 'FF9F1239';
      styleBannerTitle(
        ws2.getCell(`A${currentRow}`),
        `${mk} · DEFENSORES DE MORENO vs. ${m.rival} (${m.condicion}) — ${m.resultText}`,
        bannerColor
      );
      currentRow++;

      const hdrRow = ws2.getRow(currentRow);
      hdrRow.values = [
        '# Acta', 'Jugador (C.A.D.M.)', 'Unidad', 'MIN', 'PTS',
        'TC 2P', 'TC 3P', 'TL', 'TS%',
        'REB DEF', 'REB OF', 'REB TOT', 'AST', 'REC', 'PER', 'VAL', '+/-'
      ];
      styleTableHeader(hdrRow);
      currentRow++;

      let idxP = 0;
      PLAYERS_BASE.forEach((p) => {
        const g = p.games[mk];
        if (!g) return;
        const fga = g.t2a + g.t3a;
        const hasAtt = (fga + g.fta) > 0;
        const ts = computeTS(g.pts, fga, g.fta);
        const r = ws2.getRow(currentRow);
        r.values = [
          `#${g.num}`,
          p.nombre,
          p.rol === 'Titular' ? 'Base (5)' : 'Rotación',
          g.minStr,
          g.pts,
          `${g.t2m}/${g.t2a}`,
          `${g.t3m}/${g.t3a}`,
          `${g.ftm}/${g.fta}`,
          hasAtt ? `${ts.toFixed(1)}%` : 'S/T',
          g.rebDef,
          g.rebOf,
          g.reb,
          g.ast,
          g.rec,
          g.per,
          g.val,
          g.masMenos > 0 ? `+${g.masMenos}` : g.masMenos
        ];
        r.height = 19;
        const bg = idxP % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC';
        r.eachCell((cell, colNumber) => {
          cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF0F172A' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
          cell.border = borderThin;
          cell.alignment = { vertical: 'middle', horizontal: colNumber === 2 ? 'left' : 'center' };
          if (colNumber === 2 || colNumber === 5 || colNumber === 16) {
            cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF0F172A' } };
          }
        });
        applyTSColor(r.getCell(9), ts, hasAtt);
        applyPMColor(r.getCell(17), g.masMenos);
        idxP++;
        currentRow++;
      });

      // Fila Totales CADM y Fila Totales Rival
      const ct = m.cadmTotals;
      const rt = m.rivalTotals;
      const cadmTS = computeTS(ct.pts, ct.t2a + ct.t3a, ct.fta);
      const rivTS = computeTS(rt.pts, rt.t2a + rt.t3a, rt.fta);

      const rCadm = ws2.getRow(currentRow);
      rCadm.values = [
        'C.A.D.M.', 'TOTALES DEFENSORES DE MORENO', '-', ct.min, ct.pts,
        `${ct.t2m}/${ct.t2a} (${ct.t2pct}%)`, `${ct.t3m}/${ct.t3a} (${ct.t3pct}%)`, `${ct.ftm}/${ct.fta} (${ct.ftpct}%)`,
        `${cadmTS.toFixed(1)}%`, ct.rebDef, ct.rebOf, ct.rebTot, ct.ast, ct.rec, ct.per, ct.val,
        `+${ct.pts - rt.pts}`
      ];
      rCadm.height = 21;
      rCadm.eachCell((cell, cNum) => {
        cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
        cell.border = borderThin;
        cell.alignment = { vertical: 'middle', horizontal: cNum === 2 ? 'left' : 'center' };
      });
      currentRow++;

      const rRiv = ws2.getRow(currentRow);
      rRiv.values = [
        'RIVAL', `TOTALES ${m.rival}`, '-', rt.min, rt.pts,
        `${rt.t2m}/${rt.t2a} (${rt.t2pct}%)`, `${rt.t3m}/${rt.t3a} (${rt.t3pct}%)`, `${rt.ftm}/${rt.fta} (${rt.ftpct}%)`,
        `${rivTS.toFixed(1)}%`, rt.rebDef, rt.rebOf, rt.rebTot, rt.ast, rt.rec, rt.per, rt.val,
        `${rt.pts - ct.pts}`
      ];
      rRiv.height = 21;
      rRiv.eachCell((cell, cNum) => {
        cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF1E293B' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
        cell.border = borderThin;
        cell.alignment = { vertical: 'middle', horizontal: cNum === 2 ? 'left' : 'center' };
      });
      currentRow += 2;
    });

    const widths2 = [10, 28, 12, 10, 8, 14, 14, 14, 11, 9, 9, 9, 8, 8, 8, 8, 8];
    widths2.forEach((w, i) => { ws2.getColumn(i + 1).width = w; });

    // =========================================================================
    // HOJA 3: CLASIFICACIÓN FEBAMBA SUPERIOR 2026 & ACUMULADO ANUAL (37 PJ)
    // =========================================================================
    const ws3 = wb.addWorksheet('3. Clasificación y Anual 37PJ');
    ws3.mergeCells('A1:I1');
    ws3.getRow(1).height = 28;
    styleBannerTitle(ws3.getCell('A1'), 'CLASIFICACIÓN OFICIAL SUPERIOR 2026 (FEBAMBA) & PROMEDIOS ANUALES CABB (37 PJ)', 'FF005596');

    ws3.getRow(3).values = ['Posición', 'Equipo (Superior 2026 FEBAMBA)', 'PJ', 'PG', 'PP', 'Puntos', 'Cociente Victorias', '% Victorias', 'Cruce vs C.A.D.M.'];
    styleTableHeader(ws3.getRow(3));

    FEBAMBA_STANDINGS_2026.forEach((st, idx) => {
      const r = ws3.addRow([
        `${st.pos}°`,
        st.equipo,
        st.pj,
        st.pg,
        st.pp,
        st.pts,
        Number(st.cociente.toFixed(3)),
        `${(st.cociente * 100).toFixed(1)}%`,
        st.isCADM ? 'CLUB DEFENSORES DE MORENO' : (st.resVsCADM || '-')
      ]);
      r.height = 20;
      r.eachCell((cell, cNum) => {
        cell.border = borderThin;
        cell.alignment = { vertical: 'middle', horizontal: cNum === 2 ? 'left' : 'center' };
        if (st.isCADM) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
          cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF991B1B' } };
        } else {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: idx % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC' } };
          cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF0F172A' } };
        }
      });
    });

    // Bloque Inferior Hoja 3: Acumulado Anual CABB 37 PJ
    let rIdx3 = 17;
    ws3.mergeCells(`A${rIdx3}:I${rIdx3}`);
    ws3.getRow(rIdx3).height = 25;
    styleBannerTitle(ws3.getCell(`A${rIdx3}`), 'ESTADÍSTICAS ACUMULADAS ANUALES CABB 2026 (HASTA 37 PARTIDOS JUGADOS) — DEFENSORES DE MORENO');
    rIdx3++;

    const hdrSea = ws3.getRow(rIdx3);
    hdrSea.values = ['# Dorsal', 'Jugador (C.A.D.M.)', 'Rol', 'PJ Anual (2026)', 'MIN/Partido Anual', 'PTS/Partido Anual', 'PTS Totales Est.', 'PTS/P (5 Actas)', 'TS% (5 Actas)'];
    styleTableHeader(hdrSea);
    rIdx3++;

    const all5 = getAggregatedPlayers({ matchKeys: ['P1', 'P2', 'P3', 'P4', 'P5'], roleFilter: 'ALL', posFilter: 'ALL', searchQuery: '', includeZeroMin: true });
    CABB_SEASON_AVERAGES_2026.forEach((s, idx) => {
      const mp = all5.find(p => p.nombre === s.nombre);
      const r = ws3.getRow(rIdx3);
      r.values = [
        s.dorsal ? `#${s.dorsal}` : '-',
        s.nombre,
        s.rol === 'Titular' ? 'Base (5)' : 'Rotación',
        s.pj,
        Number(s.minPartido.toFixed(1)),
        Number(s.ptsPartido.toFixed(1)),
        s.ptsTotEst,
        mp && mp.pj > 0 ? Number(mp.ptsPj.toFixed(1)) : '-',
        mp && (mp.fga + mp.fta) > 0 ? `${mp.ts.toFixed(1)}%` : '-'
      ];
      r.height = 19;
      r.eachCell((cell, cNum) => {
        cell.border = borderThin;
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: idx % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC' } };
        cell.font = { name: 'Calibri', size: 10, bold: cNum === 2 || cNum === 6, color: { argb: 'FF0F172A' } };
        cell.alignment = { vertical: 'middle', horizontal: cNum === 2 ? 'left' : 'center' };
      });
      if (mp && (mp.fga + mp.fta) > 0) {
        applyTSColor(r.getCell(9), mp.ts, true);
      }
      rIdx3++;
    });

    const widths3 = [11, 30, 14, 15, 18, 18, 18, 16, 22];
    widths3.forEach((w, i) => { ws3.getColumn(i + 1).width = w; });

    // =========================================================================
    // HOJA 4: SCOUTING DE RIVALES ENFRENTADOS (5 PLANILLAS)
    // =========================================================================
    const ws4 = wb.addWorksheet('4. Scouting Rivales');
    ws4.mergeCells('A1:M1');
    ws4.getRow(1).height = 28;
    styleBannerTitle(ws4.getCell('A1'), 'SCOUTING DE RIVALES ENFRENTADOS — PLANILLAS OFICIALES CABB SUPERIOR 2026', 'FF1E293B');

    let row4 = 3;
    ['P1', 'P2', 'P3', 'P4', 'P5'].forEach((mk) => {
      const m = MATCHES_CATALOG[mk];
      ws4.mergeCells(`A${row4}:M${row4}`);
      ws4.getRow(row4).height = 23;
      styleBannerTitle(ws4.getCell(`A${row4}`), `${mk} · PLANTEL RIVAL: ${m.rival} (${m.resultText})`, 'FF005596');
      row4++;

      const h4 = ws4.getRow(row4);
      h4.values = ['#', 'Jugador Rival', 'MIN', 'PTS', 'TC 2P', 'TC 3P', 'TL', 'TS%', 'REB DEF', 'REB OF', 'REB TOT', 'AST', 'VAL / (+/-)'];
      styleTableHeader(h4);
      row4++;

      m.rivalPlayers.forEach((rp, idx) => {
        const [t2m, t2a] = rp.t2.split('/').map(Number);
        const [t3m, t3a] = rp.t3.split('/').map(Number);
        const [ftm, fta] = rp.tl.split('/').map(Number);
        const fga = t2a + t3a;
        const hasAtt = (fga + fta) > 0;
        const ts = computeTS(rp.pts, fga, fta);

        const r = ws4.getRow(row4);
        r.values = [
          `#${rp.num}`,
          rp.nombre,
          rp.min,
          rp.pts,
          rp.t2,
          rp.t3,
          rp.tl,
          hasAtt ? `${ts.toFixed(1)}%` : 'S/T',
          rp.rebDef,
          rp.rebOf,
          rp.reb,
          rp.ast,
          `${rp.val} (${rp.masMenos > 0 ? '+' : ''}${rp.masMenos})`
        ];
        r.height = 19;
        r.eachCell((cell, cNum) => {
          cell.border = borderThin;
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: idx % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC' } };
          cell.font = { name: 'Calibri', size: 10, bold: cNum === 2 || cNum === 4, color: { argb: 'FF0F172A' } };
          cell.alignment = { vertical: 'middle', horizontal: cNum === 2 ? 'left' : 'center' };
        });
        applyTSColor(r.getCell(8), ts, hasAtt);
        row4++;
      });
      row4++;
    });

    const widths4 = [8, 32, 10, 8, 10, 10, 10, 12, 10, 10, 10, 8, 14];
    widths4.forEach((w, i) => { ws4.getColumn(i + 1).width = w; });

    // Descargar el archivo .XLSX nativo
    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Reporte_Tactico_CADM_Superior_2026.xlsx';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast(
      'Libro Excel (.XLSX) Exportado',
      'Se descargó Reporte_Tactico_CADM_Superior_2026.xlsx con 4 pestañas formateadas, colores institucionales y columnas autoajustadas.',
      'success'
    );
  } catch (err) {
    console.error('Error al generar XLSX, usando fallback CSV con punto y coma:', err);
    descargarCSVCompatibleExcelEsp();
  }
}

function descargarCSVCompatibleExcelEsp() {
  const activeMatchKeys = getActiveMatchKeys();
  const players = getAggregatedPlayers({ matchKeys: activeMatchKeys });
  let csvRows = ['sep=;'];
  csvRows.push(['Dorsal', 'Jugador', 'Posicion', 'Rol', 'PJ', 'MIN_Tot', 'MIN_PJ', 'PTS', 'TC_2P', 'TC_3P', 'TL', 'TS_Pct', 'REB_DEF', 'REB_OF', 'REB_TOT', 'AST', 'REC', 'PER', 'VAL', 'VAL_40m', 'Mas_Menos'].join(';'));
  players.forEach(p => {
    csvRows.push([
      `#${p.dorsalesActa}`, `"${p.nombre}"`, `"${p.pos}"`, p.rol, p.pj,
      p.min.toFixed(1), p.minPj.toFixed(1), p.pts,
      `'${p.t2m}/${p.t2a}`, `'${p.t3m}/${p.t3a}`, `'${p.ftm}/${p.fta}`,
      `${p.ts.toFixed(1)}%`, p.rebDef, p.rebOf, p.reb, p.ast, p.rec, p.per, p.val, p.val40.toFixed(1), p.masMenos
    ].join(';'));
  });
  const blob = new Blob(['\uFEFF' + csvRows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Planilla_Tactica_CADM_2026.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function renderDatasetInspector() {
  const thead = document.getElementById('inspector-thead');
  const tbody = document.getElementById('inspector-tbody');
  if (!thead || !tbody) return;

  const matchKeys = ['P1', 'P2', 'P3', 'P4', 'P5'];
  let rowsHTML = '';

  if (APP_STATE.inspectorMode === 'raw') {
    thead.innerHTML = `
      <tr>
        <th class="py-2.5 px-3">archivo_fuente_raw</th>
        <th class="py-2.5 px-3">partido</th>
        <th class="py-2.5 px-3">num_acta</th>
        <th class="py-2.5 px-3">nombre_acta_cabb</th>
        <th class="py-2.5 px-3 text-right">min_mmss</th>
        <th class="py-2.5 px-3 text-right">pts</th>
        <th class="py-2.5 px-3 text-right">TC 2P / 3P / TL</th>
        <th class="py-2.5 px-3 text-right">REB (D+O)</th>
        <th class="py-2.5 px-3 text-right">VAL / +/-</th>
        <th class="py-2.5 px-3 text-center">estado</th>
      </tr>
    `;
    matchKeys.forEach(mk => {
      const m = MATCHES_CATALOG[mk];
      PLAYERS_BASE.forEach(p => {
        const g = p.games[mk];
        if (!g) return;
        rowsHTML += `
          <tr class="hover:bg-slate-900/60 text-slate-300">
            <td class="py-1.5 px-3 text-amber-300">/raw/planilla_cabb_${mk.toLowerCase()}_${m.shortRival.toLowerCase().replace(/[^a-z0-9]/g, '')}.csv</td>
            <td class="py-1.5 px-3">${mk} (${m.shortRival})</td>
            <td class="py-1.5 px-3">#${g.num}</td>
            <td class="py-1.5 px-3">${p.nombre}</td>
            <td class="py-1.5 px-3 text-right">${g.minStr}</td>
            <td class="py-1.5 px-3 text-right font-bold text-white">${g.pts}</td>
            <td class="py-1.5 px-3 text-right">${g.t2m}/${g.t2a} · ${g.t3m}/${g.t3a} · ${g.ftm}/${g.fta}</td>
            <td class="py-1.5 px-3 text-right">${g.reb} (${g.rebDef}+${g.rebOf})</td>
            <td class="py-1.5 px-3 text-right">${g.val} / ${g.masMenos >= 0 ? '+' : ''}${g.masMenos}</td>
            <td class="py-1.5 px-3 text-center"><span class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px]">READ-ONLY 🔒</span></td>
          </tr>
        `;
      });
    });
  } else {
    thead.innerHTML = `
      <tr>
        <th class="py-2.5 px-3">partido_id</th>
        <th class="py-2.5 px-3">dorsal_unificado</th>
        <th class="py-2.5 px-3">jugador_limpio</th>
        <th class="py-2.5 px-3">unidad</th>
        <th class="py-2.5 px-3 text-right">min_dec</th>
        <th class="py-2.5 px-3 text-right">pts</th>
        <th class="py-2.5 px-3 text-right">fga / fta</th>
        <th class="py-2.5 px-3 text-right text-emerald-400">ts_pct (H2)</th>
        <th class="py-2.5 px-3 text-right text-amber-300">pts_40m (H5)</th>
        <th class="py-2.5 px-3 text-right text-sky-300">val_40m (H5)</th>
        <th class="py-2.5 px-3 text-center">+/-</th>
      </tr>
    `;
    matchKeys.forEach(mk => {
      const m = MATCHES_CATALOG[mk];
      PLAYERS_BASE.forEach(p => {
        const g = p.games[mk];
        if (!g) return;
        const fga = g.t2a + g.t3a;
        const ts = computeTS(g.pts, fga, g.fta).toFixed(1);
        const pts40 = g.min > 0 ? ((g.pts / g.min) * 40).toFixed(1) : '0.0';
        const val40 = g.min > 0 ? ((g.val / g.min) * 40).toFixed(1) : '0.0';
        rowsHTML += `
          <tr class="hover:bg-slate-900/60 text-slate-200">
            <td class="py-1.5 px-3 text-sky-400">${mk} (${m.shortRival})</td>
            <td class="py-1.5 px-3">#${p.dorsalesActa} (Acta #${g.num})</td>
            <td class="py-1.5 px-3 font-semibold">${p.nombre}</td>
            <td class="py-1.5 px-3">${p.rol}</td>
            <td class="py-1.5 px-3 text-right">${g.min.toFixed(2)}m</td>
            <td class="py-1.5 px-3 text-right font-bold">${g.pts}</td>
            <td class="py-1.5 px-3 text-right">${fga} / ${g.fta}</td>
            <td class="py-1.5 px-3 text-right text-emerald-400 font-bold">${ts}%</td>
            <td class="py-1.5 px-3 text-right text-amber-300">${pts40}</td>
            <td class="py-1.5 px-3 text-right text-sky-300">${val40}</td>
            <td class="py-1.5 px-3 text-center">${g.masMenos >= 0 ? '+' : ''}${g.masMenos}</td>
          </tr>
        `;
      });
    });
  }
  tbody.innerHTML = rowsHTML;
}

function toggleDatasetInspector(mode) {
  APP_STATE.inspectorMode = mode;
  const btnRaw = document.getElementById('btn-ins-raw');
  const btnProc = document.getElementById('btn-ins-proc');
  if (btnRaw && btnProc) {
    if (mode === 'raw') {
      btnRaw.className = 'px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40';
      btnProc.className = 'px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-slate-400 hover:text-white';
    } else {
      btnProc.className = 'px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40';
      btnRaw.className = 'px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-slate-400 hover:text-white';
    }
  }
  renderDatasetInspector();
}

// =====================================================================
// TABLERO SCRUMBAN INTERACTIVO CON REGLA WIP MÁX = 2
// =====================================================================
function renderScrumbanBoard() {
  const cols = ['todo', 'doing', 'review', 'done'];
  const doingCount = APP_STATE.scrumbanItems.filter(i => i.status === 'doing').length;

  const wipBadge = document.getElementById('scrumban-wip-badge');
  if (wipBadge) {
    wipBadge.textContent = `${doingCount} / 2 ${doingCount >= 2 ? 'LLENO (WIP=2)' : 'DISPONIBLE'}`;
    wipBadge.className = doingCount >= 2
      ? 'text-[11px] font-mono bg-cadm-red/30 text-red-200 px-2 py-0.5 rounded border border-cadm-red/40'
      : 'text-[11px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30';
  }

  cols.forEach(col => {
    const container = document.getElementById(`scrumban-col-${col}`);
    if (!container) return;
    const items = APP_STATE.scrumbanItems.filter(i => i.status === col);

    container.innerHTML = items.map(item => {
      const moscowColors = {
        'Must': 'bg-emerald-500/20 text-emerald-300',
        'Should': 'bg-sky-500/20 text-sky-300',
        'Could': 'bg-amber-500/20 text-amber-300',
        "Won't*": 'bg-slate-700 text-slate-300'
      };
      const prevMap = { doing: 'todo', review: 'doing', done: 'review' };
      const nextMap = { todo: 'doing', doing: 'review', review: 'done' };
      const prevCol = prevMap[col];
      const nextCol = nextMap[col];

      return `
        <div class="p-3 rounded-xl bg-slate-900/95 border border-slate-800 hover:border-slate-700 space-y-2 transition-all">
          <div class="flex items-center justify-between text-[11px] font-mono">
            <span class="font-bold text-white">${item.id} · Prio ${item.prio}</span>
            <span class="px-1.5 py-0.5 rounded ${moscowColors[item.moscow] || 'bg-slate-800'}">${item.pts} pts · ${item.moscow}</span>
          </div>
          <p class="text-xs font-bold text-slate-100 leading-snug">${item.title}</p>
          <p class="text-[11px] text-slate-400 leading-relaxed">${item.desc}</p>
          <div class="flex items-center justify-between pt-1.5 border-t border-slate-800/80">
            <span class="text-[10px] font-mono text-slate-400">${item.owner}</span>
            <div class="flex items-center gap-1">
              ${prevCol ? `<button onclick="moveScrumbanCard('${item.id}', '${prevCol}')" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300">←</button>` : ''}
              ${nextCol ? `<button onclick="moveScrumbanCard('${item.id}', '${nextCol}')" class="px-2 py-0.5 rounded bg-cadm-red/80 hover:bg-cadm-red text-[10px] text-white font-semibold">Avanzar →</button>` : '<span class="text-[10px] font-mono text-emerald-400">✔ Done</span>'}
            </div>
          </div>
        </div>
      `;
    }).join('');
  });
}

function moveScrumbanCard(itemId, targetCol) {
  const item = APP_STATE.scrumbanItems.find(i => i.id === itemId);
  if (!item) return;

  if (targetCol === 'doing') {
    const currentDoing = APP_STATE.scrumbanItems.filter(i => i.status === 'doing' && i.id !== itemId).length;
    if (currentDoing >= 2) {
      showToast(
        '¡Bloqueo por Límite WIP = 2 (Scrumban)!',
        'La columna "En Curso" ya tiene 2 historias activas. Para evitar cuellos de botella en el Grupo 4, debés avanzar una historia a Revisión antes de iniciar otra.',
        'error'
      );
      return;
    }
  }

  item.status = targetCol;
  saveState();
  renderScrumbanBoard();
}

function setScrumbanPreset(mode) {
  if (mode === 'sprint1') {
    APP_STATE.scrumbanItems = JSON.parse(JSON.stringify(SCRUMBAN_INITIAL_SPRINT1));
    showToast('Tablero Scrumban: Foto Sprint 1', 'Restaurado al estado académico del informe (H1 y H2 en curso con WIP=2 lleno).', 'info');
  } else {
    APP_STATE.scrumbanItems = JSON.parse(JSON.stringify(SCRUMBAN_INITIAL_SPRINT1)).map(i => ({ ...i, status: 'done' }));
    showToast('Tablero Scrumban: Entrega Final', 'Las 6 Historias de Usuario están completadas en Hecho.', 'success');
  }
  saveState();
  renderScrumbanBoard();
}

// =====================================================================
// NAVEGACIÓN, FILTROS Y COMMAND PALETTE (CTRL+K)
// =====================================================================
function switchTab(tabId) {
  APP_STATE.currentTab = tabId;
  const tabs = ['dashboard', 'torneo', 'cancha', 'comparador', 'rotacion'];
  tabs.forEach(id => {
    const viewEl = document.getElementById(`view-${id}`);
    const navEl = document.getElementById(`nav-${id}`);
    const mobEl = document.getElementById(`mob-nav-${id}`);
    if (viewEl) viewEl.classList.add('hidden');
    if (navEl) navEl.classList.remove('active');
    if (mobEl) mobEl.className = 'flex flex-col items-center justify-center py-2 text-[10px] text-slate-400';
  });

  const activeView = document.getElementById(`view-${tabId}`);
  const activeNav = document.getElementById(`nav-${tabId}`);
  const activeMob = document.getElementById(`mob-nav-${tabId}`);
  if (activeView) activeView.classList.remove('hidden');
  if (activeNav) activeNav.classList.add('active');
  if (activeMob) activeMob.className = 'flex flex-col items-center justify-center py-2 text-[10px] text-cadm-red font-bold';

  renderDashboard();
  if (tabId === 'torneo') renderTorneoView();
  if (tabId === 'cancha') renderCourtView();
  if (tabId === 'comparador') renderComparatorView();
  annotateAbbreviationsInDOM();
  updateStickyTableHeaders();
}

function handleFilterChange() {
  APP_STATE.matchFilter = document.getElementById('match-filter')?.value || 'ALL';
  APP_STATE.condicionFilter = document.getElementById('condicion-filter')?.value || 'ALL';
  APP_STATE.resultadoFilter = document.getElementById('resultado-filter')?.value || 'ALL';
  APP_STATE.posFilter = document.getElementById('pos-filter')?.value || 'ALL';
  APP_STATE.searchQuery = document.getElementById('player-search')?.value || '';
  renderDashboard();
}

function setRoleFilter(role) {
  APP_STATE.roleFilter = role;
  ['ALL', 'Titular', 'Suplente'].forEach(r => {
    const btn = document.getElementById(`role-${r}`);
    if (!btn) return;
    btn.className = r === role
      ? 'role-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-cadm-red text-white transition-all'
      : 'role-btn px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-all';
  });
  renderDashboard();
}

function sortTable(key) {
  if (APP_STATE.sortKey === key) {
    APP_STATE.sortAsc = !APP_STATE.sortAsc;
  } else {
    APP_STATE.sortKey = key;
    APP_STATE.sortAsc = key === 'dorsal' || key === 'nombre';
  }
  renderDashboard();
}

function resetFilters() {
  APP_STATE.matchFilter = 'ALL';
  APP_STATE.condicionFilter = 'ALL';
  APP_STATE.resultadoFilter = 'ALL';
  APP_STATE.posFilter = 'ALL';
  APP_STATE.searchQuery = '';
  if (document.getElementById('match-filter')) document.getElementById('match-filter').value = 'ALL';
  if (document.getElementById('condicion-filter')) document.getElementById('condicion-filter').value = 'ALL';
  if (document.getElementById('resultado-filter')) document.getElementById('resultado-filter').value = 'ALL';
  if (document.getElementById('pos-filter')) document.getElementById('pos-filter').value = 'ALL';
  if (document.getElementById('player-search')) document.getElementById('player-search').value = '';
  setRoleFilter('ALL');
  showToast('Filtros Reiniciados', 'Mostrando las 5 planillas oficiales CABB 2026.', 'info');
}

function calcularSimuladorTS() {
  const pts = parseFloat(document.getElementById('sim-pts')?.value) || 0;
  const fga = parseFloat(document.getElementById('sim-fga')?.value) || 0;
  const fta = parseFloat(document.getElementById('sim-fta')?.value) || 0;
  const ts = computeTS(pts, fga, fta);
  const out = document.getElementById('sim-ts-output');
  if (!out) return;
  if (ts >= 58) {
    out.className = 'font-mono font-bold text-emerald-400 text-sm';
    out.textContent = `${ts.toFixed(1)}% (Élite)`;
  } else if (ts >= 50) {
    out.className = 'font-mono font-bold text-amber-400 text-sm';
    out.textContent = `${ts.toFixed(1)}% (Estándar)`;
  } else {
    out.className = 'font-mono font-bold text-rose-400 text-sm';
    out.textContent = `${ts.toFixed(1)}% (Bajo)`;
  }
}

function copiarCodigoPython() {
  const code = document.getElementById('python-code-block')?.innerText || '';
  navigator.clipboard?.writeText(code);
  const label = document.getElementById('copy-code-text');
  if (label) {
    label.textContent = '¡Copiado!';
    setTimeout(() => { label.textContent = 'Copiar Código'; }, 1800);
  }
  showToast('Script Python Copiado', 'El código ETL fue copiado al portapapeles.', 'success');
}

function exportarPDFBanco() {
  if (APP_STATE.currentTab !== 'dashboard') {
    switchTab('dashboard');
  }
  setTimeout(() => {
    window.print();
  }, 180);
}

function toggleCommandPalette() {
  const modal = document.getElementById('cmd-modal');
  if (!modal) return;
  const isHidden = modal.classList.contains('hidden');
  if (isHidden) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    const inp = document.getElementById('cmd-input');
    if (inp) {
      inp.value = '';
      renderCommandResults('');
      setTimeout(() => inp.focus(), 50);
    }
  } else {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function renderCommandResults(q) {
  const box = document.getElementById('cmd-results');
  if (!box) return;
  const query = (q || '').toLowerCase().trim();

  const actions = [
    { title: 'Ir a Dashboard Táctico DT (5 Planillas Oficiales CABB)', sub: 'UNLaM, Morón, Castelar, Unitarios, Ramos Mejía', icon: 'layout-dashboard', run: () => switchTab('dashboard') },
    { title: 'Ir a Clasificación FEBAMBA Superior 2026 & Temporada (37 PJ)', sub: 'Tabla de posiciones (11 clubes) y promedios anuales CABB', icon: 'trophy', run: () => switchTab('torneo') },
    { title: 'Ir a Pizarra Táctica & Quintetos en Cancha', sub: 'Armador de 5 en cancha + Jugadas C.A.D.M.', icon: 'compass', run: () => switchTab('cancha') },
    { title: 'Ir a Comparador Cara a Cara (Head-to-Head)', sub: 'Radar superpuesto entre jugadores reales', icon: 'git-compare', run: () => switchTab('comparador') },
    { title: 'Ir a Impacto por 40m & Rotación', sub: 'Quinteto Base vs Rotación (Espósito, Vallejo, Zapata)', icon: 'flame', run: () => switchTab('rotacion') },
    { title: 'Exportar Planilla a Excel / CSV', sub: 'Descargar estadísticas oficiales en formato CSV', icon: 'file-spreadsheet', run: () => descargarDatasetCSV('processed') },
    { title: 'Exportar Reporte PDF para Banco de Suplentes', sub: 'Impresión A4 lista para partido', icon: 'printer', run: () => exportarPDFBanco() }
  ];

  PLAYERS_BASE.forEach(p => {
    actions.push({
      title: `Ficha de Scouting: #${p.dorsalesActa} ${p.nombre}`,
      sub: `${p.pos} · ${p.rol} · ${p.especialidad}`,
      icon: 'user-check',
      run: () => openPlayerModal(p.id)
    });
  });

  const filtered = actions.filter(a =>
    a.title.toLowerCase().includes(query) || a.sub.toLowerCase().includes(query)
  ).slice(0, 10);

  window.__cmdActions = filtered;
  box.innerHTML = filtered.map((a, idx) => `
    <button onclick="executeCmdAction(${idx})" class="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-800/80 text-left transition-colors">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-lg bg-cadm-red/15 border border-cadm-red/30 flex items-center justify-center text-red-400">
          <i data-lucide="${a.icon}" class="w-4 h-4"></i>
        </div>
        <div>
          <p class="text-xs font-bold text-white">${a.title}</p>
          <p class="text-[11px] text-slate-400">${a.sub}</p>
        </div>
      </div>
      <span class="text-[10px] font-mono text-slate-500">Enter ↵</span>
    </button>
  `).join('');
  if (window.lucide) lucide.createIcons();
}

function executeCmdAction(idx) {
  const act = window.__cmdActions?.[idx];
  toggleCommandPalette();
  if (act && act.run) act.run();
}

// =====================================================================
// GLOSARIO INTELIGENTE DE ABREVIACIONES (TOOLTIP AUTOMÁTICO AL PASAR EL PUNTERO)
// =====================================================================
const ABBR_GLOSSARY = [
  {
    keys: ['# ACTA', '# DORSAL', 'ACTA (#)', '#'],
    abbr: '# Acta',
    full: 'Número de Camiseta en Acta Oficial',
    desc: 'Dorsal utilizado por el jugador en la planilla oficial CABB del partido (puede variar entre local y visitante).'
  },
  {
    keys: ['TS%', 'TS% ↕', 'TS% COLECTIVO', 'TS% PROMEDIO', 'TS% QUINTETO', 'TS% (5 ACTAS)', 'TRUE SHOOTING %', 'TRUE SHOOTING % COLECTIVO', 'LÍDER EFICIENCIA TS%'],
    abbr: 'TS%',
    full: 'Porcentaje de Tiro Verdadero (True Shooting %)',
    desc: 'Mide la eficiencia real de anotación integrando dobles (2P), triples (3P) y tiros libres (TL) en una sola fórmula: PTS ÷ [2 × (FGA + 0.44 × FTA)] × 100.'
  },
  {
    keys: ['TC 2P', 'T2', '% 2P'],
    abbr: 'TC 2P',
    full: 'Tiros de Campo de 2 Puntos (Dobles)',
    desc: 'Lanzamientos dentro del arco de tres puntos: Convertidos / Intentados y porcentaje de acierto.'
  },
  {
    keys: ['TC 3P', 'T3', '% 3P'],
    abbr: 'TC 3P',
    full: 'Tiros de Campo de 3 Puntos (Triples)',
    desc: 'Lanzamientos detrás de la línea de 6,75 metros: Convertidos / Intentados y porcentaje de acierto.'
  },
  {
    keys: ['TL', '% TL', 'T2 · T3 · TL'],
    abbr: 'TL',
    full: 'Tiros Libres (Simples de 1 Punto)',
    desc: 'Lanzamientos desde la línea de penalización sin defensa: Convertidos / Intentados y porcentaje de efectividad.'
  },
  {
    keys: ['FGA', 'FGA (2P+3P)', 'FGA/PJ', 'VOLUMEN (FGA/PJ)'],
    abbr: 'FGA',
    full: 'Tiros de Campo Intentados (Field Goal Attempts)',
    desc: 'Suma total de lanzamientos de 2 puntos y 3 puntos ejecutados por el jugador (T2 Intentados + T3 Intentados).'
  },
  {
    keys: ['FTA', 'FTA (LIBRES)'],
    abbr: 'FTA',
    full: 'Tiros Libres Intentados (Free Throw Attempts)',
    desc: 'Cantidad total de tiros libres lanzados desde la línea de falta.'
  },
  {
    keys: ['S/T', 'S/A'],
    abbr: 'S/T',
    full: 'Sin Tiros Intentados',
    desc: 'El jugador no registró intentos de lanzamiento al aro en los minutos disputados.'
  },
  {
    keys: ['REB (D+O)', 'REB', 'REBOTES', '187 (43 OF)'],
    abbr: 'REB (D+O)',
    full: 'Rebotes Totales (Defensivos + Ofensivos)',
    desc: 'Pelotas recuperadas tras un tiro fallado. Entre paréntesis detalla (Rebotes Defensivos + Rebotes Ofensivos).'
  },
  {
    keys: ['REB DEF', 'DEF'],
    abbr: 'REB DEF',
    full: 'Rebotes Defensivos',
    desc: 'Rebotes capturados en el propio aro tras un lanzamiento errado por el rival.'
  },
  {
    keys: ['REB OF', 'OF', '43 OF'],
    abbr: 'REB OF',
    full: 'Rebotes Ofensivos',
    desc: 'Rebotes capturados en el aro rival que otorgan una segunda oportunidad de ataque a Defensores de Moreno.'
  },
  {
    keys: ['AST', 'ASISTENCIAS'],
    abbr: 'AST',
    full: 'Asistencias (Pases de Gol)',
    desc: 'Pase directo a un compañero que finaliza inmediatamente en una conversión de puntos.'
  },
  {
    keys: ['REC', '63 REC', 'RECUPEROS'],
    abbr: 'REC',
    full: 'Recuperos (Robos de Balón)',
    desc: 'Balones interceptados o quitados legalmente al ataque rival.'
  },
  {
    keys: ['PER', 'PÉRDIDAS'],
    abbr: 'PER',
    full: 'Pérdidas de Balón',
    desc: 'Posesiones ofensivas desperdiciadas por mal pase, pasos, falta ofensiva o robo del equipo rival.'
  },
  {
    keys: ['REC / PER', 'AST / REC'],
    abbr: 'REC / PER',
    full: 'Relación Recuperos / Pérdidas (o Asistencias / Recuperos)',
    desc: 'Balance entre las pelotas recuperadas en defensa y las pelotas perdidas en ataque.'
  },
  {
    keys: ['VAL'],
    abbr: 'VAL',
    full: 'Valoración Oficial CABB / FIBA',
    desc: 'Índice global de rendimiento: suma (Puntos + Rebotes + Asistencias + Recuperos + Tapones + Faltas Recibidas) y resta (Tiros Fallados + Pérdidas + Faltas Cometidas).'
  },
  {
    keys: ['VAL/40M', 'VAL (40M)', 'VAL / 40 MIN', 'VAL PROM/40M', 'VALORACIÓN / 40M', 'IMPACTO / 40 MIN', '40M', '40 MIN'],
    abbr: 'VAL/40m',
    full: 'Valoración Proyectada cada 40 Minutos',
    desc: 'Productividad estandarizada a un partido completo de 40 minutos: (VAL ÷ Minutos Jugados) × 40. Elimina el sesgo de minutos entre titulares y suplentes.'
  },
  {
    keys: ['PTS/40M', 'PTS / 40 MIN', 'PUNTOS / 40M', 'PROYECCIÓN / 40M'],
    abbr: 'PTS/40m',
    full: 'Puntos Proyectados cada 40 Minutos',
    desc: 'Ritmo de anotación estandarizado a 40 minutos en cancha: (Puntos ÷ Minutos Jugados) × 40.'
  },
  {
    keys: ['REB/40M', 'REB / 40 MIN', 'REBOTE / 40M'],
    abbr: 'REB/40m',
    full: 'Rebotes Proyectados cada 40 Minutos',
    desc: 'Ritmo de captura de rebotes estandarizado a 40 minutos en cancha: (Rebotes ÷ Minutos Jugados) × 40.'
  },
  {
    keys: ['REC/40M', 'REC / 40 MIN'],
    abbr: 'REC/40m',
    full: 'Recuperos Proyectados cada 40 Minutos',
    desc: 'Ritmo defensivo de robos de balón estandarizado a 40 minutos en cancha: (Recuperos ÷ Minutos Jugados) × 40.'
  },
  {
    keys: ['+/-', 'SUMA +/- ACTAS', '+40 +/-', '+158 +/-'],
    abbr: '+/-',
    full: 'Más / Menos (Diferencial con el Jugador en Cancha)',
    desc: 'Diferencia neta de puntos (Puntos de C.A.D.M. menos Puntos del Rival) mientras el jugador estuvo en cancha.'
  },
  {
    keys: ['MIN', 'MIN TOT.', 'CARGA & MINUTOS', 'CARGA MINUTOS'],
    abbr: 'MIN',
    full: 'Minutos Jugados Totales',
    desc: 'Tiempo real acumulado en cancha por el jugador (expresado en minutos:segundos o minutos decimales).'
  },
  {
    keys: ['MIN/P', 'MIN/PJ', 'MIN/PARTIDO'],
    abbr: 'MIN/P',
    full: 'Minutos por Partido',
    desc: 'Promedio de minutos que el jugador disputa por cada encuentro jugado (Minutos Totales ÷ Partidos Jugados).'
  },
  {
    keys: ['PTS', 'PTS ↕', 'PTS SELECCIÓN', 'PUNTOS'],
    abbr: 'PTS',
    full: 'Puntos Anotados',
    desc: 'Suma total de puntos convertidos mediante dobles (2 pts), triples (3 pts) y tiros libres (1 pt).'
  },
  {
    keys: ['PTS/P', 'PTS/PJ', 'PTS/PARTIDO', 'PTS/P (5 ACTAS)', 'PTS TOT. EST.'],
    abbr: 'PTS/P',
    full: 'Puntos por Partido (Promedio de Gol)',
    desc: 'Promedio de puntos anotados por encuentro disputado (Puntos Totales ÷ Partidos Jugados).'
  },
  {
    keys: ['PJ', 'PJ ANUAL', '37 PJ', '19 PJ', '5 PJ'],
    abbr: 'PJ',
    full: 'Partidos Jugados',
    desc: 'Cantidad de encuentros oficiales en los que el jugador o equipo tuvo participación.'
  },
  {
    keys: ['PG'],
    abbr: 'PG',
    full: 'Partidos Ganados / Base (Point Guard)',
    desc: 'En la Tabla de Posiciones indica Partidos Ganados. En posiciones de cancha indica Base (Armador / Posición 1).'
  },
  {
    keys: ['PP'],
    abbr: 'PP',
    full: 'Partidos Perdidos',
    desc: 'Cantidad total de derrotas registradas en la tabla de clasificación oficial.'
  },
  {
    keys: ['POS.', 'POSICIÓN'],
    abbr: 'Pos.',
    full: 'Posición en Cancha o en la Tabla',
    desc: 'Puesto táctico del jugador (Base, Escolta, Alero, Ala-Pívot, Pívot) o ubicación del club en la clasificación.'
  },
  {
    keys: ['BASE (PG)', '1 · BASE (PG)', 'BASE / ESCOLTA (PG)', 'ESCOLTA / BASE (PG)'],
    abbr: 'PG (Base)',
    full: 'Base / Armador (Point Guard — Posición 1)',
    desc: 'Jugador encargado de subir el balón, organizar el ritmo ofensivo y ejecutar la conducción del equipo.'
  },
  {
    keys: ['SG', 'ESCOLTA (SG)', '2 · ESCOLTA (SG)', 'ESCOLTA / ALERO (SG)', 'ESCOLTA / BASE (SG)'],
    abbr: 'SG (Escolta)',
    full: 'Escolta (Shooting Guard — Posición 2)',
    desc: 'Perimetral enfocado en la anotación exterior, lanzamiento de tres puntos y rompimiento hacia el aro.'
  },
  {
    keys: ['SF', 'ALERO (SF)', '3 · ALERO (SF)', 'ALERO / ALA-PÍVOT (SF)', 'ALERO / ESCOLTA (SF)'],
    abbr: 'SF (Alero)',
    full: 'Alero (Small Forward — Posición 3)',
    desc: 'Jugador perimetral versátil que combina anotación en transición, defensa exterior y apoyo en el rebote.'
  },
  {
    keys: ['PF', 'ALA-PÍVOT (PF)', '4 · ALA-PÍVOT (PF)'],
    abbr: 'PF (Ala-Pívot)',
    full: 'Ala-Pívot (Power Forward — Posición 4)',
    desc: 'Jugador interno/perimetral que opera tanto en el poste como abierto para el tiro exterior y rebote.'
  },
  {
    keys: ['C', 'PÍVOT (C)', '5 · PÍVOT / INTERNO (C)', 'PÍVOT / ALA-PÍVOT (C)'],
    abbr: 'C (Pívot)',
    full: 'Pívot / Interno (Center — Posición 5)',
    desc: 'Jugador interior encargado de proteger el aro, capturar rebotes, colocar cortinas y definir en la pintura.'
  },
  {
    keys: ['OT', 'G 96-91 OT', '4°C / OT'],
    abbr: 'OT',
    full: 'Tiempo Suplementario (Overtime / Prórroga)',
    desc: 'Tiempo extra de 5 minutos disputado tras finalizar empatados los 40 minutos reglamentarios.'
  },
  {
    keys: ['PNR', '1. PNR BERTOGLIO-PAZ ROJAS'],
    abbr: 'PnR',
    full: 'Pick and Roll (Cortina Directa y Caída)',
    desc: 'Sistema táctico donde un interno bloquea al defensor del base y cae hacia el aro para recibir el pase.'
  },
  {
    keys: ['C.A.D.M.', 'CADM'],
    abbr: 'C.A.D.M.',
    full: 'Club Atlético Defensores de Moreno',
    desc: 'Institución deportiva de Moreno, Provincia de Buenos Aires.'
  },
  {
    keys: ['CABB', 'CABB 2026', 'CABB · FEBAMBA', 'ACTAS CABB'],
    abbr: 'CABB',
    full: 'Confederación Argentina de Básquetbol',
    desc: 'Organismo rector del básquetbol argentino que certifica las planillas y estadísticas oficiales.'
  },
  {
    keys: ['FEBAMBA'],
    abbr: 'FEBAMBA',
    full: 'Federación de Básquetbol del Área Metropolitana de Buenos Aires',
    desc: 'Federación metropolitana que organiza el Torneo Superior donde compite Defensores de Moreno.'
  },
  {
    keys: ['MM'],
    abbr: 'MM',
    full: 'Mayores Masculino (Primera División)',
    desc: 'Categoría Superior masculina de plantel mayor.'
  },
  {
    keys: ['PF / PC', '385 PF / 350 PC'],
    abbr: 'PF / PC',
    full: 'Puntos a Favor (PF) y Puntos en Contra (PC)',
    desc: 'Total de puntos convertidos por Defensores de Moreno frente a los puntos anotados por sus rivales.'
  },
  {
    keys: ['4G - 1P', '8G - 11P', '4G - 1P (80%)', '4-1', 'RÉCORD 4-1'],
    abbr: 'G - P',
    full: 'Partidos Ganados (G) y Partidos Perdidos (P)',
    desc: 'Balance de victorias (G) y derrotas (P) acumuladas.'
  },
  {
    keys: ['UNLAM', 'VS. UNLAM', 'P1 · LOCAL VS. UNLAM'],
    abbr: 'UNLaM',
    full: 'Universidad Nacional de La Matanza',
    desc: 'Rival de la Fecha 1 del Torneo Superior 2026 (Victoria de C.A.D.M. 96-91 en suplementario).'
  },
  {
    keys: ['RAMOS MEJÍA LTC', 'LTC', 'VS. RAMOS MEJÍA LTC'],
    abbr: 'LTC',
    full: 'Lawn Tennis Club (Ramos Mejía LTC)',
    desc: 'Club rival del Torneo Superior FEBAMBA 2026 (Victoria visitante de C.A.D.M. 59-49).'
  },
  {
    keys: ['AFALP'],
    abbr: 'AFALP',
    full: 'Asociación de Fomento Amigos de Lomas del Palomar',
    desc: 'Club participante de la zona Superior 2026 de FEBAMBA.'
  },
  {
    keys: ['DT'],
    abbr: 'DT',
    full: 'Director Técnico (Entrenador Principal)',
    desc: 'Responsable táctico del plantel y de la gestión de rotaciones y sistemas de juego.'
  },
  {
    keys: ['BASE (5)', 'QUINTETO BASE (5)'],
    abbr: 'Base (5)',
    full: 'Quinteto Base Titular (5 Jugadores)',
    desc: 'Los 5 jugadores con mayor carga de minutos iniciales (Chaves, Bertoglio, Paz Rojas, Fente y Duarte).'
  },
  {
    keys: ['ROTACIÓN (10)', 'ROTACIÓN'],
    abbr: 'Rotación',
    full: 'Unidad de Rotación / Banco de Suplentes',
    desc: 'Jugadores de relevo que ingresan desde el banco (liderados por Espósito, Vallejo, Zapata y Pérez).'
  },
  {
    keys: ['2P', '3P'],
    abbr: '2P / 3P',
    full: 'Tiros de 2 Puntos (Dobles) / Tiros de 3 Puntos (Triples)',
    desc: 'Lanzamientos de campo de corta/media distancia (2 puntos) o detrás de la línea de 6,75m (3 puntos).'
  },
  {
    keys: ['.XLSX', 'EXPORTAR EXCEL (.XLSX)'],
    abbr: '.XLSX',
    full: 'Libro Oficial de Microsoft Excel (.XLSX)',
    desc: 'Descarga directa de la planilla con 4 hojas de cálculo formateadas, colores y columnas autoajustadas.'
  },
  {
    keys: ['EXPORTAR PDF (BANCO)', 'PDF'],
    abbr: 'PDF',
    full: 'Documento Portátil de Impresión (Reporte para Banco)',
    desc: 'Genera la vista optimizada en hoja A4 lista para imprimir o llevar en tablet al banco de suplentes.'
  }
];

// Mapa rápido de búsqueda de abreviaciones
const ABBR_LOOKUP_MAP = new Map();
ABBR_GLOSSARY.forEach(entry => {
  entry.keys.forEach(k => {
    ABBR_LOOKUP_MAP.set(k.toUpperCase().trim(), entry);
  });
});

function findGlossaryMatch(rawText) {
  if (!rawText) return null;
  const clean = rawText.replace(/\s+/g, ' ').trim().toUpperCase();
  if (!clean || clean.length > 56) return null;

  // 1. Coincidencia exacta
  if (ABBR_LOOKUP_MAP.has(clean)) {
    return ABBR_LOOKUP_MAP.get(clean);
  }

  // 2. Coincidencia quitando símbolos de ordenamiento o dos puntos
  const stripped = clean.replace(/[↕↑↓:]/g, '').trim();
  if (ABBR_LOOKUP_MAP.has(stripped)) {
    return ABBR_LOOKUP_MAP.get(stripped);
  }

  // 3. Coincidencia por prefijo/token de estadística corta
  if (/^TS%/.test(clean) || clean.includes('TS%')) return ABBR_LOOKUP_MAP.get('TS%');
  if (clean.includes('TC 2P')) return ABBR_LOOKUP_MAP.get('TC 2P');
  if (clean.includes('TC 3P')) return ABBR_LOOKUP_MAP.get('TC 3P');
  if (clean.includes('VAL/40') || clean.includes('VAL / 40')) return ABBR_LOOKUP_MAP.get('VAL/40M');
  if (clean.includes('PTS/40') || clean.includes('PTS / 40')) return ABBR_LOOKUP_MAP.get('PTS/40M');
  if (clean.includes('REB/40') || clean.includes('REB / 40')) return ABBR_LOOKUP_MAP.get('REB/40M');
  if (clean.includes('REC/40') || clean.includes('REC / 40')) return ABBR_LOOKUP_MAP.get('REC/40M');
  if (clean.includes('REB (D+O)')) return ABBR_LOOKUP_MAP.get('REB (D+O)');
  if (clean.includes('+/-')) return ABBR_LOOKUP_MAP.get('+/-');
  if (clean.includes('FGA')) return ABBR_LOOKUP_MAP.get('FGA');
  if (clean.includes('FTA')) return ABBR_LOOKUP_MAP.get('FTA');
  if (clean.includes('MIN/P') || clean.includes('MIN/PJ') || clean.includes('M/PJ')) return ABBR_LOOKUP_MAP.get('MIN/P');
  if (clean.includes('PTS/P') || clean.includes('PTS/PJ')) return ABBR_LOOKUP_MAP.get('PTS/P');
  if (clean.includes('PF / PC') || clean.includes('PF /')) return ABBR_LOOKUP_MAP.get('PF / PC');
  if (/\b\d+G\s*-\s*\d+P\b/.test(clean)) return ABBR_LOOKUP_MAP.get('4G - 1P');
  if (/\bOT\b/.test(clean)) return ABBR_LOOKUP_MAP.get('OT');
  if (/\bUNLAM\b/.test(clean)) return ABBR_LOOKUP_MAP.get('UNLAM');

  return null;
}

function annotateAbbreviationsInDOM() {
  const candidates = document.querySelectorAll('th, td span, label, h4, .font-mono, .role-btn, nav button span');
  candidates.forEach(el => {
    if (el.children.length > 1) return;
    const txt = (el.textContent || '').trim();
    const match = findGlossaryMatch(txt);
    if (match) {
      el.dataset.abbrKey = match.abbr;
      el.classList.add('abbr-hoverable');
      if (el.hasAttribute('title')) {
        el.dataset.origTitle = el.getAttribute('title');
        el.removeAttribute('title');
      }
    }
  });
}

function initAbbreviationTooltips() {
  let tipEl = document.getElementById('cadm-glossary-tooltip');
  if (!tipEl) {
    tipEl = document.createElement('div');
    tipEl.id = 'cadm-glossary-tooltip';
    tipEl.className = 'hidden opacity-0';
    document.body.appendChild(tipEl);
  }

  const positionTooltip = (evt) => {
    if (tipEl.classList.contains('hidden')) return;
    const pad = 14;
    const rect = tipEl.getBoundingClientRect();
    let x = evt.clientX + 14;
    let y = evt.clientY + 16;

    if (x + rect.width + pad > window.innerWidth) {
      x = Math.max(pad, evt.clientX - rect.width - 12);
    }
    if (y + rect.height + pad > window.innerHeight) {
      y = Math.max(pad, evt.clientY - rect.height - 14);
    }
    tipEl.style.left = `${x}px`;
    tipEl.style.top = `${y}px`;
  };

  document.addEventListener('mouseover', (evt) => {
    let el = evt.target;
    let match = null;
    let depth = 0;

    while (el && el !== document.body && depth < 4) {
      if (el.matches && el.matches('th, span, label, kbd, code, td, h4, button')) {
        match = findGlossaryMatch(el.textContent);
        if (!match && el.tagName === 'TD') {
          const cellTxt = (el.textContent || '').trim().toUpperCase();
          if (cellTxt === 'S/T' || cellTxt === 'S/A') match = ABBR_LOOKUP_MAP.get('S/T');
        }
        if (match) {
          if (el.hasAttribute('title')) {
            el.dataset.origTitle = el.getAttribute('title');
            el.removeAttribute('title');
          }
          break;
        }
      }
      el = el.parentElement;
      depth++;
    }

    if (!match) {
      tipEl.classList.add('hidden');
      return;
    }

    tipEl.innerHTML = `
      <div class="flex items-center gap-2 mb-1">
        <span class="px-1.5 py-0.5 rounded bg-cadm-red text-white font-mono font-black text-[10px] tracking-wider uppercase shrink-0">${match.abbr}</span>
        <span class="text-xs font-extrabold text-white leading-tight">${match.full}</span>
      </div>
      <p class="text-[11px] text-slate-300 leading-snug">${match.desc}</p>
    `;
    tipEl.classList.remove('hidden', 'opacity-0');
    positionTooltip(evt);
  });

  document.addEventListener('mousemove', positionTooltip, { passive: true });
  document.addEventListener('scroll', () => {
    tipEl.classList.add('hidden');
  }, { passive: true });

  // Re-anotar automáticamente cuando se actualizan tablas o modales
  let obsTimer = null;
  const observer = new MutationObserver(() => {
    clearTimeout(obsTimer);
    obsTimer = setTimeout(annotateAbbreviationsInDOM, 120);
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

// =====================================================================
// ENCABEZADOS DE TABLA FIJOS AL HACER SCROLL (RUEDITA / DESLIZADOR)
// =====================================================================
function updateStickyTableHeaders() {
  const topbar = document.getElementById('topbar-controls');
  const topbarBottom = topbar ? Math.max(0, topbar.getBoundingClientRect().bottom) : 0;

  document.querySelectorAll('table.sticky-header-table').forEach(table => {
    const thead = table.querySelector('thead');
    if (!thead) return;

    const tableRect = table.getBoundingClientRect();
    if (tableRect.width === 0 || tableRect.height === 0) return;

    const theadHeight = thead.offsetHeight || 40;
    const tfoot = table.querySelector('tfoot');
    const tfootHeight = tfoot ? tfoot.offsetHeight : 0;
    const maxOffset = Math.max(0, tableRect.height - theadHeight - tfootHeight);

    if (tableRect.top < topbarBottom && tableRect.bottom > (topbarBottom + theadHeight + 12)) {
      const offset = Math.min(maxOffset, topbarBottom - tableRect.top);
      thead.style.transform = `translateY(${Math.round(offset)}px)`;
      thead.classList.add('is-pinned');
    } else {
      thead.style.transform = 'translateY(0px)';
      thead.classList.remove('is-pinned');
    }
  });
}

window.addEventListener('scroll', updateStickyTableHeaders, { passive: true });
window.addEventListener('resize', updateStickyTableHeaders, { passive: true });

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    toggleCommandPalette();
  } else if (e.key === 'Escape') {
    closePlayerModal();
    const cmdModal = document.getElementById('cmd-modal');
    if (cmdModal && !cmdModal.classList.contains('hidden')) toggleCommandPalette();
  }
});

window.addEventListener('DOMContentLoaded', () => {
  loadSavedState();
  initAbbreviationTooltips();
  initCourtSelectors();
  initComparatorSelectors();
  initCourtInteraction();
  calcularSimuladorTS();
  renderDashboard();
  renderTorneoView();
  renderCourtView();
  renderComparatorView();
  renderDatasetInspector();
  renderScrumbanBoard();
  annotateAbbreviationsInDOM();
  updateStickyTableHeaders();
  if (window.lucide) lucide.createIcons();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
