const express = require('express');
const { getArtistProfile, updateArtistProfile, getAllArtists } = require('../controllers/artistController');
const { authenticateToken, authorizeArtist } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', getAllArtists);
router.get('/:id', getArtistProfile);

// Protected routes
router.put('/profile', authenticateToken, authorizeArtist, updateArtistProfile);

module.exports = router;
