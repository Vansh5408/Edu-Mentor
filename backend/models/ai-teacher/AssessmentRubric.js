const mongoose = require('mongoose');

const assessmentRubricSchema = new mongoose.Schema({
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  
  title: { type: String, required: true },
  description: String,
  
  subject: String,
  gradeLevel: String,
  
  criteria: [{
    name: { type: String, required: true }, 
    description: String,
    weightage: { type: Number, required: true }, 
    levels: [{
        levelName: String, 
        points: Number,
        description: String
    }]
  }],
  
  isGlobal: { type: Boolean, default: false } 
}, { timestamps: true });

module.exports = mongoose.models.AssessmentRubric || mongoose.model('AssessmentRubric', assessmentRubricSchema);
