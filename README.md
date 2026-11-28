<p align="center">
  <img src="logo.svg" alt="Escudo C.A.D.M. Analytics Pro" width="130" height="130">
</p>

<h1 align="center">C.A.D.M. Analytics Pro — Suite de Inteligencia Táctica & Scouting Deportivo 🏀🇦🇷</h1>

<p align="center">
  <strong>Plataforma web interactiva de analítica avanzada, pizarra táctica y telemetría deportiva para el Cuerpo Técnico del Club Atlético Defensores de Moreno (C.A.D.M.).</strong><br>
  Procesamiento de actas oficiales <strong>CABB / FEBAMBA (Torneo Superior 2026 — Mayores Masculino)</strong>, cálculo de eficiencia real (<em>True Shooting %</em>), simulación de quintetos en cancha, comparador Head-to-Head, proyección de impacto cada 40 minutos y exportación nativa a Excel (<code>.XLSX</code>) y PDF.
</p>

<p align="center">
  <a href="https://emilianohtoro-dev.github.io/cadm-analytics-pro/" target="_blank">
    <img src="https://img.shields.io/badge/%F0%9F%8C%90%20VER%20APP%20EN%20VIVO-GitHub%20Pages%20(Demo%20Interactiva)-D91E2A?style=for-the-badge" alt="Ver App en Vivo">
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Categor%C3%ADa-Superior%202026%20(CABB%20%2F%20FEBAMBA)-D91E2A?style=flat-square" alt="Superior 2026 CABB FEBAMBA">
  <img src="https://img.shields.io/badge/Python-3.10%2B%20(Pipeline%20ETL%20%26%20REST)-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.10+">
  <img src="https://img.shields.io/badge/Frontend-HTML5%20%7C%20Tailwind%20CSS%20%7C%20ES6%2B-0F172A?style=flat-square&logo=javascript&logoColor=F7DF1E" alt="Frontend Stack">
  <img src="https://img.shields.io/badge/Visualizaci%C3%B3n-Chart.js%20%2B%20Canvas%202D%20%2B%20SVG-10B981?style=flat-square" alt="Chart.js & Canvas">
  <img src="https://img.shields.io/badge/Exportaci%C3%B3n-ExcelJS%20(.XLSX)%20%26%20PDF%20A4-005596?style=flat-square" alt="ExcelJS & PDF">
  <img src="https://img.shields.io/badge/Seguridad-SHA--256%20%26%20Zero--PII-F59E0B?style=flat-square" alt="Seguridad y Privacidad">
</p>

---

## 📌 ¿De qué trata la aplicación?

**C.A.D.M. Analytics Pro** es una aplicación web deportiva diseñada para transformar las planillas oficiales de partido de la **Confederación Argentina de Básquetbol (CABB)** y de la **Federación de Básquetbol del Área Metropolitana de Buenos Aires (FEBAMBA)** en decisiones tácticas accionables para el entrenador y el cuerpo técnico de **Primera División (Mayores Masculino)** del **Club Atlético Defensores de Moreno**.

En el básquet competitivo, los promedios tradicionales por partido suelen ocultar la verdadera eficiencia de tiro o el impacto real por minuto de los jugadores de rotación frente a los titulares de mayor carga horaria. Esta plataforma resuelve ese problema integrando un **motor ETL en Python** y una **interfaz web interactiva (PWA Offline-First)** que automatiza:

1. **La auditoría y normalización de actas oficiales CABB** (unificando dorsales cuando un jugador alterna camiseta entre partidos de local y visitante, y convirtiendo tiempos `MM:SS` a minutos decimales exactos).
2. **El cálculo de métricas avanzadas de básquet moderno**, como el **Porcentaje de Tiro Verdadero (*True Shooting % — TS%*)**, la **Valoración proyectada cada 40 minutos (`VAL/40m`)**, el **Diferencial Más/Menos (`+/-`)** y el **Control de Fatiga y Sobrecarga de Minutos**.
3. **La planificación táctica previa y durante el partido**, mediante una pizarra interactiva de media cancha con simulación de quintetos en vivo, comparador cara a cara entre jugadores, glosario emergente automático de siglas y generación de reportes listos para llevar al banco de suplentes en tablet, Excel (`.XLSX`) o hoja impresa A4.

---

## 🚀 Funciones y Módulos Principales (Explicación Detallada)

La aplicación está estructurada en **5 módulos estratégicos** más un conjunto de herramientas transversales de experiencia de usuario:

