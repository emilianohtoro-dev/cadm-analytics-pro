/* =====================================================================
   C.A.D.M. ANALYTICS PRO v3.5 - DATOS OFICIALES REALES CABB / FEBAMBA 2026
   Club Atlético Defensores de Moreno | MM - SUPERIOR 2026 - CABB / FEBAMBA
   ITUNM - UNM (Grupo 4: Toro · Barrios · Martínez · Fente)
   ===================================================================== */

// Escudo Oficial C.A.D.M.
const CADM_SVG_DATA_URI = "data:image/svg+xml;utf8," + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 260">
    <defs>
      <clipPath id="shieldClip">
        <path d="M22,32 C55,44 90,38 120,14 C150,38 185,44 218,32 C218,125 195,198 120,246 C45,198 22,125 22,32 Z"/>
      </clipPath>
    </defs>
    <path d="M14,24 C52,38 90,32 120,6 C150,32 188,38 226,24 C226,126 200,206 120,255 C40,206 14,126 14,24 Z" fill="#2B2B2B" stroke="#8C8C8C" stroke-width="3"/>
    <path d="M19,29 C54,42 90,36 120,11 C150,36 186,42 221,29 C221,125 196,200 120,248 C44,200 19,125 19,29 Z" fill="#111111" stroke="#D4D4D4" stroke-width="2"/>
    <g clip-path="url(#shieldClip)">
      <rect x="15" y="10" width="21" height="240" fill="#111111"/>
      <rect x="36" y="10" width="24" height="240" fill="#C8102E"/>
      <rect x="60" y="10" width="24" height="240" fill="#111111"/>
      <rect x="84" y="10" width="24" height="240" fill="#C8102E"/>
      <rect x="108" y="10" width="24" height="240" fill="#111111"/>
      <rect x="132" y="10" width="24" height="240" fill="#C8102E"/>
      <rect x="156" y="10" width="24" height="240" fill="#111111"/>
      <rect x="180" y="10" width="24" height="240" fill="#C8102E"/>
      <rect x="204" y="10" width="24" height="240" fill="#111111"/>
      <polygon points="-10,165 215,28 248,74 23,211" fill="#FFFFFF" stroke="#1F2937" stroke-width="2"/>
      <text x="122" y="131" font-family="Georgia, 'Times New Roman', serif" font-size="34" font-weight="bold" fill="#111111" text-anchor="middle" transform="rotate(-31.5 122 124)" letter-spacing="1">C.A.D.M.</text>
    </g>
    <path d="M22,32 C55,44 90,38 120,14 C150,38 185,44 218,32 C218,125 195,198 120,246 C45,198 22,125 22,32 Z" fill="none" stroke="#262626" stroke-width="4"/>
  </svg>
`);

// Logo Oficial FEBAMBA
const FEBAMBA_SVG_DATA_URI = "data:image/svg+xml;utf8," + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360">
    <rect width="360" height="360" rx="28" fill="#FFFFFF"/>
    <circle cx="180" cy="108" r="88" fill="none" stroke="#005596" stroke-width="14"/>
    <circle cx="180" cy="108" r="70" fill="#E31B23"/>
    <path d="M110,108 L250,108" stroke="#FFFFFF" stroke-width="6" fill="none"/>
    <path d="M122,68 C155,68 180,85 180,108 C180,131 155,148 122,148" stroke="#FFFFFF" stroke-width="6" fill="none"/>
    <path d="M135,44 C185,55 215,80 215,108 C215,136 185,161 135,172" stroke="#FFFFFF" stroke-width="6" fill="none"/>
    <path d="M180,38 C202,60 212,83 212,108 C212,133 202,156 180,178" stroke="#FFFFFF" stroke-width="6" fill="none"/>
    <text x="180" y="272" font-family="'Arial Narrow', Impact, sans-serif" font-size="68" font-weight="900" fill="#005596" text-anchor="middle" letter-spacing="2">FEBAMBA</text>
    <text x="180" y="306" font-family="Arial, sans-serif" font-size="17" font-weight="700" fill="#6B7280" text-anchor="middle" letter-spacing="0.3">FEDERACION DE BASQUETBOL DEL AREA</text>
    <text x="180" y="330" font-family="Arial, sans-serif" font-size="17" font-weight="700" fill="#6B7280" text-anchor="middle" letter-spacing="0.3">METROPOLITANA DE BUENOS AIRES</text>
  </svg>
`);

// Tabla Oficial de Clasificación - SUPERIOR 2026 - FEBAMBA / CABB
const FEBAMBA_STANDINGS_2026 = [
  { pos: 1,  equipo: "ESTUDIANTIL PORTEÑO",       pj: 20, pg: 20, pp: 0,  pts: 40, cociente: 1.000, isCADM: false, hasSheet: false },
  { pos: 2,  equipo: "NOLTING",                   pj: 19, pg: 14, pp: 5,  pts: 33, cociente: 0.736, isCADM: false, hasSheet: false },
  { pos: 3,  equipo: "UNIVERSIDAD DE LA MATANZA", pj: 19, pg: 13, pp: 6,  pts: 32, cociente: 0.684, isCADM: false, hasSheet: true, matchId: "P1", resVsCADM: "G C.A.D.M. 96-91 (OT)" },
  { pos: 4,  equipo: "C.A.S.A PADUA",             pj: 20, pg: 12, pp: 8,  pts: 32, cociente: 0.600, isCADM: false, hasSheet: false },
  { pos: 5,  equipo: "SITAS",                     pj: 20, pg: 9,  pp: 11, pts: 29, cociente: 0.450, isCADM: false, hasSheet: false },
  { pos: 6,  equipo: "DEFENSORES DE MORENO",      pj: 19, pg: 8,  pp: 11, pts: 27, cociente: 0.421, isCADM: true,  hasSheet: false },
  { pos: 7,  equipo: "PASO DEL REY",              pj: 19, pg: 8,  pp: 11, pts: 27, cociente: 0.421, isCADM: false, hasSheet: false },
  { pos: 8,  equipo: "A.F.A.L.P.",                pj: 19, pg: 7,  pp: 12, pts: 26, cociente: 0.368, isCADM: false, hasSheet: false },
  { pos: 9,  equipo: "RAMOS MEJIA LTC",           pj: 19, pg: 7,  pp: 12, pts: 26, cociente: 0.368, isCADM: false, hasSheet: true, matchId: "P5", resVsCADM: "G C.A.D.M. 59-49" },
  { pos: 10, equipo: "HURACAN DE SAN JUSTO",      pj: 20, pg: 6,  pp: 14, pts: 26, cociente: 0.300, isCADM: false, hasSheet: false },
  { pos: 11, equipo: "PORTEÑO ATLETICO CLUB",     pj: 20, pg: 3,  pp: 17, pts: 23, cociente: 0.150, isCADM: false, hasSheet: false }
];

// Estadísticas Acumuladas Anuales CABB - SUPERIOR 2026 (Defensores de Moreno - Mayores Masculino)
const CABB_SEASON_AVERAGES_2026 = [
  { nombre: "PAZ ROJAS, SEBASTIÁN",        dorsal: 11, pj: 37, minPartido: 28.5, ptsPartido: 11.6, ptsTotEst: 429, minTotEst: 1054.5, rol: "Titular" },
  { nombre: "CHAVES, JOAQUIN",             dorsal: 9,  pj: 36, minPartido: 25.8, ptsPartido: 4.5,  ptsTotEst: 162, minTotEst: 928.8,  rol: "Titular" },
  { nombre: "FENTE, TOMAS",                dorsal: 21, pj: 35, minPartido: 22.1, ptsPartido: 8.5,  ptsTotEst: 298, minTotEst: 773.5,  rol: "Titular" },
  { nombre: "BAIGORRIA, FRANCO GABRIEL",   dorsal: 6,  pj: 35, minPartido: 14.8, ptsPartido: 4.2,  ptsTotEst: 147, minTotEst: 518.0,  rol: "Suplente" },
  { nombre: "VALLEJO, DIEGO",              dorsal: 8,  pj: 31, minPartido: 25.7, ptsPartido: 10.9, ptsTotEst: 338, minTotEst: 796.7,  rol: "Suplente" },
  { nombre: "DUARTE, FLAVIO URIEL",        dorsal: 4,  pj: 31, minPartido: 23.0, ptsPartido: 9.1,  ptsTotEst: 282, minTotEst: 713.0,  rol: "Titular" },
  { nombre: "ZAPATA, CARLOS DARIO",        dorsal: 15, pj: 31, minPartido: 14.6, ptsPartido: 4.7,  ptsTotEst: 146, minTotEst: 452.6,  rol: "Suplente" },
  { nombre: "SIERRA, GONZALO URIEL",       dorsal: 3,  pj: 28, minPartido: 13.5, ptsPartido: 3.3,  ptsTotEst: 92,  minTotEst: 378.0,  rol: "Suplente" },
  { nombre: "BERTOGLIO, AGUSTIN",          dorsal: 7,  pj: 27, minPartido: 24.6, ptsPartido: 7.6,  ptsTotEst: 205, minTotEst: 664.2,  rol: "Titular" },
  { nombre: "ESPOSITO, SANTIAGO",          dorsal: 8,  pj: 18, minPartido: 22.6, ptsPartido: 13.1, ptsTotEst: 236, minTotEst: 406.8,  rol: "Suplente" },
  { nombre: "PEREZ, FACUNDO",              dorsal: 12, pj: 16, minPartido: 19.1, ptsPartido: 5.3,  ptsTotEst: 85,  minTotEst: 305.6,  rol: "Suplente" },
  { nombre: "PELOZO, ALEJO",               dorsal: 12, pj: 12, minPartido: 9.4,  ptsPartido: 1.5,  ptsTotEst: 18,  minTotEst: 112.8,  rol: "Suplente" },
  { nombre: "LEAL, SANTIAGO",              dorsal: 14, pj: 9,  minPartido: 11.1, ptsPartido: 0.4,  ptsTotEst: 4,   minTotEst: 99.9,   rol: "Suplente" },
  { nombre: "NOGUERA, ALESSANDRO JAVIER",  dorsal: 0,  pj: 0,  minPartido: 0.0,  ptsPartido: 0.0,  ptsTotEst: 0,   minTotEst: 0.0,    rol: "Suplente" }
];

