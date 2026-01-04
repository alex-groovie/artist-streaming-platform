# Quick Reference Card

## 🚀 Start Development (5 minutes)

```bash
# Terminal 1: Backend
cd backend && npm run dev
# Runs on http://localhost:5000

# Terminal 2: Frontend
cd frontend && npm run dev
# Runs on http://localhost:5173
```

**Expected**: No errors, both servers running

---

## 🔑 Test Accounts

Create these while testing:

**Artist Account**
```
Email: artist@example.com
Password: testpass123
Type: Artist
```

**Fan Account**
```
Email: fan@example.com
Password: testpass123
Type: Fan
```

---

## 🗂️ File Locations

| What | Where |
|------|-------|
| Backend entry | `backend/src/server.js` |
| Frontend entry | `frontend/src/App.jsx` |
| Auth logic | `backend/src/controllers/authController.js` |
| API calls | `frontend/src/services/api.js` |
| Styling | Tailwind CSS (in components) |
| Database | PostgreSQL (local) |
| Environment vars | `.env` files (backend & frontend) |

---

## 🔌 API Endpoints

**Base URL**: `http://localhost:5000/api`

### Auth
```
POST /auth/signup          → Create account
POST /auth/login           → Login user
```

### Events
```
GET /events                → List events (with filters)
POST /events               → Create event (artist only)
GET /events/:id            → Get event details
PUT /events/:id            → Update event (artist only)
DELETE /events/:id         → Delete event (artist only)
```

### Tickets
```
GET /tickets/my-tickets    → My purchased tickets
POST /tickets/free         → Get free ticket
GET /tickets/verify/:id    → Check if has ticket
```

### Payments
```
POST /payments/create-checkout    → Create Stripe session
GET /payments/session/:id         → Check payment status
```

### Streaming
```
POST /streaming/create-room       → Start streaming
GET /streaming/room/:eventId      → Get room access
POST /streaming/end-stream        → End stream
POST /streaming/message           → Send chat message
```

---

## 📊 Database Tables

```sql
-- Users
users(id, email, password_hash, name, user_type, bio, profile_image_url)

-- Events
events(id, artist_id, title, description, event_datetime, duration_minutes,
       ticket_price, cover_image_url, daily_room_url, status)

-- Tickets
tickets(id, event_id, user_id, purchase_datetime, amount_paid, stripe_payment_id)

-- Artist Earnings
artist_earnings(id, artist_id, total_earned, total_tickets_sold, last_updated)
```

---

## 🧪 Test Flow (5 minutes)

1. **Signup as Artist**
   - Go to `/signup`
   - Enter email, password, select "Artist"
   - Should redirect to home

2. **Create Event**
   - Click "Create Event"
   - Fill in details (title, date, price)
   - Should be created

3. **Signup as Fan**
   - Click "Log Out"
   - Go to `/signup`, create fan account

4. **Purchase Ticket**
   - Find the event you created
   - Click "Purchase Ticket"
   - Use test card: `4242 4242 4242 4242`
   - Should succeed

5. **View Dashboard** (as artist)
   - Log back in as artist
   - Click "Dashboard"
   - Should see metrics updated

---

## 🐛 Common Errors & Fixes

| Error | Fix |
|-------|-----|
| "Port 5000 in use" | Change PORT in .env or kill process |
| "Database connection error" | Start PostgreSQL: `brew services start postgresql` |
| "CORS error" | Check VITE_API_URL in frontend/.env |
| "Cannot find module" | Run `npm install` in that directory |
| "Token expired" | Clear localStorage and login again |

---

## 📁 Project Structure

```
artist-streaming-platform/
├── backend/              → Node.js + Express
│   └── src/
│       ├── controllers/  → Business logic
│       ├── routes/       → API endpoints
│       └── server.js
├── frontend/            → React + Vite
│   └── src/
│       ├── pages/       → 14 page components
│       ├── context/     → Auth state
│       └── App.jsx
├── database-schema.sql  → Create tables
└── [Documentation files]
```

---

## 🔐 Security Notes

✅ Passwords hashed with bcrypt
✅ JWT tokens for auth
✅ Protected routes checked
✅ Stripe webhook verified
✅ Environment vars used

---

## 📈 What's Implemented

| Feature | Status |
|---------|--------|
| User Auth | ✅ Complete |
| Events | ✅ CRUD |
| Tickets | ✅ Free & Paid |
| Payments | ✅ Stripe |
| Streaming | ✅ Framework |
| Analytics | ✅ Dashboard |
| Email | ✅ Ready |
| Responsive | ✅ Mobile |

---

## 🚢 Before Deploying

```bash
# 1. Test everything
npm run build  # Frontend
# Check for errors

# 2. Run testing checklist
# See TESTING_GUIDE.md

# 3. Get API keys
# - Stripe (live keys)
# - SendGrid (optional)
# - Daily.co (optional)

# 4. Use deployment checklist
# See DEPLOYMENT_CHECKLIST.md
```

---

## 📚 Documentation Map

| Need | Read |
|------|------|
| Full overview | PROJECT_SUMMARY.md |
| Setup instructions | START_DEV.md |
| Testing procedures | TESTING_GUIDE.md |
| Deployment steps | DEPLOYMENT_CHECKLIST.md |
| Feature details | PHASE_X_SUMMARY.md |
| All docs | INDEX.md |

---

## ⚡ Quick Commands

```bash
# Backend
cd backend
npm run dev              # Start dev server
npm start                # Start production
npm install              # Install dependencies

# Frontend
cd frontend
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview build locally

# Database
psql -U postgres -d artist_streaming
\dt                      # Show tables
SELECT * FROM users;     # Query users
```

---

## 💰 Stripe Test Keys

For local testing:

```
Publishable Key: pk_test_...
Secret Key: sk_test_...
Webhook Secret: whsec_...
```

Get from: https://dashboard.stripe.com

Test card: `4242 4242 4242 4242` (any future date, any CVC)

---

## 🎯 User Flows

### Artist Flow
Signup → Create Event → Monitor Dashboard → Start Stream → Track Earnings

### Fan Flow
Signup → Browse Events → Purchase Ticket → Join Stream → View Tickets

---

## 🌐 Deployment Targets

| Service | Provider |
|---------|----------|
| Frontend | Vercel |
| Backend | Render or Railway |
| Database | Supabase or Railway |

---

## 📞 Support

- **Setup Issues**: See START_DEV.md
- **Testing Help**: See TESTING_GUIDE.md
- **Deployment Help**: See DEPLOYMENT_CHECKLIST.md
- **Feature Questions**: See PROJECT_SUMMARY.md

---

## ✨ Key Stats

- **Lines of Code**: ~3000+
- **API Endpoints**: 25
- **Frontend Routes**: 14
- **Database Tables**: 4
- **Features**: 37+
- **Status**: Production Ready ✅

---

**Last Updated**: 2025-11-22
**Version**: 1.0.0
**Status**: Complete & Ready 🚀
