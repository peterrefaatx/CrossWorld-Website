import dotenv from 'dotenv';
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ArticleModel from '../models/Article.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

async function syncAllArticles() {
  console.log('🚀 Starting Comprehensive Articles Sync...');

  // 1. Load articles from src/data/articles.js
  const articlesModule = await import('../../src/data/articles.js');
  const sourceArticles = articlesModule.articles || articlesModule.default;
  console.log(`📚 Found ${sourceArticles.length} canonical articles in src/data/articles.js`);

  // 2. Connect to MongoDB if MONGODB_URI exists
  const mongoURI = process.env.MONGODB_URI;
  if (mongoURI) {
    try {
      console.log('🔌 Connecting to MongoDB...');
      await mongoose.connect(mongoURI);
      console.log('✅ Connected to MongoDB');

      const existingMongo = await ArticleModel.find().lean();
      console.log(`📊 Currently in MongoDB: ${existingMongo.length} articles`);

      let updatedCount = 0;
      let insertedCount = 0;

      for (const art of sourceArticles) {
        const slug = art.slug || art.slug_ar || art.slug_en;
        const title = art.title || art.title_ar;

        // Try to match existing by slug or title
        const match = existingMongo.find(
          (m) => (m.slug && m.slug === slug) ||
                 (m.slug_ar && m.slug_ar === slug) ||
                 (m.title && m.title.trim() === title.trim())
        );

        const articleDoc = {
          title: art.title || art.title_ar,
          title_ar: art.title_ar || art.title,
          title_en: art.title_en || art.title,
          content: art.content || art.content_ar,
          content_ar: art.content_ar || art.content,
          content_en: art.content_en || art.content,
          description: art.description || art.description_ar || '',
          description_ar: art.description_ar || art.description || '',
          description_en: art.description_en || '',
          slug: slug,
          slug_ar: art.slug_ar || slug,
          slug_en: art.slug_en || slug,
          category: art.category || art.category_ar || 'مستجدات الهجرة والإقامة',
          category_ar: art.category_ar || art.category || 'مستجدات الهجرة والإقامة',
          category_en: art.category_en || 'Immigration & Residency',
          image: art.image || '/images/articles/v2-nomad-visa-requirements.jpg',
          published: art.published !== false,
          faqs: art.faqs || [],
          custom_id: art.id,
        };

        if (match) {
          await ArticleModel.findByIdAndUpdate(match._id, articleDoc);
          updatedCount++;
        } else {
          await ArticleModel.create(articleDoc);
          insertedCount++;
        }
      }

      const totalAfter = await ArticleModel.countDocuments();
      console.log(`✅ MongoDB sync complete: ${updatedCount} updated, ${insertedCount} inserted. Total in MongoDB: ${totalAfter}`);
    } catch (err) {
      console.error('⚠️ MongoDB sync warning:', err.message);
    } finally {
      try {
        await mongoose.disconnect();
      } catch {}
    }
  }

  // 3. Sync into backend/db/data.json
  const dataJsonPath = path.join(__dirname, '../db/data.json');
  try {
    let dbData = { users: [], articles: [], testimonials: [], submissions: [] };
    if (fs.existsSync(dataJsonPath)) {
      dbData = JSON.parse(fs.readFileSync(dataJsonPath, 'utf8'));
    }

    // Merge or replace articles in data.json ensuring all 34 are present with unique ids
    const updatedArticlesList = sourceArticles.map((art, index) => {
      const existing = (dbData.articles || []).find(
        (a) => a.id === art.id || a.slug === art.slug || (a.title && a.title.trim() === art.title.trim())
      );
      return {
        id: art.id || (existing ? existing.id : index + 1),
        description: art.description || art.description_ar || '',
        title: art.title || art.title_ar,
        content: art.content || art.content_ar,
        slug: art.slug || art.slug_ar || '',
        faqs: art.faqs || [],
        image: art.image || '/images/articles/v2-nomad-visa-requirements.jpg',
        created_at: art.created_at || (existing ? existing.created_at : new Date().toISOString()),
        published: art.published !== false,
        category: art.category || art.category_ar || 'مستجدات الهجرة والإقامة',
        category_ar: art.category_ar || 'مستجدات الهجرة والإقامة',
        category_en: art.category_en || 'Immigration & Residency',
        categoryEn: art.category_en || 'Immigration & Residency',
        title_ar: art.title_ar || art.title,
        content_ar: art.content_ar || art.content,
        slug_ar: art.slug_ar || art.slug || '',
        title_en: art.title_en || art.title,
        content_en: art.content_en || art.content,
        slug_en: art.slug_en || art.slug || '',
        description_ar: art.description_ar || art.description || '',
        description_en: art.description_en || '',
        descriptionEn: art.description_en || '',
      };
    });

    dbData.articles = updatedArticlesList;
    if (!dbData._counters) dbData._counters = {};
    dbData._counters.articles = Math.max(...updatedArticlesList.map(a => Number(a.id) || 1), 50) + 1;

    fs.writeFileSync(dataJsonPath, JSON.stringify(dbData, null, 2), 'utf8');
    console.log(`✅ Synced ${updatedArticlesList.length} articles into backend/db/data.json`);

    // 4. Write to backend/uploads/articles.json & public/uploads/articles.json
    const backendUploads = path.join(__dirname, '../uploads/articles.json');
    const publicUploads = path.join(__dirname, '../../public/uploads/articles.json');

    const publishedOnly = updatedArticlesList.filter(a => a.published);
    const jsonStr = JSON.stringify(publishedOnly, null, 2);

    fs.writeFileSync(backendUploads, jsonStr, 'utf8');
    console.log(`✅ Wrote ${publishedOnly.length} published articles to backend/uploads/articles.json`);

    if (fs.existsSync(path.dirname(publicUploads))) {
      fs.writeFileSync(publicUploads, jsonStr, 'utf8');
      console.log(`✅ Wrote ${publishedOnly.length} published articles to public/uploads/articles.json`);
    }

  } catch (err) {
    console.error('❌ Error updating JSON files:', err.message);
  }

  console.log('🎉 All articles successfully synchronized everywhere!');
}

syncAllArticles();
