import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

import { sendSubmissionNotification } from '../utils/emailNotifier.js';

async function testEmail() {
  console.log('--- Testing Email Notification ---');
  console.log('NOTIFICATION_EMAILS:', process.env.NOTIFICATION_EMAILS);
  console.log('SMTP_SERVICE:', process.env.SMTP_SERVICE || '(none)');
  console.log('SMTP_HOST:', process.env.SMTP_HOST || '(none)');
  console.log('SMTP_PORT:', process.env.SMTP_PORT || '(none)');
  console.log('SMTP_USER:', process.env.SMTP_USER ? `${process.env.SMTP_USER.slice(0, 3)}***` : '(NOT SET)');
  console.log('SMTP_PASS:', process.env.SMTP_PASS ? '****** (SET)' : '(NOT SET)');

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.error('\n❌ ERROR: SMTP_USER and SMTP_PASS are missing in backend/.env!');
    console.error('Emails cannot be sent over the internet without an outgoing email account credentials.');
    return;
  }

  const dummySubmission = {
    id: 'test-123',
    name: 'Test Client',
    email: 'test@example.com',
    phone: '+34 123 456 789',
    service: 'Digital Nomad Visa (Test)',
    message: 'This is a test notification message to verify SMTP settings for CrossWorld Spain.',
    created_at: new Date().toISOString()
  };

  console.log('\nSending test notification...');
  const success = await sendSubmissionNotification(dummySubmission);
  if (success) {
    console.log('\n🎉 SUCCESS! Test email sent successfully.');
  } else {
    console.error('\n❌ FAILED! Could not send test email. Check the error log above.');
  }
}

testEmail();
