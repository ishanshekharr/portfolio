/**
 * Health Check Routes
 * Provides endpoints to verify server and database status.
 * - GET /health - Basic server health
 * - GET /health/db - Database connectivity test
 */

import { Router } from 'express';
import { testConnection } from '../config/db.js';
import { env } from '../config/env.js';

const router = Router();

/**
 * Basic health check - no database required
 * Returns server status, uptime, and environment info
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: env.nodeEnv,
    version: '1.0.0',
  });
});

/**
 * Database health check
 * Tests actual PostgreSQL connection
 */
router.get('/health/db', async (req, res) => {
  const connected = await testConnection();

  if (connected) {
    res.json({
      success: true,
      status: 'connected',
      database: 'postgresql',
      timestamp: new Date().toISOString(),
    });
  } else {
    res.status(503).json({
      success: false,
      status: 'disconnected',
      database: 'postgresql',
      message: 'Unable to connect to database',
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;