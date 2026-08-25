const mongoose = require('mongoose');

const applicationMetricSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now, index: true },
  
  metricName: { type: String, required: true, index: true }, 
  value: { type: Number, required: true },
  unit: { type: String, enum: ['Percent', 'Milliseconds', 'Bytes', 'Count'], required: true },
  
  tags: { type: mongoose.Schema.Types.Mixed } 
}, { 
  timeseries: {
    timeField: 'timestamp',
    metaField: 'metricName',
    granularity: 'seconds'
  }
});

module.exports = mongoose.models.ApplicationMetric || mongoose.model('ApplicationMetric', applicationMetricSchema);
