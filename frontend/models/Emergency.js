const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true,
      index: '2dsphere'
    }
  },
  alertType: {
    type: String,
    enum: ['sos', 'medical', 'police', 'fire', 'geofence', 'panic'],
    default: 'sos'
  },
  message: {
    type: String,
    default: 'Emergency Alert'
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'high'
  },
  status: {
    type: String,
    enum: ['active', 'acknowledged', 'resolved', 'false_alarm'],
    default: 'active'
  },
  respondedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  responseTime: Date,
  resolution: {
    description: String,
    resolvedAt: Date,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  notifiedContacts: [{
    contactId: String,
    method: {
      type: String,
      enum: ['sms', 'email', 'call', 'push']
    },
    status: {
      type: String,
      enum: ['sent', 'delivered', 'failed']
    },
    timestamp: Date
  }],
  additionalData: {
    deviceInfo: String,
    batteryLevel: Number,
    networkStatus: String,
    photos: [String],
    audioRecording: String,
    voiceActivated: Boolean,
    voiceTranscript: String,
    accessibilityMode: Boolean,
    userDisabilities: [String],
    emergencyContacts: [{
      name: String,
      phone: String,
      relationship: String,
      priority: Number
    }]
  }
}, {
  timestamps: true
});

// Index for geospatial queries
emergencySchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Emergency', emergencySchema);