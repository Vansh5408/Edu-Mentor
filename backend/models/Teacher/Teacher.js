const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const BCRYPT_HASH_RE = /^\$2[aby]\$\d{2}\$.{53}$/;
const SALT_ROUNDS = 12;

const stripSensitive = (_doc, ret) => {
  delete ret.password;
  return ret;
};

const teacherSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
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
}, {
  timestamps: true,
  toJSON: { transform: stripSensitive },
  toObject: { transform: stripSensitive }
});

teacherSchema.pre('save', async function hashAndSync() {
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

teacherSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  if (!candidatePassword || !this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

teacherSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.models.Teacher || mongoose.model('Teacher', teacherSchema);
