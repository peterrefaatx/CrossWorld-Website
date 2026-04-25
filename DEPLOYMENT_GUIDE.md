# Deployment Guide - Render

## Prerequisites

- GitHub account with repository access
- Render account (https://render.com)
- MongoDB Atlas account (https://cloud.mongodb.com)
- Cloudinary account (https://cloudinary.com)

## Architecture

```
Frontend (Render Static Site)
    ↓
Backend API (Render Web Service)
    ↓
MongoDB Atlas (Database)
Cloudinary (Image Storage)
```

## Part 1: Backend Deployment (Render Web Service)

### Step 1: Create Web Service

1. Go to https://dashboard.render.com
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name**: `crossworld-api`
   - **Region**: Frankfurt (EU Central) or closest to your users
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free or Starter ($7/month recommended)

### Step 2: Environment Variables

Add these in Render dashboard (Environment tab):

```bash
# Required
NODE_ENV=production
PORT=5000
JWT_SECRET=<generate-with-node-crypto>
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/crossworld
FRONTEND_URL=https://crossworld.onrender.com

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Optional
LOG_LEVEL=info
```

### Step 3: Generate JWT Secret

Run locally:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the output and paste as `JWT_SECRET` in Render.

### Step 4: Health Check

Render will automatically check `/api/v1/health` endpoint.

### Step 5: Deploy

1. Click "Create Web Service"
2. Wait for deployment (3-5 minutes)
3. Note your backend URL: `https://crossworld-api.onrender.com`

## Part 2: Frontend Deployment (Render Static Site)

### Step 1: Create Static Site

1. Go to Render dashboard
2. Click "New +" → "Static Site"
3. Connect your GitHub repository
4. Configure:
   - **Name**: `crossworld`
   - **Branch**: `main`
   - **Root Directory**: (leave empty)
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`

### Step 2: Environment Variables

Add in Render dashboard:

```bash
VITE_API_URL=https://crossworld-api.onrender.com/api
```

**Important**: Use your actual backend URL from Part 1, Step 5.

### Step 3: Deploy

1. Click "Create Static Site"
2. Wait for deployment (2-3 minutes)
3. Your site will be live at: `https://crossworld.onrender.com`

## Part 3: Custom Domain (Optional)

### Backend Domain

1. Go to backend service settings
2. Click "Custom Domains"
3. Add: `api.crossworld.com`
4. Update DNS:
   ```
   Type: CNAME
   Name: api
   Value: crossworld-api.onrender.com
   ```

### Frontend Domain

1. Go to static site settings
2. Click "Custom Domains"
3. Add: `crossworld.com` and `www.crossworld.com`
4. Update DNS:
   ```
   Type: A
   Name: @
   Value: 216.24.57.1
   
   Type: CNAME
   Name: www
   Value: crossworld.onrender.com
   ```

5. Update environment variables:
   - Backend `FRONTEND_URL`: `https://crossworld.com`
   - Frontend `VITE_API_URL`: `https://api.crossworld.com/api`

## Part 4: MongoDB Atlas Setup

### Step 1: Create Cluster

1. Go to https://cloud.mongodb.com
2. Create free M0 cluster
3. Choose region close to Render (EU-Central-1 for Frankfurt)
4. Cluster name: `CrossWorld`

### Step 2: Create Database User

1. Security → Database Access
2. Add new user:
   - Username: `crossworld_user`
   - Password: Generate secure password
   - Role: `readWrite` on `crossworld` database

### Step 3: Whitelist Render IPs

1. Security → Network Access
2. Add IP: `0.0.0.0/0` (Allow from anywhere)
   - Note: Render uses dynamic IPs, so we allow all
   - Security is handled by username/password

### Step 4: Get Connection String

1. Click "Connect" on your cluster
2. Choose "Connect your application"
3. Copy connection string:
   ```
   mongodb+srv://crossworld_user:<password>@cluster.mongodb.net/crossworld?retryWrites=true&w=majority
   ```
4. Replace `<password>` with actual password
5. Add to Render backend as `MONGODB_URI`

## Part 5: Cloudinary Setup

### Step 1: Create Account

1. Go to https://cloudinary.com
2. Sign up for free account

### Step 2: Get Credentials

1. Go to Dashboard
2. Copy:
   - Cloud Name
   - API Key
   - API Secret
3. Add to Render backend environment variables

## Part 6: Verification

### Test Backend

```bash
# Health check
curl https://crossworld-api.onrender.com/api/v1/health

# Should return:
{
  "status": "ok",
  "timestamp": "...",
  "services": {
    "api": "healthy",
    "database": "healthy",
    "cloudinary": "configured"
  }
}
```

### Test Frontend

1. Visit `https://crossworld.onrender.com`
2. Check browser console for errors
3. Test navigation
4. Test form submission
5. Verify images load

### Test Admin Panel

1. Go to `/admin/login`
2. Login with default credentials
3. Verify dashboard loads
4. Test CRUD operations

## Part 7: Monitoring

### Render Dashboard

- View logs: Service → Logs tab
- Monitor metrics: Service → Metrics tab
- Check deployments: Service → Events tab

### Health Checks

Render automatically monitors `/api/v1/health`:
- Checks every 30 seconds
- Restarts if unhealthy
- Sends email alerts

### Log Monitoring

View logs in real-time:
```bash
# Using Render CLI
render logs -s crossworld-api --tail
```

## Part 8: Troubleshooting

### Backend Not Starting

1. Check logs in Render dashboard
2. Verify environment variables are set
3. Check MongoDB connection string
4. Verify JWT_SECRET is set

### Frontend Can't Connect to Backend

1. Check `VITE_API_URL` is correct
2. Verify CORS settings in backend
3. Check `FRONTEND_URL` in backend matches frontend domain
4. Test backend health endpoint directly

### Database Connection Failed

1. Verify MongoDB URI format
2. Check database user password
3. Verify network access (0.0.0.0/0)
4. Test connection with MongoDB Compass

### Images Not Loading

1. Verify Cloudinary credentials
2. Check browser console for errors
3. Test Cloudinary dashboard

### 502 Bad Gateway

- Backend is starting (wait 1-2 minutes)
- Check backend logs for errors
- Verify build completed successfully

## Part 9: Continuous Deployment

### Automatic Deploys

Render automatically deploys when you push to `main`:

```bash
git add .
git commit -m "feat: new feature"
git push origin main
```

Render will:
1. Detect push
2. Run build
3. Deploy if successful
4. Rollback if failed

### Manual Deploy

1. Go to Render dashboard
2. Click "Manual Deploy" → "Deploy latest commit"

### Rollback

1. Go to Events tab
2. Find previous successful deploy
3. Click "Rollback to this version"

## Part 10: Performance Optimization

### Enable HTTP/2

Automatically enabled on Render.

### Enable Compression

Already configured in backend (`compression` middleware).

### CDN

Render includes CDN for static sites automatically.

### Database Indexes

Already configured in User model.

## Part 11: Security Checklist

- [x] HTTPS enforced
- [x] Security headers (helmet)
- [x] Rate limiting enabled
- [x] Input validation
- [x] Strong JWT secret
- [x] Environment variables secured
- [x] CORS configured
- [x] MongoDB authentication
- [x] No secrets in code

## Part 12: Backup Strategy

### Database Backups

MongoDB Atlas automatic backups:
- Enabled by default on M10+ clusters
- Free tier: Manual backups only

Manual backup:
```bash
cd backend
node scripts/backup-db.js backup
```

### Code Backups

- GitHub repository (primary)
- Local clones (secondary)

## Support

### Render Support
- Docs: https://render.com/docs
- Community: https://community.render.com
- Status: https://status.render.com

### MongoDB Support
- Docs: https://docs.mongodb.com
- University: https://university.mongodb.com

### Issues?

1. Check logs first
2. Verify environment variables
3. Test locally
4. Check GitHub Actions
5. Contact support if needed

## Cost Estimate

### Free Tier
- Frontend: Free
- Backend: Free (with limitations)
- MongoDB: Free (M0 cluster)
- Cloudinary: Free (25 credits/month)
- **Total: $0/month**

### Recommended Production
- Frontend: Free
- Backend: Starter ($7/month)
- MongoDB: M10 ($9/month)
- Cloudinary: Free
- **Total: $16/month**

### High Traffic
- Frontend: Free
- Backend: Standard ($25/month)
- MongoDB: M20 ($25/month)
- Cloudinary: Advanced ($99/month)
- **Total: $149/month**
