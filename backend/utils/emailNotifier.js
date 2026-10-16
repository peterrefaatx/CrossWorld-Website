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
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const secure = process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === 'true'
      : (port === 465);

    return nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
      tls: {
        ciphers: 'SSLv3',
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
 * Diagnostic helper to test SMTP connection and credentials
 */
export const verifySmtp = async () => {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  const config = {
    host: host || '(missing)',
    port: process.env.SMTP_PORT || '(missing)',
    secure: process.env.SMTP_SECURE || '(missing)',
    user: user ? `${user.slice(0, 4)}***` : '(missing)',
    hasPass: !!pass,
    from: process.env.SMTP_FROM || '(missing)',
    recipients: process.env.NOTIFICATION_EMAILS || '(missing)'
  };

  if (process.env.RESEND_API_KEY) {
    return {
      status: 'connected',
      provider: 'resend',
      message: 'Resend API key configured and ready over HTTPS (Port 443)!',
      config: {
        provider: 'resend (HTTPS)',
        recipients: process.env.NOTIFICATION_EMAILS || 'peterscre4m@gmail.com',
        apiKey: `${process.env.RESEND_API_KEY.slice(0, 7)}***`
      }
    };
  }

  const transporter = getTransporter();
  if (!transporter) {
    return {
      status: 'unconfigured',
      error: 'Neither RESEND_API_KEY nor SMTP credentials set in environment variables',
      config
    };
  }

  try {
    await transporter.verify();
    return { status: 'connected', message: 'SMTP connection and credentials verified successfully!', config };
  } catch (error) {
    return {
      status: 'auth_error',
      code: error.code,
      command: error.command,
      response: error.response,
      message: error.message,
      config
    };
  }
};

/**
 * Send email notification to admin emails when a new submission arrives
 * @param {Object} submission - The submission data object
 */
export const sendSubmissionNotification = async (submission) => {
  const recipients = (process.env.NOTIFICATION_EMAILS || 'info.crossworldspain@gmail.com, peterscre4m@gmail.com')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);

  if (recipients.length === 0) {
    recipients.push('info.crossworldspain@gmail.com', 'peterscre4m@gmail.com');
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const transporter = getTransporter();

  if (!resendApiKey && !transporter) {
    console.warn(
      '⚠️ [EmailNotifier] Neither RESEND_API_KEY nor SMTP credentials set. Notification email skipped for submission:',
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

  const rawDigits = phone && phone !== 'N/A' ? phone.replace(/[^0-9]/g, '') : '';
  const whatsappUrl = rawDigits.length >= 8 ? `https://wa.me/${rawDigits}` : null;

  // Construct questionnaire HTML in clean editorial style
  let questionnaireHtml = '';
  let questionnaireText = '';
  if (nomad && typeof nomad === 'object') {
    questionnaireHtml = `
      <div style="margin: 28px 0; padding: 22px 24px; background-color: #fafafa; border: 1px solid #eaeaea; border-radius: 8px;">
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: #71717a; margin-bottom: 14px;">
          Nomad Questionnaire Dossier
        </div>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px;">
          ${nomad.currentJob ? `<tr><td style="padding: 8px 0; color: #71717a; width: 44%; border-bottom: 1px solid #f0f0f2;">Current Profession</td><td style="padding: 8px 0; color: #18181b; font-weight: 600; border-bottom: 1px solid #f0f0f2;">${escapeHtml(nomad.currentJob)}</td></tr>` : ''}
          ${nomad.salary3000 ? `<tr><td style="padding: 8px 0; color: #71717a; border-bottom: 1px solid #f0f0f2;">Monthly Income ≥ €3,000</td><td style="padding: 8px 0; color: #18181b; font-weight: 600; border-bottom: 1px solid #f0f0f2;">${escapeHtml(nomad.salary3000)}</td></tr>` : ''}
          ${nomad.hasSchengen ? `<tr><td style="padding: 8px 0; color: #71717a; border-bottom: 1px solid #f0f0f2;">Valid Schengen Visa</td><td style="padding: 8px 0; color: #18181b; font-weight: 600; border-bottom: 1px solid #f0f0f2;">${escapeHtml(nomad.hasSchengen)}</td></tr>` : ''}
          ${nomad.hasCommercialRegister ? `<tr><td style="padding: 8px 0; color: #71717a; border-bottom: 1px solid #f0f0f2;">Commercial Register / Syndicate</td><td style="padding: 8px 0; color: #18181b; font-weight: 600; border-bottom: 1px solid #f0f0f2;">${escapeHtml(nomad.hasCommercialRegister)}</td></tr>` : ''}
          ${nomad.hasDegreeOrExperience ? `<tr><td style="padding: 8px 0; color: #71717a;">Degree or 5+ Yrs Experience</td><td style="padding: 8px 0; color: #18181b; font-weight: 600;">${escapeHtml(nomad.hasDegreeOrExperience)}</td></tr>` : ''}
        </table>
      </div>
    `;
    questionnaireText = `
Nomad Questionnaire:
- Profession: ${nomad.currentJob || 'N/A'}
- Income ≥ €3,000: ${nomad.salary3000 || 'N/A'}
- Schengen Visa: ${nomad.hasSchengen || 'N/A'}
- Commercial Register: ${nomad.hasCommercialRegister || 'N/A'}
- Degree/Experience: ${nomad.hasDegreeOrExperience || 'N/A'}
    `.trim();
  } else if (nlv && typeof nlv === 'object') {
    questionnaireHtml = `
      <div style="margin: 28px 0; padding: 22px 24px; background-color: #fafafa; border: 1px solid #eaeaea; border-radius: 8px;">
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: #71717a; margin-bottom: 14px;">
          Residency Questionnaire Dossier
        </div>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px;">
          ${nlv.incomeSource || nlv.incomeSourceLabel ? `<tr><td style="padding: 8px 0; color: #71717a; width: 44%; border-bottom: 1px solid #f0f0f2;">Source of Funds</td><td style="padding: 8px 0; color: #18181b; font-weight: 600; border-bottom: 1px solid #f0f0f2;">${escapeHtml(nlv.incomeSourceLabel || nlv.incomeSource)}</td></tr>` : ''}
          ${nlv.savings30000 || nlv.savings30000Label ? `<tr><td style="padding: 8px 0; color: #71717a; border-bottom: 1px solid #f0f0f2;">Savings / Income ≥ €30,000</td><td style="padding: 8px 0; color: #18181b; font-weight: 600; border-bottom: 1px solid #f0f0f2;">${escapeHtml(nlv.savings30000Label || nlv.savings30000)}</td></tr>` : ''}
          ${nlv.familyMembers || nlv.familyMembersLabel ? `<tr><td style="padding: 8px 0; color: #71717a;">Accompanying Family</td><td style="padding: 8px 0; color: #18181b; font-weight: 600;">${escapeHtml(nlv.familyMembersLabel || nlv.familyMembers)}</td></tr>` : ''}
        </table>
      </div>
    `;
    questionnaireText = `
Residency Questionnaire:
- Source of Funds: ${nlv.incomeSourceLabel || nlv.incomeSource || 'N/A'}
- Savings ≥ €30,000: ${nlv.savings30000Label || nlv.savings30000 || 'N/A'}
- Accompanying Family: ${nlv.familyMembersLabel || nlv.familyMembers || 'N/A'}
    `.trim();
  }

  // Clean, minimal, editorial HTML email
  const html = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Inquiry &bull; CrossWorld</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f6f6f7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; color: #18181b;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color: #f6f6f7; padding: 48px 16px;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width: 580px; background-color: #ffffff; border: 1px solid #e4e4e7; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
            
            <!-- Top Minimal Bar -->
            <tr>
              <td style="padding: 32px 36px 20px 36px; border-bottom: 1px solid #f0f0f2;">
                <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                  <tr>
                    <td>
                      <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 3px; text-transform: uppercase; color: #09090b;">CROSSWORLD</span>
                    </td>
                    <td align="right">
                      <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: #71717a; background-color: #f4f4f5; padding: 4px 10px; border-radius: 999px; border: 1px solid #e4e4e7;">New Inquiry</span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Main Editorial Content -->
            <tr>
              <td style="padding: 36px 36px 32px 36px;">
                
                <!-- Headline -->
                <div style="margin-bottom: 28px;">
                  <h1 style="margin: 0 0 8px 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 24px; font-weight: 600; letter-spacing: -0.5px; color: #09090b; line-height: 1.25;">
                    ${escapeHtml(name)}
                  </h1>
                  <p style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; color: #71717a; line-height: 1.5;">
                    Consultation Request &bull; <strong style="color: #18181b; font-weight: 600;">${escapeHtml(service)}</strong>
                  </p>
                </div>

                <!-- Key-Value Dossier -->
                <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border-top: 1px solid #e4e4e7; border-bottom: 1px solid #e4e4e7; margin-bottom: 28px;">
                  <tr>
                    <td style="padding: 13px 0; border-bottom: 1px solid #f4f4f5; width: 32%; vertical-align: top;">
                      <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #a1a1aa; display: block;">Client Email</span>
                    </td>
                    <td style="padding: 13px 0; border-bottom: 1px solid #f4f4f5; vertical-align: top;">
                      <a href="mailto:${escapeHtml(email)}" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; color: #09090b; font-weight: 500; text-decoration: none; border-bottom: 1px solid #d4d4d8;">${escapeHtml(email)}</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 13px 0; border-bottom: 1px solid #f4f4f5; vertical-align: top;">
                      <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #a1a1aa; display: block;">Phone / WhatsApp</span>
                    </td>
                    <td style="padding: 13px 0; border-bottom: 1px solid #f4f4f5; vertical-align: top;">
                      <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; color: #09090b; font-weight: 500;">${escapeHtml(phone)}</span>
                      ${whatsappUrl ? `&nbsp;&nbsp;&bull;&nbsp;&nbsp;<a href="${whatsappUrl}" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 12px; color: #16a34a; text-decoration: none; font-weight: 600;">Open WhatsApp &rarr;</a>` : ''}
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 13px 0; border-bottom: 1px solid #f4f4f5; vertical-align: top;">
                      <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #a1a1aa; display: block;">Service</span>
                    </td>
                    <td style="padding: 13px 0; border-bottom: 1px solid #f4f4f5; vertical-align: top;">
                      <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; color: #09090b; font-weight: 500;">${escapeHtml(service)}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 13px 0; vertical-align: top;">
                      <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #a1a1aa; display: block;">Timestamp</span>
                    </td>
                    <td style="padding: 13px 0; vertical-align: top;">
                      <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; color: #52525b;">${escapeHtml(dateFormatted)}</span>
                    </td>
                  </tr>
                </table>

                ${questionnaireHtml}

                <!-- Client Message (Editorial Quote) -->
                ${message ? `
                  <div style="margin-bottom: 32px;">
                    <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #a1a1aa; display: block; margin-bottom: 10px;">Message from Client</span>
                    <div style="padding: 20px 22px; background-color: #fafafa; border-left: 2px solid #09090b; border-radius: 0 6px 6px 0; font-family: 'Charter', 'Bitstream Charter', 'Sitka Text', 'Cambria', Georgia, serif; font-size: 15px; line-height: 1.7; color: #18181b; white-space: pre-wrap;">${escapeHtml(message)}</div>
                  </div>
                ` : ''}

                <!-- Actions -->
                <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom: 12px;">
                  <tr>
                    <td>
                      <a href="${adminUrl}" style="background-color: #09090b; color: #ffffff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; font-weight: 600; text-decoration: none; padding: 12px 22px; border-radius: 6px; display: inline-block;">
                        View in Admin Dashboard &rarr;
                      </a>
                      ${email && email !== 'N/A' ? `
                        <span style="display: inline-block; width: 8px;"></span>
                        <a href="mailto:${escapeHtml(email)}?subject=Re:%20CrossWorld%20Consultation%20Inquiry" style="color: #52525b; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; font-weight: 500; text-decoration: none; padding: 11px 18px; border: 1px solid #e4e4e7; border-radius: 6px; display: inline-block; background-color: #ffffff;">
                          Reply to ${escapeHtml(name)}
                        </a>
                      ` : ''}
                    </td>
                  </tr>
                </table>

              </td>
            </tr>

            <!-- Editorial Colophon / Footer -->
            <tr>
              <td style="padding: 22px 36px 28px 36px; background-color: #fafafa; border-top: 1px solid #f0f0f2;">
                <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                  <tr>
                    <td style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 11px; color: #a1a1aa; line-height: 1.6;">
                      <span style="color: #71717a; font-weight: 600;">CrossWorld</span> &bull; Immigration &amp; Mobility Advisory &bull; <a href="https://crossworldspain.com" style="color: #71717a; text-decoration: none;">crossworldspain.com</a>
                      <br>
                      This is an automated confidential dispatch for authorized staff.
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
  `.trim();

  // Plain-text alternative
  const text = `
CrossWorld — New Consultation Inquiry
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Client:    ${name}
Email:     ${email}
Phone:     ${phone}
Service:   ${service}
Date:      ${dateFormatted}

Message:
${message || '(No message provided)'}
${questionnaireText ? '\n\n' + questionnaireText : ''}

Admin Dashboard: ${adminUrl}
  `.trim();

  // 1. Primary on cloud platforms (Render): Resend HTTPS API (never blocked by port firewalls)
  if (resendApiKey) {
    const customFrom = process.env.RESEND_FROM || process.env.SMTP_FROM || '"CrossWorld" <info@crossworldspain.com>';
    const defaultFrom = 'CrossWorld <onboarding@resend.dev>';

    const sendViaResend = async (fromSender) => {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromSender,
          to: recipients,
          reply_to: email && email !== 'N/A' ? email : undefined,
          subject: `Inquiry: ${name} — ${service}`,
          html,
          text,
        }),
      });
      return { ok: res.ok, status: res.status, data: await res.json() };
    };

    try {
      let result = await sendViaResend(customFrom);
      if (result.ok) {
        console.log('✅ [EmailNotifier:Resend] Notification email sent successfully:', result.data.id, 'to:', recipients.join(', '));
        return true;
      }

      // If custom domain is not yet verified in Resend, automatically fallback to onboarding@resend.dev
      if (result.data?.message?.includes('domain') || result.data?.name === 'validation_error' || result.status === 403) {
        console.warn('⚠️ [EmailNotifier:Resend] Custom domain not verified yet on Resend, delivering via verified onboarding sender...');
        result = await sendViaResend(defaultFrom);
        if (result.ok) {
          console.log('✅ [EmailNotifier:Resend] Notification email delivered via verified onboarding sender:', result.data.id, 'to:', recipients.join(', '));
          return true;
        }
      }

      console.error('❌ [EmailNotifier:Resend] Failed to send via Resend API:', result.data);
    } catch (err) {
      console.error('❌ [EmailNotifier:Resend] Network exception calling Resend API:', err.message);
    }
  }

  // 2. Fallback to standard SMTP (Nodemailer)
  if (transporter) {
    const fromAddress = process.env.SMTP_FROM || `"${process.env.SMTP_FROM_NAME || 'CrossWorld'}" <${process.env.SMTP_USER || 'info@crossworldspain.com'}>`;

    const mailOptions = {
      from: fromAddress,
      to: recipients,
      replyTo: email && email !== 'N/A' ? email : undefined,
      subject: `Inquiry: ${name} — ${service}`,
      text,
      html,
    };

    try {
      const info = await transporter.sendMail(mailOptions);
      console.log('✅ [EmailNotifier:SMTP] Notification email sent successfully:', info.messageId, 'to:', recipients.join(', '));
      return true;
    } catch (error) {
      console.error('❌ [EmailNotifier:SMTP] Failed to send submission notification email:', error.message);
    }
  }

  return false;
};
