module.exports = {
  env: 'production',
  port: process.env.PORT || 5000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://mongo:27017/edumentor',
  jwtSecret: process.env.JWT_SECRET, 
  frontendUrl: process.env.FRONTEND_URL || 'https://edumentor.com',
  sentryDsn: process.env.SENTRY_DSN || '',
};
