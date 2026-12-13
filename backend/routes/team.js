import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { database } from '../db/database.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import { sendTeamPushNotification, getVapidPublicKey } from '../config/webPush.js';
import TeamPushSubscription from '../models/TeamPushSubscription.js';
import { isAllowedPushEndpoint } from '../utils/urlSecurity.js';
import {
  DUMMY_BCRYPT_HASH,
  getClientIp,
  checkLockout,
  recordFailure,
  clearFailures,
} from '../utils/loginSecurity.js';

const router = express.Router();

/**
 * Strips password and sensitive auth fields before returning user data to client
 */
const sanitizeUser = (u) => {
  if (!u) return u;
  const { password, trusted_devices, ...safe } = u;
  return safe;
};

/**
 * Unifies main CrossWorld user directory (database.users) into Team Roster format
 * so assignees in /team/tasks always reflect /islamworld/settings accounts.
 */
async function getUnifiedTeamUsers() {
  const [coreUsers, legacyTeamUsers] = await Promise.all([
    database.users.findAll(),
    database.team.getUsers(),
  ]);

  const byEmail = new Map();
  (coreUsers || []).forEach((u) => {
    if (!u?.email) return;
    const key = u.email.trim().toLowerCase();
    byEmail.set(key, {
      id: String(u.id),
      email: u.email,
      name: u.full_name || u.email,
      fullName: u.full_name || u.email,
      role: u.role === 'admin' ? 'Administrator' : u.role === 'editor' ? 'Editor' : 'Staff Member',
      accessRole: u.role || 'staff',
      isAdmin: u.role === 'admin',
      color: u.role === 'admin' ? 'bg-blue-600' : 'bg-emerald-600',
    });
  });

  (legacyTeamUsers || []).forEach((u) => {
    if (!u?.email) return;
    const key = u.email.trim().toLowerCase();
    if (!byEmail.has(key)) {
      byEmail.set(key, { ...sanitizeUser(u), accessRole: u.isAdmin ? 'admin' : 'staff' });
    }
  });

  return Array.from(byEmail.values());
}

/**
 * POST /api/v1/team/login
 * Unified authentication: validates against database.users ONLY (single source of truth).
 * Enforces 2FA redirect for admin/editor accounts so 2FA can never be bypassed.
 */
router.post('/login', async (req, res) => {
  try {
    const { email = '', password = '' } = req.body || {};
    const cleanEmail = String(email).trim().toLowerCase();
    const rawPassword = typeof password === 'string' ? password : '';

    if (!cleanEmail || !rawPassword) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const ip = getClientIp(req);
    const lock = await checkLockout('account_pwd', ip, cleanEmail);
    if (lock.isLocked) {
      return res.status(429).json({
        success: false,
        error: `Too many failed login attempts. Locked for 4 hours. Try again in ${lock.remainingTime}.`,
      });
    }

    const user = await database.users.findByEmail(cleanEmail);
    const hashToCompare = user?.password || DUMMY_BCRYPT_HASH;
    const isValid = await bcrypt.compare(rawPassword, hashToCompare);

    if (!user || !isValid) {
      const fail = await recordFailure('account_pwd', ip, cleanEmail);
      if (fail.isLocked) {
        return res.status(429).json({
          success: false,
          error: 'Too many incorrect password attempts. Login is locked for 4 hours.',
        });
      }
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    await clearFailures('account_pwd', ip, cleanEmail);

    if (user.role !== 'staff') {
      return res.status(403).json({
        success: false,
        status: '2fa_required',
        error: 'Administrator accounts require unified 2-Step Verification login.',
      });
    }

    const safeUser = sanitizeUser(user);
    const tokenVersion = Number(user.token_version || 0);
    const token = process.env.JWT_SECRET
      ? jwt.sign(
          {
            id: safeUser.id,
            email: safeUser.email,
            name: safeUser.full_name,
            role: safeUser.role,
            tokenVersion,
          },
          process.env.JWT_SECRET,
          { expiresIn: '90d' }
        )
      : null;

    res.json({ success: true, user: safeUser, ...(token ? { token } : {}) });
  } catch (err) {
    console.error('[Team] /login error:', err?.message);
    res.status(500).json({ success: false, error: 'Authentication failed' });
  }
});

// Protect all operational /api/v1/team/* routes with server-side JWT verification
router.use(authenticateToken);

const safeTeamErr = (err, fallback = 'Operation failed') =>
  process.env.NODE_ENV === 'production' ? fallback : (err?.message || fallback);

/**
 * GET /api/v1/team/sync
 * Returns full synchronized dataset for team portal: users, clients, tasks
 */
router.get('/sync', async (req, res) => {
  try {
    const users = await getUnifiedTeamUsers();
    const clients = await database.team.getClients();
    const tasks = await database.team.getTasks();
    const programs = await database.team.getPrograms();
    const deletedIds = await database.team.getTombstones();
    res.json({ users, clients, tasks, programs, deletedIds });
  } catch (err) {
    res.status(500).json({ error: safeTeamErr(err, 'Failed to synchronize team workspace') });
  }
});

/**
 * POST /api/v1/team/sync
 * Note: Destructive batch wipe via deletedIds is ignored; deletions must use explicit entity DELETE endpoints.
 */
router.post('/sync', async (req, res) => {
  try {
    const users = await getUnifiedTeamUsers();
    const clients = await database.team.getClients();
    const tasks = await database.team.getTasks();
    const programs = await database.team.getPrograms();
    const deletedIds = await database.team.getTombstones();
    res.json({ users, clients, tasks, programs, deletedIds });
  } catch (err) {
    console.error('[Team] POST /sync error:', err?.message);
    res.status(500).json({ error: 'Failed to synchronize team workspace' });
  }
});

// =================== USERS ===================
router.get('/users', async (req, res) => {
  try {
    const users = await getUnifiedTeamUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: safeTeamErr(err, 'Failed to load team users') });
  }
});

