const express = require('express');
const { authenticateToken } = require('./auth');
const Guide = require('../models/Guide');
const User = require('../models/User');
const router = express.Router();

// Get all guides
router.get('/', async (req, res) => {
  try {
    const { city, specialization, maxPrice, language } = req.query;
    
    let query = { isActive: true, 'verification.identityVerified': true };
    
    if (city) {
      query['serviceAreas.city'] = new RegExp(city, 'i');
    }
    
    if (specialization) {
      query.specializations = specialization;
    }
    
    if (maxPrice) {
      query['pricing.hourlyRate'] = { $lte: parseFloat(maxPrice) };
    }
    
    if (language) {
      query['languages.language'] = new RegExp(language, 'i');
    }

    const guides = await Guide.find(query)
      .populate('userId', 'profile.firstName profile.lastName profile.profilePicture digitalId')
      .sort({ 'ratings.average': -1 })
      .limit(20);

    res.json({
      success: true,
      guides
    });

  } catch (error) {
    console.error('Get guides error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get guide by ID
router.get('/:id', async (req, res) => {
  try {
    const guide = await Guide.findById(req.params.id)
      .populate('userId', 'profile digitalId')
      .populate('reviews.userId', 'profile.firstName profile.lastName');

    if (!guide) {
      return res.status(404).json({ error: 'Guide not found' });
    }

    res.json({
      success: true,
      guide
    });

  } catch (error) {
    console.error('Get guide error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Create guide profile
router.post('/profile', authenticateToken, async (req, res) => {
  try {
    // Check if user is already a guide
    const existingGuide = await Guide.findOne({ userId: req.user.userId });
    if (existingGuide) {
      return res.status(400).json({ error: 'Guide profile already exists' });
    }

    const guideData = {
      ...req.body,
      userId: req.user.userId
    };

    const guide = new Guide(guideData);
    await guide.save();

    // Update user role to guide
    await User.findByIdAndUpdate(req.user.userId, { role: 'guide' });

    res.status(201).json({
      success: true,
      message: 'Guide profile created successfully',
      guide
    });

  } catch (error) {
    console.error('Create guide profile error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Book a guide
router.post('/:id/book', authenticateToken, async (req, res) => {
  try {
    const { date, duration, message } = req.body;
    const guideId = req.params.id;

    const guide = await Guide.findById(guideId);
    if (!guide) {
      return res.status(404).json({ error: 'Guide not found' });
    }

    // Create booking record (simplified)
    const booking = {
      touristId: req.user.userId,
      guideId: guide.userId,
      date: new Date(date),
      duration: parseInt(duration),
      message: message || '',
      status: 'requested',
      createdAt: new Date()
    };

    // In a real application, you would save this to a Bookings collection
    console.log('New booking request:', booking);

    // Update guide statistics
    guide.statistics.totalBookings += 1;
    await guide.save();

    res.status(201).json({
      success: true,
      message: 'Guide booking request sent successfully',
      booking: {
        id: Date.now(), // Temporary ID
        status: 'requested',
        guide: {
          name: guide.userId ? 'Guide Name' : 'Unknown',
          specializations: guide.specializations
        }
      }
    });

  } catch (error) {
    console.error('Book guide error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Add review for a guide
router.post('/:id/review', authenticateToken, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const guideId = req.params.id;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const guide = await Guide.findById(guideId);
    if (!guide) {
      return res.status(404).json({ error: 'Guide not found' });
    }

    // Add review
    const review = {
      userId: req.user.userId,
      rating: parseInt(rating),
      comment: comment || '',
      date: new Date()
    };

    guide.reviews.push(review);

    // Update ratings
    const totalRatings = guide.reviews.length;
    const totalScore = guide.reviews.reduce((sum, r) => sum + r.rating, 0);
    guide.ratings.average = totalScore / totalRatings;
    guide.ratings.count = totalRatings;

    // Update breakdown
    guide.ratings.breakdown[rating === 1 ? 'one' : 
                           rating === 2 ? 'two' :
                           rating === 3 ? 'three' :
                           rating === 4 ? 'four' : 'five'] += 1;

    await guide.save();

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      review,
      newRating: guide.ratings.average
    });

  } catch (error) {
    console.error('Add review error:', error);
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;