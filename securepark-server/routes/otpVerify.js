const express    = require('express');
const router     = express.Router();
const Otp        = require('../models/Otp');
const Booking    = require('../models/Booking');
const protect    = require('../middleware/auth');
 const mqttClient = require('../config/mqtt');   

// POST /api/otp/verify
router.post('/verify', protect, async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ message: 'OTP code required' });
    }

    const otp = await Otp.findOne({
      code,
      userId: req.user._id
    });

    if (!otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    if (otp.isUsed) {
      return res.status(400).json({ message: 'OTP already used' });
    }

    if (new Date() > otp.expiresAt) {
      return res.status(400).json({ message: 'OTP expired' });
    }

    const booking = await Booking.findById(otp.bookingId);
    if (!booking || booking.status !== 'active') {
      return res.status(400).json({ message: 'Booking no longer active' });
    }

    otp.isUsed = true;
    await otp.save();

    booking.status      = 'completed';
    booking.completedAt = new Date();
    await booking.save();

    // MQTT gate command disabled for now
     mqttClient.publish('parking/gate/command',
      JSON.stringify({ action: 'OPEN_ENTRY' })
     );

    res.status(200).json({
      message: 'OTP verified successfully. Gate opening...'
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;