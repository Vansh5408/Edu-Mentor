const mongoose = require('mongoose');

const assignmentFeedbackSchema = new mongoose.Schema({
  submissionRef: { type: mongoose.Schema.Types.ObjectId, ref: 'AssignmentSubmission', required: true },
  teacherRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  overallComments: { type: String, required: true },
  inlineComments: [{
    lineNumber: Number,
    comment: String
  }]
}, { timestamps: true });

assignmentFeedbackSchema.index({ submissionRef: 1 });

module.exports = mongoose.models.AssignmentFeedback || mongoose.model('AssignmentFeedback', assignmentFeedbackSchema);
