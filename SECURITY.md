# 🔒 Seguridad y Gobernanza de Datos

Este documento describe únicamente las prácticas verificables implementadas en **C.A.D.M. Analytics Pro**.

## 1. Origen y Naturaleza de los Datos

- El repositorio utiliza **estadísticas deportivas públicas de actas oficiales** de competición (**CABB / FEBAMBA — Torneo Superior 2026**) correspondientes al plantel de Primera División (Mayores Masculino) del Club Atlético Defensores de Moreno y sus rivales en la muestra de 5 partidos.
- No se almacenan ni procesan documentos de identidad (DNI), teléfonos, domicilios, historias clínicas, fichas médicas ni credenciales personales.
- El equipo cuenta con acceso directo al contexto deportivo a través de **Tomás Fente**, jugador del plantel Superior de C.A.D.M.

## 2. Verificación de Integridad en Fuentes Crudas (`/data/raw`)

- Los 5 CSV oficiales en `data/raw/planilla_cabb_p*.csv` son leídos en modo **solo lectura** por `pipeline_febamba_cadm.py` (el script no escribe ni regenera esos archivos).
- Cada ejecución del pipeline calcula el hash **SHA-256** de cada CSV y lo compara contra los valores esperados en [`data/raw/SHA256SUMS`](data/raw/SHA256SUMS). Si algún archivo falta o fue alterado, el pipeline detiene el proceso lanzando un `ValueError`.
- La suite `tests/test_pipeline.py` verifica automáticamente tanto el funcionamiento de `verify_raw_checksums()` ante manipulaciones como el cuadre exacto de las sumas individuales contra los totales oficiales del acta (`cadmTotals`).

## 3. Ejecución Local y Almacenamiento en Navegador

- Los filtros interactivos, simuladores de quintetos, dibujos de pizarra y exportación a Excel (`.XLSX`) y PDF se ejecutan íntegramente en el navegador del usuario (`JavaScript` client-side) o mediante el servidor local (`http://localhost:8050`).
- La configuración del quinteto activo se guarda únicamente en `localStorage` del navegador local; no se envían telemetrías ni dibujos tácticos a servidores propios ni de terceros (salvo la descarga de librerías frontend estáticas desde sus respectivos CDNs públicos).

## 4. Higiene del Repositorio (`.gitignore`)

El archivo [`.gitignore`](.gitignore) bloquea de forma preventiva el versionado accidental de:
- Variables de entorno (`.env`, `.env.*`), claves privadas (`*.key`, `*.pem`, `*.p12`, `*.pfx`) y carpetas locales `secrets/` o `credentials/`.
- Carpetas reservadas para uso interno (`data/private/`, `data/confidential/`, `data/medical/`).
- Reportes generados localmente al usar la app (`Reporte_Tactico_*.xlsx`, `Planilla_Tactica_*.csv`, `*.pdf`).
