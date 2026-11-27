/**
 * Portfolio Backend - Express Server Entry Point
 *
 * This is the main server file that:
 * 1. Loads environment configuration
 * 2. Sets up middleware (security, CORS, rate limiting, parsing)
 * 3. Registers routes
 * 4. Starts the HTTP server
 * 5. Handles graceful shutdown
 */

import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { testConnection, closePool } from './config/db.js';
import { corsOptions } from './middleware/cors.js';
import { apiLimiter, contactLimiter } from './middleware/rateLimit.js';
import healthRoutes from './routes/health.js';
import contactRoutes from './routes/contact.js';

// Create Express app
const app = express();

/**
 * MIDDLEWARE STACK (order matters!)
 */

// 1. Security headers (Helmet)
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false, // We'll configure CSP later if needed
}));

// 2. CORS - restrict to allowed origin
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin === env.allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// 3. Rate limiting (applied to all routes)
app.use(apiLimiter);

// 4. Body parsing - JSON only (no urlencoded for security)
app.use(express.json({ limit: '10kb' }));

// 5. Request logging (development only)
if (env.isDevelopment) {
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      console.log(`[HTTP] ${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
    });
    next();
  });
}

/**
 * ROUTES
 */

// Health checks (no rate limiting via skip in middleware)
app.use('/api', healthRoutes);

// Contact form route (Phase 2)
app.use('/api', contactRoutes);

/**
 * 404 Handler - Route not found
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found`,
  });
});

/**
 * Global Error Handler
 * Catches all unhandled errors and returns consistent JSON response
 */
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.stack || err.message);

  const status = err.status || 500;
  const message = env.isProduction
    ? 'Internal server error'
    : err.message;

  res.status(status).json({
    success: false,
    message,
    ...(env.isDevelopment && { stack: err.stack }),
  });
});

/**
 * SERVER STARTUP
 */
async function startServer() {
  try {
    // Test database connection on startup
    console.log('[STARTUP] Testing database connection...');
    const dbConnected = await testConnection();

    if (!dbConnected) {
      console.warn('[STARTUP] Warning: Database connection failed. Server will start but DB operations will fail.');
    }

    // Start HTTP server
    const server = app.listen(env.port, () => {
      console.log('\n╔══════════════════════════════════════════════════════════╗');
      console.log(`║  Portfolio Backend v1.0.0                                 ║`);
      console.log(`║  Environment: ${env.nodeEnv.padEnd(43)}║`);
      console.log(`║  Server: http://localhost:${env.port}                            ║`);
      console.log(`║  Health: http://localhost:${env.port}/api/health                  ║`);
      console.log(`║  DB Health: http://localhost:${env.port}/api/health/db             ║`);
      console.log(`║  Allowed Origin: ${env.allowedOrigin.padEnd(30)}║`);
      console.log('╚══════════════════════════════════════════════════════════╝\n');
    });

    // Graceful shutdown handlers
    const shutdown = async (signal) => {
      console.log(`\n[SHUTDOWN] Received ${signal}. Closing server...`);
      server.close(async () => {
        console.log('[SHUTDOWN] HTTP server closed');
        await closePool();
        process.exit(0);
      });

      // Force close after 10 seconds
      setTimeout(() => {
        console.error('[SHUTDOWN] Force closing...');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    console.error('[STARTUP] Failed to start server:', error.message);
    process.exit(1);
  }
}

// Start the server
startServer();

export default app;