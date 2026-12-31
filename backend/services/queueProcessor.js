const mongoose = require('mongoose');
const WorkflowQueue = require('../models/WorkflowQueue');
const workflowEngine = require('./workflowEngine'); 
const logger = require('../utils/logger');

class QueueProcessor {
  constructor() {
    this.isProcessing = false;
    this.pollInterval = 5000; 
    this.timer = null;
  }

  start() {
    if (this.isProcessing) return;
    logger.info('Starting Workflow Queue Processor...');
    this.isProcessing = true;
    this.poll();
  }

  stop() {
    this.isProcessing = false;
    if (this.timer) clearTimeout(this.timer);
    logger.info('Stopped Workflow Queue Processor');
  }

  async poll() {
    if (!this.isProcessing) return;

    if (mongoose.connection.readyState === 1) {
      try {
        const jobs = await WorkflowQueue.find({
          status: 'PENDING',
          runAt: { $lte: new Date() }
        }).sort({ runAt: 1 }).limit(10); 

        for (const job of jobs) {
          const updated = await WorkflowQueue.findOneAndUpdate(
            { _id: job._id, status: 'PENDING' },
            { status: 'PROCESSING' }
          );

          if (updated) {
            this.processJob(updated).catch(err => logger.error('Job processing error:', err));
          }
        }
      } catch (err) {
        logger.error('Error in Queue Processor poll:', err);
      }
    }

    if (this.isProcessing) {
      this.timer = setTimeout(() => this.poll(), this.pollInterval);
      if (typeof this.timer.unref === 'function') {
        this.timer.unref();
      }
    }
  }

  async processJob(job) {
    try {
      await workflowEngine.executeStep(job.workflowExecutionId, job.stepId);
      job.status = 'COMPLETED';
      await job.save();
    } catch (err) {
      job.attempts += 1;
      job.error = err.message;
      if (job.attempts >= job.maxAttempts) {
        job.status = 'FAILED';
      } else {
        job.status = 'PENDING';
        
        job.runAt = new Date(Date.now() + Math.pow(2, job.attempts) * 1000);
      }
      await job.save();
    }
  }
}

module.exports = new QueueProcessor();
