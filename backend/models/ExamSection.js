const mongoose = require('mongoose');

const examSectionSchema = new mongoose.Schema({
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  title: { type: String, required: true },
  description: String,
  order: { type: Number, default: 0 },
  timeLimit: { type: Number }, 
  
  
  questions: [{
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'QuestionBank' },
    order: Number,
    marks: Number,
    negativeMarks: Number
  }],

  
  criteria: {
    topic: String,
    difficulty: String,
    questionCount: Number
  }
}, { timestamps: true });

module.exports = mongoose.models.ExamSection || mongoose.model('ExamSection', examSectionSchema);
