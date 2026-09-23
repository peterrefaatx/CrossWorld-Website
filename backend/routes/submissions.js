import express from 'express';
import { database } from '../db/database.js';
import { authenticateToken } from '../middleware/auth.js';
import { sendSubmissionNotification } from '../utils/emailNotifier.js';

const router = express.Router();

// Create submission (public - contact form)
router.post('/', async (req, res) => {
  try {
    const submission = await database.submissions.create(req.body);

    // Send email notification asynchronously without blocking response
    sendSubmissionNotification(submission).catch((err) => {
      console.error('Email notification background error:', err.message);
    });

    res.status(201).json({ message: 'Submission received successfully', id: submission.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all submissions (admin only)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const submissions = await database.submissions.findAll();
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update submission status
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const submission = await database.submissions.update(req.params.id, { status: req.body.status });
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }
    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete submission
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const deleted = await database.submissions.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Submission not found' });
    }
    res.json({ message: 'Submission deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
