const mongoose = require('mongoose');

const dailyProgressSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  date: { type: Date, required: true }, 
  
  totalStudyTime: { type: Number, default: 0 }, 
  lessonsCompleted: { type: Number, default: 0 },
  quizzesAttempted: { type: Number, default: 0 },
  averageQuizScore: { type: Number, default: 0 }
}, { timestamps: true });

dailyProgressSchema.index({ studentRef: 1, date: -1 }, { unique: true });

module.exports = mongoose.models.DailyProgress || mongoose.model('DailyProgress', dailyProgressSchema);
