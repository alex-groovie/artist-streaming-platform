# ARTIST STREAMING PLATFORM MVP - Claude Code Instructions

## Project Overview
Building a web application where musicians can host ticketed live stream concerts and fans can discover and attend them. Think "Eventbrite meets Zoom for musicians."

## Tech Stack (DO NOT DEVIATE)
- **Frontend**: React 18+ with Vite, Tailwind CSS, React Router v6
- **Backend**: Node.js with Express, PostgreSQL
- **Video Streaming**: Daily.co API (use their free tier)
- **Payments**: Stripe
- **File Upload**: Cloudinary (free tier)
- **Email**: SendGrid or Resend (free tier)
- **Auth**: JWT with bcrypt

## Project Structure
```
artist-streaming-platform/
├── frontend/                # React app
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components (Home, Login, Dashboard, etc.)
│   │   ├── services/       # API calls
│   │   ├── context/        # Auth context
│   │   ├── utils/          # Helper functions
│   │   └── App.jsx
│   └── package.json
├── backend/                 # Express API
│   ├── src/
│   │   ├── routes/         # API endpoints
│   │   ├── controllers/    # Business logic
│   │   ├── models/         # Database models
│   │   ├── middleware/     # Auth, validation
│   │   ├── config/         # Database, env config
│   │   └── server.js
│   └── package.json
└── README.md
```

## Database Schema (PostgreSQL)

### Users Table
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('artist', 'fan')),
    bio TEXT,
    profile_image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Events Table
