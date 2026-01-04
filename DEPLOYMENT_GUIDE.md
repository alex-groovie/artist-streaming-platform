# Artist Streaming Platform - Deployment Guide

## Overview

Your Artist Streaming Platform is ready for production! This guide covers deploying to Railway (backend) and Vercel (frontend).

**Current Status:**
- ✅ Backend: Express.js with PostgreSQL
- ✅ Frontend: React + Vite
- ✅ Database: Railway PostgreSQL (already running)
- ✅ APIs Configured: Stripe, Daily.co, (SendGrid ready)
- ✅ All features tested and working

---

## Part 1: Backend Deployment to Railway

### Step 1: Prepare Backend for Production

1. **Update environment variables** for production:
   ```bash
   # backend/.env (update these for production)
   PORT=3001
   NODE_ENV=production

   # Database (already using Railway)
   DATABASE_URL=postgresql://...

   # JWT Secret (CHANGE THIS!)
   JWT_SECRET=your-strong-random-secret-key-here-min-32-chars

   # Stripe (update to live keys when ready)
   STRIPE_SECRET_KEY=sk_live_xxxxx (when going live)
   STRIPE_WEBHOOK_SECRET=whsec_live_xxxxx

   # Daily.co (production key if available)
   DAILY_API_KEY=your-production-daily-api-key

   # Frontend URL (UPDATE to your Vercel domain)
   FRONTEND_URL=https://your-app.vercel.app

   # Email
   SENDGRID_API_KEY=your-sendgrid-key
   ```

2. **Verify package.json has production build script:**
   ```json
   {
     "scripts": {
       "start": "node src/server.js",
       "dev": "nodemon src/server.js"
     }
   }
   ```

### Step 2: Deploy to Railway

**Option A: Using Railway CLI (Recommended)**

1. Install Railway CLI: https://railway.app/docs/cli/install
2. From backend directory:
   ```bash
   cd backend
   railway login
   railway init
   railway up
   ```

**Option B: Using Railway Dashboard**

1. Go to: https://railway.app/dashboard
2. Click "New Project" → "Deploy from GitHub"
3. Select your repository
4. Railway auto-detects Node.js app
5. Add PostgreSQL plugin (optional - you already have one)
6. Deploy!

### Step 3: Configure Railway Environment Variables

In Railway Dashboard:
1. Go to your backend project
2. Click "Variables" tab
3. Add all variables from your `.env` file:
   - `DATABASE_URL` (already set)
   - `JWT_SECRET`
   - `STRIPE_SECRET_KEY`
   - `DAILY_API_KEY`
   - `SENDGRID_API_KEY`
   - `FRONTEND_URL` (set to your Vercel URL)

**Important:** Never commit `.env` files to git!

### Step 4: Get Your Backend URL

After deployment, Railway gives you a public URL like:
```
https://artistplatform-production.up.railway.app
```

Save this - you'll need it for the frontend!

---

## Part 2: Frontend Deployment to Vercel

### Step 1: Prepare Frontend for Production

1. **Update environment variables:**
   ```
   # frontend/.env.production
   VITE_API_URL=https://your-backend-railway-url/api
   VITE_STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx (when ready)
   ```

2. **Verify build works locally:**
   ```bash
   cd frontend
   npm run build
   npm run preview
   ```

### Step 2: Deploy to Vercel

**Option A: Using Vercel CLI (Simplest)**

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Deploy from frontend directory:
   ```bash
   cd frontend
   vercel
   ```

3. Answer prompts:
   - Team: Personal
   - Project name: artist-streaming-platform
   - Framework: Vite
   - Build command: `npm run build`
   - Install command: `npm install`

**Option B: Using Vercel Dashboard**

1. Go to: https://vercel.com/new
2. Import from GitHub
3. Select your repository
4. Vercel auto-detects Vite config
5. Add environment variables
6. Deploy!

### Step 3: Configure Vercel Environment Variables

In Vercel Dashboard:
1. Go to your project settings
2. Environment Variables section
3. Add:
   ```
   VITE_API_URL=https://your-backend-railway-url/api
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxx (or pk_live_xxx)
   ```

### Step 4: Get Your Frontend URL

Vercel gives you a URL like:
```
https://artist-streaming-platform.vercel.app
```

---

## Part 3: Update Backend for Frontend URL

