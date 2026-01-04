# Artist Streaming Platform - Testing Guide

## Pre-Testing Checklist

### Environment Setup
- [ ] Node.js v18+ installed
- [ ] PostgreSQL running locally
- [ ] Database `artist_streaming` created
- [ ] Schema from `database-schema.sql` loaded
- [ ] `.env` files configured in backend and frontend
- [ ] All npm dependencies installed

### Services Required
- [ ] Stripe test account (for payment testing)
- [ ] Ngrok or Stripe CLI for webhook testing (optional)

---

## Phase 1: Server Startup Tests

### Backend Server
**File**: `backend/src/server.js`

```bash
cd backend
npm run dev
```

**Expected Results**:
- ✅ Server running on port 5000
- ✅ Health check: `GET http://localhost:5000/health` returns `{"status":"ok"}`
- ✅ No errors in console
- ✅ Database connection established

**Troubleshooting**:
- Port 5000 already in use: Change PORT in .env
- Database connection error: Check DATABASE_URL in .env
- Missing dependencies: Run `npm install`

---

### Frontend Server
**File**: `frontend/src/App.jsx`

```bash
cd frontend
npm run dev
```

**Expected Results**:
- ✅ App running on `http://localhost:5173`
- ✅ Home page loads without errors
- ✅ No console errors
- ✅ Navigation visible

**Troubleshooting**:
- Port 5173 in use: Vite will ask to use different port
- Build errors: Check `npm run build` output
- CORS errors: Verify `VITE_API_URL` in .env

---

## Phase 2: Authentication Tests

### Test 1: User Signup (Fan)
**Route**: `POST /api/auth/signup`

**Steps**:
1. Go to http://localhost:5173/signup
2. Fill form:
   - Email: `fan@example.com`
   - Password: `testpass123`
   - Name: `Test Fan`
   - User Type: Select "Fan"
3. Click "Sign Up"

**Expected Results**:
- ✅ No validation errors
- ✅ Redirected to home page
- ✅ User menu shows "Test Fan"
- ✅ JWT token saved in localStorage
- ✅ User record created in database

**Verify in Database**:
```sql
SELECT * FROM users WHERE email = 'fan@example.com';
```
Expected: 1 row with user_type = 'fan'

---

### Test 2: User Signup (Artist)
**Steps**:
1. Go to http://localhost:5173/signup
2. Fill form:
   - Email: `artist@example.com`
   - Password: `testpass123`
   - Name: `Test Artist`
   - User Type: Select "Artist"
3. Click "Sign Up"

**Expected Results**:
- ✅ User created with user_type = 'artist'
- ✅ Logged in and redirected
- ✅ Dashboard link appears in navigation

**Verify in Database**:
```sql
SELECT * FROM users WHERE email = 'artist@example.com';
SELECT * FROM artist_earnings WHERE artist_id = (SELECT id FROM users WHERE email = 'artist@example.com');
```
Expected: User row and artist_earnings row created

---

### Test 3: Login
**Route**: `POST /api/auth/login`

**Steps**:
1. Click "Log Out" if logged in
2. Go to http://localhost:5173/login
3. Enter credentials:
   - Email: `artist@example.com`
   - Password: `testpass123`
4. Click "Log In"

**Expected Results**:
- ✅ Login successful
- ✅ Redirected to home page
- ✅ User menu shows correct name
- ✅ JWT token refreshed

---

### Test 4: Protected Route Access
**Steps**:
1. Log out
2. Try to access http://localhost:5173/dashboard
3. Should be redirected to login

**Expected Results**:
- ✅ Unauthorized users cannot access protected routes
- ✅ Redirect to login works

---

## Phase 3: Artist Profile Tests

### Test 1: View Artist Profile
**Route**: `GET /api/artists/:id`

**Steps**:
1. As any user, go to http://localhost:5173/artists
2. Click on "Test Artist" card
3. Should go to http://localhost:5173/artist/[artist-id]

**Expected Results**:
- ✅ Artist name, bio displayed
- ✅ Profile image shows if set
- ✅ Stats displayed:
  - Total Events
  - Total Tickets Sold
  - Total Earned

---

### Test 2: Edit Own Profile
**Route**: `PUT /api/artists/profile`

**Steps**:
1. Log in as artist (artist@example.com)
2. Go to home page, click "Profile" link
3. Click "Edit Profile"
4. Change name to "Updated Artist Name"
5. Change bio to "Test bio"
6. Upload profile image (or use URL)
7. Click "Save Changes"

