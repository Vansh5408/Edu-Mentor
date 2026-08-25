const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  
  
  courseRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  chapterRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter' },
  topicRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
  lessonRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' },
  
  
  duration: { type: Number, required: true }, 
  passingMarks: { type: Number, required: true },
  maximumMarks: { type: Number, required: true },
  negativeMarking: { type: Boolean, default: false },
  negativeMarksPerQuestion: { type: Number, default: 0 },
  
  
  shuffleQuestions: { type: Boolean, default: false },
  shuffleOptions: { type: Boolean, default: false },
  randomQuestionCount: { type: Number, default: 0 }, 
  
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  instructions: { type: String },
  
  
  availableFrom: { type: Date },
  availableUntil: { type: Date },
  
  
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  published: { type: Boolean, default: false },
  status: { type: String, enum: ['Draft', 'Active', 'Closed'], default: 'Draft' }
}, { timestamps: true });

quizSchema.index({ courseRef: 1 });
quizSchema.index({ createdBy: 1 });

module.exports = mongoose.models.Quiz || mongoose.model('Quiz', quizSchema);
