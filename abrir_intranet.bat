@echo off
REM ============================================
REM  ITPS - Abertura Automática da Intranet
REM  Executado automaticamente no login via GPO
REM ============================================

REM Aguarda 5 segundos para a rede estabilizar
timeout /t 5 /nobreak >nul

REM Abre a intranet no navegador padrão do sistema
start "" "http://intranet.itpsnet"
