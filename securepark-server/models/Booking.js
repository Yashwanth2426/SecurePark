const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: {
    type:     mongoose.Schema.Types.ObjectId,
    ref:      'User',
    required: true
  },
  status: {
    type:    String,
    enum:    ['active', 'completed', 'expired', 'cancelled'],
    default: 'active'
  },
  bookedAt: {
    type:    Date,
    default: Date.now
  },
  expiresAt: {
    type:     Date,
    required: true
  },
  completedAt: {
    type:    Date,
    default: null
  }
});

module.exports = mongoose.model('Booking', bookingSchema);