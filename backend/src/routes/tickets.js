const express = require('express');
const { getMyTickets, verifyTicket, createFreeTicket } = require('../controllers/ticketController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Protected routes
router.get('/my-tickets', authenticateToken, getMyTickets);
router.post('/free', authenticateToken, createFreeTicket);
router.get('/verify/:eventId', authenticateToken, verifyTicket);

module.exports = router;
