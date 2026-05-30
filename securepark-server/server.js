const express   = require('express');
const dotenv    = require('dotenv');
const cors      = require('cors');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// MQTT disabled for now — enable when hardware is ready
 require('./config/mqtt');

// routes
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/booking', require('./routes/booking'));
app.use('/api/nearby',  require('./routes/nearby'));
app.use('/api/otp',     require('./routes/otpVerify'));
app.use('/api/slots',   require('./routes/slots'));

// initialize 3 slots on startup
const initSlots = async () => {
  const Slot = require('./models/Slot');
  const count = await Slot.countDocuments();
  if (count === 0) {
    await Slot.insertMany([
      { slotId: 'S1', isOccupied: false },
      { slotId: 'S2', isOccupied: false },
      { slotId: 'S3', isOccupied: false }
    ]);
    console.log('Slots initialized');
  } else {
    console.log('Slots already exist');
  }
};

// auto expire bookings every 60 seconds
const autoExpireBookings = async () => {
  const Booking = require('./models/Booking');
  const expired = await Booking.updateMany(
    {
      status:    'active',
      expiresAt: { $lt: new Date() }
    },
    { status: 'expired' }
  );
  if (expired.modifiedCount > 0) {
    console.log(`${expired.modifiedCount} booking(s) expired`);
  }
};

setInterval(autoExpireBookings, 60 * 1000);

app.get('/', (req, res) => {
  res.send('SecurePark server running');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await initSlots();
});