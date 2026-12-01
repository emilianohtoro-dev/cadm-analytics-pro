# 📊 Guía Detallada de Módulos y Funcionalidades

**C.A.D.M. Analytics Pro** organiza el análisis deportivo en **5 módulos principales** más utilidades transversales pensadas para el cuerpo técnico y jugadores.

---

## 1. Dashboard Táctico de Actas CABB (`view-dashboard`)
Centraliza las **5 planillas oficiales completas** del Torneo Superior 2026 (vs. *UNLaM*, *Deportivo Morón*, *Argentino de Castelar*, *Unitarios de Marcos Paz* y *Ramos Mejía LTC*):
- **Filtros combinados:** por partido específico, condición (*Local / Visitante*), resultado (*Victorias / Derrotas*), unidad (*Plantel / Base / Rotación*), posición en cancha (*PG / SG / SF / PF / C*) y búsqueda por apellido o dorsal.
- **KPIs dinámicos:** *True Shooting %* colectivo, líder de eficiencia `TS%` con tamaño de muestra (`FGA`, `FTA`, `PJ`), carga de minutos y comparativa `VAL/40m` Base vs. Rotación.
- **Tabla consolidada con encabezados fijos (*Sticky Headers*):** mantiene visible la fila de columnas al desplazarse con la rueda del mouse, permite ordenar por cualquier métrica y aplica semáforo visual de `TS%` (`≥ 58%` verde, `50–57.9%` ámbar, `< 50%` rojo).
- **4 gráficos interactivos (Chart.js):** `TS%` individual, minutos jugados, mapa de cuadrantes (`FGA/PJ` vs. `TS%`) y evolución puntos/eficiencia por partido.
- **Scouting de rivales:** planilla completa del equipo rival enfrentado en el encuentro seleccionado.

## 2. Clasificación FEBAMBA & Temporada Anual (`view-torneo`)
- **Tabla oficial Superior 2026 (FEBAMBA):** 11 equipos con `PJ`, `PG`, `PP`, puntos, cociente de victorias y acceso directo a las actas disputadas frente a C.A.D.M.
- **Acumulado anual CABB (hasta 37 PJ):** cruza los promedios anuales oficiales de todo el plantel (`MIN/Partido`, `PTS/Partido`) contra la muestra detallada de las 5 planillas.

## 3. Pizarra Táctica & Simulador de Quintetos (`view-cancha`)
- **Armador de 5 en cancha:** selector por posición (`PG`, `SG`, `SF`, `PF`, `C`) con intercambio automático de duplicados y 4 formaciones prearmadas (*Base*, *Clutch*, *OT vs. UNLaM* y *Eficiencia TS%*).
- **Telemetría en vivo del quinteto:** promedia `TS%`, proyecta `PTS/40m`, `REB/40m`, `VAL/40m` y suma `+/-`.
- **Cancha interactiva (SVG + Canvas 2D):** fichas arrastrables de los jugadores y trazado vectorial de **Pases**, **Cortes**, **Dribbling** y **Cortinas**, además de 3 sistemas cargables del club (*PnR Central Bertoglio–Paz Rojas*, *Salida Tiradores Floppy* y *Rompimiento Duarte–Zapata*).

## 4. Comparador Cara a Cara (`view-comparador`)
- Contrasta dos jugadores en **7 métricas clave** con barras porcentuales, veredicto automático y un **radar pentagonal normalizado**.

## 5. Impacto cada 40 Minutos & Simulador de Rotación (`view-rotacion`)
- Estandariza puntos, rebotes, recuperos y valoración a un partido completo de 40 minutos (`(Métrica / MIN) × 40`) para comparar al **Quinteto Base** frente a la **Rotación**.
- Incluye **sliders interactivos** para simular la redistribución de minutos hacia *Espósito*, *Vallejo* y *Zapata*, con aviso explícito del tamaño de muestra y del supuesto lineal del modelo.

## Herramientas Transversales
- **Glosario de abreviaciones al pasar el puntero (`js/tooltips.js`):** explica siglas como `TS%`, `FGA`, `FTA`, `REB (D+O)`, `VAL/40m`, `+/-`, `PnR`, `OT` y posiciones `PG`–`C` sin salir de la tabla.
- **Ficha modal individual (`openPlayerModal`):** radar, evolución partido por partido y desglose histórico al hacer clic en cualquier fila.
- **Exportación a Excel `.XLSX` (`ExcelJS`):** libro con 4 hojas formateadas (*Planilla Consolidada*, *Actas por Partido*, *Clasificación y Anual*, *Scouting Rivales*).
- **Exportación PDF A4 (`window.print`):** hoja limpia para banco de suplentes y buscador rápido **`Ctrl + K`**.
