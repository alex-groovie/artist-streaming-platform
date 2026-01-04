const express = require('express');
const { createCheckoutSession, getSessionStatus, handleWebhook } = require('../controllers/paymentController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Webhook route (must come first, before express.json() middleware parses it)
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);

// Protected routes
router.post('/create-checkout', authenticateToken, createCheckoutSession);
router.get('/session/:sessionId', getSessionStatus);

module.exports = router;
