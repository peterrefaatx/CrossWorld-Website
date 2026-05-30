import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cloudinary from '../config/cloudinary.js';
import { database } from '../db/database.js';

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
        public_id: 'crossworld/articles.json',
        invalidate: true
      });

      console.log('✅ Published articles.json to Cloudinary CDN:', uploadResult.secure_url);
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
        public_id: 'crossworld/testimonials.json',
        invalidate: true
      });

      console.log('✅ Published testimonials.json to Cloudinary CDN:', uploadResult.secure_url);
      return uploadResult.secure_url;
    }
  } catch (error) {
    console.error('❌ Failed to publish testimonials.json:', error);
  }
};
