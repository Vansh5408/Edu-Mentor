const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const BCRYPT_HASH_RE = /^\$2[aby]\$\d{2}\$.{53}$/;
const SALT_ROUNDS = 12;

const stripSensitive = (_doc, ret) => {
  delete ret.password;
  return ret;
};

const adminSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  profileImage: { type: String },
  permissions: {
    type: [String],
    enum: ['MANAGE_USERS', 'MANAGE_COURSES', 'MANAGE_SETTINGS', 'MANAGE_SYSTEM'],
    default: ['MANAGE_USERS', 'MANAGE_COURSES']
  },
  role: { type: String, default: 'Admin', enum: ['Admin'] },
  status: { type: String, default: 'Active', enum: ['Active', 'Suspended'] },
  emailVerified: { type: Boolean, default: true },
  lastLogin: { type: Date }
}, {
  timestamps: true,
  toJSON: { transform: stripSensitive },
  toObject: { transform: stripSensitive }
});

adminSchema.pre('save', async function hashAndSync() {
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

adminSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  if (!candidatePassword || !this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

adminSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.models.Admin || mongoose.model('Admin', adminSchema);