**Expected Results**:
- ✅ Profile updated
- ✅ Changes visible immediately
- ✅ Database record updated

**Verify in Database**:
```sql
SELECT name, bio FROM users WHERE email = 'artist@example.com';
```

---

## Phase 4: Event Management Tests

### Test 1: Create Event (Artist)
**Route**: `POST /api/events`

**Steps**:
1. Log in as artist
2. Click "Create Event" button
3. Fill form:
   - Title: `Test Concert`
   - Description: `Amazing live performance`
   - Date/Time: Tomorrow at 7:00 PM
   - Duration: 60 minutes
   - Ticket Price: $25.00
   - Cover Image: Upload or use URL
4. Click "Create Event"

**Expected Results**:
- ✅ Event created successfully
- ✅ Redirected to event detail page
- ✅ Event visible in database

**Verify in Database**:
```sql
SELECT * FROM events WHERE title = 'Test Concert';
```

---

### Test 2: Browse Events
**Route**: `GET /api/events`

**Steps**:
1. Go to http://localhost:5173/events
2. Should see "Test Concert" in list
3. Try search: type "Test" in search box
4. Try filter: Price range, Status

**Expected Results**:
- ✅ Events displayed with pagination
- ✅ Search filters work
- ✅ Event cards show: title, artist, date, price, tickets sold

---

### Test 3: View Event Details
**Route**: `GET /api/events/:id`

**Steps**:
1. Click on event card from events list
2. Should show full event details

**Expected Results**:
- ✅ Event info displayed
- ✅ Artist name with link to profile
- ✅ Full description
- ✅ Correct date/time
- ✅ Correct price
- ✅ Buttons appropriate for user role

---

### Test 4: Edit Event (Artist)
**Route**: `PUT /api/events/:id`

**Steps**:
1. Log in as event creator
2. Go to event detail page
3. Click "Edit Event"
4. Change title to "Updated Concert"
5. Click "Update Event"

**Expected Results**:
- ✅ Event updated
- ✅ Changes reflected immediately
- ✅ Only event creator can edit

---

### Test 5: Delete Event (Artist)
**Route**: `DELETE /api/events/:id`

**Steps**:
1. Log in as event creator
2. Go to event detail page
3. Click "Delete Event"
4. Confirm deletion

**Expected Results**:
- ✅ Event deleted
- ✅ Redirected to events list
- ✅ Event no longer in list
- ✅ Only event creator can delete

---

## Phase 5: Ticketing & Payments Tests

### Test 1: Get Free Ticket
**Route**: `POST /api/tickets/free`

**Steps**:
1. Log in as fan (fan@example.com)
2. Find event with price = $0
3. Create free event first:
   - Log in as artist
   - Create event with price $0
4. Go to event detail
5. Click "Get Ticket" (for free event)

**Expected Results**:
- ✅ Ticket created immediately
- ✅ "My Tickets" page shows ticket
- ✅ Can now join stream
- ✅ Can't get duplicate ticket (error message)

**Verify in Database**:
```sql
SELECT * FROM tickets
WHERE user_id = (SELECT id FROM users WHERE email = 'fan@example.com')
AND event_id = [event_id];
```

---

### Test 2: Stripe Checkout (Paid Ticket)
**Route**: `POST /api/payments/create-checkout`

**Steps**:
1. Log in as fan
2. Find paid event (Test Concert - $25)
3. Click "Purchase Ticket"
4. Stripe checkout page opens
5. Use test card: `4242 4242 4242 4242`
   - Expiry: Any future date (e.g., 12/25)
   - CVC: Any 3 digits (e.g., 123)
6. Complete payment

**Expected Results**:
- ✅ Redirect to `/checkout/success`
- ✅ Success page shows payment status
- ✅ Ticket created automatically
- ✅ Artist earnings updated

**Verify in Database**:
```sql
SELECT * FROM tickets
WHERE user_id = (SELECT id FROM users WHERE email = 'fan@example.com')
AND event_id = [paid_event_id];

SELECT total_earned, total_tickets_sold FROM artist_earnings
WHERE artist_id = [artist_id];
```

---

### Test 3: View My Tickets
**Route**: `GET /api/tickets/my-tickets`

**Steps**:
1. Log in as fan with tickets
2. Go to http://localhost:5173/my-tickets
3. Should see two sections:
   - Upcoming Events (future dates)
   - Past Events (past dates)

