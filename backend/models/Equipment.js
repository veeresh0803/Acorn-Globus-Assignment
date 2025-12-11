const mongoose = require('mongoose');

const EquipmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['racket', 'shoes', 'other'],
    required: true,
  },
  totalStock: {
    type: Number,
    required: true,
    default: 0,
  },
  rentalPrice: {
    type: Number,
    required: true,
    default: 5,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Equipment', EquipmentSchema);

