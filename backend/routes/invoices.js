import express from 'express';
import { database } from '../db/database.js';
import { authenticateToken, requireAdmin, requireAdminOrEditor } from '../middleware/auth.js';

const router = express.Router();

// Protect all invoice endpoints - require valid Admin or Editor authentication
router.use(authenticateToken);
router.use(requireAdminOrEditor);

/**
 * GET /api/v1/invoices/next-serial
 * Returns the current synchronized global serial counter for all admins
 */
router.get('/next-serial', async (req, res) => {
  try {
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();
    const result = await database.invoices.getNextSerial(year);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/v1/invoices
 * Lists all saved invoices chronologically (latest first)
 */
router.get('/', async (req, res) => {
  try {
    const list = await database.invoices.findAll();
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/v1/invoices/:id
 * Fetches an invoice by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const invoice = await database.invoices.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    res.json(invoice);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/v1/invoices
 * Saves or updates full invoice JSON and advances global serial counter
 */
router.post('/', async (req, res) => {
  try {
    const invoiceData = req.body;
    if (!invoiceData) {
      return res.status(400).json({ error: 'Invoice data is required' });
    }
    const result = await database.invoices.save(invoiceData);
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * DELETE /api/v1/invoices/:id
 * Deletes an invoice record (Admin only)
 */
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const success = await database.invoices.delete(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    res.json({ success: true, message: 'Invoice deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
