const mongoose = require('mongoose');

const PricingRuleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['weekend', 'peak_hour', 'holiday', 'premium_court', 'custom'],
    required: true,
  },
  startTime: {
    type: String, // Format: "HH:mm" (e.g., "18:00")
    required: false,
  },
  endTime: {
    type: String, // Format: "HH:mm" (e.g., "21:00")
    required: false,
  },
  daysOfWeek: {
    type: [Number], // 0 = Sunday, 6 = Saturday
    required: false,
  },
  multiplier: {
    type: Number,
    default: 1.0,
  },
  surcharge: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  courtType: {
    type: String,
    enum: ['indoor', 'outdoor', 'all'],
    default: 'all',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('PricingRule', PricingRuleSchema);

