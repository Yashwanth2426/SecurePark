const express = require('express');
const router  = express.Router();
const Slot    = require('../models/Slot');
const Booking = require('../models/Booking');
const protect = require('../middleware/auth');

// GET /api/slots
// returns available slot count for dashboard
router.get('/', protect, async (req, res) => {
  try {
    // get all slots from DB
    const slots = await Slot.find();

    // count physically occupied from sensor data
    const occupied = slots.filter(s => s.isOccupied).length;

    // count reserved from active bookings
    const reserved = await Booking.countDocuments({ status: 'active' });

    const total     = 3;
    const available = total - occupied - reserved;

    res.status(200).json({
      total,
      occupied,
      reserved,
      available: available < 0 ? 0 : available
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;