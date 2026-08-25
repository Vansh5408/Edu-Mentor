const ApplicationMetric = require('../models/ApplicationMetric');
const PerformanceLog = require('../models/PerformanceLog');
const logger = require('../utils/logger');

class MetricsCollector {
  constructor() {
    this.metricBuffer = [];
    this.performanceBuffer = [];
    this.batchSize = 100;
    this.flushIntervalMs = 5000;
    
    
    setInterval(() => this.flush(), this.flushIntervalMs);
  }

    logMetric(metricName, value, unit, tags = {}) {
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
    if (this.metricBuffer.length === 0) return;
    
    const batch = [...this.metricBuffer];
    this.metricBuffer = [];
    
    try {
      await ApplicationMetric.insertMany(batch, { ordered: false });
    } catch (error) {
      logger.error('Failed to flush metrics to DB', error);
    }
  }

  async flushPerformance() {
    if (this.performanceBuffer.length === 0) return;
    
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
