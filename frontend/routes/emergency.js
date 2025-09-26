const express = require('express');
const { authenticateToken } = require('./auth');
const Emergency = require('../models/Emergency');
const User = require('../models/User');
const router = express.Router();

// Create emergency alert
router.post('/alert', authenticateToken, async (req, res) => {
  try {
    const {
      latitude,
      longitude,
      alertType,
      message,
      severity,
      voiceActivated,
      voiceTranscript,
      accessibilityMode,
      userDisabilities,
      emergencyContacts
    } = req.body;

    const emergency = new Emergency({
      userId: req.user.userId,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude]
      },
      alertType: alertType || 'sos',
      message: message || 'Emergency Alert',
      severity: severity || 'high',
      additionalData: {
        voiceActivated: voiceActivated || false,
        voiceTranscript: voiceTranscript || '',
        accessibilityMode: accessibilityMode || false,
        userDisabilities: userDisabilities || [],
        emergencyContacts: emergencyContacts || []
      }
    });

    await emergency.save();

    // Get user for notification
    const user = await User.findById(req.user.userId)
      .select('profile.firstName profile.lastName digitalId emergencyContacts');

    // Simulate sending notifications to emergency contacts
    const notificationPromises = user.emergencyContacts.map(async (contact) => {
      // In a real application, you would send actual SMS/email notifications
      console.log(`Emergency notification sent to ${contact.name} (${contact.phone})`);
      
      return {
        contactId: contact._id,
        method: 'sms',
        status: 'sent',
        timestamp: new Date()
      };
    });

    const notifications = await Promise.all(notificationPromises);
    emergency.notifiedContacts = notifications;
    await emergency.save();

    res.status(201).json({
      success: true,
      message: 'Emergency alert created successfully',
      emergency: {
        id: emergency._id,
        alertType: emergency.alertType,
        severity: emergency.severity,
        status: emergency.status,
        timestamp: emergency.createdAt
      },
      notificationsSent: notifications.length
    });

  } catch (error) {
    console.error('Emergency alert error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get user's emergency history
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const emergencies = await Emergency.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      success: true,
      emergencies
    });

  } catch (error) {
    console.error('Get emergency history error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Update emergency status (for authorities)
router.put('/alert/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status, resolution } = req.body;
    const emergencyId = req.params.id;

    const emergency = await Emergency.findById(emergencyId);
    if (!emergency) {
      return res.status(404).json({ error: 'Emergency alert not found' });
    }

    emergency.status = status;
    emergency.respondedBy = req.user.userId;
    
    if (status === 'acknowledged') {
      emergency.responseTime = new Date();
    }

    if (status === 'resolved' && resolution) {
      emergency.resolution = {
        description: resolution,
        resolvedAt: new Date(),
        resolvedBy: req.user.userId
      };
    }

    await emergency.save();

    res.json({
      success: true,
      message: 'Emergency status updated successfully',
      emergency
    });

  } catch (error) {
    console.error('Update emergency status error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get active emergencies (for admin dashboard)
router.get('/active', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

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
    console.error('Get active emergencies error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Voice emergency alert
router.post('/voice-alert', authenticateToken, async (req, res) => {
  try {
    const {
      latitude,
      longitude,
      alertType,
      voiceTranscript,
      userDisabilities,
      emergencyContacts
    } = req.body;

    const emergency = new Emergency({
      userId: req.user.userId,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude]
      },
      alertType: alertType || 'sos',
      message: `Voice Emergency: ${voiceTranscript}`,
      severity: 'high',
      additionalData: {
        voiceActivated: true,
        voiceTranscript: voiceTranscript,
        accessibilityMode: true,
        userDisabilities: userDisabilities || [],
        emergencyContacts: emergencyContacts || []
      }
    });

    await emergency.save();

    // Enhanced notification for voice emergencies
    const user = await User.findById(req.user.userId)
      .select('profile.firstName profile.lastName digitalId emergencyContacts');

    // Send voice-specific notifications
    const notificationPromises = user.emergencyContacts.map(async (contact) => {
      console.log(`VOICE EMERGENCY: Notifying ${contact.name} (${contact.phone}) - Voice Command: "${voiceTranscript}"`);
      
      return {
        contactId: contact._id,
        method: 'sms',
        status: 'sent',
        timestamp: new Date(),
        voiceEmergency: true,
        transcript: voiceTranscript
      };
    });

    const notifications = await Promise.all(notificationPromises);
    emergency.notifiedContacts = notifications;
    await emergency.save();

    res.status(201).json({
      success: true,
      message: 'Voice emergency alert created successfully',
      emergency: {
        id: emergency._id,
        alertType: emergency.alertType,
        severity: emergency.severity,
        status: emergency.status,
        timestamp: emergency.createdAt,
        voiceActivated: true
      },
      notificationsSent: notifications.length
    });

  } catch (error) {
    console.error('Voice emergency alert error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get accessibility settings for user
router.get('/accessibility-settings', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .select('accessibilitySettings emergencyContacts');

    res.json({
      success: true,
      settings: user.accessibilitySettings || {
        highContrast: false,
        largeText: false,
        voiceEnabled: true,
        autoSpeak: true,
        gestureControls: true
      },
      emergencyContacts: user.emergencyContacts || []
    });

  } catch (error) {
    console.error('Get accessibility settings error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Update accessibility settings
router.put('/accessibility-settings', authenticateToken, async (req, res) => {
  try {
    const {
      highContrast,
      largeText,
      voiceEnabled,
      autoSpeak,
      gestureControls,
      emergencyContacts
    } = req.body;

    const user = await User.findById(req.user.userId);
    
    user.accessibilitySettings = {
      highContrast: highContrast || false,
      largeText: largeText || false,
      voiceEnabled: voiceEnabled !== false,
      autoSpeak: autoSpeak !== false,
      gestureControls: gestureControls !== false
    };

    if (emergencyContacts) {
      user.emergencyContacts = emergencyContacts;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Accessibility settings updated successfully',
      settings: user.accessibilitySettings
    });

  } catch (error) {
    console.error('Update accessibility settings error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get emergency contacts
router.get('/contacts', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .select('emergencyContacts');

    res.json({
      success: true,
      contacts: user.emergencyContacts || []
    });

  } catch (error) {
    console.error('Get emergency contacts error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Add emergency contact
router.post('/contacts', authenticateToken, async (req, res) => {
  try {
    const { name, phone, relationship, priority } = req.body;

    const user = await User.findById(req.user.userId);
    
    if (!user.emergencyContacts) {
      user.emergencyContacts = [];
    }

    user.emergencyContacts.push({
      name,
      phone,
      relationship: relationship || 'Emergency Contact',
      priority: priority || 1
    });

    await user.save();

    res.json({
      success: true,
      message: 'Emergency contact added successfully',
      contact: {
        name,
        phone,
        relationship,
        priority
      }
    });

  } catch (error) {
    console.error('Add emergency contact error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Test voice recognition
router.post('/test-voice', authenticateToken, async (req, res) => {
  try {
    const { testCommand } = req.body;
    
    // Simulate voice command processing
    const response = {
      success: true,
      message: 'Voice recognition test successful',
      command: testCommand,
      timestamp: new Date().toISOString()
    };

    res.json(response);

  } catch (error) {
    console.error('Voice test error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Update emergency contact
router.put('/contacts/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, relationship, priority, email } = req.body;

    const user = await User.findById(req.user.userId);
    
    if (!user.emergencyContacts) {
      user.emergencyContacts = [];
    }

    const contactIndex = user.emergencyContacts.findIndex(contact => contact._id.toString() === id);
    
    if (contactIndex === -1) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    user.emergencyContacts[contactIndex] = {
      ...user.emergencyContacts[contactIndex],
      name,
      phone,
      relationship: relationship || 'Emergency Contact',
      priority: priority || 1,
      email: email || ''
    };

    await user.save();

    res.json({
      success: true,
      message: 'Emergency contact updated successfully',
      contact: user.emergencyContacts[contactIndex]
    });

  } catch (error) {
    console.error('Update emergency contact error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Delete emergency contact
router.delete('/contacts/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(req.user.userId);
    
    if (!user.emergencyContacts) {
      return res.status(404).json({ error: 'No contacts found' });
    }

    const contactIndex = user.emergencyContacts.findIndex(contact => contact._id.toString() === id);
    
    if (contactIndex === -1) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    user.emergencyContacts.splice(contactIndex, 1);
    await user.save();

    res.json({
      success: true,
      message: 'Emergency contact deleted successfully'
    });

  } catch (error) {
    console.error('Delete emergency contact error:', error);
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;