// Catálogo de los 5 Partidos Oficiales CABB - MM - SUPERIOR 2026 con Actas Completas (C.A.D.M. + Rivales)
const MATCHES_CATALOG = {
  P1: {
    id: "P1",
    fechaNro: 1,
    rival: "UNIVERSIDAD DE LA MATANZA",
    shortRival: "UNLaM",
    condicion: "Local",
    resultado: "G",
    ptsFavor: 96,
    ptsContra: 91,
    minEquipo: 225,
    ot: true,
    label: "vs. Universidad de La Matanza (Local · G 96-91 OT)",
    badge: "CABB Superior 2026 · Local (Suplementario 225m)",
    resultText: "Victoria 96 - 91 (+5 en OT)",
    note: "Triunfo clave en tiempo suplementario ante el 3° de la tabla (UNLaM 13-6). Santiago Espósito (20 pts, 22 val), Diego Vallejo (19 pts, 15 val) y Tomás Fente (16 pts, 9/12 TL, +11) lideraron la ofensiva con 15/36 en triples (42%).",
    sha256: "a8e46b4c977b6f26...51a97626",
    cadmTotals: { min: "225:00", pts: 96, t2m: 15, t2a: 38, t2pct: 39, t3m: 15, t3a: 36, t3pct: 42, ftm: 21, fta: 34, ftpct: 62, rebDef: 30, rebOf: 10, rebTot: 40, ast: 3, rec: 10, per: 11, tapC: 0, tapR: 5, fc: 22, fr: 26, val: 80 },
    rivalTotals: { min: "225:00", pts: 91, t2m: 13, t2a: 31, t2pct: 42, t3m: 15, t3a: 41, t3pct: 37, ftm: 20, fta: 27, ftpct: 74, rebDef: 36, rebOf: 8, rebTot: 44, ast: 9, rec: 6, per: 14, tapC: 5, tapR: 0, fc: 26, fr: 20, val: 84 },
    rivalPlayers: [
      { num: 4,  nombre: "TRIULZI MARCHIAT, VALENTINO", min: "18:13", pts: 2,  t2: "0/0",  t3: "0/1",  tl: "2/2",   rebDef: 4,  rebOf: 0, reb: 4,  ast: 0, rec: 1, per: 1, val: 3,  masMenos: -16 },
      { num: 5,  nombre: "FRETE, MAURO",                min: "38:21", pts: 13, t2: "3/8",  t3: "1/5",  tl: "4/6",   rebDef: 10, rebOf: 2, reb: 12, ast: 5, rec: 1, per: 4, val: 17, masMenos: -2 },
      { num: 6,  nombre: "GÓMEZ, LUCIANO ADRIÁN",       min: "00:00", pts: 0,  t2: "0/0",  t3: "0/0",  tl: "0/0",   rebDef: 0,  rebOf: 0, reb: 0,  ast: 0, rec: 0, per: 0, val: 0,  masMenos: 0 },
      { num: 7,  nombre: "LOPEZ, EDUARDO ANDRES",       min: "05:12", pts: 0,  t2: "0/0",  t3: "0/1",  tl: "0/0",   rebDef: 0,  rebOf: 0, reb: 0,  ast: 0, rec: 0, per: 1, val: -3, masMenos: -4 },
      { num: 8,  nombre: "UTON, IGNACIO DANIEL",        min: "38:06", pts: 14, t2: "1/6",  t3: "4/12", tl: "0/0",   rebDef: 6,  rebOf: 0, reb: 6,  ast: 3, rec: 1, per: 5, val: 4,  masMenos: 4 },
      { num: 9,  nombre: "MARTINEZ SANZ, JUAN CRUZ",    min: "45:00", pts: 21, t2: "2/2",  t3: "5/6",  tl: "2/2",   rebDef: 9,  rebOf: 1, reb: 10, ast: 0, rec: 2, per: 0, val: 34, masMenos: -5 },
      { num: 10, nombre: "FIORENTINO, LUCAS MARTIN",    min: "09:24", pts: 0,  t2: "0/0",  t3: "0/0",  tl: "0/0",   rebDef: 0,  rebOf: 0, reb: 0,  ast: 0, rec: 0, per: 1, val: -4, masMenos: -2 },
      { num: 11, nombre: "GUTIERREZ, JUAN MARCELO",     min: "00:00", pts: 0,  t2: "0/0",  t3: "0/0",  tl: "0/0",   rebDef: 0,  rebOf: 0, reb: 0,  ast: 0, rec: 0, per: 0, val: 0,  masMenos: 0 },
      { num: 12, nombre: "ECHEVERRÍA, NAHUEL NICOLÁS",  min: "45:00", pts: 34, t2: "5/12", t3: "4/10", tl: "12/17", rebDef: 4,  rebOf: 4, reb: 8,  ast: 1, rec: 1, per: 2, val: 30, masMenos: -5 },
      { num: 13, nombre: "FERNÁNDEZ LARUMBE, EZEQUIEL", min: "25:41", pts: 7,  t2: "2/3",  t3: "1/6",  tl: "0/0",   rebDef: 3,  rebOf: 1, reb: 4,  ast: 0, rec: 0, per: 0, val: 3,  masMenos: 5 }
    ]
  },
  P2: {
    id: "P2",
    fechaNro: 2,
    rival: "DEPORTIVO MORON",
    shortRival: "Dep. Morón",
    condicion: "Local",
    resultado: "G",
    ptsFavor: 83,
    ptsContra: 76,
    minEquipo: 200,
    ot: false,
    label: "vs. Deportivo Morón (Local · G 83-76)",
    badge: "CABB Superior 2026 · Local",
    resultText: "Victoria 83 - 76 (+7)",
    note: "Defensores provocó 21 pérdidas en Deportivo Morón con 14 recuperos (5 de Joaquín Chaves). Diego Vallejo (20 pts, 19 val), Tomás Fente (19 pts, 18 val), Flavio Duarte (14 pts, 7 reb) y Sebastián Paz Rojas (12 reb, 6 ofensivos) dominaron el partido.",
    sha256: "f4868f3fc4907aa1...869b2719",
    cadmTotals: { min: "200:00", pts: 83, t2m: 20, t2a: 46, t2pct: 43, t3m: 10, t3a: 31, t3pct: 32, ftm: 13, fta: 27, ftpct: 48, rebDef: 27, rebOf: 14, rebTot: 41, ast: 10, rec: 14, per: 11, tapC: 0, tapR: 1, fc: 25, fr: 19, val: 69 },
    rivalTotals: { min: "200:00", pts: 76, t2m: 18, t2a: 36, t2pct: 50, t3m: 5, t3a: 18, t3pct: 28, ftm: 25, fta: 32, ftpct: 78, rebDef: 35, rebOf: 6, rebTot: 41, ast: 16, rec: 4, per: 21, tapC: 1, tapR: 0, fc: 21, fr: 25, val: 83 },
    rivalPlayers: [
      { num: 2,  nombre: "LOSITO, ALEJANDRO GERMAN",      min: "17:39", pts: 4,  t2: "2/3", t3: "0/3", tl: "0/0",  rebDef: 5, rebOf: 1, reb: 6,  ast: 1, rec: 0, per: 2, val: 4,  masMenos: -5 },
      { num: 3,  nombre: "MARTÍNEZ RECHACH, TOMÁS ALEJO", min: "40:00", pts: 17, t2: "4/8", t3: "0/2", tl: "9/10", rebDef: 2, rebOf: 0, reb: 2,  ast: 4, rec: 0, per: 3, val: 19, masMenos: -7 },
      { num: 4,  nombre: "RAU, TEO IGNACIO",              min: "00:00", pts: 0,  t2: "0/0", t3: "0/0", tl: "0/0",  rebDef: 0, rebOf: 0, reb: 0,  ast: 0, rec: 0, per: 0, val: 0,  masMenos: 0 },
      { num: 5,  nombre: "BALBUENA, JUAN FRANCO ARIEL",   min: "06:25", pts: 5,  t2: "1/1", t3: "0/0", tl: "3/3",  rebDef: 3, rebOf: 0, reb: 3,  ast: 0, rec: 0, per: 2, val: 8,  masMenos: -2 },
      { num: 6,  nombre: "NASO, BRIAN NAHUEL",            min: "35:09", pts: 16, t2: "2/7", t3: "2/4", tl: "6/6",  rebDef: 5, rebOf: 0, reb: 5,  ast: 3, rec: 1, per: 0, val: 21, masMenos: -4 },
      { num: 7,  nombre: "VILLALBA, NAZARENO MARIO",      min: "00:00", pts: 0,  t2: "0/0", t3: "0/0", tl: "0/0",  rebDef: 0, rebOf: 0, reb: 0,  ast: 0, rec: 0, per: 0, val: 0,  masMenos: 0 },
      { num: 8,  nombre: "LAPROVITTOLA, FEDERICO",        min: "26:43", pts: 9,  t2: "1/2", t3: "2/6", tl: "1/3",  rebDef: 9, rebOf: 0, reb: 9,  ast: 1, rec: 0, per: 5, val: 8,  masMenos: 3 },
      { num: 9,  nombre: "TESTON, ROBERTO VALOIS",        min: "32:05", pts: 5,  t2: "1/3", t3: "0/1", tl: "3/4",  rebDef: 3, rebOf: 3, reb: 6,  ast: 4, rec: 2, per: 3, val: 8,  masMenos: -2 },
      { num: 11, nombre: "ALEGRE, JESÚS NAHUEL BENJAMÍN", min: "24:06", pts: 15, t2: "5/8", t3: "1/1", tl: "2/4",  rebDef: 8, rebOf: 2, reb: 10, ast: 1, rec: 0, per: 5, val: 15, masMenos: -3 },
      { num: 13, nombre: "HECHAVARRIA, CAMILO",           min: "12:14", pts: 5,  t2: "2/4", t3: "0/0", tl: "1/2",  rebDef: 0, rebOf: 0, reb: 0,  ast: 2, rec: 1, per: 1, val: 4,  masMenos: -6 },
      { num: 14, nombre: "CALDERÓN, JUAN PABLO",          min: "05:36", pts: 0,  t2: "0/0", t3: "0/1", tl: "0/0",  rebDef: 0, rebOf: 0, reb: 0,  ast: 0, rec: 0, per: 0, val: -4, masMenos: -9 }
    ]
  },
  P3: {
    id: "P3",
    fechaNro: 3,
    rival: "ARGENTINO DE CASTELAR",
    shortRival: "Arg. Castelar",
    condicion: "Local",
    resultado: "P",
    ptsFavor: 63,
    ptsContra: 68,
    minEquipo: 200,
    ot: false,
    label: "vs. Argentino de Castelar (Local · P 63-68)",
    badge: "CABB Superior 2026 · Local",
    resultText: "Derrota 63 - 68 (-5)",
    note: "Alta efectividad interior en T2 (24/45 = 53%), pero baja eficacia en triples (4/25 = 16%) y libres (3/8). Gran actuación de Tomás Fente (17 pts, 8 reb, 21 val, 69.0% TS%), Paz Rojas (14 pts, 5 ast), Duarte (14 pts) y Carlos Zapata (7 pts en 19m, 11 val).",
    sha256: "2eb21d33455fc3ca...c25aa2ec",
    cadmTotals: { min: "200:00", pts: 63, t2m: 24, t2a: 45, t2pct: 53, t3m: 4, t3a: 25, t3pct: 16, ftm: 3, fta: 8, ftpct: 38, rebDef: 31, rebOf: 6, rebTot: 37, ast: 11, rec: 9, per: 14, tapC: 2, tapR: 4, fc: 7, fr: 12, val: 62 },
    rivalTotals: { min: "200:00", pts: 68, t2m: 16, t2a: 36, t2pct: 44, t3m: 9, t3a: 35, t3pct: 26, ftm: 9, fta: 10, ftpct: 90, rebDef: 34, rebOf: 9, rebTot: 43, ast: 13, rec: 7, per: 14, tapC: 4, tapR: 2, fc: 13, fr: 7, val: 66 },
    rivalPlayers: [
      { num: 3,  nombre: "ALVAREZ, FACUNDO",         min: "21:14", pts: 9,  t2: "3/6", t3: "1/5", tl: "0/0", rebDef: 4, rebOf: 0, reb: 4, ast: 0, rec: 1, per: 1, val: 5,  masMenos: 5 },
      { num: 4,  nombre: "AMATO, LUCIANO",           min: "22:42", pts: 10, t2: "2/6", t3: "2/8", tl: "0/0", rebDef: 4, rebOf: 0, reb: 4, ast: 1, rec: 1, per: 1, val: 3,  masMenos: 0 },
      { num: 5,  nombre: "MASSA, FELIPE",            min: "21:44", pts: 9,  t2: "2/4", t3: "1/3", tl: "2/2", rebDef: 6, rebOf: 0, reb: 6, ast: 3, rec: 0, per: 2, val: 15, masMenos: 0 },
      { num: 8,  nombre: "LESTON, JOAQUIN",          min: "19:28", pts: 0,  t2: "0/0", t3: "0/5", tl: "0/0", rebDef: 6, rebOf: 1, reb: 7, ast: 3, rec: 1, per: 2, val: 4,  masMenos: 5 },
      { num: 9,  nombre: "FUENTES, MATIAS",          min: "19:16", pts: 0,  t2: "0/1", t3: "0/3", tl: "0/0", rebDef: 1, rebOf: 0, reb: 1, ast: 0, rec: 0, per: 0, val: -5, masMenos: 2 },
      { num: 10, nombre: "SAYAL, EMANUEL",           min: "19:16", pts: 9,  t2: "2/4", t3: "1/4", tl: "2/2", rebDef: 4, rebOf: 0, reb: 4, ast: 2, rec: 0, per: 0, val: 11, masMenos: 2 },
      { num: 11, nombre: "PALACIOS, LUCAS",          min: "18:48", pts: 3,  t2: "1/2", t3: "0/1", tl: "1/2", rebDef: 5, rebOf: 2, reb: 7, ast: 2, rec: 2, per: 2, val: 12, masMenos: 5 },
      { num: 12, nombre: "GUERRERO PENAS, BAUTISTA", min: "20:04", pts: 7,  t2: "1/5", t3: "1/3", tl: "2/2", rebDef: 1, rebOf: 2, reb: 3, ast: 1, rec: 0, per: 1, val: 0,  masMenos: 3 },
      { num: 13, nombre: "PALACIOS, FRANCO",         min: "21:11", pts: 13, t2: "4/7", t3: "1/1", tl: "2/2", rebDef: 2, rebOf: 4, reb: 6, ast: 0, rec: 1, per: 2, val: 15, masMenos: 0 },
      { num: 14, nombre: "BELLISIMO, LUCAS",         min: "16:13", pts: 8,  t2: "1/1", t3: "2/2", tl: "0/0", rebDef: 1, rebOf: 0, reb: 1, ast: 1, rec: 1, per: 3, val: 6,  masMenos: 3 }
    ]
  },
  P4: {
    id: "P4",
    fechaNro: 4,
    rival: "UNITARIOS DE MARCOS PAZ",
    shortRival: "Unitarios MP",
    condicion: "Visitante",
    resultado: "G",
    ptsFavor: 84,
    ptsContra: 66,
    minEquipo: 200,
    ot: false,
    label: "vs. Unitarios de Marcos Paz (Visitante · G 84-66)",
    badge: "CABB Superior 2026 · Visitante",
    resultText: "Victoria 84 - 66 (+18)",
    note: "Exhibición colectiva en Marcos Paz (95 de Valoración total, 17 recuperos y solo 8 pérdidas). Sebastián Paz Rojas brilló con 25 pts (5/7 T2, 5/10 T3, 73.5% TS%, 28 val, +28), acompañado por Tomás Fente (16 pts, 20 val, +23), Flavio Duarte (15 pts) y Joaquín Chaves (10 reb, +20).",
    sha256: "e842bf99923700e9...f49a5d32",
    cadmTotals: { min: "200:00", pts: 84, t2m: 18, t2a: 38, t2pct: 47, t3m: 12, t3a: 40, t3pct: 30, ftm: 12, fta: 17, ftpct: 71, rebDef: 27, rebOf: 9, rebTot: 36, ast: 13, rec: 17, per: 8, tapC: 2, tapR: 0, fc: 18, fr: 22, val: 95 },
    rivalTotals: { min: "200:00", pts: 66, t2m: 12, t2a: 31, t2pct: 39, t3m: 10, t3a: 28, t3pct: 36, ftm: 12, fta: 17, ftpct: 71, rebDef: 41, rebOf: 10, rebTot: 51, ast: 9, rec: 4, per: 21, tapC: 0, tapR: 2, fc: 22, fr: 18, val: 61 },
    rivalPlayers: [
      { num: 0,  nombre: "GARCIA, JUAN IGNACIO",    min: "22:12", pts: 7,  t2: "2/5",  t3: "1/3", tl: "0/3", rebDef: 5,  rebOf: 0, reb: 5,  ast: 1, rec: 1, per: 5, val: 0,  masMenos: -8 },
      { num: 5,  nombre: "ROCCO, GUILLERMO",        min: "17:38", pts: 0,  t2: "0/1",  t3: "0/0", tl: "0/0", rebDef: 2,  rebOf: 0, reb: 2,  ast: 2, rec: 0, per: 2, val: -2, masMenos: -10 },
      { num: 6,  nombre: "ARAGONA, LAUTARO",        min: "12:38", pts: 0,  t2: "0/0",  t3: "0/0", tl: "0/0", rebDef: 2,  rebOf: 0, reb: 2,  ast: 0, rec: 1, per: 1, val: 3,  masMenos: -8 },
      { num: 7,  nombre: "PERALTA, SANTIAGO",       min: "22:14", pts: 9,  t2: "0/3",  t3: "2/6", tl: "3/4", rebDef: 3,  rebOf: 0, reb: 3,  ast: 2, rec: 0, per: 0, val: 5,  masMenos: -7 },
      { num: 8,  nombre: "SPINELLI, GIANFRANCO",    min: "15:59", pts: 3,  t2: "0/0",  t3: "1/3", tl: "0/0", rebDef: 5,  rebOf: 2, reb: 7,  ast: 0, rec: 0, per: 1, val: 6,  masMenos: -5 },
      { num: 9,  nombre: "GUEX, GEREMIAS",          min: "36:25", pts: 6,  t2: "3/3",  t3: "0/5", tl: "0/0", rebDef: 6,  rebOf: 3, reb: 9,  ast: 2, rec: 1, per: 2, val: 9,  masMenos: -26 },
      { num: 10, nombre: "ROCCO, MARCOS",           min: "40:00", pts: 31, t2: "7/16", t3: "3/7", tl: "8/8", rebDef: 15, rebOf: 4, reb: 19, ast: 0, rec: 1, per: 6, val: 37, masMenos: -18 },
      { num: 12, nombre: "BEAIN, BAUTISTA",         min: "27:19", pts: 4,  t2: "0/3",  t3: "1/1", tl: "1/2", rebDef: 3,  rebOf: 1, reb: 4,  ast: 2, rec: 0, per: 4, val: -1, masMenos: -19 },
      { num: 14, nombre: "ANDRADA, RAMIRO GABRIEL", min: "03:34", pts: 3,  t2: "0/0",  t3: "1/2", tl: "0/0", rebDef: 0,  rebOf: 0, reb: 0,  ast: 0, rec: 0, per: 0, val: 1,  masMenos: 8 },
      { num: 47, nombre: "VILLALBA, MATEO",         min: "01:57", pts: 3,  t2: "0/0",  t3: "1/1", tl: "0/0", rebDef: 0,  rebOf: 0, reb: 0,  ast: 0, rec: 0, per: 0, val: 3,  masMenos: 3 }
    ]
  },
  P5: {
    id: "P5",
    fechaNro: 5,
    rival: "RAMOS MEJIA LTC",
    shortRival: "Ramos Mejía",
    condicion: "Visitante",
    resultado: "G",
    ptsFavor: 59,
    ptsContra: 49,
    minEquipo: 200,
    ot: false,
    label: "vs. Ramos Mejía LTC (Visitante · G 59-49)",
    badge: "CABB Superior 2026 · Visitante",
    resultText: "Victoria 59 - 49 (+10)",
    note: "Defensa de élite dejando a Ramos Mejía en 49 puntos y 27% en T2 (9/33). Santiago Espósito (15 pts, 6 reb, 21 val, 63.8% TS%), Flavio Duarte (10 pts, 73.1% TS%, +10) y Joaquín Chaves (9 pts, 6 reb, 90.0% TS%, 12 val) cerraron el triunfo visitante.",
    sha256: "e02a31b0e1920073...3039e9eb",
    cadmTotals: { min: "200:00", pts: 59, t2m: 19, t2a: 39, t2pct: 49, t3m: 4, t3a: 19, t3pct: 21, ftm: 9, fta: 16, ftpct: 56, rebDef: 29, rebOf: 4, rebTot: 33, ast: 8, rec: 13, per: 13, tapC: 1, tapR: 2, fc: 20, fr: 17, val: 54 },
    rivalTotals: { min: "200:00", pts: 49, t2m: 9, t2a: 33, t2pct: 27, t3m: 6, t3a: 23, t3pct: 26, ftm: 13, fta: 20, ftpct: 65, rebDef: 29, rebOf: 6, rebTot: 35, ast: 6, rec: 9, per: 17, tapC: 2, tapR: 1, fc: 17, fr: 19, val: 37 },
    rivalPlayers: [
      { num: 4,  nombre: "ARES, AGUSTIN",                   min: "34:09", pts: 9,  t2: "2/5", t3: "1/6", tl: "2/4",  rebDef: 1, rebOf: 1, reb: 2, ast: 3, rec: 1, per: 6, val: 2,  masMenos: -14 },
      { num: 5,  nombre: "MONROY, HUGO DANIEL",             min: "33:42", pts: 11, t2: "2/8", t3: "0/4", tl: "7/10", rebDef: 2, rebOf: 1, reb: 3, ast: 1, rec: 3, per: 3, val: 8,  masMenos: -4 },
      { num: 6,  nombre: "STEPANCICH, MATEO TOMAS",         min: "04:42", pts: 3,  t2: "0/0", t3: "1/1", tl: "0/0",  rebDef: 1, rebOf: 0, reb: 1, ast: 0, rec: 0, per: 0, val: 4,  masMenos: -2 },
      { num: 7,  nombre: "LEAL, SEBASTIAN",                 min: "21:35", pts: 7,  t2: "2/6", t3: "1/2", tl: "0/0",  rebDef: 3, rebOf: 0, reb: 3, ast: 0, rec: 2, per: 2, val: 7,  masMenos: -5 },
      { num: 8,  nombre: "DE LOS SANTOS, EMIR",             min: "05:25", pts: 0,  t2: "0/0", t3: "0/1", tl: "0/0",  rebDef: 1, rebOf: 0, reb: 1, ast: 0, rec: 0, per: 0, val: -1, masMenos: -3 },
      { num: 9,  nombre: "PERICOLI, ALEXIS ROLANDO",        min: "04:10", pts: 0,  t2: "0/0", t3: "0/0", tl: "0/0",  rebDef: 0, rebOf: 0, reb: 0, ast: 0, rec: 0, per: 0, val: 0,  masMenos: -6 },
      { num: 11, nombre: "AUSLENDER, TADEO",                min: "29:03", pts: 8,  t2: "2/4", t3: "1/3", tl: "1/2",  rebDef: 4, rebOf: 0, reb: 4, ast: 1, rec: 1, per: 1, val: 8,  masMenos: -5 },
      { num: 12, nombre: "SCORINI WIZENBERG, MATIAS",       min: "03:19", pts: 0,  t2: "0/0", t3: "0/1", tl: "0/0",  rebDef: 1, rebOf: 0, reb: 1, ast: 0, rec: 0, per: 0, val: 0,  masMenos: 0 },
      { num: 13, nombre: "HERSCOVICH, BRIAN DAVID",         min: "25:49", pts: 3,  t2: "1/2", t3: "0/0", tl: "1/2",  rebDef: 7, rebOf: 1, reb: 8, ast: 1, rec: 1, per: 3, val: 8,  masMenos: -6 },
      { num: 14, nombre: "SACCINELLI, JULIAN KEVIN AYRTON", min: "16:18", pts: 0,  t2: "0/3", t3: "0/0", tl: "0/0",  rebDef: 4, rebOf: 0, reb: 4, ast: 0, rec: 0, per: 0, val: -2, masMenos: -4 },
      { num: 15, nombre: "MASTRANDREA, LEONEL",             min: "21:42", pts: 8,  t2: "0/5", t3: "2/5", tl: "2/2",  rebDef: 5, rebOf: 3, reb: 8, ast: 0, rec: 1, per: 2, val: 3,  masMenos: -1 }
    ]
  }
};

