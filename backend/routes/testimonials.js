import express from 'express';
import { database } from '../db/database.js';
import { authenticateToken, requireAdmin, requireAdminOrEditor } from '../middleware/auth.js';
import { publishTestimonialsJson } from '../utils/publishStatic.js';

const router = express.Router();
const safeErr = (err, fallback = 'Internal server error') =>
  process.env.NODE_ENV === 'production' ? fallback : (err?.message || fallback);

const ALLOWED_TESTIMONIAL_STATUSES = new Set(['pending', 'approved', 'rejected']);

function pickTestimonialFields(body = {}, { isCreate = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const out = {};
  if (typeof body.name === 'string') out.name = body.name.trim().slice(0, 120);
  if (typeof body.role === 'string') out.role = body.role.trim().slice(0, 120);
  if (typeof body.country === 'string') out.country = body.country.trim().slice(0, 120);
  if (typeof body.text === 'string') out.text = body.text.trim().slice(0, 2000);
  if (typeof body.photo === 'string') out.photo = body.photo.trim().slice(0, 2000);
  if (body.rating !== undefined) {
    const num = Number.parseInt(String(body.rating), 10);
    if (Number.isInteger(num) && num >= 1 && num <= 5) out.rating = num;
  } else if (isCreate) {
    out.rating = 5;
  }
  if (typeof body.status === 'string' && ALLOWED_TESTIMONIAL_STATUSES.has(body.status)) {
    out.status = body.status;
  } else if (isCreate) {
    out.status = 'approved';
  }
  if (body.published !== undefined) {
    out.published = Boolean(body.published);
  } else if (isCreate) {
    out.published = true;
  }
  return out;
}

// Get all testimonials (public)
router.get('/', async (req, res) => {
  try {
    const testimonials = await database.testimonials.findPublished();
    res.json(testimonials);
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to load testimonials') });
  }
});

// Get all testimonials (admin & editor)
router.get('/admin', authenticateToken, requireAdminOrEditor, async (req, res) => {
  try {
    const { status } = req.query;
    let testimonials;
    
    const validStatuses = ['pending', 'approved', 'rejected'];
    if (status && typeof status === 'string' && validStatuses.includes(status)) {
      // Filter by validated status (pending, approved, rejected)
      testimonials = await database.testimonials.findByStatus(status);
    } else {
      testimonials = await database.testimonials.findAll();
    }
    
    res.json(testimonials);
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to load admin testimonials') });
  }
});

// Get pending testimonials count (admin & editor)
router.get('/admin/pending-count', authenticateToken, requireAdminOrEditor, async (req, res) => {
  try {
    const pending = await database.testimonials.findByStatus('pending');
    res.json({ count: pending.length });
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to load pending count') });
  }
});

// Approve testimonial (admin & editor)
router.patch('/:id/approve', authenticateToken, requireAdminOrEditor, async (req, res) => {
  try {
    const testimonial = await database.testimonials.update(req.params.id, {
      status: 'approved',
      published: true
    });
    
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    
    // Republish testimonials to CDN
    await publishTestimonialsJson();
    
    res.json({ 
      success: true,
      message: 'Testimonial approved and published',
      testimonial 
    });
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to approve testimonial') });
  }
});

// Reject testimonial (admin & editor)
router.patch('/:id/reject', authenticateToken, requireAdminOrEditor, async (req, res) => {
  try {
    const testimonial = await database.testimonials.update(req.params.id, {
      status: 'rejected',
      published: false
    });
    
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    
    res.json({ 
      success: true,
      message: 'Testimonial rejected',
      testimonial 
    });
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to reject testimonial') });
  }
});

// Create testimonial (admin & editor)
router.post('/', authenticateToken, requireAdminOrEditor, async (req, res) => {
  try {
    const clean = pickTestimonialFields(req.body, { isCreate: true });
    if (!clean || !clean.name || !clean.country || !clean.text) {
      return res.status(400).json({ message: 'Testimonial name, country, and text are required' });
    }
    const testimonial = await database.testimonials.create(clean);
    await publishTestimonialsJson();
    res.status(201).json(testimonial);
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to create testimonial') });
  }
});

// Update testimonial (admin & editor)
router.put('/:id', authenticateToken, requireAdminOrEditor, async (req, res) => {
  try {
    const clean = pickTestimonialFields(req.body, { isCreate: false });
    if (!clean || Object.keys(clean).length === 0) {
      return res.status(400).json({ message: 'Valid testimonial fields are required' });
    }
    const testimonial = await database.testimonials.update(req.params.id, clean);
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    await publishTestimonialsJson();
    res.json(testimonial);
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to update testimonial') });
  }
});

// Delete testimonial (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const deleted = await database.testimonials.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    await publishTestimonialsJson();
    res.json({ message: 'Testimonial deleted' });
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to delete testimonial') });
  }
});

export default router;
