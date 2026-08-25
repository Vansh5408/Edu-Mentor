global.crypto = require('crypto');
require('dotenv').config();
require('./utils/sentry').initSentry();

const http = require('http');
const app = require('./app');
const { initSocket } = require('./socket');
const mongoose = require('mongoose');
const logger = require('./utils/logger');

const queueProcessor = require('./services/queueProcessor');

const server = http.createServer(app);


initSocket(server);

const PORT = process.env.PORT || 5000;

const mongoUri = process.env.NODE_ENV === 'production'
  ? process.env.MONGODB_URI
  : (process.env.MONGODB_URI_DEV || 'mongodb://localhost:27017/edumentor-dev');

mongoose.connect(mongoUri)
  .then(() => {
    logger.info('Connected to MongoDB');
    queueProcessor.start();
    server.listen(PORT, '0.0.0.0', () => {
      logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  })
  .catch((err) => {
    logger.error('Failed to connect to MongoDB', err);
    process.exit(1);
  });


process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED REJECTION! 💥 Shutting down...', { name: err.name, message: err.message });
  server.close(() => {
    process.exit(1);
  });
});
