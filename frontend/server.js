const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const MongoStore = require('connect-mongo');
require('dotenv').config();

// Import routes
const { router: authRoutes } = require('./routes/auth');
const userRoutes = require('./routes/user');
const emergencyRoutes = require('./routes/emergency');
const guideRoutes = require('./routes/guide');
const adminRoutes = require('./routes/admin');
const policeRoutes = require('./routes/police');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());

// Frontend folder removed - no longer serving React app

// Set EJS as template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ==========================================
// i18n middleware for server-side EJS render
// ==========================================
const languagesDir = path.join(__dirname, 'public', 'js', 'languages');
const i18nCache = new Map();

function readJsonSafe(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content);
  } catch (e) {
    return null;
  }
}

function getTranslations(lang) {
  if (i18nCache.has(lang)) return i18nCache.get(lang);

  // Attempt to read using direct <lang>.json mapping
  const langFile = path.join(languagesDir, `${lang}.json`);
  const enFile = path.join(languagesDir, `en.json`);
  const langJson = readJsonSafe(langFile) || {};
  const enJson = readJsonSafe(enFile) || {};

  // Merge with English fallback (en values fill missing)
  const merged = deepMerge(enJson, langJson);
  i18nCache.set(lang, merged);
  return merged;
}

function deepMerge(base, override) {
  if (Array.isArray(base) || Array.isArray(override)) return override || base;
  const result = { ...(base || {}) };
  for (const key in override || {}) {
    if (
      override[key] && typeof override[key] === 'object' &&
      !Array.isArray(override[key]) && typeof base?.[key] === 'object'
    ) {
      result[key] = deepMerge(base[key], override[key]);
    } else {
      result[key] = override[key];
    }
  }
  return result;
}

function getByPath(obj, keyPath) {
  return keyPath.split('.').reduce((acc, k) => (acc && acc[k] != null ? acc[k] : null), obj);
}

app.use((req, res, next) => {
  const cookieLang = (req.cookies.lang || '').trim();
  const defaultLang = 'en';
  const lang = cookieLang || defaultLang;
  const translations = getTranslations(lang);

  res.locals.lang = lang;
  res.locals.t = function t(key) {
    const value = getByPath(translations, key);
    if (value != null) return value;
    // fallback to English if missing
    const en = getTranslations('en');
    return getByPath(en, key) || key;
  };

  next();
});

// Database
const dbUrl = process.env.MONGODB_URI || 'mongodb+srv://sttse:sttse123@cluster0.mongodb.net/sttse?retryWrites=true&w=majority';
main()
  .then(() => console.log('✅ Connected to DB'))
  .catch((err) => console.error(err));

async function main() {
  try {
    await mongoose.connect(dbUrl, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      ssl: true,
      tlsAllowInvalidCertificates: false,
      serverSelectionTimeoutMS: 10000,
    });
    console.log("✅ MongoDB connected");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  }
}

// Sessions (optional, for future use if needed)
const store = MongoStore.create({
  mongoUrl: dbUrl,
  touchAfter: 24 * 3600,
});
store.on("error", () => console.log("Session store error"));

app.use(session({
  store,
  secret: process.env.SECRET || 'fallback-secret',
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
    maxAge: 1000 * 60 * 60 * 24 * 7,
    httpOnly: true,
  },
}));

// ====================================================
// Shared helper to issue JWT + cookie
// ====================================================
function issueAuthToken(res, payload) {
  const token = jwt.sign(payload, process.env.JWT_SECRET || 'fallback-secret', {
    expiresIn: '7d'
  });

  // Set as cookie
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false, // change to true in production with HTTPS
  });

  return token;
}

