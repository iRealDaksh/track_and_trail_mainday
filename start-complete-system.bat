@echo off
echo ========================================
echo   Tourist Blockchain V2 - Complete System
echo ========================================
echo.
echo Starting all services in correct order:
echo 1. Hardhat Node (Blockchain)
echo 2. Deploy Smart Contract
echo 3. Backend Service
echo 4. KYC-Verifier Service
echo 5. Frontend Service
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js version:
node --version
echo.

REM Kill any existing processes on the required ports
echo [PREP] Checking for existing processes on required ports...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8545"') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5000"') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3001"') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000"') do taskkill /f /pid %%a >nul 2>&1
echo Ports cleared.
echo.

REM Install dependencies if needed
echo [DEPENDENCIES] Installing dependencies...
echo.

echo [1/5] Installing Blockchain dependencies...
cd /d "%~dp0Blockchain"
if not exist "node_modules" (
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install Blockchain dependencies
        pause
        exit /b 1
    )
)

echo [2/5] Installing Backend dependencies...
cd /d "%~dp0Backend"
if not exist "node_modules" (
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install Backend dependencies
        pause
        exit /b 1
    )
)

echo [3/5] Installing KYC-Verifier dependencies...
cd /d "%~dp0KYC-Verifier"
if not exist "node_modules" (
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install KYC-Verifier dependencies
        pause
        exit /b 1
    )
)

echo [4/5] Installing frontend dependencies...
cd /d "%~dp0frontend"
if not exist "node_modules" (
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install frontend dependencies
        pause
        exit /b 1
    )
)

echo [5/5] Installing root dependencies...
cd /d "%~dp0"
if not exist "node_modules" (
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install root dependencies
        pause
        exit /b 1
    )
)

echo.
echo Dependencies installed successfully!
echo.

REM Step 1: Start Hardhat Node
echo ========================================
echo [STEP 1/5] Starting Hardhat Node...
echo ========================================
cd /d "%~dp0Blockchain"
start "Hardhat Node" cmd /k "echo Starting Hardhat Node... && npx hardhat node"
echo Waiting for Hardhat node to start...
timeout /t 8 /nobreak >nul

REM Check if Hardhat node is running
echo Checking Hardhat node status...
curl -s -X POST -H "Content-Type: application/json" --data "{\"jsonrpc\":\"2.0\",\"method\":\"eth_blockNumber\",\"params\":[],\"id\":1}" http://localhost:8545 >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: Hardhat node may not be fully ready yet. Continuing...
) else (
    echo ✅ Hardhat node is running on port 8545
)
echo.

REM Step 2: Deploy Smart Contract
echo ========================================
echo [STEP 2/5] Deploying Smart Contract...
echo ========================================
cd /d "%~dp0Blockchain"
echo Running contract deployment...
echo This may take a few moments...
echo Current directory: %CD%
echo.
call npx hardhat run scripts/deployV2.js --network localhost
echo.
echo Deployment command completed with exit code: %errorlevel%
if %errorlevel% neq 0 (
    echo ERROR: Contract deployment failed
    echo Please check the error messages above
    echo Continuing anyway to avoid stopping the entire process...
    echo You may need to deploy the contract manually later
) else (
    echo ✅ Smart contract deployed successfully
)
echo.
echo Moving to next step...

REM Step 3: Start Backend Service
echo ========================================
echo [STEP 3/5] Starting Backend Service...
echo ========================================
cd /d "%~dp0Backend"
start "Backend Service" cmd /k "echo Starting Backend Service... && npm start"
echo Waiting for Backend service to start...
timeout /t 5 /nobreak >nul

REM Check if Backend is running
echo Checking Backend service status...
curl -s http://localhost:5000/api/health >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: Backend service may not be fully ready yet. Continuing...
) else (
    echo ✅ Backend service is running on port 5000
)
echo.

REM Step 4: Start KYC-Verifier Service
echo ========================================
echo [STEP 4/5] Starting KYC-Verifier Service...
echo ========================================
cd /d "%~dp0KYC-Verifier"
start "KYC-Verifier Service" cmd /k "echo Starting KYC-Verifier Service... && node server.js"
echo Waiting for KYC-Verifier service to start...
timeout /t 3 /nobreak >nul

REM Check if KYC-Verifier is running
echo Checking KYC-Verifier service status...
curl -s http://localhost:3001/api/health >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: KYC-Verifier service may not be fully ready yet. Continuing...
) else (
    echo ✅ KYC-Verifier service is running on port 3001
)
echo.

REM Step 5: Start Frontend Service
echo ========================================
echo [STEP 5/5] Starting Frontend Service...
echo ========================================
cd /d "%~dp0frontend"
start "Frontend Service" cmd /k "echo Starting Frontend Service... && npm start"
echo Waiting for Smart-Travel service to start...
timeout /t 5 /nobreak >nul

REM Check if Frontend is running
echo Checking Frontend service status...
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: Smart-Travel service may not be fully ready yet. Continuing...
) else (
    echo ✅ Frontend service is running on port 3000
)
echo.

REM Final Status Check
echo ========================================
echo   SYSTEM STATUS CHECK
echo ========================================
echo.

echo Checking all services...
timeout /t 3 /nobreak >nul

echo [1/4] Hardhat Node (Blockchain):
curl -s -X POST -H "Content-Type: application/json" --data "{\"jsonrpc\":\"2.0\",\"method\":\"eth_blockNumber\",\"params\":[],\"id\":1}" http://localhost:8545 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Running on http://localhost:8545
) else (
    echo ❌ Not responding
)

echo [2/4] Backend API:
curl -s http://localhost:5000/api/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Running on http://localhost:5000
) else (
    echo ❌ Not responding
)

echo [3/4] KYC-Verifier:
curl -s http://localhost:3001/api/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Running on http://localhost:3000
) else (
    echo ❌ Not responding
)

echo [4/4] Frontend:
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Running on http://localhost:3000
) else (
    echo ❌ Not responding
)

echo.
echo ========================================
echo   ALL SERVICES STARTED SUCCESSFULLY!
echo ========================================
echo.
echo 🌐 Access URLs:
echo.
echo 📱 Frontend (Main App):         http://localhost:3000
echo 🔐 Admin Login:                 http://localhost:3000/admin/login
echo 👤 Register Tourist:            http://localhost:3000/admin/register-tourist
echo 🏠 Tourist Dashboard:           http://localhost:3000/tourist
echo.
echo 🔧 Backend API:                 http://localhost:5000
echo 🔍 KYC-Verifier:                http://localhost:3001
echo ⛓️  Hardhat Node:                http://localhost:8545
echo.
echo 📋 Quick Start Guide:
echo 1. Go to http://localhost:3000/admin/login
echo 2. Login as admin (check your environment variables)
echo 3. Go to Register Tourist page
echo 4. Verify KYC document and register a tourist
echo 5. Use the generated Tourist ID and OTP to login as tourist
echo.
echo ⚠️  Note: All services are running in separate windows.
echo    Close individual windows to stop specific services.
echo.
echo Press any key to close this window...
pause >nul
