import express from 'express';
import Parser from 'rss-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const router = express.Router();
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
    const imageUrl = req.query.url;
    if (!imageUrl) {
      return res.status(400).json({ error: 'Missing image url parameter' });
    }

    // Ensure the image URL belongs to allowed domains for security
    let referer = '';
    if (imageUrl.startsWith('https://espanaenarabe.com/') || imageUrl.startsWith('http://espanaenarabe.com/')) {
      referer = 'https://espanaenarabe.com/';
    } else if (imageUrl.startsWith('https://www.parainmigrantes.info/') || imageUrl.startsWith('http://www.parainmigrantes.info/') ||
               imageUrl.startsWith('https://parainmigrantes.info/') || imageUrl.startsWith('http://parainmigrantes.info/')) {
      referer = 'https://www.parainmigrantes.info/';
    }

    if (!referer) {
      return res.status(403).json({ error: 'Access forbidden: Only espanaenarabe.com and parainmigrantes.info images can be proxied' });
    }

    // Fetch the image from the origin site, spoofing the referer
    const imgRes = await fetch(imageUrl, {
      headers: {
        'Referer': referer
      }
    });

    if (!imgRes.ok) {
      throw new Error(`Failed to fetch image from source: ${imgRes.status}`);
    }

    const contentType = imgRes.headers.get('content-type') || '';
    if (!contentType.startsWith('image/')) {
      return res.status(400).json({ error: 'Source URL does not return a valid image' });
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
    let outputContentType = contentType || 'image/jpeg';

    const requestedWidth = parseInt(req.query.w, 10);
    const isResizableFormat =
      contentType.startsWith('image/') &&
      !contentType.includes('svg') &&
      !contentType.includes('gif');

    if (isResizableFormat && Number.isFinite(requestedWidth) && requestedWidth > 0) {
      const clampedWidth = Math.min(Math.max(requestedWidth, 100), 1200);
      try {
        outputBuffer = await sharp(outputBuffer)
          .rotate()
          .resize({ width: clampedWidth, withoutEnlargement: true })
          .webp({ quality: 78, effort: 4 })
          .toBuffer();
        outputContentType = 'image/webp';
      } catch (sharpErr) {
        // Fallback silently to original image buffer if sharp cannot decode
      }
    }

    // Set headers and caching so the client/CDN caches the optimized image
    res.setHeader('Content-Type', outputContentType);
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Content-Length', outputBuffer.length);
    res.setHeader('Cache-Control', 'public, max-age=2592000, stale-while-revalidate=86400'); // Cache for 30 days

    res.send(outputBuffer);
  } catch (error) {
    console.error('Error in image proxy:', error);
    res.status(500).json({ error: 'Failed to proxy image', message: error.message });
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
