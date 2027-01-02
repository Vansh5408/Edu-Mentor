module.exports = {
  env: 'production',
  port: process.env.PORT || 5000,
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET,
  frontendUrl: process.env.FRONTEND_URL || 'https://edu-mentor-sigma.vercel.app',
  sentryDsn: process.env.SENTRY_DSN || '',
};
