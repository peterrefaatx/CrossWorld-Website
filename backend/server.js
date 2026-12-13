import express from 'express';
import cors from 'cors';
import compression from 'compression';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import logger from './config/logger.js';
import connectDB from './config/database.js';
import { setMongoDBStatus } from './db/database.js';
import { publishArticlesJson, publishTestimonialsJson, publishRssFeedsJson } from './utils/publishStatic.js';
import authRoutes from './routes/auth.js';
import articleRoutes from './routes/articles.js';
import testimonialRoutes from './routes/testimonials.js';
import testimonialsPublicRoutes from './routes/testimonials-public.js';
import submissionRoutes from './routes/submissions.js';
import uploadRoutes from './routes/upload.js';
import settingsRoutes from './routes/settings.js';
import migrateRoutes from './routes/migrate.js';
import rssRoutes from './routes/rss.js';
import testUploadRoutes from './routes/test-upload.js';
import invoiceRoutes from './routes/invoices.js';
import teamRoutes from './routes/team.js';
import datacenterRoutes from './routes/datacenter.js';
import { startReminderScheduler } from './services/reminderScheduler.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable trust proxy for reverse proxies (Render default = 1; set TRUST_PROXY_HOPS=2 behind Cloudflare)
const trustProxyHops = Number.parseInt(process.env.TRUST_PROXY_HOPS || '1', 10);
app.set('trust proxy', Number.isFinite(trustProxyHops) && trustProxyHops >= 0 ? trustProxyHops : 1);

// Environment validation
const requiredEnvVars = ['JWT_SECRET'];
const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingEnvVars.length > 0 && process.env.NODE_ENV === 'production') {
  logger.error('Missing required environment variables', { 
    missing: missingEnvVars 
  });
  process.exit(1);
}

if (missingEnvVars.length > 0) {
  logger.warn('Missing environment variables (development mode)', { 
    missing: missingEnvVars 
  });
}

// Connect to MongoDB (fail fast in production so ephemeral Render disks never mask DB outages)
const mongoConnected = await connectDB();
if (process.env.NODE_ENV === 'production' && !mongoConnected) {
  logger.error('FATAL: MongoDB connection is required in production; refusing ephemeral JSON fallback');
  process.exit(1);
}
await setMongoDBStatus(mongoConnected);

// Start 12-Hour Team Task Reminder background scheduler
startReminderScheduler();


// Generate and upload articles.json & testimonials.json on startup
// Using async IIFE to handle promises properly
(async () => {
  try {
    console.log('📤 Starting static file uploads to Cloudinary...');
    await publishArticlesJson();
    await publishTestimonialsJson();
    await publishRssFeedsJson();
    console.log('✅ All static files uploaded successfully');
  } catch (error) {
    console.error('❌ Error uploading static files:', error);
  }
})();

// Set interval to periodically update static RSS feed JSON files every 12 hours
setInterval(async () => {
  try {
    await publishRssFeedsJson();
  } catch (error) {
    console.error('❌ Error in periodic RSS update:', error);
  }
}, 12 * 60 * 60 * 1000); // 12 hours

// Security middleware - MUST be first
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:", "blob:"],
      scriptSrc: ["'self'"],
      connectSrc: [
        "'self'",
        ...(process.env.FRONTEND_URL
          ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
          : ["http://localhost:5173"])
      ]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

// Force HTTPS in production using an allowlisted canonical host (prevents Host header open redirects)
const allowedBackendHosts = new Set(
  [
    'crossworld-backend.onrender.com',
    'api.crossworldspain.com',
    process.env.RENDER_EXTERNAL_HOSTNAME,
    process.env.BACKEND_PUBLIC_HOST,
    ...(process.env.ALLOWED_BACKEND_HOSTS ? process.env.ALLOWED_BACKEND_HOSTS.split(',') : []),
  ]
    .filter(Boolean)
    .map((h) => h.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0].split(':')[0])
    .filter(Boolean)
);

if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      const reqHost = String(req.hostname || '').trim().toLowerCase();
      const targetHost = allowedBackendHosts.has(reqHost)
        ? reqHost
        : (process.env.BACKEND_PUBLIC_HOST || process.env.RENDER_EXTERNAL_HOSTNAME || 'crossworld-backend.onrender.com');
      const safePath = typeof req.url === 'string' && req.url.startsWith('/') ? req.url : '/';
      res.redirect(301, `https://${targetHost}${safePath}`);
    } else {
      next();
    }
  });
}

// Middleware
app.use(compression({
  level: 6, // Compression level (0-9, 6 is good balance)
  threshold: 1024, // Only compress responses larger than 1KB
  filter: (req, res) => {
    // Don't compress if client doesn't support it
    if (req.headers['x-no-compression']) {
      return false;
    }
    // Use compression for all compressible responses
    return compression.filter(req, res);
  }
}));

// CORS configuration - only allow your frontend
const allowedOrigins = process.env.NODE_ENV === 'production' 
  ? (process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',').map(url => url.trim()) : [])
  : ['http://localhost:5173', 'http://localhost:3000'];

