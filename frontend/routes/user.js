const express = require('express');
const { authenticateToken } = require('./auth');
const User = require('../models/User');
const Trip = require('../models/Trip');
const router = express.Router();

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const updates = req.body;
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update profile fields
    if (updates.profile) {
      Object.assign(user.profile, updates.profile);
    }
    
    if (updates.emergencyContacts) {
      user.emergencyContacts = updates.emergencyContacts;
    }

    if (updates.preferences) {
      Object.assign(user.preferences, updates.preferences);
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: user
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Update location
router.post('/location', authenticateToken, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.currentLocation = {
      type: 'Point',
      coordinates: [longitude, latitude],
      timestamp: new Date()
    };

    await user.save();

    res.json({
      success: true,
      message: 'Location updated successfully',
      location: user.currentLocation
    });

  } catch (error) {
    console.error('Location update error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get user trips
router.get('/trips', authenticateToken, async (req, res) => {
  try {
    const trips = await Trip.find({ userId: req.user.userId })
      .populate('guides.guideId', 'profile digitalId')
      .sort({ startDate: -1 });

    res.json({
      success: true,
      trips
    });

  } catch (error) {
    console.error('Get trips error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Create new trip
router.post('/trips', authenticateToken, async (req, res) => {
  try {
    const tripData = {
      ...req.body,
      userId: req.user.userId
    };

    const trip = new Trip(tripData);
    await trip.save();

    res.status(201).json({
      success: true,
      message: 'Trip created successfully',
      trip
    });

  } catch (error) {
    console.error('Create trip error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get nearby users (for emergency situations)
router.get('/nearby', authenticateToken, async (req, res) => {
  try {
    const { latitude, longitude, radius = 1000 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'Latitude and longitude required' });
    }

    const nearbyUsers = await User.find({
      currentLocation: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(radius)
        }
      },
      _id: { $ne: req.user.userId },
      isActive: true
    }).select('profile.firstName profile.lastName digitalId currentLocation');

    res.json({
      success: true,
      nearbyUsers
    });

  } catch (error) {
    console.error('Get nearby users error:', error);
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;