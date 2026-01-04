const pool = require('../config/database');

const getMyTickets = async (req, res) => {
  try {
    const { id: userId } = req.user;

    const result = await pool.query(
      `SELECT t.id, t.event_id, t.purchase_datetime, t.amount_paid,
              e.title, e.event_datetime, e.duration_minutes, e.status,
              e.cover_image_url, u.name as artist_name
       FROM tickets t
       JOIN events e ON t.event_id = e.id
       JOIN users u ON e.artist_id = u.id
       WHERE t.user_id = $1
       ORDER BY e.event_datetime DESC`,
      [userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get my tickets error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const verifyTicket = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { id: userId } = req.user;

    // Check if user has ticket for this event
    const ticketResult = await pool.query(
      'SELECT * FROM tickets WHERE event_id = $1 AND user_id = $2',
      [eventId, userId]
    );

    // Check if user is the artist hosting the event
    const eventResult = await pool.query(
      'SELECT * FROM events WHERE id = $1 AND artist_id = $2',
      [eventId, userId]
    );

    if (ticketResult.rows.length > 0 || eventResult.rows.length > 0) {
      res.json({ hasAccess: true });
    } else {
      res.status(403).json({ hasAccess: false, error: 'No ticket for this event' });
    }
  } catch (error) {
    console.error('Verify ticket error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const createFreeTicket = async (req, res) => {
  try {
    const { eventId } = req.body;
    const { id: userId } = req.user;

    // Get event
    const eventResult = await pool.query(
      'SELECT * FROM events WHERE id = $1',
      [eventId]
    );

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const event = eventResult.rows[0];

    // Check if event is free
    if (event.ticket_price > 0) {
      return res.status(400).json({ error: 'This is not a free event' });
    }

    // Check if user already has ticket
    const existingTicket = await pool.query(
      'SELECT * FROM tickets WHERE event_id = $1 AND user_id = $2',
      [eventId, userId]
    );

    if (existingTicket.rows.length > 0) {
      return res.status(400).json({ error: 'You already have a ticket for this event' });
    }

    // Create ticket
    const result = await pool.query(
      `INSERT INTO tickets (event_id, user_id, amount_paid)
       VALUES ($1, $2, 0)
       RETURNING *`,
      [eventId, userId]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create free ticket error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getMyTickets,
  verifyTicket,
  createFreeTicket
};
