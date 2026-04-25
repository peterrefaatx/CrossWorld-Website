# Phase 2 Continued: High Priority Infrastructure

## Task 2.6: Add Database Indexes (15 min)

**Why:** Improves query performance significantly

**Steps:**

1. Open `backend/models/mongoose/User.js`

2. Add indexes after the schema definition:
```javascript
// Add indexes for better performance
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ createdAt: -1 });
userSchema.index({ role: 1 });
```

3. If you have Article model, add indexes:
```javascript
// In Article model
articleSchema.index({ slug: 1 }, { unique: true });
articleSchema.index({ published: 1, createdAt: -1 });
articleSchema.index({ category: 1 });
```

4. Test indexes:
```bash
# Connect to MongoDB and check indexes
# Using MongoDB Compass or mongo shell
db.users.getIndexes()
```

5. Commit:
```bash
git add backend/models/
git commit -m "perf: add database indexes for better query performance"
```

---

## Task 2.7: Enhance Health Check (20 min)

**Why:** Monitoring systems need detailed health status

**Steps:**

1. Open `backend/server.js`

2. Find the health check endpoint:
```javascript
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CrossWorld API is running' });
});
```

3. Replace with comprehensive health check:
```javascript
import mongoose from 'mongoose';

app.get('/api/health', async (req, res) => {
  const health = {
    uptime: process.uptime(),
    timestamp: Date.now(),
    status: 'ok',
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0', // Update from package.json
    services: {
      database: 'unknown',
      cloudinary: 'unknown'
    }
  };
  
  try {
    // Check MongoDB connection
    const dbState = mongoose.connection.readyState;
    const dbStates = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    
    health.services.database = dbStates[dbState] || 'unknown';
    
    if (dbState !== 1) {
      health.status = 'degraded';
    }
    
    // Check Cloudinary configuration
    if (process.env.CLOUDINARY_CLOUD_NAME && 
        process.env.CLOUDINARY_API_KEY && 
        process.env.CLOUDINARY_API_SECRET) {
      health.services.cloudinary = 'configured';
    } else {
      health.services.cloudinary = 'not configured';
      health.status = 'degraded';
    }
    
    const statusCode = health.status === 'ok' ? 200 : 503;
    res.status(statusCode).json(health);
    
  } catch (error) {
    logger.error('Health check failed', { error: error.message });
    res.status(503).json({ 
      ...health, 
      status: 'error', 
      error: error.message 
    });
  }
});
```

4. Test:
```bash
# Restart backend
cd backend
npm start

# Test health endpoint
curl http://localhost:5000/api/health | json_pp

# Should show detailed status
```

5. Commit:
```bash
git add backend/server.js
git commit -m "feat: enhance health check with service status"
```

---

## Task 2.8: Add API Versioning (30 min)

**Why:** Allows API evolution without breaking existing clients

**Steps:**

1. Open `backend/server.js`

2. Find all route definitions:
```javascript
app.use('/api/auth', authRoutes);
app.use('/api/articles', articleRoutes);
// etc...
```

3. Update to v1:
```javascript
// API v1 routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/articles', articleRoutes);
app.use('/api/v1/testimonials', testimonialRoutes);
app.use('/api/v1/submissions', submissionRoutes);
app.use('/api/v1/upload', uploadRoutes);
app.use('/api/v1/settings', settingsRoutes);
app.use('/api/v1/migrate', migrateRoutes);
```

4. Update health check:
```javascript
app.get('/api/v1/health', async (req, res) => {
  // ... health check code
});

// Keep legacy endpoint for backwards compatibility (temporary)
app.get('/api/health', (req, res) => {
  res.redirect(301, '/api/v1/health');
});
```

5. Update frontend API client `src/api/apiClient.js`:
```javascript
const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error('VITE_API_URL environment variable is required');
}

// Ensure API URL includes /v1
const API_BASE = API_URL.endsWith('/v1') ? API_URL : `${API_URL}/v1`;
```

