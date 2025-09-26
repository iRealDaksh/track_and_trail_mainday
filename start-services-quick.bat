@echo off
echo ========================================
echo   Tourist Blockchain V2 - Quick Start
echo ========================================
echo.
echo Starting all services (assuming dependencies are installed)...
echo.

REM Kill any existing processes on the required ports
echo [PREP] Clearing ports...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8545"') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5000"') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3001"') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000"') do taskkill /f /pid %%a >nul 2>&1
echo.

REM Step 1: Start Hardhat Node
echo [1/5] Starting Hardhat Node...
cd /d "%~dp0Blockchain"
start "Hardhat Node" cmd /k "npx hardhat node"
timeout /t 5 /nobreak >nul
echo ✅ Hardhat node started

REM Step 2: Deploy Smart Contract
echo [2/5] Deploying Smart Contract...
cd /d "%~dp0Blockchain"
call npx hardhat run scripts/deployV2.js --network localhost
if %errorlevel% neq 0 (
    echo ❌ Contract deployment failed
    echo Continuing anyway to avoid stopping the entire process...
) else (
    echo ✅ Smart contract deployed
)

REM Step 3: Start Backend Service
echo [3/5] Starting Backend Service...
cd /d "%~dp0Backend"
start "Backend Service" cmd /k "npm start"
timeout /t 3 /nobreak >nul
echo ✅ Backend service started

REM Step 4: Start KYC-Verifier Service
echo [4/5] Starting KYC-Verifier Service...
cd /d "%~dp0KYC-Verifier"
start "KYC-Verifier Service" cmd /k "node server.js"
timeout /t 2 /nobreak >nul
echo ✅ KYC-Verifier service started

REM Step 5: Start Frontend Service
echo [5/5] Starting Frontend Service...
cd /d "%~dp0frontend"
start "Frontend Service" cmd /k "npm start"
timeout /t 3 /nobreak >nul
echo ✅ Frontend service started

echo.
echo ========================================
echo   ALL SERVICES STARTED!
echo ========================================
echo.
echo 🌐 Main App: http://localhost:3000
echo 🔐 Admin: http://localhost:3000/admin/login
echo.
echo Press any key to close...
pause >nul
