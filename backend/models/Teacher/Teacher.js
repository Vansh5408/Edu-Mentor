const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  phoneNumber: { type: String, trim: true },
  profileImage: { type: String },
  qualification: { type: String, trim: true },
  experience: { type: Number, min: 0 },
  bio: { type: String, maxLength: 1000 },
  subjects: [{ type: String }],
  coursesCreated: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviewsCount: { type: Number, default: 0 },
  role: { type: String, default: 'Teacher', enum: ['Teacher'] },
  status: { type: String, default: 'Active', enum: ['Active', 'Suspended', 'Deleted'] },
  emailVerified: { type: Boolean, default: false },
  lastLogin: { type: Date }
}, { timestamps: true });


module.exports = mongoose.models.Teacher || mongoose.model('Teacher', teacherSchema);
