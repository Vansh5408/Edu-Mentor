const mongoose = require('mongoose');

const aiExperimentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'AIService', required: true },
  description: { type: String },
  type: { type: String, enum: ['Prompt', 'Model', 'Parameters'], required: true },
  status: { type: String, enum: ['Draft', 'Running', 'Completed', 'Stopped'], default: 'Draft' },
  
  controlVariant: { type: mongoose.Schema.Types.Mixed }, 
  testVariant: { type: mongoose.Schema.Types.Mixed }, 
  trafficSplitPercentage: { type: Number, default: 50 }, 
  
  metrics: {
    controlSuccessRate: { type: Number, default: 0 },
    testSuccessRate: { type: Number, default: 0 },
    controlAvgRating: { type: Number, default: 0 },
    testAvgRating: { type: Number, default: 0 }
  },
  
  startDate: { type: Date },
  endDate: { type: Date }
}, { timestamps: true });

module.exports = mongoose.models.AIExperiment || mongoose.model('AIExperiment', aiExperimentSchema);
