const mongoose = require('mongoose');

const guideSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  licenseNumber: {
    type: String,
    required: true,
    unique: true
  },
  specializations: [{
    type: String,
    enum: ['historical', 'cultural', 'adventure', 'nature', 'food', 'photography', 'architecture', 'religious']
  }],
  languages: [{
    language: String,
    proficiency: {
      type: String,
      enum: ['basic', 'intermediate', 'advanced', 'native']
    }
  }],
  serviceAreas: [{
    city: String,
    state: String,
    country: String,
    coordinates: {
      type: {
        type: String,
        enum: ['Point']
      },
      coordinates: [Number]
    },
    radius: Number // in kilometers
  }],
  experience: {
    years: Number,
    description: String,
    certifications: [String]
  },
  pricing: {
    hourlyRate: Number,
    dailyRate: Number,
    groupDiscount: Number,
    currency: {
      type: String,
      default: 'USD'
    }
  },
  availability: {
    monday: { available: Boolean, slots: [String] },
    tuesday: { available: Boolean, slots: [String] },
    wednesday: { available: Boolean, slots: [String] },
    thursday: { available: Boolean, slots: [String] },
    friday: { available: Boolean, slots: [String] },
    saturday: { available: Boolean, slots: [String] },
    sunday: { available: Boolean, slots: [String] }
  },
  ratings: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    breakdown: {
      five: { type: Number, default: 0 },
      four: { type: Number, default: 0 },
      three: { type: Number, default: 0 },
      two: { type: Number, default: 0 },
      one: { type: Number, default: 0 }
    }
  },
  reviews: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    date: {
      type: Date,
      default: Date.now
    }
  }],
  portfolio: {
    photos: [String],
    videos: [String],
    testimonials: [String]
  },
  verification: {
    identityVerified: { type: Boolean, default: false },
    licenseVerified: { type: Boolean, default: false },
    backgroundCheck: { type: Boolean, default: false },
    verifiedDate: Date
  },
  statistics: {
    totalBookings: { type: Number, default: 0 },
    completedTrips: { type: Number, default: 0 },
    responseRate: { type: Number, default: 0 },
    onTimeRate: { type: Number, default: 0 }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for geospatial queries
guideSchema.index({ 'serviceAreas.coordinates': '2dsphere' });

module.exports = mongoose.model('Guide', guideSchema);