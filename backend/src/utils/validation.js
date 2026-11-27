/**
 * Server-Side Validation
 * Validates contact form submissions with clear error messages.
 * All validation happens server-side (never trust client).
 */

// Email regex (RFC 5322 compliant - simplified but practical)
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

// Name: letters, spaces, hyphens, apostrophes (2-100 chars)
const NAME_REGEX = /^[a-zA-Z\s\-']{2,100}$/;

/**
 * Validate contact form data
 * @param {Object} data - { name, email, subject, message, website (honeypot) }
 * @returns {Object} { valid: boolean, errors: Array<{field, message}> }
 */
export function validateContactForm(data) {
  const errors = [];

  // Honeypot check (must be empty)
  if (data.website && data.website.trim() !== '') {
    errors.push({ field: 'website', message: 'Bot detected' });
    return { valid: false, errors }; // Early return for bots
  }

  // Name
  if (!data.name || typeof data.name !== 'string') {
    errors.push({ field: 'name', message: 'Name is required' });
  } else {
    const name = data.name.trim();
    if (name.length < 2) {
      errors.push({ field: 'name', message: 'Name must be at least 2 characters' });
    } else if (name.length > 100) {
      errors.push({ field: 'name', message: 'Name must be 100 characters or less' });
    } else if (!NAME_REGEX.test(name)) {
      errors.push({ field: 'name', message: 'Name contains invalid characters' });
    }
  }

  // Email
  if (!data.email || typeof data.email !== 'string') {
    errors.push({ field: 'email', message: 'Email is required' });
  } else {
    const email = data.email.trim();
    if (email.length > 255) {
      errors.push({ field: 'email', message: 'Email must be 255 characters or less' });
    } else if (!EMAIL_REGEX.test(email)) {
      errors.push({ field: 'email', message: 'Invalid email format' });
    }
  }

  // Subject
  if (!data.subject || typeof data.subject !== 'string') {
    errors.push({ field: 'subject', message: 'Subject is required' });
  } else {
    const subject = data.subject.trim();
    if (subject.length < 5) {
      errors.push({ field: 'subject', message: 'Subject must be at least 5 characters' });
    } else if (subject.length > 200) {
      errors.push({ field: 'subject', message: 'Subject must be 200 characters or less' });
    }
  }

  // Message
  if (!data.message || typeof data.message !== 'string') {
    errors.push({ field: 'message', message: 'Message is required' });
  } else {
    const message = data.message.trim();
    if (message.length < 20) {
      errors.push({ field: 'message', message: 'Message must be at least 20 characters' });
    } else if (message.length > 5000) {
      errors.push({ field: 'message', message: 'Message must be 5000 characters or less' });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Sanitize input (basic XSS prevention + header injection prevention)
 * Removes angle brackets, javascript: protocol, event handlers, AND CRLF characters
 * to prevent email header injection.
 * @param {string} input
 * @returns {string}
 */
export function sanitize(input) {
  if (typeof input !== 'string') return '';
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, '') // Remove event handlers
    .replace(/[\r\n]/g, ''); // Prevent CRLF injection (header injection)
}

export default { validateContactForm, sanitize };