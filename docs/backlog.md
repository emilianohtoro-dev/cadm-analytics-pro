# 📋 Proceso de Trabajo y Backlog (Scrumban + MoSCoW)

Este documento registra cómo el equipo (**Emiliano Toro**, **Juliana Monvale** y **Tomás Fente**) organizó el relevamiento, el modelado de datos y la construcción de la plataforma aplicando un flujo **Scrumban** (límite **WIP = 2** en la columna *En Curso*) y priorización **MoSCoW**.

---

## Backlog de Historias de Usuario

| ID | Prio | Prioridad MoSCoW | Pts | Historia de Usuario | Rol Responsable | Estado |
| :---: | :---: | :---: | :---: | :--- | :--- | :---: |
| **H1** | 1 | `Must` | 5 | **Pipeline ETL `/raw` → `/processed`:** leer las 5 actas oficiales CABB en modo solo lectura, verificar integridad SHA-256, unificar dorsales local/visitante y generar el dataset procesado y `data.js`. | Ingeniería de Datos | ✅ Hecho |
| **H2** | 2 | `Must` | 3 | **True Shooting % (1 decimal):** calcular `TS% = PTS / (2 × (FGA + 0.44 × FTA)) × 100` y `eFG%` integrando T2, T3 y TL reales con semáforo visual. | Analítica Deportiva | ✅ Hecho |
| **H3** | 3 | `Must` | 2 | **Gestión de Minutos Jugados:** convertir `MM:SS` a decimales para medir carga de titulares vs. suplentes y detectar picos de desgaste. | BI / Visualización | ✅ Hecho |
| **H4** | 4 | `Should` | 3 | **Filtro Dinámico por Partido y Rival:** filtrar actas por rival, condición (Local/Visitante), resultado y unidad e inspeccionar la planilla del rival. | Frontend / UX | ✅ Hecho |
| **H5** | 5 | `Could` | 5 | **Impacto cada 40 Minutos:** normalizar métricas por tiempo real en cancha para comparar producción por minuto entre Base y Rotación. | Analítica & Táctica | ✅ Hecho |
| **H6** | 6 | `Could` | 2 | **Exportación para Banco y Cuerpo Técnico:** generar reporte imprimible PDF A4 y libro Excel `.XLSX` de 4 hojas formateadas. | Producto / Entrega | ✅ Hecho |

---

## Criterios de Calidad Aplicados

1. **Cuadre exacto contra actas oficiales:** las sumas individuales de los jugadores en cada CSV crudo coinciden exactamente con los totales de equipo (`cadmTotals`) en puntos, T2, T3, TL, rebotes, asistencias, recuperos, pérdidas y valoración (validado automáticamente en `tests/test_pipeline.py`).
2. **Transparencia estadística:** los rankings de `TS%` y `/40m` muestran el tamaño de muestra (`PJ`, `MIN`, `FGA`) y el simulador de minutos explicita su supuesto lineal de proyección.
3. **Accesibilidad para usuarios no técnicos:** glosario emergente de siglas al pasar el puntero y encabezados fijos al hacer scroll.
