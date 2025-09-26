const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

// =============================
// REGISTER
// =============================
// Tourist self-registration disabled; keep for guides/admin only if needed
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone, role, emergencyContacts } = req.body;

    if (!role || role === 'tourist') {
      return res.status(403).json({ error: 'Tourist self-registration is disabled. Admin must register tourists.' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'User already exists with this email' });

    const user = new User({
      email,
      password,
      profile: { firstName, lastName, phone },
      role: role || 'tourist',
      emergencyContacts: emergencyContacts || []
    });

    await user.save();

    // Issue token + cookie
    const token = req.issueAuthToken(res, { userId: user._id, role: user.role, email: user.email });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: { id: user._id, email: user.email, fullName: user.fullName, role: user.role, digitalId: user.digitalId },
      token
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(400).json({ error: 'Registration failed' });
  }
});

// =============================
// LOGIN
// =============================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.password) return res.status(401).json({ error: 'Invalid email or password' });

    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) return res.status(401).json({ error: 'Invalid email or password' });

    // Issue token + cookie
    const token = req.issueAuthToken(res, { userId: user._id, role: user.role, email: user.email });

    res.json({
      success: true,
      message: 'Login successful',
      user: { id: user._id, email: user.email, fullName: user.fullName, role: user.role, digitalId: user.digitalId },
      token
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(400).json({ error: 'Login failed' });
  }
});

// =============================
// V2 TOURIST AUTHENTICATION
// =============================
router.post('/v2-tourist-auth', async (req, res) => {
  try {
    const { touristIdHash, otp } = req.body;

    if (!touristIdHash || !otp) {
      return res.status(400).json({ error: 'Tourist ID hash and OTP required' });
    }

    // Verify with V2 backend
    const axios = require('axios');
    const v2Response = await axios.post('http://localhost:5000/api/v2/login', {
      touristIdHash,
      otp
    });

    if (!v2Response.data.success) {
      return res.status(401).json({ error: 'Invalid tourist credentials' });
    }

    const touristData = v2Response.data.data;

    // Create a temporary user session for frontend system
    const tempUserId = `tourist_${touristIdHash}`;

    // Issue token + cookie for frontend system
    const token = req.issueAuthToken(res, {
      userId: tempUserId,
      role: 'tourist',
      email: touristData.email || 'tourist@blockchain.local',
      touristIdHash: touristIdHash,
      isV2Tourist: true
    });

    res.json({
      success: true,
      message: 'V2 Tourist authenticated successfully',
      user: {
        id: tempUserId,
        email: touristData.email || 'tourist@blockchain.local',
        fullName: touristData.name,
        role: 'tourist',
        digitalId: touristIdHash,
        isV2Tourist: true
      },
      token
    });

  } catch (error) {
    console.error('V2 Tourist auth error:', error);
    if (error.response && error.response.status === 401) {
      return res.status(401).json({ error: 'Invalid tourist credentials' });
    }
    res.status(400).json({ error: 'V2 Tourist authentication failed' });
  }
});

// =============================
// TOKEN AUTH MIDDLEWARE
// =============================
const authenticateToken = (req, res, next) => {
  const token = req.cookies.token || (req.headers['authorization'] && req.headers['authorization'].split(' ')[1]);
  if (!token) return res.status(401).json({ error: 'Access token required' });

  jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret', (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user;
    next();
  });
};

// =============================
// GET CURRENT USER
// =============================
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({ success: true, user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(400).json({ error: 'Failed to fetch user' });
  }
});

module.exports = { router, authenticateToken };
