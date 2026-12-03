@echo off
title LearnMate Launcher
cd /d "%~dp0"

echo Starting LearnMate FastAPI Backend on http://127.0.0.1:8000 ...
start "LearnMate FastAPI Backend (8000)" cmd /k "python -m uvicorn api:app --host 127.0.0.1 --port 8000"

echo Starting LearnMate React Frontend on http://localhost:5173 ...
start "LearnMate React Frontend (5173)" cmd /k "set PATH=C:\Program Files\nodejs;%PATH% && npm.cmd run dev -- --host --port 5173"

echo.
echo Both servers started in separate windows.
echo Open http://localhost:5173/ in your browser.
