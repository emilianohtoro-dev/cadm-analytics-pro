#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
C.A.D.M. Analytics Pro - Pipeline Oficial ETL CABB / FEBAMBA SUPERIOR 2026.

Equipo: Emiliano Toro · Juliana Monvale · Tomás Fente
Club Atlético Defensores de Moreno - Primera División (Mayores Masculino)

Lee las 5 planillas oficiales CABB 2026 desde /data/raw/ (fuente única de verdad),
verifica su integridad criptográfica contra /data/raw/SHA256SUMS, calcula métricas
avanzadas (TS%, eFG%, proyecciones cada 40 minutos) y genera las salidas en
/data/processed/ junto con el módulo data.js consumido por la aplicación web.
"""

from __future__ import annotations

import csv
import hashlib
import json
import pathlib
import time
from collections import defaultdict
from datetime import datetime
from urllib.parse import quote

BASE_DIR = pathlib.Path(__file__).resolve().parent
RAW_DIR = BASE_DIR / "data" / "raw"
PROCESSED_DIR = BASE_DIR / "data" / "processed"
SHA256SUMS_PATH = RAW_DIR / "SHA256SUMS"
METADATA_PATH = RAW_DIR / "metadata.json"
DATA_JS_PATH = BASE_DIR / "data.js"

# Quinteto Base (Los 5 titulares de mayor carga horaria en la temporada y en las 5 planillas)
TITULARES_CANONICAL = {
    "PAZ ROJAS, SEBASTIÁN",
    "FENTE, TOMAS",
    "BERTOGLIO, AGUSTIN",
    "CHAVES, JOAQUIN",
    "DUARTE, FLAVIO URIEL",
}

CADM_SHIELD_SVG = """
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
""".strip()

FEBAMBA_LOGO_SVG = """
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
""".strip()


def parse_mmss_to_float(mmss: str) -> float:
    """Convierte una duración en formato 'MM:SS' a minutos decimales redondeados a 2 decimales."""
    if not mmss or ":" not in str(mmss):
        return round(float(mmss or 0), 2)
    parts = str(mmss).strip().split(":")
    return round(int(parts[0]) + int(parts[1]) / 60.0, 2)


def parse_split(ai_str: str) -> tuple[int, int]:
    """Descompone una cadena 'convertidos/intentados' (ej. '4/6') en una tupla (convertidos, intentados)."""
    if not ai_str or "/" not in str(ai_str):
        return 0, 0
    m, a = str(ai_str).strip().split("/")
    return int(m), int(a)


def compute_sha256(file_path: pathlib.Path) -> str:
    """Calcula el hash hexadecimal SHA-256 del contenido binario de un archivo."""
    h = hashlib.sha256()
    with open(file_path, "rb") as f:
        h.update(f.read())
    return h.hexdigest()


def verify_raw_checksums(
    raw_dir: pathlib.Path = RAW_DIR,
    sums_file: pathlib.Path = SHA256SUMS_PATH,
) -> list[dict]:
    """
    Verifica los archivos CSV de /data/raw/ contra los hashes esperados en SHA256SUMS.

    Lanza FileNotFoundError si falta SHA256SUMS o algún archivo listado, y ValueError
    si algún hash calculado no coincide con el registro esperado.
    """
    if not sums_file.exists():
        raise FileNotFoundError(f"No se encontró el archivo de verificación de integridad: {sums_file}")

    expected_entries: list[tuple[str, str]] = []
    for line in sums_file.read_text(encoding="utf-8").splitlines():
        clean = line.strip()
        if not clean or clean.startswith("#"):
            continue
        parts = clean.split(maxsplit=1)
        if len(parts) != 2:
            raise ValueError(f"Formato inválido en {sums_file}: {line!r}")
        expected_hash, filename = parts[0].lower(), parts[1].strip()
        expected_entries.append((expected_hash, filename))

    if not expected_entries:
        raise ValueError(f"El archivo {sums_file} no contiene hashes para verificar.")

    audit: list[dict] = []
    for expected_hash, filename in expected_entries:
        file_path = raw_dir / filename
        if not file_path.exists():
            raise FileNotFoundError(f"Falta el archivo oficial listado en SHA256SUMS: {file_path}")

        actual_hash = compute_sha256(file_path)
        if actual_hash != expected_hash:
            raise ValueError(
                f"Integridad comprometida en {filename}: esperado {expected_hash}, calculado {actual_hash}"
            )

        audit.append({
            "filename": filename,
            "path": f"/data/raw/{filename}",
            "checksum_match": True,
            "sha256": f"{actual_hash[:16]}...{actual_hash[-8:]}",
            "sha256_full": actual_hash,
            "size_bytes": file_path.stat().st_size,
        })

    return audit


def calcular_metricas(fila: dict) -> dict:
    """
    Transforma una fila cruda de planilla oficial CABB en un registro normalizado con métricas derivadas.

    Calcula True Shooting % (TS%), Effective Field Goal % (eFG%) y proyecciones cada 40 minutos
    (PTS/40m, REB/40m, AST/40m, VAL/40m) a partir de los valores originales de acta.
    """
    nombre = fila["nombre_jugador"].strip()
    min_dec = parse_mmss_to_float(fila["min_mmss"])
    pts = int(fila["pts"])
    t2m, t2a = parse_split(fila["t2_ai"])
    t3m, t3a = parse_split(fila["t3_ai"])
    ftm, fta = parse_split(fila["tl_ai"])
    fgm = t2m + t3m
    fga = t2a + t3a

    reb_def = int(fila["reb_def"])
    reb_of = int(fila["reb_of"])
    reb_tot = int(fila["reb_tot"])
    ast = int(fila["ast"])
    rec = int(fila["rec"])
    per = int(fila["per"])
    tap_c = int(fila["tap_c"])
    tap_r = int(fila["tap_r"])
    fc = int(fila["fc"])
    fr = int(fila["fr"])
    val = int(fila["val"])
    mas_menos = int(fila["mas_menos"])

    tsa = 2.0 * (fga + 0.44 * fta)
    ts_pct = round((pts / tsa) * 100.0, 1) if tsa > 0 else 0.0
    efg_pct = round(((fgm + 0.5 * t3m) / fga) * 100.0, 1) if fga > 0 else 0.0

    pts_40m = round((pts / min_dec) * 40.0, 1) if min_dec > 0 else 0.0
    reb_40m = round((reb_tot / min_dec) * 40.0, 1) if min_dec > 0 else 0.0
    ast_40m = round((ast / min_dec) * 40.0, 1) if min_dec > 0 else 0.0
    val_40m = round((val / min_dec) * 40.0, 1) if min_dec > 0 else 0.0

    unidad = "Titular" if nombre in TITULARES_CANONICAL else "Suplente"

    return {
        "partido_id": fila["partido_id"],
        "rival": fila["rival"],
        "condicion": fila["condicion"],
        "resultado": fila["resultado"],
        "num_acta": int(fila["num_acta"]),
        "jugador_limpio": nombre,
        "unidad_rotacion": unidad,
        "min_mmss": fila["min_mmss"],
        "min": round(min_dec, 2),
        "pts": pts,
        "t2m": t2m,
        "t2a": t2a,
        "t3m": t3m,
        "t3a": t3a,
        "ftm": ftm,
        "fta": fta,
        "fgm": fgm,
        "fga": fga,
        "ts_pct": ts_pct,
        "efg_pct": efg_pct,
        "reb_def": reb_def,
        "reb_of": reb_of,
        "reb": reb_tot,
        "ast": ast,
        "rec": rec,
        "per": per,
        "tap_c": tap_c,
        "tap_r": tap_r,
        "fc": fc,
        "fr": fr,
        "val": val,
        "mas_menos": mas_menos,
        "pts_40m": pts_40m,
        "reb_40m": reb_40m,
        "ast_40m": ast_40m,
        "val_40m": val_40m,
    }


def _compute_ts(pts: int, fga: int, fta: int) -> float:
    """Calcula el Porcentaje de Tiro Verdadero (TS%) acumulado a 1 decimal."""
    tsa = 2.0 * (fga + 0.44 * fta)
    return round((pts / tsa) * 100.0, 1) if tsa > 0 else 0.0


def build_app_payload(
    processed_rows: list[dict],
    metadata: dict,
    raw_audit: list[dict],
) -> dict:
    """
    Construye el objeto de datos consolidado para la aplicación web a partir de las filas
    procesadas en /data/processed y los metadatos oficiales de /data/raw/metadata.json.
    """
    audit_by_match = {}
    for item in raw_audit:
        for pid in metadata["matches"]:
            if f"_{pid.lower()}_" in item["filename"].lower():
                audit_by_match[pid] = item["sha256"]

    matches_catalog = {}
    for pid, match_meta in metadata["matches"].items():
        match_copy = dict(match_meta)
        match_copy["sha256"] = audit_by_match.get(pid, "verificado")
        matches_catalog[pid] = match_copy

    games_by_player: dict[str, dict[str, dict]] = defaultdict(dict)
    dorsales_by_player: dict[str, list[int]] = defaultdict(list)
    totals_by_player: dict[str, dict[str, float]] = defaultdict(
        lambda: {"min": 0.0, "pts": 0, "t2m": 0, "t2a": 0, "t3m": 0, "t3a": 0, "fta": 0, "val": 0, "pm": 0, "pj": 0}
    )

    for row in processed_rows:
        nombre = row["jugador_limpio"]
        pid = row["partido_id"]
        num = row["num_acta"]
        if num not in dorsales_by_player[nombre]:
            dorsales_by_player[nombre].append(num)

        games_by_player[nombre][pid] = {
            "num": num,
            "minStr": row["min_mmss"],
            "min": row["min"],
            "pts": row["pts"],
            "t2m": row["t2m"],
            "t2a": row["t2a"],
            "t3m": row["t3m"],
            "t3a": row["t3a"],
            "ftm": row["ftm"],
            "fta": row["fta"],
            "rebDef": row["reb_def"],
            "rebOf": row["reb_of"],
            "reb": row["reb"],
            "ast": row["ast"],
            "rec": row["rec"],
            "per": row["per"],
            "tapC": row["tap_c"],
            "tapR": row["tap_r"],
            "fc": row["fc"],
            "fr": row["fr"],
            "val": row["val"],
            "masMenos": row["mas_menos"],
        }

        tot = totals_by_player[nombre]
        tot["min"] += row["min"]
        tot["pts"] += row["pts"]
        tot["t2m"] += row["t2m"]
        tot["t2a"] += row["t2a"]
        tot["t3m"] += row["t3m"]
        tot["t3a"] += row["t3a"]
        tot["fta"] += row["fta"]
        tot["val"] += row["val"]
        tot["pm"] += row["mas_menos"]
        if row["min"] > 0:
            tot["pj"] += 1

    players_meta = metadata["players_meta"]
    ordered_names = list(players_meta.keys())
    for name in games_by_player:
        if name not in players_meta:
            ordered_names.append(name)

    players_base = []
    metrics_by_id = {}
    for nombre in ordered_names:
        if nombre not in games_by_player:
            continue
        pmeta = players_meta[nombre]
        tot = totals_by_player[nombre]
        fga = int(tot["t2a"] + tot["t3a"])
        ts_val = _compute_ts(int(tot["pts"]), fga, int(tot["fta"]))
        t2_pct = round((tot["t2m"] / tot["t2a"]) * 100) if tot["t2a"] > 0 else 0
        t3_pct = round((tot["t3m"] / tot["t3a"]) * 100) if tot["t3a"] > 0 else 0
        val40 = round((tot["val"] / tot["min"]) * 40.0, 1) if tot["min"] > 0 else 0.0
        pm_int = int(tot["pm"])
        pm_str = f"+{pm_int}" if pm_int > 0 else str(pm_int)

        metrics_by_id[pmeta["id"]] = {
            "ts": ts_val,
            "t2_pct": t2_pct,
            "t3_pct": t3_pct,
            "val40": val40,
            "fga": fga,
            "pj": int(tot["pj"]),
        }

        if (fga + tot["fta"]) > 0:
            especialidad = (
                f"{pmeta['perfil']} ({ts_val:.1f}% TS% · {val40:.1f} VAL/40m · {pm_str} +/-)"
            )
        else:
            especialidad = pmeta["perfil"]

        dorsales_str = " / ".join(str(d) for d in dorsales_by_player[nombre])
        players_base.append({
            "id": pmeta["id"],
            "dorsal": pmeta["dorsal"],
            "dorsalesActa": dorsales_str,
            "nombre": nombre,
            "nombreCorto": pmeta["nombreCorto"],
            "pos": pmeta["pos"],
            "posCode": pmeta["posCode"],
            "rol": pmeta["rol"],
            "season2026": pmeta["season2026"],
            "especialidad": especialidad,
            "games": games_by_player[nombre],
        })

    # Completar descripciones dinámicas de jugadas tácticas desde métricas calculadas
    tactical_plays = json.loads(json.dumps(metadata["tactical_plays"]))
    placeholders = {
        "{TS_ESPOSITO}": f"{metrics_by_id.get('ESPOSITO', {}).get('ts', 0):.1f}",
        "{TS_VALLEJO}": f"{metrics_by_id.get('VALLEJO', {}).get('ts', 0):.1f}",
        "{T3_FENTE}": f"{metrics_by_id.get('FENTE', {}).get('t3_pct', 0)}",
        "{T2_DUARTE}": f"{metrics_by_id.get('DUARTE', {}).get('t2_pct', 0)}",
        "{T2_ZAPATA}": f"{metrics_by_id.get('ZAPATA', {}).get('t2_pct', 0)}",
    }
    for play in tactical_plays.values():
        desc = play.get("description", "")
        for token, val in placeholders.items():
            desc = desc.replace(token, val)
        play["description"] = desc

    return {
        "standings_2026": metadata["standings_2026"],
        "season_averages_2026": metadata["season_averages_2026"],
        "matches_catalog": matches_catalog,
        "players_base": players_base,
        "tactical_plays": tactical_plays,
    }


def generar_data_js(
    processed_rows: list[dict],
    metadata: dict,
    raw_audit: list[dict],
    output_path: pathlib.Path = DATA_JS_PATH,
) -> dict:
    """
    Genera automáticamente el archivo data.js para el frontend a partir de los datos
    procesados por el pipeline, evitando duplicación manual de estadísticas.
    """
    payload = build_app_payload(processed_rows, metadata, raw_audit)
    cadm_uri = f"data:image/svg+xml;utf8,{quote(CADM_SHIELD_SVG)}"
    febamba_uri = f"data:image/svg+xml;utf8,{quote(FEBAMBA_LOGO_SVG)}"

    lines = [
        "/* =====================================================================",
        "   C.A.D.M. ANALYTICS PRO v4.0 - ARCHIVO GENERADO AUTOMÁTICAMENTE",
        "   Generado por pipeline_febamba_cadm.py a partir de /data/raw/ y /data/processed/",
        "   Club Atlético Defensores de Moreno | MM - SUPERIOR 2026 - CABB / FEBAMBA",
        "   Equipo: Emiliano Toro · Juliana Monvale · Tomás Fente",
        "   ===================================================================== */",
        "",
        f"const CADM_SVG_DATA_URI = {json.dumps(cadm_uri)};",
        "",
        f"const FEBAMBA_SVG_DATA_URI = {json.dumps(febamba_uri)};",
        "",
        "// Tabla Oficial de Clasificación - SUPERIOR 2026 - FEBAMBA / CABB",
        f"const FEBAMBA_STANDINGS_2026 = {json.dumps(payload['standings_2026'], ensure_ascii=False, indent=2)};",
        "",
        "// Estadísticas Acumuladas Anuales CABB - SUPERIOR 2026 (Defensores de Moreno)",
        f"const CABB_SEASON_AVERAGES_2026 = {json.dumps(payload['season_averages_2026'], ensure_ascii=False, indent=2)};",
        "",
        "// Catálogo de los 5 Partidos Oficiales CABB - MM - SUPERIOR 2026 (con hash SHA-256 verificado)",
        f"const MATCHES_CATALOG = {json.dumps(payload['matches_catalog'], ensure_ascii=False, indent=2)};",
        "",
        "// Plantel Oficial Real consolidado automáticamente desde /data/raw/planilla_cabb_p*.csv",
        f"const PLAYERS_BASE = {json.dumps(payload['players_base'], ensure_ascii=False, indent=2)};",
        "",
        "// Sistemas tácticos reales de C.A.D.M. Superior 2026 para la Pizarra de Cancha",
        f"const TACTICAL_PLAYS = {json.dumps(payload['tactical_plays'], ensure_ascii=False, indent=2)};",
        "",
    ]

    output_path.write_text("\n".join(lines), encoding="utf-8")
    return payload


def ejecutar_pipeline_febamba() -> dict:
    """
    Ejecuta el flujo ETL completo en modo solo lectura sobre /data/raw/:
    1. Verifica integridad SHA-256 de los 5 CSV contra /data/raw/SHA256SUMS.
    2. Procesa y normaliza cada registro usando calcular_metricas().
    3. Exporta /data/processed/cadm_febamba_processed.csv, app_data.json,
       cadm_febamba_summary.json y actualiza data.js para el frontend.
    """
    t0 = time.perf_counter()
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

    raw_audit = verify_raw_checksums(RAW_DIR, SHA256SUMS_PATH)
    metadata = json.loads(METADATA_PATH.read_text(encoding="utf-8"))

    raw_rows: list[dict] = []
    for audit_item in raw_audit:
        rf = RAW_DIR / audit_item["filename"]
        with open(rf, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                raw_rows.append(row)

    processed_rows = [calcular_metricas(r) for r in raw_rows]

    out_csv = PROCESSED_DIR / "cadm_febamba_processed.csv"
    if processed_rows:
        with open(out_csv, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=list(processed_rows[0].keys()))
            writer.writeheader()
            writer.writerows(processed_rows)

    app_payload = generar_data_js(processed_rows, metadata, raw_audit, DATA_JS_PATH)

    out_app_json = PROCESSED_DIR / "app_data.json"
    with open(out_app_json, "w", encoding="utf-8") as f:
        json.dump(app_payload, f, ensure_ascii=False, indent=2)

    elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
    summary = {
        "status": "OK",
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "elapsed_ms": elapsed_ms,
        "raw_files_count": len(raw_audit),
        "raw_rows_read": len(raw_rows),
        "processed_rows_written": len(processed_rows),
        "checksums_verified": all(item["checksum_match"] for item in raw_audit),
        "checksum_source": "data/raw/SHA256SUMS",
        "raw_audit": raw_audit,
        "output_csv": "/data/processed/cadm_febamba_processed.csv",
        "output_js": "/data.js",
    }

    out_json = PROCESSED_DIR / "cadm_febamba_summary.json"
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)

    return summary


if __name__ == "__main__":
    res = ejecutar_pipeline_febamba()
    print(
        f"[ETL CABB/FEBAMBA 2026] {res['processed_rows_written']} registros procesados "
        f"en {res['elapsed_ms']} ms."
    )
    print(f"[SHA-256] Integridad contra SHA256SUMS verificada: {res['checksums_verified']}")
    print(f"[SALIDA] Generado {res['output_csv']} y {res['output_js']}")
