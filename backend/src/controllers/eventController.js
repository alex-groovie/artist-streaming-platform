const pool = require('../config/database');

const createEvent = async (req, res) => {
  try {
    const { id: artistId, user_type } = req.user;
    const {
      title,
      description,
      event_datetime,
      duration_minutes,
      ticket_price,
      cover_image_url
    } = req.body;

    // Verify user is an artist
    if (user_type !== 'artist') {
      return res.status(403).json({ error: 'Only artists can create events' });
    }

    // Validate input
    if (!title || !event_datetime || !duration_minutes) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(
      `INSERT INTO events
       (artist_id, title, description, event_datetime, duration_minutes, ticket_price, cover_image_url, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'upcoming')
       RETURNING *`,
      [artistId, title, description, event_datetime, duration_minutes, ticket_price || 0, cover_image_url]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getEvents = async (req, res) => {
  try {
    const { search, artist_id, status, min_price, max_price, limit = 20, offset = 0 } = req.query;

    let query = `
      SELECT e.*, u.name as artist_name, u.profile_image_url as artist_image
      FROM events e
      JOIN users u ON e.artist_id = u.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND (e.title ILIKE $${paramIndex} OR e.description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (artist_id) {
      query += ` AND e.artist_id = $${paramIndex}`;
      params.push(artist_id);
      paramIndex++;
    }

    if (status) {
      query += ` AND e.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (min_price) {
      query += ` AND e.ticket_price >= $${paramIndex}`;
      params.push(min_price);
      paramIndex++;
    }

    if (max_price) {
      query += ` AND e.ticket_price <= $${paramIndex}`;
      params.push(max_price);
      paramIndex++;
    }

    query += ` ORDER BY e.event_datetime ASC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM events e JOIN users u ON e.artist_id = u.id WHERE 1=1';
    const countParams = [];
    let countIndex = 1;

    if (search) {
      countQuery += ` AND (e.title ILIKE $${countIndex} OR e.description ILIKE $${countIndex})`;
      countParams.push(`%${search}%`);
      countIndex++;
    }

    if (artist_id) {
      countQuery += ` AND e.artist_id = $${countIndex}`;
      countParams.push(artist_id);
      countIndex++;
    }

    if (status) {
      countQuery += ` AND e.status = $${countIndex}`;
      countParams.push(status);
      countIndex++;
    }

    if (min_price) {
      countQuery += ` AND e.ticket_price >= $${countIndex}`;
      countParams.push(min_price);
      countIndex++;
    }

    if (max_price) {
      countQuery += ` AND e.ticket_price <= $${countIndex}`;
      countParams.push(max_price);
      countIndex++;
    }

    const countResult = await pool.query(countQuery, countParams);

    res.json({
      events: result.rows,
      total: parseInt(countResult.rows[0].count),
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getEventDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT e.*, u.name as artist_name, u.profile_image_url as artist_image,
              COUNT(t.id) as ticket_count
       FROM events e
       JOIN users u ON e.artist_id = u.id
       LEFT JOIN tickets t ON e.id = t.event_id
       WHERE e.id = $1
       GROUP BY e.id, u.id`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get event detail error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { id: userId, user_type } = req.user;
    const { title, description, event_datetime, duration_minutes, ticket_price, cover_image_url, status } = req.body;

    // Get event
    const eventResult = await pool.query('SELECT * FROM events WHERE id = $1', [id]);

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const event = eventResult.rows[0];

    // Verify ownership
    if (event.artist_id !== userId || user_type !== 'artist') {
      return res.status(403).json({ error: 'You can only edit your own events' });
    }

    const result = await pool.query(
      `UPDATE events
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           event_datetime = COALESCE($3, event_datetime),
           duration_minutes = COALESCE($4, duration_minutes),
           ticket_price = COALESCE($5, ticket_price),
           cover_image_url = COALESCE($6, cover_image_url),
           status = COALESCE($7, status)
       WHERE id = $8
       RETURNING *`,
      [title, description, event_datetime, duration_minutes, ticket_price, cover_image_url, status, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { id: userId, user_type } = req.user;

    // Get event
    const eventResult = await pool.query('SELECT * FROM events WHERE id = $1', [id]);

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const event = eventResult.rows[0];

    // Verify ownership
    if (event.artist_id !== userId || user_type !== 'artist') {
      return res.status(403).json({ error: 'You can only delete your own events' });
    }

    await pool.query('DELETE FROM events WHERE id = $1', [id]);

    res.json({ message: 'Event deleted' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getArtistEvents = async (req, res) => {
  try {
    const { id: artistId } = req.user;

    const result = await pool.query(
      `SELECT * FROM events
       WHERE artist_id = $1
       ORDER BY event_datetime DESC`,
      [artistId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get artist events error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createEvent,
  getEvents,
  getEventDetail,
  updateEvent,
  deleteEvent,
  getArtistEvents
};
