const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  isCorrect: { type: Boolean, default: false }
});

const questionSchema = new mongoose.Schema({
  quizRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz' }, 
  questionBankRef: { type: mongoose.Schema.Types.ObjectId, ref: 'QuestionBank' },
  
  questionText: { type: String, required: true },
  questionType: { 
    type: String, 
    enum: ['Single Correct MCQ', 'Multiple Correct MCQ', 'True / False', 'Assertion Reason'],
    default: 'Single Correct MCQ' 
  },
  
  options: [optionSchema],
  explanation: { type: String },
  
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  marks: { type: Number, default: 1 },
  image: { type: String }, 
  order: { type: Number, default: 0 },
  
  status: { type: String, enum: ['Active', 'Archived'], default: 'Active' }
}, { timestamps: true });

questionSchema.index({ quizRef: 1 });
questionSchema.index({ questionBankRef: 1 });

module.exports = mongoose.models.Question || mongoose.model('Question', questionSchema);
