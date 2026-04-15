# MongoDB Migration Guide

## Setup MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account or sign in
3. Create a new cluster (free tier M0 is sufficient)
4. Create a database user with password
5. Whitelist all IPs (0.0.0.0/0) for Render access
6. Get your connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/crossworld`)

## Local Migration

1. Add MongoDB URI to your local `.env` file:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/crossworld
```

2. Run the migration script:
```bash
cd backend
npm run migrate
```

This will copy all data from `db/data.json` to MongoDB.

## Deploy to Render

1. Go to your backend service on Render dashboard
2. Navigate to Environment tab
3. Add new environment variable:
   - Key: `MONGODB_URI`
   - Value: `mongodb+srv://username:password@cluster.mongodb.net/crossworld`
4. Save changes
5. Render will automatically redeploy

## How It Works

- When `MONGODB_URI` is set, the backend uses MongoDB
- When `MONGODB_URI` is not set, the backend falls back to JSON file
- All uploaded images are stored in Cloudinary (persistent)
- All data (articles, testimonials, submissions) are stored in MongoDB (persistent)

## Verify

After deployment, check the Render logs. You should see:
```
✅ MongoDB connected successfully
📊 Database mode: MongoDB
```

If MongoDB connection fails, you'll see:
```
⚠️  MongoDB URI not found. Using JSON file database.
📊 Database mode: JSON file
```
