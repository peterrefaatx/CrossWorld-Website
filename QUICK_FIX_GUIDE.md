# Quick Fix Guide - Critical Security Issues
**Time to Complete:** 2-4 hours  
**Priority:** IMMEDIATE - Do not deploy without these fixes

---

## 🚨 CRITICAL FIX #1: CORS Configuration (5 minutes)

**File:** `backend/server.js`

**Replace this:**
```javascript
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

**With this:**
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

**Update `.env`:**
```bash
FRONTEND_URL=http://localhost:5173
# For production: FRONTEND_URL=https://your-domain.com
```

---

## 🚨 CRITICAL FIX #2: JWT Secret (2 minutes)

**Generate new secret:**
```bash
# Run this command
node -e "console.log(require('crypto').randomBytes(64).toString('base64'))"
```

**Update `backend/.env`:**
```bash
JWT_SECRET=<paste-the-generated-secret-here>
```

**Add to `.gitignore`:**
```bash
echo "backend/.env" >> .gitignore
echo "backend/db/data.json" >> .gitignore
```

---

## 🚨 CRITICAL FIX #3: Input Validation (30 minutes)

**Install validator:**
```bash
cd backend
npm install express-validator
```

**Create validation middleware:**

**File:** `backend/middleware/validation.js`
```javascript
import { body, validationResult } from 'express-validator';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

export const articleValidation = [
  body('title').trim().isLength({ min: 1, max: 200 }).escape(),
  body('content').trim().isLength({ min: 1, max: 50000 }),
  body('published').optional().isBoolean(),
  body('image').optional().isURL()
];

export const testimonialValidation = [
  body('name').trim().isLength({ min: 2, max: 100 }).escape(),
  body('content').trim().isLength({ min: 10, max: 1000 }).escape(),
  body('rating').optional().isInt({ min: 1, max: 5 }),
  body('published').optional().isBoolean()
];

export const submissionValidation = [
  body('name').trim().isLength({ min: 2, max: 100 }).escape(),
  body('email').isEmail().normalizeEmail(),
  body('phone').optional().trim().matches(/^\+?[0-9\s-]+$/),
  body('message').trim().isLength({ min: 10, max: 2000 }).escape()
];

export const loginValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 })
];
```

**Update routes:**

**File:** `backend/routes/articles.js`
```javascript
import { articleValidation, validate } from '../middleware/validation.js';

// Add validation to create/update routes
router.post('/', authenticateToken, articleValidation, validate, async (req, res) => {
  // ... existing code
});

router.put('/:id', authenticateToken, articleValidation, validate, async (req, res) => {
  // ... existing code
});
```

**File:** `backend/routes/submissions.js`
```javascript
import { submissionValidation, validate } from '../middleware/validation.js';

router.post('/', submissionValidation, validate, async (req, res) => {
  // ... existing code
});
```

**File:** `backend/routes/auth.js`
```javascript
import { loginValidation, validate } from '../middleware/validation.js';

router.post('/login', loginValidation, validate, async (req, res) => {
  // ... existing code
});
```

---

## 🚨 CRITICAL FIX #4: Rate Limiting (15 minutes)

**Install rate limiter:**
```bash
cd backend
npm install express-rate-limit
```

**File:** `backend/middleware/rateLimiter.js`
```javascript
import rateLimit from 'express-rate-limit';

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  skipSuccessfulRequests: true,
  message: 'Too many login attempts, please try again in 15 minutes',
  standardHeaders: true,
  legacyHeaders: false,
});

export const submissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 3,
  message: 'Too many submissions, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});
```

**Update routes:**

**File:** `backend/routes/auth.js`
```javascript
import { loginLimiter } from '../middleware/rateLimiter.js';

router.post('/login', loginLimiter, loginValidation, validate, async (req, res) => {
  // ... existing code
});
```

**File:** `backend/routes/submissions.js`
```javascript
import { submissionLimiter } from '../middleware/rateLimiter.js';

router.post('/', submissionLimiter, submissionValidation, validate, async (req, res) => {
  // ... existing code
});
```

**File:** `backend/server.js`
```javascript
import { apiLimiter } from './middleware/rateLimiter.js';

// Apply to all API routes
app.use('/api/', apiLimiter);
```

---

## 🔒 HIGH PRIORITY FIX #5: Security Headers (10 minutes)

**Install helmet:**
```bash
cd backend
npm install helmet
```

**File:** `backend/server.js`
```javascript
import helmet from 'helmet';

// Add after CORS, before routes
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'", process.env.FRONTEND_URL]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

---

## 🔒 HIGH PRIORITY FIX #6: Admin Authorization (20 minutes)

**File:** `backend/middleware/auth.js`
```javascript
import jwt from 'jsonwebtoken';

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// NEW: Add admin check
export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};
```

**Update all admin routes:**

**File:** `backend/routes/articles.js`
```javascript
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

// Protect admin operations
router.post('/', authenticateToken, requireAdmin, articleValidation, validate, async (req, res) => {
  // ... existing code
});

router.put('/:id', authenticateToken, requireAdmin, articleValidation, validate, async (req, res) => {
  // ... existing code
});

router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  // ... existing code
});
```

**Repeat for:**
- `backend/routes/testimonials.js`
- `backend/routes/settings.js`

---

## 🔒 HIGH PRIORITY FIX #7: Secure File Upload (30 minutes)

**Install multer:**
```bash
cd backend
npm install multer
```

