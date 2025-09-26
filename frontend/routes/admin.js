const express = require('express');
const { authenticateToken } = require('./auth');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('../models/User');
const Emergency = require('../models/Emergency');
const Trip = require('../models/Trip');
const Guide = require('../models/Guide');
const router = express.Router();

// Middleware to check admin role
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// Allow admin API to authenticate via cookie token (set by /admin/login)
const authenticateAdminApi = (req, res, next) => {
  // Prefer Authorization header if present
  const authHeader = req.headers['authorization'];
  const bearerToken = authHeader && authHeader.split(' ')[1];
  const cookieToken = req.cookies && req.cookies.token;

  const token = bearerToken || cookieToken;
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    req.user = payload;
    next();
  } catch (e) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// Blockchain/KYC integrated registration endpoint (proxies to Backend V2)
router.post('/register-tourist', authenticateAdminApi, requireAdmin, async (req, res) => {
  try {
    const BACKEND_BASE = process.env.BACKEND_BASE || 'http://localhost:5000';
    console.log('🔗 Connecting to Backend API at:', BACKEND_BASE);
    // Map incoming admin form to backend expected payload
    const body = req.body || {};
    const payload = {
      name: `${body.firstName || ''} ${body.lastName || ''}`.trim(),
      nationality: body.country || body.nationality || '',
      passportNumber: body.kycId || body.passportNumber || '',
      arrivalDate: body.arrivalDate || '',
      departureDate: body.departureDate || '',
      emergencyContact: body.emergencyContact || '',
      aadhaarNumber: body.aadhaarNumber || '',
      phoneNumber: body.phone || body.phoneNumber || '',
      email: body.email || '',
      address: body.address || '',
      purposeOfVisit: body.purposeOfVisit || '',
      accommodationDetails: body.accommodationDetails || '',
      documentType: body.documentType || 'passport'
      // Note: wallet field is not needed as backend generates a new wallet automatically
    };

    // Check if KYC was already verified in the frontend
    if (body.kycVerified && body.kycData) {
      console.log('✅ KYC already verified in frontend for:', body.kycData.full_name);
    } else {
      // First verify KYC document if not already verified
      const KYC_BASE = process.env.KYC_VERIFIER_BASE || 'http://localhost:3001';
      console.log('🔐 Verifying KYC document with:', KYC_BASE);

      try {
        const kycResponse = await axios.post(`${KYC_BASE}/api/verify`, {
          document_number: payload.passportNumber || payload.aadhaarNumber,
          document_type: payload.documentType || 'passport'
        }, { timeout: 10000 });

        if (!kycResponse.data.success || !kycResponse.data.verified) {
          return res.status(400).json({
            success: false,
            error: 'KYC verification failed',
            details: kycResponse.data.message || 'Document not found in KYC database'
          });
        }

        console.log('✅ KYC verification successful for:', kycResponse.data.data.full_name);
      } catch (kycError) {
        console.error('❌ KYC verification error:', kycError?.response?.data || kycError.message);
        return res.status(400).json({
          success: false,
          error: 'KYC verification service unavailable',
          details: kycError?.response?.data || kycError.message
        });
      }
    }

    // Proceed with blockchain registration (without OTP generation)
    const response = await axios.post(`${BACKEND_BASE}/api/v2/register`, payload, { timeout: 20000 });

    // Remove OTP from response as it should be generated during login
    const responseData = response.data;
    if (responseData.data && responseData.data.otp) {
      delete responseData.data.otp;
    }
    if (responseData.otp) {
      delete responseData.otp;
    }

    return res.status(200).json(responseData);
  } catch (error) {
    console.error('Register tourist proxy error:', error?.response?.data || error.message);
    const status = error?.response?.status || 500;
    return res.status(status).json({
      error: 'Failed to register tourist',
      details: error?.response?.data || error.message
    });
  }
});

