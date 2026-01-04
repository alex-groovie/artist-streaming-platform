const express = require('express');
const rateLimit = require('express-rate-limit');
const { signup, login } = require('../controllers/authController');
const { validate } = require('../middleware/validation');

const router = express.Router();

// Rate limiting for login attempts
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: 'Too many login attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false
});

router.post('/signup', validate('signup'), signup);
router.post('/login', loginLimiter, validate('login'), login);

module.exports = router;
