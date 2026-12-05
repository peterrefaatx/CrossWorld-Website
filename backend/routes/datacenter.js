import express from 'express';
import { body, validationResult } from 'express-validator';
import { database } from '../db/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

function isSafePublicHttpUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    // SSRF guard: block localhost, loopback, IPv4 private/link-local/metadata ranges
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

// Protect all Data Center operational workspace & internal notes endpoints with server-side JWT verification
router.use(authenticateToken);

/**
 * GET /api/v1/datacenter/workspace
 * Loads shared team collections, savedIds, and confidential internal notes (never public).
 */
router.get('/workspace', async (req, res) => {
  try {
    const ws = await database.datacenter.getWorkspace();
    res.json({
      savedIds: ws.savedIds || [],
      collections: ws.collections || [],
      recordNotes: ws.recordNotes || {},
      updatedAt: ws.updatedAt || null,
      updatedBy: ws.updatedBy || null,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load workspace', error: err.message });
  }
});

/**
 * PUT /api/v1/datacenter/workspace
 * Validates and persists team research collections & internal notes with audit trail.
 */
router.put(
  '/workspace',
  [
    body('savedIds').optional().isArray({ max: 200 }),
    body('collections').optional().isArray({ max: 100 }),
    body('recordNotes').optional().isObject(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    try {
      const { savedIds = [], collections = [], recordNotes = {} } = req.body || {};
      const actor = req.user?.email || req.user?.name || req.user?.id || 'team_user';
      const updated = await database.datacenter.saveWorkspace({
        savedIds,
        collections,
        recordNotes,
        actor,
      });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: 'Failed to save workspace', error: err.message });
    }
  }
);

/**
 * GET /api/v1/datacenter/audit-logs
 * Returns recent research workspace modification audit history.
 */
router.get('/audit-logs', async (req, res) => {
  try {
    const logs = await database.datacenter.getAuditLogs();
    res.json({ logs });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch audit logs', error: err.message });
  }
});

/**
 * POST /api/v1/datacenter/check-urls
 * SSRF-guarded server-side URL reachability verification for Data Intelligence Dashboard.
 */
router.post(
  '/check-urls',
  [body('urls').isArray({ min: 1, max: 20 })],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Invalid URL list', errors: errors.array() });
    }
    const results = [];
    for (const url of req.body.urls.slice(0, 20)) {
      if (!isSafePublicHttpUrl(url)) {
        results.push({ url, ok: false, status: 'BLOCKED_UNSAFE_URL' });
        continue;
      }
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        const resp = await fetch(url, { method: 'HEAD', signal: controller.signal });
        clearTimeout(timer);
        results.push({ url, ok: resp.ok, status: resp.status });
      } catch (e) {
        results.push({ url, ok: false, status: e?.name === 'AbortError' ? 'TIMEOUT' : 'FETCH_ERROR' });
      }
    }
    res.json({ checkedAt: new Date().toISOString(), results });
  }
);

export default router;
