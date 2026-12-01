<p align="center">
  <img src="logo.svg" alt="Escudo C.A.D.M." width="96" height="96">
</p>

<h1 align="center">C.A.D.M. Analytics Pro 🏀</h1>

<p align="center">
  Analítica táctica y scouting para el cuerpo técnico del <strong>Club Atlético Defensores de Moreno</strong> sobre planillas de la <strong>CABB / FEBAMBA (Torneo Superior 2026 — Mayores Masculino)</strong>.
</p>

<p align="center">
  <a href="https://emilianohtoro-dev.github.io/cadm-analytics-pro/" target="_blank">
    <img src="https://img.shields.io/badge/Demo%20en%20Vivo-GitHub%20Pages-D91E2A?style=for-the-badge" alt="Demo en Vivo">
  </a>
  <a href="https://github.com/emilianohtoro-dev/cadm-analytics-pro/actions/workflows/ci.yml" target="_blank">
    <img src="https://github.com/emilianohtoro-dev/cadm-analytics-pro/actions/workflows/ci.yml/badge.svg" alt="CI Tests">
  </a>
  <img src="https://img.shields.io/badge/Python-3.10%2B%20(stdlib)-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.10+">
  <img src="https://img.shields.io/badge/License-MIT-10B981?style=flat-square" alt="Licencia MIT">
</p>

---

## El problema

Las planillas de partido de la CABB muestran totales aislados por encuentro: no permiten cruzar la eficiencia real de tiro (**True Shooting %**, que pondera dobles, triples y libres), la sobrecarga de minutos ni la productividad por minuto entre titulares y rotación. Esta aplicación lee los CSV crudos de 5 partidos reales (`4G - 1P`), verifica su integridad con `SHA256SUMS`, calcula las métricas en Python y alimenta un tablero web interactivo con glosario de siglas al pasar el puntero.

## Caso de uso concreto del cuerpo técnico

> **Pregunta del cuerpo técnico:** *Los 5 titulares concentran ~63% de los minutos totales, con picos de más de 33 minutos. ¿Qué jugadores de rotación rinden lo suficiente por minuto para darles descanso sin perder eficiencia ofensiva?*

1. El pipeline normaliza las actas de `data/raw/` (unificando dorsales que cambian entre local y visitante, como `#21/#5`) y genera `data.js`.
2. En **Impacto x 40m & Rotación**, los cálculos muestran a **Santiago Espósito (`65.8% TS%`, `36.1 VAL/40m` en 2 PJ)**, **Diego Vallejo (`69.7% TS%`, `24.0 VAL/40m` en 2 PJ)** y **Carlos Zapata (`71.7% TS%`, `15.8 VAL/40m` en 4 PJ, 8 FGA)** como principales candidatos a absorber minutos, explicitando siempre el tamaño de muestra.
3. En **Pizarra & Quintetos**, el entrenador arma la formación resultante, consulta sus métricas combinadas y exporta la planilla a **Excel (`.XLSX`)** o **PDF A4**.

---

## Capturas de pantalla

| Dashboard Actas CABB | Gráficos Eficiencia y Cuadrantes | Pizarra Táctica & Quintetos |
| :---: | :---: | :---: |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Gráficos](docs/screenshots/graficos.png) | ![Pizarra](docs/screenshots/pizarra.png) |

---

## Cómo ejecutarlo

El backend usa solo la biblioteca estándar de **Python 3.10+** (declarado en [`pyproject.toml`](pyproject.toml)).

```bash
git clone https://github.com/emilianohtoro-dev/cadm-analytics-pro.git
cd cadm-analytics-pro

# 1. Procesar data/raw/, verificar SHA256SUMS y regenerar data.js
python pipeline_febamba_cadm.py

# 2. Correr tests unitarios, integridad SHA-256 y cuadre contra actas
python -m unittest discover -s tests -v

# 3. Iniciar aplicación web local en http://localhost:8050
python server.py
```

* **Modo portable (`tablero_tactico_cadm_febamba_app.html`):** se versiona intencionalmente en el repositorio para abrir con doble clic sin servidor local (y actualizarlo con `python build_standalone.py`). Requiere **conexión a internet** para cargar Tailwind CSS, Chart.js (`4.4.1`), ExcelJS (`4.4.0`) y Lucide (`0.469.0`) desde CDN.

---

## Estructura del proyecto

```plaintext
cadm-analytics-pro/
├── data/
│   ├── raw/                     # Fuente única: 5 CSV CABB, metadata.json y SHA256SUMS
│   └── processed/               # Salidas del ETL (cadm_febamba_processed.csv, app_data.json, summary.json)
├── js/                          # Módulos frontend (state, charts, dashboard, court, export, tooltips, main)
├── tests/                       # Pruebas unitarias, SHA-256 y cuadre contra totales de acta
├── docs/                        # Documentación de módulos, backlog Scrumban y capturas reales
├── .github/workflows/ci.yml     # CI en cada push (unittest + pipeline + build + ruff)
├── pipeline_febamba_cadm.py     # Pipeline ETL puro en Python (lee /raw y genera data.js)
├── server.py                    # Servidor HTTP + API local (puerto 8050)
├── build_standalone.py          # Generador del HTML portable
├── index.html & styles.css      # Interfaz principal y estilos
└── data.js                      # Dataset generado automáticamente por pipeline_febamba_cadm.py
```

---

## Equipo y acceso al dominio

| Integrante | Rol | Aporte principal |
| :--- | :--- | :--- |
| **Emiliano Toro** ([@emilianohtoro-dev](https://github.com/emilianohtoro-dev)) | Ingeniería de Datos & Desarrollo | Pipeline ETL en Python, verificación `SHA256SUMS`, arquitectura frontend modular, exportación `.XLSX` y despliegue. |
| **Juliana Monvale** | Analítica Deportiva & Calidad | Validación de fórmulas (`TS%`, `eFG%`, `/40m`), control estadístico de muestras y documentación. |
| **Tomás Fente** | Jugador del plantel Superior (C.A.D.M.) & Dominio | Acceso directo al club y planillas CABB, definición de sistemas tácticos en pizarra y validación con el cuerpo técnico. |

---

## Limitaciones conocidas

- **Tamaño de muestra:** las planillas detalladas cubren **5 partidos de 37 disputados en el año**. Las métricas de temporada larga (`37 PJ`) se muestran en la pestaña *Tabla & Temporada*.
- **Sensibilidad de métricas con pocos minutos/tiros:** la proyección a 40 minutos y el `TS%` amplifican muestras cortas (ej. Espósito registra `36.1 VAL/40m` en 2 PJ / 47.7 min; Zapata registra `71.7% TS%` sobre 8 FGA). La app muestra el tamaño de muestra (`PJ`, `MIN`, `FGA`) junto a cada ranking.
- **Modelo lineal en simulador de rotación:** el simulador asume que el rendimiento por minuto se mantiene constante al sumar minutos; no modela fatiga acumulada, cambio de rol ni emparejamientos del rival.

---

## Más documentación

- [Detalle de los 5 módulos y herramientas UX](docs/modulos.md)
- [Backlog Scrumban, MoSCoW e Historias de Usuario (H1–H6)](docs/backlog.md)
- [Seguridad, naturaleza de los datos e integridad](SECURITY.md)
- [Licencia MIT](LICENSE)
