import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { database } from '../db/database.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import { sendTeamPushNotification, getVapidPublicKey } from '../config/webPush.js';
import TeamPushSubscription from '../models/TeamPushSubscription.js';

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
    const cleanPassword = String(password).trim();

    if (!cleanEmail || !cleanPassword) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const user = await database.users.findByEmail(cleanEmail);
    if (!user) {
      return res.status(401).json({ success: false, error: 'Wrong email or password. Please try again.' });
    }

    const isValid = await bcrypt.compare(cleanPassword, user.password);
    if (!isValid) {
      return res.status(401).json({ success: false, error: 'Wrong email or password. Please try again.' });
    }

    if (user.role !== 'staff') {
      return res.status(403).json({
        success: false,
        status: '2fa_required',
        error: 'Administrator accounts require unified 2-Step Verification login.',
      });
    }

    const safeUser = sanitizeUser(user);
    const token = process.env.JWT_SECRET
      ? jwt.sign(
          { id: safeUser.id, email: safeUser.email, name: safeUser.full_name, role: safeUser.role },
          process.env.JWT_SECRET,
          { expiresIn: '90d' }
        )
      : null;

    res.json({ success: true, user: safeUser, ...(token ? { token } : {}) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Protect all operational /api/v1/team/* routes with server-side JWT verification
router.use(authenticateToken);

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
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/v1/team/sync
 * Receives tombstones / deletions from client to ensure server stays in sync
 */
router.post('/sync', async (req, res) => {
  try {
    const { deletedIds = [] } = req.body || {};
    if (Array.isArray(deletedIds) && deletedIds.length > 0) {
      for (const id of deletedIds) {
        await database.team.deleteClient(id);
        await database.team.deleteTask(id);
        if (req.user?.role === 'admin') {
          await database.team.deleteUser(id);
        }
      }
    }
    const users = await getUnifiedTeamUsers();
    const clients = await database.team.getClients();
    const tasks = await database.team.getTasks();
    const programs = await database.team.getPrograms();
    res.json({ users, clients, tasks, programs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =================== USERS ===================
router.get('/users', async (req, res) => {
  try {
    const users = await getUnifiedTeamUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/users', requireAdmin, async (req, res) => {
  try {
    const user = req.body;
    if (!user || !user.email) {
      return res.status(400).json({ error: 'User email is required' });
    }
    const saved = await database.team.saveUser(user);
    res.status(201).json(sanitizeUser(saved));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/users/:id', requireAdmin, async (req, res) => {
  try {
    const user = { ...req.body, id: req.params.id };
    const saved = await database.team.saveUser(user);
    res.json(sanitizeUser(saved));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/users/:id', requireAdmin, async (req, res) => {
  try {
    const success = await database.team.deleteUser(req.params.id);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =================== CLIENTS (OPENED FILES) ===================
router.get('/clients', async (req, res) => {
  try {
    const clients = await database.team.getClients();
    res.json(clients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/clients', async (req, res) => {
  try {
    const saved = await database.team.saveClient(req.body);
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/clients/:id', async (req, res) => {
  try {
    const saved = await database.team.saveClient({ ...req.body, id: req.params.id });
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/clients/:id', async (req, res) => {
  try {
    const success = await database.team.deleteClient(req.params.id);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =================== TASKS ===================
router.get('/tasks', async (req, res) => {
  try {
    const tasks = await database.team.getTasks();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/tasks', async (req, res) => {
  try {
    const isReminder = Boolean(
      req.body.isReminder ||
      req.body.type === 'reminder' ||
      req.body.assignedToId === 'reminder'
    );

    const intervalHours = Math.max(1, Number(req.body.reminderIntervalHours) || 12);
    const taskPayload = {
      ...req.body,
      isReminder,
      reminderIntervalHours: isReminder ? intervalHours : 12,
      lastRemindedAt: isReminder ? (req.body.lastRemindedAt || new Date().toISOString()) : null,
      remindTarget: isReminder ? (req.body.remindTarget || req.body.assignedToId || 'all') : null,
      remindTargetName: isReminder ? (req.body.remindTargetName || 'Whole Team') : null,
    };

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
    res.status(500).json({ error: err.message });
  }
});

router.put('/tasks/:id', async (req, res) => {
  try {
    const isReminder = Boolean(
      req.body.isReminder !== undefined
        ? req.body.isReminder
        : req.body.type === 'reminder' || req.body.assignedToId === 'reminder'
    );

    const intervalHours = req.body.reminderIntervalHours
      ? Math.max(1, Number(req.body.reminderIntervalHours))
      : undefined;

    const taskPayload = {
      ...req.body,
      id: req.params.id,
      isReminder,
      ...(intervalHours ? { reminderIntervalHours: intervalHours } : {}),
    };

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
    res.status(500).json({ error: err.message });
  }
});

router.delete('/tasks/:id', async (req, res) => {
  try {
    const success = await database.team.deleteTask(req.params.id);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =================== PROGRAMS ===================
router.get('/programs', async (req, res) => {
  try {
    const programs = await database.team.getPrograms();
    res.json(programs);
  } catch (err) {
    res.status(500).json({ error: err.message });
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
    res.status(500).json({ error: err.message });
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
    res.status(500).json({ error: err.message });
  }
});

router.delete('/programs/:name', async (req, res) => {
  try {
    const success = await database.team.deleteProgram(req.params.name);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =================== PUSH NOTIFICATIONS ===================

/**
 * GET /api/v1/team/notifications/vapid-public-key
 * Returns the public VAPID key needed by the browser to create a PushSubscription
 */
router.get('/notifications/vapid-public-key', (req, res) => {
  res.json({ success: true, publicKey: getVapidPublicKey() });
});

/**
 * POST /api/v1/team/notifications/subscribe
 * Registers or updates a device's Web Push subscription linked to a team member
 */
router.post('/notifications/subscribe', async (req, res) => {
  try {
    const { subscription, userId } = req.body || {};
    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return res.status(400).json({ success: false, error: 'Invalid push subscription payload' });
    }

    const cleanUserId = String(userId || 'anonymous').trim();
    const userAgent = req.headers['user-agent'] || '';
    const ip = req.ip || '';

    await TeamPushSubscription.findOneAndUpdate(
      { endpoint: subscription.endpoint },
      {
        endpoint: subscription.endpoint,
        userId: cleanUserId,
        keys: subscription.keys,
        device: { userAgent, ip },
      },
      { upsert: true, new: true }
    );

    // Send immediate confirmation push notification to verify the phone receives it
    sendTeamPushNotification({
      targetUserId: cleanUserId,
      title: 'Notifications Enabled',
      body: 'You will now receive task and reminder notifications.',
      url: '/team/tasks',
      tag: 'welcome_notification',
    }).catch(() => {});

    res.json({ success: true, message: 'Push subscription registered successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/v1/team/notifications/unsubscribe
 * Removes a device subscription
 */
router.post('/notifications/unsubscribe', async (req, res) => {
  try {
    const { endpoint } = req.body || {};
    if (endpoint) {
      await TeamPushSubscription.deleteOne({ endpoint });
    }
    res.json({ success: true, message: 'Unsubscribed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/v1/team/notifications/test
 * Sends a test push notification to the user's registered mobile device(s)
 */
router.post('/notifications/test', async (req, res) => {
  try {
    const { userId = 'all' } = req.body || {};
    const result = await sendTeamPushNotification({
      targetUserId: userId,
      title: 'Test Notification',
      body: 'Your notifications are working correctly.',
      url: '/team/tasks',
      tag: 'test_notification',
      data: { test: true },
    });
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;

