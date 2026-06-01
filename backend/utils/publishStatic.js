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

// Translation function using Google Translate with retry logic
const translateToArabic = async (text, retries = 3) => {
  if (!text || text.trim() === '') return text;
  
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await translate(text, { from: 'es', to: 'ar' });
      if (result.text && result.text.trim() !== '') {
        return result.text;
      }
    } catch (error) {
      console.warn(`Translation attempt ${attempt}/${retries} failed:`, error.message);
      
      // If this is not the last attempt, wait before retrying
      if (attempt < retries) {
        const waitTime = attempt * 1000; // Exponential backoff: 1s, 2s, 3s
        console.log(`Waiting ${waitTime}ms before retry...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }
  
  // If all retries failed, return original text
  console.error(`❌ Translation failed after ${retries} attempts, keeping Spanish text:`, text.substring(0, 50) + '...');
  return text;
};

// Batch translation with delay and retry logic
const translateBatch = async (texts) => {
  const translations = [];
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < texts.length; i++) {
    const translated = await translateToArabic(texts[i]);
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
  
  console.log(`Translation summary: ${successCount} succeeded, ${failCount} failed out of ${texts.length} total`);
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

  // 1. Fetch & Publish Spain in Arabic
  try {
    console.log('Fetching Spain in Arabic feed for static publishing...');
    const wpRes = await fetch('https://espanaenarabe.com/wp-json/wp/v2/posts?per_page=30&_embed=true');
    if (!wpRes.ok) {
      throw new Error(`WordPress REST API returned status: ${wpRes.status}`);
    }
    const posts = await wpRes.json();
    const articles = posts.map(post => {
      let featuredImage = null;
      if (post._embedded && post._embedded['wp:featuredmedia'] && post._embedded['wp:featuredmedia'][0]) {
        const media = post._embedded['wp:featuredmedia'][0];
        featuredImage = media.source_url || 
                        (media.media_details && media.media_details.sizes && media.media_details.sizes.large && media.media_details.sizes.large.source_url) ||
                        (media.media_details && media.media_details.sizes && media.media_details.sizes.full && media.media_details.sizes.full.source_url);
      }
      const authorName = post._embedded && post._embedded['author'] && post._embedded['author'][0] ? post._embedded['author'][0].name : null;
      return {
        id: post.id.toString(),
        title: stripHtml(post.title?.rendered || ''),
        description: truncate(stripHtml(post.excerpt?.rendered || post.content?.rendered || ''), 200),
        content: stripHtml(post.content?.rendered || ''),
        link: post.link,
        pubDate: post.date,
        image: featuredImage,
        source: 'espanaenarabe.com',
        author: authorName
      };
    });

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
    const localSpainPath = path.join(uploadDir, 'spain-in-arabic.json');
    fs.writeFileSync(localSpainPath, spainJson, 'utf8');
    console.log('✅ Generated spain-in-arabic.json locally');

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

  // 2. Fetch & Publish Para Inmigrantes (with Arabic translation)
  try {
    console.log('Fetching Para Inmigrantes feed for static publishing...');
    const feedRes = await fetch('https://www.parainmigrantes.info/feed/');
    if (!feedRes.ok) {
      throw new Error(`WordPress feed returned status: ${feedRes.status}`);
    }
    const feedXml = await feedRes.text();
    const feed = await parser.parseString(feedXml);
    
    // Load existing translations cache if it exists
    const cacheFilePath = path.join(uploadDir, 'parainmigrantes.json');
    let translationCache = {};
    
    if (fs.existsSync(cacheFilePath)) {
      try {
        const existingData = JSON.parse(fs.readFileSync(cacheFilePath, 'utf8'));
        if (existingData.articles) {
          // Build cache from existing translations
          existingData.articles.forEach(article => {
            if (article.id && article.title && article.titleEs) {
              translationCache[article.id] = {
                title: article.title,
                description: article.description,
                titleEs: article.titleEs,
                descriptionEs: article.descriptionEs
              };
            }
          });
          console.log(`📦 Loaded ${Object.keys(translationCache).length} cached translations`);
        }
      } catch (err) {
        console.warn('Could not load translation cache:', err.message);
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

    // Separate articles into cached and new
    const articlesToTranslate = [];
    const articles = [];
    
    for (const article of articlesWithOriginal) {
      const cached = translationCache[article.id];
      
      if (cached && cached.titleEs === article.titleOriginal) {
        // Use cached translation
        articles.push({
          ...article,
          title: cached.title,
          titleEs: cached.titleEs,
          description: cached.description,
          descriptionEs: cached.descriptionEs
        });
      } else {
        // Need to translate
        articlesToTranslate.push(article);
      }
    }
    
    console.log(`📊 Translation status: ${articles.length} cached, ${articlesToTranslate.length} need translation`);
    
    // Translate only new articles
    if (articlesToTranslate.length > 0) {
      console.log(`Translating ${articlesToTranslate.length} new Parainmigrantes articles to Arabic...`);
      const titlesToTranslate = articlesToTranslate.map(a => a.titleOriginal);
      const descriptionsToTranslate = articlesToTranslate.map(a => a.descriptionOriginal);
      
      const translatedTitles = await translateBatch(titlesToTranslate);
      const translatedDescriptions = await translateBatch(descriptionsToTranslate);
      
      // Add newly translated articles
      articlesToTranslate.forEach((article, index) => {
        articles.push({
          ...article,
          title: translatedTitles[index],
          titleEs: article.titleOriginal,
          description: translatedDescriptions[index],
          descriptionEs: article.descriptionOriginal
        });
      });
      
      console.log('✅ Translation completed for new Parainmigrantes articles');
    } else {
      console.log('✅ All articles already translated (using cache)');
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
    console.log('✅ Generated parainmigrantes.json locally (with cached translations)');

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
    console.error('❌ Failed to publish parainmigrantes.json:', error);
  }
};
