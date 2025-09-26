# 🏛️ Digital Tourist ID Platform

A comprehensive blockchain-based digital tourist identification system with advanced features including hash-based IDs, OTP authentication, admin controls, and responsive theming.

## 🌟 Features

### 🔐 **Security & Authentication**
- **Hash-based Tourist IDs**: Unique cryptographic identifiers (0x...)
- **KYC Verification**: Document verification through dummy KYC database
- **OTP System**: One-time passwords sent via email for secure login
- **Admin-only Registration**: Controlled access for tourist registration
- **Blockchain Verification**: Immutable verification records

### 📱 **QR Code & Scanning**
- **QR Code Generation**: Dynamic QR codes for each tourist ID
- **Camera Scanning**: Real-time QR code scanning for verification
- **Mobile-First Design**: Optimized for mobile devices
- **Offline Capability**: QR codes work without internet connection

### 🎨 **User Experience**
- **Light/Dark Themes**: User-preferable theme switching
- **Responsive Design**: Works on all device sizes
- **Modern UI/UX**: Clean, intuitive interface with enhanced visuals
- **Real-time Updates**: Live data synchronization
- **Email Notifications**: OTP and verification emails

### 🏗️ **Architecture**
- **On-chain Data**: Minimal, public, immutable (tourist ID, dates, status)
- **Off-chain Data**: Private, detailed records (KYC, contacts, etc.)
- **KYC Service**: Separate verification service with dummy database
- **Smart Contracts**: Automated verification and management
- **RESTful APIs**: Clean backend integration
- **Email Service**: Automated email notifications

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Git

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd TourisrtID-Blockchain-cursor
```

2. **Install dependencies**
```bash
# Install blockchain dependencies
cd Blockchain
npm install

# Install backend dependencies
cd ../Backend
npm install
```

3. **Start the system**
```bash
# From project root
./start-system.bat  # Windows
# or
./start-system.sh   # Linux/Mac
```

### Manual Setup

1. **Start Blockchain**
```bash
cd Blockchain
npx hardhat node
```

2. **Deploy Contract**
```bash
# In new terminal
cd Blockchain
npx hardhat run scripts/deployV2.js --network localhost
```

3. **Start Backend**
```bash
# In new terminal
cd Backend
npm start
```

## 🔧 System Components

### **Backend** (`/Backend/`)
- **Node.js + Express**: RESTful API server
- **SQLite Database**: Local data storage
- **Blockchain Integration**: Smart contract interaction
- **OTP Management**: Secure authentication system

### **Blockchain** (`/Blockchain/`)
- **Hardhat**: Development environment
- **Smart Contracts**: Tourist ID management and verification
- **Local Network**: Development blockchain
- **Deployment Scripts**: Automated contract deployment

## 🔐 Authentication Flow

### **1. Admin Login** 🔐
```
Wallet: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Password: admin@123
```
- **Access**: Admin dashboard, tourist registration, system monitoring

### **2. KYC Verification** 🔍
- **Service**: Separate KYC verification service (port 3001)
- **Database**: Dummy KYC records for testing
- **Process**: Document verification before registration
- **Integration**: Seamlessly integrated into admin registration flow

### **3. Tourist Registration** 👨‍💼
- **Who**: Admin only (after logging in)
- **Process**: KYC verification → Form completion → Blockchain registration
- **Output**: Generates Tourist ID Hash + OTP + Email notifications
- **Features**: Auto-fills verified data from KYC

### **4. Tourist Login** 👤
- **Credentials**: Tourist ID Hash + OTP (sent via email)
- **Access**: Personal dashboard with QR code and location tracking
- **Features**: Enhanced QR code display, safety information

### **5. Authority Verification** 🔍
- **Access**: Separate verifier panel with camera scanning
- **Methods**: QR code scanning or manual ID entry
- **Features**: Real-time camera scanning, tourist verification, emergency management

## 📊 API Endpoints

### **Authentication**
- `POST /api/register` - Register new tourist (admin only)
- `POST /api/login` - Login existing tourist
- `POST /api/tourist/:touristIdHash/otp` - Generate new OTP

### **Tourist Management**
- `GET /api/tourist/:touristIdHash` - Get tourist details
- `POST /api/tourist/:touristIdHash/location` - Add visited location
- `PUT /api/tourist/:touristIdHash/location` - Update location
- `GET /api/tourists` - Get all tourists (admin only)

### **Verification & Safety**
- `GET /api/verify/:touristIdHash` - Verify tourist ID
- `GET /api/tourist/:touristIdHash/safety` - Get safety information
- `POST /api/tourist/:touristIdHash/emergency` - Flag emergency
- `PUT /api/tourist/:touristIdHash/safety-score` - Update safety score

## 🏗️ Database Schema

The SQLite database includes a comprehensive `tourists` table with:
- **Public Data**: Tourist ID hash, travel dates, status
- **Private Data**: Full passport numbers, Aadhaar, personal details
- **Hashed Data**: Privacy-protected sensitive information
- **Contact Information**: Emergency contacts and accommodation details

## 🔒 Security Features

- **Data Privacy**: Sensitive data is hashed (SHA-256) before blockchain storage
- **Unique ID Generation**: Cryptographic hash-based IDs
- **Role-Based Access**: Admin/issuer controls for registration
- **OTP Authentication**: Time-based one-time passwords
- **Blockchain Verification**: Immutable verification records

## 🌐 Access Points

- **Smart-Travel App**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **KYC Verifier**: http://localhost:3001
- **Health Check**: http://localhost:5000/api/health
- **Blockchain**: http://localhost:8545

## 🧪 Testing with Dummy Data

### **KYC Test Documents**
The system includes dummy KYC records for testing:

**Passport Numbers:**
- `A1234567` - John Smith (American)
- `B9876543` - Maria Garcia (Spanish)
- `C5555555` - Emily Johnson (Canadian)
- `D7777777` - Ahmed Hassan (Egyptian)

**Aadhaar Numbers:**
- `123456789012` - Rajesh Kumar (Indian)
- `987654321098` - Priya Sharma (Indian)

### **Email Configuration**
For email functionality, configure your email settings in the backend:
```bash
# Set environment variables
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

## 🧪 Testing

The system includes comprehensive testing for:
- **Smart-Travel Integration**: Authentication and user interactions
- **Backend Integration**: API endpoints and database operations
- **Blockchain**: Smart contract functionality
- **System Integration**: End-to-end workflow testing

## 📝 Development Notes

- **ES Modules**: All components use modern ES module syntax
- **CORS Enabled**: Cross-origin requests supported
- **Error Handling**: Comprehensive error handling and logging
- **Responsive Design**: Mobile-first approach with theme support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the API health endpoint
- Review the console logs
- Ensure all services are running
- Verify blockchain connection

---

**Built with ❤️ for secure digital tourism management**
