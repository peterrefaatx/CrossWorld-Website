import nodemailer from 'nodemailer';

// Helper to escape HTML characters in user input
const escapeHtml = (text) => {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

// Create transporter on demand or return null if unconfigured
const getTransporter = () => {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const service = process.env.SMTP_SERVICE;

  if (!user || !pass) {
    return null;
  }

  // If a custom domain SMTP_HOST is provided, prioritize it
  if (host) {
    const port = parseInt(process.env.SMTP_PORT || '465', 10);
    const secure = process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === 'true'
      : (port === 465);

    return nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
      tls: {
        rejectUnauthorized: process.env.SMTP_REJECT_UNAUTHORIZED === 'true',
      },
    });
  }

  if (service) {
    return nodemailer.createTransport({
      service,
      auth: { user, pass },
    });
  }

  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true' || process.env.SMTP_PORT === '465',
    auth: { user, pass },
  });
};

/**
 * Send email notification to admin emails when a new submission arrives
 * @param {Object} submission - The submission data object
 */
export const sendSubmissionNotification = async (submission) => {
  const recipients = (process.env.NOTIFICATION_EMAILS || 'info@crossworldspain.com, peterscre4m@gmail.com')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);

  if (recipients.length === 0) {
    recipients.push('info@crossworldspain.com', 'peterscre4m@gmail.com');
  }

  const transporter = getTransporter();

  if (!transporter) {
    console.warn(
      '⚠️ [EmailNotifier] SMTP credentials not set (SMTP_USER & SMTP_PASS in backend/.env). Notification email skipped for submission:',
      submission.name || submission.id
    );
    return false;
  }

  const name = submission.name || 'Anonymous';
  const email = submission.email || 'N/A';
  const phone = submission.phone || 'N/A';
  const service = submission.service || 'General Inquiry';
  const message = submission.message || '';
  const nomad = submission.digitalNomadDetails;
  const nlv = submission.nonLucrativaDetails;
  const createdAt = submission.created_at || new Date().toISOString();
  const dateFormatted = new Date(createdAt).toLocaleString('en-US', {
    dateStyle: 'full',
    timeStyle: 'short',
  });

  const adminUrl = process.env.FRONTEND_URL
    ? `${process.env.FRONTEND_URL}/islamworld/submissions`
    : 'https://crossworldspain.com/islamworld/submissions';

  // Construct questionnaire HTML rows if questionnaire details exist
  let questionnaireHtml = '';
  if (nomad && typeof nomad === 'object') {
    questionnaireHtml = `
      <div style="margin-top: 20px; padding: 16px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h4 style="margin: 0 0 12px 0; font-size: 14px; color: #032C48; text-transform: uppercase; letter-spacing: 0.5px;">📋 Digital Nomad Questionnaire Details</h4>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          ${nomad.currentJob ? `<tr><td style="padding: 6px 0; color: #64748b; width: 45%;">Current Job:</td><td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(nomad.currentJob)}</td></tr>` : ''}
          ${nomad.salary3000 ? `<tr><td style="padding: 6px 0; color: #64748b;">Salary 3,000€+:</td><td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(nomad.salary3000)}</td></tr>` : ''}
          ${nomad.hasSchengen ? `<tr><td style="padding: 6px 0; color: #64748b;">Valid Schengen Visa:</td><td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(nomad.hasSchengen)}</td></tr>` : ''}
          ${nomad.hasCommercialRegister ? `<tr><td style="padding: 6px 0; color: #64748b;">Commercial Register / Syndicate:</td><td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(nomad.hasCommercialRegister)}</td></tr>` : ''}
          ${nomad.hasDegreeOrExperience ? `<tr><td style="padding: 6px 0; color: #64748b;">Degree or 5 Yrs Experience:</td><td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(nomad.hasDegreeOrExperience)}</td></tr>` : ''}
        </table>
      </div>
    `;
  } else if (nlv && typeof nlv === 'object') {
    questionnaireHtml = `
      <div style="margin-top: 20px; padding: 16px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h4 style="margin: 0 0 12px 0; font-size: 14px; color: #032C48; text-transform: uppercase; letter-spacing: 0.5px;">📋 Non-Lucrative Residency Questionnaire Details</h4>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          ${nlv.incomeSource || nlv.incomeSourceLabel ? `<tr><td style="padding: 6px 0; color: #64748b; width: 45%;">Source of Funds / Income:</td><td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(nlv.incomeSourceLabel || nlv.incomeSource)}</td></tr>` : ''}
          ${nlv.savings30000 || nlv.savings30000Label ? `<tr><td style="padding: 6px 0; color: #64748b;">Savings / Income ≥ 30,000€:</td><td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(nlv.savings30000Label || nlv.savings30000)}</td></tr>` : ''}
          ${nlv.familyMembers || nlv.familyMembersLabel ? `<tr><td style="padding: 6px 0; color: #64748b;">Accompanying Family:</td><td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${escapeHtml(nlv.familyMembersLabel || nlv.familyMembers)}</td></tr>` : ''}
        </table>
      </div>
    `;
  }

  // Email HTML content
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Submission Notification</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f1f5f9; padding: 30px 15px;">
          <tr>
            <td align="center">
              <table width="100%" max-width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1);">
                <!-- Header -->
                <tr>
                  <td style="background-color: #032C48; padding: 24px 30px; border-bottom: 4px solid #F15F22;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td>
                          <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 700; letter-spacing: -0.5px;">CrossWorld</h1>
                          <p style="margin: 4px 0 0 0; color: rgba(255,255,255,0.7); font-size: 13px;">New Contact / Consultation Submission</p>
                        </td>
                        <td align="right">
                          <span style="background-color: #F15F22; color: #ffffff; padding: 6px 12px; border-radius: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">New</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding: 30px;">
                    <h2 style="margin: 0 0 20px 0; color: #032C48; font-size: 17px; font-weight: 700;">Submission Overview</h2>

                    <!-- Contact Details Table -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; font-size: 14px;">
                      <tr>
                        <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 600; width: 35%;">Client Name:</td>
                        <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; color: #032C48; font-weight: 700;">${escapeHtml(name)}</td>
                      </tr>
                      <tr>
                        <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 600;">Email:</td>
                        <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; color: #032C48;">
                          <a href="mailto:${escapeHtml(email)}" style="color: #F15F22; text-decoration: none; font-weight: 600;">${escapeHtml(email)}</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 600;">Phone / WhatsApp:</td>
                        <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; color: #032C48;">
                          <a href="tel:${escapeHtml(phone)}" style="color: #032C48; text-decoration: none; font-weight: 600;">${escapeHtml(phone)}</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 600;">Service Requested:</td>
                        <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; color: #032C48; font-weight: 600;">${escapeHtml(service)}</td>
                      </tr>
                      <tr>
                        <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; color: #64748b; font-weight: 600;">Date & Time:</td>
                        <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; color: #64748b; font-size: 13px;">${escapeHtml(dateFormatted)}</td>
                      </tr>
                    </table>

                    ${questionnaireHtml}

                    <!-- Message Section -->
                    ${message ? `
                      <div style="margin-top: 24px;">
                        <h4 style="margin: 0 0 8px 0; font-size: 13px; color: #032C48; text-transform: uppercase; letter-spacing: 0.5px;">💬 Message / Notes:</h4>
                        <div style="padding: 16px; background-color: #f8fafc; border-left: 3px solid #F15F22; border-radius: 4px; font-size: 13px; line-height: 1.6; color: #334155; white-space: pre-wrap;">${escapeHtml(message)}</div>
                      </div>
                    ` : ''}

                    <!-- CTA Button -->
                    <div style="margin-top: 30px; text-align: center;">
                      <a href="${adminUrl}" style="display: inline-block; background-color: #032C48; color: #ffffff; padding: 12px 28px; font-size: 13px; font-weight: 700; text-decoration: none; border-radius: 6px; box-shadow: 0 2px 4px rgba(3,44,72,0.2);">
                        Open Admin Submissions &rarr;
                      </a>
                    </div>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #f8fafc; padding: 18px 30px; border-top: 1px solid #e2e8f0; text-align: center; color: #94a3b8; font-size: 11px;">
                    This is an automated notification from CrossWorld (<a href="https://crossworldspain.com" style="color: #64748b; text-decoration: none;">crossworldspain.com</a>).
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  // Plain-text alternative
  const text = `
New Submission Received - CrossWorld
==========================================
Name: ${name}
Email: ${email}
Phone: ${phone}
Service: ${service}
Date: ${dateFormatted}

Message / Notes:
${message || 'None'}

Admin Panel: ${adminUrl}
  `.trim();

  const fromAddress = process.env.SMTP_FROM || `"${process.env.SMTP_FROM_NAME || 'CrossWorld'}" <${process.env.SMTP_USER || 'info@crossworldspain.com'}>`;

  const mailOptions = {
    from: fromAddress,
    to: recipients,
    replyTo: email && email !== 'N/A' ? email : undefined,
    subject: `🔔 New Submission: ${name} - ${service}`,
    text,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ [EmailNotifier] Notification email sent successfully:', info.messageId, 'to:', recipients.join(', '));
    return true;
  } catch (error) {
    console.error('❌ [EmailNotifier] Failed to send submission notification email:', error.message);
    return false;
  }
};
