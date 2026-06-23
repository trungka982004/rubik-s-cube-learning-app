# Deployment Guide - Rubik's Learn

Complete guide to deploying the Rubik's Learn app to production.

## Quick Overview

The app consists of two separate deployments:
1. **Frontend (React Native)** - Deploy to Vercel or build native apps
2. **Backend (Node/Express)** - Deploy to Vercel, Heroku, or any Node-compatible platform

## Frontend Deployment

### Option 1: Vercel (Recommended)

Vercel offers seamless Expo Web hosting with zero configuration.

**Prerequisites:**
- Vercel account (free tier works)
- GitHub account with code pushed

**Steps:**

1. Push code to GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/rubiks-learn
git push -u origin main
```

2. Create `vercel.json` in project root:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "expo"
}
```

3. Import to Vercel:
   - Go to vercel.com
   - Click "New Project"
   - Select your GitHub repository
   - Click "Deploy"

4. Set environment variables in Vercel dashboard:
```
REACT_APP_API_URL=https://your-backend-domain.com
```

5. Done! Your app is live at a Vercel URL

**Rebuild on Push:**
Every push to main will automatically redeploy your app.

### Option 2: Build Native Apps

For iOS and Android App Store submissions:

**iOS:**
```bash
eas build --platform ios --auto-submit
```

**Android:**
```bash
eas build --platform android --auto-submit
```

Requires EAS account and credentials setup.

### Option 3: Self-Hosted Web

To run on your own server:

```bash
npm run build
# Upload dist/ folder to your web server
# Configure CORS and API proxy if needed
```

## Backend Deployment

### Option 1: Vercel (Recommended)

**Setup:**

1. Create `vercel.json` in `backend/` directory:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "env": {
    "NODE_ENV": "production",
    "PORT": "3000",
    "DATABASE_PATH": "/tmp/rubiks.db"
  }
}
```

2. Update `package.json` build script:
```json
{
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js"
  }
}
```

3. Deploy to Vercel:
```bash
cd backend
# Install Vercel CLI
npm i -g vercel
# Deploy
vercel --prod
```

4. Set environment variables in Vercel dashboard:
```
JWT_SECRET=your-long-random-secret-key
DATABASE_PATH=/tmp/rubiks.db
API_URL=https://your-backend.vercel.app
CLIENT_URL=https://your-frontend.vercel.app
```

### Option 2: Heroku

**Setup:**

1. Create Heroku app:
```bash
heroku create your-app-name
```

2. Set environment variables:
```bash
heroku config:set JWT_SECRET=your-secret
heroku config:set NODE_ENV=production
heroku config:set DATABASE_PATH=./data/rubiks.db
```

3. Add Procfile to `backend/`:
```
web: npm start
```

4. Deploy:
```bash
git push heroku main
```

### Option 3: Railway or Render

Both services support Node.js with automatic GitHub integration:

**Railway:**
- Connect GitHub repo
- Select Node.js environment
- Set environment variables
- Deploy

**Render:**
- Similar process with automatic deployments

### Option 4: AWS, GCP, or Azure

Requires Docker setup. Create `backend/Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

Then deploy using respective platform's container services.

## Database Setup for Production

### SQLite Limitations
SQLite works for small apps but has limitations at scale. Consider:

**Better Options for Production:**
- PostgreSQL on AWS RDS
- PostgreSQL on Render
- MySQL on DigitalOcean
- MongoDB Atlas

### Migrating to PostgreSQL

1. Install driver:
```bash
npm install pg
```

2. Update `src/database.ts`:
```typescript
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

export default pool;
```

3. Set environment variable:
```
DATABASE_URL=postgresql://user:pass@host:5432/dbname
```

## Environment Variables for Production

**Frontend (.env):**
```
REACT_APP_API_URL=https://your-backend-domain.com
NODE_ENV=production
```

**Backend (.env):**
```
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://user:pass@host/db
JWT_SECRET=your-super-secret-key-min-32-chars
API_URL=https://your-backend-domain.com
CLIENT_URL=https://your-frontend-domain.com
```

## CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy Frontend
        run: |
          npm install
          npm run build
          # Deploy build to Vercel
      
      - name: Deploy Backend
        run: |
          cd backend
          npm install
          npm run build
          # Deploy to Vercel or other
```

## Monitoring & Logging

### Error Tracking
- **Sentry:** Capture frontend and backend errors
- **LogRocket:** Session replay and logging

### Performance Monitoring
- **New Relic:** APM and monitoring
- **Datadog:** Comprehensive monitoring

### Setup Sentry:

```bash
npm install @sentry/expo
```

### Database Monitoring
- **pgAdmin** for PostgreSQL
- **Database logs** in cloud provider dashboard

## Scaling Considerations

### As User Count Grows

**Cache Layer:**
```bash
npm install redis
```

**Load Balancer:**
- Use Vercel's automatic load balancing
- Or set up Nginx/HAProxy

**Database Optimization:**
- Add indexes on frequently queried fields
- Archive old practice sessions
- Implement data retention policies

**CDN:**
- Use Cloudflare for static assets
- Enable image optimization

## Security Checklist

Before going live:

- [ ] Update JWT_SECRET to strong value
- [ ] Enable HTTPS everywhere
- [ ] Set CORS properly
- [ ] Implement rate limiting
- [ ] Add input validation
- [ ] Use environment variables for secrets
- [ ] Enable database backups
- [ ] Set up monitoring/alerts
- [ ] Review security headers
- [ ] Test authentication flows

## Backup & Disaster Recovery

### Database Backups

**Vercel PostgreSQL:**
```bash
# Automatic backups included
```

**Heroku PostgreSQL:**
```bash
heroku pg:backups:capture
```

**Manual Backup:**
```bash
# PostgreSQL
pg_dump DATABASE_URL > backup.sql

# SQLite
cp rubiks.db rubiks-backup-$(date +%Y%m%d).db
```

## Rollback Procedures

### Frontend
```bash
# Revert commit
git revert HEAD
git push
# Vercel auto-redeploys
```

### Backend
```bash
# On Vercel/Heroku
vercel rollback  # or
heroku releases:rollback
```

## Performance Optimization

### Frontend
```bash
npm run build  # Creates optimized bundle
# Check bundle size
npm install -g webpack-bundle-analyzer
```

### Backend
- Use connection pooling for database
- Implement caching with Redis
- Compress responses with gzip
- Use pagination for list endpoints

## Testing Before Deployment

**Checklist:**

1. Test all screens work
2. Verify API calls succeed
3. Check database queries
4. Test authentication flow
5. Verify achievement unlocking
6. Check leaderboard calculations
7. Test on mobile and web
8. Performance test with load
9. Security audit

## Deployment Checklist

- [ ] Code committed and pushed
- [ ] All dependencies installed
- [ ] Build completes without errors
- [ ] Environment variables set
- [ ] Database migrated/initialized
- [ ] SSL certificates ready
- [ ] DNS configured
- [ ] Monitoring configured
- [ ] Backup system tested
- [ ] Rollback procedure documented
- [ ] Team notified

## Post-Deployment

### First Week
- Monitor error rates closely
- Check user feedback
- Review performance metrics
- Fix any critical bugs

### First Month
- Gather user analytics
- Optimize slow endpoints
- Scale if needed
- Plan next features

### Ongoing
- Regular security updates
- Database maintenance
- Performance optimization
- Feature updates

## Support Contacts

- **Vercel Support:** vercel.com/help
- **Heroku Support:** help.heroku.com
- **Database Support:** vendor-specific docs
- **Your Team:** internal communication

## Troubleshooting Deployments

### Build Failures
1. Check logs carefully
2. Verify dependencies installed
3. Check environment variables
4. Rebuild from scratch

### Runtime Errors
1. Check backend logs
2. Verify database connection
3. Review error tracking
4. Check API responses

### Performance Issues
1. Profile slow queries
2. Check resource usage
3. Review database indexes
4. Consider caching

---

**Ready to Deploy?**

Start with Vercel for both frontend and backend for quickest setup. Costs are minimal and you can scale as needed.

Good luck with your deployment!
