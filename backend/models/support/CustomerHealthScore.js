const mongoose = require('mongoose');


const customerHealthScoreSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, unique: true },
  
  healthScore: { type: Number, min: 0, max: 100, required: true }, 
  
  activeUsers: Number,
  totalTickets: Number,
  openCriticalTickets: Number,
  averageCSAT: Number,
  
  lastCalculated: { type: Date, default: Date.now },
  
  aiRecommendations: [String] 
}, { timestamps: true });

module.exports = mongoose.models.CustomerHealthScore || mongoose.model('CustomerHealthScore', customerHealthScoreSchema);
