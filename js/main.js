/* =====================================================================
   C.A.D.M. ANALYTICS PRO v4.0 - CONTROLADOR PRINCIPAL DE NAVEGACIÓN
   Tabs, filtros, ordenamiento, calculadora TS%, Command Palette e inicio
   ===================================================================== */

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
    { title: 'Exportar Planilla a Excel (.XLSX)', sub: 'Descargar libro de 4 hojas formateado', icon: 'file-spreadsheet', run: () => descargarDatasetCSV() },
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
  annotateAbbreviationsInDOM();
  updateStickyTableHeaders();
  if (window.lucide) lucide.createIcons();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
