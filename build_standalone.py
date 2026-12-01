#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Empaquetador de Versión Portable (Single-File App) para C.A.D.M. Analytics Pro.

Equipo: Emiliano Toro · Juliana Monvale · Tomás Fente
Combina index.html, styles.css, data.js y los módulos JavaScript del proyecto
en un único archivo autónomo (tablero_tactico_cadm_febamba_app.html).
Nota: los estilos Tailwind y librerías (Chart.js, ExcelJS, Lucide) se cargan desde CDN.
"""

from __future__ import annotations

import pathlib
import re

BASE_DIR = pathlib.Path(__file__).resolve().parent


def build_standalone() -> pathlib.Path:
    """Incrusta CSS y JS locales dentro de index.html y escribe tablero_tactico_cadm_febamba_app.html."""
    html = (BASE_DIR / "index.html").read_text(encoding="utf-8")
    css = (BASE_DIR / "styles.css").read_text(encoding="utf-8")
    data_js = (BASE_DIR / "data.js").read_text(encoding="utf-8")

    bundled = re.sub(
        r'<link rel="stylesheet" href="styles\.css[^"]*"\s*/?>',
        lambda _: f"<style>\n{css}\n</style>",
        html,
    )
    bundled = re.sub(
        r'<script src="data\.js[^"]*"></script>',
        lambda _: f"<script>\n{data_js}\n</script>",
        bundled,
    )

    def _inline_script(match: re.Match[str]) -> str:
        src = match.group(1)
        script_path = BASE_DIR / src
        if not script_path.exists():
            return match.group(0)
        content = script_path.read_text(encoding="utf-8")
        return f"<script>\n// --- {src} ---\n{content}\n</script>"

    bundled = re.sub(
        r'<script src="((?:js/)?[a-zA-Z0-9_.-]+\.js)(?:\?[^"]*)?"></script>',
        _inline_script,
        bundled,
    )

    out_path = BASE_DIR / "tablero_tactico_cadm_febamba_app.html"
    out_path.write_text(bundled, encoding="utf-8")
    print(f"[OK] Generado: {out_path.name} ({out_path.stat().st_size:,} bytes)")
    return out_path


if __name__ == "__main__":
    build_standalone()
