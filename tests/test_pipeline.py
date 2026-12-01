#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Pruebas unitarias y de integridad para el pipeline ETL CABB / FEBAMBA."""

from __future__ import annotations

import csv
import json
import os
import pathlib
import shutil
import stat
import tempfile
import unittest

from pipeline_febamba_cadm import (
    DATA_JS_PATH,
    METADATA_PATH,
    PROCESSED_DIR,
    RAW_DIR,
    SHA256SUMS_PATH,
    calcular_metricas,
    parse_mmss_to_float,
    parse_split,
    verify_raw_checksums,
)


class TestPipelineCABB(unittest.TestCase):
    """Suite de validación de fórmulas, integridad SHA-256 y cuadre contra actas oficiales."""

    def test_parse_mmss_to_float(self) -> None:
        """Verifica la conversión de tiempos MM:SS a minutos decimales."""
        self.assertEqual(parse_mmss_to_float("29:03"), 29.05)
        self.assertEqual(parse_mmss_to_float("00:00"), 0.0)
        self.assertEqual(parse_mmss_to_float("26:00"), 26.0)

    def test_parse_split(self) -> None:
        """Verifica la descomposición de lanzamientos 'convertidos/intentados'."""
        self.assertEqual(parse_split("4/6"), (4, 6))
        self.assertEqual(parse_split("0/0"), (0, 0))
        self.assertEqual(parse_split(""), (0, 0))

    def test_calcular_metricas_formulas_y_borde(self) -> None:
        """Verifica TS%, eFG% y proyecciones /40m en un caso real y en caso 0 minutos."""
        fila_real = {
            "partido_id": "P1",
            "rival": "UNIVERSIDAD DE LA MATANZA",
            "condicion": "Local",
            "resultado": "G",
            "num_acta": "8",
            "nombre_jugador": "ESPOSITO, SANTIAGO",
            "min_mmss": "25:37",
            "pts": "20",
            "t2_ai": "4/6",
            "t3_ai": "2/4",
            "tl_ai": "6/11",
            "reb_def": "6",
            "reb_of": "1",
            "reb_tot": "7",
            "ast": "2",
            "rec": "3",
            "per": "2",
            "tap_c": "0",
            "tap_r": "2",
            "fc": "4",
            "fr": "7",
            "val": "22",
            "mas_menos": "9",
        }
        res = calcular_metricas(fila_real)
        self.assertEqual(res["fga"], 10)
        self.assertEqual(res["fgm"], 6)
        self.assertEqual(res["ts_pct"], 67.4)
        self.assertEqual(res["efg_pct"], 70.0)
        self.assertEqual(res["unidad_rotacion"], "Suplente")
        self.assertGreater(res["val_40m"], 30.0)

        fila_cero = dict(fila_real)
        fila_cero.update({
            "nombre_jugador": "MURGO, SANTIAGO JAVIER",
            "min_mmss": "00:00",
            "pts": "0",
            "t2_ai": "0/0",
            "t3_ai": "0/0",
            "tl_ai": "0/0",
            "reb_def": "0",
            "reb_of": "0",
            "reb_tot": "0",
            "ast": "0",
            "rec": "0",
            "per": "0",
            "val": "0",
            "mas_menos": "0",
        })
        res_cero = calcular_metricas(fila_cero)
        self.assertEqual(res_cero["ts_pct"], 0.0)
        self.assertEqual(res_cero["efg_pct"], 0.0)
        self.assertEqual(res_cero["val_40m"], 0.0)
        self.assertEqual(res_cero["pts_40m"], 0.0)

    def test_ts_acumulado_recalculado(self) -> None:
        """Comprueba que el TS% acumulado de los 5 partidos coincida con el CSV procesado."""
        csv_proc = PROCESSED_DIR / "cadm_febamba_processed.csv"
        self.assertTrue(csv_proc.exists(), "Debe existir data/processed/cadm_febamba_processed.csv")

        acum = {}
        with open(csv_proc, encoding="utf-8") as f:
            for row in csv.DictReader(f):
                name = row["jugador_limpio"]
                st = acum.setdefault(name, {"pts": 0, "fga": 0, "fta": 0})
                st["pts"] += int(row["pts"])
                st["fga"] += int(row["fga"])
                st["fta"] += int(row["fta"])

        def ts_pct(name: str) -> float:
            d = acum[name]
            tsa = 2.0 * (d["fga"] + 0.44 * d["fta"])
            return round((d["pts"] / tsa) * 100.0, 1)

        self.assertEqual(ts_pct("ESPOSITO, SANTIAGO"), 65.8)
        self.assertEqual(ts_pct("VALLEJO, DIEGO"), 69.7)
        self.assertEqual(ts_pct("ZAPATA, CARLOS DARIO"), 71.7)

    def test_sha256_verificacion_y_deteccion_alteracion(self) -> None:
        """Verifica que SHA256SUMS valide los archivos reales y detecte manipulaciones."""
        audit = verify_raw_checksums(RAW_DIR, SHA256SUMS_PATH)
        self.assertEqual(len(audit), 5)
        self.assertTrue(all(item["checksum_match"] for item in audit))

        with tempfile.TemporaryDirectory() as tmpdir:
            tmp_path = pathlib.Path(tmpdir)
            for item in audit:
                dst = tmp_path / item["filename"]
                shutil.copyfile(RAW_DIR / item["filename"], dst)
                os.chmod(dst, stat.S_IWRITE | stat.S_IREAD)
            shutil.copyfile(SHA256SUMS_PATH, tmp_path / "SHA256SUMS")

            target_csv = tmp_path / audit[0]["filename"]
            target_csv.write_bytes(target_csv.read_bytes() + b"\n")

            with self.assertRaises(ValueError):
                verify_raw_checksums(tmp_path, tmp_path / "SHA256SUMS")

    def test_cuadre_jugadores_contra_totales_acta(self) -> None:
        """Verifica que la suma de jugadores en cada CSV coincida con los totales oficiales del acta."""
        metadata = json.loads(METADATA_PATH.read_text(encoding="utf-8"))
        for pid, m in metadata["matches"].items():
            totals = m["cadmTotals"]
            csv_matches = list(RAW_DIR.glob(f"planilla_cabb_{pid.lower()}_*.csv"))
            self.assertEqual(len(csv_matches), 1, f"Falta CSV crudo para {pid}")

            sum_pts = sum_t2m = sum_t2a = sum_t3m = sum_t3a = sum_ftm = sum_fta = 0
            sum_def = sum_of = sum_reb = sum_ast = sum_rec = sum_per = sum_val = 0
            sum_sec = 0

            with open(csv_matches[0], encoding="utf-8") as f:
                for row in csv.DictReader(f):
                    mm, ss = (int(x) for x in row["min_mmss"].split(":"))
                    sum_sec += mm * 60 + ss
                    sum_pts += int(row["pts"])
                    t2m, t2a = parse_split(row["t2_ai"])
                    t3m, t3a = parse_split(row["t3_ai"])
                    ftm, fta = parse_split(row["tl_ai"])
                    sum_t2m += t2m
                    sum_t2a += t2a
                    sum_t3m += t3m
                    sum_t3a += t3a
                    sum_ftm += ftm
                    sum_fta += fta
                    sum_def += int(row["reb_def"])
                    sum_of += int(row["reb_of"])
                    sum_reb += int(row["reb_tot"])
                    sum_ast += int(row["ast"])
                    sum_rec += int(row["rec"])
                    sum_per += int(row["per"])
                    sum_val += int(row["val"])

            self.assertEqual(sum_pts, totals["pts"], f"{pid} pts")
            self.assertEqual(sum_t2m, totals["t2m"], f"{pid} t2m")
            self.assertEqual(sum_t2a, totals["t2a"], f"{pid} t2a")
            self.assertEqual(sum_t3m, totals["t3m"], f"{pid} t3m")
            self.assertEqual(sum_t3a, totals["t3a"], f"{pid} t3a")
            self.assertEqual(sum_ftm, totals["ftm"], f"{pid} ftm")
            self.assertEqual(sum_fta, totals["fta"], f"{pid} fta")
            self.assertEqual(sum_def, totals["rebDef"], f"{pid} rebDef")
            self.assertEqual(sum_of, totals["rebOf"], f"{pid} rebOf")
            self.assertEqual(sum_reb, totals["rebTot"], f"{pid} rebTot")
            self.assertEqual(sum_ast, totals["ast"], f"{pid} ast")
            self.assertEqual(sum_rec, totals["rec"], f"{pid} rec")
            self.assertEqual(sum_per, totals["per"], f"{pid} per")
            self.assertEqual(sum_val, totals["val"], f"{pid} val")

            expected_mm = int(totals["min"].split(":")[0]) * 60
            self.assertLess(abs(sum_sec - expected_mm), 10, f"{pid} diferencia de minutos")

    def test_data_js_sincronizado_sin_valores_viejos(self) -> None:
        """Asegura que data.js refleje los cálculos del pipeline sin cifras desactualizadas."""
        text = DATA_JS_PATH.read_text(encoding="utf-8")
        for stale in ("62.8%", "61.0%", "65.1%", "SCRUMBAN_INITIAL_SPRINT1"):
            self.assertNotIn(stale, text)
        for current in ("65.8%", "69.7%", "71.7%"):
            self.assertIn(current, text)


if __name__ == "__main__":
    unittest.main()
