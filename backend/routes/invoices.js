import express from 'express';
import { database } from '../db/database.js';
import { authenticateToken, requireAdmin, requireAdminOrEditor } from '../middleware/auth.js';

const router = express.Router();

// Protect all invoice endpoints - require valid Admin or Editor authentication
router.use(authenticateToken);
router.use(requireAdminOrEditor);

router.get('/next-serial', async (req, res) => {
  try {
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();
    const result = await database.invoices.getNextSerial(year);
    res.json(result);
  } catch (err) {
    console.error('[Invoices] next-serial error:', err?.message);
    res.status(500).json({ error: 'Failed to compute next invoice serial' });
  }
});

router.get('/', async (req, res) => {
  try {
    const list = await database.invoices.findAll();
    res.json(list);
  } catch (err) {
    console.error('[Invoices] GET / error:', err?.message);
    res.status(500).json({ error: 'Failed to load invoices' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const invoice = await database.invoices.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    res.json(invoice);
  } catch (err) {
    console.error('[Invoices] GET /:id error:', err?.message);
    res.status(500).json({ error: 'Failed to fetch invoice' });
  }
});

router.post('/', async (req, res) => {
  try {
    const invoiceData = req.body;
    if (!invoiceData || typeof invoiceData !== 'object' || Array.isArray(invoiceData)) {
      return res.status(400).json({ error: 'Invoice data is required' });
    }
    const result = await database.invoices.save(invoiceData);
    res.status(201).json(result);
  } catch (err) {
    console.error('[Invoices] POST / error:', err?.message);
    res.status(500).json({ error: 'Failed to save invoice' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const success = await database.invoices.delete(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    res.json({ success: true, message: 'Invoice deleted successfully' });
  } catch (err) {
    console.error('[Invoices] DELETE /:id error:', err?.message);
    res.status(500).json({ error: 'Failed to delete invoice' });
  }
});

export default router;
