const express = require('express');
const router  = express.Router();
const Booking = require('../models/Booking');
const Slot    = require('../models/Slot');
const protect = require('../middleware/auth');

// POST /api/booking
// protected route — user must be logged in
router.post('/', protect, async (req, res) => {
  try {

    // check if user already has an active booking
    const existingBooking = await Booking.findOne({
      userId: req.user._id,
      status: 'active'
    });

    if (existingBooking) {
      return res.status(400).json({
        message: 'You already have an active booking'
      });
    }

    // get current slot states from DB
    const slots = await Slot.find();

    // count physically occupied slots from sensor data
    const occupied = slots.filter(s => s.isOccupied).length;

    // count reserved slots from active bookings
    const reserved = await Booking.countDocuments({ status: 'active' });

    const total     = 3;
    const available = total - occupied - reserved;

    // no slots available
    if (available <= 0) {
      return res.status(400).json({
        message: 'No slots available right now'
      });
    }

    // create booking
    // expiresAt = now + 15 minutes
    const expiresAt = new Date(
      Date.now() + process.env.BOOKING_EXPIRY_MINUTES * 60 * 1000
    );

    const booking = await Booking.create({
      userId:    req.user._id,
      status:    'active',
      expiresAt
    });

    res.status(201).json({
      message:   'Slot booked successfully',
      bookingId: booking._id,
      expiresAt: booking.expiresAt
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/booking/my
// get current user's active booking
router.get('/my', protect, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      userId: req.user._id,
      status: 'active'
    });

    if (!booking) {
      return res.status(404).json({ message: 'No active booking found' });
    }

    res.status(200).json({ booking });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/booking/cancel
// cancel current user's active booking
router.put('/cancel', protect, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      userId: req.user._id,
      status: 'active'
    });

    if (!booking) {
      return res.status(404).json({ message: 'No active booking found' });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.status(200).json({ message: 'Booking cancelled successfully' });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;