// ====================================================
// Socket.IO
// ====================================================
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-user', (userId) => {
    socket.join(`user-${userId}`);
  });

  socket.on('location-update', (data) => {
    socket.broadcast.to('admin-room').emit('user-location', data);
    checkGeofencing(data, io);
  });

  socket.on('sos-alert', (data) => {
    console.log('SOS Alert received:', data);
    io.to('admin-room').emit('emergency-alert', {
      ...data,
      timestamp: new Date(),
      type: 'SOS'
    });
    io.to('police-room').emit('emergency-alert', {
      ...data,
      timestamp: new Date(),
      type: 'SOS'
    });
    saveEmergencyAlert(data);
  });

  socket.on('join-admin', () => {
    socket.join('admin-room');
  });

  socket.on('join-police', () => {
    socket.join('police-room');
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Geofencing check
function checkGeofencing(locationData, io) {
  const unsafeZones = [
    { lat: 28.6129, lng: 77.2295, radius: 500, name: "Construction Zone" },
    { lat: 28.6139, lng: 77.2090, radius: 300, name: "High Crime Area" }
  ];

  unsafeZones.forEach(zone => {
    const distance = calculateDistance(
      locationData.latitude,
      locationData.longitude,
      zone.lat,
      zone.lng
    );

    if (distance <= zone.radius) {
      io.to(`user-${locationData.userId}`).emit('geofence-alert', {
        message: `Warning: You are entering ${zone.name}`,
        zone: zone.name,
        distance: Math.round(distance)
      });
    }
  });
}

// Distance helper
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Save emergency alert
async function saveEmergencyAlert(alertData) {
  try {
    const Emergency = require('./models/Emergency');
    const emergency = new Emergency({
      userId: alertData.userId,
      location: {
        type: 'Point',
        coordinates: [alertData.longitude, alertData.latitude]
      },
      message: alertData.message || 'SOS Alert',
      status: 'active',
      timestamp: new Date()
    });
    await emergency.save();
  } catch (error) {
    console.error('Error saving emergency alert:', error);
  }
}

// ====================================================
// Auth middleware
// ====================================================
function verifyUser(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.redirect('/login');

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    req.user = payload;
    next();
  } catch (err) {
    console.error("JWT verification failed:", err.message);
    return res.redirect('/login');
  }
}

function verifyAdmin(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.redirect('/admin/login');

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    if (payload.role !== 'admin') return res.redirect('/admin/login');
    req.user = payload;
    next();
  } catch (e) {
    return res.redirect('/admin/login');
  }
}

function verifyPolice(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.redirect('/police/login');

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    if (payload.role !== 'police') return res.redirect('/police/login');
    req.police = payload;
    next();
  } catch (e) {
    return res.redirect('/police/login');
  }
}

// ====================================================
// Routes
// ====================================================
app.use('/api/auth', (req, res, next) => {
  req.issueAuthToken = issueAuthToken;
  next();
}, authRoutes);

