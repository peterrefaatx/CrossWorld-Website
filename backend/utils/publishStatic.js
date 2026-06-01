import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cloudinary from '../config/cloudinary.js';
import { database } from '../db/database.js';
import Parser from 'rss-parser';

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

// Translation function using MyMemory Translation API (free, no API key needed)
const translateToArabic = async (text) => {
  if (!text || text.trim() === '') return text;
  
  try {
    // Using MyMemory Translation API (free, 1000 words/day limit per IP)
    const encodedText = encodeURIComponent(text);
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=es|ar`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        }
      }
    );

    if (!response.ok) {
      console.warn(`Translation API returned status ${response.status}, using original text`);
      return text;
    }

    const data = await response.json();
    
    if (data.responseStatus === 200 && data.responseData && data.responseData.translatedText) {
      return data.responseData.translatedText;
    }
    
    console.warn('Translation API returned unexpected format, using original text');
    return text;
  } catch (error) {
    console.warn('Translation failed, using original text:', error.message);
    return text; // Fallback to original text if translation fails
  }
};

// Translation function for Arabic to English
const translateToEnglish = async (text) => {
  if (!text || text.trim() === '') return text;
  
  try {
    const encodedText = encodeURIComponent(text);
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=ar|en`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        }
      }
    );

    if (!response.ok) {
      console.warn(`Translation API returned status ${response.status}, using original text`);
      return text;
    }

    const data = await response.json();
    
    if (data.responseStatus === 200 && data.responseData && data.responseData.translatedText) {
      return data.responseData.translatedText;
    }
    
    console.warn('Translation API returned unexpected format, using original text');
    return text;
  } catch (error) {
    console.warn('Translation failed, using original text:', error.message);
    return text;
  }
};

// Batch translation with delay to respect rate limits
const translateBatch = async (texts) => {
  const translations = [];
  for (let i = 0; i < texts.length; i++) {
    const translated = await translateToArabic(texts[i]);
    translations.push(translated);
    // Add small delay between requests to avoid rate limiting (800ms)
    if (i < texts.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 800));
    }
  }
  return translations;
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const publishArticlesJson = async () => {
  try {
    // 1. Fetch all published articles from DB
    const publishedArticles = await database.articles.findPublished();

    // 2. Translate articles to English (Arabic → English)
    console.log(`Translating ${publishedArticles.length} articles to English...`);
    const articlesWithTranslation = [];
    
    for (const article of publishedArticles) {
      // Translate title and content preview
      const titleEn = await translateToEnglish(article.title);
      const contentPreview = article.content.substring(0, 200);
      const contentEn = await translateToEnglish(contentPreview);
      
      articlesWithTranslation.push({
        ...article.toObject ? article.toObject() : article,
        titleEn,
        contentEn,
        titleAr: article.title,
        contentAr: article.content
      });
      
      // Small delay between translations
      await new Promise(resolve => setTimeout(resolve, 800));
    }
    
    console.log('✅ Translation completed for articles');

    // 3. Format as JSON
    const jsonContent = JSON.stringify(articlesWithTranslation, null, 2);

    // 4. Write locally (for development fallback and backup)
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const localFilePath = path.join(uploadDir, 'articles.json');
    fs.writeFileSync(localFilePath, jsonContent, 'utf8');
    console.log('✅ Generated articles.json locally at:', localFilePath);

    // 5. Upload to Cloudinary if configured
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

    // 2. Translate testimonials to English (Arabic → English)
    console.log(`Translating ${publishedTestimonials.length} testimonials to English...`);
    const testimonialsWithTranslation = [];
    
    for (const testimonial of publishedTestimonials) {
      // Translate text and role
      const textEn = await translateToEnglish(testimonial.text);
      const roleEn = await translateToEnglish(testimonial.role);
      
      testimonialsWithTranslation.push({
        ...testimonial.toObject ? testimonial.toObject() : testimonial,
        textEn,
        roleEn,
        textAr: testimonial.text,
        roleAr: testimonial.role
      });
      
      // Small delay between translations
      await new Promise(resolve => setTimeout(resolve, 800));
    }
    
    console.log('✅ Translation completed for testimonials');

    // 3. Format as JSON
    const jsonContent = JSON.stringify(testimonialsWithTranslation, null, 2);

    // 4. Write locally (for development fallback and backup)
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const localFilePath = path.join(uploadDir, 'testimonials.json');
    fs.writeFileSync(localFilePath, jsonContent, 'utf8');
    console.log('✅ Generated testimonials.json locally at:', localFilePath);

    // 5. Upload to Cloudinary if configured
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

    // Translate titles and descriptions to Arabic
    console.log(`Translating ${articlesWithOriginal.length} Parainmigrantes articles to Arabic...`);
    const titlesToTranslate = articlesWithOriginal.map(a => a.titleOriginal);
    const descriptionsToTranslate = articlesWithOriginal.map(a => a.descriptionOriginal);
    
    const translatedTitles = await translateBatch(titlesToTranslate);
    const translatedDescriptions = await translateBatch(descriptionsToTranslate);
    
    // Combine original and translated content
    const articles = articlesWithOriginal.map((article, index) => ({
      ...article,
      title: translatedTitles[index],
      titleEs: article.titleOriginal, // Keep Spanish version
      description: translatedDescriptions[index],
      descriptionEs: article.descriptionOriginal // Keep Spanish version
    }));
    
    console.log('✅ Translation completed for Parainmigrantes articles');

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
    const localParaPath = path.join(uploadDir, 'parainmigrantes.json');
    fs.writeFileSync(localParaPath, paraJson, 'utf8');
    console.log('✅ Generated parainmigrantes.json locally');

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
