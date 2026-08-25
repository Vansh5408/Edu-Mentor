const mongoose = require('mongoose');

const scholarshipSchema = new mongoose.Schema({
  name: { type: String, required: true },
  provider: { type: String, required: true },
  description: String,
  
  eligibility: {
    minGrade: String, 
    incomeLimit: Number,
    targetDemographics: [String] 
  },
  
  amount: {
    value: Number,
    currency: { type: String, default: 'INR' },
    frequency: { type: String, enum: ['One-time', 'Annual', 'Monthly'] }
  },
  
  deadlines: {
    applicationStart: Date,
    applicationEnd: Date
  },
  
  requiredDocuments: [String],
  applyUrl: String,
  
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.models.Scholarship || mongoose.model('Scholarship', scholarshipSchema);
