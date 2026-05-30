const jwt  = require('jsonwebtoken');
const User = require('../models/User.js');

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized, no token' });
    }

    const token = jwt.verify(
      authHeader.split(' ')[1],
      process.env.JWT_SECRET
    );

    req.user = await User.findById(token.userId).select('-password');
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }

    next();
  } catch (err) {
    res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

module.exports = protect;