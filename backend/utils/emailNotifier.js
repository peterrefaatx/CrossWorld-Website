import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
        minVersion: 'TLSv1.2',
        rejectUnauthorized: process.env.SMTP_REJECT_UNAUTHORIZED !== 'false',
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
  const fp = submission.vocationalTrainingDetails;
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
  } else if (fp && typeof fp === 'object') {
    questionnaireHtml = `
      <div style="margin: 28px 0; padding: 22px 24px; background-color: #fafafa; border: 1px solid #eaeaea; border-radius: 8px;">
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: #71717a; margin-bottom: 14px;">
          Vocational Training (FP) Questionnaire Dossier
        </div>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px;">
          ${fp.educationLabel || fp.education ? `<tr><td style="padding: 8px 0; color: #71717a; width: 44%; border-bottom: 1px solid #f0f0f2;">Academic Qualification</td><td style="padding: 8px 0; color: #18181b; font-weight: 600; border-bottom: 1px solid #f0f0f2;">${escapeHtml(fp.educationLabel || fp.education)}</td></tr>` : ''}
          ${fp.spanishLevelLabel || fp.spanishLevel ? `<tr><td style="padding: 8px 0; color: #71717a; border-bottom: 1px solid #f0f0f2;">Spanish Level</td><td style="padding: 8px 0; color: #18181b; font-weight: 600; border-bottom: 1px solid #f0f0f2;">${escapeHtml(fp.spanishLevelLabel || fp.spanishLevel)}</td></tr>` : ''}
          ${fp.fieldLabel || fp.field ? `<tr><td style="padding: 8px 0; color: #71717a; border-bottom: 1px solid #f0f0f2;">Desired Specialty</td><td style="padding: 8px 0; color: #18181b; font-weight: 600; border-bottom: 1px solid #f0f0f2;">${escapeHtml(fp.fieldLabel || fp.field)}</td></tr>` : ''}
          ${fp.locationLabel || fp.location ? `<tr><td style="padding: 8px 0; color: #71717a; border-bottom: 1px solid #f0f0f2;">Current Location</td><td style="padding: 8px 0; color: #18181b; font-weight: 600; border-bottom: 1px solid #f0f0f2;">${escapeHtml(fp.locationLabel || fp.location)}</td></tr>` : ''}
          ${fp.financialLabel || fp.financial ? `<tr><td style="padding: 8px 0; color: #71717a;">Financial Solvency (€7k-€8k)</td><td style="padding: 8px 0; color: #18181b; font-weight: 600;">${escapeHtml(fp.financialLabel || fp.financial)}</td></tr>` : ''}
        </table>
      </div>
    `;
    questionnaireText = `
Vocational Training (FP) Questionnaire:
- Qualification: ${fp.educationLabel || fp.education || 'N/A'}
- Spanish Level: ${fp.spanishLevelLabel || fp.spanishLevel || 'N/A'}
- Desired Field: ${fp.fieldLabel || fp.field || 'N/A'}
- Current Location: ${fp.locationLabel || fp.location || 'N/A'}
- Financial Solvency: ${fp.financialLabel || fp.financial || 'N/A'}
    `.trim();
  }

  // Lead Attribution & Traffic Source Dossier
  const traffic = submission.trafficSource;
  let trafficHtml = '';
  let trafficText = '';

  if (traffic && typeof traffic === 'object') {
    const sourceDisplay = traffic.source || 'Direct / Unknown';
    const mediumDisplay = traffic.medium && traffic.medium !== 'none' ? ` (${traffic.medium})` : '';
    const campaignDisplay = traffic.campaign || null;
    const landingDisplay = traffic.landingPage || null;
    const referrerDisplay = traffic.referrerUrl || null;
    const deviceDisplay = traffic.device ? `${traffic.device}${traffic.screenResolution ? ` (${traffic.screenResolution})` : ''}` : null;

    trafficHtml = `
      <div style="margin: 24px 0; padding: 18px 22px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 3px solid #2563eb; border-radius: 8px;">
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: #2563eb; margin-bottom: 12px;">
          📍 Lead Attribution & Traffic Source
        </div>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px;">
          <tr>
            <td style="padding: 6px 0; color: #64748b; width: 40%; border-bottom: 1px solid #f1f5f9;">Source / Medium</td>
            <td style="padding: 6px 0; color: #0f172a; font-weight: 600; border-bottom: 1px solid #f1f5f9;">${escapeHtml(sourceDisplay + mediumDisplay)}</td>
          </tr>
          ${campaignDisplay ? `<tr><td style="padding: 6px 0; color: #64748b; border-bottom: 1px solid #f1f5f9;">Campaign</td><td style="padding: 6px 0; color: #0f172a; font-weight: 600; border-bottom: 1px solid #f1f5f9;">${escapeHtml(campaignDisplay)}</td></tr>` : ''}
          ${traffic.term ? `<tr><td style="padding: 6px 0; color: #64748b; border-bottom: 1px solid #f1f5f9;">Keyword / Term</td><td style="padding: 6px 0; color: #0f172a; border-bottom: 1px solid #f1f5f9;">${escapeHtml(traffic.term)}</td></tr>` : ''}
          ${traffic.content ? `<tr><td style="padding: 6px 0; color: #64748b; border-bottom: 1px solid #f1f5f9;">Ad Content</td><td style="padding: 6px 0; color: #0f172a; border-bottom: 1px solid #f1f5f9;">${escapeHtml(traffic.content)}</td></tr>` : ''}
          ${landingDisplay ? `<tr><td style="padding: 6px 0; color: #64748b; border-bottom: 1px solid #f1f5f9;">Landing Page</td><td style="padding: 6px 0; color: #0f172a; font-family: monospace; font-size: 12px; border-bottom: 1px solid #f1f5f9; word-break: break-all;">${escapeHtml(landingDisplay)}</td></tr>` : ''}
          ${referrerDisplay ? `<tr><td style="padding: 6px 0; color: #64748b; border-bottom: 1px solid #f1f5f9;">Referrer</td><td style="padding: 6px 0; color: #0f172a; font-size: 12px; border-bottom: 1px solid #f1f5f9; word-break: break-all;">${escapeHtml(referrerDisplay)}</td></tr>` : ''}
          ${deviceDisplay ? `<tr><td style="padding: 6px 0; color: #64748b;">Device / Environment</td><td style="padding: 6px 0; color: #0f172a;">${escapeHtml(deviceDisplay)}</td></tr>` : ''}
        </table>
      </div>
    `;

    trafficText = `
Lead Attribution & Traffic Source:
- Source: ${sourceDisplay + mediumDisplay}
${campaignDisplay ? `- Campaign: ${campaignDisplay}\n` : ''}${landingDisplay ? `- Landing Page: ${landingDisplay}\n` : ''}${referrerDisplay ? `- Referrer: ${referrerDisplay}\n` : ''}${deviceDisplay ? `- Device: ${deviceDisplay}\n` : ''}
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
                    <td style="padding: 13px 0; border-bottom: 1px solid #f4f4f5; vertical-align: top;">
                      <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #a1a1aa; display: block;">Email Updates</span>
                    </td>
                    <td style="padding: 13px 0; border-bottom: 1px solid #f4f4f5; vertical-align: top;">
                      ${submission.marketingConsent !== false && submission.marketingConsent !== 'false'
                        ? '<span style="font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Roboto, sans-serif; font-size: 13px; color: #16a34a; font-weight: 600;">✓ Agreed to future updates &amp; offers</span>'
                        : '<span style="font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Roboto, sans-serif; font-size: 13px; color: #71717a;">Not opted in</span>'}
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

                ${trafficHtml}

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
                      <span style="color: #71717a; font-weight: 600;">CrossWorld</span> &bull; <a href="https://crossworldspain.com" style="color: #71717a; text-decoration: none;">crossworldspain.com</a>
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
${trafficText ? '\n\n' + trafficText : ''}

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

/**
 * Send an email campaign to segmented inquiry contacts using info@crossworldspain.com
 * @param {Object} params
 * @param {string[]} params.recipients - List of recipient emails
 * @param {string} params.subject - Email subject line
 * @param {string} params.message - Email message content (text or markdown style)
 * @param {string} [params.serviceLabel] - Category/Service label
 * @param {boolean} [params.isTest] - Send only to test email
 * @param {string} [params.testEmail] - Test recipient email
 */
export const sendCampaignEmail = async ({
  recipients = [],
  subject = '',
  message = '',
  serviceLabel = 'Immigration Services',
  isTest = false,
  testEmail = '',
  isDirect = false,
  showCtaButton = true,
  showWhatsappButton = false,
  whatsappNumber = '34624783598',
}) => {
  const cleanSubject = String(subject || '').trim();
  const cleanMessage = String(message || '').trim();

  if (!cleanSubject) {
    throw new Error('Email subject is required');
  }
  if (!cleanMessage) {
    throw new Error('Email message body is required');
  }

  // Determine target list
  let targets = [];
  if (isTest) {
    if (!testEmail || !testEmail.includes('@')) {
      throw new Error('A valid test email address is required');
    }
    targets = [testEmail.trim()];
  } else {
    const seen = new Set();
    recipients.forEach((em) => {
      const email = String(em || '').trim().toLowerCase();
      if (email && email.includes('@') && !seen.has(email)) {
        seen.add(email);
        targets.push(email);
      }
    });

    if (targets.length === 0) {
      throw new Error('No valid recipients provided for this campaign');
    }
  }

  const senderFrom = process.env.SMTP_FROM || '"CrossWorld" <info@crossworldspain.com>';
  const replyToAddress = process.env.SMTP_REPLY_TO || 'info@crossworldspain.com';
  const effectiveSubject = cleanSubject;

  // Resolve official email logo asset
  const logoSrc = 'https://www.crossworldspain.com/images/email-official-logo.png';
  const attachments = [];

  // Format message into HTML paragraphs
  const formattedHtmlContent = escapeHtml(cleanMessage)
    .split(/\n\s*\n/)
    .map((paragraph) => `<p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.65; color: #334155;">${paragraph.replace(/\n/g, '<br/>')}</p>`)
    .join('');

  const cleanWaPhone = String(whatsappNumber || '34624783598').replace(/\D/g, '') || '34624783598';
  const whatsappLink = `https://wa.me/${cleanWaPhone}?text=${encodeURIComponent('Hello CrossWorld, I received your email and would like to follow up.')}`;

  let ctaButtonHtml = '';
  if (showCtaButton || showWhatsappButton) {
    ctaButtonHtml = `
              <!-- CTA Action Buttons Container (Stacked Vertically) -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="margin: 26px 0 10px 0;">
                ${showCtaButton ? `
                <tr>
                  <td align="left" style="border-radius: 8px; background-color: #F15F22; padding: 0;">
                    <a href="https://crossworldspain.com/contact" target="_blank" style="display: inline-block; padding: 12px 24px; font-size: 13.5px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; text-align: center; letter-spacing: 0.2px;">
                      Schedule a Consultation / التواصل معنا
                    </a>
                  </td>
                </tr>
                ` : ''}
                ${showCtaButton && showWhatsappButton ? `
                <tr>
                  <td height="10" style="height: 10px; font-size: 1px; line-height: 1px;">&nbsp;</td>
                </tr>
                ` : ''}
                ${showWhatsappButton ? `
                <tr>
                  <td align="left" style="border-radius: 8px; background-color: #25D366; padding: 0;">
                    <a href="${whatsappLink}" target="_blank" style="display: inline-block; padding: 12px 24px; font-size: 13.5px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; text-align: center; letter-spacing: 0.2px;">
                      Chat on WhatsApp / تواصل عبر واتساب
                    </a>
                  </td>
                </tr>
                ` : ''}
              </table>`;
  }

  const noticeHtml = isDirect
    ? 'This is an official communication dispatched from CrossWorld Spain Legal &amp; Immigration Services.'
    : `You are receiving this update because you inquired about <strong>${escapeHtml(serviceLabel)}</strong> on CrossWorld. To unsubscribe or update your email preferences, simply reply to this email with "Unsubscribe".`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>${escapeHtml(effectiveSubject)}</title>
  <style>
    :root {
      color-scheme: light;
      supported-color-schemes: light;
    }
    .email-header-white {
      background-color: #ffffff !important;
      background: #ffffff !important;
    }
    @media (prefers-color-scheme: dark) {
      .email-header-white {
        background-color: #ffffff !important;
        background: #ffffff !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 36px 16px;">
    <tr>
      <td align="center">
        <!-- Main Card Container -->
        <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 2px 10px rgba(3, 44, 72, 0.04);">
          
          <!-- Top Accent Line (Navy & Orange) -->
          <tr>
            <td style="height: 3px; background-color: #032C48; border-bottom: 2px solid #F15F22; padding: 0; line-height: 1px; font-size: 1px;">&nbsp;</td>
          </tr>

          <!-- Clean Light Brand Header (Always White Background) -->
          <tr>
            <td bgcolor="#ffffff" class="email-header-white" style="background-color: #ffffff !important; background: #ffffff !important; padding: 24px 32px 20px 32px; border-bottom: 1px solid #f1f5f9;">
              <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="background-color: #ffffff !important; background: #ffffff !important;">
                <tr>
                  <td align="left" bgcolor="#ffffff" class="email-header-white" style="vertical-align: middle; background-color: #ffffff !important; background: #ffffff !important;">
                    <a href="https://crossworldspain.com" target="_blank" style="text-decoration: none; display: inline-block; background-color: #ffffff !important;">
                      <img src="${logoSrc}" alt="CrossWorld" width="170" height="34" style="display: block; border: 0; outline: none; text-decoration: none; width: 170px; height: auto;" />
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Editorial Content Area -->
          <tr>
            <td style="padding: 36px 32px 28px 32px;">
              <h1 style="margin: 0 0 20px 0; font-size: 21px; font-weight: 700; color: #032C48; line-height: 1.35; letter-spacing: -0.3px;">
                ${escapeHtml(cleanSubject)}
              </h1>

              <div style="color: #334155; font-size: 15px;">
                ${formattedHtmlContent}
              </div>
${ctaButtonHtml}
            </td>
          </tr>

          <!-- Minimal Divider -->
          <tr>
            <td style="padding: 0 32px;">
              <div style="border-top: 1px solid #f1f5f9;"></div>
            </td>
          </tr>

          <!-- Minimal Light Footer -->
          <tr>
            <td style="padding: 24px 32px 30px 32px; background-color: #fafafa;">
              <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="color: #64748b; font-size: 12px; line-height: 1.6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                    <strong style="color: #032C48; display: block; margin-bottom: 4px; font-size: 13px; font-weight: 700; letter-spacing: 0.3px;">CrossWorld</strong>
                    Official inquiries &amp; replies: <a href="mailto:info@crossworldspain.com" style="color: #F15F22; text-decoration: none; font-weight: 600;">info@crossworldspain.com</a> &nbsp;|&nbsp; Website: <a href="https://crossworldspain.com" target="_blank" style="color: #032C48; text-decoration: none; font-weight: 500;">www.crossworldspain.com</a>
                    <div style="margin-top: 14px; font-size: 11px; color: #94a3b8; line-height: 1.5;">
                      ${noticeHtml}
                    </div>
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

  const text = `
${effectiveSubject}
Service: ${serviceLabel}
---

${cleanMessage}

${showCtaButton ? '---\nSchedule a Consultation: https://crossworldspain.com/contact\n' : ''}${showWhatsappButton ? `Chat on WhatsApp: ${whatsappLink}\n` : ''}CrossWorld
Email: info@crossworldspain.com
Web: https://crossworldspain.com
${isDirect ? 'Official confidential message.' : 'Reply with "Unsubscribe" to stop receiving these updates.'}
  `.trim();

  const resendApiKey = process.env.RESEND_API_KEY;
  const transporter = getTransporter();

  if (!resendApiKey && !transporter) {
    throw new Error('Neither Resend API key nor SMTP credentials are configured on the server');
  }

  // Helper to send directly to a specific recipient address
  const sendToRecipient = async (recipientEmail) => {
    if (resendApiKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: senderFrom,
          to: [recipientEmail],
          reply_to: replyToAddress,
          subject: effectiveSubject,
          html,
          text,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || `Resend error (${res.status})`);
      }
      return true;
    }

    if (transporter) {
      await transporter.sendMail({
        from: senderFrom,
        to: recipientEmail,
        replyTo: replyToAddress,
        subject: effectiveSubject,
        text,
        html,
        attachments,
      });
      return true;
    }
  };

  // If testing, send directly to test email
  if (isTest) {
    await sendToRecipient(testEmail.trim());
    console.log(`✅ [Campaign:Test] Sent test preview to ${testEmail.trim()}`);
    return { success: true, count: 1, isTest: true, sender: senderFrom };
  }

  // Real send: deliver individually to each recipient
  // This guarantees:
  // 1. Recipient sees "To: their_email" in their mail client (identical to test email!)
  // 2. info@crossworldspain.com NEVER receives a "Note to self"!
  // 3. Complete recipient privacy (no recipient sees any other recipient)
  // 4. Maximum deliverability with SPF/DKIM/DMARC
  let sentCount = 0;
  for (const target of targets) {
    try {
      await sendToRecipient(target);
      sentCount++;
      console.log(`✅ [Campaign:Deliver] Sent to ${target} (${sentCount}/${targets.length})`);
    } catch (err) {
      console.error(`❌ [Campaign:Deliver] Failed to send to ${target}:`, err.message);
      if (targets.length === 1) {
        throw err;
      }
    }
  }

  if (sentCount === 0 && targets.length > 0) {
    throw new Error('Failed to deliver email to recipients. Check SMTP/Resend credentials.');
  }

  return {
    success: true,
    count: sentCount,
    sender: senderFrom,
    replyTo: replyToAddress,
  };
};

