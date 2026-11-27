/**
 * Contact Form Route
 * Handles POST /api/contact with validation, honeypot, and database storage.
 */

import { Router } from 'express';
import { query } from '../config/db.js';
import { validateContactForm, sanitize } from '../utils/validation.js';
import { contactLimiter } from '../middleware/rateLimit.js';
import { sendNotificationEmail, sendAcknowledgementEmail } from '../services/email.js';

const router = Router();

/**
 * POST /api/contact
 * Submit a contact form message
 *
 * Body: { name, email, subject, message, website (honeypot) }
 * Returns: 201 on success, 400 on validation error, 429 on rate limit, 500 on server error
 */
router.post('/contact', contactLimiter, async (req, res) => {
  try {
    // Extract and sanitize input
    const rawData = {
      name: sanitize(req.body.name),
      email: sanitize(req.body.email),
      subject: sanitize(req.body.subject),
      message: sanitize(req.body.message),
      website: req.body.website || '', // Honeypot (not sanitized - we check if it's filled)
    };

    // Validate
    const { valid, errors } = validateContactForm(rawData);
    if (!valid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    // Get client info
    const ip = req.ip || req.connection?.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';

    // Insert into database using parameterized query
    const result = await query(
      `INSERT INTO messages (name, email, subject, message, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, created_at`,
      [
        rawData.name.trim(),
        rawData.email.trim().toLowerCase(),
        rawData.subject.trim(),
        rawData.message.trim(),
        ip,
        userAgent,
      ]
    );

    const newMessage = result.rows[0];

    // Prepare email data
    const emailData = {
      id: newMessage.id,
      name: rawData.name.trim(),
      email: rawData.email.trim().toLowerCase(),
      subject: rawData.subject.trim(),
      message: rawData.message.trim(),
    };

    // Send emails asynchronously (non-blocking) - DB insert already succeeded
    // Handle notification and acknowledgement failures independently
    const emailResults = await Promise.allSettled([
      sendNotificationEmail(emailData),
      sendAcknowledgementEmail(emailData),
    ]);

    // Log email results for debugging
    emailResults.forEach((result, index) => {
      const type = index === 0 ? 'notification' : 'acknowledgement';
      if (result.status === 'fulfilled') {
        console.log(`[EMAIL] ${type} sent successfully for message ${newMessage.id}:`, result.value?.messageId || 'no messageId');
      } else {
        console.error(`[EMAIL] ${type} failed for message ${newMessage.id}:`, result.reason?.message || result.reason);
      }
    });

    // Success response (DB insert succeeded regardless of email status)
    return res.status(201).json({
      success: true,
      message: 'Message sent successfully! I\'ll get back to you soon.',
      id: newMessage.id,
      created_at: newMessage.created_at,
    });

  } catch (error) {
    console.error('[CONTACT] Error:', error.message);

    // Check for unique constraint or other DB errors
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Duplicate submission detected',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again later.',
    });
  }
});

export default router;