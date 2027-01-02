const mongoose = require('mongoose');

const assignmentSubmissionSchema = new mongoose.Schema({
  assignmentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },

  submissionFiles: [{ type: String }],
  submissionText: { type: String },

  attemptNumber: { type: Number, default: 1 },

  submissionStatus: { type: String, enum: ['Pending', 'Graded', 'Resubmit'], default: 'Pending' },
  lateSubmission: { type: Boolean, default: false },

  marks: { type: Number },

  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: { type: Date }
}, { timestamps: true });

assignmentSubmissionSchema.index({ assignmentRef: 1, studentRef: 1 }, { unique: true });
assignmentSubmissionSchema.index({ studentRef: 1, createdAt: -1 });

module.exports = mongoose.models.AssignmentSubmission || mongoose.model('AssignmentSubmission', assignmentSubmissionSchema);
