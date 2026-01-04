# Deployment Checklist

Use this checklist to ensure everything is ready before deploying to production.

---

## Pre-Deployment Verification

### Code Quality
- [ ] No `console.log()` statements in production code
- [ ] No commented-out code left behind
- [ ] No TODO or FIXME comments without context
- [ ] All error messages are user-friendly
- [ ] No hardcoded secrets or credentials
- [ ] All environment variables use .env files

### Testing (See TESTING_GUIDE.md)
- [ ] All authentication tests pass
- [ ] All event management tests pass
- [ ] All payment tests pass
- [ ] All dashboard tests pass
- [ ] All streaming access control tests pass
- [ ] Error handling tests pass
- [ ] Database integrity verified

### Security Audit
- [ ] Password hashing: bcrypt with 10 salt rounds ✅
- [ ] JWT implementation: Bearer token in Authorization header ✅
- [ ] Protected routes: All sensitive endpoints require auth ✅
- [ ] CORS configured properly
- [ ] No SQL injection vulnerabilities
- [ ] No XSS vulnerabilities
- [ ] Environment variables not exposed in frontend
- [ ] Stripe webhook signature verification enabled
- [ ] API rate limiting considered

### Performance
- [ ] Database queries optimized
- [ ] No N+1 query problems
- [ ] Frontend bundle size acceptable
- [ ] Images optimized
- [ ] Unnecessary dependencies removed
- [ ] API response times < 500ms

---

## Backend Deployment (Render/Railway)

### Pre-Deployment
- [ ] All npm dependencies in package.json
- [ ] `npm run dev` works locally
- [ ] Database schema file ready
- [ ] Environment variables documented
- [ ] Error logging configured

### Environment Variables (Backend)
Set these in your hosting provider:

```
PORT=5000
DATABASE_URL=postgresql://[user]:[password]@[host]:[port]/[database]
JWT_SECRET=[generate-new-random-secret]
DAILY_API_KEY=[get-from-daily.co]
STRIPE_SECRET_KEY=[get-from-stripe]
STRIPE_WEBHOOK_SECRET=[get-from-stripe]
SENDGRID_API_KEY=[get-from-sendgrid]
CLOUDINARY_CLOUD_NAME=[get-from-cloudinary]
CLOUDINARY_API_KEY=[get-from-cloudinary]
CLOUDINARY_API_SECRET=[get-from-cloudinary]
FRONTEND_URL=https://[your-frontend-domain]
```

### Render Deployment Steps
1. [ ] Create account on Render.com
2. [ ] Connect GitHub repository
3. [ ] Create new Web Service
4. [ ] Set Build Command: `npm install`
5. [ ] Set Start Command: `npm start` (or `node src/server.js`)
6. [ ] Add environment variables
7. [ ] Deploy and wait for success
8. [ ] Test health endpoint: `https://[service-name].onrender.com/health`

### Railway Deployment Steps
1. [ ] Create account on Railway.app
2. [ ] Create new project
3. [ ] Connect GitHub repository
4. [ ] Create Database service (PostgreSQL)
5. [ ] Create Web service for backend
6. [ ] Set environment variables
7. [ ] Deploy
8. [ ] Test health endpoint

### Database Setup (Production)
- [ ] Create PostgreSQL database
- [ ] Run `database-schema.sql` on production database
- [ ] Verify all tables created
- [ ] Set strong database password
- [ ] Enable SSL/TLS connection
- [ ] Configure database backups

### Post-Deployment Testing
- [ ] Health check endpoint works
- [ ] Can connect to database from backend
- [ ] All API endpoints accessible
- [ ] Stripe webhook endpoint reachable
- [ ] CORS headers correct for frontend domain
- [ ] Error responses are proper HTTP status codes

---

## Frontend Deployment (Vercel)

### Pre-Deployment
- [ ] `npm run build` works without errors
- [ ] No broken links
- [ ] All images load
- [ ] Responsive on mobile
- [ ] All routes work
- [ ] Environment variables in .env.production

### Environment Variables (Frontend)
```
VITE_API_URL=https://[your-backend-domain]/api
VITE_STRIPE_PUBLISHABLE_KEY=[get-from-stripe]
```

### Build Verification
```bash
cd frontend
npm run build
npm run preview
```

Open http://localhost:4173 and test manually

