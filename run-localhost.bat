@echo off
echo Starting CrossWorld Website Development Servers...
echo.

REM Start backend server in a new window
echo Starting Backend Server...
start "Backend Server" cmd /k "cd backend && npm run dev"

REM Wait a moment for backend to initialize
timeout /t 3 /nobreak >nul

REM Start frontend server in a new window
echo Starting Frontend Server...
start "Frontend Server" cmd /k "npm run dev"

echo.
echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: Check the Frontend Server window for the URL
echo.
echo Press any key to exit this window (servers will continue running)
pause >nul
