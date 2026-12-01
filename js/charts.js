/* =====================================================================
   C.A.D.M. ANALYTICS PRO v4.0 - VISUALIZACIONES CHART.JS
   Gráficos del Dashboard, Ficha Individual, Torneo, Rotación y Comparador
   ===================================================================== */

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

function updateDashboardCharts(players, activeMatchKeys) {
  const playersWithMin = players.filter(p => p.min > 0);
  const labels = playersWithMin.map(p => `#${p.dorsal} ${p.nombreCorto}`);

  // 1. Gráfico True Shooting % (con tamaño de muestra FGA/FTA en tooltip)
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
                return ` TS%: ${p.ts.toFixed(1)}% · Muestra: ${p.pj} PJ, ${p.fga} FGA, ${p.fta} FTA (${p.pts} PTS)`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 85,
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

  // 2. Gráfico Minutos Jugados y Rotación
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
                return ` Total: ${p.min.toFixed(1)}m en ${p.pj} PJ (${p.minPj.toFixed(1)} MIN/PJ · +/-: ${p.masMenos >= 0 ? '+' : ''}${p.masMenos})`;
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
      x: p.fgaPj, y: p.ts, name: `#${p.dorsal} ${p.nombreCorto}`, ptsPj: p.ptsPj, fga: p.fga, pj: p.pj
    }));
    const supPoints = shooters.filter(p => p.rol === 'Suplente').map(p => ({
      x: p.fgaPj, y: p.ts, name: `#${p.dorsal} ${p.nombreCorto}`, ptsPj: p.ptsPj, fga: p.fga, pj: p.pj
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
                return ` ${raw.name}: ${raw.y.toFixed(1)}% TS | ${raw.x.toFixed(1)} FGA/PJ (Muestra: ${raw.pj} PJ, ${raw.fga} FGA)`;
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
            max: 80,
            grid: { color: 'rgba(148, 163, 184, 0.1)' },
            ticks: { color: '#94A3B8', callback: v => v + '%' }
          }
        }
      }
    });
  }

  // 4. Evolución en los 5 Partidos Oficiales CABB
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

function renderPlayerModalCharts(player, rawPlayer, gameKeys) {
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
              norm(player.ts, 75),
              norm(player.pts40, 32),
              norm(player.reb40, 14),
              norm(player.rec, 14),
              norm(player.val40, 38)
            ],
            backgroundColor: 'rgba(217, 30, 42, 0.32)',
            borderColor: '#D91E2A',
            borderWidth: 2,
            pointBackgroundColor: '#FFFFFF'
          },
          {
            label: 'Referencia Plantel C.A.D.M.',
            data: [norm(50.2, 75), norm(18.0, 32), norm(8.5, 14), norm(7.0, 14), norm(16.0, 38)],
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
}

function renderTorneoChart(all5) {
  const ctxSea = document.getElementById('chartSeasonComparison')?.getContext('2d');
  if (!ctxSea) return;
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

function renderRotationCharts(mTit, mSup, allRoster) {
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
        labels: withMinutes.map(p => `#${p.dorsal} ${p.nombreCorto} (${p.pj}PJ)`),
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
        plugins: {
          legend: { labels: { color: '#E2E8F0' } },
          tooltip: {
            callbacks: {
              afterLabel: ctx => {
                const p = withMinutes[ctx.dataIndex];
                return `Muestra real: ${p.pj} PJ · ${p.min.toFixed(1)} min (${p.fga} FGA)`;
              }
            }
          }
        },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(148, 163, 184, 0.1)' }, ticks: { color: '#94A3B8' } },
          x: { grid: { display: false }, ticks: { color: '#CBD5E1', font: { size: 10 } } }
        }
      }
    });
  }
}

function renderComparatorRadar(pA, pB) {
  const ctxComp = document.getElementById('chartCompRadar')?.getContext('2d');
  if (!ctxComp) return;
  if (chartCompRadarInstance) chartCompRadarInstance.destroy();

  const norm = (val, max) => Math.max(5, Math.min(100, Math.round((val / max) * 100)));
  chartCompRadarInstance = new Chart(ctxComp, {
    type: 'radar',
    data: {
      labels: ['True Shooting %', 'PTS / 40m', 'REB / 40m', 'VAL / 40m', 'PTS/P Anual'],
      datasets: [
        {
          label: `#${pA.dorsal} ${pA.nombreCorto}`,
          data: [norm(pA.ts, 75), norm(pA.pts40, 32), norm(pA.reb40, 14), norm(pA.val40, 38), norm(pA.annualPts, 14)],
          backgroundColor: 'rgba(217, 30, 42, 0.30)',
          borderColor: '#D91E2A',
          borderWidth: 2
        },
        {
          label: `#${pB.dorsal} ${pB.nombreCorto}`,
          data: [norm(pB.ts, 75), norm(pB.pts40, 32), norm(pB.reb40, 14), norm(pB.val40, 38), norm(pB.annualPts, 14)],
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