### 1. 📊 Dashboard Táctico de Actas Oficiales CABB (`Vista Principal`)
Centraliza el análisis estadístico de las **5 planillas oficiales completas** de la muestra del Torneo Superior 2026 (**Récord 4G - 1P / 80% de victorias**: vs. *Universidad Nacional de La Matanza*, *Deportivo Morón*, *Argentino de Castelar*, *Unitarios de Marcos Paz* y *Ramos Mejía LTC*):
- **Tarjetas Ejecutivas de Partido:** Permiten filtrar con un clic cualquier encuentro específico o ver el acumulado de los 5 partidos, mostrando el resultado oficial, condición (Local/Visitante), suplementario (`OT`) y goleadores.
- **Filtros Tácticos Combinados en Tiempo Real:** Filtrado simultáneo por partido, condición (`Local` / `Visitante`), resultado (`Ganados` / `Perdidos`), unidad de rotación (`Plantel Completo`, `Quinteto Base (5)` o `Rotación (10)`), posición en cancha (`Base PG`, `Escolta SG`, `Alero SF`, `Ala-Pívot PF`, `Pívot C`) y buscador instantáneo por apellido o dorsal.
- **5 KPIs Ejecutivos Dinámicos:**
  - *Balance & Puntos Selección* (`PF / PC`, promedio de gol a favor y en contra).
  - *True Shooting % Colectivo* con desglose de acierto en dobles (`2P`), triples (`3P`) y tiros libres (`TL`).
  - *Líder de Eficiencia TS%* del filtro activo.
  - *Control de Carga y Minutos* con detección automática de picos de fatiga (`> 30 min`).
  - *Impacto de Unidad de Rotación* (`VAL/40m`, puntos aportados desde el banco y mejor diferencial `+/-`).
- **Tabla Táctica Oficial Consolidada con Encabezados Fijos (*Sticky Headers*):**
  - Al bajar con la rueda del mouse o la barra de desplazamiento, **la fila de encabezados de la tabla acompaña automáticamente el recorrido** debajo de la barra superior para saber en todo momento qué columna se está leyendo.
  - Ordenamiento dinámico ascendente/descendente en cualquier columna (`# Acta`, `Jugador`, `PJ`, `MIN`, `MIN/P`, `PTS`, `TC 2P`, `TC 3P`, `TL`, `TS%`, `REB (D+O)`, `AST`, `REC`, `PER`, `VAL`, `VAL/40m`, `+/-`).
  - **Semáforo Visual de Eficiencia (`TS%`):** 🟢 **Élite (`≥ 58%`)**, 🟡 **Estándar (`50% – 57.9%`)** y 🔴 **Bajo (`< 50%`)**.
- **Gráficos Analíticos Interactivos:**
  - *Curva de Eficiencia Real (`TS%`) vs. Volumen Ofensivo (`FGA/PJ`)* para detectar jugadores de alta efectividad que merecen mayor volumen de tiro.
  - *Distribución de Puntos por Jugador* (barras apiladas desglosando cuántos puntos provienen de Dobles `2P`, Triples `3P` y Libres `TL`).
- **Calculadora / Simulador de *True Shooting %* en Vivo:** Permite ingresar puntos (`PTS`), tiros de campo intentados (`FGA`) y tiros libres intentados (`FTA`) para simular al instante el `TS%` con la fórmula oficial:
  $$\text{TS\%} = \frac{\text{PTS}}{2 \times (\text{FGA} + 0.44 \times \text{FTA})} \times 100$$
- **Panel de Scouting de Rivales Enfrentados:** Al seleccionar un partido, despliega la planilla oficial completa del club rival con sus principales amenazas ofensivas, `TS%`, rebotes, valoración y `+/-`.

---

### 2. 🏆 Clasificación Oficial FEBAMBA Superior & Acumulado Anual (`37 PJ`)
Contextualiza el rendimiento del equipo dentro de toda la competencia anual:
- **Tabla Oficial de Posiciones — Superior 2026 (FEBAMBA):** Muestra los 11 clubes de la zona (*Presidente Derqui, Deportivo Morón, Argentino de Castelar, Claridad, Universidad de La Matanza, Defensores de Moreno, GEI, Unitarios de Marcos Paz, Ramos Mejía LTC, Nolting y AFALP*), detallando `PJ`, `PG`, `PP`, `Puntos`, `Cociente`, `% de Victorias` y el resultado directo frente a C.A.D.M.
- **Tabla Acumulada Anual CABB 2026 (Hasta 37 Partidos Jugados):** Presenta los promedios oficiales anuales de todo el plantel (minutos por partido anual, puntos por partido anual y puntos totales estimados) y los contrasta lado a lado con su rendimiento en las 5 planillas detalladas.
- **Gráfico Comparativo Anual vs. Muestra de 5 Actas:** Visualiza qué jugadores están rindiendo por encima de su media anual.

