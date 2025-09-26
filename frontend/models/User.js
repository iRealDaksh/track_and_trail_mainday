const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  userId: { type: String },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  profile: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: { type: String, required: true },
    dateOfBirth: Date,
    nationality: String,
    idNumber: String,
    idType: {
      type: String,
      enum: ['passport', 'national_id', 'drivers_license']
    },
    profilePicture: String
  },
  role: {
    type: String,
    enum: ['tourist', 'guide', 'admin'],
    default: 'tourist'
  },
  digitalId: {
    type: String,
    unique: true,
    sparse: true
  },
  emergencyContacts: [{
    name: String,
    phone: String,
    relationship: String,
    email: String,
    priority: { type: Number, default: 1 }
  }],
  currentLocation: {
    type: {
      type: String,
      enum: ['Point']
    },
    coordinates: [Number], // [longitude, latitude]
    timestamp: Date
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  preferences: {
    notifications: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: true },
      push: { type: Boolean, default: true }
    },
    language: {
      type: String,
      default: 'en'
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'dark'
    }
  },
  accessibilitySettings: {
    highContrast: { type: Boolean, default: false },
    largeText: { type: Boolean, default: false },
    voiceEnabled: { type: Boolean, default: true },
    autoSpeak: { type: Boolean, default: true },
    gestureControls: { type: Boolean, default: true },
    userDisabilities: [String],
    preferredVoice: String,
    voiceSpeed: { type: Number, default: 0.9 },
    voicePitch: { type: Number, default: 1.0 }
  }
}, {
  timestamps: true
});

// Index for geospatial queries
userSchema.index({ currentLocation: '2dsphere' });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Generate digital ID
userSchema.pre('save', function(next) {
  if (!this.digitalId && this.isNew) {
    this.digitalId = 'STTSE-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  }
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Get full name
userSchema.virtual('fullName').get(function() {
  return `${this.profile.firstName} ${this.profile.lastName}`;
});

module.exports = mongoose.model('User', userSchema);