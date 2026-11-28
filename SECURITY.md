# 🔒 Política de Seguridad, Gobernanza de Datos y Control de Acceso

## 1. Clasificación de la Información

**C.A.D.M. Analytics Pro** separa estrictamente los datos deportivos públicos de los datos internos o sensibles del club:

| Nivel de Acceso | Tipo de Información | Estado en el Repositorio |
| :--- | :--- | :--- |
| **Nivel 1 — Público / Oficial (CABB & FEBAMBA)** | Estadísticas de actas oficiales de partido (puntos, tiros, rebotes, asistencias, valoración, minutos) y tabla de posiciones del Torneo Superior 2026. | ✅ **Incluido** en `/data/raw/` (solo lectura) y `/data/processed/`. |
| **Nivel 2 — Interno del Cuerpo Técnico** | Reportes tácticos personalizados exportados durante la semana (`.xlsx`, `.pdf`), notas privadas de vestuario y ajustes en `localStorage`. | 🛡️ **Local al dispositivo del entrenador** (bloqueado en `.gitignore`, no se sube a servidores externos). |
| **Nivel 3 — Confidencial / Sensible** | Datos personales de jugadores (DNI, teléfonos, domicilios, fichas médicas, contratos o credenciales de acceso). | 🚫 **Estrictamente excluido**. Ningún archivo del proyecto almacena ni transmite datos personales o sensibles. |

---

## 2. Inmutabilidad de Fuentes Oficiales (`/data/raw`)

- Los archivos originales de las actas oficiales CABB ubicados en `/data/raw/*.csv` se protegen automáticamente en **Modo Solo Lectura (`CHMOD 444`)**.
- Cada ejecución de `pipeline_febamba_cadm.py` verifica la firma criptográfica **SHA-256** de las 5 planillas antes de generar `/data/processed/cadm_febamba_processed.csv`, garantizando que las actas originales jamás sean alteradas accidentalmente.

---

## 3. Ejecución 100% Client-Side / Local (Zero Cloud Leak)

- Los módulos de pizarra táctica, simulación de quintetos, comparador cara a cara y exportación a Excel (`.XLSX`) / PDF se ejecutan íntegramente en el navegador del usuario o en el servidor local (`localhost:8050`).
- No se envían telemetrías ni estrategias del equipo a servidores de terceros.

---

## 4. Limitaciones de Acceso y Protección del Repositorio en GitHub

- **Control de Escritura:** Solo el propietario del portafolio (`@emilianohtoro-dev`) posee permisos de escritura (`push` / `admin`) sobre el repositorio.
- **Protección contra Fugas (`.gitignore`):** Cualquier archivo `.env`, clave (`*.key`, `*.pem`), carpeta `data/private/`, `data/medical/` o reporte exportado (`Reporte_Tactico_*.xlsx`) queda automáticamente bloqueado antes de cualquier commit.
- **Reporte de Vulnerabilidades:** Si detectás algún problema de seguridad o exposición involuntaria de datos, por favor abrí un issue o contactá directamente al autor del repositorio.