function pickTeamUserProfileFields(body = {}, fixedId = null) {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 200) : '';
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
  return {
    ...(fixedId || body.id ? { id: String(fixedId || body.id).slice(0, 120) } : {}),
    ...(email ? { email } : {}),
    ...(name ? { name } : {}),
    ...(typeof body.role === 'string' ? { role: body.role.trim().slice(0, 100) } : {}),
    ...(body.isAdmin !== undefined ? { isAdmin: Boolean(body.isAdmin) } : {}),
    ...(typeof body.avatar === 'string' ? { avatar: body.avatar.trim().slice(0, 16) } : {}),
    ...(typeof body.color === 'string' ? { color: body.color.trim().slice(0, 40) } : {}),
  };
}

router.post('/users', requireAdmin, async (req, res) => {
  try {
    const profile = pickTeamUserProfileFields(req.body || {});
    if (!profile.email) {
      return res.status(400).json({ error: 'User email is required' });
    }
    const saved = await database.team.saveUser(profile);
    res.status(201).json(sanitizeUser(saved));
  } catch (err) {
    res.status(500).json({ error: safeTeamErr(err, 'Failed to create team user') });
  }
});

router.put('/users/:id', requireAdmin, async (req, res) => {
  try {
    const profile = pickTeamUserProfileFields(req.body || {}, req.params.id);
    const saved = await database.team.saveUser(profile);
    res.json(sanitizeUser(saved));
  } catch (err) {
    res.status(500).json({ error: safeTeamErr(err, 'Failed to update team user') });
  }
});

router.delete('/users/:id', requireAdmin, async (req, res) => {
  try {
    const success = await database.team.deleteUser(req.params.id);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: safeTeamErr(err, 'Failed to delete team user') });
  }
});

// =================== WHITELIST PAYLOAD HELPERS ===================
function pickClientFields(body = {}, fixedId = null) {
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 200) : '';
  return {
    ...(fixedId || body.id ? { id: String(fixedId || body.id).slice(0, 120) } : {}),
    ...(fullName ? { fullName } : {}),
    ...(typeof body.phone === 'string' ? { phone: body.phone.trim().slice(0, 60) } : {}),
    ...(typeof body.email === 'string' ? { email: body.email.trim().slice(0, 200) } : {}),
    ...(typeof body.nieOrPassport === 'string' ? { nieOrPassport: body.nieOrPassport.trim().slice(0, 80) } : {}),
    ...(typeof body.expedienteNumber === 'string' ? { expedienteNumber: body.expedienteNumber.trim().slice(0, 100) } : {}),
    ...(typeof body.stage === 'string' ? { stage: body.stage.trim().slice(0, 80) } : {}),
    ...(typeof body.program === 'string' ? { program: body.program.trim().slice(0, 200) } : {}),
    ...(typeof body.notes === 'string' ? { notes: body.notes.slice(0, 4000) } : {}),
    ...(typeof body.status === 'string' ? { status: body.status.trim().slice(0, 60) } : {}),
    ...(typeof body.createdAt === 'string' ? { createdAt: body.createdAt.slice(0, 40) } : {}),
  };
}

