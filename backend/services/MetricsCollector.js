const mongoose = require('mongoose');
const ApplicationMetric = require('../models/ApplicationMetric');
const PerformanceLog = require('../models/PerformanceLog');
const logger = require('../utils/logger');

class MetricsCollector {
  constructor() {
    this.metricBuffer = [];
    this.performanceBuffer = [];
    this.maxBufferSize = 1000;
    this.batchSize = 100;
    this.flushIntervalMs = 5000;
    this.timer = null;

    if (process.env.NODE_ENV !== 'test') {
      this.start();
    }
  }

  start() {
    if (this.timer) return;
    this.timer = setInterval(() => this.flush(), this.flushIntervalMs);
    if (typeof this.timer.unref === 'function') {
      this.timer.unref();
    }
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

    logMetric(metricName, value, unit, tags = {}) {
    if (this.metricBuffer.length >= this.maxBufferSize) {
      this.metricBuffer.shift();
    }
    this.metricBuffer.push({
      metricName,
      value,
      unit,
      tags,
      timestamp: new Date()
    });

    if (this.metricBuffer.length >= this.batchSize) {
      this.flushMetrics();
    }
  }

    logPerformance(operationName, operationType, durationMs, success = true, metadata = {}) {
    if (this.performanceBuffer.length >= this.maxBufferSize) {
      this.performanceBuffer.shift();
    }
    this.performanceBuffer.push({
      operationName,
      operationType,
      durationMs,
      success,
      metadata,
      timestamp: new Date()
    });

    if (this.performanceBuffer.length >= this.batchSize) {
      this.flushPerformance();
    }
  }

  async flush() {
    await Promise.all([this.flushMetrics(), this.flushPerformance()]);
  }

  async flushMetrics() {
    if (this.metricBuffer.length === 0 || mongoose.connection.readyState !== 1) return;
    
    const batch = [...this.metricBuffer];
    this.metricBuffer = [];
    
    try {
      await ApplicationMetric.insertMany(batch, { ordered: false });
    } catch (error) {
      logger.error('Failed to flush metrics to DB', error);
    }
  }

  async flushPerformance() {
    if (this.performanceBuffer.length === 0 || mongoose.connection.readyState !== 1) return;
    
    const batch = [...this.performanceBuffer];
    this.performanceBuffer = [];
    
    try {
      await PerformanceLog.insertMany(batch, { ordered: false });
    } catch (error) {
      logger.error('Failed to flush performance logs to DB', error);
    }
  }
}

module.exports = new MetricsCollector();
