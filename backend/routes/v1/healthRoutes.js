const express = require('express');
const mongoose = require('mongoose');
const client = require('prom-client');
const { isRedisReady, isEnabled: isRedisEnabled } = require('../../config/redis');

const router = express.Router();

if (!client.register.getSingleMetric('edumentor_process_cpu_user_seconds_total')) {
  client.collectDefaultMetrics({ prefix: 'edumentor_' });
}

const getDbStateLabel = (state) => {
  const map = {
    0: 'DISCONNECTED',
    1: 'CONNECTED',
    2: 'CONNECTING',
    3: 'DISCONNECTING',
  };
  return map[state] || 'UNKNOWN';
};

router.get('/health', (req, res) => {
  const timestamp = new Date().toISOString();
  const db = getDbStateLabel(mongoose.connection.readyState);
  res.status(200).json({
    success: true,
    message: 'EduMentor API is healthy',
    status: 'UP',
    timestamp,
    data: {
      status: 'UP',
      timestamp,
      uptime: Math.floor(process.uptime()),
      env: process.env.NODE_ENV || 'development',
      db,
      redis: isRedisReady() ? 'CONNECTED' : isRedisEnabled ? 'DISCONNECTED' : 'DISABLED',
    },
  });
});

router.get('/health/ready', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const db = getDbStateLabel(dbState);
  const redis = isRedisReady() ? 'CONNECTED' : isRedisEnabled ? 'DISCONNECTED' : 'DISABLED';

  if (dbState === 1) {
    return res.status(200).json({
      success: true,
      message: 'Service is ready',
      status: 'READY',
      db,
      data: { status: 'READY', db, redis },
    });
  }

  return res.status(503).json({
    success: false,
    message: 'Database is not connected',
    status: 'UNAVAILABLE',
    db,
    data: { status: 'UNAVAILABLE', db, redis },
  });
});

router.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

module.exports = router;
