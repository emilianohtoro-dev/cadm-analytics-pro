#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Empaquetador de Versión Portable (Single-File App) para C.A.D.M. Analytics Pro.
Combina index.html + styles.css + data.js + app.js en un único archivo autónomo
listo para abrir con doble clic desde cualquier dispositivo sin requerir servidor.
"""

import pathlib
import re
import sys

BASE_DIR = pathlib.Path(__file__).resolve().parent

html = (BASE_DIR / "index.html").read_text(encoding="utf-8")
css = (BASE_DIR / "styles.css").read_text(encoding="utf-8")
data_js = (BASE_DIR / "data.js").read_text(encoding="utf-8")
app_js = (BASE_DIR / "app.js").read_text(encoding="utf-8")

bundled = re.sub(
    r'<link rel="stylesheet" href="styles\.css[^"]*" />',
    lambda _: f"<style>\n{css}\n</style>",
    html
)
bundled = re.sub(
    r'<script src="data\.js[^"]*"></script>',
    lambda _: f"<script>\n{data_js}\n</script>",
    bundled
)
bundled = re.sub(
    r'<script src="app\.js[^"]*"></script>',
    lambda _: f"<script>\n{app_js}\n</script>",
    bundled
)

targets = [
    BASE_DIR / "tablero_tactico_cadm_febamba_app.html",
]

if "--sync-downloads" in sys.argv:
    dl_dir = pathlib.Path.home() / "Downloads"
    if dl_dir.exists():
        targets.extend([
            dl_dir / "tablero_t_ctico_c_a_d_m_febamba.html",
            dl_dir / "tablero_t_ctico_c_a_d_m_febamba_app.html",
        ])

for t in targets:
    t.write_text(bundled, encoding="utf-8")
    print(f"[OK] Generado: {t.name} ({t.stat().st_size:,} bytes)")
