const mongoose = require('mongoose');

const businessMetricSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, 
  description: String,
  
  category: { type: String, enum: ['Growth', 'Engagement', 'Financial', 'Academic', 'Operational'], required: true },
  
  
  calculationLogic: {
    sourceCollection: String,
    aggregationPipeline: [mongoose.Schema.Types.Mixed] 
  },
  
  unit: { type: String, enum: ['Count', 'Currency', 'Percentage', 'Time'], default: 'Count' },
  isCore: { type: Boolean, default: false } 
}, { timestamps: true });

module.exports = mongoose.models.BusinessMetric || mongoose.model('BusinessMetric', businessMetricSchema);
