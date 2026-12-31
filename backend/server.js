if (!globalThis.crypto) {
  globalThis.crypto = require('crypto');
}
require('dotenv').config();
require('./utils/sentry').initSentry();

const http = require('http');
const mongoose = require('mongoose');
const app = require('./app');
const { initSocket } = require('./socket');
const { connectRedis, disconnectRedis } = require('./config/redis');
const logger = require('./utils/logger');
const queueProcessor = require('./services/queueProcessor');
const auditService = require('./services/auditService');
const metricsCollector = require('./services/MetricsCollector');
const { ensureDefaultTenant } = require('./services/tenantService');

const server = http.createServer(app);
const io = initSocket(server);

const PORT = process.env.PORT || 5000;
const isProd = process.env.NODE_ENV === 'production';

const mongoUri = isProd
  ? process.env.MONGODB_URI
  : process.env.MONGODB_URI_DEV || 'mongodb://localhost:27017/edumentor-dev';

if (isProd && !mongoUri) {
  logger.error('MONGODB_URI must be set in production environment');
  process.exit(1);
}

let isShuttingDown = false;

const shutdown = async (signal, exitCode = 0) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  logger.info(`${signal} received. Starting graceful shutdown...`);

  const forceTimer = setTimeout(() => {
    logger.error('Graceful shutdown timed out; forcing exit.');
    process.exit(exitCode || 1);
  }, 10000);
  forceTimer.unref();

  try {
    queueProcessor.stop();
    if (typeof auditService.stop === 'function') auditService.stop();
    if (typeof metricsCollector.stop === 'function') metricsCollector.stop();

    if (io) {
      await new Promise((resolve) => io.close(() => resolve()));
    }

    if (server.listening) {
      await new Promise((resolve) => server.close(() => resolve()));
    }

    await disconnectRedis();

    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }

    logger.info('Graceful shutdown complete.');
    process.exit(exitCode);
  } catch (err) {
    logger.error('Error during graceful shutdown:', err);
    process.exit(1);
  }
};

server.on('error', (err) => {
  logger.error(`HTTP server error: ${err.message}`, { code: err.code });
  if (err.code === 'EADDRINUSE' || err.code === 'EACCES') {
    process.exit(1);
  }
});

mongoose
  .connect(mongoUri)
  .then(async () => {
    logger.info('Connected to MongoDB');
    try {
      await ensureDefaultTenant();
    } catch (err) {
      logger.warn(`Default tenant initialization skipped: ${err.message}`);
    }
    connectRedis().catch((err) => logger.warn(`Optional Redis skipped: ${err.message}`));
    queueProcessor.start();
    server.listen(PORT, '0.0.0.0', () => {
      logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  })
  .catch((err) => {
    logger.error('Failed to connect to MongoDB', err);
    process.exit(1);
  });

process.on('SIGTERM', () => shutdown('SIGTERM', 0));
process.on('SIGINT', () => shutdown('SIGINT', 0));

process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED REJECTION! Shutting down...', {
    name: err && err.name,
    message: err && err.message,
  });
  shutdown('unhandledRejection', 1);
});

process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! Shutting down...', {
    name: err && err.name,
    message: err && err.message,
    stack: err && err.stack,
  });
  shutdown('uncaughtException', 1);
});