---

### 3. 🧭 Pizarra Táctica Interactiva & Simulador de Quintetos en Cancha (`5 Jugadores`)
Herramienta de diseño táctico para armar formaciones y dibujar sistemas ofensivos:
- **Selector de los 5 en Cancha por Posición:** Permite elegir qué jugador ocupa cada puesto (`1 · Base PG`, `2 · Escolta SG`, `3 · Alero SF`, `4 · Ala-Pívot PF`, `5 · Pívot C`) con intercambio inteligente si un jugador ya estaba en otra posición.
- **4 Presets de Quintetos Reales en Un Clic:**
  - *Quinteto Base Mayor Carga* (`Bertoglio, Duarte, Fente, Chaves, Paz Rojas`).
  - *Quinteto Goleador / Clutch* (`Duarte, Vallejo, Espósito, Fente, Paz Rojas`).
  - *Quinteto Victoria OT vs. UNLaM 96-91* (`Bertoglio, Vallejo, Espósito, Fente, Pérez`).
  - *Quinteto Eficiencia TS% Élite* (`Bertoglio, Espósito, Fente, Paz Rojas, Zapata`).
- **Telemetría Real del Quinteto:** Calcula instantáneamente la proyección estadística combinada de los 5 jugadores seleccionados (`TS% Promedio`, `Proyección PTS / 40m`, `VAL Prom / 40m`, `Rebotes / 40m`, `Suma +/- en Actas` y perfil táctico del quinteto).
- **Cancha Interactiva HTML5 Canvas + SVG:**
  - Fichas circulares arrastrables (*Drag & Drop* con mouse o pantalla táctil) identificadas con dorsal, apellido y `TS%`.
  - Herramientas de dibujo táctico vectorial: **Mover Fichas**, **Pase** (línea punteada verde con flecha), **Corte sin balón** (vector ámbar), **Dribbling / Penetración** (vector rojo) y **Cortina / Bloqueo** (vector celeste con tope perpendicular `T`).
  - **Sistemas Tácticos C.A.D.M. Predefinidos:** Carga automática de jugadas reales del equipo (*1. Pick & Roll Central Bertoglio-Paz Rojas*, *2. Salida Floppy para Espósito/Vallejo* y *3. Rompimiento Duarte + Descarga a Zapata*).

---

### 4. ⚔️ Comparador Cara a Cara (*Head-to-Head Scouting*)
Permite enfrentar estadísticamente a cualquier par de jugadores del plantel:
- **Comparativa Directa en 7 Indicadores Clave:** *True Shooting %*, *Minutos por Partido*, *Puntos por Partido*, *Puntos cada 40 min*, *Rebotes cada 40 min*, *Valoración cada 40 min* y *Promedio de Puntos Anual CABB*.
- **Barras de Contraste Porcentual:** Muestra visualmente quién domina cada rubro en colores institucionales (Rojo C.A.D.M. vs. Azul FEBAMBA).
- **Radar Pentagonal Superpuesto:** Gráfico radar normalizado (`0 a 100`) que superpone la huella estadística de ambos jugadores.
- **Veredicto Automático de Scouting:** Genera una conclusión redactada automáticamente indicando en cuántos de los 7 indicadores se impone cada jugador.

---

### 5. 🔥 Análisis de "Impacto por 40 Minutos" & Simulador de Dosificación de Rotación
Elimina el sesgo de minutos jugados estandarizando la producción de cada jugador a un partido completo de 40 minutos:
$$\text{Métrica}_{40\text{m}} = \left(\frac{\text{Métrica Acumulada}}{\text{Minutos Jugados}}\right) \times 40$$
- **Comparativa Unidad por Unidad:** Contrasta al **Quinteto Base Titular** (`62.9%` de los minutos totales) contra la **Unidad de Rotación / Banco** (`37.1%` de los minutos), revelando el altísimo impacto por minuto de relevos como **Santiago Espósito (`36.1 VAL/40m` · `62.8% TS%`)**, **Diego Vallejo (`24.0 VAL/40m` · `61.0% TS%`)** y **Carlos Zapata (`15.8 VAL/40m` · `65.1% TS%`)**.
- **Simulador Interactivo de Redistribución de Minutos (*Sliders*):** Permite simular cuántos minutos extra otorgarle a Espósito, Vallejo y Zapata para proyectar en tiempo real:
  - La **ganancia neta de Valoración (`+VAL`)** del equipo.
  - El **porcentaje de alivio de fatiga en el cierre (`4°C / OT`)**.
  - La **nueva carga horaria ajustada** de los titulares con mayor desgaste (*Chaves, Paz Rojas y Bertoglio*).

