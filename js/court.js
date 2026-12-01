/* =====================================================================
   C.A.D.M. ANALYTICS PRO v4.0 - PIZARRA TÁCTICA & SIMULADOR DE QUINTETOS
   Manejo de los 5 jugadores en cancha, presets y canvas vectorial
   ===================================================================== */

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
    sel.innerHTML = allRoster.map(p =>
      `<option value="${p.id}">#${p.dorsalesActa} ${p.nombreCorto} (${p.posCode} · ${p.ts}% TS · ${p.val40} VAL/40)</option>`
    ).join('');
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
    titular: { PG: 'BERTOGLIO', SG: 'DUARTE', SF: 'FENTE', PF: 'CHAVES', C: 'PAZ_ROJAS', label: 'Quinteto Base Mayor Minutaje (Bertoglio, Duarte, Fente, Chaves, Paz Rojas)' },
    clutch: { PG: 'DUARTE', SG: 'VALLEJO', SF: 'ESPOSITO', PF: 'FENTE', C: 'PAZ_ROJAS', label: 'Quinteto Goleador / Clutch (Duarte, Vallejo, Espósito, Fente, Paz Rojas)' },
    unlam: { PG: 'BERTOGLIO', SG: 'VALLEJO', SF: 'ESPOSITO', PF: 'FENTE', C: 'PEREZ', label: 'Quinteto Victoria OT vs. UNLaM 96-91 (con 15 triples)' },
    impacto: { PG: 'BERTOGLIO', SG: 'ESPOSITO', SF: 'FENTE', PF: 'PAZ_ROJAS', C: 'ZAPATA', label: 'Quinteto Eficiencia TS% Élite (con Espósito + Fente + Zapata)' }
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
