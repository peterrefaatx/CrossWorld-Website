# Database Backup & Restore Guide

## Prerequisites

Install MongoDB Database Tools:
- **macOS**: `brew install mongodb-database-tools`
- **Ubuntu**: `sudo apt-get install mongodb-database-tools`
- **Windows**: Download from https://www.mongodb.com/try/download/database-tools

## Manual Backup

### Create Backup
```bash
cd backend
node scripts/backup-db.js backup
```

This creates a backup in `backend/backups/backup-YYYY-MM-DD/`

### Restore Backup
```bash
cd backend
node scripts/backup-db.js restore backups/backup-YYYY-MM-DD
```

## Automated Backups

### Daily Backup (Cron Job)

**Linux/macOS:**
```bash
# Edit crontab
crontab -e

# Add this line for daily backup at 2 AM
0 2 * * * cd /path/to/backend && node scripts/backup-db.js backup >> logs/backup.log 2>&1
```

**Windows (Task Scheduler):**
1. Open Task Scheduler
2. Create Basic Task
3. Trigger: Daily at 2:00 AM
4. Action: Start a program
5. Program: `node`
6. Arguments: `scripts/backup-db.js backup`
7. Start in: `C:\path\to\backend`

### Backup Retention

Keep backups for 30 days, then delete old ones:

```bash
# Linux/macOS
find backend/backups -type d -mtime +30 -exec rm -rf {} +

# Windows PowerShell
Get-ChildItem backend/backups -Directory | Where-Object {$_.LastWriteTime -lt (Get-Date).AddDays(-30)} | Remove-Item -Recurse -Force
```

## MongoDB Atlas Backups

If using MongoDB Atlas (recommended for production):

1. **Automatic Backups** are enabled by default
2. **Point-in-Time Recovery** available on M10+ clusters
3. **Backup Schedule**: Every 6-24 hours (configurable)
4. **Retention**: 2-365 days (configurable)

### Access Atlas Backups:
1. Go to MongoDB Atlas Dashboard
2. Select your cluster
3. Click "Backup" tab
4. Choose backup to restore
5. Restore to same or different cluster

## Backup Best Practices

1. **Test Restores Regularly** - Verify backups work
2. **Store Off-Site** - Keep backups in different location
3. **Encrypt Backups** - Protect sensitive data
4. **Monitor Backup Jobs** - Set up alerts for failures
5. **Document Process** - Keep this guide updated

## Emergency Restore

If database is corrupted:

```bash
# 1. Stop the application
pm2 stop crossworld-api  # or your process manager

# 2. Restore from latest backup
cd backend
node scripts/backup-db.js restore backups/backup-YYYY-MM-DD

# 3. Verify data integrity
node scripts/testMongoDB.js

# 4. Restart application
pm2 start crossworld-api
```

## Backup to Cloud Storage

### AWS S3
```bash
# After creating backup
aws s3 sync backend/backups/ s3://your-bucket/crossworld-backups/
```

### Google Cloud Storage
```bash
gsutil -m rsync -r backend/backups/ gs://your-bucket/crossworld-backups/
```

### Azure Blob Storage
```bash
az storage blob upload-batch -d crossworld-backups -s backend/backups/
```

## Monitoring

Check backup logs:
```bash
tail -f backend/logs/backup.log
```

Set up alerts for backup failures (email, Slack, etc.)

## Support

For issues:
1. Check MongoDB connection: `node scripts/testMongoDB.js`
2. Verify MongoDB Tools installed: `mongodump --version`
3. Check disk space: `df -h`
4. Review logs: `cat logs/backup.log`
