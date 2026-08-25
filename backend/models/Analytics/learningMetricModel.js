const mongoose = require('mongoose');

const learningMetricSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course' 
  },
  date: {
    type: Date, 
    required: true
  },
  totalLearningTimeMinutes: {
    type: Number,
    default: 0
  },
  lessonsCompleted: {
    type: Number,
    default: 0
  },
  averageQuizScore: {
    type: Number,
    default: 0
  },
  weakTopics: [{
    type: String
  }],
  strongTopics: [{
    type: String
  }]
}, { timestamps: true });

learningMetricSchema.index({ student: 1, date: -1 });
learningMetricSchema.index({ student: 1, course: 1 });

module.exports = mongoose.models.LearningMetric || mongoose.model('LearningMetric', learningMetricSchema);
