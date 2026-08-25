const mongoose = require('mongoose');

const collegeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  location: {
    city: String,
    state: String,
    country: { type: String, default: 'India' }
  },
  establishedYear: Number,
  type: { type: String, enum: ['Public', 'Private', 'Deemed'] },
  
  courses: [{
    name: String,
    duration: String, 
    feeStructure: {
      amount: Number,
      currency: { type: String, default: 'INR' }
    },
    eligibility: String,
    entranceExams: [String]
  }],
  
  placementOverview: {
    averagePackage: Number,
    highestPackage: Number,
    topRecruiters: [String]
  },
  
  campusHighlights: [String],
  ranking: {
    nirf: Number,
    qs: Number
  },
  
  website: String,
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

collegeSchema.index({ name: 'text', 'location.city': 'text', 'courses.name': 'text' });

module.exports = mongoose.models.College || mongoose.model('College', collegeSchema);
