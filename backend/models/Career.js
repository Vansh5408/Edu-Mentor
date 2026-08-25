const mongoose = require('mongoose');

const careerSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true }, 
  overview: { type: String, required: true },
  
  requiredSkills: [{ type: String }],
  recommendedSubjects: [{ type: String }],
  recommendedStream: { type: String }, 
  requiredExams: [{ type: String }], 
  
  futureScope: String,
  salaryRange: {
    entry: Number,
    mid: Number,
    senior: Number,
    currency: { type: String, default: 'INR' }
  },
  
  growthOpportunities: [String],
  dailyResponsibilities: [String],
  
  learningResources: [{
    title: String,
    url: String,
    type: { type: String, enum: ['course', 'article', 'video', 'book'] }
  }],
  
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });


careerSchema.index({ title: 'text', category: 'text' });

module.exports = mongoose.models.Career || mongoose.model('Career', careerSchema);
