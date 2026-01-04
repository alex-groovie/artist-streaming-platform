# Quick Start Guide - StreamArtist Platform

## Current Status
✅ All servers running and verified

**Current Access URLs:**
- **Frontend:** http://localhost:5174
- **Backend API:** http://localhost:3001/api
- **Health Check:** http://localhost:3001/health

---

## Server Processes

### Backend Server
```bash
cd /Users/imac/artist-streaming-platform/backend
node src/server.js
# Runs on port 3001
```

### Frontend Dev Server
```bash
cd /Users/imac/artist-streaming-platform/frontend
npm run dev
# Runs on port 5174 (or next available)
```

### Stop Servers
```bash
# Kill all node processes
pkill -f "node.*server.js"
pkill -f "vite"
```

---

## Test Credentials

### Artist Account
```
Email: testartist@example.com
Password: (use your preferred test password)
Role: Artist
```

### Test Stripe Card (Development Only)
```
Number: 4242 4242 4242 4242
Exp: Any future date
CVC: Any 3 digits
```

---

## API Endpoints Summary

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/health` | GET | Server health check |
| `/api/auth/signup` | POST | User registration |
| `/api/auth/login` | POST | User login |
| `/api/events` | GET | Get all events |
| `/api/events/:id` | GET | Get event details |
| `/api/artists` | GET | Get all artists |
| `/api/tickets` | GET | Get user tickets |
| `/api/payments/checkout` | POST | Create Stripe session |
| `/api/streaming/create-room` | POST | Create Daily.co room |

---

## Key Features Enabled

✅ **User Authentication**
- JWT-based auth with bcrypt password hashing
- Login/Signup pages styled with modern dark theme

✅ **Event Management**
- Create events (artists only)
- Browse and search events
- View event details with artist info

✅ **Payment Processing**
- Stripe integration (test mode)
- Checkout session creation
- Ticket purchase confirmation

✅ **Video Streaming**
- Daily.co integration
- Real-time room creation
- Chat and screenshare enabled

✅ **Modern UI**
- Dark theme on all pages
- Cyan accent colors
- Responsive design
- Tailwind CSS styling

---

## Database Info

**Type:** PostgreSQL
**Host:** railway.proxy.rlwy.net
**Database:** railway
**Port:** 15942

**Tables:**
- `users` - User accounts
- `events` - Artist events
- `tickets` - Purchased tickets
- `artist_earnings` - Revenue tracking

---

## Verification Commands

### Check backend
```bash
curl http://localhost:3001/health
# Expected: {"status":"ok"}
```

### Check frontend
```bash
curl http://localhost:5174 | grep -i "streamartist"
# Expected: Page title contains "StreamArtist"
```

### Get events
```bash
curl http://localhost:3001/api/events
# Expected: JSON array of events
```

---

## Common Issues & Solutions

### Port Already in Use
- **Backend (3001):** Check for other Node processes
- **Frontend (5174):** Vite auto-switches to next available port

### API Not Responding
- Verify backend is running: `node src/server.js`
- Check .env file has DATABASE_URL

### Database Connection Failed
- Verify DATABASE_URL in backend/.env
- Check internet connection to Railway
- Try connecting to psql directly

### Stripe Not Working
- Verify STRIPE_SECRET_KEY starts with `sk_test_`
- Check STRIPE_PUBLISHABLE_KEY in frontend/.env
- Use Stripe test cards only (4242...)

### Daily.co Issues
- Verify DAILY_API_KEY in backend/.env
- Check API key format (64 characters)
- Ensure room name format is correct

---

## Next Steps

1. **Open http://localhost:5174 in browser**
2. **Create an artist account**
3. **Create a test event**
4. **Purchase a ticket with Stripe test card**
5. **Start a test stream with Daily.co**

---

## File Locations

```
/Users/imac/artist-streaming-platform/
├── backend/
│   ├── .env (API keys & database)
│   ├── src/
│   │   ├── server.js (main server)
│   │   ├── controllers/ (business logic)
│   │   ├── routes/ (API endpoints)
│   │   └── config/ (configuration)
│   └── node_modules/
├── frontend/
│   ├── .env (API URL & Stripe key)
│   ├── src/
│   │   ├── pages/ (React pages)
│   │   ├── components/ (React components)
│   │   ├── services/ (API calls)
│   │   └── context/ (state management)
│   └── node_modules/
└── docs/ (documentation)
```

---

## Integration Status

- ✅ Express.js backend
- ✅ React frontend with Vite
- ✅ PostgreSQL database
- ✅ Stripe payment processing
- ✅ Daily.co video streaming
- ✅ JWT authentication
- ✅ Modern dark theme UI

**Everything is ready to go!**

---

*Last Updated: November 22, 2025*