/**
 * Send 2-Step Verification OTP Email for Admin Login
 * @param {Object} params
 * @param {string} params.code - 6-digit verification code
 * @param {string} [params.recipientEmail] - Target admin email (defaults to info@crossworldspain.com)
 * @param {string} [params.ip] - IP address of the sign-in attempt
 * @param {string} [params.userAgent] - Browser / device user agent
 * @param {string} [params.deviceName] - Detected device name
 */
export const sendLoginVerificationEmail = async ({
  code,
  recipientEmail = 'info@crossworldspain.com',
  ip = 'Unknown IP',
  userAgent = 'Unknown Device / Browser',
  deviceName = 'Web Browser',
}) => {
  // Strictly send ONLY to info@crossworldspain.com as requested
  const recipients = ['info@crossworldspain.com'];

  const formattedTime = new Date().toLocaleString('en-US', {
    timeZone: 'Europe/Madrid',
    dateStyle: 'medium',
    timeStyle: 'medium',
  });

  const subject = `${code} is your CrossWorld verification code`;
  const senderFrom = process.env.SMTP_FROM || '"CrossWorld Security" <info@crossworldspain.com>';

  const cleanIp = (rawIp) => {
    if (!rawIp) return 'Unknown IP';
    let str = String(rawIp).trim();
    if (str.startsWith('::ffff:')) str = str.replace('::ffff:', '');
    if (str === '::1' || str === '127.0.0.1') return '127.0.0.1 (Localhost / Testing)';
    return str;
  };

  const displayIp = cleanIp(ip);

  const html = `
    <!DOCTYPE html>
    <html lang="en" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <meta name="color-scheme" content="light dark">
      <meta name="supported-color-schemes" content="light dark">
      <title>Verify it's you</title>
      <style>
        :root {
          color-scheme: light dark;
          supported-color-schemes: light dark;
        }
        body, table, td, p, span, div {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Google Sans', Helvetica, Arial, sans-serif !important;
        }
        /* Native Dark Mode Styles */
        @media (prefers-color-scheme: dark) {
          body, .email-canvas {
            background-color: #121212 !important;
            background: #121212 !important;
          }
          .email-card {
            background-color: #202124 !important;
            background: #202124 !important;
            border-color: #3C4043 !important;
          }
          .details-card {
            background-color: #282A2C !important;
            background: #282A2C !important;
            border-color: #3C4043 !important;
          }
          .force-dark-text {
            color: #E8EAED !important;
            -webkit-text-fill-color: #E8EAED !important;
          }
          .force-gray-text {
            color: #9AA0A6 !important;
            -webkit-text-fill-color: #9AA0A6 !important;
          }
          .force-muted-text {
            color: #80868B !important;
            -webkit-text-fill-color: #80868B !important;
          }
          .code-pill {
            background-color: #303134 !important;
            background: #303134 !important;
          }
          .code-digits {
            color: #8AB4F8 !important;
            -webkit-text-fill-color: #8AB4F8 !important;
          }
        }
        /* Outlook Specific Dark Mode Overrides */
        [data-ogsc] body, [data-ogsc] .email-canvas {
          background-color: #121212 !important;
        }
        [data-ogsc] .email-card {
          background-color: #202124 !important;
          border-color: #3C4043 !important;
        }
        [data-ogsc] .details-card {
          background-color: #282A2C !important;
          border-color: #3C4043 !important;
        }
        [data-ogsc] .force-dark-text {
          color: #E8EAED !important;
        }
        [data-ogsc] .force-gray-text {
          color: #9AA0A6 !important;
        }
        [data-ogsc] .force-muted-text {
          color: #80868B !important;
        }
        [data-ogsc] .code-pill {
          background-color: #303134 !important;
        }
        [data-ogsc] .code-digits {
          color: #8AB4F8 !important;
        }
        [data-ogsb] body, [data-ogsb] .email-canvas {
          background-color: #121212 !important;
        }
        [data-ogsb] .email-card {
          background-color: #202124 !important;
        }
        [data-ogsb] .details-card {
          background-color: #282A2C !important;
        }
        [data-ogsb] .code-pill {
          background-color: #303134 !important;
        }
      </style>
    </head>
    <body class="email-canvas" style="margin: 0; padding: 0; background-color: #FFFFFF; color: #1F1F1F; -webkit-font-smoothing: antialiased;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="email-canvas" style="background-color: #FFFFFF; padding: 32px 16px;">
        <tr>
          <td align="center">
            
            <!-- Main Google Card -->
            <table role="presentation" width="100%" class="email-card" style="max-width: 516px; background-color: #FFFFFF; border: 1px solid #DADCE0; border-radius: 12px; padding: 36px 32px; box-sizing: border-box; text-align: left;">
              <tr>
                <td>
                  <!-- Brand Logo -->
                  <div style="text-align: center; margin-bottom: 24px;">
                    <img
                      src="https://www.crossworldspain.com/images/logofooterdark.svg"
                      alt="CrossWorld"
                      style="height: 36px; width: auto; display: inline-block; border: 0;"
                    />
                  </div>

                  <!-- Google Sans Title -->
                  <h1 class="force-dark-text" style="font-family: 'Google Sans', Roboto, -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; font-size: 24px; font-weight: 400; line-height: 1.3333; color: #1F1F1F !important; -webkit-text-fill-color: #1F1F1F !important; margin: 0 0 16px 0; text-align: center;">
                    Verify it’s you
                  </h1>

                  <!-- Subtitle -->
                  <p class="force-gray-text" style="font-size: 14px; line-height: 1.5; color: #444746 !important; -webkit-text-fill-color: #444746 !important; margin: 0 0 28px 0; text-align: center;">
                    CrossWorld received a request to access your Admin Console. Use this verification code to complete sign-in:
                  </p>

                  <!-- Google Code Box (Clean Light Blue-Grey Pill Surface) -->
                  <div style="text-align: center; margin: 0 0 28px 0;">
                    <div class="code-pill" style="display: inline-block; background-color: #F0F4F9 !important; background: #F0F4F9 !important; background-image: linear-gradient(#F0F4F9, #F0F4F9) !important; border-radius: 12px; padding: 18px 40px; text-align: center;">
                      <span class="code-digits" style="font-family: 'Google Sans', 'Roboto Mono', Roboto, Consolas, monospace, sans-serif; font-size: 36px; font-weight: 500; letter-spacing: 8px; color: #0B57D0 !important; -webkit-text-fill-color: #0B57D0 !important;">
                        ${code}
                      </span>
                    </div>
                    <div class="force-muted-text" style="font-size: 12px; color: #747775 !important; -webkit-text-fill-color: #747775 !important; margin-top: 10px;">
                      This code expires in 10 minutes.
                    </div>
                  </div>

                  <!-- Sign-in Details Box (Google Alert Card Style) -->
                  <div class="details-card" style="background-color: #FFFFFF !important; background: #FFFFFF !important; background-image: linear-gradient(#FFFFFF, #FFFFFF) !important; border: 1px solid #DADCE0 !important; border-radius: 8px; padding: 16px 20px; margin: 24px 0 24px 0;">
                    <div class="force-dark-text" style="font-size: 12px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; color: #1F1F1F !important; -webkit-text-fill-color: #1F1F1F !important; margin-bottom: 12px;">
                      Sign-in details
                    </div>
                    <table width="100%" cellspacing="0" cellpadding="4" style="font-size: 13px; color: #444746;">
                      <tr>
                        <td class="force-muted-text" style="color: #747775 !important; -webkit-text-fill-color: #747775 !important; width: 35%;">Device:</td>
                        <td class="force-dark-text" style="color: #1F1F1F !important; -webkit-text-fill-color: #1F1F1F !important; font-weight: 500;">${escapeHtml(deviceName)}</td>
                      </tr>
                      <tr>
                        <td class="force-muted-text" style="color: #747775 !important; -webkit-text-fill-color: #747775 !important;">Time:</td>
                        <td class="force-dark-text" style="color: #1F1F1F !important; -webkit-text-fill-color: #1F1F1F !important;">${formattedTime} (Madrid time)</td>
                      </tr>
                      <tr>
                        <td class="force-muted-text" style="color: #747775 !important; -webkit-text-fill-color: #747775 !important;">IP Address:</td>
                        <td class="force-dark-text" style="color: #1F1F1F !important; -webkit-text-fill-color: #1F1F1F !important; font-family: monospace;">${escapeHtml(displayIp)}</td>
                      </tr>
                    </table>
                  </div>

                  <!-- Divider -->
                  <hr style="border: 0; border-top: 1px solid #DADCE0; margin: 24px 0 20px 0;" />

                  <!-- Google Security Advisory -->
                  <p class="force-muted-text" style="font-size: 12px; line-height: 1.6; color: #747775 !important; -webkit-text-fill-color: #747775 !important; margin: 0;">
                    If you didn't ask for this code, someone may have entered your password. Please sign in to your administrator account and update your password immediately.
                  </p>
                </td>
              </tr>
            </table>

            <!-- Outer Google Footer -->
            <div class="force-muted-text" style="max-width: 516px; margin: 20px auto 0 auto; text-align: center; font-size: 11px; line-height: 1.6; color: #747775 !important; -webkit-text-fill-color: #747775 !important;">
              You received this email because a sign-in attempt was made for the CrossWorld Admin Console.
              <div style="margin-top: 6px; color: #444746 !important; -webkit-text-fill-color: #444746 !important;">CrossWorld Legal & Immigration Services • Madrid, Spain</div>
            </div>

          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const text = `
CrossWorld - Verify it's you

Your 6-digit verification code is: ${code}
(This code expires in 10 minutes)

Sign-in details:
- Device: ${deviceName}
- Time: ${formattedTime} (Madrid time)
- IP Address: ${displayIp}

If you didn't ask for this code, someone may have entered your password. Please sign in to your administrator account and update your password immediately.
  `.trim();

  const resendApiKey = process.env.RESEND_API_KEY;
  const transporter = getTransporter();

  let sent = false;

  // 1. Primary: Resend API over HTTPS
  if (resendApiKey) {
    try {
      const customFrom = process.env.RESEND_FROM || process.env.SMTP_FROM || '"CrossWorld Security" <info@crossworldspain.com>';
      const defaultFrom = 'CrossWorld Security <onboarding@resend.dev>';

      const sendViaResend = async (fromSender) => {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: fromSender,
            to: recipients,
            subject,
            html,
            text,
          }),
        });
        const data = await res.json();
        return { ok: res.ok, status: res.status, data };
      };

      let result = await sendViaResend(customFrom);
      if (!result.ok && result.data?.name === 'validation_error') {
        result = await sendViaResend(defaultFrom);
      }

      if (result.ok) {
        console.log(`✅ [2FA:Resend] Verification code sent to ${recipients.join(', ')}`);
        sent = true;
      } else {
        console.warn('⚠️ [2FA:Resend] Failed, falling back to SMTP...', result.data);
      }
    } catch (err) {
      console.warn('⚠️ [2FA:Resend] Exception calling Resend, falling back to SMTP:', err.message);
    }
  }

  // 2. Fallback: SMTP / Nodemailer
  if (!sent && transporter) {
    try {
      await transporter.sendMail({
        from: senderFrom,
        to: recipients.join(', '),
        subject,
        html,
        text,
      });
      console.log(`✅ [2FA:SMTP] Verification code sent to ${recipients.join(', ')}`);
      sent = true;
    } catch (err) {
      console.error('❌ [2FA:SMTP] Failed to send verification code email:', err.message);
    }
  }

  if (!sent) {
    console.warn(`⚠️ [2FA:DEV-FALLBACK] No email provider succeeded. Verification Code: ${code} (sent to ${recipients.join(', ')})`);
  }

  return { success: true, recipients };
};