6. Update `.env` files:
```bash
# Root .env
VITE_API_URL=http://localhost:5000/api/v1

# Root .env.example
VITE_API_URL=http://localhost:5000/api/v1
# For production:
# VITE_API_URL=https://your-backend.com/api/v1
```

7. Test all endpoints:
```bash
# Restart both backend and frontend
cd backend && npm start
cd .. && npm run dev

# Test health
curl http://localhost:5000/api/v1/health

# Test login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@crossworld.com","password":"admin123"}'

# Test frontend - login should work
```

8. Commit:
```bash
git add backend/server.js src/api/apiClient.js .env.example
git commit -m "feat: add API versioning (v1)"
```

---

## Task 2.9: Create Dockerfiles (1 hour)

**Why:** Ensures consistent deployments across environments

**Steps:**

### 2.9.1: Create Frontend Dockerfile

1. Create `Dockerfile` in root:
```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build the app
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy built files
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
```

2. Create `nginx.conf` in root:
```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Cache static assets
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Health check endpoint
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
```

### 2.9.2: Create Backend Dockerfile

3. Create `backend/Dockerfile`:
```dockerfile
FROM node:18-alpine

# Create app directory
WORKDIR /app

# Install app dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy app source
COPY . .

# Create logs directory
RUN mkdir -p logs

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/api/v1/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start the app
CMD ["node", "server.js"]
```

### 2.9.3: Create Docker Compose

4. Create `docker-compose.yml` in root:
```yaml
version: '3.8'

services:
  frontend:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3000:80"
    environment:
      - VITE_API_URL=http://localhost:5000/api/v1
    depends_on:
      - backend
    restart: unless-stopped

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - PORT=5000
      - MONGODB_URI=${MONGODB_URI}
      - JWT_SECRET=${JWT_SECRET}
      - CLOUDINARY_CLOUD_NAME=${CLOUDINARY_CLOUD_NAME}
      - CLOUDINARY_API_KEY=${CLOUDINARY_API_KEY}
      - CLOUDINARY_API_SECRET=${CLOUDINARY_API_SECRET}
      - FRONTEND_URL=http://localhost:3000
    volumes:
      - ./backend/logs:/app/logs
    restart: unless-stopped

  mongodb:
    image: mongo:7
    ports:
      - "27017:27017"
    environment:
      - MONGO_INITDB_ROOT_USERNAME=admin
      - MONGO_INITDB_ROOT_PASSWORD=password
    volumes:
      - mongodb_data:/data/db
    restart: unless-stopped

volumes:
  mongodb_data:
```

5. Create `.dockerignore` in root:
```
node_modules
npm-debug.log
.env
.env.*
.git
.gitignore
README.md
dist
.vscode
.kiro
```

6. Create `backend/.dockerignore`:
```
node_modules
npm-debug.log
.env
.env.*
logs
*.log
```

7. Test Docker build:
```bash
# Build frontend
docker build -t crossworld-frontend .

# Build backend
docker build -t crossworld-backend ./backend

# Or use docker-compose
docker-compose build

# Test run
docker-compose up
# Visit http://localhost:3000
```

8. Commit:
```bash
git add Dockerfile nginx.conf backend/Dockerfile docker-compose.yml .dockerignore backend/.dockerignore
git commit -m "feat: add Docker support for containerized deployment"
```

---

## Task 2.10: Add Environment Validation (20 min)

**Why:** Fail fast if configuration is missing

**Steps:**

1. Open `backend/server.js`

2. Add validation at the top, after imports and before any other code:
```javascript
import dotenv from 'dotenv';
dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
  'JWT_SECRET',
  'MONGODB_URI',
  'FRONTEND_URL'
];

const optionalEnvVars = [
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET'
];

// Check required variables
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Missing required environment variables:');
  missingVars.forEach(varName => {
    console.error(`   - ${varName}`);
  });
  console.error('\nPlease check your .env file and ensure all required variables are set.');
  console.error('See .env.example for reference.\n');
  
  // Only exit in production
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  } else {
    console.warn('⚠️  Running in development mode with missing variables\n');
  }
}

// Warn about optional variables
const missingOptional = optionalEnvVars.filter(varName => !process.env[varName]);
if (missingOptional.length > 0) {
  console.warn('⚠️  Optional environment variables not set:');
  missingOptional.forEach(varName => {
    console.warn(`   - ${varName}`);
  });
  console.warn('Some features may not work correctly.\n');
}

console.log('✅ Environment validation passed\n');
```

