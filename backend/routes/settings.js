import express from 'express';
import { database } from '../db/database.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get settings (public)
router.get('/', async (req, res) => {
  try {
    const settings = await database.settings.get();
    res.json(settings);
  } catch (error) {
    console.error('[Settings] GET error:', error?.message);
    res.status(500).json({ error: 'Failed to load settings' });
  }
});

// Update settings (admin only; strict hero whitelist)
router.put('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const body = req.body || {};
    if (typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ error: 'Invalid settings payload' });
    }
    const settings = await database.settings.update(body);
    res.json(settings);
  } catch (error) {
    console.error('[Settings] PUT error:', error?.message);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;
