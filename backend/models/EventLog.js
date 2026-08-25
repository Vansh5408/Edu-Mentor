const mongoose = require('mongoose');

const eventLogSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  
  eventName: { type: String, required: true }, 
  category: { type: String, enum: ['System', 'User', 'Course', 'Assessment', 'Financial', 'AI'], required: true },
  
  payload: { type: mongoose.Schema.Types.Mixed }, 
  
  source: { type: String, default: 'Web API' },
  ipAddress: String,
  userAgent: String,
  
  timestamp: { type: Date, default: Date.now, index: true }
}, { 
  timeseries: {
    timeField: 'timestamp',
    metaField: 'tenantId',
    granularity: 'seconds'
  }
}); 

module.exports = mongoose.models.EventLog || mongoose.model('EventLog', eventLogSchema);