app.use('/api/user', userRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/guide', guideRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/police', policeRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'Smart Travel & Tourist Safety Ecosystem',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Main routes
app.get('/', (req, res) => {
  res.render('index', { title: 'STTSE - Smart Travel & Tourist Safety Ecosystem', page: 'home' });
});

// Test route for debugging
app.get('/test-route', (req, res) => {
  res.json({ message: 'Server is working!', timestamp: new Date().toISOString() });
});

// Police test route
app.get('/police/test', (req, res) => {
  res.json({ message: 'Police routes are working!', timestamp: new Date().toISOString() });
});

// Test police login route
app.get('/test-police-login', (req, res) => {
  res.json({ 
    message: 'Police login route test', 
    timestamp: new Date().toISOString(),
    route: '/police/login',
    status: 'available'
  });
});

// Simple police login test (no template)
app.get('/police-login-test', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Police Login Test</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .success { color: green; }
            .info { color: blue; }
        </style>
    </head>
    <body>
        <h1 class="success">✅ Police Login Route is Working!</h1>
        <p class="info">This confirms that the /police/login route is accessible.</p>
        <p>Timestamp: ${new Date().toISOString()}</p>
        <a href="/police/login">Go to Police Login</a>
    </body>
    </html>
  `);
});

app.get('/tourist', verifyUser, async (req, res) => {
  try {
    // Check if this is a V2 tourist (blockchain-based)
    if (req.user.isV2Tourist) {
      // For V2 tourists, create a mock user object from the JWT payload
      const mockUser = {
        _id: req.user.userId,
        email: req.user.email,
        profile: {
          firstName: req.user.touristIdHash ? req.user.touristIdHash.split('_')[1]?.substring(0, 8) || 'Tourist' : 'Tourist',
          lastName: 'Blockchain'
        },
        digitalId: req.user.touristIdHash,
        role: 'tourist',
        isV2Tourist: true
      };

      res.render('tourist/dashboard', {
        title: 'Tourist Dashboard - STTSE',
        page: 'tourist',
        user: mockUser
      });
      return;
    }

    // For regular users, fetch from database
    const User = require('./models/User');
    const fullUser = await User.findById(req.user.userId).lean();
    res.render('tourist/dashboard', {
      title: 'Tourist Dashboard - STTSE',
      page: 'tourist',
      user: fullUser || { profile: { firstName: 'Tourist', lastName: '' }, digitalId: '' }
    });
  } catch (e) {
    console.error('Error loading tourist dashboard:', e.message);
    res.render('tourist/dashboard', {
      title: 'Tourist Dashboard - STTSE',
      page: 'tourist',
      user: { profile: { firstName: 'Tourist', lastName: '' }, digitalId: '' }
    });
  }
});

app.get('/guide', (req, res) => {
  res.render('guide/dashboard', { title: 'Guide Dashboard - STTSE', page: 'guide' });
});

// Admin login routes
app.get('/admin/login', (req, res) => {
  res.render('admin/login', { title: 'Admin Login - STTSE', page: 'admin' });
});

app.post('/admin/login', (req, res) => {
  const { walletId, password } = req.body;
  const ADMIN_WALLET = process.env.ADMIN_WALLET || '';
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin@123';

  const isPasswordOk = password === ADMIN_PASSWORD;
  const isWalletOk = !ADMIN_WALLET || !walletId || walletId.toLowerCase() === ADMIN_WALLET.toLowerCase();

  if (isPasswordOk && isWalletOk) {
    issueAuthToken(res, { userId: 'static-admin', role: 'admin', walletId: walletId || ADMIN_WALLET || 'admin' });
    return res.redirect('/admin');
  }
  return res.status(401).render('admin/login', {
    title: 'Admin Login - STTSE',
    page: 'admin',
    error: 'Invalid wallet or password'
  });
});

app.post('/admin/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/');
});

app.get('/admin', verifyAdmin, (req, res) => {
  res.render('admin/dashboard', { title: 'Admin Dashboard - STTSE', page: 'admin' });
});

// Admin UI: Register Tourist page (integrated)
app.get('/admin/register-tourist', verifyAdmin, (req, res) => {
  res.render('admin/register-tourist', { title: 'Register Tourist - STTSE', page: 'admin' });
});

app.get('/register', (req, res) => {
  res.render('auth/register', { title: 'Register - STTSE', page: 'register' });
});

app.get('/login', (req, res) => {
  res.render('auth/login', { title: 'Login - STTSE', page: 'login' });
});

// Accessibility Demo page (public access)
app.get('/accessibility-demo', (req, res) => {
  console.log('Accessibility demo route accessed');
  try {
    res.render('accessibility-demo', { 
      title: 'Accessibility Emergency Demo - STTSE', 
      page: 'accessibility-demo' 
    });
  } catch (error) {
    console.error('Error rendering accessibility-demo:', error);
    // Fallback to static HTML file
    res.sendFile(path.join(__dirname, 'public', 'accessibility-demo.html'));
  }
});

// Police routes
app.get('/police/login', (req, res) => {
  console.log('🔍 Police login route accessed');
  console.log('Request URL:', req.url);
  console.log('Request method:', req.method);
  
  try {
    console.log('📄 Attempting to render police/login template...');
    res.render('police/login', { 
      title: 'Police Login - STTSE', 
      page: 'police-login' 
    });
    console.log('✅ Police login template rendered successfully');
  } catch (error) {
    console.error('❌ Error rendering police login:', error);
    console.log('🔄 Falling back to static HTML file...');
    // Fallback to static HTML file
    res.sendFile(path.join(__dirname, 'public', 'police-login.html'));
  }
});

app.get('/police/dashboard', verifyPolice, (req, res) => {
  res.render('police/dashboard', { 
    title: 'Police Dashboard - STTSE', 
    page: 'police-dashboard',
    user: req.police
  });
});

// Emergency Contacts page
app.get('/emergency-contacts', verifyUser, (req, res) => {
  res.render('emergency-contacts', { 
    title: 'Emergency Contacts - STTSE', 
    page: 'emergency-contacts' 
  });
});

// Fallback accessibility demo route (static file)
app.get('/accessibility-demo-static', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'accessibility-demo.html'));
});

// Fallback police login route (static file)
app.get('/police-login-static', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'police-login.html'));
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 STTSE Server running on port ${PORT}`);
  console.log(`Visit: http://localhost:${PORT}`);
});

module.exports = { app, io, issueAuthToken };
