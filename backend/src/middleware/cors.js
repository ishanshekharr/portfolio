/**
 * CORS Middleware
 * Restricts requests to the allowed frontend origin only.
 * Prevents unauthorized domains from accessing the API.
 */

import { env } from '../config/env.js';

/**
 * CORS configuration
 * - origin: Exact match to ALLOWED_ORIGIN (no wildcards for security)
 * - credentials: false (we don't use cookies)
 * - methods: Only POST for contact form + GET for health check
 */
export const corsOptions = {
  origin: env.allowedOrigin,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
  credentials: false,
  maxAge: 86400, // 24 hours
};

/**
 * Manual CORS handler (alternative to cors package)
 * Useful for understanding what's happening
 */
export function corsMiddleware(req, res, next) {
  const origin = req.headers.origin;

  // Only allow the configured origin
  if (origin === env.allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
}

export default corsOptions;