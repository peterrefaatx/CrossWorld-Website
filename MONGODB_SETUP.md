# MongoDB Atlas Setup (Free Database)

The JSON file database gets reset on every deploy. You need MongoDB Atlas for persistent data.

## Setup Steps

### 1. Create MongoDB Atlas Account
1. Go to https://www.mongodb.com/cloud/atlas/register
2. Sign up for free
3. Create a **FREE M0 cluster** (512MB storage - plenty for this project)

### 2. Create Database User
1. In Atlas dashboard, go to **Database Access**
2. Click **Add New Database User**
3. Choose **Password** authentication
4. Username: `crossworld`
5. Password: Generate a strong password (save it!)
6. Database User Privileges: **Read and write to any database**
7. Click **Add User**

### 3. Whitelist IP Addresses
1. Go to **Network Access**
2. Click **Add IP Address**
3. Click **Allow Access from Anywhere** (0.0.0.0/0)
4. Confirm

### 4. Get Connection String
1. Go to **Database** → **Connect**
2. Choose **Connect your application**
3. Copy the connection string (looks like):
   ```
   mongodb+srv://crossworld:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
4. Replace `<password>` with your actual password

### 5. Add to Render
In your Render backend service → Environment:
```
MONGODB_URI=mongodb+srv://crossworld:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/crossworld?retryWrites=true&w=majority
```

### 6. Migrate Data
After deploying with MongoDB:
1. Go to admin panel
2. Re-create users (or use the createAdmin script)
3. Re-upload articles with Cloudinary images
4. Add testimonials

## Why This Fixes the Problem

- MongoDB Atlas is a cloud database (not a file)
- Data persists across all deployments
- Cloudinary images + MongoDB = fully persistent system
- Free tier: 512MB storage, shared cluster

## Alternative: Keep JSON File
If you want to keep the JSON file, you need to:
1. Never commit `data.json` to git (add to `.gitignore`)
2. Use Render's persistent disk (paid feature)
3. Accept that data resets on each deploy

MongoDB is the recommended solution.