**File:** `backend/routes/upload.js` (REPLACE ENTIRE FILE)
```javascript
import express from 'express';
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import { mkdirSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const uploadsDir = join(__dirname, '../uploads');

if (!existsSync(uploadsDir)) {
  mkdirSync(uploadsDir, { recursive: true });
}

const router = express.Router();

// Allowed file types
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const hash = crypto.randomBytes(16).toString('hex');
    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `${Date.now()}-${hash}${ext}`;
    cb(null, filename);
  }
});

// Configure multer upload
const upload = multer({
  storage,
  limits: {
    fileSize: MAX_SIZE,
    files: 1
  },
  fileFilter: (req, file, cb) => {
    // Check MIME type
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      return cb(new Error('Invalid file type. Only JPEG, PNG, WebP, and GIF allowed.'));
    }
    
    // Check file extension
    const ext = path.extname(file.originalname).toLowerCase();
    if (!['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) {
      return cb(new Error('Invalid file extension'));
    }
    
    cb(null, true);
  }
});

// Upload endpoint
router.post('/image', authenticateToken, requireAdmin, (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'File too large. Maximum size is 5MB.' });
      }
      return res.status(400).json({ message: err.message });
    } else if (err) {
      return res.status(400).json({ message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const url = `/uploads/${req.file.filename}`;
    res.json({ url });
  });
});

export default router;
```

**Update frontend to use FormData:**

**File:** `src/api/apiClient.js`
```javascript
// Add new upload method
upload: {
  image: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    
    const token = getToken();
    const response = await fetch(`${API_URL}/upload/image`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData, // Don't set Content-Type, browser will set it with boundary
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Upload failed' }));
      throw error;
    }

    return response.json();
  },
},
```

**Update Articles component:**

**File:** `src/pages/admin/Articles.jsx`
```javascript
const handleImageUpload = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  // Validate file type
  if (!file.type.startsWith('image/')) {
    toast.error('يرجى اختيار صورة');
    return;
  }

  // Validate file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    toast.error('حجم الصورة كبير جداً (الحد الأقصى 5MB)');
    return;
  }

  setUploading(true);
  try {
    const data = await api.upload.image(file); // Pass file directly
    setForm({ ...form, image: `http://localhost:5000${data.url}` });
    toast.success('تم رفع الصورة بنجاح');
  } catch (error) {
    toast.error('فشل رفع الصورة');
  }
  setUploading(false);
};
```

---

## ✅ VERIFICATION CHECKLIST

After implementing all fixes, verify:

```bash
# 1. Test CORS
curl -H "Origin: http://evil.com" http://localhost:5000/api/health
# Should return CORS error

# 2. Test rate limiting
for i in {1..10}; do curl -X POST http://localhost:5000/api/auth/login -d '{"email":"test","password":"test"}' -H "Content-Type: application/json"; done
# Should block after 5 attempts

# 3. Test input validation
curl -X POST http://localhost:5000/api/submissions \
  -H "Content-Type: application/json" \
  -d '{"name":"<script>alert(1)</script>","email":"invalid","message":"x"}'
# Should return validation errors

# 4. Test admin authorization
# Login as non-admin, try to create article
# Should return 403 Forbidden

# 5. Test file upload
# Try uploading .exe file
# Should be rejected

# 6. Check security headers
curl -I http://localhost:5000/api/health
# Should see X-Frame-Options, X-Content-Type-Options, etc.
```

---

## 🚀 DEPLOYMENT STEPS

1. **Update environment variables:**
```bash
# Production .env
PORT=5000
JWT_SECRET=<your-64-char-secret>
NODE_ENV=production
FRONTEND_URL=https://your-domain.com
```

2. **Install dependencies:**
```bash
cd backend
npm install

cd ..
npm install
```

3. **Test locally:**
```bash
# Terminal 1: Backend
cd backend
npm start

# Terminal 2: Frontend
npm run dev
```

4. **Run security checks:**
```bash
npm audit
npm audit fix
```

5. **Build for production:**
```bash
npm run build
```

---

## 📊 BEFORE/AFTER COMPARISON

### Before Fixes:
- ❌ CORS: Open to all origins
- ❌ JWT: Weak secret
- ❌ Input: No validation
- ❌ Rate Limiting: None
- ❌ File Upload: Insecure
- ❌ Authorization: Missing checks
- ❌ Security Headers: None

### After Fixes:
- ✅ CORS: Restricted to frontend domain
- ✅ JWT: Cryptographically secure secret
- ✅ Input: Full validation with sanitization
- ✅ Rate Limiting: Login (5/15min), Submissions (3/15min)
- ✅ File Upload: Type validation, size limits, secure naming
- ✅ Authorization: Admin-only routes protected
- ✅ Security Headers: Helmet with CSP, HSTS, etc.

---

## 🆘 TROUBLESHOOTING

**Issue:** CORS errors after fix  
**Solution:** Make sure FRONTEND_URL in .env matches your frontend URL exactly

**Issue:** Rate limiting too strict  
**Solution:** Adjust `max` value in rateLimiter.js

**Issue:** File upload not working  
**Solution:** Check uploads directory permissions: `chmod 755 backend/uploads`

**Issue:** Validation errors on valid input  
**Solution:** Check validation rules in middleware/validation.js

---

## 📞 SUPPORT

If you encounter issues:
1. Check the full SECURITY_AUDIT_REPORT.md
2. Review error logs in terminal
3. Test each fix individually
4. Verify environment variables are set correctly

---

**Estimated Time:** 2-4 hours  
**Difficulty:** Intermediate  
**Impact:** Blocks 9 critical/high security vulnerabilities

**DO NOT SKIP THESE FIXES BEFORE PRODUCTION DEPLOYMENT**
