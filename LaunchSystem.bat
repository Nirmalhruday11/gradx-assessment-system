@echo off
setlocal
:: Ensure we are in the correct directory regardless of how the script was launched
cd /d "%~dp0"

title GradX Assessment System Launcher

echo ==========================================
echo   GradX Online Assessment System Launcher
echo ==========================================
echo.

:: 1. Start Firebase Firestore Emulator
echo [1/3] Starting Firestore Emulator...
start "Firebase Emulator" cmd /c "firebase emulators:start --only firestore --project demo-dev-project"
timeout /t 5 /nobreak > nul

:: 2. Start Spring Boot Backend
echo [2/3] Starting Backend Server (Port 8080)...
cd server
start "Backend Server" cmd /c "set FIRESTORE_EMULATOR_HOST=localhost:8090 && mvnw.cmd spring-boot:run"
cd ..
timeout /t 5 /nobreak > nul

:: 3. Start React Frontend
echo [3/3] Starting Frontend Client (Port 3000)...
cd client
start "Frontend Client" cmd /c "npm run dev"
cd ..

echo.
echo ==========================================
echo   System is starting up!
echo.
echo   - Frontend (Local):  http://localhost:3000
echo   - Backend (Local):   http://localhost:8080
echo   - Database UI:       http://localhost:4000
echo.
echo   - Network Access (Same Wi-Fi):
echo     http://192.168.29.47:3000
echo.
echo   To expose the website to the internet,
echo   run this command in a new terminal:
echo   npx localtunnel --port 3000
echo ==========================================
pause