### Vercel Deployment Steps
1. [ ] Create account on Vercel.com
2. [ ] Connect GitHub repository
3. [ ] Select `frontend` directory as root
4. [ ] Set Build Command: `npm run build`
5. [ ] Set Output Directory: `dist`
6. [ ] Add environment variables
7. [ ] Deploy
8. [ ] Test application on Vercel domain

### Post-Deployment Testing
- [ ] Home page loads
- [ ] Can signup/login (connects to backend)
- [ ] Can view events
- [ ] Stripe payment flow works
- [ ] Dashboard displays correctly
- [ ] No 404 errors on navigation
- [ ] Mobile responsive

---

## Database Deployment

### Supabase Setup (Recommended)
1. [ ] Create account on Supabase.com
2. [ ] Create new project
3. [ ] Get PostgreSQL connection string
4. [ ] Run `database-schema.sql` in SQL Editor
5. [ ] Verify tables created
6. [ ] Add connection string to backend .env
7. [ ] Test connection from backend

### Railway PostgreSQL Setup
1. [ ] Create PostgreSQL service in Railway
2. [ ] Get DATABASE_URL from service
3. [ ] Add to backend environment variables
4. [ ] Run `database-schema.sql`
5. [ ] Enable backups
6. [ ] Set retention policy

### Database Backups
- [ ] Automated backups configured
- [ ] Retention period set (minimum 7 days)
- [ ] Test restore process
- [ ] Document backup location

### Database Monitoring
- [ ] Monitor connection pool usage
- [ ] Monitor query performance
- [ ] Set up alerts for high CPU/memory
- [ ] Monitor disk space

---

## Payment Processing (Stripe)

### Stripe Account Setup
- [ ] Stripe account created
- [ ] Live keys obtained (not test keys)
- [ ] Live Secret Key added to production .env
- [ ] Live Publishable Key added to frontend .env

### Webhook Configuration
- [ ] Webhook endpoint: `https://[backend-domain]/api/payments/webhook`
- [ ] Endpoint created in Stripe dashboard
- [ ] Signing secret obtained and added to .env
- [ ] Webhook tested with sample events
- [ ] All relevant events subscribed to:
  - `checkout.session.completed`
  - `charge.failed`

### Payment Testing
- [ ] Test payment with live card works
- [ ] Webhook triggers correctly
- [ ] Ticket created on successful payment
- [ ] Artist earnings updated
- [ ] Email confirmation sent (if configured)

### Production Safety
- [ ] Only live keys in production
- [ ] Webhook signature verification enabled
- [ ] Sensitive data not logged
- [ ] Error messages don't expose card info
- [ ] PCI compliance measures in place

---

## Email Setup (SendGrid)

### SendGrid Account
- [ ] Account created at SendGrid.com
- [ ] API key generated
- [ ] Sender email verified
- [ ] Domain authenticated (optional but recommended)

### Backend Configuration
- [ ] SENDGRID_API_KEY added to .env
- [ ] EMAIL_USER set to verified sender
- [ ] Email templates created (welcome, confirmation, reminder, notification)
- [ ] Email service tested locally

### Production Email Testing
- [ ] Test account signup sends welcome email
- [ ] Test payment sends confirmation email
- [ ] Test event creation sends notification
- [ ] Email templates display correctly
- [ ] Links in emails work
- [ ] No emails go to spam folder

---

## Video Streaming (Daily.co)

### Daily.co Account
- [ ] Account created at Daily.co
- [ ] API key generated
- [ ] Domain added to allowed origins
- [ ] Session tokens configured

### Backend Configuration
- [ ] DAILY_API_KEY added to production .env
- [ ] Room creation endpoint working
- [ ] Token generation working

### Frontend Configuration
- [ ] Daily.co SDK integrated (optional)
- [ ] Video player can be embedded
- [ ] Room URL from backend working
- [ ] Token exchange working

### Production Testing
- [ ] Can create streaming room
- [ ] Can join stream with valid token
- [ ] Can't join without ticket
- [ ] Chat working during stream
- [ ] Stream can be ended

---

## Image Upload (Cloudinary)

### Cloudinary Account
- [ ] Account created at Cloudinary.com
- [ ] Cloud name obtained
- [ ] API key and secret obtained
- [ ] Upload folder created (optional)

### Configuration
- [ ] CLOUDINARY_CLOUD_NAME added to backend .env
- [ ] CLOUDINARY_API_KEY added to backend .env
- [ ] CLOUDINARY_API_SECRET added to backend .env

### Testing
- [ ] Can upload event cover image
- [ ] Can upload artist profile image
- [ ] Images display correctly
- [ ] Images are served from CDN

