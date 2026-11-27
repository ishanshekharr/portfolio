/**
 * Email HTML Utilities
 * Provides HTML escaping to prevent XSS attacks in email templates.
 */

/**
 * Escape HTML special characters
 * Replaces &, <, >, ", ' with their HTML entity equivalents.
 * @param {string} text - Input text to escape
 * @returns {string} HTML-escaped text
 */
export function escapeHtml(text) {
  if (typeof text !== 'string') return text;

  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Clean HTML for email rendering
 * First escapes HTML entities, then converts newlines to <br> tags.
 * @param {string} text - Input text to clean
 * @returns {string} Cleaned HTML
 */
export function cleanHtml(text) {
  return escapeHtml(text).replace(/\n/g, '<br>');
}