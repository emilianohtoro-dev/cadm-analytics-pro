/* =====================================================================
   C.A.D.M. ANALYTICS PRO v4.0 - DASHBOARD, TORNEO, ROTACIÓN Y COMPARADOR
   Renderizado de KPIs, tablas, fichas individuales y simulador dinámico
   ===================================================================== */

function renderDashboard() {
  const activeMatchKeys = getActiveMatchKeys();
  const players = getAggregatedPlayers({ matchKeys: activeMatchKeys });
  const allRosterForMatches = getAggregatedPlayers({
    matchKeys: activeMatchKeys,
    roleFilter: 'ALL',
    posFilter: 'ALL',
    searchQuery: ''
  });

  players.sort((a, b) => {
    const valA = a[APP_STATE.sortKey];
    const valB = b[APP_STATE.sortKey];
    if (typeof valA === 'string') {
      return APP_STATE.sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    return APP_STATE.sortAsc ? valA - valB : valB - valA;
  });

  updateContextBanner(activeMatchKeys);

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
  const teamVal40 = sumMin > 0 ? (sumVal / sumMin) * 40 : 0;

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

  // Líder TS% y escoltas calculados dinámicamente (con umbral mínimo de muestra)
  const minShotsThreshold = activeMatchKeys.length > 1 ? 6 : 3;
  const basePool = players.length ? players : allRosterForMatches;
  const qualifiedTS = basePool.filter(p => p.fga >= minShotsThreshold);
  const tsRanking = [...(qualifiedTS.length ? qualifiedTS : basePool)].sort((a, b) => b.ts - a.ts);
  const topTSPlayer = tsRanking[0];
  if (topTSPlayer) {
    document.getElementById('kpi-top-ts-name').textContent = `#${topTSPlayer.dorsal} ${topTSPlayer.nombreCorto}`;
    document.getElementById('kpi-top-ts-role').textContent = `${topTSPlayer.pts} PTS (${topTSPlayer.fga} FGA, ${topTSPlayer.fta} FTA · ${topTSPlayer.pj} PJ)`;
    document.getElementById('kpi-top-ts-val').textContent = topTSPlayer.ts.toFixed(1) + '%';

    const runnersEl = document.getElementById('kpi-top-ts-runners');
    if (runnersEl) {
      const runners = tsRanking.slice(1, 3);
      runnersEl.textContent = runners.length
        ? `Seguido por ${runners.map(r => `#${r.dorsal} ${r.nombreCorto} (${r.ts.toFixed(1)}% · ${r.fga} FGA)`).join(' y ')}`
        : 'Sin otros jugadores sobre el umbral mínimo de intentos';
    }
  }

  // Líder de minutos jugados
  const poolForLeaders = players.length ? players : allRosterForMatches;
  const sortedByMin = [...poolForLeaders].sort((a, b) => b.min - a.min);
  const topMinPlayer = sortedByMin[0];
  if (topMinPlayer) {
    document.getElementById('kpi-top-min-name').textContent = `#${topMinPlayer.dorsal} ${topMinPlayer.nombreCorto}`;
    document.getElementById('kpi-top-min-avg').textContent = `${topMinPlayer.minPj.toFixed(1)} MIN/PJ (${topMinPlayer.masMenos >= 0 ? '+' : ''}${topMinPlayer.masMenos} +/-)`;
    document.getElementById('kpi-total-min').textContent = `${topMinPlayer.min.toFixed(1)}m`;
  }
  const minChartSub = document.getElementById('min-chart-sub');
  if (minChartSub && sortedByMin.length > 0) {
    minChartSub.textContent = sortedByMin
      .slice(0, 5)
      .map(p => `${p.nombreCorto} (${p.min.toFixed(1)}m)`)
      .join(' · ');
  }

  // Distribución Titulares vs Rotación y contadores en botones de filtro
  const titularesList = allRosterForMatches.filter(p => p.rol === 'Titular');
  const suplentesList = allRosterForMatches.filter(p => p.rol === 'Suplente');
  const roleAllBtn = document.getElementById('role-ALL');
  const roleTitBtn = document.getElementById('role-Titular');
  const roleSupBtn = document.getElementById('role-Suplente');
  if (roleAllBtn) roleAllBtn.textContent = `Plantel (${allRosterForMatches.length})`;
  if (roleTitBtn) roleTitBtn.textContent = `Base (${titularesList.length})`;
  if (roleSupBtn) roleSupBtn.textContent = `Rotación (${suplentesList.length})`;

  const minTit = titularesList.reduce((acc, p) => acc + p.min, 0);
  const minSup = suplentesList.reduce((acc, p) => acc + p.min, 0);
  const totalMinAll = minTit + minSup || 1;
  const pctTit = ((minTit / totalMinAll) * 100).toFixed(1);
  const pctSup = ((minSup / totalMinAll) * 100).toFixed(1);
  document.getElementById('kpi-split-min').textContent = `${pctTit}% Base / ${pctSup}% Rotación`;

  const valTit40 = minTit > 0 ? (titularesList.reduce((a, p) => a + p.val, 0) / minTit) * 40 : 0;
  const valSup40 = minSup > 0 ? (suplentesList.reduce((a, p) => a + p.val, 0) / minSup) * 40 : 0;
  document.getElementById('kpi-impact-compare').textContent = `${valTit40.toFixed(1)} vs ${valSup40.toFixed(1)}`;

  const topVal40 = [...allRosterForMatches].filter(p => p.min >= 5).sort((a, b) => b.val40 - a.val40);
  const impactBadge = document.getElementById('kpi-impact-badge');
  if (impactBadge && topVal40.length >= 2) {
    impactBadge.textContent = `${topVal40[0].nombreCorto.split('. ').pop()} ${topVal40[0].val40.toFixed(1)} · ${topVal40[1].nombreCorto.split('. ').pop()} ${topVal40[1].val40.toFixed(1)}`;
  }
  const impactSub = document.getElementById('kpi-impact-sub');
  if (impactSub && topVal40.length >= 3) {
    impactSub.textContent = `${topVal40.slice(0, 3).map(p => `#${p.dorsal} ${p.nombreCorto} (${p.val40.toFixed(1)} · ${p.pj}PJ)`).join(', ')} lideran VAL/40m`;
  }

  // Renderizar tabla consolidada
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

  renderRivalBoxscorePanel(activeMatchKeys);
  updateDashboardCharts(players, activeMatchKeys);
  updateRotationView(allRosterForMatches);

  if (window.lucide) lucide.createIcons();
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
    titleEl.textContent = 'Club Atlético Defensores de Moreno — MM Superior 2026 (CABB / FEBAMBA)';
    noteEl.innerHTML = 'Estadísticas reales de actas oficiales: victorias ante <strong>UNLaM (96-91 OT)</strong>, <strong>Deportivo Morón (83-76)</strong>, <strong>Unitarios de Marcos Paz (84-66)</strong> y <strong>Ramos Mejía LTC (59-49)</strong>; caída ajustada ante <strong>Argentino de Castelar (63-68)</strong>.';
  }

  if (printSub) {
    printSub.textContent = `Partidos CABB 2026 incluidos: ${activeMatchKeys.join(', ')} | Unidad: ${APP_STATE.roleFilter}`;
  }
}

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
    const [, t2a] = rp.t2.split('/').map(Number);
    const [, t3a] = rp.t3.split('/').map(Number);
    const [, fta] = rp.tl.split('/').map(Number);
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

  const advice = `${player.especialidad}. En las actas analizadas acumula ${player.pts} PTS (T2: ${player.t2m}/${player.t2a}, T3: ${player.t3m}/${player.t3a}, TL: ${player.ftm}/${player.fta}), ${player.reb} rebotes (${player.rebDef} def + ${player.rebOf} of), ${player.rec} recuperos, ${player.val} de valoración y un diferencial +/- de ${player.masMenos >= 0 ? '+' : ''}${player.masMenos} sobre ${player.min.toFixed(1)} min (${player.pj} PJ).`;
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

  renderPlayerModalCharts(player, rawPlayer, gameKeys);
  if (window.lucide) lucide.createIcons();
}