---

### 6. ✨ Herramientas Transversales de Experiencia de Usuario (UX/UI)
- **💬 Glosario Inteligente de Abreviaciones (*Tooltips Automáticos Instantáneos*):** Al apoyar el puntero del mouse sobre **cualquier abreviación o sigla** en toda la app (`TS%`, `TC 2P`, `TC 3P`, `TL`, `FGA`, `FTA`, `REB (D+O)`, `AST`, `REC`, `PER`, `VAL`, `VAL/40m`, `+/-`, `PG`, `SG`, `SF`, `PF`, `C`, `OT`, `PnR`, `CABB`, `FEBAMBA`, etc.), se despliega automáticamente sin demora una tarjeta flotante con la **palabra completa** y una **explicación clara de su significado en básquet**.
- **🪪 Ficha Individual de Scouting (Modal por Jugador):** Haciendo clic sobre cualquier jugador de la tabla se abre su legajo completo con su radar individual vs. promedio del plantel, gráfico partido por partido y tabla histórica de actas.
- **📗 Exportación Nativa a Excel (`.XLSX` Profesional de 4 Pestañas):** Genera en el navegador mediante `ExcelJS` el libro **`Reporte_Tactico_CADM_Superior_2026.xlsx`** con encabezados institucionales, celdas combinadas, columnas autoajustadas, fila de totales y colores de semáforo en `TS%` y `+/-`, dividido en 4 hojas:
  1. `1. Planilla Consolidada CADM`
  2. `2. Actas por Partido (5 PJ)`
  3. `3. Clasificación y Anual 37PJ`
  4. `4. Scouting Rivales`
- **🖨️ Exportación a PDF A4 para Banco de Suplentes:** Hoja de estilo `@media print` optimizada para imprimir o guardar en PDF de alta legibilidad para llevar a la mesa de control o vestuario.
- **⌨️ Command Palette (`Ctrl + K`):** Buscador rápido por teclado para saltar a cualquier módulo, exportar reportes o abrir la ficha de un jugador en menos de un segundo.

---

## 📁 Estructura del Proyecto y Carpetas Importantes

```plaintext
cadm-febamba-tactical-app/
│
├── 📂 data/                              # Núcleo de Datos y Gobernanza Estadística
│   ├── 📂 raw/                           # [INMUTABLE - SOLO LECTURA (CHMOD 444)]
│   │   ├── planilla_cabb_p1_universidad_de_la_matanza.csv
│   │   ├── planilla_cabb_p2_deportivo_moron.csv
│   │   ├── planilla_cabb_p3_argentino_de_castelar.csv
│   │   ├── planilla_cabb_p4_unitarios_de_marcos_paz.csv
│   │   └── planilla_cabb_p5_ramos_mejia_ltc.csv
│   │
│   └── 📂 processed/                     # [SALIDA LIMPIA DEL PIPELINE ETL]
│       ├── cadm_febamba_processed.csv    # Dataset consolidado con TS%, eFG% y métricas / 40m
│       └── cadm_febamba_summary.json     # Resumen de auditoría SHA-256 y tiempos de ejecución
│
├── 📄 index.html                         # Arquitectura visual de la aplicación (5 módulos + modales)
├── 🎨 styles.css                         # Estilos personalizados, Sticky Headers, Tooltips e impresión A4
├── 🗄️ data.js                            # Catálogo oficial CABB/FEBAMBA 2026 (5 actas, tabla y anual 37 PJ)
├── ⚡ app.js                             # Motor interactivo frontend, gráficos Chart.js, ExcelJS y glosario
│
├── 🐍 pipeline_febamba_cadm.py           # Pipeline ETL en Python con verificación criptográfica SHA-256
├── 🌐 server.py                          # Servidor HTTP + API REST local (puerto 8050)
├── 📦 build_standalone.py                # Empaquetador de versión portable Single-File HTML
├── 🚀 tablero_tactico_cadm_febamba_app.html # Versión 100% portable (abre con doble clic sin servidor)
├── 🖥️ INICIAR_APP.bat                    # Lanzador automático en 1 clic para Windows
│
├── 📱 manifest.json                      # Manifiesto Progressive Web App (PWA instalable)
├── ⚙️ sw.js                              # Service Worker para funcionamiento Offline-First
├── 🛡️ SECURITY.md                        # Política de seguridad, privacidad y limitaciones de acceso
└── 🚫 .gitignore                         # Reglas de exclusión de archivos sensibles y reportes locales
```

