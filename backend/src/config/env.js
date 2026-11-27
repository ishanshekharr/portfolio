/**
 * Environment Configuration
 * Validates and exports all required environment variables.
 * Throws descriptive errors if required vars are missing.
 */

function getEnv(key, defaultValue = undefined) {
  const value = process.env[key];
  if (value === undefined || value === '') {
    if (defaultValue !== undefined) return defaultValue;
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const env = {
  // Server
  port: parseInt(getEnv('PORT', '3000'), 10),
  nodeEnv: getEnv('NODE_ENV', 'development'),

  // Database
  databaseUrl: getEnv('DATABASE_URL'),

  // CORS
  allowedOrigin: getEnv('ALLOWED_ORIGIN'),

  // Gmail (Phase 3)
  gmail: {
    clientId: getEnv('GMAIL_CLIENT_ID', ''),
    clientSecret: getEnv('GMAIL_CLIENT_SECRET', ''),
    refreshToken: getEnv('GMAIL_REFRESH_TOKEN', ''),
    user: getEnv('GMAIL_USER', ''),
  },

  // Computed
  isProduction: getEnv('NODE_ENV') === 'production',
  isDevelopment: getEnv('NODE_ENV') !== 'production',
};

export default env;