function closePlayerModal() {
  const modal = document.getElementById('player-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function renderTorneoView() {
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

  renderTorneoChart(all5);
}

function verActaDesdeTabla(matchId) {
  APP_STATE.matchFilter = matchId;
  const sel = document.getElementById('match-filter');
  if (sel) sel.value = matchId;
  switchTab('dashboard');
  showToast('Acta Oficial Cargada', `Filtrando estadísticas de ${MATCHES_CATALOG[matchId].label}`, 'info');
}

function updateRotationView(allRoster) {
  const tit = allRoster.filter(p => p.rol === 'Titular');
  const sup = allRoster.filter(p => p.rol === 'Suplente');

  const calcUnitMetrics = (unit) => {
    const min = unit.reduce((a, p) => a + p.min, 0) || 1;
    return {
      min,
      pts40: Number(((unit.reduce((a, p) => a + p.pts, 0) / min) * 40).toFixed(1)),
      reb40: Number(((unit.reduce((a, p) => a + p.reb, 0) / min) * 40).toFixed(1)),
      rec40: Number(((unit.reduce((a, p) => a + p.rec, 0) / min) * 40).toFixed(1)),
      val40: Number(((unit.reduce((a, p) => a + p.val, 0) / min) * 40).toFixed(1))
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

  // Actualizar subtítulos y etiquetas de muestra desde los datos reales (sin valores escritos a mano)
  const fullRoster5 = getAggregatedPlayers({
    matchKeys: ['P1', 'P2', 'P3', 'P4', 'P5'],
    roleFilter: 'ALL',
    posFilter: 'ALL',
    searchQuery: '',
    includeZeroMin: true
  });
  const byId = Object.fromEntries(fullRoster5.map(p => [p.id, p]));
  const esp = byId.ESPOSITO;
  const val = byId.VALLEJO;
  const zap = byId.ZAPATA;
  const fen = byId.FENTE;

  const introEl = document.getElementById('rot-intro-summary');
  if (introEl && esp && val && fen && zap) {
    introEl.innerHTML = `Normalización cada 40 minutos sobre las 5 actas oficiales CABB. Destacan <strong>${esp.nombreCorto} (${esp.val40.toFixed(1)} VAL/40m · ${esp.pj} PJ, ${esp.min.toFixed(1)}m)</strong>, <strong>${val.nombreCorto} (${val.val40.toFixed(1)} · ${val.pj} PJ)</strong>, <strong>${fen.nombreCorto} (${fen.val40.toFixed(1)} · ${fen.pj} PJ)</strong> y <strong>${zap.nombreCorto} (${zap.val40.toFixed(1)} · ${zap.pj} PJ)</strong>.`;
  }

  const withMinutes = [...allRoster].filter(p => p.min >= 5).sort((a, b) => b.val40 - a.val40);
  const rankSubEl = document.getElementById('rot-ranking-sub');
  if (rankSubEl && withMinutes.length >= 3) {
    rankSubEl.textContent = `Liderado por ${withMinutes.slice(0, 3).map(p => `#${p.dorsal} ${p.nombreCorto} (${p.val40.toFixed(1)} VAL/40m · ${p.pj} PJ, ${p.min.toFixed(1)}m)`).join(', ')}`;
  }

  const simEspEl = document.getElementById('sim-sub-esposito');
  const simValEl = document.getElementById('sim-sub-vallejo');
  const simZapEl = document.getElementById('sim-sub-zapata');
  if (simEspEl && esp) simEspEl.textContent = `${esp.val40.toFixed(1)} VAL/40m · ${esp.ts.toFixed(1)}% TS% (${esp.pj} PJ, ${esp.min.toFixed(1)}m)`;
  if (simValEl && val) simValEl.textContent = `${val.val40.toFixed(1)} VAL/40m · ${val.ts.toFixed(1)}% TS% (${val.pj} PJ, ${val.min.toFixed(1)}m)`;
  if (simZapEl && zap) simZapEl.textContent = `${zap.val40.toFixed(1)} VAL/40m · ${zap.ts.toFixed(1)}% TS% (${zap.pj} PJ, ${zap.fga} FGA)`;

  renderRotationCharts(mTit, mSup, allRoster);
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

  const fullRoster = getAggregatedPlayers({
    matchKeys: ['P1', 'P2', 'P3', 'P4', 'P5'],
    roleFilter: 'ALL',
    posFilter: 'ALL',
    searchQuery: '',
    includeZeroMin: true
  });
  const byId = Object.fromEntries(fullRoster.map(p => [p.id, p]));
  const val40Esp = byId.ESPOSITO ? byId.ESPOSITO.val40 : 0;
  const val40Val = byId.VALLEJO ? byId.VALLEJO.val40 : 0;
  const val40Zap = byId.ZAPATA ? byId.ZAPATA.val40 : 0;
  const minChaves = byId.CHAVES ? byId.CHAVES.minPj : 30.0;
  const minPaz = byId.PAZ_ROJAS ? byId.PAZ_ROJAS.minPj : 26.5;
  const minBert = byId.BERTOGLIO ? byId.BERTOGLIO.minPj : 26.8;

  const extraValPerGame = ((mEsp * val40Esp) + (mVal * val40Val) + (mZap * val40Zap)) / 40 * 0.35;
  const fatigueReductionPct = Math.min(38, Math.round(((mEsp + mVal + mZap) / 16) * 32));

  const outVal = document.getElementById('sim-rot-val-gain');
  const outFatigue = document.getElementById('sim-rot-fatigue');
  const outLoad = document.getElementById('sim-rot-new-load');
  if (outVal) outVal.textContent = `+${(extraValPerGame * 5).toFixed(1)} VAL en 5 PJ (+${extraValPerGame.toFixed(1)}/PJ)`;
  if (outFatigue) outFatigue.textContent = `-${fatigueReductionPct}% Fatiga en Cierre 4°C / OT`;
  if (outLoad) outLoad.textContent = `Chaves ${(minChaves - mEsp * 0.6).toFixed(1)}m · Paz Rojas ${(minPaz - mZap * 0.5).toFixed(1)}m · Bertoglio ${(minBert - mVal * 0.6).toFixed(1)}m`;
}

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
  document.getElementById('comp-card-a-sub').textContent = `${pA.pos} · ${pA.rol} · Muestra actas: ${pA.pj} PJ (${pA.min.toFixed(1)}m) · Anual: ${pA.season2026.pj} PJ (${pA.season2026.ptsPj} PTS/P)`;
  document.getElementById('comp-card-b-title').textContent = `#${pB.dorsalesActa} ${pB.nombre}`;
  document.getElementById('comp-card-b-sub').textContent = `${pB.pos} · ${pB.rol} · Muestra actas: ${pB.pj} PJ (${pB.min.toFixed(1)}m) · Anual: ${pB.season2026.pj} PJ (${pB.season2026.ptsPj} PTS/P)`;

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
    verdictEl.innerHTML = `En la comparativa directa sobre estadísticas oficiales CABB 2026, <strong class="text-white">#${leader.dorsalesActa} ${leader.nombre}</strong> se impone en <strong>${Math.max(winsA, winsB)} de 7 indicadores</strong> (${leader.ts.toFixed(1)}% TS% en ${leader.fga} FGA, ${leader.val40} VAL/40m y ${leader.masMenos >= 0 ? '+' : ''}${leader.masMenos} +/- vs ${other.ts.toFixed(1)}% TS% en ${other.fga} FGA, ${other.val40} VAL/40m y ${other.masMenos >= 0 ? '+' : ''}${other.masMenos} +/- de #${other.dorsalesActa} ${other.nombre}).`;
  }

  renderComparatorRadar(pA, pB);
}
