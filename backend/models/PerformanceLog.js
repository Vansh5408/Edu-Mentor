const mongoose = require('mongoose');

const performanceLogSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now, index: true },
  
  operationName: { type: String, required: true, index: true }, 
  operationType: { type: String, enum: ['API', 'Database', 'Frontend', 'BackgroundJob', 'AI_Inference'], required: true },
  
  durationMs: { type: Number, required: true }, 
  
  success: { type: Boolean, default: true },
  
  metadata: { type: mongoose.Schema.Types.Mixed }, 
  
  
  traceId: { type: String },
  spanId: { type: String }
}, { 
  timeseries: {
    timeField: 'timestamp',
    metaField: 'operationName',
    granularity: 'seconds'
  }
});

module.exports = mongoose.models.PerformanceLog || mongoose.model('PerformanceLog', performanceLogSchema);