function pickTaskFields(body = {}, fixedId = null) {
  const isReminder = Boolean(
    body.isReminder !== undefined
      ? body.isReminder
      : body.type === 'reminder' || body.assignedToId === 'reminder'
  );
  const validPriorities = ['urgent', 'high', 'normal', 'low'];
  const validStatuses = ['todo', 'in_progress', 'done'];
  const intervalHours = body.reminderIntervalHours
    ? Math.max(1, Math.min(720, Number(body.reminderIntervalHours) || 12))
    : isReminder
    ? 12
    : undefined;

  return {
    ...(fixedId || body.id ? { id: String(fixedId || body.id).slice(0, 120) } : {}),
    ...(typeof body.title === 'string' ? { title: body.title.trim().slice(0, 300) } : {}),
    ...(typeof body.description === 'string' ? { description: body.description.slice(0, 4000) } : {}),
    ...(body.clientId !== undefined ? { clientId: body.clientId ? String(body.clientId).slice(0, 120) : null } : {}),
    ...(body.clientName !== undefined ? { clientName: body.clientName ? String(body.clientName).slice(0, 200) : null } : {}),
    ...(body.assignedToId !== undefined ? { assignedToId: String(body.assignedToId || 'reminder').slice(0, 120) } : {}),
    ...(body.dueDate !== undefined ? { dueDate: body.dueDate ? String(body.dueDate).slice(0, 60) : null } : {}),
    ...(validPriorities.includes(body.priority) ? { priority: body.priority } : {}),
    ...(validStatuses.includes(body.status) ? { status: body.status } : {}),
    ...(Array.isArray(body.checklist)
      ? {
          checklist: body.checklist.slice(0, 100).map((item) => ({
            id: String(item?.id || `c_${Date.now()}`).slice(0, 120),
            text: typeof item?.text === 'string' ? item.text.slice(0, 500) : '',
            completed: Boolean(item?.completed),
          })),
        }
      : {}),
    isReminder,
    ...(intervalHours !== undefined ? { reminderIntervalHours: intervalHours } : {}),
    ...(body.lastRemindedAt !== undefined ? { lastRemindedAt: body.lastRemindedAt ? String(body.lastRemindedAt).slice(0, 60) : null } : {}),
    ...(body.remindTarget !== undefined ? { remindTarget: body.remindTarget ? String(body.remindTarget).slice(0, 120) : null } : {}),
    ...(body.remindTargetName !== undefined ? { remindTargetName: body.remindTargetName ? String(body.remindTargetName).slice(0, 200) : null } : {}),
    ...(body.createdById !== undefined ? { createdById: body.createdById ? String(body.createdById).slice(0, 120) : null } : {}),
    ...(body.createdByName !== undefined ? { createdByName: body.createdByName ? String(body.createdByName).slice(0, 200) : null } : {}),
    ...(body.completedById !== undefined ? { completedById: body.completedById ? String(body.completedById).slice(0, 120) : null } : {}),
    ...(body.completedByName !== undefined ? { completedByName: body.completedByName ? String(body.completedByName).slice(0, 200) : null } : {}),
    ...(body.completedAt !== undefined ? { completedAt: body.completedAt ? String(body.completedAt).slice(0, 60) : null } : {}),
    ...(typeof body.createdAt === 'string' ? { createdAt: body.createdAt.slice(0, 40) } : {}),
  };
}

// =================== CLIENTS (OPENED FILES) ===================
router.get('/clients', async (req, res) => {
  try {
    const clients = await database.team.getClients();
    res.json(clients);
  } catch (err) {
    console.error('[Team] GET /clients error:', err?.message);
    res.status(500).json({ error: 'Failed to load clients' });
  }
});

