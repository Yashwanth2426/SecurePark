const mqtt   = require('mqtt');
const fs     = require('fs');
const crypto = require('crypto');
const Slot   = require('../models/Slot');

const HMAC_SECRET = process.env.HMAC_SECRET;

// verify HMAC signature
const verifyHMAC = (data, receivedHmac) => {
  const expectedHmac = crypto
    .createHmac('sha256', HMAC_SECRET)
    .update(data)
    .digest('hex');
  return expectedHmac === receivedHmac;
};

const mqttClient = mqtt.connect(`mqtts://${process.env.MQTT_HOST}:8883`, {
  username:           process.env.MQTT_USER,
  password:           process.env.MQTT_PASS,
  ca:                 fs.readFileSync('./certs/ca.crt'),
  rejectUnauthorized: false
});

mqttClient.on('connect', () => {
  console.log('Server connected to MQTT broker');
  mqttClient.subscribe('parking/sensors', (err) => {
    if (err) console.error('Subscription error:', err);
    else console.log('Subscribed to parking/sensors');
  });
});

mqttClient.on('message', async (topic, message) => {
  if (topic === 'parking/sensors') {
    try {
      const payload = JSON.parse(message.toString());

      // car exiting event — no HMAC needed
      if (payload.event === 'CAR_EXITING') {
        console.log('Car exiting detected');
        return;
      }

      // verify HMAC
      const dataStr      = JSON.stringify(payload.data);
      const receivedHmac = payload.hmac;

      if (!receivedHmac || !verifyHMAC(dataStr, receivedHmac)) {
        console.error('HMAC verification failed — possible spoofing!');
        return;  // reject the data
      }

      console.log('HMAC verified successfully');

      // extract actual data
      const data = payload.data;

      // update slots in MongoDB
      await Slot.findOneAndUpdate(
        { slotId: 'S1' },
        { isOccupied: data.S1, lastUpdated: new Date() }
      );
      await Slot.findOneAndUpdate(
        { slotId: 'S2' },
        { isOccupied: data.S2, lastUpdated: new Date() }
      );
      await Slot.findOneAndUpdate(
        { slotId: 'S3' },
        { isOccupied: data.S3, lastUpdated: new Date() }
      );

      console.log(`Slots updated — occupied: ${data.occupied}`);

    } catch (err) {
      console.error('MQTT message error:', err.message);
    }
  }
});

mqttClient.on('error', (err) => {
  console.error('MQTT error:', err.message);
});

mqttClient.on('close', () => {
  console.log('MQTT disconnected — will auto reconnect');
});

module.exports = mqttClient;