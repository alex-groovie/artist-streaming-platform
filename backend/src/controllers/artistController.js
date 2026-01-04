const pool = require('../config/database');

const getArtistProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.bio, u.profile_image_url, u.created_at,
              COALESCE(ae.total_earned, 0) as total_earned,
              COALESCE(ae.total_tickets_sold, 0) as total_tickets_sold,
              COUNT(e.id) as total_events
       FROM users u
       LEFT JOIN artist_earnings ae ON u.id = ae.artist_id
       LEFT JOIN events e ON u.id = e.artist_id
       WHERE u.id = $1 AND u.user_type = 'artist'
       GROUP BY u.id, ae.id`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Artist not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get artist profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateArtistProfile = async (req, res) => {
  try {
    const { id } = req.user;
    const { name, bio, profile_image_url } = req.body;

    // Verify user is an artist
    const userResult = await pool.query(
      'SELECT * FROM users WHERE id = $1 AND user_type = $2',
      [id, 'artist']
    );

    if (userResult.rows.length === 0) {
      return res.status(403).json({ error: 'Only artists can update profiles' });
    }

    const result = await pool.query(
      `UPDATE users
       SET name = COALESCE($1, name),
           bio = COALESCE($2, bio),
           profile_image_url = COALESCE($3, profile_image_url)
       WHERE id = $4
       RETURNING id, name, email, bio, profile_image_url`,
      [name, bio, profile_image_url, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update artist profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getAllArtists = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    const result = await pool.query(
      `SELECT u.id, u.name, u.bio, u.profile_image_url,
              COALESCE(ae.total_earned, 0) as total_earned,
              COALESCE(ae.total_tickets_sold, 0) as total_tickets_sold,
              COUNT(e.id) as total_events
       FROM users u
       LEFT JOIN artist_earnings ae ON u.id = ae.artist_id
       LEFT JOIN events e ON u.id = e.artist_id
       WHERE u.user_type = 'artist'
       GROUP BY u.id, ae.id
       ORDER BY u.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    const countResult = await pool.query(
      'SELECT COUNT(*) FROM users WHERE user_type = $1',
      ['artist']
    );

    res.json({
      artists: result.rows,
      total: parseInt(countResult.rows[0].count),
      limit,
      offset
    });
  } catch (error) {
    console.error('Get all artists error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getArtistProfile,
  updateArtistProfile,
  getAllArtists
};