router.post('/clients', async (req, res) => {
  try {
    const payload = pickClientFields(req.body);
    if (!payload.fullName) {
      return res.status(400).json({ error: 'Client full name is required' });
    }
    const saved = await database.team.saveClient(payload);
    res.status(201).json(saved);
  } catch (err) {
    console.error('[Team] POST /clients error:', err?.message);
    res.status(500).json({ error: 'Failed to create client' });
  }
});

router.put('/clients/:id', async (req, res) => {
  try {
    const payload = pickClientFields(req.body, req.params.id);
    const saved = await database.team.saveClient(payload);
    res.json(saved);
  } catch (err) {
    console.error('[Team] PUT /clients/:id error:', err?.message);
    res.status(500).json({ error: 'Failed to update client' });
  }
});

router.delete('/clients/:id', async (req, res) => {
  try {
    const success = await database.team.deleteClient(req.params.id);
    res.json({ success });
  } catch (err) {
    console.error('[Team] DELETE /clients/:id error:', err?.message);
    res.status(500).json({ error: 'Failed to delete client' });
  }
});

// =================== TASKS ===================
router.get('/tasks', async (req, res) => {
  try {
    const tasks = await database.team.getTasks();
    res.json(tasks);
  } catch (err) {
    console.error('[Team] GET /tasks error:', err?.message);
    res.status(500).json({ error: 'Failed to load tasks' });
  }
});

router.post('/tasks', async (req, res) => {
  try {
    const taskPayload = pickTaskFields(req.body);
    if (!taskPayload.title) {
      return res.status(400).json({ error: 'Task title is required' });
    }

    const saved = await database.team.saveTask(taskPayload);

    // Trigger Mobile Web Push Notification
    try {
      const clientPrefix = saved.clientName ? `[${saved.clientName}] ` : '';
      const creatorPrefix = saved.createdByName ? `${saved.createdByName}: ` : '';
      const effectiveHours = saved.reminderIntervalHours || 12;

      if (saved.isReminder) {
        // REMINDER TASK: Send push to the chosen member (or 'all' for whole team)
        const target = saved.remindTarget || 'all';
        sendTeamPushNotification({
          targetUserId: target,
          title: `New Reminder · Every ${effectiveHours}h`,
          body: `${creatorPrefix}${clientPrefix}${saved.title} • Repeats every ${effectiveHours}h`,
          url: '/team/reminders',
          tag: `task_reminder_${saved.id}`,
          data: { taskId: saved.id, clientId: saved.clientId, isReminder: true },
        }).catch((e) => console.warn('Push error on reminder create:', e.message));
      } else {
        // STANDARD TASK: Notify whole team if assignedToId === 'all', or individual assigned member
        const assignedToId = saved.assignedToId;
        const isSelfAssigned = Boolean(saved.createdById && saved.createdById === assignedToId);

        if (assignedToId === 'all') {
          sendTeamPushNotification({
            targetUserId: 'all',
            title: 'New Team Task Assigned',
            body: `${creatorPrefix}${clientPrefix}${saved.title}`,
            url: '/team/tasks',
            tag: `task_${saved.id}`,
            data: { taskId: saved.id, clientId: saved.clientId },
          }).catch((e) => console.warn('Push error on team task create:', e.message));
        } else if (assignedToId && assignedToId !== 'reminder' && !isSelfAssigned) {
          sendTeamPushNotification({
            targetUserId: assignedToId,
            title: 'New Task Assigned',
            body: `${creatorPrefix}${clientPrefix}${saved.title}`,
            url: '/team/tasks',
            tag: `task_${saved.id}`,
            data: { taskId: saved.id, clientId: saved.clientId },
          }).catch((e) => console.warn('Push error on task create:', e.message));
        }
      }
    } catch {}

    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: safeTeamErr(err, 'Failed to create task') });
  }
});