```sql
CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    artist_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    event_datetime TIMESTAMP NOT NULL,
    duration_minutes INTEGER NOT NULL,
    ticket_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    cover_image_url TEXT,
    daily_room_url TEXT,
    daily_room_name VARCHAR(255),
    status VARCHAR(20) DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'live', 'ended')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tickets Table
```sql
CREATE TABLE tickets (
    id SERIAL PRIMARY KEY,
    event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    purchase_datetime TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    amount_paid DECIMAL(10,2) NOT NULL,
    stripe_payment_id VARCHAR(255),
    UNIQUE(event_id, user_id)
);
```

### Artist_Earnings Table
```sql
CREATE TABLE artist_earnings (
    id SERIAL PRIMARY KEY,
    artist_id INTEGER REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    total_earned DECIMAL(10,2) DEFAULT 0.00,
    total_tickets_sold INTEGER DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Core Features to Build (In Order)

### Phase 1: Foundation (Week 1)
1. **Project Setup**
   - Initialize React app with Vite
   - Set up Express backend
   - Configure PostgreSQL connection
   - Set up environment variables (.env files)
   - Create basic folder structure

2. **User Authentication**
   - Signup endpoint (POST /api/auth/signup)
   - Login endpoint (POST /api/auth/login)
   - JWT token generation and verification middleware
   - Protected routes on backend
   - Auth context in React
   - Login and Signup pages with form validation

### Phase 2: Core Features (Week 2)
3. **Artist Profiles**
   - Public artist profile page (GET /api/artists/:id)
   - Profile edit page (artists only)
   - Image upload to Cloudinary
   - Display artist's events on profile

4. **Event Management**
   - Create event form (artists only) - POST /api/events
   - Event listing (GET /api/events)
   - Event detail page (GET /api/events/:id)
   - Edit/delete events (artists only)
   - Artist dashboard showing their events

5. **Discovery**
   - Homepage with event grid
   - Search functionality (by title, artist name)
   - Filter by free/paid, date
   - Artist directory page

### Phase 3: Monetization (Week 3)
6. **Stripe Integration**
   - Set up Stripe account and get API keys
   - Create Stripe checkout session endpoint (POST /api/payments/create-checkout)
   - Handle successful payment callback
   - Store ticket in database after payment
   - Free events: instant "ticket" creation

7. **Ticketing System**
   - "My Tickets" page for fans
   - Display purchased tickets with event details
   - Access control: only ticket holders can join streams
   - Email confirmation after purchase (SendGrid)

### Phase 4: Streaming (Week 4)
8. **Daily.co Integration**
   - Set up Daily.co account and get API key
   - Create room endpoint (POST /api/streaming/create-room)
   - "Start Stream" button for artists (creates Daily room)
   - "Join Stream" button for ticket holders
   - Implement Daily React components
   - Artist broadcast mode (camera + mic on)
   - Fan view-only mode (just watch, no camera/mic)

9. **Chat System**
   - Simple WebSocket chat during streams
   - Display messages in real-time
   - Show username with each message
   - Basic moderation (artists can delete messages)

### Phase 5: Polish (Week 5-6)
10. **Email Notifications**
    - Welcome email after signup
    - Ticket purchase confirmation
    - Event reminder (1 hour before)
    - Password reset

11. **Artist Dashboard**
    - Total earnings display
    - Number of tickets sold
    - List of upcoming/past events
    - Basic stats per event

12. **UI/UX Polish**
    - Responsive design (mobile-friendly)
    - Loading states
    - Error handling and user feedback
    - Nice animations with Tailwind

## Critical Implementation Rules

### Security
- ALWAYS hash passwords with bcrypt (salt rounds: 10)
- NEVER expose JWT secret (use .env)
- Validate ALL user inputs
- Protect artist-only routes (middleware check)
- Verify ticket ownership before allowing stream access

### Daily.co Implementation
```javascript
// Backend: Create room when artist starts stream
const response = await fetch('https://api.daily.co/v1/rooms', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${process.env.DAILY_API_KEY}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: `event-${eventId}-${Date.now()}`,
    privacy: 'private',
    properties: {
      enable_screenshare: true,
      enable_chat: true,
      enable_knocking: true,
      max_participants: 100
    }
  })
});
```

### Stripe Checkout Flow
```javascript
// Backend endpoint
router.post('/create-checkout', authenticateToken, async (req, res) => {
  const { eventId } = req.body;
  // Get event from DB
  // Create Stripe checkout session
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: 'usd',
        product_data: { name: event.title },
        unit_amount: event.ticket_price * 100 // cents
      },
      quantity: 1
    }],
    mode: 'payment',
    success_url: `${process.env.FRONTEND_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL}/events/${eventId}`,
    metadata: { eventId, userId: req.user.id }
  });
  res.json({ sessionId: session.id });
});
```

### Access Control for Streams
```javascript
// Middleware to check ticket ownership
async function hasTicket(req, res, next) {
  const { eventId } = req.params;
  const userId = req.user.id;
  
  // Check if user owns ticket OR is the artist hosting the event
  const ticket = await db.query(
    'SELECT * FROM tickets WHERE event_id = $1 AND user_id = $2',
    [eventId, userId]
  );
  
  const event = await db.query(
    'SELECT * FROM events WHERE id = $1 AND artist_id = $2',
    [eventId, userId]
  );
  
  if (ticket.rows.length > 0 || event.rows.length > 0) {
    next();
  } else {
    res.status(403).json({ error: 'No ticket for this event' });
  }
}
```

## Environment Variables Required

### Backend (.env)
```
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/artist_streaming
JWT_SECRET=your-super-secret-jwt-key-change-this
DAILY_API_KEY=your-daily-api-key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
SENDGRID_API_KEY=your-sendgrid-key
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable
```

## API Endpoints Structure

### Auth Routes (/api/auth)
- POST /signup - Create new user
- POST /login - Login user, return JWT
- POST /forgot-password - Send reset email
- POST /reset-password - Reset with token

### Events Routes (/api/events)
- GET / - List all events (with filters)
- GET /:id - Get single event details
- POST / - Create event (artist only)
- PUT /:id - Update event (artist only)
- DELETE /:id - Delete event (artist only)

### Tickets Routes (/api/tickets)
- GET /my-tickets - Get user's tickets
- POST /purchase-free - Get free ticket instantly
- GET /verify/:eventId - Check if user has ticket

### Payments Routes (/api/payments)
- POST /create-checkout - Create Stripe session
- POST /webhook - Stripe webhook handler
- GET /session/:sessionId - Get session status

### Streaming Routes (/api/streaming)
- POST /create-room - Create Daily.co room (artist only)
- GET /room/:eventId - Get room URL (ticket holders only)
- POST /end-stream - End stream and close room

### Artists Routes (/api/artists)
- GET / - List all artists
- GET /:id - Get artist profile
- PUT /profile - Update own profile (artist only)
- GET /:id/earnings - Get earnings (own profile only)

## Common Pitfalls to Avoid

1. **DON'T** try to build your own video streaming infrastructure
   - USE Daily.co API - it's free and handles everything
   
2. **DON'T** store credit card info
   - Let Stripe handle all payment details
   
3. **DON'T** forget to validate on both frontend AND backend
   - Never trust client-side validation alone
   
4. **DON'T** commit API keys to git
   - Always use .env files and add them to .gitignore
   
5. **DON'T** make the UI perfect before testing functionality
   - Get features working first, polish later

## Testing Strategy

### Manual Testing Checklist
- [ ] User can signup as artist
- [ ] User can signup as fan
- [ ] User can login and JWT works
- [ ] Artist can create event
- [ ] Event appears on homepage
- [ ] Fan can view event details
- [ ] Fan can purchase ticket (Stripe test mode)
- [ ] Fan receives confirmation email
- [ ] Artist can start stream (Daily room created)
- [ ] Only ticket holders can join stream
- [ ] Chat works during stream
- [ ] Artist can see earnings on dashboard

## Deployment Checklist

### Before Deploying
1. Set all production environment variables
2. Change JWT_SECRET to strong random string
3. Use Stripe production keys
4. Set up PostgreSQL on production (Railway/Render)
5. Configure CORS for production domain
6. Test payment flow in production
7. Verify Daily.co production limits
8. Set up SendGrid verified sender

### Recommended Hosting
- **Frontend**: Vercel (free tier, auto-deploy from Git)
- **Backend**: Railway or Render (free tier)
- **Database**: Railway PostgreSQL or Supabase (free tier)

## Development Workflow

1. **Start with backend first**
   - Set up database
   - Create API endpoints
   - Test with Postman/Thunder Client

2. **Then build frontend**
   - Connect to backend APIs
   - Build page by page
   - Test each feature as you go

3. **Integrate third-party services last**
   - Daily.co streaming
   - Stripe payments
   - Email notifications

## Success Criteria

The MVP is complete when:
- ✅ Artists can create and host paid events
- ✅ Fans can discover and purchase tickets
- ✅ Live streaming works with ticket verification
- ✅ Chat functions during streams
- ✅ Payments process through Stripe
- ✅ Basic artist dashboard shows earnings
- ✅ App is deployed and accessible online

## Quick Start Commands

```bash
# Backend setup
cd backend
npm init -y
npm install express pg bcrypt jsonwebtoken cors dotenv stripe
npm install --save-dev nodemon

# Frontend setup
cd frontend
npm create vite@latest . -- --template react
npm install react-router-dom tailwindcss @daily-co/daily-react axios

# Database setup
psql -U postgres
CREATE DATABASE artist_streaming;
\c artist_streaming
# Then run the CREATE TABLE commands from above
```

## Important Notes for Claude Code

- **Build incrementally**: Complete one feature before moving to next
- **Test frequently**: After each endpoint/component, test it works
- **Follow the order**: Build Phase 1 → Phase 2 → Phase 3 → Phase 4
- **Keep it simple**: Don't add features not in this document
- **Ask before deviating**: If you think something should be different, explain why
- **Use free tiers**: Daily.co, Stripe test mode, Cloudinary, SendGrid all have free options

## Resources

- Daily.co Docs: https://docs.daily.co/
- Stripe Checkout: https://stripe.com/docs/payments/checkout
- PostgreSQL with Node: https://node-postgres.com/
- JWT Auth: https://jwt.io/introduction
- React Router: https://reactrouter.com/

---

**Remember**: The goal is a working MVP, not a perfect product. Focus on core functionality first!
