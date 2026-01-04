# Quick Start Guide for Development

## Prerequisites
- Node.js v18+
- PostgreSQL running locally
- Git (to navigate the project)

## Step 1: Set Up Database

### Create Database
```bash
psql -U postgres
```

In PostgreSQL terminal:
```sql
CREATE DATABASE artist_streaming;
\c artist_streaming
```

Then exit psql and run the schema:
```bash
psql -U postgres -d artist_streaming -f database-schema.sql
```

**Verify**: Connect to database and check tables exist
```bash
psql -U postgres -d artist_streaming
\dt
```

Expected tables: `users`, `events`, `tickets`, `artist_earnings`

---

## Step 2: Start Backend Server

Open a terminal and run:
```bash
cd backend
npm install  # (only needed first time)
npm run dev
```

**Expected Output**:
```
Server running on port 5000
```

**Quick Test**:
```bash
curl http://localhost:5000/health
# Should return: {"status":"ok"}
```

---

## Step 3: Start Frontend Server

Open a new terminal and run:
```bash
cd frontend
npm install  # (only needed first time)
npm run dev
```

**Expected Output**:
```
  VITE v4.x.x  ready in 123 ms

  ➜  Local:   http://localhost:5173/
```

---

## Step 4: Test the Application

1. Open http://localhost:5173 in your browser
2. You should see the home page
3. Try signing up as a new user
4. Check that you can log in and log out

---

## Common Issues & Solutions

### Issue: "Port 5000 already in use"
**Solution**: Kill the process or use a different port
```bash
# macOS/Linux - Find and kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or change PORT in backend/.env
PORT=5001
```

### Issue: "Database connection error"
**Solution**: Check PostgreSQL is running
```bash
# macOS with Homebrew
brew services start postgresql

# Verify connection
psql -U postgres -d artist_streaming
```

### Issue: "CORS error in browser console"
**Solution**: Verify VITE_API_URL in frontend/.env
```
VITE_API_URL=http://localhost:5000/api
```

### Issue: "Module not found" errors
**Solution**: Install dependencies
```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

### Issue: "Vite build failed"
**Solution**: Clear cache and reinstall
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

---

## Running Tests

See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for comprehensive testing procedures.

Quick test checklist:
- [ ] Signup as fan
- [ ] Signup as artist
- [ ] Login with correct credentials
- [ ] Try wrong password (should fail)
- [ ] Navigate to different pages
- [ ] Create event (as artist)
- [ ] View event details
- [ ] View dashboard (as artist)

---

## Development Workflow

### Terminal 1: Backend
```bash
cd backend
npm run dev
```

### Terminal 2: Frontend
```bash
cd frontend
npm run dev
```

### Browser
Open http://localhost:5173

---

## Useful Commands

### Reset Database
```bash
psql -U postgres
DROP DATABASE artist_streaming;
CREATE DATABASE artist_streaming;
\c artist_streaming
\q
psql -U postgres -d artist_streaming -f database-schema.sql
```

### View Logs
**Backend logs**: Check terminal running `npm run dev`

**Frontend logs**: Check browser console (F12 or Cmd+Option+I)

### Database Queries
```bash
psql -U postgres -d artist_streaming

# List users
SELECT id, email, name, user_type FROM users;

# List events
SELECT id, title, artist_id, status FROM events;

# List tickets
SELECT * FROM tickets;

# List earnings
SELECT * FROM artist_earnings;
```

---

## Next Steps

1. ✅ Database running
2. ✅ Backend running on port 5000
3. ✅ Frontend running on port 5173
4. ✅ Both can communicate (no CORS errors)

👉 Follow the [TESTING_GUIDE.md](./TESTING_GUIDE.md) to validate all features!

---

## Production Preparation

When ready to deploy:

1. Update environment variables for production
2. Follow [TESTING_GUIDE.md](./TESTING_GUIDE.md) deployment checklist
3. Set up Stripe live keys (not test keys)
4. Get SendGrid API key
5. Configure Daily.co API key
6. Deploy backend to Render/Railway
7. Deploy frontend to Vercel

See README.md for deployment recommendations.
