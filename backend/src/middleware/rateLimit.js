/**
 * Rate Limiting Middleware
 * Protects against spam and abuse by limiting requests per IP.
 * Uses express-rate-limit with memory store (suitable for free tier).
 */

import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

/**
 * General API rate limiter
 * - 100 requests per 15 minutes per IP (generous for normal use)
 * - Applied to all routes
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again later.',
  },
  standardHeaders: true, // Return rate limit info in RateLimit-* headers
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === '/health' || req.path === '/api/health';
  },
});

/**
 * Strict rate limiter for contact form
 * - 5 requests per 15 minutes per IP (strict for form submissions)
 * - Applied only to POST /api/contact
 */
export const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 submissions per window
  message: {
    success: false,
    message: 'Too many messages sent. Please wait before sending another.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip, // Use IP as key
});

export default { apiLimiter, contactLimiter };