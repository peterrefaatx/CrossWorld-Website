import express from 'express';
import Parser from 'rss-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { isSafePublicHttpUrl } from '../utils/urlSecurity.js';

const router = express.Router();
const isProd = () => process.env.NODE_ENV === 'production';

const ALLOWED_IMAGE_PROXY_REFERERS = {
  'espanaenarabe.com': 'https://espanaenarabe.com/',
  'www.espanaenarabe.com': 'https://espanaenarabe.com/',
  'parainmigrantes.info': 'https://www.parainmigrantes.info/',
  'www.parainmigrantes.info': 'https://www.parainmigrantes.info/',
};

const ALLOWED_RASTER_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

async function fetchImageWithSafeRedirects(initialUrl, referer, maxRedirects = 3) {
  let currentUrl = initialUrl;
  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    if (!(await isSafePublicHttpUrl(currentUrl))) {
      return { blocked: true };
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    let res;
    try {
      res = await fetch(currentUrl, {
        headers: { Referer: referer },
        redirect: 'manual',
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      if (!location || hop === maxRedirects) {
        return { badRedirect: true };
      }
      currentUrl = new URL(location, currentUrl).toString();
      continue;
    }

    return { res };
  }
  return { badRedirect: true };
}
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const parser = new Parser({
  customFields: {
    item: [
      ['media:content', 'mediaContent']
    ]
  }
});

// In-memory cache with 10-minute TTL for Spain in Arabic
let cache = {
  data: null,
  timestamp: null,
  ttl: 10 * 60 * 1000 // 10 minutes in milliseconds
};

// In-memory cache with 10-minute TTL for Parainmigrantes
let cachePara = {
  data: null,
  timestamp: null,
  ttl: 10 * 60 * 1000 // 10 minutes in milliseconds
};

// Helper function to strip HTML tags and decode HTML entities from text
const stripHtml = (html) => {
  if (!html) return '';
  let clean = html
    .replace(/<[^>]*>/g, '')
    .replace(/&#8211;/g, '–')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”')
    .replace(/&#8217;/g, '’')
    .replace(/&#8230;/g, '…')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .trim();
  return clean;
};

// Helper function to truncate text
const truncate = (text, maxLength = 200) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};

// GET /api/v1/rss/image-proxy?url=...
router.get('/image-proxy', async (req, res) => {
  try {
    const rawUrl = req.query.url;
    if (!rawUrl || typeof rawUrl !== 'string' || rawUrl.length > 2048) {
      return res.status(400).json({ error: 'Missing or invalid image url parameter' });
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      return res.status(400).json({ error: 'Invalid image URL' });
    }

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return res.status(403).json({ error: 'Unsupported URL protocol' });
    }

    const referer = ALLOWED_IMAGE_PROXY_REFERERS[parsedUrl.hostname.toLowerCase()];
    if (!referer) {
      return res.status(403).json({ error: 'Access forbidden: Only espanaenarabe.com and parainmigrantes.info images can be proxied' });
    }

    const fetchResult = await fetchImageWithSafeRedirects(parsedUrl.toString(), referer);
    if (fetchResult.blocked) {
      return res.status(403).json({ error: 'Blocked unsafe image target' });
    }
    if (fetchResult.badRedirect || !fetchResult.res) {
      return res.status(502).json({ error: 'Invalid redirect from image origin' });
    }

    const imgRes = fetchResult.res;
    if (!imgRes.ok) {
      return res.status(502).json({ error: 'Failed to fetch image from upstream origin' });
    }

    const rawContentType = imgRes.headers.get('content-type') || '';
    const mimeType = rawContentType.split(';')[0].trim().toLowerCase();
    if (!ALLOWED_RASTER_IMAGE_MIMES.has(mimeType)) {
      return res.status(400).json({ error: 'Source URL does not return an allowed raster image' });
    }

    const contentLength = parseInt(imgRes.headers.get('content-length') || '0', 10);
    const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
    if (contentLength > MAX_IMAGE_SIZE) {
      return res.status(413).json({ error: 'Image exceeds maximum allowed proxy size (10MB)' });
    }

    const blob = await imgRes.arrayBuffer();
    if (blob.byteLength > MAX_IMAGE_SIZE) {
      return res.status(413).json({ error: 'Image exceeds maximum allowed proxy size (10MB)' });
    }

    let outputBuffer = Buffer.from(blob);
    let outputContentType = mimeType;

    const requestedWidth = parseInt(req.query.w, 10);
    const isResizableFormat = mimeType !== 'image/gif';

    if (isResizableFormat && Number.isFinite(requestedWidth) && requestedWidth > 0) {
      const clampedWidth = Math.min(Math.max(requestedWidth, 100), 1200);
      try {
        outputBuffer = await sharp(outputBuffer, { limitInputPixels: 40_000_000 })
          .rotate()
          .resize({ width: clampedWidth, withoutEnlargement: true })
          .webp({ quality: 78, effort: 4 })
          .toBuffer();
        outputContentType = 'image/webp';
      } catch {
        // Fallback silently to original raster buffer if sharp cannot decode
      }
    }

    // Set headers and caching so the client/CDN caches the optimized image
    res.setHeader('Content-Type', outputContentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Content-Length', outputBuffer.length);
    res.setHeader('Cache-Control', 'public, max-age=2592000, stale-while-revalidate=86400'); // Cache for 30 days

    res.send(outputBuffer);
  } catch (error) {
    console.error('Error in image proxy:', error?.message);
    res.status(500).json({
      error: 'Failed to proxy image',
      ...(isProd() ? {} : { message: error?.message }),
    });
  }
});

// GET /api/v1/rss/spain-in-arabic
router.get('/spain-in-arabic', async (req, res) => {
  try {
    // Serve from static JSON file
    const jsonPath = path.join(__dirname, '../uploads/spain-in-arabic.json');
    
    // Check if file exists
    if (fs.existsSync(jsonPath)) {
      const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      return res.json(data);
    }
    
    // Fallback: Return cached data if available
    if (cache.data) {
      return res.json({
        ...cache.data,
        warning: 'Using fallback data - static file not found'
      });
    }
    
    res.status(503).json({
      success: false,
      error: 'RSS feed data not available',
      message: 'Static JSON file not found and no cache available'
    });
  } catch (error) {
    console.error('Error serving Spain in Arabic RSS:', error);
    
    // Return cached data if available
    if (cache.data) {
      return res.json({
        ...cache.data,
        warning: 'Using cached data due to error'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to serve RSS feed',
      message: error.message
    });
  }
});

// GET /api/v1/rss/parainmigrantes
router.get('/parainmigrantes', async (req, res) => {
  try {
    // Serve from static JSON file
    const jsonPath = path.join(__dirname, '../uploads/parainmigrantes.json');
    
    // Check if file exists
    if (fs.existsSync(jsonPath)) {
      const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      return res.json(data);
    }
    
    // Fallback: Return cached data if available
    if (cachePara.data) {
      return res.json({
        ...cachePara.data,
        warning: 'Using fallback data - static file not found'
      });
    }
    
    res.status(503).json({
      success: false,
      error: 'RSS feed data not available',
      message: 'Static JSON file not found and no cache available'
    });
  } catch (error) {
    console.error('Error serving Parainmigrantes RSS:', error);
    
    // Return cached data if available
    if (cachePara.data) {
      return res.json({
        ...cachePara.data,
        warning: 'Using cached data due to error'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to serve RSS feed',
      message: error.message
    });
  }
});

export default router;