---

## Monitoring & Analytics

### Error Tracking
- [ ] Sentry or similar service configured (optional)
- [ ] Error notifications enabled
- [ ] Critical errors alert immediately

### Logging
- [ ] Backend logs written to file or service
- [ ] Frontend errors logged to console/service
- [ ] User actions logged (optional)
- [ ] Payment events logged

### Performance Monitoring
- [ ] Response time monitoring
- [ ] Database query performance monitored
- [ ] Frontend Core Web Vitals monitored
- [ ] API usage tracking

### Uptime Monitoring
- [ ] Uptime monitoring service configured
- [ ] Alerts set for downtime
- [ ] Status page configured (optional)

---

## Security in Production

### HTTPS & SSL
- [ ] All traffic uses HTTPS
- [ ] SSL certificate auto-renewed
- [ ] Strict Transport Security header enabled
- [ ] No mixed content (HTTP + HTTPS)

### Authentication
- [ ] JWT_SECRET is strong and unique
- [ ] JWT_SECRET different from development
- [ ] Token expiration set appropriately
- [ ] Refresh token strategy implemented (optional)

### API Security
- [ ] CORS properly configured for production domain
- [ ] Rate limiting configured
- [ ] Input validation on all endpoints
- [ ] Output validation/escaping for XSS prevention
- [ ] SQL injection prevention measures

### Secrets Management
- [ ] No secrets in GitHub repository
- [ ] .env files not committed
- [ ] .gitignore includes .env files
- [ ] All secrets in hosting provider's environment
- [ ] Secrets rotated periodically

### Database Security
- [ ] SSL connection required
- [ ] Strong database password
- [ ] Principle of least privilege for database user
- [ ] Sensitive data encrypted at rest (optional)
- [ ] Database backups encrypted

---

## Documentation & Handoff

- [ ] README.md updated with production instructions
- [ ] SETUP.md includes production setup
- [ ] API documentation complete
- [ ] Environment variables documented
- [ ] Deployment procedures documented
- [ ] Emergency procedures documented
- [ ] Contact information for key services

---

## Domain & DNS

- [ ] Domain registered
- [ ] DNS records configured:
  - [ ] A record for backend (Render/Railway)
  - [ ] CNAME record for frontend (Vercel)
  - [ ] MX records for email (if using custom domain)
- [ ] SSL certificate obtained/auto-renew configured
- [ ] DNS propagation verified

---

## Post-Deployment (Day 1)

- [ ] All critical flows tested on production
- [ ] Users can signup and login
- [ ] Artists can create events
- [ ] Fans can purchase tickets
- [ ] Payments process correctly
- [ ] Dashboard displays correct data
- [ ] Emails send (if configured)
- [ ] No console errors in production
- [ ] Mobile app responsive
- [ ] Performance acceptable
- [ ] Error tracking working

---

## Post-Deployment (Week 1)

- [ ] Monitor error logs daily
- [ ] Check analytics/usage metrics
- [ ] Verify payment processing working
- [ ] Monitor database performance
- [ ] Check email delivery rates
- [ ] Collect user feedback
- [ ] Fix any bugs found
- [ ] Update documentation based on issues

---

## Post-Deployment (Ongoing)

- [ ] Regular security updates for dependencies
- [ ] Database backups verified weekly
- [ ] Monitoring dashboards reviewed daily
- [ ] Performance optimization
- [ ] User feedback incorporated
- [ ] Regular security audits
- [ ] Dependency updates scheduled

---

## Quick Reference: Production URLs

Update these after deployment:

| Service | Domain |
|---------|--------|
| Frontend | `https://[frontend-domain]` |
| Backend API | `https://[backend-domain]/api` |
| Health Check | `https://[backend-domain]/health` |
| Stripe Webhook | `https://[backend-domain]/api/payments/webhook` |

---

## Rollback Plan

In case of critical issues:

1. [ ] Revert frontend to previous Vercel deployment
2. [ ] Rollback backend on Render/Railway
3. [ ] If database corrupted, restore from backup
4. [ ] Notify users of issue and ETA
5. [ ] Post-mortem after issue resolved

---

## Final Sign-Off

- [ ] All items checked
- [ ] All tests passed
- [ ] Team reviewed deployment
- [ ] Ready for production
- [ ] Date deployed: ___________
- [ ] Deployed by: ___________

🎉 **Congratulations! Your app is live in production!**
