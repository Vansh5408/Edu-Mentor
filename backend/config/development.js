module.exports = {
  env: 'development',
  port: process.env.PORT || 5000,
  mongodbUri: process.env.MONGODB_URI_DEV || 'mongodb://localhost:27017/edumentor-dev',
  jwtSecret: process.env.JWT_SECRET || 'dev_secret',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  sentryDsn: process.env.SENTRY_DSN || '',
};
