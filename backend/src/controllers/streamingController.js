const pool = require('../config/database');
const https = require('https');

// Helper function to make Daily.co API requests
const makeDailyCoRequest = (method, path, data = null) => {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.daily.co',
      path: `/v1${path}`,
      method: method,
      headers: {
        'Authorization': `Bearer ${process.env.DAILY_API_KEY}`,
        'Content-Type': 'application/json',
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve(parsed);
        } catch (e) {
          reject(new Error(`Failed to parse response: ${body}`));
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
};

const createRoom = async (req, res) => {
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

    // Verify user is the artist
    if (event.artist_id !== userId) {
      return res.status(403).json({ error: 'Only the artist can create streaming room' });
    }

    // Create room via Daily.co API
    const roomName = `event-${eventId}-${Date.now()}`;
    const dailyResponse = await makeDailyCoRequest('POST', '/rooms', {
      name: roomName,
      properties: {
        enable_chat: true,
        enable_screenshare: true
      }
    });

    console.log('Daily.co response:', JSON.stringify(dailyResponse));

    if (!dailyResponse.url) {
      throw new Error(`Failed to create Daily.co room: ${JSON.stringify(dailyResponse)}`);
    }

    const dailyRoomUrl = dailyResponse.url;

    // Update event with room details
    const updatedEvent = await pool.query(
      `UPDATE events
       SET daily_room_url = $1, daily_room_name = $2, status = 'live'
       WHERE id = $3
       RETURNING *`,
      [dailyRoomUrl, roomName, eventId]
    );

    res.json({
      event: updatedEvent.rows[0],
      roomUrl: dailyRoomUrl,
      roomName: roomName
    });
  } catch (error) {
    console.error('Create room error:', error.message);
    res.status(500).json({ error: error.message || 'Failed to create streaming room' });
  }
};

const getRoom = async (req, res) => {
  try {
    const { eventId } = req.params;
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

    // Check if user is artist OR has ticket
    const ticketResult = await pool.query(
      'SELECT * FROM tickets WHERE event_id = $1 AND user_id = $2',
      [eventId, userId]
    );

    const isArtist = event.artist_id === userId;
    const hasTicket = ticketResult.rows.length > 0;

    if (!isArtist && !hasTicket) {
      return res.status(403).json({ error: 'No access to this stream' });
    }

    // Generate Daily.co meeting token
    let token = null;
    if (event.daily_room_name) {
      const tokenResponse = await makeDailyCoRequest('POST', '/meeting-tokens', {
        properties: {
          room_name: event.daily_room_name,
          user_name: req.user.name || `User ${userId}`,
          is_owner: isArtist,
          enable_screenshare: isArtist,
        }
      });
      token = tokenResponse.token || null;
    }

    res.json({
      event,
      roomUrl: event.daily_room_url,
      roomName: event.daily_room_name,
      token,
      isArtist,
      hasTicket
    });
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const endStream = async (req, res) => {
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

    // Verify user is the artist
    if (event.artist_id !== userId) {
      return res.status(403).json({ error: 'Only the artist can end the stream' });
    }

    // Update event status
    const updatedEvent = await pool.query(
      `UPDATE events
       SET status = 'ended'
       WHERE id = $1
       RETURNING *`,
      [eventId]
    );

    res.json({
      message: 'Stream ended',
      event: updatedEvent.rows[0]
    });
  } catch (error) {
    console.error('End stream error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const saveMessage = async (req, res) => {
  try {
    const { eventId, message: messageText } = req.body;
    const { id: userId } = req.user;

    // Validate input
    if (!eventId || !messageText) {
      return res.status(400).json({ error: 'Event ID and message are required' });
    }

    if (messageText.trim().length === 0 || messageText.length > 5000) {
      return res.status(400).json({ error: 'Message must be 1-5000 characters' });
    }

    // Save message to database
    const result = await pool.query(
      'INSERT INTO messages (event_id, user_id, message) VALUES ($1, $2, $3) RETURNING *',
      [eventId, userId, messageText.trim()]
    );

    res.json({
      success: true,
      message: result.rows[0]
    });
  } catch (error) {
    console.error('Save message error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createRoom,
  getRoom,
  endStream,
  saveMessage
};
