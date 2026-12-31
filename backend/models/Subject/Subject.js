const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    enum: [
      'Mathematics', 'Science', 'Physics', 'Chemistry', 'Biology',
      'English', 'Hindi', 'Social Science', 'History', 'Geography',
      'Civics', 'Economics', 'Computer', 'Computer Science',
      'Sanskrit', 'Accountancy', 'Business Studies'
    ]
  },
  board: {
    type: String,
    enum: ['CBSE', 'ICSE', 'State', 'General'],
    default: 'CBSE'
  },
  classLevel: { type: String, trim: true },
  description: { type: String, trim: true },
  classRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  icon: { type: String },
  status: { type: String, default: 'Active', enum: ['Active', 'Inactive'] }
}, { timestamps: true });

subjectSchema.index({ classRef: 1, status: 1 });
subjectSchema.index({ board: 1, classLevel: 1, name: 1 });

module.exports = mongoose.models.Subject || mongoose.model('Subject', subjectSchema);
