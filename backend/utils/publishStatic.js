import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cloudinary from '../config/cloudinary.js';
import { database } from '../db/database.js';
import Parser from 'rss-parser';
import { translate } from '@vitalets/google-translate-api';

const parser = new Parser({
  customFields: {
    item: [
      ['media:content', 'mediaContent']
    ]
  }
});

const stripHtml = (html) => {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&#8211;/g, '–')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”')
    .replace(/&#8217;/g, '’')
    .replace(/&#8230;/g, '…')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .trim();
};

const truncate = (text, maxLength = 200) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};

// Translation function using Google Translate (GTX API + vitalets fallback) with retry logic
const translateText = async (text, { from, to }) => {
  if (!text || text.trim() === '') return text;

  // 1. Primary: Google Chrome Extension endpoint (most reliable, never blocks server IPs, handles HTML/entities)
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=dict-chrome-ex&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': '*/*',
      },
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data[0] && Array.isArray(data[0])) {
        const fullTranslation = data[0].map(item => item[0]).filter(Boolean).join('');
        if (fullTranslation.trim() !== '') {
          return fullTranslation;
        }
      }
    }
  } catch (e) {
    // continue to fallback
  }

  // 2. Fallback: MyMemory Translation API (truncate to 450 chars to avoid query length limit)
  try {
    const safeText = text.length > 450 ? text.substring(0, 450) : text;
    const myMemoryUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(safeText)}&langpair=${from}|${to}&de=info@crossworldspain.com`;
    const res = await fetch(myMemoryUrl, { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = await res.json();
      const translated = data?.responseData?.translatedText;
      if (translated && translated.trim() !== '' && !translated.startsWith('MYMEMORY WARNING')) {
        return translated;
      }
    }
  } catch (e) {
    // continue to next fallback
  }

  // 3. Fallback: @vitalets/google-translate-api
  try {
    const result = await translate(text, { from, to });
    if (result.text && result.text.trim() !== '') {
      return result.text;
    }
  } catch (error) {
    // If all fail, return original text gracefully
  }

  return text;
};

// Batch translation with delay and retry logic
const translateBatch = async (texts, { from, to }) => {
  const translations = [];
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < texts.length; i++) {
    const translated = await translateText(texts[i], { from, to });
    translations.push(translated);
    
    // Track success/failure
    if (translated !== texts[i]) {
      successCount++;
    } else {
      failCount++;
    }
    
    // Small delay between requests (300ms) to avoid rate limiting
    if (i < texts.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  }
  
  console.log(`Translation (${from}->${to}) summary: ${successCount} succeeded, ${failCount} failed out of ${texts.length} total`);
  return translations;
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const publishArticlesJson = async () => {
  try {
    // 1. Fetch all published articles from DB
    const publishedArticles = await database.articles.findPublished();

    // 2. Format as JSON
    const jsonContent = JSON.stringify(publishedArticles || [], null, 2);

    // 3. Write locally (for development fallback and backup)
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const localFilePath = path.join(uploadDir, 'articles.json');
    fs.writeFileSync(localFilePath, jsonContent, 'utf8');
    console.log('✅ Generated articles.json locally at:', localFilePath);

    // 4. Upload to Cloudinary if configured
    if (process.env.CLOUDINARY_CLOUD_NAME) {
      console.log('Uploading articles.json to Cloudinary CDN...');
      
      const base64Data = Buffer.from(jsonContent).toString('base64');
      const dataUri = `data:application/json;base64,${base64Data}`;

      const uploadResult = await cloudinary.uploader.upload(dataUri, {
        resource_type: 'raw',
        public_id: 'crossworld/articles',
        format: 'json',
        invalidate: true,
        overwrite: true
      });

      console.log('✅ Published articles.json to Cloudinary CDN');
      console.log('   URL:', uploadResult.secure_url);
      console.log('   Public ID:', uploadResult.public_id);
      return uploadResult.secure_url;
    }
  } catch (error) {
    console.error('❌ Failed to publish articles.json:', error);
  }
};

export const publishTestimonialsJson = async () => {
  try {
    // 1. Fetch all published testimonials from DB
    const publishedTestimonials = await database.testimonials.findPublished();

    // 2. Format as JSON
    const jsonContent = JSON.stringify(publishedTestimonials || [], null, 2);

    // 3. Write locally (for development fallback and backup)
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const localFilePath = path.join(uploadDir, 'testimonials.json');
    fs.writeFileSync(localFilePath, jsonContent, 'utf8');
    console.log('✅ Generated testimonials.json locally at:', localFilePath);

    // 4. Upload to Cloudinary if configured
    if (process.env.CLOUDINARY_CLOUD_NAME) {
      console.log('Uploading testimonials.json to Cloudinary CDN...');
      
      const base64Data = Buffer.from(jsonContent).toString('base64');
      const dataUri = `data:application/json;base64,${base64Data}`;

      const uploadResult = await cloudinary.uploader.upload(dataUri, {
        resource_type: 'raw',
        public_id: 'crossworld/testimonials',
        format: 'json',
        invalidate: true,
        overwrite: true
      });

      console.log('✅ Published testimonials.json to Cloudinary CDN');
      console.log('   URL:', uploadResult.secure_url);
      console.log('   Public ID:', uploadResult.public_id);
      return uploadResult.secure_url;
    }
  } catch (error) {
    console.error('❌ Failed to publish testimonials.json:', error);
  }
};

export const publishRssFeedsJson = async () => {
  const uploadDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  // 1. Fetch & Publish Spain in Arabic (with English translation)
  try {
    console.log('Fetching Spain in Arabic feed for static publishing...');
    const wpRes = await fetch('https://espanaenarabe.com/wp-json/wp/v2/posts?per_page=30&_embed=true');
    if (!wpRes.ok) {
      throw new Error(`WordPress REST API returned status: ${wpRes.status}`);
    }
    const posts = await wpRes.json();

    // Load existing translations cache for Spain in Arabic if it exists
    const localSpainPath = path.join(uploadDir, 'spain-in-arabic.json');
    let spainTranslationCache = {};
    if (fs.existsSync(localSpainPath)) {
      try {
        const existingData = JSON.parse(fs.readFileSync(localSpainPath, 'utf8'));
        if (existingData.articles) {
          existingData.articles.forEach(article => {
            if (article.id && article.titleEn) {
              spainTranslationCache[article.id] = {
                titleEn: article.titleEn,
                descriptionEn: article.descriptionEn
              };
            }
          });
          console.log(`📦 Loaded ${Object.keys(spainTranslationCache).length} cached English translations for Spain in Arabic`);
        }
      } catch (err) {
        console.warn('Could not load Spain in Arabic translation cache:', err.message);
      }
    }

    const articles = posts.map(post => {
      let featuredImage = null;
      if (post._embedded && post._embedded['wp:featuredmedia'] && post._embedded['wp:featuredmedia'][0]) {
        const media = post._embedded['wp:featuredmedia'][0];
        featuredImage = media.source_url || 
                        (media.media_details && media.media_details.sizes && media.media_details.sizes.large && media.media_details.sizes.large.source_url) ||
                        (media.media_details && media.media_details.sizes && media.media_details.sizes.full && media.media_details.sizes.full.source_url);
      }
      const authorName = post._embedded && post._embedded['author'] && post._embedded['author'][0] ? post._embedded['author'][0].name : null;
      const articleId = post.id.toString();
      const title = stripHtml(post.title?.rendered || '');
      const description = truncate(stripHtml(post.excerpt?.rendered || post.content?.rendered || ''), 200);

      const cached = spainTranslationCache[articleId];

      return {
        id: articleId,
        title: title,
        titleEn: cached?.titleEn || null,
        description: description,
        descriptionEn: cached?.descriptionEn || null,
        content: stripHtml(post.content?.rendered || ''),
        link: post.link,
        pubDate: post.date,
        image: featuredImage,
        source: 'espanaenarabe.com',
        author: authorName
      };
    });

    // Find Spain in Arabic articles needing English translation
    const spainToTranslateEn = articles.filter(a => !a.titleEn);
    console.log(`📊 Spain in Arabic translation status: ${articles.length - spainToTranslateEn.length} cached, ${spainToTranslateEn.length} need English translation`);

    if (spainToTranslateEn.length > 0) {
      console.log(`Translating ${spainToTranslateEn.length} Spain in Arabic articles to English...`);
      const titlesToTranslate = spainToTranslateEn.map(a => a.title);
      const descriptionsToTranslate = spainToTranslateEn.map(a => a.description);

      const translatedTitles = await translateBatch(titlesToTranslate, { from: 'ar', to: 'en' });
      const translatedDescriptions = await translateBatch(descriptionsToTranslate, { from: 'ar', to: 'en' });

      spainToTranslateEn.forEach((article, index) => {
        article.titleEn = translatedTitles[index];
        article.descriptionEn = translatedDescriptions[index];
      });

      console.log('✅ English translation completed for Spain in Arabic articles');
    }

    const spainData = {
      success: true,
      feed: {
        title: 'إسبانيا بالعربي',
        description: 'أخبار ومستجدات إسبانيا باللغة العربية',
        link: 'https://espanaenarabe.com'
      },
      articles: articles,
      cachedAt: new Date().toISOString()
    };

    const spainJson = JSON.stringify(spainData, null, 2);
    fs.writeFileSync(localSpainPath, spainJson, 'utf8');
    const publicSpainPath = path.join(__dirname, '../../public/uploads/spain-in-arabic.json');
    try {
      const publicDir = path.dirname(publicSpainPath);
      if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
      fs.writeFileSync(publicSpainPath, spainJson, 'utf8');
    } catch (e) {
      console.warn('Could not write to public/uploads:', e.message);
    }
    console.log('✅ Generated spain-in-arabic.json locally (with English translations)');

    if (process.env.CLOUDINARY_CLOUD_NAME) {
      const base64Data = Buffer.from(spainJson).toString('base64');
      const dataUri = `data:application/json;base64,${base64Data}`;
      const uploadResult = await cloudinary.uploader.upload(dataUri, {
        resource_type: 'raw',
        public_id: 'crossworld/spain-in-arabic',
        format: 'json',
        invalidate: true,
        overwrite: true
      });
      console.log('✅ Published spain-in-arabic.json to Cloudinary CDN');
      console.log('   URL:', uploadResult.secure_url);
      console.log('   Public ID:', uploadResult.public_id);
    }
  } catch (error) {
    console.error('❌ Failed to publish spain-in-arabic.json:', error);
  }

  // 2. Fetch & Publish Para Inmigrantes (with Arabic & English translation)
  try {
    console.log('Fetching Para Inmigrantes feed for static publishing...');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let feedRes;
    try {
      feedRes = await fetch('https://www.parainmigrantes.info/feed/', {
        signal: controller.signal,
        headers: {
          'User-Agent': 'CrossWorld-FeedSync/1.0 (+https://www.crossworldspain.com)',
          'Accept': 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
          'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
        },
      });
    } finally {
      clearTimeout(timer);
    }
    if (!feedRes.ok) {
      console.warn(`⚠️ Skipped parainmigrantes.json refresh: feed returned HTTP ${feedRes.status}`);
      return;
    }
    const contentType = (feedRes.headers.get('content-type') || '').toLowerCase();
    const feedXml = await feedRes.text();
    const trimmed = feedXml.trimStart();
    if (!trimmed.startsWith('<?xml') && !trimmed.startsWith('<rss') && !trimmed.startsWith('<feed')) {
      console.warn(
        `⚠️ Skipped parainmigrantes.json refresh: remote host returned non-XML (${contentType || 'unknown'}); keeping existing cache`
      );
      return;
    }
    const feed = await parser.parseString(feedXml);
    
    // Load existing translations cache if it exists
    const cacheFilePath = path.join(uploadDir, 'parainmigrantes.json');
    let translationCache = {};
    
    if (fs.existsSync(cacheFilePath)) {
      try {
        const existingData = JSON.parse(fs.readFileSync(cacheFilePath, 'utf8'));
        if (existingData.articles) {
          existingData.articles.forEach(article => {
            if (article.id && article.titleEs) {
              translationCache[article.id] = {
                title: article.title,
                description: article.description,
                titleEs: article.titleEs,
                descriptionEs: article.descriptionEs,
                titleEn: article.titleEn || null,
                descriptionEn: article.descriptionEn || null
              };
            }
          });
          console.log(`📦 Loaded ${Object.keys(translationCache).length} cached translations for Parainmigrantes`);
        }
      } catch (err) {
        console.warn('Could not load Parainmigrantes translation cache:', err.message);
      }
    }
    
    // First, prepare articles with original Spanish content
    const articlesWithOriginal = feed.items.map(item => {
      let imageUrl = null;
      if (item.mediaContent && item.mediaContent['media:thumbnail'] && item.mediaContent['media:thumbnail'][0]) {
        imageUrl = item.mediaContent['media:thumbnail'][0].$?.url || null;
      }
      return {
        id: item.guid || item.link,
        titleOriginal: stripHtml(item.title || ''),
        descriptionOriginal: truncate(stripHtml(item.contentSnippet || item.content || ''), 200),
        content: stripHtml(item.content || ''),
        link: item.link,
        pubDate: item.pubDate,
        image: imageUrl,
        source: 'parainmigrantes.info',
        author: item.creator || item['dc:creator'] || null
      };
    });

    const articles = [];
    const articlesToTranslateAr = [];
    const articlesToTranslateEn = [];
    
    for (const article of articlesWithOriginal) {
      const cached = translationCache[article.id];
      const matchesOriginal = cached && cached.titleEs === article.titleOriginal;

      const titleAr = matchesOriginal ? cached.title : null;
      const descriptionAr = matchesOriginal ? cached.description : null;
      const titleEn = matchesOriginal ? cached.titleEn : null;
      const descriptionEn = matchesOriginal ? cached.descriptionEn : null;

      const preparedArticle = {
        ...article,
        title: titleAr,
        titleEs: article.titleOriginal,
        titleEn: titleEn,
        description: descriptionAr,
        descriptionEs: article.descriptionOriginal,
        descriptionEn: descriptionEn
      };

      articles.push(preparedArticle);

      if (!titleAr) {
        articlesToTranslateAr.push(preparedArticle);
      }
      if (!titleEn) {
        articlesToTranslateEn.push(preparedArticle);
      }
    }
    
    console.log(`📊 Parainmigrantes status: ${articles.length - articlesToTranslateAr.length} cached Arabic, ${articlesToTranslateAr.length} need Arabic translation`);
    console.log(`📊 Parainmigrantes status: ${articles.length - articlesToTranslateEn.length} cached English, ${articlesToTranslateEn.length} need English translation`);
    
    // 1. Translate Arabic if needed
    if (articlesToTranslateAr.length > 0) {
      console.log(`Translating ${articlesToTranslateAr.length} Parainmigrantes articles to Arabic...`);
      const titlesToTranslate = articlesToTranslateAr.map(a => a.titleOriginal);
      const descriptionsToTranslate = articlesToTranslateAr.map(a => a.descriptionOriginal);
      
      const translatedTitles = await translateBatch(titlesToTranslate, { from: 'es', to: 'ar' });
      const translatedDescriptions = await translateBatch(descriptionsToTranslate, { from: 'es', to: 'ar' });
      
      articlesToTranslateAr.forEach((article, index) => {
        article.title = translatedTitles[index];
        article.description = translatedDescriptions[index];
      });
      console.log('✅ Arabic translation completed for Parainmigrantes');
    }
    
    // 2. Translate English if needed
    if (articlesToTranslateEn.length > 0) {
      console.log(`Translating ${articlesToTranslateEn.length} Parainmigrantes articles to English...`);
      const titlesToTranslate = articlesToTranslateEn.map(a => a.titleOriginal);
      const descriptionsToTranslate = articlesToTranslateEn.map(a => a.descriptionOriginal);
      
      const translatedTitles = await translateBatch(titlesToTranslate, { from: 'es', to: 'en' });
      const translatedDescriptions = await translateBatch(descriptionsToTranslate, { from: 'es', to: 'en' });
      
      articlesToTranslateEn.forEach((article, index) => {
        article.titleEn = translatedTitles[index];
        article.descriptionEn = translatedDescriptions[index];
      });
      console.log('✅ English translation completed for Parainmigrantes');
    }
    
    // Sort articles by date (newest first)
    articles.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));

    const paraData = {
      success: true,
      feed: {
        title: feed.title || 'Parainmigrantes',
        description: feed.description || 'Noticias y novedades de extranjería y nacionalidad española',
        link: feed.link || 'https://www.parainmigrantes.info'
      },
      articles: articles,
      cachedAt: new Date().toISOString()
    };

    const paraJson = JSON.stringify(paraData, null, 2);
    fs.writeFileSync(cacheFilePath, paraJson, 'utf8');
    const publicParaPath = path.join(__dirname, '../../public/uploads/parainmigrantes.json');
    try {
      const publicDir = path.dirname(publicParaPath);
      if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
      fs.writeFileSync(publicParaPath, paraJson, 'utf8');
    } catch (e) {
      console.warn('Could not write to public/uploads:', e.message);
    }
    console.log('✅ Generated parainmigrantes.json locally (with cached Arabic & English translations)');

    if (process.env.CLOUDINARY_CLOUD_NAME) {
      console.log('Uploading parainmigrantes.json to Cloudinary...');
      const base64Data = Buffer.from(paraJson).toString('base64');
      const dataUri = `data:application/json;base64,${base64Data}`;
      
      try {
        const uploadResult = await cloudinary.uploader.upload(dataUri, {
          resource_type: 'raw',
          public_id: 'crossworld/parainmigrantes',
          format: 'json',
          invalidate: true,
          overwrite: true
        });
        console.log('✅ Published parainmigrantes.json to Cloudinary CDN');
        console.log('   URL:', uploadResult.secure_url);
        console.log('   Public ID:', uploadResult.public_id);
      } catch (uploadError) {
        console.error('❌ Cloudinary upload failed for parainmigrantes:', uploadError.message);
        console.error('   Error details:', uploadError);
        throw uploadError;
      }
    }
  } catch (error) {
    console.warn('⚠️ Failed to refresh parainmigrantes.json:', error?.message || error);
  }
};
