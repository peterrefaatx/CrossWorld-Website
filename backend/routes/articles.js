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
    const articleData = {
      ...req.body,
      created_at: new Date()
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
    const article = await database.articles.update(req.params.id, req.body);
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
