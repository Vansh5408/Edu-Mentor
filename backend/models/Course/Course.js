const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  thumbnail: { type: String },
  bannerImage: { type: String },
  board: {
    type: String,
    enum: ['CBSE', 'ICSE', 'State', 'General'],
    default: 'CBSE'
  },
  classLevel: { type: String, trim: true },
  subject: { type: String, trim: true },
  teacherRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  classRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  subjectRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  difficultyLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  language: { type: String, default: 'English' },
  duration: { type: String, default: '0h 0m' },
  totalChapters: { type: Number, default: 0 },
  enrollmentCount: { type: Number, default: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  status: { type: String, enum: ['Draft', 'Pending', 'Published', 'Archived'], default: 'Draft' },
  published: { type: Boolean, default: false },
  isPublished: { type: Boolean, default: false }
}, { timestamps: true });

courseSchema.pre('validate', function syncPublishFlags() {
  if (this.isModified('isPublished') && !this.isModified('published')) {
    this.published = this.isPublished;
  } else {
    this.isPublished = Boolean(this.published);
  }
  if (this.published && this.status === 'Draft') {
    this.status = 'Published';
  }
  if (!this.published && this.status === 'Published') {
    this.published = true;
    this.isPublished = true;
  }
});

courseSchema.index({ board: 1, classLevel: 1, subject: 1, isPublished: 1 });
courseSchema.index({ teacherRef: 1, status: 1 });
courseSchema.index({ classRef: 1, subjectRef: 1, status: 1 });
courseSchema.index({ subjectRef: 1 });
courseSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.models.Course || mongoose.model('Course', courseSchema);