**Expected Results**:
- ✅ All purchased tickets displayed
- ✅ Correct event info shown
- ✅ Amount paid displays correctly
- ✅ Upcoming vs Past separated
- ✅ "Join Stream" button for upcoming events

---

### Test 4: Payment Webhook (Advanced)
**Requirements**: Stripe CLI or Ngrok

**Steps**:
1. Set up Stripe CLI:
   ```bash
   stripe login
   stripe listen --forward-to localhost:5000/api/payments/webhook
   ```
2. Note the signing secret
3. Update `.env` with `STRIPE_WEBHOOK_SECRET`
4. Complete a payment from Test 2
5. Check Stripe CLI output for webhook events

**Expected Results**:
- ✅ Webhook received
- ✅ Ticket created on payment completion
- ✅ Artist earnings updated
- ✅ No console errors

---

## Phase 6: Analytics Dashboard Tests

### Test 1: View Dashboard
**Route**: `GET /dashboard`

**Steps**:
1. Log in as artist
2. Click "Dashboard" link in nav
3. Go to http://localhost:5173/dashboard

**Expected Results**:
- ✅ Page loads without errors
- ✅ 4 metric cards displayed:
  - Total Earnings (should match artist_earnings.total_earned)
  - Total Tickets Sold (should match artist_earnings.total_tickets_sold)
  - Total Events Created (count of events)
  - Upcoming Events (count of upcoming status)

---

### Test 2: Dashboard Metrics Accuracy
**Verify Manual Calculations**:

If artist created 2 events and sold 3 tickets ($25 each):
- Expected Total Earnings: $75
- Expected Tickets Sold: 3
- Expected Total Events: 2
- Expected Upcoming: 1 (if one event already passed)

**Check Database**:
```sql
SELECT
  ae.total_earned,
  ae.total_tickets_sold,
  COUNT(DISTINCT e.id) as event_count,
  SUM(CASE WHEN e.event_datetime > NOW() THEN 1 ELSE 0 END) as upcoming
FROM artist_earnings ae
LEFT JOIN events e ON e.artist_id = ae.artist_id
WHERE ae.artist_id = [artist_id]
GROUP BY ae.artist_id;
```

---

### Test 3: Dashboard Event Lists
**Steps**:
1. View dashboard
2. Check "Upcoming Events" section
3. Check "Past Events" section

**Expected Results**:
- ✅ Events sorted by date
- ✅ Correct countdown timer for upcoming
- ✅ Revenue shown per event
- ✅ "View Details" and "Start Stream" buttons work

---

## Phase 7: Streaming Tests

### Test 1: Stream Access Control
**Steps**:
1. Create event as artist (not started)
2. Log in as different fan WITHOUT ticket
3. Try to access `/streaming/[event_id]`

**Expected Results**:
- ✅ Access Denied message shown
- ✅ Button to "Go to Event" page
- ✅ Can't access stream without ticket

---

### Test 2: Artist Stream Setup
**Steps**:
1. Log in as event creator
2. Go to event detail
3. Click "Start Streaming"
4. Go to `/start-stream/[event_id]`

**Expected Results**:
- ✅ Event details shown
- ✅ Equipment checklist displayed
- ✅ Instructions visible
- ✅ "Start Live Stream" button present

---

### Test 3: Stream Page Loading
**Steps**:
1. Click "Start Live Stream"
2. Redirected to `/streaming/[event_id]`

**Expected Results**:
- ✅ Video placeholder displayed
- ✅ Live Chat section visible
- ✅ Message input box works
- ✅ Event information shown
- ✅ Artist sees "End Stream" button
- ✅ Fans see read-only chat (if implemented)

---

### Test 4: Chat Functionality
**Steps**:
1. On streaming page, type message in chat
2. Press Enter or click Send

**Expected Results**:
- ✅ Message appears in chat
- ✅ User name shown
- ✅ Messages scroll to bottom
- ✅ Multiple messages display correctly

---

### Test 5: End Stream (Artist)
**Steps**:
1. As artist on streaming page
2. Click "End Stream" button
3. Confirm action

**Expected Results**:
- ✅ Stream ends
- ✅ Redirected to event detail page
- ✅ Event status changed to 'ended'
- ✅ Stream becomes inaccessible

---

## Email Testing (Phase 5)

### Note: Email requires SendGrid setup
These templates are ready but need API configuration

