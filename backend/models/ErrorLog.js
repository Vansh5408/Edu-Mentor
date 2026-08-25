const mongoose = require('mongoose');

const errorLogSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now, index: true },
  
  errorClass: { type: String, required: true }, 
  message: { type: String, required: true },
  stackTrace: String,
  
  requestContext: {
    url: String,
    method: String,
    body: mongoose.Schema.Types.Mixed,
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    ipAddress: String
  },
  
  serviceName: { type: String, default: 'API Monolith' },
  handled: { type: Boolean, default: false } 
}, { 
  timeseries: {
    timeField: 'timestamp',
    granularity: 'seconds'
  }
});

module.exports = mongoose.models.ErrorLog || mongoose.model('ErrorLog', errorLogSchema);
