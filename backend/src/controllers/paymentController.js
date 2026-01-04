let stripe;
const isValidStripeKey = process.env.STRIPE_SECRET_KEY &&
  (process.env.STRIPE_SECRET_KEY.startsWith('sk_live_') ||
   process.env.STRIPE_SECRET_KEY.startsWith('sk_test_')) &&
  process.env.STRIPE_SECRET_KEY.length > 20;

if (isValidStripeKey) {
  try {
    stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    console.log('✓ Stripe initialized with valid API key');
  } catch (err) {
    console.error('Failed to initialize Stripe:', err.message);
    stripe = null;
  }
} else {
  stripe = null;
  console.log('⚠ Stripe not configured - using development mode for payments');
}
const pool = require('../config/database');
const { sendTicketConfirmation } = require('../services/emailService');

const createCheckoutSession = async (req, res) => {
  try {
    const { eventId } = req.body;
    const { id: userId } = req.user;

    // Get event details
    const eventResult = await pool.query(
      'SELECT * FROM events WHERE id = $1',
      [eventId]
    );

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const event = eventResult.rows[0];

    // Check if user already has ticket
    const existingTicket = await pool.query(
      'SELECT * FROM tickets WHERE event_id = $1 AND user_id = $2',
      [eventId, userId]
    );

    if (existingTicket.rows.length > 0) {
      return res.status(400).json({ error: 'You already have a ticket for this event' });
    }

    // If event is free, create ticket immediately
    if (parseFloat(event.ticket_price) === 0) {
      const ticketResult = await pool.query(
        'INSERT INTO tickets (event_id, user_id, amount_paid) VALUES ($1, $2, 0) RETURNING *',
        [eventId, userId]
      );
      return res.json({
        success: true,
        ticket: ticketResult.rows[0],
        free: true
      });
    }

    // Create Stripe checkout session for paid event
    if (!stripe) {
      // Development mode: create ticket directly without Stripe
      console.log('Stripe not configured, creating ticket in development mode');
      const ticketResult = await pool.query(
        'INSERT INTO tickets (event_id, user_id, amount_paid) VALUES ($1, $2, $3) RETURNING *',
        [eventId, userId, event.ticket_price]
      );
      return res.json({
        success: true,
        ticket: ticketResult.rows[0],
        free: false,
        message: 'Ticket created in development mode (Stripe not configured)'
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: event.title,
              description: event.description || 'Live stream ticket',
              images: event.cover_image_url ? [event.cover_image_url] : []
            },
            unit_amount: Math.round(event.ticket_price * 100) // Convert to cents
          },
          quantity: 1
        }
      ],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/event/${eventId}`,
      metadata: {
        eventId: eventId.toString(),
        userId: userId.toString()
      },
      customer_email: req.user.email
    });

    res.json({
      sessionId: session.id,
      clientSecret: session.client_secret
    });
  } catch (error) {
    console.error('Create checkout session error:', error.message);
    console.error('Full error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
};

const getSessionStatus = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    res.json({
      status: session.payment_status,
      customer_email: session.customer_email,
      metadata: session.metadata
    });
  } catch (error) {
    console.error('Get session status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).json({ error: 'Webhook Error: ' + err.message });
  }

  // Handle checkout.session.completed event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    try {
      const { eventId, userId } = session.metadata;

      // Get event and user details
      const eventResult = await pool.query('SELECT * FROM events WHERE id = $1', [eventId]);
      const userResult = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);

      if (eventResult.rows.length > 0 && userResult.rows.length > 0) {
        const event = eventResult.rows[0];
        const user = userResult.rows[0];

        // Create ticket
        const ticketResult = await pool.query(
          `INSERT INTO tickets (event_id, user_id, amount_paid, stripe_payment_id)
           VALUES ($1, $2, $3, $4)
           RETURNING *`,
          [eventId, userId, session.amount_total / 100, session.payment_intent]
        );

        // Update artist earnings
        const artistId = event.artist_id;
        const ticketPrice = session.amount_total / 100;

        await pool.query(
          `INSERT INTO artist_earnings (artist_id, total_earned, total_tickets_sold)
           VALUES ($1, $2, 1)
           ON CONFLICT (artist_id) DO UPDATE SET
           total_earned = artist_earnings.total_earned + $2,
           total_tickets_sold = artist_earnings.total_tickets_sold + 1,
           last_updated = CURRENT_TIMESTAMP`,
          [artistId, ticketPrice]
        );

        // Send ticket confirmation email (async, don't wait)
        sendTicketConfirmation(
          user.email,
          user.name,
          event.title,
          event.event_datetime,
          ticketPrice
        ).catch(err =>
          console.error('Failed to send ticket confirmation email:', err.message)
        );

        console.log(`Ticket created for user ${userId} for event ${eventId}`);
      }
    } catch (error) {
      console.error('Error processing webhook:', error);
    }
  }

  res.json({ received: true });
};

module.exports = {
  createCheckoutSession,
  getSessionStatus,
  handleWebhook
};
