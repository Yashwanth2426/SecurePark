const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  slotId: {
    type:     String,
    required: true,
    unique:   true,
    enum:     ['S1', 'S2', 'S3']
  },
  isOccupied: {
    type:    Boolean,
    default: false
  },
  lastUpdated: {
    type:    Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Slot', slotSchema);