router.put('/tasks/:id', async (req, res) => {
  try {
    const taskPayload = pickTaskFields(req.body, req.params.id);

    const saved = await database.team.saveTask(taskPayload);

    // Trigger Mobile Web Push Notification on completion, reassignment or urgent update (unless suppressed, e.g. subtask update)
    try {
      if (!req.body.suppressNotification && saved.status === 'done') {
        const creatorId = saved.createdById;
        const completerId = req.body.completedById || req.body.updatedById;
        const completerName = req.body.completedByName || req.body.updatedByName || 'Team Member';
        const clientPrefix = saved.clientName ? `[${saved.clientName}] ` : '';

        if (saved.assignedToId === 'all') {
          // If assigned to all team members, notify everyone when completed
          sendTeamPushNotification({
            targetUserId: 'all',
            title: 'Team Task Completed',
            body: `${completerName} completed: ${clientPrefix}${saved.title}`,
            url: saved.isReminder ? '/team/reminders' : '/team/tasks',
            tag: `task_done_${saved.id}`,
            data: { taskId: saved.id, status: 'done' },
          }).catch((e) => console.warn('Push error on team task completion:', e.message));
        } else if (creatorId && creatorId !== completerId) {
          // Only notify the assigner if someone else completed it
          sendTeamPushNotification({
            targetUserId: creatorId,
            title: 'Task Completed',
            body: `${completerName} completed: ${clientPrefix}${saved.title}`,
            url: saved.isReminder ? '/team/reminders' : '/team/tasks',
            tag: `task_done_${saved.id}`,
            data: { taskId: saved.id, status: 'done' },
          }).catch((e) => console.warn('Push error on task completion:', e.message));
        }
      } else {
        const clientPrefix = saved.clientName ? `[${saved.clientName}] ` : '';
        const effectiveHours = saved.reminderIntervalHours || 12;

        if (saved.isReminder && (req.body.remindTarget || req.body.reminderIntervalHours)) {
          // If reminder target or interval was updated
          sendTeamPushNotification({
            targetUserId: saved.remindTarget || 'all',
            title: `Reminder Updated · Every ${effectiveHours}h`,
            body: `${clientPrefix}${saved.title} • Repeats every ${effectiveHours}h`,
            url: '/team/reminders',
            tag: `task_reminder_${saved.id}`,
            data: { taskId: saved.id, isReminder: true },
          }).catch(() => {});
        } else if (!saved.isReminder && (req.body.assignedToId || req.body.priority === 'urgent')) {
          // If assigned to whole team or a new member
          const assignedToId = saved.assignedToId;
          const isSelfAssigned = Boolean(saved.createdById && saved.createdById === assignedToId);

          if (assignedToId === 'all') {
            sendTeamPushNotification({
              targetUserId: 'all',
              title: 'Task Assigned to Whole Team',
              body: `${clientPrefix}${saved.title}`,
              url: '/team/tasks',
              tag: `task_${saved.id}`,
              data: { taskId: saved.id },
            }).catch(() => {});
          } else if (assignedToId && assignedToId !== 'reminder' && !isSelfAssigned) {
            sendTeamPushNotification({
              targetUserId: assignedToId,
              title: 'Task Assigned to You',
              body: `${clientPrefix}${saved.title}`,
              url: '/team/tasks',
              tag: `task_${saved.id}`,
              data: { taskId: saved.id },
            }).catch(() => {});
          }
        }
      }
    } catch {}

    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: safeTeamErr(err, 'Failed to update task') });
  }
});

router.delete('/tasks/:id', async (req, res) => {
  try {
    const success = await database.team.deleteTask(req.params.id);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: safeTeamErr(err, 'Failed to delete task') });
  }
});

// =================== PROGRAMS ===================
router.get('/programs', async (req, res) => {
  try {
    const programs = await database.team.getPrograms();
    res.json(programs);
  } catch (err) {
    res.status(500).json({ error: safeTeamErr(err, 'Failed to load programs') });
  }
});

router.post('/programs', async (req, res) => {
  try {
    const { name } = req.body;
    const result = await database.team.addProgram(name);
    if (!result.success) {
      return res.status(400).json(result);
    }
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: safeTeamErr(err, 'Failed to create program') });
  }
});

router.put('/programs', async (req, res) => {
  try {
    const { oldName, newName, programs } = req.body;
    if (Array.isArray(programs)) {
      const saved = await database.team.savePrograms(programs);
      return res.json({ success: true, programs: saved });
    }
    const result = await database.team.updateProgram(oldName, newName);
    if (!result.success) {
      return res.status(400).json(result);
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: safeTeamErr(err, 'Failed to update program') });
  }
});

router.delete('/programs/:name', async (req, res) => {
  try {
    const success = await database.team.deleteProgram(req.params.name);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: safeTeamErr(err, 'Failed to delete program') });
  }
});

