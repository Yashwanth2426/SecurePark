const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
  bookingId: {
    type:     mongoose.Schema.Types.ObjectId,
    ref:      'Booking',
    required: true
  },
  userId: {
    type:     mongoose.Schema.Types.ObjectId,
    ref:      'User',
    required: true
  },
  code: {
    type:     String,
    required: true
  },
  isUsed: {
    type:    Boolean,
    default: false
  },
  createdAt: {
    type:    Date,
    default: Date.now
  },
  expiresAt: {
    type:     Date,
    required: true
  }
});

module.exports = mongoose.model('Otp', otpSchema);