# Artist Streaming Platform - Setup Guide

## Prerequisites
- Node.js 16+ installed
- PostgreSQL 12+ installed and running
- Git

## Database Setup

### 1. Create Database
Open PostgreSQL terminal and run:
```bash
psql -U postgres
CREATE DATABASE artist_streaming;
\c artist_streaming
```

### 2. Create Schema
Run the schema file:
```bash
psql -U postgres -d artist_streaming -f database-schema.sql
```

Or manually execute the SQL commands in the psql terminal.

### 3. Verify Database
In psql:
```sql
\dt  -- Shows all tables
SELECT * FROM users;  -- Should be empty initially
```

## Backend Setup

### 1. Navigate to backend directory
```bash
cd backend
```

### 2. Configure .env
Edit `.env` file with your actual values:
```
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/artist_streaming
JWT_SECRET=your-super-secret-key-change-in-production
DAILY_API_KEY=your-daily-api-key
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
SENDGRID_API_KEY=your-sendgrid-key
FRONTEND_URL=http://localhost:5173
```

### 3. Start backend
```bash
npm run dev
```

The backend should start on `http://localhost:5000`

## Frontend Setup

### 1. Navigate to frontend directory
```bash
cd frontend
```

### 2. Configure .env
Edit `.env` file:
```
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
```

### 3. Start frontend
```bash
npm run dev
```

The frontend should start on `http://localhost:5173`

## Testing Authentication

### 1. Open browser
Navigate to `http://localhost:5173`

### 2. Create account
- Click "Sign Up"
- Fill in details (choose "Artist" or "Fan")
- Submit

### 3. Log in
- If signup succeeded, you'll be redirected home
- Log out and try logging back in

### 4. Verify in database
```sql
SELECT * FROM users;
SELECT * FROM artist_earnings;  -- Should have entries if you signed up as artist
```

## Troubleshooting

### Backend won't start
- Check if PostgreSQL is running
- Verify DATABASE_URL in .env is correct
- Check if port 5000 is already in use

### Frontend won't connect to backend
- Ensure backend is running on port 5000
- Check VITE_API_URL in frontend .env
- Check CORS is enabled in backend

### Database connection fails
- Verify PostgreSQL is running: `psql -U postgres`
- Check username/password in DATABASE_URL
- Ensure database exists: `psql -U postgres -l | grep artist_streaming`

## Next Steps

Once authentication is working:
1. Implement artist profiles
2. Build event management system
3. Add event discovery/search
4. Integrate Stripe payments
5. Add Daily.co streaming
6. Implement chat system