// Generate OTP for a tourist (admin action) via Backend V2
router.post('/tourist/:touristIdHash/otp', authenticateAdminApi, requireAdmin, async (req, res) => {
  try {
    const BACKEND_BASE = process.env.BACKEND_BASE || 'http://localhost:5000';
    const { touristIdHash } = req.params;
    const response = await axios.post(`${BACKEND_BASE}/api/v2/tourist/${encodeURIComponent(touristIdHash)}/otp`, {}, { timeout: 15000 });
    return res.status(200).json(response.data);
  } catch (error) {
    console.error('Generate OTP proxy error:', error?.response?.data || error.message);
    const status = error?.response?.status || 500;
    return res.status(status).json({
      error: 'Failed to generate OTP',
      details: error?.response?.data || error.message
    });
  }
});

// Get dashboard statistics
router.get('/stats', authenticateAdminApi, requireAdmin, async (req, res) => {
  try {
    const stats = await Promise.all([
      User.countDocuments({ role: 'tourist', isActive: true }),
      User.countDocuments({ role: 'guide', isActive: true }),
      Emergency.countDocuments({ status: 'active' }),
      Trip.countDocuments({ status: 'active' }),
      User.countDocuments({ isActive: true, currentLocation: { $exists: true } })
    ]);

    const [totalTourists, totalGuides, activeEmergencies, activeTrips, usersOnline] = stats;

    res.json({
      success: true,
      stats: {
        totalTourists,
        totalGuides,
        activeEmergencies,
        activeTrips,
        usersOnline,
        totalUsers: totalTourists + totalGuides
      }
    });

  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get all active users with locations
router.get('/users/active', authenticateAdminApi, requireAdmin, async (req, res) => {
  try {
    const activeUsers = await User.find({
      isActive: true,
      currentLocation: { $exists: true }
    }).select('profile digitalId role currentLocation createdAt');

    res.json({
      success: true,
      users: activeUsers
    });

  } catch (error) {
    console.error('Get active users error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get emergency heatmap data
router.get('/emergencies/heatmap', authenticateAdminApi, requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let query = {};
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const emergencies = await Emergency.find(query)
      .select('location alertType severity createdAt')
      .sort({ createdAt: -1 });

    const heatmapData = emergencies.map(emergency => ({
      lat: emergency.location.coordinates[1],
      lng: emergency.location.coordinates[0],
      intensity: emergency.severity === 'critical' ? 4 :
        emergency.severity === 'high' ? 3 :
          emergency.severity === 'medium' ? 2 : 1,
      type: emergency.alertType,
      date: emergency.createdAt
    }));

    res.json({
      success: true,
      heatmapData,
      total: emergencies.length
    });

  } catch (error) {
    console.error('Get heatmap data error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get unsafe zones
router.get('/zones/unsafe', authenticateAdminApi, requireAdmin, async (req, res) => {
  try {
    // This would typically come from a database, but for demo purposes:
    const unsafeZones = [
      {
        id: 1,
        name: "Construction Zone - Connaught Place",
        center: { lat: 28.6129, lng: 77.2295 },
        radius: 500,
        severity: "medium",
        reason: "Ongoing construction work",
        reportedAt: new Date('2024-01-15'),
        isActive: true
      },
      {
        id: 2,
        name: "High Crime Area - Paharganj",
        center: { lat: 28.6139, lng: 77.2090 },
        radius: 300,
        severity: "high",
        reason: "Recent theft incidents reported",
        reportedAt: new Date('2024-01-20'),
        isActive: true
      },
      {
        id: 3,
        name: "Flood Risk Zone - Yamuna Bank",
        center: { lat: 28.6562, lng: 77.2410 },
        radius: 1000,
        severity: "critical",
        reason: "Seasonal flooding area",
        reportedAt: new Date('2024-01-10'),
        isActive: true
      }
    ];

    res.json({
      success: true,
      unsafeZones: unsafeZones.filter(zone => zone.isActive)
    });

  } catch (error) {
    console.error('Get unsafe zones error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get recent activities
router.get('/activities/recent', authenticateAdminApi, requireAdmin, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;

    const [recentEmergencies, recentUsers, recentTrips] = await Promise.all([
      Emergency.find()
        .populate('userId', 'profile.firstName profile.lastName digitalId')
        .sort({ createdAt: -1 })
        .limit(limit),

      User.find({ isActive: true })
        .select('profile digitalId role createdAt')
        .sort({ createdAt: -1 })
        .limit(limit),

      Trip.find()
        .populate('userId', 'profile.firstName profile.lastName digitalId')
        .sort({ createdAt: -1 })
        .limit(limit)
    ]);

    const activities = [];

    // Format recent emergencies
    recentEmergencies.forEach(emergency => {
      activities.push({
        type: 'emergency',
        title: `${emergency.alertType.toUpperCase()} Alert`,
        description: `${emergency.userId?.profile?.firstName || 'Unknown'} sent an emergency alert`,
        severity: emergency.severity,
        timestamp: emergency.createdAt,
        location: emergency.location,
        user: emergency.userId
      });
    });

    // Format recent user registrations
    recentUsers.forEach(user => {
      activities.push({
        type: 'user_registration',
        title: 'New User Registration',
        description: `${user.profile?.firstName || 'Unknown'} registered as ${user.role}`,
        severity: 'low',
        timestamp: user.createdAt,
        user: user
      });
    });

    // Format recent trips
    recentTrips.forEach(trip => {
      activities.push({
        type: 'trip',
        title: 'New Trip Planned',
        description: `${trip.userId?.profile?.firstName || 'Unknown'} planned a trip to ${trip.destination?.name || 'Unknown'}`,
        severity: 'low',
        timestamp: trip.createdAt,
        user: trip.userId
      });
    });

    // Sort all activities by timestamp
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
      success: true,
      activities: activities.slice(0, limit)
    });

  } catch (error) {
    console.error('Get recent activities error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Mirror of emergency "active" endpoint under admin namespace to satisfy dashboard
router.get('/emergencies/active', authenticateAdminApi, requireAdmin, async (req, res) => {
  try {
    const activeEmergencies = await Emergency.find({
      status: { $in: ['active', 'acknowledged'] }
    })
      .populate('userId', 'profile.firstName profile.lastName digitalId phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      emergencies: activeEmergencies
    });
  } catch (error) {
    console.error('Get active emergencies (admin) error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Analytics summary for KPI cards
router.get('/analytics/summary', authenticateAdminApi, requireAdmin, async (req, res) => {
  try {
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [
      touristsActive,
      guidesOnline,
      incidents24h,
      activeEmergencies
    ] = await Promise.all([
      User.countDocuments({ role: 'tourist', isActive: true }),
      User.countDocuments({ role: 'guide', isActive: true }),
      Emergency.countDocuments({ createdAt: { $gte: since24h } }),
      Emergency.countDocuments({ status: 'active' })
    ]);

    // Placeholder response rate until response workflow exists
    const responseRate = 98.5;

    res.json({
      success: true,
      summary: {
        touristsActive,
        guidesOnline,
        incidents24h,
        activeEmergencies,
        responseRate
      }
    });
  } catch (error) {
    console.error('Get analytics summary error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Analytics time-series for charts (last 7 days)
router.get('/analytics/timeseries', authenticateAdminApi, requireAdmin, async (req, res) => {
  try {
    const days = 7;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (days - 1));

    // Emergencies per day
    const emergenciesAgg = await Emergency.aggregate([
      { $match: { createdAt: { $gte: start } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Users active snapshot per day (fallback to registrations if no telemetry)
    const usersAgg = await User.aggregate([
      { $match: { createdAt: { $gte: start } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const labels = [];
    const incidentsByDay = [];
    const touristsByDay = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      labels.push(key);
      incidentsByDay.push(emergenciesAgg.find(x => x._id === key)?.count || 0);
      touristsByDay.push(usersAgg.find(x => x._id === key)?.count || 0);
    }

    // Response rate dummy series
    const responseRateByDay = labels.map(() => 95 + Math.round(Math.random() * 5));

    res.json({
      success: true,
      labels,
      incidentsByDay,
      touristsByDay,
      responseRateByDay
    });
  } catch (error) {
    console.error('Get analytics timeseries error:', error);
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;