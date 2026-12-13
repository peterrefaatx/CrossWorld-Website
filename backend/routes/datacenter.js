import express from 'express';
import { body, validationResult } from 'express-validator';
import { database } from '../db/database.js';
import { authenticateToken, requireAdmin, requireAnyRole } from '../middleware/auth.js';
import { isSafePublicHttpUrl } from '../utils/urlSecurity.js';

export { isSafePublicHttpUrl };

const router = express.Router();

const isProd = () => process.env.NODE_ENV === 'production';

function sanitizeWorkspacePayload({ savedIds, collections, recordNotes }) {
  const cleanSavedIds = [];
  if (Array.isArray(savedIds)) {
    const seen = new Set();
    for (const id of savedIds.slice(0, 200)) {
      if (typeof id === 'string') {
        const t = id.trim();
        if (t && t.length <= 120 && !seen.has(t)) {
          seen.add(t);
          cleanSavedIds.push(t);
        }
      }
    }
  }

  const cleanCollections = [];
  if (Array.isArray(collections)) {
    for (const c of collections.slice(0, 100)) {
      if (!c || typeof c !== 'object') continue;
      const cid = typeof c.id === 'string' ? c.id.trim().slice(0, 120) : '';
      const cname = typeof c.name === 'string' ? c.name.trim().slice(0, 180) : '';
      if (!cid || !cname) continue;
      cleanCollections.push({
        id: cid,
        name: cname,
        description: typeof c.description === 'string' ? c.description.slice(0, 600) : '',
        tags: Array.isArray(c.tags)
          ? c.tags.filter((t) => typeof t === 'string').map((t) => t.slice(0, 60)).slice(0, 20)
          : [],
        recordIds: Array.isArray(c.recordIds)
          ? c.recordIds.filter((r) => typeof r === 'string').map((r) => r.slice(0, 120)).slice(0, 200)
          : [],
        internalNotes: typeof c.internalNotes === 'string' ? c.internalNotes.slice(0, 4000) : '',
        createdAt: typeof c.createdAt === 'string' ? c.createdAt.slice(0, 40) : '',
        updatedAt: typeof c.updatedAt === 'string' ? c.updatedAt.slice(0, 40) : '',
      });
    }
  }

  const cleanNotes = {};
  if (recordNotes && typeof recordNotes === 'object' && !Array.isArray(recordNotes)) {
    const entries = Object.entries(recordNotes).slice(0, 300);
    for (const [k, v] of entries) {
      if (typeof k === 'string' && typeof v === 'string') {
        const keyTrimmed = k.trim();
        if (keyTrimmed && keyTrimmed.length <= 120) {
          cleanNotes[keyTrimmed] = v.slice(0, 4000);
        }
      }
    }
  }

  return { savedIds: cleanSavedIds, collections: cleanCollections, recordNotes: cleanNotes };
}

// Protect all Data Center API routes: valid JWT + admin, editor, or staff role required
router.use(authenticateToken);
router.use(requireAnyRole('admin', 'editor', 'staff'));

/**
 * GET /api/v1/datacenter/workspace
 */
router.get('/workspace', async (req, res) => {
  try {
    const ws = await database.datacenter.getWorkspace();
    res.json({
      version: Number(ws.version || 0),
      savedIds: ws.savedIds || [],
      collections: ws.collections || [],
      recordNotes: ws.recordNotes || {},
      updatedAt: ws.updatedAt || null,
      updatedBy: ws.updatedBy || null,
    });
  } catch (err) {
    console.error('[DataCenter] GET /workspace error:', err?.message);
    res.status(500).json({ message: 'Failed to load workspace' });
  }
});

/**
 * PUT /api/v1/datacenter/workspace
 */
router.put(
  '/workspace',
  [
    body('savedIds').optional().isArray({ max: 200 }),
    body('savedIds.*').optional().isString().isLength({ min: 1, max: 120 }),
    body('collections').optional().isArray({ max: 100 }),
    body('recordNotes').optional().isObject(),
    body('expectedVersion').optional({ nullable: true }).isInt({ min: 0 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Invalid workspace payload' });
    }
    try {
      const sanitized = sanitizeWorkspacePayload(req.body || {});
      const actor = req.user?.email || req.user?.name || req.user?.id || 'team_user';
      const expectedVersion =
        req.body?.expectedVersion !== undefined && req.body?.expectedVersion !== null
          ? Number(req.body.expectedVersion)
          : null;

      const updated = await database.datacenter.saveWorkspace({
        ...sanitized,
        actor,
        expectedVersion,
      });
      res.json(updated);
    } catch (err) {
      if (err?.code === 'VERSION_CONFLICT') {
        return res.status(409).json({
          message: 'Workspace was updated concurrently; please refresh and merge',
          current: err.current || null,
        });
      }
      console.error('[DataCenter] PUT /workspace error:', err?.message);
      res.status(500).json({
        message: 'Failed to save workspace',
        ...(isProd() ? {} : { detail: err?.message }),
      });
    }
  }
);

/**
 * GET /api/v1/datacenter/audit-logs
 * Restricted strictly to Admin accounts.
 */
router.get('/audit-logs', requireAdmin, async (req, res) => {
  try {
    const logs = await database.datacenter.getAuditLogs();
    res.json({ logs });
  } catch (err) {
    console.error('[DataCenter] GET /audit-logs error:', err?.message);
    res.status(500).json({ message: 'Failed to fetch audit logs' });
  }
});

/**
 * POST /api/v1/datacenter/check-urls
 * Strict DNS + IP-range SSRF-guarded HEAD check with manual redirect handling and proper timer cleanup.
 */
router.post(
  '/check-urls',
  [body('urls').isArray({ min: 1, max: 20 })],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Invalid URL list' });
    }

    const urls = req.body.urls.slice(0, 20);
    const results = new Array(urls.length);
    const CONCURRENCY = 5;

    for (let i = 0; i < urls.length; i += CONCURRENCY) {
      const batch = urls.slice(i, i + CONCURRENCY);
      await Promise.all(
        batch.map(async (url, offset) => {
          const idx = i + offset;
          if (typeof url !== 'string' || !(await isSafePublicHttpUrl(url))) {
            results[idx] = { url, ok: false, status: 'BLOCKED_UNSAFE_URL' };
            return;
          }
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 4000);
          try {
            const resp = await fetch(url, {
              method: 'HEAD',
              redirect: 'manual',
              signal: controller.signal,
            });
            results[idx] = {
              url,
              ok: resp.ok || (resp.status >= 300 && resp.status < 400),
              status: resp.status,
            };
          } catch (e) {
            results[idx] = {
              url,
              ok: false,
              status: e?.name === 'AbortError' ? 'TIMEOUT' : 'FETCH_ERROR',
            };
          } finally {
            clearTimeout(timer);
          }
        })
      );
    }

    res.json({ checkedAt: new Date().toISOString(), results });
  }
);

export default router;
