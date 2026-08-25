const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  fullName: { type: String, required: true, trim: true }, 
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  phoneNumber: { type: String, trim: true },
  profileImage: { type: String },
  dateOfBirth: { type: Date },
  gender: { type: String, enum: ['Male', 'Female', 'Other', 'Prefer not to say'] },
  schoolName: { type: String, trim: true },
  class: { type: String, enum: ['6', '7', '8', '9', '10', '11', '12'] },
  subjects: [{ type: String }],
  role: { type: String, default: 'Student', enum: ['Student'] },
  status: { type: String, default: 'Active', enum: ['Active', 'Suspended', 'Deleted'] },
  emailVerified: { type: Boolean, default: false },
  
  learningProgress: {
    totalWatchTime: { type: Number, default: 0 },
    completedLessons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }]
  },
  enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }],
  lastLogin: { type: Date }
}, { timestamps: true });

studentSchema.pre('save', function() {
  if (!this.name && this.fullName) {
    this.name = this.fullName;
  }
  
});

studentSchema.index({ class: 1 });

module.exports = mongoose.models.Student || mongoose.model('Student', studentSchema);
