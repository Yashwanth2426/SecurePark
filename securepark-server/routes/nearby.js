const express    = require('express');
const router     = express.Router();
const crypto     = require('crypto');
const nodemailer = require('nodemailer');        // ← replace axios with nodemailer
const Booking    = require('../models/Booking');
const Otp        = require('../models/Otp');
const protect    = require('../middleware/auth');

const CAMPUS_LAT             = 17.210934;
const CAMPUS_LNG             = 78.602913;
const GEOFENCE_RADIUS_METERS = 500;

const getDistanceInMeters = (lat1, lng1, lat2, lng2) => {
  const R    = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a    =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// create transporter once — reused for every email
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD
  }
});

// helper — sends OTP to user's registered email
const sendOtpEmail = async (email, otpCode) => {
  await transporter.sendMail({
    from:    `"SecurePark" <${process.env.GMAIL_USER}>`,
    to:      email,
    subject: 'Your SecurePark Parking OTP',
    text:    `Your SecurePark OTP is: ${otpCode}\n\nValid for 5 minutes. Do not share this code.`,
    html:    `
      <div style="font-family:sans-serif;max-width:400px;margin:auto;padding:24px;border:1px solid #ddd;border-radius:12px;">
        <h2 style="color:#0F6E56;">SecurePark 🅿️</h2>
        <p>Your parking OTP is:</p>
        <div style="font-size:36px;font-weight:bold;letter-spacing:8px;color:#0F6E56;padding:16px;background:#f0fff4;border-radius:8px;text-align:center;">
          ${otpCode}
        </div>
        <p style="color:#888;font-size:13px;margin-top:16px;">
          Valid for 5 minutes. Do not share this code with anyone.
        </p>
      </div>
    `
  });
};

// POST /api/nearby
router.post('/', protect, async (req, res) => {
  try {
    const { lat, lng } = req.body;

    if (!lat || !lng) {
      return res.status(400).json({ message: 'GPS coordinates required' });
    }

    // check 1 — active booking exists?
    const booking = await Booking.findOne({
      userId: req.user._id,
      status: 'active'
    });

    if (!booking) {
      return res.status(400).json({
        message: 'No active booking. Please book a slot first.'
      });
    }

    // check 2 — booking expired?
    if (new Date() > booking.expiresAt) {
      booking.status = 'expired';
      await booking.save();
      return res.status(400).json({
        message: 'Booking expired. Please book again.'
      });
    }

    // check 3 — within geofence?
    const distance = getDistanceInMeters(lat, lng, CAMPUS_LAT, CAMPUS_LNG);

    if (distance > GEOFENCE_RADIUS_METERS) {
      return res.status(400).json({
        message:  `Too far from campus. You are ${Math.round(distance)}m away.`,
        distance: Math.round(distance)
      });
    }

    // check 4 — valid OTP already exists for this booking?
    const existingOtp = await Otp.findOne({
      bookingId: booking._id,
      isUsed:    false,
      expiresAt: { $gt: new Date() }
    });

    if (existingOtp) {
      await sendOtpEmail(req.user.email, existingOtp.code);
      return res.status(200).json({
        message:   'OTP resent to your registered email',
        expiresAt: existingOtp.expiresAt
      });
    }

    // all checks passed — generate fresh OTP
    const code      = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(
      Date.now() + process.env.OTP_EXPIRY_MINUTES * 60 * 1000
    );

    await Otp.create({
      bookingId: booking._id,
      userId:    req.user._id,
      code,
      isUsed:    false,
      expiresAt
    });

    await sendOtpEmail(req.user.email, code);

    res.status(200).json({
      message:   'OTP sent to your registered email',
      expiresAt,
      distance:  Math.round(distance)
    });

  } catch (err) {
    console.error('Nearby error:', err.message);
    if (err.responseCode) {
      return res.status(500).json({ message: 'Failed to send OTP email. Try again.' });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;