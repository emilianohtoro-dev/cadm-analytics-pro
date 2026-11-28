@echo off
chcp 65001 >nul
title C.A.D.M. Analytics Pro - Suite Tactica CABB / FEBAMBA Superior 2026
echo ============================================================================
echo   C.A.D.M. ANALYTICS PRO - DEFENSORES DE MORENO (SUPERIOR 2026 CABB)
echo   Suite de Analitica Estrategica y Scouting Deportivo
echo ============================================================================
echo.

where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [1/2] Procesando planillas oficiales CABB 2026...
    python pipeline_febamba_cadm.py
    echo.
    echo [2/2] Iniciando Aplicacion Web en http://localhost:8050 ...
    start "" "http://localhost:8050"
    python server.py
) else (
    echo [INFO] Abriendo Aplicacion Web Portable...
    start "" "tablero_tactico_cadm_febamba_app.html"
)