### Detalle de las Carpetas Clave
1. **`/data/raw/` (Fuente Oficial Inmutable):** Almacena las 5 planillas crudas tal como salen de las actas oficiales CABB. El pipeline aplica permisos de **Solo Lectura (`CHMOD 444`)** y calcula su hash **SHA-256** para garantizar que los datos originales nunca sean modificados ni corrompidos.
2. **`/data/processed/` (Datos Enriquecidos):** Contiene el dataset procesado (`cadm_febamba_processed.csv`) donde ya se unificaron los dorsales de camiseta local/visitante, se transformaron los minutos `MM:SS` a formato decimal y se calcularon `ts_pct`, `efg_pct`, `pts_40m`, `reb_40m`, `ast_40m` y `val_40m`.

---

## 🔒 Seguridad, Privacidad y Limitaciones de Acceso

Este repositorio implementa controles estrictos para proteger la información y evitar la exposición de datos sensibles (ver detalle completo en [`SECURITY.md`](SECURITY.md)):

- **Ausencia Total de Datos Personales Sensibles (Zero-PII):** El repositorio contiene **únicamente estadísticas deportivas oficiales de competición (CABB / FEBAMBA)**. No se almacenan ni procesan documentos de identidad (DNI), teléfonos, domicilios, historias clínicas, fichas médicas ni contratos.
- **Bloqueo Preventivo en `.gitignore`:** Las carpetas reservadas (`data/private/`, `data/confidential/`, `data/medical/`), variables de entorno (`.env`), llaves criptográficas (`*.key`, `*.pem`) y reportes tácticos exportados localmente (`Reporte_Tactico_*.xlsx`, `*.pdf`) están bloqueados a nivel de control de versiones para que jamás puedan subirse por accidente.
- **Anonimización de Entorno Local:** Los scripts de construcción (`build_standalone.py`, `pipeline_febamba_cadm.py` y `server.py`) utilizan rutas relativas dinámicas (`pathlib.Path(__file__).resolve().parent`), sin exponer nombres de usuario ni rutas privadas del sistema operativo.
- **Procesamiento 100% Local (Sin Fuga a Terceros):** Toda la telemetría de quintetos, dibujos en la pizarra táctica y exportaciones a Excel se procesan localmente en el navegador del cuerpo técnico (`localStorage`), sin enviar estrategias a servidores externos.
- **Control de Acceso al Repositorio:** En GitHub, los permisos de escritura y modificación están restringidos exclusivamente al autor del portafolio (`@emilianohtoro-dev`), manteniendo las fuentes `/data/raw` bajo verificación de integridad SHA-256.

---

## 🛠️ Instalación y Formas de Ejecución

No se requieren librerías externas pesadas: el backend utiliza únicamente la **biblioteca estándar de Python 3.10+** y el frontend funciona de manera autónoma en cualquier navegador moderno.

### 1. Clonar el repositorio
```bash
git clone https://github.com/emilianohtoro-dev/cadm-analytics-pro.git
cd cadm-analytics-pro
```

### 2. Opción A — Ejecución Full-Stack con Servidor Local y Pipeline ETL (Recomendada)
- **En Windows (1 Clic):** Hacé doble clic sobre **`INICIAR_APP.bat`**.
- **Desde terminal (Windows / Linux / macOS):**
  ```bash
  # 1. Ejecutar el pipeline ETL y verificar hashes SHA-256 de /data/raw
  python pipeline_febamba_cadm.py

  # 2. Iniciar el servidor táctico en http://localhost:8050
  python server.py
  ```
  Luego abrí **`http://localhost:8050`** en tu navegador.

### 3. Opción B — Modo 100% Portable (Sin instalar Python ni servidor)
- Hacé doble clic directamente sobre el archivo **`tablero_tactico_cadm_febamba_app.html`**.
- Se abrirá en cualquier navegador (PC, notebook o tablet en el banco de suplentes) con todas las estadísticas, gráficos, glosario de abreviaciones, pizarra táctica y exportación a Excel `.XLSX` completamente funcionales.

---

## 👨‍💻 Autor

Desarrollado por **Emiliano Toro** ([@emilianohtoro-dev](https://github.com/emilianohtoro-dev)) para el análisis táctico del **Club Atlético Defensores de Moreno (C.A.D.M.)**.
