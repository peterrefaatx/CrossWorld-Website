# Cloudinary Setup Guide

Images are now stored on Cloudinary instead of local storage. This ensures images persist across deployments.

## Setup Steps

### 1. Create Cloudinary Account
1. Go to https://cloudinary.com/users/register_free
2. Sign up for a free account
3. Verify your email

### 2. Get Your Credentials
1. Go to https://cloudinary.com/console
2. Copy these three values:
   - **Cloud Name**
   - **API Key**
   - **API Secret**

### 3. Add to Render Environment Variables

In your Render backend service:
1. Go to **Environment** tab
2. Add these three variables:
   ```
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```
3. Save and redeploy

### 4. Local Development

Add to `backend/.env`:
```
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## How It Works

- When you upload an image through the admin panel, it's sent to Cloudinary
- Cloudinary returns a permanent URL (e.g., `https://res.cloudinary.com/...`)
- This URL is stored in the database
- Images persist even when the backend redeploys

## Free Tier Limits

Cloudinary free tier includes:
- 25 GB storage
- 25 GB bandwidth/month
- More than enough for this project

## Re-uploading Existing Images

After setup, you'll need to re-upload any existing article images through the admin panel since the old local images are gone.
