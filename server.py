#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Servidor Full-Stack Local para C.A.D.M. Analytics Pro (CABB / FEBAMBA Superior 2026).
Sirve la aplicación web PWA y expone endpoints REST conectados al pipeline ETL en Python.
"""

import http.server
import json
import pathlib
import socketserver
import urllib.parse
from pipeline_febamba_cadm import BASE_DIR, PROCESSED_DIR, RAW_DIR, ejecutar_pipeline_febamba

PORT = 8050


class CADMRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/status":
            summary_file = PROCESSED_DIR / "cadm_febamba_summary.json"
            if not summary_file.exists():
                summary = ejecutar_pipeline_febamba()
            else:
                with open(summary_file, "r", encoding="utf-8") as f:
                    summary = json.load(f)
            self._send_json(summary)
            return

        if parsed.path == "/api/download/processed":
            csv_file = PROCESSED_DIR / "cadm_febamba_processed.csv"
            if not csv_file.exists():
                ejecutar_pipeline_febamba()
            self._send_file(csv_file, "cadm_febamba_processed.csv", "text/csv; charset=utf-8")
            return

        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/run-etl":
            summary = ejecutar_pipeline_febamba()
            self._send_json(summary)
            return

        self.send_response(404)
        self.end_headers()

    def _send_json(self, payload: dict):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _send_file(self, path: pathlib.Path, filename: str, mime: str):
        data = path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Disposition", f'attachment; filename="{filename}"')
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == "__main__":
    ejecutar_pipeline_febamba()
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), CADMRequestHandler) as httpd:
        print(f"============================================================")
        print(f" C.A.D.M. Analytics Pro v3.0 - Servidor Táctico FEBAMBA")
        print(f" URL Local: http://localhost:{PORT}")
        print(f"============================================================")
        httpd.serve_forever()
