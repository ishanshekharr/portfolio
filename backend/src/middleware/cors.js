/**
 * CORS Middleware
 * Restricts requests to allowed frontend origins only.
 * Supports multiple origins via comma-separated ALLOWED_ORIGIN env var.
 * Prevents unauthorized domains from accessing the API.
 */

import { env } from '../config/env.js';

/**
 * Parse ALLOWED_ORIGIN into an array of allowed origins
 * Supports comma-separated values: "http://localhost:5500,https://ishanshekharr.github.io"
 */
function getAllowedOrigins() {
  return env.allowedOrigin
    .split(',')
    .map(o => o.trim())
    .filter(Boolean);
}

/**
 * Manual CORS handler with multi-origin support (comma-separated ALLOWED_ORIGIN)
 */
export function corsMiddleware(req, res, next) {
  const origin = req.headers.origin;
  const allowedOrigins = getAllowedOrigins();

  // Allow request if origin is in allowed list
  if (origin && allowedOrigins.includes(origin)) {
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

