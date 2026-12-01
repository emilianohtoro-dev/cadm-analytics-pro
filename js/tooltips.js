/* =====================================================================
   C.A.D.M. ANALYTICS PRO v4.0 - GLOSARIO DE SIGLAS Y ENCABEZADOS FIJOS
   Tooltips automáticos al pasar el puntero y sticky table headers
   ===================================================================== */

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
    desc: 'Productividad estandarizada a un partido completo de 40 minutos: (VAL ÷ Minutos Jugados) × 40. Con pocos minutos puede amplificarse.'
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

  if (ABBR_LOOKUP_MAP.has(clean)) {
    return ABBR_LOOKUP_MAP.get(clean);
  }

  const stripped = clean.replace(/[↕↑↓:]/g, '').trim();
  if (ABBR_LOOKUP_MAP.has(stripped)) {
    return ABBR_LOOKUP_MAP.get(stripped);
  }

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

  let obsTimer = null;
  const observer = new MutationObserver(() => {
    clearTimeout(obsTimer);
    obsTimer = setTimeout(annotateAbbreviationsInDOM, 120);
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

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
