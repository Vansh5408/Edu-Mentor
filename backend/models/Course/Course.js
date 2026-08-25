const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  thumbnail: { type: String },
  bannerImage: { type: String },
  teacherRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  classRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  subjectRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  difficultyLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  language: { type: String, default: 'English' },
  duration: { type: String, default: '0h 0m' }, 
  totalChapters: { type: Number, default: 0 },
  enrollmentCount: { type: Number, default: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  status: { type: String, enum: ['Draft', 'Published', 'Archived'], default: 'Draft' },
  published: { type: Boolean, default: false }
}, { timestamps: true });

courseSchema.index({ teacherRef: 1 });
courseSchema.index({ classRef: 1 });
courseSchema.index({ subjectRef: 1 });
courseSchema.index({ status: 1 });

module.exports = mongoose.models.Course || mongoose.model('Course', courseSchema);