// Plantel Oficial Real de Defensores de Moreno (Mayores Masculino - Superior 2026 - CABB / FEBAMBA)
// Nota de Ingeniería de Datos (H1): En actas CABB, algunos jugadores cambian dorsal entre local y visitante
// (ej. Fente #21/#5, Martínez #77/#14, Sierra #3/#5/#10, Vallejo #9/#8, Pérez #12/#10, Leal #14/#12).
// El pipeline ETL unifica sus registros por identidad canónica (nombre).
const PLAYERS_BASE = [
  {
    id: "FENTE",
    dorsal: 21,
    dorsalesActa: "21 / 5",
    nombre: "FENTE, TOMAS",
    nombreCorto: "T. Fente",
    pos: "Escolta / Alero (SG)",
    posCode: "SG",
    rol: "Titular",
    season2026: { pj: 35, minPj: 22.1, ptsPj: 8.5 },
    especialidad: "Goleador, 50% en Triples (8/16) y +40 en +/-",
    games: {
      P1: { num: 21, minStr: "29:03", min: 29.05, pts: 16, t2m: 2, t2a: 7,  t3m: 1, t3a: 2,  ftm: 9, fta: 12, rebDef: 2, rebOf: 2, reb: 4,  ast: 0, rec: 3, per: 0, tapC: 0, tapR: 1, fc: 3, fr: 6, val: 16, masMenos: 11 },
      P2: { num: 21, minStr: "27:29", min: 27.48, pts: 19, t2m: 5, t2a: 8,  t3m: 2, t3a: 4,  ftm: 3, fta: 8,  rebDef: 3, rebOf: 2, reb: 5,  ast: 0, rec: 3, per: 2, tapC: 0, tapR: 1, fc: 3, fr: 7, val: 18, masMenos: -1 },
      P3: { num: 21, minStr: "28:26", min: 28.43, pts: 17, t2m: 3, t2a: 6,  t3m: 3, t3a: 5,  ftm: 2, fta: 3,  rebDef: 6, rebOf: 2, reb: 8,  ast: 1, rec: 1, per: 2, tapC: 1, tapR: 1, fc: 0, fr: 2, val: 21, masMenos: 5 },
      P4: { num: 5,  minStr: "29:08", min: 29.13, pts: 16, t2m: 3, t2a: 8,  t3m: 1, t3a: 3,  ftm: 7, fta: 10, rebDef: 4, rebOf: 2, reb: 6,  ast: 2, rec: 4, per: 3, tapC: 0, tapR: 0, fc: 2, fr: 7, val: 20, masMenos: 23 },
      P5: { num: 5,  minStr: "23:08", min: 23.13, pts: 7,  t2m: 1, t2a: 7,  t3m: 1, t3a: 2,  ftm: 2, fta: 2,  rebDef: 3, rebOf: 0, reb: 3,  ast: 0, rec: 1, per: 3, tapC: 0, tapR: 1, fc: 0, fr: 4, val: 4,  masMenos: 2 }
    }
  },
  {
    id: "PAZ_ROJAS",
    dorsal: 11,
    dorsalesActa: "11",
    nombre: "PAZ ROJAS, SEBASTIÁN",
    nombreCorto: "S. Paz Rojas",
    pos: "Ala-Pívot (PF)",
    posCode: "PF",
    rol: "Titular",
    season2026: { pj: 37, minPj: 28.5, ptsPj: 11.6 },
    especialidad: "Líder Anual en PJ (37) y Minutos (28.5m) · Rebote y Tiro Exterior",
    games: {
      P1: { num: 11, minStr: "15:56", min: 15.93, pts: 10, t2m: 2, t2a: 4,  t3m: 2, t3a: 2,  ftm: 0, fta: 0,  rebDef: 5, rebOf: 0, reb: 5,  ast: 0, rec: 1, per: 3, tapC: 0, tapR: 1, fc: 1, fr: 2, val: 11, masMenos: -6 },
      P2: { num: 11, minStr: "32:58", min: 32.97, pts: 5,  t2m: 0, t2a: 4,  t3m: 1, t3a: 8,  ftm: 2, fta: 4,  rebDef: 6, rebOf: 6, reb: 12, ast: 2, rec: 1, per: 3, tapC: 0, tapR: 0, fc: 4, fr: 2, val: 2,  masMenos: 7 },
      P3: { num: 11, minStr: "34:29", min: 34.48, pts: 14, t2m: 7, t2a: 14, t3m: 0, t3a: 2,  ftm: 0, fta: 2,  rebDef: 5, rebOf: 0, reb: 5,  ast: 5, rec: 3, per: 6, tapC: 1, tapR: 1, fc: 3, fr: 2, val: 9,  masMenos: -2 },
      P4: { num: 11, minStr: "32:23", min: 32.38, pts: 25, t2m: 5, t2a: 7,  t3m: 5, t3a: 10, ftm: 0, fta: 0,  rebDef: 4, rebOf: 2, reb: 6,  ast: 2, rec: 3, per: 0, tapC: 2, tapR: 0, fc: 4, fr: 1, val: 28, masMenos: 28 },
      P5: { num: 11, minStr: "16:55", min: 16.92, pts: 7,  t2m: 3, t2a: 6,  t3m: 0, t3a: 2,  ftm: 1, fta: 2,  rebDef: 3, rebOf: 1, reb: 4,  ast: 3, rec: 0, per: 3, tapC: 0, tapR: 0, fc: 5, fr: 2, val: 2,  masMenos: 9 }
    }
  },
  {
    id: "BERTOGLIO",
    dorsal: 7,
    dorsalesActa: "7",
    nombre: "BERTOGLIO, AGUSTIN",
    nombreCorto: "A. Bertoglio",
    pos: "Base (PG)",
    posCode: "PG",
    rol: "Titular",
    season2026: { pj: 27, minPj: 24.6, ptsPj: 7.6 },
    especialidad: "Conducción, Defensa Perimetral y +33 en +/-",
    games: {
      P1: { num: 7, minStr: "37:46", min: 37.77, pts: 5, t2m: 2, t2a: 3, t3m: 0, t3a: 5, ftm: 1, fta: 1, rebDef: 2, rebOf: 1, reb: 3, ast: 0, rec: 1, per: 1, tapC: 0, tapR: 0, fc: 3, fr: 2, val: 1,  masMenos: 15 },
      P2: { num: 7, minStr: "23:06", min: 23.10, pts: 5, t2m: 1, t2a: 3, t3m: 1, t3a: 4, ftm: 0, fta: 0, rebDef: 3, rebOf: 0, reb: 3, ast: 3, rec: 2, per: 0, tapC: 0, tapR: 0, fc: 4, fr: 1, val: 5,  masMenos: 7 },
      P3: { num: 7, minStr: "25:04", min: 25.07, pts: 0, t2m: 0, t2a: 0, t3m: 0, t3a: 3, ftm: 0, fta: 0, rebDef: 0, rebOf: 1, reb: 1, ast: 1, rec: 0, per: 0, tapC: 0, tapR: 0, fc: 2, fr: 1, val: -2, masMenos: -16 },
      P4: { num: 7, minStr: "23:49", min: 23.82, pts: 8, t2m: 1, t2a: 2, t3m: 2, t3a: 4, ftm: 0, fta: 0, rebDef: 3, rebOf: 1, reb: 4, ast: 2, rec: 4, per: 2, tapC: 0, tapR: 0, fc: 3, fr: 1, val: 11, masMenos: 18 },
      P5: { num: 7, minStr: "24:23", min: 24.38, pts: 4, t2m: 2, t2a: 3, t3m: 0, t3a: 4, ftm: 0, fta: 0, rebDef: 2, rebOf: 0, reb: 2, ast: 1, rec: 1, per: 0, tapC: 0, tapR: 0, fc: 4, fr: 2, val: 1,  masMenos: 9 }
    }
  },
  {
    id: "CHAVES",
    dorsal: 9,
    dorsalesActa: "9",
    nombre: "CHAVES, JOAQUIN",
    nombreCorto: "J. Chaves",
    pos: "Alero / Ala-Pívot (SF)",
    posCode: "SF",
    rol: "Titular",
    season2026: { pj: 36, minPj: 25.8, ptsPj: 4.5 },
    especialidad: "Reboteador (7.0 REB/PJ), Recuperos y Balance Defensivo",
    games: {
      P2: { num: 9, minStr: "25:31", min: 25.52, pts: 11, t2m: 1, t2a: 4, t3m: 2, t3a: 4, ftm: 3, fta: 6, rebDef: 4, rebOf: 0, reb: 4,  ast: 0, rec: 5, per: 2, tapC: 0, tapR: 0, fc: 3, fr: 3, val: 10, masMenos: 9 },
      P3: { num: 9, minStr: "29:42", min: 29.70, pts: 5,  t2m: 1, t2a: 1, t3m: 1, t3a: 5, ftm: 0, fta: 0, rebDef: 5, rebOf: 3, reb: 8,  ast: 2, rec: 2, per: 3, tapC: 0, tapR: 0, fc: 1, fr: 4, val: 13, masMenos: -6 },
      P4: { num: 9, minStr: "38:42", min: 38.70, pts: 4,  t2m: 2, t2a: 6, t3m: 0, t3a: 6, ftm: 0, fta: 1, rebDef: 9, rebOf: 1, reb: 10, ast: 3, rec: 1, per: 1, tapC: 0, tapR: 0, fc: 3, fr: 6, val: 9,  masMenos: 20 },
      P5: { num: 9, minStr: "26:14", min: 26.23, pts: 9,  t2m: 3, t2a: 4, t3m: 1, t3a: 1, ftm: 0, fta: 0, rebDef: 5, rebOf: 1, reb: 6,  ast: 1, rec: 0, per: 1, tapC: 0, tapR: 0, fc: 2, fr: 0, val: 12, masMenos: 3 }
    }
  },
  {
    id: "DUARTE",
    dorsal: 4,
    dorsalesActa: "4",
    nombre: "DUARTE, FLAVIO URIEL",
    nombreCorto: "F. Duarte",
    pos: "Escolta / Base (SG)",
    posCode: "SG",
    rol: "Titular",
    season2026: { pj: 31, minPj: 23.0, ptsPj: 9.1 },
    especialidad: "Regularidad Ofensiva (Doble dígito en los 5 PJ: 12.6 PTS/PJ)",
    games: {
      P1: { num: 4, minStr: "25:26", min: 25.43, pts: 10, t2m: 0, t2a: 3,  t3m: 3, t3a: 4, ftm: 1, fta: 4, rebDef: 3, rebOf: 0, reb: 3, ast: 0, rec: 0, per: 0, tapC: 0, tapR: 0, fc: 4, fr: 3, val: 5,  masMenos: 4 },
      P2: { num: 4, minStr: "20:05", min: 20.08, pts: 14, t2m: 6, t2a: 11, t3m: 0, t3a: 3, ftm: 2, fta: 6, rebDef: 3, rebOf: 4, reb: 7, ast: 2, rec: 1, per: 0, tapC: 0, tapR: 0, fc: 2, fr: 3, val: 13, masMenos: 2 },
      P3: { num: 4, minStr: "25:52", min: 25.87, pts: 14, t2m: 7, t2a: 13, t3m: 0, t3a: 3, ftm: 0, fta: 1, rebDef: 3, rebOf: 0, reb: 3, ast: 1, rec: 1, per: 1, tapC: 0, tapR: 2, fc: 0, fr: 1, val: 7,  masMenos: 6 },
      P4: { num: 4, minStr: "22:53", min: 22.88, pts: 15, t2m: 5, t2a: 11, t3m: 1, t3a: 4, ftm: 2, fta: 2, rebDef: 4, rebOf: 0, reb: 4, ast: 2, rec: 2, per: 1, tapC: 0, tapR: 0, fc: 1, fr: 2, val: 14, masMenos: 1 },
      P5: { num: 4, minStr: "25:01", min: 25.02, pts: 10, t2m: 3, t2a: 4,  t3m: 1, t3a: 2, ftm: 1, fta: 2, rebDef: 4, rebOf: 0, reb: 4, ast: 0, rec: 2, per: 1, tapC: 0, tapR: 0, fc: 1, fr: 1, val: 12, masMenos: 10 }
    }
  },
  {
    id: "ESPOSITO",
    dorsal: 8,
    dorsalesActa: "8",
    nombre: "ESPOSITO, SANTIAGO",
    nombreCorto: "S. Espósito",
    pos: "Escolta / Alero (SG)",
    posCode: "SG",
    rol: "Suplente",
    season2026: { pj: 18, minPj: 22.6, ptsPj: 13.1 },
    especialidad: "Líder Anual PTS/P (13.1) · #1 en Impacto/40m (36.1 VAL/40m y 62.8% TS%)",
    games: {
      P1: { num: 8, minStr: "25:37", min: 25.62, pts: 20, t2m: 4, t2a: 6, t3m: 2, t3a: 4, ftm: 6, fta: 11, rebDef: 6, rebOf: 1, reb: 7, ast: 2, rec: 3, per: 2, tapC: 0, tapR: 2, fc: 4, fr: 7, val: 22, masMenos: 9 },
      P5: { num: 8, minStr: "22:03", min: 22.05, pts: 15, t2m: 5, t2a: 9, t3m: 1, t3a: 1, ftm: 2, fta: 4,  rebDef: 5, rebOf: 1, reb: 6, ast: 2, rec: 3, per: 1, tapC: 0, tapR: 0, fc: 2, fr: 4, val: 21, masMenos: 8 }
    }
  },
  {
    id: "VALLEJO",
    dorsal: 9,
    dorsalesActa: "9 / 8",
    nombre: "VALLEJO, DIEGO",
    nombreCorto: "D. Vallejo",
    pos: "Escolta / Base (PG)",
    posCode: "PG",
    rol: "Suplente",
    season2026: { pj: 31, minPj: 25.7, ptsPj: 10.9 },
    especialidad: "Anotador Explosivo (19.5 PTS/PJ en actas · 61.0% TS% Élite)",
    games: {
      P1: { num: 9, minStr: "26:00", min: 26.00, pts: 19, t2m: 3, t2a: 7, t3m: 3, t3a: 6, ftm: 4, fta: 6, rebDef: 2, rebOf: 3, reb: 5, ast: 0, rec: 1, per: 2, tapC: 0, tapR: 0, fc: 2, fr: 3, val: 15, masMenos: 6 },
      P2: { num: 8, minStr: "30:47", min: 30.78, pts: 20, t2m: 4, t2a: 5, t3m: 3, t3a: 6, ftm: 3, fta: 3, rebDef: 2, rebOf: 1, reb: 3, ast: 1, rec: 2, per: 3, tapC: 0, tapR: 0, fc: 3, fr: 3, val: 19, masMenos: 4 }
    }
  },
  {
    id: "BAIGORRIA",
    dorsal: 6,
    dorsalesActa: "6",
    nombre: "BAIGORRIA, FRANCO GABRIEL",
    nombreCorto: "F. Baigorria",
    pos: "Alero / Escolta (SF)",
    posCode: "SF",
    rol: "Suplente",
    season2026: { pj: 35, minPj: 14.8, ptsPj: 4.2 },
    especialidad: "Rotación Perimetral (35 PJ en 2026 · +23 vs Unitarios)",
    games: {
      P1: { num: 6, minStr: "11:01", min: 11.02, pts: 3, t2m: 0, t2a: 0, t3m: 1, t3a: 3, ftm: 0, fta: 0, rebDef: 1, rebOf: 0, reb: 1, ast: 0, rec: 0, per: 0, tapC: 0, tapR: 1, fc: 1, fr: 2, val: 2,  masMenos: -6 },
      P2: { num: 6, minStr: "04:50", min: 4.83,  pts: 0, t2m: 0, t2a: 0, t3m: 0, t3a: 0, ftm: 0, fta: 0, rebDef: 0, rebOf: 0, reb: 0, ast: 0, rec: 0, per: 0, tapC: 0, tapR: 0, fc: 2, fr: 0, val: -2, masMenos: 1 },
      P3: { num: 6, minStr: "11:03", min: 11.05, pts: 2, t2m: 1, t2a: 2, t3m: 0, t3a: 3, ftm: 0, fta: 0, rebDef: 1, rebOf: 0, reb: 1, ast: 0, rec: 0, per: 2, tapC: 0, tapR: 0, fc: 0, fr: 1, val: -2, masMenos: -11 },
      P4: { num: 6, minStr: "26:02", min: 26.03, pts: 8, t2m: 0, t2a: 0, t3m: 2, t3a: 9, ftm: 2, fta: 2, rebDef: 1, rebOf: 2, reb: 3, ast: 0, rec: 1, per: 0, tapC: 0, tapR: 0, fc: 2, fr: 3, val: 6,  masMenos: 23 },
      P5: { num: 6, minStr: "13:02", min: 13.03, pts: 0, t2m: 0, t2a: 3, t3m: 0, t3a: 3, ftm: 0, fta: 2, rebDef: 2, rebOf: 0, reb: 2, ast: 0, rec: 2, per: 1, tapC: 0, tapR: 1, fc: 2, fr: 0, val: -8, masMenos: -2 }
    }
  },
  {
    id: "ZAPATA",
    dorsal: 15,
    dorsalesActa: "15",
    nombre: "ZAPATA, CARLOS DARIO",
    nombreCorto: "C. Zapata",
    pos: "Pívot (C)",
    posCode: "C",
    rol: "Suplente",
    season2026: { pj: 31, minPj: 14.6, ptsPj: 4.7 },
    especialidad: "Eficiencia Interior Élite (75.0% en T2 · 65.1% TS% · 15.8 VAL/40m)",
    games: {
      P1: { num: 15, minStr: "07:26", min: 7.43,  pts: 2, t2m: 1, t2a: 1, t3m: 0, t3a: 0, ftm: 0, fta: 0, rebDef: 1, rebOf: 1, reb: 2, ast: 0, rec: 1, per: 0, tapC: 0, tapR: 0, fc: 1, fr: 0, val: 4,  masMenos: -1 },
      P2: { num: 15, minStr: "00:00", min: 0.00,  pts: 0, t2m: 0, t2a: 0, t3m: 0, t3a: 0, ftm: 0, fta: 0, rebDef: 0, rebOf: 0, reb: 0, ast: 0, rec: 0, per: 0, tapC: 0, tapR: 0, fc: 0, fr: 0, val: 0,  masMenos: 0 },
      P3: { num: 15, minStr: "19:49", min: 19.82, pts: 7, t2m: 3, t2a: 4, t3m: 0, t3a: 0, ftm: 1, fta: 2, rebDef: 4, rebOf: 0, reb: 4, ast: 0, rec: 1, per: 0, tapC: 0, tapR: 0, fc: 0, fr: 1, val: 11, masMenos: -2 },
      P4: { num: 15, minStr: "03:13", min: 3.22,  pts: 0, t2m: 0, t2a: 0, t3m: 0, t3a: 0, ftm: 0, fta: 0, rebDef: 0, rebOf: 0, reb: 0, ast: 0, rec: 0, per: 0, tapC: 0, tapR: 0, fc: 0, fr: 0, val: 0,  masMenos: -8 },
      P5: { num: 15, minStr: "17:47", min: 17.78, pts: 5, t2m: 2, t2a: 3, t3m: 0, t3a: 0, ftm: 1, fta: 2, rebDef: 2, rebOf: 0, reb: 2, ast: 0, rec: 1, per: 1, tapC: 0, tapR: 0, fc: 2, fr: 1, val: 4,  masMenos: 2 }
    }
  },
  {
    id: "SIERRA",
    dorsal: 3,
    dorsalesActa: "3 / 5 / 10",
    nombre: "SIERRA, GONZALO URIEL",
    nombreCorto: "G. Sierra",
    pos: "Base (PG)",
    posCode: "PG",
    rol: "Suplente",
    season2026: { pj: 28, minPj: 13.5, ptsPj: 3.3 },
    especialidad: "Base de Rotación (66.7% en T3 en actas · 28 PJ en el año)",
    games: {
      P1: { num: 3,  minStr: "03:31", min: 3.52,  pts: 0, t2m: 0, t2a: 1, t3m: 0, t3a: 0, ftm: 0, fta: 0, rebDef: 0, rebOf: 0, reb: 0, ast: 0, rec: 0, per: 1, tapC: 0, tapR: 0, fc: 0, fr: 0, val: -2, masMenos: -10 },
      P2: { num: 5,  minStr: "16:48", min: 16.80, pts: 5, t2m: 1, t2a: 6, t3m: 1, t3a: 1, ftm: 0, fta: 0, rebDef: 3, rebOf: 0, reb: 3, ast: 1, rec: 0, per: 0, tapC: 0, tapR: 0, fc: 2, fr: 0, val: 2,  masMenos: -4 },
      P3: { num: 3,  minStr: "15:15", min: 15.25, pts: 4, t2m: 2, t2a: 3, t3m: 0, t3a: 1, ftm: 0, fta: 0, rebDef: 4, rebOf: 0, reb: 4, ast: 0, rec: 1, per: 0, tapC: 0, tapR: 0, fc: 0, fr: 0, val: 7,  masMenos: 0 },
      P4: { num: 10, minStr: "09:48", min: 9.80,  pts: 3, t2m: 0, t2a: 0, t3m: 1, t3a: 1, ftm: 0, fta: 0, rebDef: 0, rebOf: 0, reb: 0, ast: 1, rec: 1, per: 0, tapC: 0, tapR: 0, fc: 2, fr: 0, val: 3,  masMenos: -10 }
    }
  },
  {
    id: "PEREZ",
    dorsal: 12,
    dorsalesActa: "12 / 10",
    nombre: "PEREZ, FACUNDO",
    nombreCorto: "F. Pérez",
    pos: "Ala-Pívot (PF)",
    posCode: "PF",
    rol: "Suplente",
    season2026: { pj: 16, minPj: 19.1, ptsPj: 5.3 },
    especialidad: "Rebote (11.9 REB/40m) y Apertura Exterior (3 triples vs UNLaM)",
    games: {
      P1: { num: 12, minStr: "24:03", min: 24.05, pts: 11, t2m: 1, t2a: 5, t3m: 3, t3a: 9, ftm: 0, fta: 0, rebDef: 6, rebOf: 2, reb: 8, ast: 1, rec: 0, per: 2, tapC: 0, tapR: 0, fc: 2, fr: 0, val: 6, masMenos: 0 },
      P5: { num: 10, minStr: "12:47", min: 12.78, pts: 0,  t2m: 0, t2a: 0, t3m: 0, t3a: 3, ftm: 0, fta: 0, rebDef: 3, rebOf: 0, reb: 3, ast: 0, rec: 0, per: 0, tapC: 0, tapR: 0, fc: 0, fr: 0, val: 0, masMenos: -1 }
    }
  },
  {
    id: "MARTINEZ",
    dorsal: 77,
    dorsalesActa: "77 / 14",
    nombre: "MARTINEZ, ROCCO",
    nombreCorto: "R. Martínez",
    pos: "Base / Escolta (PG)",
    posCode: "PG",
    rol: "Suplente",
    season2026: { pj: 5, minPj: 5.2, ptsPj: 1.0 },
    especialidad: "Impacto Positivo de Rotación (+11 vs Castelar · +8 +/- total)",
    games: {
      P1: { num: 77, minStr: "06:36", min: 6.60, pts: 0, t2m: 0, t2a: 1, t3m: 0, t3a: 0, ftm: 0, fta: 0, rebDef: 1, rebOf: 0, reb: 1, ast: 0, rec: 0, per: 0, tapC: 0, tapR: 0, fc: 0, fr: 0, val: 0,  masMenos: -8 },
      P2: { num: 77, minStr: "00:00", min: 0.00, pts: 0, t2m: 0, t2a: 0, t3m: 0, t3a: 0, ftm: 0, fta: 0, rebDef: 0, rebOf: 0, reb: 0, ast: 0, rec: 0, per: 0, tapC: 0, tapR: 0, fc: 0, fr: 0, val: 0,  masMenos: 0 },
      P3: { num: 77, minStr: "05:47", min: 5.78, pts: 0, t2m: 0, t2a: 2, t3m: 0, t3a: 1, ftm: 0, fta: 0, rebDef: 1, rebOf: 0, reb: 1, ast: 1, rec: 0, per: 0, tapC: 0, tapR: 0, fc: 0, fr: 0, val: -1, masMenos: 11 },
      P4: { num: 14, minStr: "07:27", min: 7.45, pts: 3, t2m: 1, t2a: 2, t3m: 0, t3a: 2, ftm: 1, fta: 2, rebDef: 1, rebOf: 0, reb: 1, ast: 0, rec: 1, per: 1, tapC: 0, tapR: 0, fc: 1, fr: 2, val: 1,  masMenos: 2 },
      P5: { num: 14, minStr: "06:15", min: 6.25, pts: 2, t2m: 0, t2a: 0, t3m: 0, t3a: 1, ftm: 2, fta: 2, rebDef: 0, rebOf: 0, reb: 0, ast: 0, rec: 1, per: 0, tapC: 0, tapR: 0, fc: 0, fr: 1, val: 3,  masMenos: 3 }
    }
  },
  {
    id: "LEAL",
    dorsal: 14,
    dorsalesActa: "14 / 12",
    nombre: "LEAL, SANTIAGO",
    nombreCorto: "S. Leal",
    pos: "Alero (SF)",
    posCode: "SF",
    rol: "Suplente",
    season2026: { pj: 9, minPj: 11.1, ptsPj: 0.4 },
    especialidad: "Especialista Defensivo (+18 +/- acumulado en 24:49 min)",
    games: {
      P1: { num: 14, minStr: "12:30", min: 12.50, pts: 0, t2m: 0, t2a: 0, t3m: 0, t3a: 1, ftm: 0, fta: 0, rebDef: 1, rebOf: 0, reb: 1, ast: 0, rec: 0, per: 0, tapC: 0, tapR: 0, fc: 1, fr: 1, val: 0, masMenos: 11 },
      P5: { num: 12, minStr: "12:19", min: 12.32, pts: 0, t2m: 0, t2a: 0, t3m: 0, t3a: 0, ftm: 0, fta: 0, rebDef: 0, rebOf: 1, reb: 1, ast: 1, rec: 2, per: 2, tapC: 1, tapR: 0, fc: 2, fr: 2, val: 3, masMenos: 7 }
    }
  },
  {
    id: "PELOZO",
    dorsal: 12,
    dorsalesActa: "12",
    nombre: "PELOZO, ALEJO",
    nombreCorto: "A. Pelozo",
    pos: "Pívot / Ala-Pívot (C)",
    posCode: "C",
    rol: "Suplente",
    season2026: { pj: 12, minPj: 9.4, ptsPj: 1.5 },
    especialidad: "Rotación Interior (+10 +/- en 18:21 min vs Deportivo Morón)",
    games: {
      P2: { num: 12, minStr: "18:21", min: 18.35, pts: 4, t2m: 2, t2a: 5, t3m: 0, t3a: 1, ftm: 0, fta: 0, rebDef: 3, rebOf: 1, reb: 4, ast: 1, rec: 0, per: 1, tapC: 0, tapR: 0, fc: 2, fr: 0, val: 2, masMenos: 10 }
    }
  },
  {
    id: "ROSSI",
    dorsal: 8,
    dorsalesActa: "8",
    nombre: "ROSSI, ERVEDO",
    nombreCorto: "E. Rossi",
    pos: "Alero (SF)",
    posCode: "SF",
    rol: "Suplente",
    season2026: { pj: 1, minPj: 6.5, ptsPj: 2.0 },
    especialidad: "Aporte de Rotación (18.5 VAL/40m vs Unitarios)",
    games: {
      P4: { num: 8, minStr: "06:30", min: 6.50, pts: 2, t2m: 1, t2a: 2, t3m: 0, t3a: 1, ftm: 0, fta: 0, rebDef: 1, rebOf: 1, reb: 2, ast: 1, rec: 0, per: 0, tapC: 0, tapR: 0, fc: 0, fr: 0, val: 3, masMenos: -7 }
    }
  },
  {
    id: "AMPUERO",
    dorsal: 3,
    dorsalesActa: "3 / 8",
    nombre: "AMPUERO, JEREMIAS",
    nombreCorto: "J. Ampuero",
    pos: "Escolta (SG)",
    posCode: "SG",
    rol: "Suplente",
    season2026: { pj: 2, minPj: 2.2, ptsPj: 0.0 },
    especialidad: "Rotación Perimetral",
    games: {
      P2: { num: 3, minStr: "00:00", min: 0.00, pts: 0, t2m: 0, t2a: 0, t3m: 0, t3a: 0, ftm: 0, fta: 0, rebDef: 0, rebOf: 0, reb: 0, ast: 0, rec: 0, per: 0, tapC: 0, tapR: 0, fc: 0, fr: 0, val: 0,  masMenos: 0 },
      P3: { num: 8, minStr: "04:29", min: 4.48, pts: 0, t2m: 0, t2a: 0, t3m: 0, t3a: 2, ftm: 0, fta: 0, rebDef: 2, rebOf: 0, reb: 2, ast: 0, rec: 0, per: 0, tapC: 0, tapR: 0, fc: 1, fr: 0, val: -1, masMenos: -10 }
    }
  }
];

