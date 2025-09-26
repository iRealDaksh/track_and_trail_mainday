# Tourist Blockchain V2 - Startup Guide

This guide explains how to start the complete Tourist Blockchain system using the provided batch files.

## 🚀 Quick Start

### Option 1: Complete System Startup (Recommended for first time)
```bash
start-complete-system.bat
```
This will:
- Install all dependencies (if needed)
- Start Hardhat node
- Deploy smart contract
- Start all services in correct order
- Perform health checks

### Option 2: Quick Startup (For subsequent runs)
```bash
start-services-quick.bat
```
This will:
- Start all services quickly (assumes dependencies are installed)
- Deploy smart contract
- Start all services

### Option 3: Stop All Services
```bash
stop-all-services.bat
```
This will:
- Stop all running services
- Clear all ports
- Clean shutdown

## 📋 Services Started

| Service | Port | URL | Description |
|---------|------|-----|-------------|
| Hardhat Node | 8545 | http://localhost:8545 | Blockchain network |
| Backend API | 5000 | http://localhost:5000 | Tourist registration API |
| KYC-Verifier | 3001 | http://localhost:3001 | Document verification |
| Smart-Travel | 3000 | http://localhost:3000 | Main application |

## 🌐 Access URLs

### Main Application
- **Smart-Travel App**: http://localhost:3000
- **Admin Login**: http://localhost:3000/admin/login
- **Register Tourist**: http://localhost:3000/admin/register-tourist
- **Tourist Dashboard**: http://localhost:3000/tourist

### API Endpoints
- **Backend Health**: http://localhost:5000/api/health
- **KYC Health**: http://localhost:3001/api/health

## 🔧 Manual Startup (If batch files don't work)

### 1. Start Hardhat Node
```bash
cd Blockchain
npx hardhat node
```

### 2. Deploy Smart Contract
```bash
cd ..
node deploy-contract.js
```

### 3. Start Backend Service
```bash
cd Backend
npm start
```

### 4. Start KYC-Verifier Service
```bash
cd ../KYC-Verifier
node server.js
```

### 5. Start Smart-Travel Service
```bash
cd ../smart-travel
npm start
```

## 🧪 Testing the System

### 1. Admin Registration Flow
1. Go to http://localhost:3000/admin/login
2. Login as admin
3. Go to Register Tourist page
4. Verify KYC document
5. Register a tourist
6. Note the generated Tourist ID and OTP

### 2. Tourist Login Flow
1. Go to http://localhost:3000/login
2. Select "Tourist" role
3. Enter Tourist ID and OTP
4. Access tourist dashboard

## 🐛 Troubleshooting

### Port Already in Use
If you get "port already in use" errors:
```bash
stop-all-services.bat
```
Then restart with:
```bash
start-complete-system.bat
```

### Contract Deployment Failed
- Make sure Hardhat node is running
- Wait a few seconds after starting Hardhat node
- Check if port 8545 is accessible

### Services Not Responding
- Check if all services are running in their respective windows
- Verify ports are not blocked by firewall
- Check console output for error messages

### Dependencies Issues
- Delete `node_modules` folders and run `start-complete-system.bat`
- Make sure Node.js is installed and in PATH
- Check internet connection for npm install

## 📁 File Structure

```
Tourist_Blockchain_v2/
├── start-complete-system.bat    # Complete startup (recommended)
├── start-services-quick.bat     # Quick startup
├── stop-all-services.bat        # Stop all services
├── deploy-contract.js           # Smart contract deployment
├── Blockchain/                  # Hardhat blockchain
├── Backend/                     # Tourist registration API
├── KYC-Verifier/               # Document verification
└── smart-travel/               # Main application
```

## 🔐 Environment Variables

Make sure these are set in your system:
- `JWT_SECRET` (for smart-travel authentication)
- `MONGODB_URI` (for smart-travel database)
- `EMAIL_USER` and `EMAIL_PASS` (for email notifications)

## 📞 Support

If you encounter issues:
1. Check the console output in each service window
2. Verify all services are running on correct ports
3. Check the troubleshooting section above
4. Review the INTEGRATION_FIXES.md file for known issues