3. Test validation:
```bash
# Temporarily rename .env
cd backend
mv .env .env.backup

# Try to start server
npm start
# Should show error about missing variables

# Restore .env
mv .env.backup .env
npm start
# Should start normally
```

4. Commit:
```bash
git add backend/server.js
git commit -m "feat: add environment variable validation on startup"
```

---

## Task 2.11: Add Graceful Shutdown (15 min)

**Why:** Ensures clean shutdown without data loss

**Steps:**

1. Open `backend/server.js`

2. Find the `app.listen()` call:
```javascript
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
```

3. Replace with:
```javascript
const server = app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`Health check: http://localhost:${PORT}/api/v1/health`);
});

// Graceful shutdown
const gracefulShutdown = (signal) => {
  logger.info(`${signal} received, closing server gracefully...`);
  
  server.close(() => {
    logger.info('HTTP server closed');
    
    // Close database connection
    mongoose.connection.close(false, () => {
      logger.info('MongoDB connection closed');
      process.exit(0);
    });
  });
  
  // Force close after 10 seconds
  setTimeout(() => {
    logger.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

// Listen for termination signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  gracefulShutdown('uncaughtException');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('unhandledRejection');
});
```

4. Test graceful shutdown:
```bash
# Start server
cd backend
npm start

# In another terminal, send SIGTERM
kill -SIGTERM $(lsof -t -i:5000)

# Check logs - should show graceful shutdown messages
cat logs/combined.log
```

5. Commit:
```bash
git add backend/server.js
git commit -m "feat: add graceful shutdown handling"
```

---

## Task 2.12: Add Request ID Tracking (15 min)

**Why:** Essential for debugging and tracing requests

**Steps:**

1. Open `backend/server.js`

2. Add request ID middleware after body parser:
```javascript
import { randomUUID } from 'crypto';

// Request ID middleware
app.use((req, res, next) => {
  req.id = randomUUID();
  res.setHeader('X-Request-ID', req.id);
  next();
});
```

3. Update logger middleware to include request ID:
```javascript
// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('Request completed', {
      requestId: req.id,
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent')
    });
  });
  
  next();
});
```

4. Update error handler to include request ID:
```javascript
// Global error handler
app.use((err, req, res, next) => {
  logger.error('Error occurred', {
    requestId: req.id,
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method
  });
  
  const message = process.env.NODE_ENV === 'production' 
    ? 'Internal server error' 
    : err.message;
  
  const statusCode = err.status || err.statusCode || 500;
  
  res.status(statusCode).json({
    error: message,
    requestId: req.id,
    ...(process.env.NODE_ENV !== 'production' && { 
      stack: err.stack 
    })
  });
});
```

5. Test request ID:
```bash
# Restart backend
cd backend
npm start

# Make request and check headers
curl -I http://localhost:5000/api/v1/health

# Should see: X-Request-ID: <uuid>

# Check logs
cat logs/combined.log | grep requestId
```

6. Commit:
```bash
git add backend/server.js
git commit -m "feat: add request ID tracking for debugging"
```

---

## ✅ Phase 2 Complete!

**Checkpoint:**
```bash
# Verify everything works
cd backend
npm start
# Should start with no errors and show validation messages

cd ..
npm run dev
# Should work normally

# Test Docker
docker-compose up
# Should build and run successfully
```

**Commit all changes:**
```bash
git status
git add -A
git commit -m "feat: complete Phase 2 - high priority infrastructure"
git push origin production-ready
```

**Take a break! ☕ You've built solid infrastructure.**

---

Next: [Phase 3: Performance & SEO](PHASE_3_PERFORMANCE_SEO.md)
