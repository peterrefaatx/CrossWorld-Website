import express from 'express';
import { database } from '../db/database.js';
import { authenticateToken, requireAdmin, requireAdminOrEditor } from '../middleware/auth.js';
import { sendSubmissionNotification, sendCampaignEmail } from '../utils/emailNotifier.js';

const router = express.Router();
const safeErr = (err, fallback = 'Internal server error') =>
  process.env.NODE_ENV === 'production' ? fallback : (err?.message || fallback);

const safeStr = (val, maxLen = 500) =>
  typeof val === 'string' ? val.trim().slice(0, maxLen) : '';

function sanitizeMixedObject(obj, maxKeys = 25, maxValLen = 1000) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
  const clean = {};
  let count = 0;
  for (const [k, v] of Object.entries(obj)) {
    if (count >= maxKeys) break;
    if (
      typeof k !== 'string' ||
      !k ||
      k.length > 80 ||
      k.startsWith('$') ||
      k.includes('.') ||
      k === '__proto__' ||
      k === 'constructor' ||
      k === 'prototype'
    ) {
      continue;
    }
    if (typeof v === 'string') {
      clean[k] = v.slice(0, maxValLen);
    } else if (typeof v === 'number' && Number.isFinite(v)) {
      clean[k] = v;
    } else if (typeof v === 'boolean' || v === null) {
      clean[k] = v;
    } else {
      continue;
    }
    count += 1;
  }
  return Object.keys(clean).length > 0 ? clean : null;
}

const SUBMISSION_STRING_FIELDS = [
  ['phone', 60],
  ['service', 200],
  ['serviceKey', 100],
  ['currentJob', 200],
  ['salary3000', 100],
  ['hasSchengen', 100],
  ['hasCommercialRegister', 100],
  ['hasDegreeOrExperience', 100],
  ['incomeSource', 100],
  ['savings30000', 100],
  ['familyMembers', 100],
  ['fpEducation', 100],
  ['fpEducationCountry', 120],
  ['fpAge', 40],
  ['fpSpanishLevel', 100],
  ['fpField', 120],
  ['fpFieldCustom', 200],
  ['studyField', 120],
  ['studyFieldCustom', 200],
  ['fpLocation', 120],
  ['fpFinancial', 100],
];

const EMAIL_RE = /^[^\s@<>()[\]\\,;:\s"]+@[^\s@<>()[\]\\,;:\s"]+\.[^\s@<>()[\]\\,;:\s"]+$/;

// Create submission (public - contact form)
router.post('/', async (req, res) => {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  const name = safeStr(body.name, 200);
  const email = safeStr(body.email, 200).toLowerCase();
  const message = safeStr(body.message, 10000);

  if (!name || !email || !EMAIL_RE.test(email) || !message) {
    return res.status(400).json({ message: 'Valid name, email, and message are required' });
  }

  const cleanPayload = {
    name,
    email,
    message,
    status: 'new', // Force initial status server-side
    marketingConsent: body.marketingConsent === undefined ? true : Boolean(body.marketingConsent),
  };

  for (const [field, maxLen] of SUBMISSION_STRING_FIELDS) {
    if (typeof body[field] === 'string') {
      cleanPayload[field] = body[field].trim().slice(0, maxLen);
    }
  }

  for (const objField of [
    'digitalNomadDetails',
    'nonLucrativaDetails',
    'vocationalTrainingDetails',
    'studyDetails',
    'schengenVisaDetails',
    'trafficSource',
  ]) {
    if (body[objField] !== undefined) {
      cleanPayload[objField] = sanitizeMixedObject(body[objField]);
    }
  }

  console.log('📥 [Submissions] Incoming contact form submission');

  try {
    const submission = await database.submissions.create(cleanPayload);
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
  } = req.body || {};

  if (typeof subject !== 'string' || typeof message !== 'string') {
    return res.status(400).json({ success: false, message: 'Subject and message must be strings' });
  }
  if (isTest) {
    const cleanTest = typeof testEmail === 'string' ? testEmail.trim() : '';
    if (!cleanTest || /[\r\n]/.test(cleanTest) || !EMAIL_RE.test(cleanTest)) {
      return res.status(400).json({ success: false, message: 'A valid test email address is required' });
    }
  } else if (!Array.isArray(recipients) || recipients.length === 0 || recipients.length > 2000) {
    return res.status(400).json({ success: false, message: 'Recipients must be a non-empty array (max 2000)' });
  }

  const safeRecipients = Array.isArray(recipients)
    ? recipients
        .filter((em) => typeof em === 'string')
        .map((em) => em.trim().toLowerCase())
        .filter((em) => em.length <= 200 && !/[\r\n]/.test(em) && EMAIL_RE.test(em))
    : [];

  try {
    const result = await sendCampaignEmail({
      recipients: safeRecipients,
      subject: subject.slice(0, 300),
      message: message.slice(0, 50000),
      serviceLabel: typeof serviceLabel === 'string' ? serviceLabel.slice(0, 150) : undefined,
      isTest: !!isTest,
      testEmail: typeof testEmail === 'string' ? testEmail.trim().slice(0, 200) : '',
      isDirect: !!isDirect,
      showCtaButton: showCtaButton !== undefined ? !!showCtaButton : true,
      showWhatsappButton: !!showWhatsappButton,
      whatsappNumber: typeof whatsappNumber === 'string' ? whatsappNumber.slice(0, 30) : undefined,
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
