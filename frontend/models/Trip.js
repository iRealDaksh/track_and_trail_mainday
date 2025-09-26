const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  destination: {
    name: String,
    country: String,
    city: String,
    coordinates: {
      type: {
        type: String,
        enum: ['Point']
      },
      coordinates: [Number] // [longitude, latitude]
    }
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['planned', 'active', 'completed', 'cancelled'],
    default: 'planned'
  },
  itinerary: [{
    day: Number,
    date: Date,
    activities: [{
      name: String,
      location: String,
      time: String,
      description: String,
      coordinates: {
        type: {
          type: String,
          enum: ['Point']
        },
        coordinates: [Number]
      }
    }]
  }],
  transportMode: [{
    type: String,
    enum: ['flight', 'train', 'bus', 'car', 'taxi', 'metro', 'walking']
  }],
  accommodation: [{
    name: String,
    address: String,
    checkIn: Date,
    checkOut: Date,
    coordinates: {
      type: {
        type: String,
        enum: ['Point']
      },
      coordinates: [Number]
    }
  }],
  guides: [{
    guideId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    bookingDate: Date,
    duration: Number, // hours
    status: {
      type: String,
      enum: ['requested', 'confirmed', 'completed', 'cancelled'],
      default: 'requested'
    },
    rating: Number,
    review: String
  }],
  locationHistory: [{
    coordinates: {
      type: {
        type: String,
        enum: ['Point']
      },
      coordinates: [Number]
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    activity: String
  }],
  emergencyContacts: [{
    name: String,
    phone: String,
    relationship: String
  }],
  notes: String,
  photos: [String],
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for geospatial queries
tripSchema.index({ 'destination.coordinates': '2dsphere' });
tripSchema.index({ 'locationHistory.coordinates': '2dsphere' });

module.exports = mongoose.model('Trip', tripSchema);