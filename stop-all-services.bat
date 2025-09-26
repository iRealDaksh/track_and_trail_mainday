@echo off
echo ========================================
echo   Stopping All Tourist Blockchain Services
echo ========================================
echo.

echo Stopping all services on required ports...
echo.

REM Stop services on specific ports
echo [1/4] Stopping Hardhat Node (port 8545)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8545"') do (
    taskkill /f /pid %%a >nul 2>&1
    echo ✅ Process %%a stopped
)

echo [2/4] Stopping Backend Service (port 5000)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5000"') do (
    taskkill /f /pid %%a >nul 2>&1
    echo ✅ Process %%a stopped
)

echo [3/4] Stopping KYC-Verifier Service (port 3001)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3001"') do (
    taskkill /f /pid %%a >nul 2>&1
    echo ✅ Process %%a stopped
)

echo [4/4] Stopping Frontend Service (port 3000)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000"') do (
    taskkill /f /pid %%a >nul 2>&1
    echo ✅ Process %%a stopped
)

echo.
echo Also stopping any Node.js processes with service names...
taskkill /f /im node.exe /fi "WINDOWTITLE eq Hardhat Node*" >nul 2>&1
taskkill /f /im node.exe /fi "WINDOWTITLE eq Backend Service*" >nul 2>&1
taskkill /f /im node.exe /fi "WINDOWTITLE eq KYC-Verifier Service*" >nul 2>&1
taskkill /f /im node.exe /fi "WINDOWTITLE eq Frontend Service*" >nul 2>&1

echo.
echo ========================================
echo   ALL SERVICES STOPPED!
echo ========================================
echo.
echo All Tourist Blockchain services have been stopped.
echo You can now run start-complete-system.bat to restart them.
echo.
pause