// Sistemas tácticos reales de C.A.D.M. Superior 2026 para la Pizarra de Cancha
const TACTICAL_PLAYS = {
  pnr_central: {
    name: "Pick & Roll Central (Bertoglio #7 + Paz Rojas #11 → Fente #21)",
    description: "Cortina en el eje de Paz Rojas (#11) para Bertoglio (#7) con pop exterior y descarga a 45° para el triple de Tomás Fente (#21 - 50% T3).",
    positions: { PG: { x: 50, y: 74 }, SG: { x: 84, y: 50 }, SF: { x: 14, y: 32 }, PF: { x: 44, y: 54 }, C: { x: 82, y: 22 } },
    vectors: [
      { type: "screen", x1: 44, y1: 54, x2: 47, y2: 68, color: "#38BDF8" },
      { type: "dribble", x1: 50, y1: 74, x2: 64, y2: 52, color: "#D91E2A" },
      { type: "cut", x1: 47, y1: 68, x2: 36, y2: 46, color: "#F59E0B" },
      { type: "pass", x1: 64, y1: 52, x2: 84, y2: 50, color: "#10B981" }
    ]
  },
  floppy_esposito: {
    name: "Salida Tiradores (Espósito #8 / Vallejo #9)",
    description: "Doble bloqueo indirecto interior de Chaves (#9) y Zapata (#15) para liberar a Santiago Espósito (#8 - 62.8% TS%) o Diego Vallejo (#9 - 61.0% TS%).",
    positions: { PG: { x: 50, y: 76 }, SG: { x: 50, y: 22 }, SF: { x: 14, y: 58 }, PF: { x: 36, y: 36 }, C: { x: 64, y: 36 } },
    vectors: [
      { type: "cut", x1: 50, y1: 22, x2: 80, y2: 46, color: "#F59E0B" },
      { type: "screen", x1: 64, y1: 36, x2: 68, y2: 38, color: "#38BDF8" },
      { type: "pass", x1: 50, y1: 76, x2: 80, y2: 46, color: "#10B981" }
    ]
  },
  ataque_duarte_pintura: {
    name: "Rompimiento Duarte #4 + Caída Zapata #15",
    description: "Aclarado desde 45° para la penetración de Flavio Duarte (#4 - 50% en T2) fijando ayuda para asistir a Carlos Zapata (#15 - 75% en T2).",
    positions: { PG: { x: 30, y: 72 }, SG: { x: 85, y: 62 }, SF: { x: 14, y: 26 }, PF: { x: 50, y: 46 }, C: { x: 58, y: 22 } },
    vectors: [
      { type: "dribble", x1: 30, y1: 72, x2: 45, y2: 32, color: "#D91E2A" },
      { type: "cut", x1: 58, y1: 22, x2: 52, y2: 18, color: "#F59E0B" },
      { type: "pass", x1: 45, y1: 32, x2: 52, y2: 18, color: "#10B981" }
    ]
  }
};

