const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const BCRYPT_HASH_RE = /^\$2[aby]\$\d{2}\$.{53}$/;
const SALT_ROUNDS = 12;

const stripSensitive = (_doc, ret) => {
  delete ret.password;
  return ret;
};

const parentSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },

  phone: { type: String, trim: true },
  profileImage: { type: String },
  address: { type: String },

  role: { type: String, default: 'Parent', enum: ['Parent'] },
  status: { type: String, default: 'Active', enum: ['Active', 'Suspended', 'Deleted'] },
  emailVerified: { type: Boolean, default: false },

  lastLogin: { type: Date }
}, {
  timestamps: true,
  toJSON: { transform: stripSensitive },
  toObject: { transform: stripSensitive }
});

parentSchema.pre('save', async function hashAndSync() {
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

parentSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  if (!candidatePassword || !this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

parentSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.models.Parent || mongoose.model('Parent', parentSchema);
