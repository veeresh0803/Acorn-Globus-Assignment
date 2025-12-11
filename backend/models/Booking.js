const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  court: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Court',
    required: true,
  },
  startTime: {
    type: Date,
    required: true,
  },
  endTime: {
    type: Date,
    required: true,
  },
  resources: {
    rackets: {
      type: Number,
      default: 0,
    },
    shoes: {
      type: Number,
      default: 0,
    },
    coach: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Coach',
      required: false,
    },
  },
  status: {
    type: String,
    enum: ['confirmed', 'cancelled', 'waitlist'],
    default: 'confirmed',
  },
  pricingBreakdown: {
    basePrice: {
      type: Number,
      required: true,
    },
    peakHourFee: {
      type: Number,
      default: 0,
    },
    weekendFee: {
      type: Number,
      default: 0,
    },
    equipmentFee: {
      type: Number,
      default: 0,
    },
    coachFee: {
      type: Number,
      default: 0,
    },
    total: {
      type: Number,
      required: true,
    },
  },
}, {
  timestamps: true,
});

// Index for efficient querying
BookingSchema.index({ court: 1, startTime: 1, endTime: 1 });
BookingSchema.index({ 'resources.coach': 1, startTime: 1, endTime: 1 });

module.exports = mongoose.model('Booking', BookingSchema);

