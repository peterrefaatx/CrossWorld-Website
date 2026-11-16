import express from 'express';
import { database } from '../db/database.js';
import { sendTeamPushNotification, getVapidPublicKey } from '../config/webPush.js';
import TeamPushSubscription from '../models/TeamPushSubscription.js';

const router = express.Router();

/**
 * Strips password and sensitive auth fields before returning user data to client
 */
const sanitizeUser = (u) => {
  if (!u) return u;
  const { password, ...safe } = u;
  return safe;
};

/**
 * POST /api/v1/team/login
 * Verifies credentials server-side without leaking passwords in API responses
 */
router.post('/login', async (req, res) => {
  try {
    const { email = '', password = '' } = req.body || {};
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPassword = String(password).trim();

    if (!cleanEmail || !cleanPassword) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const users = await database.team.getUsers();
    const user = users.find(
      (u) => u.email && u.email.trim().toLowerCase() === cleanEmail && u.password === cleanPassword
    );

    if (!user) {
      return res.status(401).json({ success: false, error: 'Wrong email or password. Please try again.' });
    }

    res.json({ success: true, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

/**
 * GET /api/v1/team/sync
 * Returns full synchronized dataset for team portal: users, clients, tasks
 */
router.get('/sync', async (req, res) => {
  try {
    const users = await database.team.getUsers();
    const clients = await database.team.getClients();
    const tasks = await database.team.getTasks();
    const programs = await database.team.getPrograms();
    const deletedIds = await database.team.getTombstones();
    res.json({ users: users.map(sanitizeUser), clients, tasks, programs, deletedIds });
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
        await database.team.deleteUser(id);
      }
    }
    const users = await database.team.getUsers();
    const clients = await database.team.getClients();
    const tasks = await database.team.getTasks();
    const programs = await database.team.getPrograms();
    res.json({ users: users.map(sanitizeUser), clients, tasks, programs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =================== USERS ===================
router.get('/users', async (req, res) => {
  try {
    const users = await database.team.getUsers();
    res.json(users.map(sanitizeUser));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/users', async (req, res) => {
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

router.put('/users/:id', async (req, res) => {
  try {
    const user = { ...req.body, id: req.params.id };
    const saved = await database.team.saveUser(user);
    res.json(sanitizeUser(saved));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/users/:id', async (req, res) => {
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

