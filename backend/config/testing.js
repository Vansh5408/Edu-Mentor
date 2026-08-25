module.exports = {
  env: 'testing',
  port: process.env.PORT || 5001,
  mongodbUri: process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/edumentor-test',
  jwtSecret: 'test_secret',
  frontendUrl: 'http://localhost:5173',
  sentryDsn: '',
};
