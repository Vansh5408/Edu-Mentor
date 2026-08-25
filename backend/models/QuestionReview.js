const mongoose = require('mongoose');

const questionReviewSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'QuestionBank', required: true },
  reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['approved', 'rejected', 'changes_requested'], required: true },
  comments: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.models.QuestionReview || mongoose.model('QuestionReview', questionReviewSchema);
