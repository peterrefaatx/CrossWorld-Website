import express from 'express';
import { database } from '../db/database.js';
import {
  authenticateToken,
  optionalAuthenticateToken,
  requireAdmin,
  requireAdminOrEditor,
} from '../middleware/auth.js';
import { publishArticlesJson } from '../utils/publishStatic.js';

const router = express.Router();
const safeErr = (err, fallback = 'Internal server error') =>
  process.env.NODE_ENV === 'production' ? fallback : (err?.message || fallback);

const ARTICLE_STRING_FIELDS = [
  ['title', 500],
  ['title_ar', 500],
  ['title_en', 500],
  ['content', 200000],
  ['content_ar', 200000],
  ['content_en', 200000],
  ['description', 2000],
  ['description_ar', 2000],
  ['description_en', 2000],
  ['category', 200],
  ['category_ar', 200],
  ['category_en', 200],
  ['image', 2000],
  ['slug', 300],
  ['slug_ar', 300],
  ['slug_en', 300],
  ['slugEn', 300],
  ['custom_id', 150],
];

function pickArticleFields(body = {}, { isCreate = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const out = {};
  for (const [key, maxLen] of ARTICLE_STRING_FIELDS) {
    if (typeof body[key] === 'string') {
      out[key] = body[key].slice(0, maxLen);
    }
  }
  if (body.published !== undefined) {
    out.published = Boolean(body.published);
  } else if (isCreate) {
    out.published = true;
  }
  if (Array.isArray(body.faqs)) {
    out.faqs = body.faqs.slice(0, 50).map((f) => ({
      ...(typeof f?.question === 'string' ? { question: f.question.slice(0, 500) } : {}),
      ...(typeof f?.question_en === 'string' ? { question_en: f.question_en.slice(0, 500) } : {}),
      ...(typeof f?.q === 'string' ? { q: f.q.slice(0, 500) } : {}),
      ...(typeof f?.answer === 'string' ? { answer: f.answer.slice(0, 4000) } : {}),
      ...(typeof f?.answer_en === 'string' ? { answer_en: f.answer_en.slice(0, 4000) } : {}),
      ...(typeof f?.a === 'string' ? { a: f.a.slice(0, 4000) } : {}),
    }));
  }
  if (Array.isArray(body.steps)) {
    out.steps = body.steps.slice(0, 50).map((s) => ({
      ...(s?.step !== undefined ? { step: Number(s.step) || undefined } : {}),
      ...(typeof s?.title === 'string' ? { title: s.title.slice(0, 400) } : {}),
      ...(typeof s?.title_ar === 'string' ? { title_ar: s.title_ar.slice(0, 400) } : {}),
      ...(typeof s?.title_en === 'string' ? { title_en: s.title_en.slice(0, 400) } : {}),
      ...(typeof s?.titleEn === 'string' ? { titleEn: s.titleEn.slice(0, 400) } : {}),
      ...(typeof s?.description === 'string' ? { description: s.description.slice(0, 4000) } : {}),
      ...(typeof s?.description_ar === 'string' ? { description_ar: s.description_ar.slice(0, 4000) } : {}),
      ...(typeof s?.description_en === 'string' ? { description_en: s.description_en.slice(0, 4000) } : {}),
      ...(typeof s?.descriptionEn === 'string' ? { descriptionEn: s.descriptionEn.slice(0, 4000) } : {}),
      ...(typeof s?.image === 'string' ? { image: s.image.slice(0, 2000) } : {}),
    }));
  }
  return out;
}

// Get all articles (public)
router.get('/', async (req, res) => {
  try {
    const articles = await database.articles.findPublished();
    res.json(articles);
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to load articles') });
  }
});

// Get all articles (admin & editor - includes unpublished)
router.get('/admin', authenticateToken, requireAdminOrEditor, async (req, res) => {
  try {
    const articles = await database.articles.findAll();
    res.json(articles);
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to load admin articles') });
  }
});

// Get single article (drafts restricted to authenticated admin & editor)
router.get('/:id', optionalAuthenticateToken, async (req, res) => {
  try {
    const article = await database.articles.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }
    if (!article.published && (!req.user || !['admin', 'editor'].includes(req.user.role))) {
      return res.status(404).json({ message: 'Article not found' });
    }
    res.json(article);
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to load article') });
  }
});

// Create article (admin & editor)
router.post('/', authenticateToken, requireAdminOrEditor, async (req, res) => {
  try {
    const clean = pickArticleFields(req.body, { isCreate: true });
    if (!clean || !clean.title?.trim() || !clean.content?.trim()) {
      return res.status(400).json({ message: 'Article title and content are required' });
    }
    const articleData = {
      ...clean,
      created_at: new Date(),
    };
    const article = await database.articles.create(articleData);
    await publishArticlesJson();
    res.status(201).json(article);
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to create article') });
  }
});

// Update article (admin & editor)
router.put('/:id', authenticateToken, requireAdminOrEditor, async (req, res) => {
  try {
    const clean = pickArticleFields(req.body, { isCreate: false });
    if (!clean || Object.keys(clean).length === 0) {
      return res.status(400).json({ message: 'Valid article update fields are required' });
    }
    const article = await database.articles.update(req.params.id, clean);
    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }
    await publishArticlesJson();
    res.json(article);
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to update article') });
  }
});

// Delete article (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const deleted = await database.articles.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Article not found' });
    }
    await publishArticlesJson();
    res.json({ message: 'Article deleted' });
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to delete article') });
  }
});

export default router;