Once you have your Vercel URL:

1. Go back to Railway Dashboard
2. Update `FRONTEND_URL` variable:
   ```
   FRONTEND_URL=https://your-app.vercel.app
   ```
3. Redeploy backend

---

## Part 4: Testing Production Deployment

### Test Checklist

- [ ] Frontend loads at your Vercel URL
- [ ] Backend health check responds: `https://your-backend-url/health`
- [ ] Can signup/login
- [ ] Can create an event (as artist)
- [ ] Can browse events
- [ ] Can purchase ticket with Stripe
- [ ] Can create streaming room
- [ ] Can access stream as fan
- [ ] No CORS errors in browser console

### Test Commands

```bash
# Test backend
curl https://your-backend-url/health

# Test API connectivity
curl https://your-backend-url/api/events

# Check CORS is working
curl -H "Origin: https://your-app.vercel.app" \
     https://your-backend-url/health
```

---

## Part 5: Production Checklist

### Security
- [ ] Change JWT_SECRET to strong random string
- [ ] Enable HTTPS (both Vercel and Railway do this automatically)
- [ ] Set NODE_ENV=production
- [ ] Remove debug logging from code
- [ ] Use environment variables for all secrets

### Performance
- [ ] Enable caching in frontend
- [ ] Optimize images
- [ ] Enable gzip compression (automatic on Vercel/Railway)
- [ ] Monitor database performance

### Monitoring
- [ ] Set up error tracking (Sentry, LogRocket, etc.)
- [ ] Monitor API response times
- [ ] Check database connection pool
- [ ] Set up uptime monitoring

### Database
- [ ] Backup strategy (Railway provides automated backups)
- [ ] Monitor database size
- [ ] Set up alerts for connection issues

---

## Part 6: Domain Setup (Optional)

To use your own domain instead of `vercel.app` or `railway.app`:

### With Vercel
1. Go to project settings
2. Domains tab
3. Add your domain
4. Follow DNS instructions

### With Railway
1. Go to project settings
2. Custom Domains
3. Add your domain
4. Update DNS records

---

## Common Production Issues & Solutions

### Issue: CORS Errors in Production
**Solution:** Update `FRONTEND_URL` in backend .env
```
FRONTEND_URL=https://your-production-frontend-url
```

### Issue: Stripe Payments Not Working
**Solution:** Update to live Stripe keys
```
STRIPE_SECRET_KEY=sk_live_xxx
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
```

### Issue: Daily.co Streaming Fails
**Solution:** Verify API key is correct in Railway variables
```
DAILY_API_KEY=your-api-key
```

### Issue: Database Connection Fails
**Solution:** Check DATABASE_URL is set in Railway variables
```
DATABASE_URL=postgresql://...
```

---

## Monitoring & Maintenance

### Set up Logging
1. Use Railway's built-in logs
2. Check real-time logs in Railway Dashboard
3. Set up alerts for errors

### Regular Maintenance
- Check database size monthly
- Review error logs weekly
- Monitor API response times
- Update dependencies quarterly

### Scaling
When you need more performance:
1. Upgrade Railway plan for more resources
2. Add Redis caching (Redis plugin in Railway)
3. Set up CDN for static assets (Vercel + Cloudflare)
4. Consider read replicas for database

---

## After Deployment

### Tell Your Users About Your App
1. Share the Vercel URL
2. Promote on social media
3. Ask for feedback
4. Monitor error logs

### Keep Track of What's Live
```
Backend:  https://artistplatform-production.up.railway.app
Frontend: https://artist-streaming-platform.vercel.app
Database: Railway PostgreSQL (managed)
```

---

## Still Need Help?

- Railway Docs: https://railway.app/docs
- Vercel Docs: https://vercel.com/docs
- Node.js Best Practices: https://nodejs.org/en/docs/guides/nodejs-docker-webapp/

---

## Quick Deployment Summary

```bash
# Backend (Railway)
1. railway login
2. cd backend && railway init && railway up
3. Set environment variables in Railway Dashboard
4. Get backend URL

# Frontend (Vercel)
1. vercel login
2. cd frontend && vercel
3. Set environment variables in Vercel
4. Get frontend URL

# Verify
1. Both apps running
2. No CORS errors
3. Tests passing
4. Ready for users!
```

---

**Your platform is production-ready! 🚀**
