import express from 'express';
import dns from 'node:dns/promises';
import net from 'node:net';
import { body, validationResult } from 'express-validator';
import { database } from '../db/database.js';
import { authenticateToken, requireAdmin, requireAnyRole } from '../middleware/auth.js';

const router = express.Router();

const isProd = () => process.env.NODE_ENV === 'production';

function ipv4ToInt(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

function isBlockedIpv4(ip) {
  const num = ipv4ToInt(ip);
  if (num === null) return true;
  const o1 = (num >>> 24) & 0xff;
  const o2 = (num >>> 16) & 0xff;
  const o3 = (num >>> 8) & 0xff;
  if (o1 === 0) return true; // 0.0.0.0/8 ("this network")
  if (o1 === 10) return true; // 10.0.0.0/8 private
  if (o1 === 100 && o2 >= 64 && o2 <= 127) return true; // 100.64.0.0/10 CGNAT
  if (o1 === 127) return true; // 127.0.0.0/8 loopback
  if (o1 === 169 && o2 === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
  if (o1 === 172 && o2 >= 16 && o2 <= 31) return true; // 172.16.0.0/12 private
  if (o1 === 192 && o2 === 0 && o3 === 0) return true; // 192.0.0.0/24
  if (o1 === 192 && o2 === 0 && o3 === 2) return true; // TEST-NET-1
  if (o1 === 192 && o2 === 168) return true; // 192.168.0.0/16 private
  if (o1 === 198 && (o2 === 18 || o2 === 19)) return true; // benchmarking
  if (o1 >= 224) return true; // multicast & reserved
  return false;
}

function isBlockedIp(rawIp) {
  const ip = String(rawIp || '').trim().toLowerCase().replace(/^\[|\]$/g, '').split('%')[0];
  if (!ip) return true;
  const version = net.isIP(ip);
  if (version === 4) return isBlockedIpv4(ip);
  if (version === 6) {
    if (ip === '::' || ip === '::1') return true;
    // IPv4-mapped IPv6 ::ffff:a.b.c.d or ::ffff:xxxx:yyyy
    if (ip.startsWith('::ffff:')) {
      const mapped = ip.slice(7);
      if (net.isIP(mapped) === 4) return isBlockedIpv4(mapped);
      const hexParts = mapped.split(':');
      if (hexParts.length === 2) {
        const hi = parseInt(hexParts[0], 16);
        const lo = parseInt(hexParts[1], 16);
        if (!Number.isNaN(hi) && !Number.isNaN(lo)) {
          const ipv4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
          return isBlockedIpv4(ipv4);
        }
      }
      return true;
    }
    const firstHextet = parseInt(ip.split(':')[0] || '0', 16);
    if (Number.isNaN(firstHextet)) return true;
    if ((firstHextet & 0xfe00) === 0xfc00) return true; // fc00::/7 Unique Local
    if ((firstHextet & 0xffc0) === 0xfe80) return true; // fe80::/10 Link-Local
    if ((firstHextet & 0xff00) === 0xff00) return true; // ff00::/8 Multicast
    if (firstHextet === 0x0100) return true; // discard prefix
    return false;
  }
  return true;
}

export async function isSafePublicHttpUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (
      !host ||
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.endsWith('.localhost')
    ) {
      return false;
    }

    if (net.isIP(host) !== 0) {
      return !isBlockedIp(host);
    }

    const resolved = await dns.lookup(host, { all: true, verbatim: true });
    if (!Array.isArray(resolved) || resolved.length === 0) return false;
    return resolved.every((entry) => entry?.address && !isBlockedIp(entry.address));
  } catch {
    return false;
  }
}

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
