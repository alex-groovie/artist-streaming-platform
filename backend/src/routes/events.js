const express = require('express');
const {
  createEvent,
  getEvents,
  getEventDetail,
  updateEvent,
  deleteEvent,
  getArtistEvents
} = require('../controllers/eventController');
const { authenticateToken, authorizeArtist } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

// Public routes
router.get('/', getEvents);
router.get('/:id', getEventDetail);

// Protected routes
router.post('/', authenticateToken, authorizeArtist, validate('createEvent'), createEvent);
router.put('/:id', authenticateToken, authorizeArtist, validate('createEvent'), updateEvent);
router.delete('/:id', authenticateToken, authorizeArtist, deleteEvent);
router.get('/artist/my-events', authenticateToken, authorizeArtist, getArtistEvents);

module.exports = router;
