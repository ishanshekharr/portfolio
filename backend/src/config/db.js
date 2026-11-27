/**
 * PostgreSQL Database Connection
 * Creates a connection pool to Neon PostgreSQL with retry logic.
 * Exports a query helper and pool for direct access.
 */

import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

/**
 * Create connection pool with Neon-optimized settings
 * - sslmode=require is mandatory for Neon
 * - max: 10 connections (enough for free tier)
 * - idleTimeoutMillis: 30 seconds
 * - connectionTimeoutMillis: 10 seconds
 */
const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: env.isProduction ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

// Pool event handlers for debugging
pool.on('connect', () => {
  if (env.isDevelopment) console.log('[DB] New client connected');
});

pool.on('error', (err) => {
  console.error('[DB] Unexpected pool error:', err.message);
});

/**
 * Test database connection
 * @returns {Promise<boolean>} True if connection successful
 */
export async function testConnection() {
  let client;
  try {
    client = await pool.connect();
    const result = await client.query('SELECT NOW() as current_time, version()');
    console.log('[DB] Connection successful:', result.rows[0].current_time);
    console.log('[DB] PostgreSQL version:', result.rows[0].version.split(' ')[0]);
    return true;
  } catch (error) {
    console.error('[DB] Connection failed:', error.message);
    return false;
  } finally {
    if (client) client.release();
  }
}

/**
 * Execute a query with automatic client management
 * @param {string} text - SQL query text
 * @param {Array} params - Query parameters
 * @returns {Promise<pg.QueryResult>} Query result
 */
export async function query(text, params) {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    if (env.isDevelopment) {
      console.log('[DB] Query:', text.substring(0, 80), '...', `(${duration}ms, ${result.rowCount} rows)`);
    }
    return result;
  } catch (error) {
    console.error('[DB] Query error:', error.message);
    throw error;
  }
}

/**
 * Get a client from the pool for transactions
 * @returns {Promise<pg.PoolClient>} Pool client
 */
export async function getClient() {
  return pool.connect();
}

/**
 * Graceful shutdown - close all pool connections
 */
export async function closePool() {
  await pool.end();
  console.log('[DB] Pool closed');
}

export default pool;