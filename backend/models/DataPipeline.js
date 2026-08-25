const mongoose = require('mongoose');

const dataPipelineSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  
  sourceType: { type: String, enum: ['MongoDB', 'External API', 'EventStream'], required: true },
  destinationType: { type: String, enum: ['AnalyticsSnapshot', 'External Warehouse'], required: true },
  
  scheduleCron: { type: String, required: true }, 
  isActive: { type: Boolean, default: true },
  
  lastRunAt: Date,
  lastRunStatus: { type: String, enum: ['Success', 'Failed'] }
}, { timestamps: true });

module.exports = mongoose.models.DataPipeline || mongoose.model('DataPipeline', dataPipelineSchema);
