/* =====================================================================
   C.A.D.M. ANALYTICS PRO v4.0 - EXPORTACIÓN EXCEL (.XLSX) Y PDF BANCO
   Generación nativa de libro Excel de 4 hojas con ExcelJS + impresión A4
   ===================================================================== */

async function descargarDatasetCSV() {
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

    // HOJA 1: PLANILLA TÁCTICA CONSOLIDADA C.A.D.M.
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

    // HOJA 2: ACTAS OFICIALES POR PARTIDO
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

      const ct = m.cadmTotals;
      const rt = m.rivalTotals;
      const cadmTS = computeTS(ct.pts, ct.t2a + ct.t3a, ct.fta);
      const rivTS = computeTS(rt.pts, rt.t2a + rt.t3a, rt.fta);

      const rCadm = ws2.getRow(currentRow);
      rCadm.values = [
        'C.A.D.M.', 'TOTALES DEFENSORES DE MORENO', '-', ct.min, ct.pts,
        `${ct.t2m}/${ct.t2a} (${ct.t2pct}%)`, `${ct.t3m}/${ct.t3a} (${ct.t3pct}%)`, `${ct.ftm}/${ct.fta} (${ct.ftpct}%)`,
        `${cadmTS.toFixed(1)}%`, ct.rebDef, ct.rebOf, ct.rebTot, ct.ast, ct.rec, ct.per, ct.val,
        `${ct.pts - rt.pts >= 0 ? '+' : ''}${ct.pts - rt.pts}`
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
        `${rt.pts - ct.pts >= 0 ? '+' : ''}${rt.pts - ct.pts}`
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

    // HOJA 3: CLASIFICACIÓN FEBAMBA SUPERIOR 2026 & ANUAL (37 PJ)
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

    // HOJA 4: SCOUTING DE RIVALES ENFRENTADOS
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
        const [, t2a] = rp.t2.split('/').map(Number);
        const [, t3a] = rp.t3.split('/').map(Number);
        const [, fta] = rp.tl.split('/').map(Number);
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
  const csvRows = ['sep=;'];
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

function exportarPDFBanco() {
  if (APP_STATE.currentTab !== 'dashboard') {
    switchTab('dashboard');
  }
  setTimeout(() => {
    window.print();
  }, 180);
}
