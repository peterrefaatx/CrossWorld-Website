import express from 'express';
import { database } from '../db/database.js';

const router = express.Router();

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
    res.json({ users, clients, tasks, programs });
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
    res.json({ users, clients, tasks, programs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =================== USERS ===================
router.get('/users', async (req, res) => {
  try {
    const users = await database.team.getUsers();
    res.json(users);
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
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/users/:id', async (req, res) => {
  try {
    const user = { ...req.body, id: req.params.id };
    const saved = await database.team.saveUser(user);
    res.json(saved);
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
    const saved = await database.team.saveTask(req.body);
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/tasks/:id', async (req, res) => {
  try {
    const saved = await database.team.saveTask({ ...req.body, id: req.params.id });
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

export default router;

