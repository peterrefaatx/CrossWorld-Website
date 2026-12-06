import express from 'express';
import { database } from '../db/database.js';
import { authenticateToken, requireAdmin, requireAdminOrEditor } from '../middleware/auth.js';
import { publishTestimonialsJson } from '../utils/publishStatic.js';

const router = express.Router();
const safeErr = (err, fallback = 'Internal server error') =>
  process.env.NODE_ENV === 'production' ? fallback : (err?.message || fallback);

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
    const testimonial = await database.testimonials.create(req.body);
    await publishTestimonialsJson();
    res.status(201).json(testimonial);
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to create testimonial') });
  }
});

// Update testimonial (admin & editor)
router.put('/:id', authenticateToken, requireAdminOrEditor, async (req, res) => {
  try {
    const testimonial = await database.testimonials.update(req.params.id, req.body);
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
