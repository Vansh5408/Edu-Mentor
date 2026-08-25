const mongoose = require('mongoose');

const studyPlanSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  title: { type: String, required: true },
  targetScore: { type: Number }, 
  examDate: { type: Date },
  
  schedule: [{
    date: Date,
    tasks: [{
      taskType: { type: String, enum: ['Read', 'Watch', 'Quiz', 'Assignment', 'Revise', 'Mock Test'] },
      description: String,
      durationMinutes: Number,
      isCompleted: { type: Boolean, default: false }
    }]
  }],
  
  status: { type: String, enum: ['Active', 'Completed', 'Abandoned'], default: 'Active' }
}, { timestamps: true });

studyPlanSchema.index({ studentRef: 1 });

module.exports = mongoose.models.StudyPlan || mongoose.model('StudyPlan', studyPlanSchema);
