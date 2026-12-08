import express from 'express';
import { database } from '../db/database.js';
import { authenticateToken, requireAdmin, requireAdminOrEditor } from '../middleware/auth.js';
import { sendSubmissionNotification, sendCampaignEmail } from '../utils/emailNotifier.js';

const router = express.Router();
const safeErr = (err, fallback = 'Internal server error') =>
  process.env.NODE_ENV === 'production' ? fallback : (err?.message || fallback);

// Create submission (public - contact form)
router.post('/', async (req, res) => {
  const clientIdentifier = req.body?.email || req.body?.name || 'Anonymous';
  console.log(`📥 [Submissions] Incoming form submission from: ${clientIdentifier}`);

  try {
    const submission = await database.submissions.create(req.body);
    console.log(`💾 [Submissions] Saved submission to DB (ID: ${submission.id})`);

    // Send email notification asynchronously without blocking response
    sendSubmissionNotification(submission)
      .then((success) => {
        if (success) {
          console.log(`📧 [Submissions] Alert email successfully delivered for ID: ${submission.id}`);
        } else {
          console.warn(`⚠️ [Submissions] Alert email was skipped or failed for ID: ${submission.id}`);
        }
      })
      .catch((err) => {
        console.error(`❌ [Submissions] Email notification unexpected error for ID ${submission.id}:`, err.message);
      });

    res.status(201).json({ message: 'Submission received successfully', id: submission.id });
  } catch (error) {
    console.error('❌ [Submissions] Database error creating submission:', error.message);
    res.status(500).json({ message: safeErr(error, 'Failed to save submission') });
  }
});

// Send targeted email campaign or direct message (admin only)
router.post('/send-campaign', authenticateToken, requireAdmin, async (req, res) => {
  const {
    recipients,
    subject,
    message,
    serviceLabel,
    isTest,
    testEmail,
    isDirect,
    showCtaButton,
    showWhatsappButton,
    whatsappNumber,
  } = req.body;

  try {
    const result = await sendCampaignEmail({
      recipients,
      subject,
      message,
      serviceLabel,
      isTest: !!isTest,
      testEmail,
      isDirect: !!isDirect,
      showCtaButton: showCtaButton !== undefined ? !!showCtaButton : true,
      showWhatsappButton: !!showWhatsappButton,
      whatsappNumber,
    });

    res.json({
      success: true,
      message: isTest
        ? `Test email preview sent to ${testEmail} from ${result.sender}`
        : `Email campaign successfully sent to ${result.count} contacts from ${result.sender}`,
      data: result,
    });
  } catch (error) {
    console.error('❌ [Submissions:Campaign] Error sending email campaign:', error.message);
    res.status(400).json({ success: false, message: safeErr(error, 'Failed to send email campaign') });
  }
});

// Get all submissions (admin & editor only)
router.get('/', authenticateToken, requireAdminOrEditor, async (req, res) => {
  try {
    const submissions = await database.submissions.findAll();
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to load submissions') });
  }
});

const ALLOWED_SUBMISSION_STATUSES = new Set([
  'new',
  'read',
  'replied',
  'pending',
  'done',
  'not_qualified',
]);

// Update submission status (admin & editor only)
router.put('/:id', authenticateToken, requireAdminOrEditor, async (req, res) => {
  try {
    const nextStatus = String(req.body?.status || '').trim();
    if (!ALLOWED_SUBMISSION_STATUSES.has(nextStatus)) {
      return res.status(400).json({ message: 'Invalid submission status' });
    }
    const submission = await database.submissions.update(req.params.id, { status: nextStatus });
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }
    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to update submission') });
  }
});

// Delete submission (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const deleted = await database.submissions.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Submission not found' });
    }
    res.json({ message: 'Submission deleted' });
  } catch (error) {
    res.status(500).json({ message: safeErr(error, 'Failed to delete submission') });
  }
});

export default router;