app.use(cors({
  origin: (origin, callback) => {
    // Block literal 'null' origin in production (e.g. sandboxed iframes/untrusted origins)
    if (origin === 'null' && process.env.NODE_ENV === 'production') {
      return callback(new Error('Not allowed by CORS'));
    }
    // Allow requests with no origin (server-to-server, mobile apps, curl)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing with reasonable limits
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));

// Rate limiting
const isDev = process.env.NODE_ENV === 'development';
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDev ? 20000 : 6000, // 6,000 requests per 15 min allows continuous real-time team polling
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDev ? 1000 : 100, // General flood protection; precise 5-attempt/4-hour limits are enforced in auth.js
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
});

const submissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDev ? 500 : 15, // 15 contact/testimonial submissions per 15 min
  message: 'Too many submissions from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false },
});

// Apply rate limiting
app.use('/api/', apiLimiter);

// Protect authentication routes (both v1 and legacy paths, plus Team login)
const authProtectedPaths = [
  '/api/v1/auth/login',
  '/api/auth/login',
  '/api/v1/team/login',
  '/api/team/login',
  '/api/v1/auth/register',
  '/api/auth/register',
  '/api/v1/auth/verify-2fa',
  '/api/auth/verify-2fa',
  '/api/v1/auth/resend-2fa',
  '/api/auth/resend-2fa',
];
authProtectedPaths.forEach(path => app.use(path, authLimiter));

// Protect public form submission routes from spam / flood
app.use(['/api/v1/submissions', '/api/submissions'], (req, res, next) => {
  if (req.method === 'POST') return submissionLimiter(req, res, next);
  next();
});
app.use(['/api/v1/testimonials/public', '/api/testimonials/public'], submissionLimiter);

// Request ID tracking
app.use((req, res, next) => {
  req.id = uuidv4();
  res.setHeader('X-Request-ID', req.id);
  next();
});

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
      ip: req.ip
    });
  });
  
  next();
});

// Cache headers for static assets
app.use((req, res, next) => {
  if (req.path.startsWith('/uploads')) {
    res.set('Cache-Control', 'public, max-age=86400'); // 24 hours
  }
  next();
});

// Serve uploaded files
app.use('/uploads', express.static(join(__dirname, 'uploads')));

// API v1 Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/articles', articleRoutes);
app.use('/api/v1/testimonials/public', testimonialsPublicRoutes); // Public testimonial submission
app.use('/api/v1/testimonials', testimonialRoutes);
app.use('/api/v1/submissions', submissionRoutes);
app.use('/api/v1/upload', uploadRoutes);
app.use('/api/v1/settings', settingsRoutes);
if (process.env.NODE_ENV !== 'production' || process.env.ALLOW_PROD_MIGRATION === 'true') {
  app.use('/api/v1/migrate', migrateRoutes);
}
app.use('/api/v1/rss', rssRoutes);
if (process.env.NODE_ENV !== 'production') {
  app.use('/api/v1/test', testUploadRoutes);
}
app.use('/api/v1/invoices', invoiceRoutes);
app.use('/api/v1/team', teamRoutes);
app.use('/api/v1/datacenter', datacenterRoutes);

// Health check (v1)
app.get('/api/v1/health', async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    services: {
      api: 'healthy',
      database: mongoConnected ? 'healthy' : 'degraded',
      cloudinary: process.env.CLOUDINARY_CLOUD_NAME ? 'configured' : 'not configured'
    }
  };
  
  const statusCode = mongoConnected ? 200 : 503;
  res.status(statusCode).json(health);
});

// Legacy routes (redirect to v1) - for backward compatibility
app.use('/api/auth', (req, res) => res.redirect(308, `/api/v1/auth${req.url}`));
app.use('/api/articles', (req, res) => res.redirect(308, `/api/v1/articles${req.url}`));
app.use('/api/testimonials', (req, res) => res.redirect(308, `/api/v1/testimonials${req.url}`));
app.use('/api/submissions', (req, res) => res.redirect(308, `/api/v1/submissions${req.url}`));
app.use('/api/upload', (req, res) => res.redirect(308, `/api/v1/upload${req.url}`));
app.use('/api/settings', (req, res) => res.redirect(308, `/api/v1/settings${req.url}`));
app.use('/api/rss', (req, res) => res.redirect(308, `/api/v1/rss${req.url}`));
app.get('/api/health', (req, res) => res.redirect(308, '/api/v1/health'));

// 404 handler - must be after all routes
app.use((req, res) => {
  logger.warn('Route not found', {
    requestId: req.id,
    path: req.path,
    method: req.method,
    ip: req.ip
  });
  
  res.status(404).json({ 
    error: 'Route not found',
    path: req.path,
    requestId: req.id
  });
});

// Global error handler - must be last
app.use((err, req, res, next) => {
  logger.error('Error occurred', {
    requestId: req.id,
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    ip: req.ip
  });
  
  // Don't leak error details in production
  const message = process.env.NODE_ENV === 'production' 
    ? 'Internal server error' 
    : err.message;
  
  const statusCode = err.status || err.statusCode || 500;
  
  res.status(statusCode).json({
    error: message,
    requestId: req.id,
    ...(process.env.NODE_ENV !== 'production' && { 
      stack: err.stack,
      details: err 
    })
  });
});

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`, {
    port: PORT,
    nodeEnv: process.env.NODE_ENV || 'development',
    mongoConnected
  });
});

// Graceful shutdown
const gracefulShutdown = async (signal) => {
  logger.info(`${signal} received, starting graceful shutdown`);
  
  // Close server
  process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