### Email Templates Created:
1. **Welcome Email** - Sent on signup
2. **Ticket Confirmation** - Sent on ticket purchase
3. **Event Reminder** - Scheduled for 1 hour before event
4. **Event Creation** - Sent when artist creates event

### To Enable Email:
1. Get SendGrid API key
2. Add to .env: `SENDGRID_API_KEY=sk_...`
3. Update EMAIL_USER in .env
4. Restart backend

---

## Full User Flow Test (End-to-End)

### Scenario 1: Artist Creates and Streams
```
1. Create new artist account
2. Create event with title "Test Concert"
3. Set price $25, date tomorrow, 60 min
4. Go to event detail
5. Click "Start Streaming"
6. Review checklist
7. Click "Start Live Stream"
8. Send test message
9. End stream
10. Check dashboard - earnings updated
```

**Expected Result**: ✅ All steps succeed, no errors

---

### Scenario 2: Fan Purchases and Attends
```
1. Create new fan account
2. Browse events
3. Find "Test Concert"
4. Click "Purchase Ticket"
5. Use test card 4242...
6. Complete payment
7. Go to "My Tickets"
8. See ticket listed
9. Click "Join Stream"
10. View stream and chat
11. Send message
```

**Expected Result**: ✅ All steps succeed, payment processes

---

## Error Handling Tests

### Test 1: Invalid Login
```
Email: artist@example.com
Password: wrongpassword
```
**Expected**: Error message shown, not logged in

### Test 2: Duplicate Email Signup
```
Email: artist@example.com (already exists)
Password: newpass123
```
**Expected**: Error message shown, account not created

### Test 3: Non-existent Event
```
Visit: http://localhost:5173/event/99999
```
**Expected**: 404 error or "Event not found" message

### Test 4: Unauthorized Edit
```
1. Log in as different artist
2. Try to edit another artist's event
3. Send PUT request to /api/events/[other-event-id]
```
**Expected**: 403 Forbidden error

---

## Performance Tests

### Backend Response Times
- `GET /api/events` - Should be < 200ms
- `POST /api/auth/login` - Should be < 100ms
- `GET /api/artists/:id` - Should be < 100ms

### Frontend Load Times
- Home page - Should load in < 2s
- Events page - Should load in < 2s
- Dashboard - Should load in < 1s

**Test with**: Browser DevTools Network tab

---

## Database Integrity Tests

### Check all tables populated correctly
```sql
SELECT 'users' as table_name, COUNT(*) as count FROM users
UNION
SELECT 'events', COUNT(*) FROM events
UNION
SELECT 'tickets', COUNT(*) FROM tickets
UNION
SELECT 'artist_earnings', COUNT(*) FROM artist_earnings;
```

### Verify foreign key relationships
```sql
-- Check orphaned tickets
SELECT * FROM tickets WHERE event_id NOT IN (SELECT id FROM events);
SELECT * FROM tickets WHERE user_id NOT IN (SELECT id FROM users);

-- Check orphaned events
SELECT * FROM events WHERE artist_id NOT IN (SELECT id FROM users);
```

**Expected**: No orphaned records

---

## Deployment Readiness Checklist

- [ ] All Phase tests passed
- [ ] No console errors or warnings
- [ ] Database can be recreated from schema
- [ ] All environment variables documented
- [ ] Stripe test keys working
- [ ] CORS properly configured
- [ ] JWT secret configured
- [ ] Error messages are user-friendly
- [ ] UI is responsive on mobile
- [ ] Load times acceptable
- [ ] Security checks passed

---

## Troubleshooting Guide

### "Cannot GET /api/..."
- Backend server not running
- API URL in frontend .env incorrect
- Route not defined in server.js

### "Token expired" or "Unauthorized"
- JWT_SECRET changed
- Token not in localStorage
- Authorization header not sent correctly

### "Database connection error"
- PostgreSQL not running: `brew services start postgresql`
- DATABASE_URL incorrect in .env
- Database doesn't exist: Create it first

### "CORS error"
- Backend CORS not enabled
- Frontend URL not in CORS whitelist
- Check server.js cors configuration

### "Payment failed"
- Test mode key instead of live key
- Stripe account not set up properly
- Webhook not configured correctly

---

## Next Steps

After all tests pass:
1. Document any bugs or issues found
2. Fix any failing tests
3. Run full deployment checklist
4. Set up production environment variables
5. Deploy backend to Render/Railway
6. Deploy frontend to Vercel
7. Set up production database

Good luck! 🚀
