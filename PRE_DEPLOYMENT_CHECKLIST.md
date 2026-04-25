# Pre-Deployment Checklist

Use this checklist before deploying to production.

## 🔒 Security

- [ ] All environment variables are set in Render
- [ ] JWT_SECRET is strong (128 characters, generated with crypto)
- [ ] MongoDB URI uses strong password
- [ ] Cloudinary credentials are correct
- [ ] No secrets committed to Git
- [ ] CORS configured with actual frontend URL
- [ ] Rate limiting enabled
- [ ] Input validation on all forms
- [ ] HTTPS enforcement enabled

## 🗄️ Database

- [ ] MongoDB Atlas cluster created
- [ ] Database user created with readWrite permissions
- [ ] Network access configured (0.0.0.0/0)
- [ ] Connection string tested
- [ ] Database indexes created
- [ ] Default admin user will be created on first run

## 🎨 Frontend

- [ ] VITE_API_URL points to production backend
- [ ] All images optimized
- [ ] Favicon set
- [ ] Meta tags configured
- [ ] Sitemap.xml created
- [ ] Robots.txt configured
- [ ] Analytics ID added (if using GA4)
- [ ] Build completes without errors
- [ ] No console.log in production code

## 🔧 Backend

- [ ] NODE_ENV=production
- [ ] PORT configured (default 5000)
- [ ] All routes use /api/v1/ prefix
- [ ] Health check endpoint working
- [ ] Logging configured
- [ ] Error handling in place
- [ ] Compression enabled
- [ ] Request ID tracking enabled

## 📊 Monitoring

- [ ] Health check endpoint configured
- [ ] Logging to files enabled
- [ ] Error tracking ready (optional: Sentry)
- [ ] Analytics configured (optional: GA4)

## 🧪 Testing

- [ ] Test locally with production build
  ```bash
  npm run build
  npm run preview
  ```
- [ ] Test backend locally
  ```bash
  cd backend
  NODE_ENV=production npm start
  ```
- [ ] Test all critical user flows:
  - [ ] Homepage loads
  - [ ] Navigation works
  - [ ] Service pages load
  - [ ] Contact form submits
  - [ ] Admin login works
  - [ ] Admin CRUD operations work
  - [ ] Images load correctly

## 📝 Documentation

- [ ] README.md updated
- [ ] Environment variables documented
- [ ] Deployment guide reviewed
- [ ] Backup strategy documented

## 🚀 Deployment

- [ ] GitHub repository up to date
- [ ] All changes committed and pushed
- [ ] GitHub Actions passing (if configured)
- [ ] Render services created:
  - [ ] Backend web service
  - [ ] Frontend static site
- [ ] Environment variables set in Render
- [ ] Custom domain configured (if applicable)

## ✅ Post-Deployment

- [ ] Frontend loads without errors
- [ ] Backend health check returns 200
- [ ] Database connection successful
- [ ] Images load from Cloudinary
- [ ] Forms submit successfully
- [ ] Admin panel accessible
- [ ] No errors in browser console
- [ ] No errors in Render logs
- [ ] Test on mobile devices
- [ ] Test on different browsers

## 🔍 Verification Commands

### Test Backend Health
```bash
curl https://your-backend.onrender.com/api/v1/health
```

Expected response:
```json
{
  "status": "ok",
  "services": {
    "api": "healthy",
    "database": "healthy",
    "cloudinary": "configured"
  }
}
```

### Test Frontend
```bash
curl -I https://your-frontend.onrender.com
```

Should return `200 OK` with security headers.

### Test CORS
```bash
curl -H "Origin: https://your-frontend.onrender.com" \
     -H "Access-Control-Request-Method: POST" \
     -H "Access-Control-Request-Headers: Content-Type" \
     -X OPTIONS \
     https://your-backend.onrender.com/api/v1/health
```

Should return CORS headers.

## 🆘 Rollback Plan

If deployment fails:

1. **Immediate**: Rollback in Render dashboard
   - Go to Events tab
   - Click "Rollback" on last working version

2. **Git**: Revert last commit
   ```bash
   git revert HEAD
   git push origin main
   ```

3. **Database**: Restore from backup
   ```bash
   cd backend
   node scripts/backup-db.js restore backups/backup-YYYY-MM-DD
   ```

## 📞 Support Contacts

- **Render Support**: https://render.com/docs
- **MongoDB Support**: https://docs.mongodb.com
- **Cloudinary Support**: https://cloudinary.com/documentation

## 🎉 Launch Day

- [ ] Announce on social media
- [ ] Submit to Google Search Console
- [ ] Monitor logs for first 24 hours
- [ ] Check analytics after 48 hours
- [ ] Gather user feedback
- [ ] Plan next iteration

---

**Last Updated**: 2026-04-25  
**Version**: 1.0.0
