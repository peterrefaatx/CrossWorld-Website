import express from 'express';
import Parser from 'rss-parser';

const router = express.Router();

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

    const contentType = imgRes.headers.get('content-type');
    const contentLength = imgRes.headers.get('content-length');

    // Set the headers and stream the image response back
    res.setHeader('Content-Type', contentType || 'image/jpeg');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    
    if (contentLength) {
      res.setHeader('Content-Length', contentLength);
    }
    
    // Set caching headers so the client/CDN caches the proxied image
    res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours

    const blob = await imgRes.arrayBuffer();
    res.send(Buffer.from(blob));
  } catch (error) {
    console.error('Error in image proxy:', error);
    res.status(500).json({ error: 'Failed to proxy image', message: error.message });
  }
});

// GET /api/v1/rss/spain-in-arabic
router.get('/spain-in-arabic', async (req, res) => {
  try {
    const now = Date.now();
    
    // Check if cache is valid
    if (cache.data && cache.timestamp && (now - cache.timestamp) < cache.ttl) {
      return res.json(cache.data);
    }
    
    // Fetch from WordPress REST API (per_page=30 for history, _embed=true to fetch featured images and authors)
    const wpRes = await fetch('https://espanaenarabe.com/wp-json/wp/v2/posts?per_page=30&_embed=true');
    if (!wpRes.ok) {
      throw new Error(`WordPress REST API returned status: ${wpRes.status}`);
    }
    
    const posts = await wpRes.json();
    
    // Transform WordPress posts to the same consistent format
    const articles = posts.map(post => {
      // Find featured image URL
      let featuredImage = null;
      if (post._embedded && post._embedded['wp:featuredmedia'] && post._embedded['wp:featuredmedia'][0]) {
        const media = post._embedded['wp:featuredmedia'][0];
        featuredImage = media.source_url || 
                        (media.media_details && media.media_details.sizes && media.media_details.sizes.large && media.media_details.sizes.large.source_url) ||
                        (media.media_details && media.media_details.sizes && media.media_details.sizes.full && media.media_details.sizes.full.source_url);
      }
      
      const authorName = post._embedded && post._embedded['author'] && post._embedded['author'][0] 
        ? post._embedded['author'][0].name 
        : null;

      const title = stripHtml(post.title?.rendered || '');
      const description = truncate(stripHtml(post.excerpt?.rendered || post.content?.rendered || ''), 200);
      const content = stripHtml(post.content?.rendered || '');

      return {
        id: post.id.toString(),
        title: title,
        description: description,
        content: content,
        link: post.link,
        pubDate: post.date, // WordPress post date
        image: featuredImage,
        source: 'espanaenarabe.com',
        author: authorName
      };
    });
    
    // Update cache
    cache = {
      data: {
        success: true,
        feed: {
          title: 'إسبانيا بالعربي',
          description: 'أخبار ومستجدات إسبانيا باللغة العربية',
          link: 'https://espanaenarabe.com'
        },
        articles: articles,
        cachedAt: new Date().toISOString()
      },
      timestamp: now,
      ttl: cache.ttl
    };
    
    res.json(cache.data);
  } catch (error) {
    console.error('Error fetching WordPress REST API:', error);
    
    // Return cached data if available even if expired
    if (cache.data) {
      return res.json({
        ...cache.data,
        cachedAt: cache.data.cachedAt,
        warning: 'Using cached data due to fetch error'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to fetch RSS feed',
      message: error.message
    });
  }
});

// GET /api/v1/rss/parainmigrantes
router.get('/parainmigrantes', async (req, res) => {
  try {
    const now = Date.now();
    
    // Check if cache is valid
    if (cachePara.data && cachePara.timestamp && (now - cachePara.timestamp) < cachePara.ttl) {
      return res.json(cachePara.data);
    }
    
    const feedRes = await fetch('https://www.parainmigrantes.info/feed/');
    if (!feedRes.ok) {
      throw new Error(`WordPress feed returned status: ${feedRes.status}`);
    }
    const feedXml = await feedRes.text();
    const feed = await parser.parseString(feedXml);
    
    const articles = feed.items.map(item => {
      // Find thumbnail image URL
      let imageUrl = null;
      if (item.mediaContent && item.mediaContent['media:thumbnail'] && item.mediaContent['media:thumbnail'][0]) {
        imageUrl = item.mediaContent['media:thumbnail'][0].$?.url || null;
      }
      
      const title = stripHtml(item.title || '');
      const description = truncate(stripHtml(item.contentSnippet || item.content || ''), 200);
      const content = stripHtml(item.content || '');

      return {
        id: item.guid || item.link,
        title: title,
        description: description,
        content: content,
        link: item.link,
        pubDate: item.pubDate, // RSS feed item date
        image: imageUrl,
        source: 'parainmigrantes.info',
        author: item.creator || item['dc:creator'] || null
      };
    });
    
    // Update cache
    cachePara = {
      data: {
        success: true,
        feed: {
          title: feed.title || 'Parainmigrantes',
          description: feed.description || 'Noticias y novedades de extranjería y nacionalidad española',
          link: feed.link || 'https://www.parainmigrantes.info'
        },
        articles: articles,
        cachedAt: new Date().toISOString()
      },
      timestamp: now,
      ttl: cachePara.ttl
    };
    
    res.json(cachePara.data);
  } catch (error) {
    console.error('Error fetching/parsing Parainmigrantes RSS feed:', error);
    
    // Return cached data if available even if expired
    if (cachePara.data) {
      return res.json({
        ...cachePara.data,
        cachedAt: cachePara.data.cachedAt,
        warning: 'Using cached data due to fetch error'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to fetch RSS feed',
      message: error.message
    });
  }
});

export default router;