// =================== PUSH NOTIFICATIONS ===================

/**
 * GET /api/v1/team/notifications/vapid-public-key
 * Returns the public VAPID key needed by the browser to create a PushSubscription
 */
router.get('/notifications/vapid-public-key', (req, res) => {
  const publicKey = getVapidPublicKey();
  if (!publicKey) {
    return res.status(503).json({ success: false, error: 'Push notifications are not configured on server' });
  }
  res.json({ success: true, publicKey });
});

/**
 * POST /api/v1/team/notifications/subscribe
 * Binds push subscription strictly to the authenticated req.user.id (prevents impersonation/hijack).
 */
router.post('/notifications/subscribe', async (req, res) => {
  try {
    const { subscription } = req.body || {};
    const endpoint = typeof subscription?.endpoint === 'string' ? subscription.endpoint.trim() : '';
    const p256dh = typeof subscription?.keys?.p256dh === 'string' ? subscription.keys.p256dh.trim() : '';
    const authKey = typeof subscription?.keys?.auth === 'string' ? subscription.keys.auth.trim() : '';
    if (!endpoint || !p256dh || !authKey || p256dh.length > 512 || authKey.length > 512) {
      return res.status(400).json({ success: false, error: 'Invalid push subscription payload' });
    }

    if (!(await isAllowedPushEndpoint(endpoint))) {
      return res.status(400).json({ success: false, error: 'Unsupported or unsafe push subscription endpoint' });
    }

    const authenticatedUserId = String(req.user.id);
    if (mongoose.connection?.readyState === 1) {
      const existing = await TeamPushSubscription.findOne({ endpoint }).lean();
      if (existing && String(existing.userId) !== authenticatedUserId && existing.keys?.auth !== authKey) {
        return res.status(409).json({
          success: false,
          error: 'Push endpoint belongs to another user. Please re-enable notifications on this device.',
        });
      }
    }

    const userAgent = req.headers['user-agent'] || '';
    const ip = req.ip || '';

    await TeamPushSubscription.findOneAndUpdate(
      { endpoint },
      {
        endpoint,
        userId: authenticatedUserId,
        keys: { p256dh, auth: authKey },
        device: { userAgent, ip },
      },
      { upsert: true, new: true }
    );

    sendTeamPushNotification({
      targetUserId: authenticatedUserId,
      title: 'Notifications Enabled',
      body: 'You will now receive task and reminder notifications.',
      url: '/team/tasks',
      tag: 'welcome_notification',
    }).catch(() => {});

    res.json({ success: true, message: 'Push subscription registered successfully' });
  } catch (err) {
    console.error('[Team] Subscribe error:', err?.message);
    res.status(500).json({ success: false, error: 'Failed to register push subscription' });
  }
});

/**
 * POST /api/v1/team/notifications/unsubscribe
 * Removes only the caller's own device subscription (or any if admin)
 */
router.post('/notifications/unsubscribe', async (req, res) => {
  try {
    const { endpoint } = req.body || {};
    if (endpoint) {
      const filter =
        req.user?.role === 'admin'
          ? { endpoint }
          : { endpoint, userId: String(req.user.id) };
      await TeamPushSubscription.deleteOne(filter);
    }
    res.json({ success: true, message: 'Unsubscribed successfully' });
  } catch (err) {
    console.error('[Team] Unsubscribe error:', err?.message);
    res.status(500).json({ success: false, error: 'Failed to unsubscribe' });
  }
});

/**
 * POST /api/v1/team/notifications/test
 * Sends a test notification strictly to the authenticated caller (or specified user if admin)
 */
router.post('/notifications/test', async (req, res) => {
  try {
    const targetId =
      req.user?.role === 'admin' && req.body?.userId
        ? String(req.body.userId)
        : String(req.user.id);
    const result = await sendTeamPushNotification({
      targetUserId: targetId,
      title: 'Test Notification',
      body: 'Your notifications are working correctly.',
      url: '/team/tasks',
      tag: 'test_notification',
      data: { test: true },
    });
    res.json({ success: true, result });
  } catch (err) {
    console.error('[Team] Test push error:', err?.message);
    res.status(500).json({ success: false, error: 'Failed to send test notification' });
  }
});

export default router;

