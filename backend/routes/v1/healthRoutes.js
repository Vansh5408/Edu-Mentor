const express = require('express');
const mongoose = require('mongoose');
const client = require('prom-client');
const router = express.Router();


const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics({ prefix: 'edumentor_' });

router.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date() });
});

router.get('/health/ready', async (req, res) => {
  const dbState = mongoose.connection.readyState;
  if (dbState === 1) {
    res.status(200).json({ status: 'READY', db: 'CONNECTED' });
  } else {
    res.status(503).json({ status: 'UNAVAILABLE', db: 'DISCONNECTED' });
  }
});

router.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

module.exports = router;