// Product Backlog Oficial para el Tablero Scrumban Interactivo (WIP Máx = 2)
const SCRUMBAN_INITIAL_SPRINT1 = [
  { id: "H1", prio: 1, title: "Historia 1: Pipeline ETL /raw → /processed", desc: "Script Python que lee planillas oficiales CABB/FEBAMBA desde /raw (inmutable), unifica dorsales local/visitante y exporta /processed.", pts: 5, moscow: "Must", status: "doing", owner: "Data Engineer" },
  { id: "H2", prio: 2, title: "Historia 2: True Shooting % (1 decimal)", desc: "Calcular TS% oficial = PTS / (2 * (FGA + 0.44 * FTA)) con 1 decimal a partir de T2, T3 y TL reales de CABB.", pts: 3, moscow: "Must", status: "doing", owner: "Data Analyst" },
  { id: "H3", prio: 3, title: "Historia 3: Gestión de Minutos Jugados", desc: "Convertir minutos MM:SS de planillas CABB y visualizar carga acumulada y por partido para gestionar rotación.", pts: 2, moscow: "Must", status: "review", owner: "BI Developer" },
  { id: "H4", prio: 4, title: "Historia 4: Filtro Dinámico por Partido/Rival", desc: "Menú desplegable para filtrar por rival (UNLaM, Morón, Castelar, Unitarios, Ramos Mejía) e inspeccionar acta rival.", pts: 3, moscow: "Should", status: "todo", owner: "BI Developer" },
  { id: "H5", prio: 5, title: "Historia 5: Impacto por cada 40 Minutos", desc: "Gráfico comparativo cada 40m entre Quinteto Base (Fente, Paz Rojas, Duarte, Chaves, Bertoglio) y Rotación (Espósito, Vallejo, Zapata).", pts: 5, moscow: "Could", status: "todo", owner: "Data Analyst" },
  { id: "H6", prio: 6, title: "Historia 6: Exportar Reporte PDF (Banco)", desc: "Generar versión imprimible A4 con estadísticas CABB para llevar al banco de suplentes.", pts: 2, moscow: "Won't*", status: "todo", owner: "Project Lead" }
];
