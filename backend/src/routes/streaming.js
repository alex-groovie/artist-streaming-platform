const express = require('express');
const {
  createRoom,
  getRoom,
  endStream,
  saveMessage
} = require('../controllers/streamingController');
const { authenticateToken, authorizeArtist } = require('../middleware/auth');

const router = express.Router();

// Protected routes
router.post('/create-room', authenticateToken, authorizeArtist, createRoom);
router.get('/room/:eventId', authenticateToken, getRoom);
router.post('/end-stream', authenticateToken, authorizeArtist, endStream);
router.post('/message', authenticateToken, saveMessage);

module.exports = router;
