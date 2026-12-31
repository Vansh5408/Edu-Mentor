const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const BCRYPT_HASH_RE = /^\$2[aby]\$\d{2}\$.{53}$/;
const SALT_ROUNDS = 12;

const stripSensitive = (_doc, ret) => {
  delete ret.password;
  return ret;
};

const studentSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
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
}, {
  timestamps: true,
  toJSON: { transform: stripSensitive },
  toObject: { transform: stripSensitive }
});

studentSchema.pre('save', async function hashAndSync() {
  if (!this.name && this.fullName) {
    this.name = this.fullName;
  } else if (this.isModified('fullName') && this.fullName) {
    this.name = this.fullName;
  }

  if (this.isModified('password') && this.password && !BCRYPT_HASH_RE.test(this.password)) {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    this.password = await bcrypt.hash(this.password, salt);
  }
});

studentSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  if (!candidatePassword || !this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

studentSchema.index({ class: 1 });
studentSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.models.Student || mongoose.model('Student', studentSchema);
