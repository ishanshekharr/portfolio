/**
 * Gmail API Email Service
 * Sends emails using Gmail API with OAuth2 authentication.
 * Uses googleapis package (not SMTP).
 */

import { google } from 'googleapis';
import { env } from '../config/env.js';
import { escapeHtml, cleanHtml } from '../utils/email-html.js';

/**
 * Create Gmail API client with OAuth2 credentials
 * Refreshes access token automatically using refresh token
 */
function createGmailClient() {
  const oauth2Client = new google.auth.OAuth2(
    env.gmail.clientId,
    env.gmail.clientSecret,
    'https://developers.google.com/oauthplayground' // Redirect URI used in OAuth Playground
  );

  oauth2Client.setCredentials({
    refresh_token: env.gmail.refreshToken,
  });

  return google.gmail({ version: 'v1', auth: oauth2Client });
}

/**
 * Encode email message as base64url (RFC 4648 §5)
 * Gmail API requires raw message in base64url format
 */
function encodeBase64Url(str) {
  return Buffer.from(str)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Build RFC 2822 email message
 * @param {Object} options - { to, from, subject, text, html, replyTo }
 * @returns {string} Base64url encoded raw message
 */
function buildEmailMessage({ to, from, subject, text, html, replyTo }) {
  const lines = [
    `To: ${to}`,
    `From: ${from}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="BOUNDARY"',
    '',
  ];

  if (replyTo) {
    lines.splice(3, 0, `Reply-To: ${replyTo}`);
  }

  // Text part
  lines.push(
    '--BOUNDARY',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 7bit',
    '',
    text,
    ''
  );

  // HTML part
  if (html) {
    lines.push(
      '--BOUNDARY',
      'Content-Type: text/html; charset="UTF-8"',
      'Content-Transfer-Encoding: 7bit',
      '',
      html,
      ''
    );
  }

  lines.push('--BOUNDARY--', '');

  return encodeBase64Url(lines.join('\r\n'));
}

/**
 * Send email via Gmail API
 * @param {Object} options - { to, subject, text, html, replyTo }
 * @returns {Promise<Object>} Gmail API response
 */
export async function sendEmail({ to, subject, text, html, replyTo }) {
  if (!env.gmail.clientId || !env.gmail.clientSecret || !env.gmail.refreshToken || !env.gmail.user) {
    throw new Error('Gmail OAuth2 credentials not configured');
  }

  try {
    const gmail = createGmailClient();

    const raw = buildEmailMessage({
      to,
      from: env.gmail.user,
      subject,
      text,
      html,
      replyTo,
    });

    const response = await gmail.users.messages.send({
      userId: 'me',
      requestBody: {
        raw,
      },
    });

    console.log('[EMAIL] Sent successfully:', response.data.id);
    return { success: true, messageId: response.data.id };
  } catch (error) {
    console.error('[EMAIL] Failed to send:', error.message);
    throw error;
  }
}

/**
 * Send notification email to portfolio owner
 * @param {Object} data - { name, email, subject, message, id }
 * @returns {Promise<Object>}
 */
export async function sendNotificationEmail(data) {
  const { name, email, subject, message, id } = data;

  // Escape visitor-controlled values for plain text (safe as-is for text/plain)
  const safeName = name;
  const safeEmail = email;
  const safeSubject = subject;
  const safeMessage = message;

  const text = `
New contact form submission received.

ID: ${id}
From: ${safeName} <${safeEmail}>
Subject: ${safeSubject}
Date: ${new Date().toISOString()}

Message:
${safeMessage}

---
Reply directly to this email to respond to ${safeName} (${safeEmail}).
  `.trim();

  // Escape all visitor-controlled values for HTML
  const escName = escapeHtml(name);
  const escEmail = escapeHtml(email);
  const escSubject = escapeHtml(subject);
  const escMessage = cleanHtml(message);

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1E1E1E; max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #B86B58; color: #FAF8F5; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: #FAF8F5; border: 1px solid #E8E8E0; border-top: none; padding: 20px; border-radius: 0 0 8px 8px; }
    .field { margin-bottom: 12px; }
    .label { font-weight: 600; color: #8B8B8B; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
    .value { font-family: 'JetBrains Mono', monospace; color: #1E1E1E; }
    .message-box { background: #FFFFFF; border: 1px solid #E8E8E0; border-radius: 6px; padding: 16px; margin-top: 16px; white-space: pre-wrap; }
    .footer { margin-top: 20px; padding-top: 16px; border-top: 1px solid #E8E8E0; color: #8B8B8B; font-size: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <h1 style="margin: 0; font-size: 20px;">📨 New Portfolio Message</h1>
  </div>
  <div class="content">
    <div class="field">
      <div class="label">ID</div>
      <div class="value">${id}</div>
    </div>
    <div class="field">
      <div class="label">From</div>
      <div class="value">${escName} <${escEmail}></div>
    </div>
    <div class="field">
      <div class="label">Subject</div>
      <div class="value">${escSubject}</div>
    </div>
    <div class="field">
      <div class="label">Date</div>
      <div class="value">${new Date().toISOString()}</div>
    </div>
    <div class="field">
      <div class="label">Message</div>
      <div class="message-box">${escMessage}</div>
    </div>
    <div class="footer">
      Click <strong>Reply</strong> in Gmail to respond directly to ${escName} (${escEmail}).
    </div>
  </div>
</body>
</html>
  `.trim();

  return sendEmail({
    to: env.gmail.user,
    subject: `📨 Portfolio: ${escSubject} from ${escName}`,
    text,
    html,
    replyTo: email, // Critical: allows Reply in Gmail to go to visitor (header uses original email)
  });
}

/**
 * Send acknowledgement email to visitor
 * @param {Object} data - { name, email, subject, message, id }
 * @returns {Promise<Object>}
 */
export async function sendAcknowledgementEmail(data) {
  const { name, email, subject, message, id } = data;

  // Plain text - safe as-is for text/plain
  const text = `
Hi ${name},

Thanks for reaching out! I've received your message and will get back to you soon.

---
Your message (ID: ${id}):
Subject: ${subject}
${message}
---
  `.trim();

  // HTML - escape all visitor-controlled values
  const escName = escapeHtml(name);
  const escSubject = escapeHtml(subject);
  const escMessage = cleanHtml(message);

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1E1E1E; max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #1E1E1E; color: #FAF8F5; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: #FAF8F5; border: 1px solid #E8E8E0; border-top: none; padding: 20px; border-radius: 0 0 8px 8px; }
    .message-box { background: #FFFFFF; border: 1px solid #E8E8E0; border-radius: 6px; padding: 16px; margin: 16px 0; white-space: pre-wrap; font-family: 'JetBrains Mono', monospace; font-size: 13px; }
    .footer { margin-top: 20px; padding-top: 16px; border-top: 1px solid #E8E8E0; color: #8B8B8B; font-size: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <h1 style="margin: 0; font-size: 20px;">✅ Message Received</h1>
  </div>
  <div class="content">
    <p>Hi <strong>${escName}</strong>,</p>
    <p>Thanks for reaching out! I've received your message and will get back to you soon.</p>
    <div class="message-box">
      <strong>Subject:</strong> ${escSubject}<br>
      <strong>Your message:</strong><br>${escMessage}
    </div>
    <div class="footer">
      Reference ID: ${id}<br>
      Sent via Ishan Shekhar's Portfolio Contact Form
    </div>
  </div>
</body>
</html>
  `.trim();

  return sendEmail({
    to: email,
    subject: `✅ Received: Your message to Ishan Shekhar`,
    text,
    html,
  });
}

export default { sendEmail, sendNotificationEmail, sendAcknowledgementEmail };