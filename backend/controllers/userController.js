const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const RefreshToken = require('../models/Tokens/RefreshToken');
const responseFormatter = require('../utils/responseFormatter');
const ApiError = require('../utils/ApiError');
const { cloudinary, extractPublicId } = require('../config/cloudinaryConfig');
const {
  normalizeRole,
  getUserModelByRole,
  getClearCookieOptions
} = require('../middlewares/authMiddleware');

const ALLOWED_PROFILE_FIELDS = {
  Student: ['fullName', 'phoneNumber', 'dateOfBirth', 'gender', 'schoolName', 'class', 'subjects'],
  Teacher: ['fullName', 'phoneNumber', 'qualification', 'experience', 'bio', 'subjects'],
  Admin: ['fullName'],
  Parent: ['fullName', 'phone', 'address']
};

const pickAllowedFields = (body, role) => {
  const allowed = ALLOWED_PROFILE_FIELDS[role] || [];
  const updates = {};
  if (!body || typeof body !== 'object') return updates;

  for (const field of allowed) {
    if (Object.prototype.hasOwnProperty.call(body, field) && body[field] !== undefined) {
      updates[field] = body[field];
    }
  }

  if (
    role === 'Teacher' &&
    updates.experience === undefined &&
    body.experienceYears !== undefined &&
    body.experienceYears !== '' &&
    Number.isFinite(Number(body.experienceYears))
  ) {
    updates.experience = Number(body.experienceYears);
  }

  if (role === 'Parent' && updates.phone === undefined && typeof body.phoneNumber === 'string' && body.phoneNumber.trim()) {
    updates.phone = body.phoneNumber.trim();
  }

  if (typeof updates.fullName === 'string' && updates.fullName.trim()) {
    updates.fullName = updates.fullName.trim();
    updates.name = updates.fullName;
  }

  return updates;
};

const sanitize = (doc) => {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj.password;
  obj.name = obj.name || obj.fullName;
  return obj;
};

const getCurrentUser = async (req, res) => {
  const canonicalRole = normalizeRole(req.user.role);
  const Model = getUserModelByRole(canonicalRole);
  if (!Model) throw new ApiError(400, 'Invalid role');

  const user = await Model.findById(req.user.id).select('-password').lean();
  if (!user) throw new ApiError(404, 'User not found');

  res.status(200).json(responseFormatter.success('User retrieved successfully', sanitize(user)));
};

const updateProfile = async (req, res) => {
  const canonicalRole = normalizeRole(req.user.role);
  const Model = getUserModelByRole(canonicalRole);
  if (!Model) throw new ApiError(400, 'Invalid role');

  const updates = pickAllowedFields(req.body, canonicalRole);
  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'No valid profile fields provided for update');
  }

  const updatedUser = await Model.findByIdAndUpdate(
    req.user.id,
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  ).select('-password');

  if (!updatedUser) throw new ApiError(404, 'User not found');

  res.status(200).json(responseFormatter.success('Profile updated successfully', sanitize(updatedUser)));
};

const updateProfileImage = async (req, res) => {
  const file = req.file;
  if (!file) throw new ApiError(400, 'No image file provided');

  const canonicalRole = normalizeRole(req.user.role);
  const Model = getUserModelByRole(canonicalRole);
  if (!Model) throw new ApiError(400, 'Invalid role');

  const user = await Model.findById(req.user.id);
  if (!user) {
    if (file.filename && cloudinary && cloudinary.uploader) {
      try { await cloudinary.uploader.destroy(file.filename); } catch (_err) { /* ignore */ }
    }
    throw new ApiError(404, 'User not found');
  }

  if (user.profileImage && cloudinary && cloudinary.uploader && typeof extractPublicId === 'function') {
    const publicId = extractPublicId(user.profileImage);
    if (publicId) {
      try { await cloudinary.uploader.destroy(publicId); } catch (_err) { /* ignore */ }
    }
  }

  user.profileImage = file.path;
  await user.save();

  res.status(200).json(
    responseFormatter.success('Profile image updated successfully', { profileImage: user.profileImage })
  );
};

const deleteAccount = async (req, res) => {
  const canonicalRole = normalizeRole(req.user.role);
  if (canonicalRole === 'Admin') {
    throw new ApiError(403, 'Admin accounts cannot be deleted via this endpoint');
  }

  const Model = getUserModelByRole(canonicalRole);
  if (!Model) throw new ApiError(400, 'Invalid role');

  const user = await Model.findById(req.user.id).select('+password');
  if (!user) throw new ApiError(404, 'User not found');

  user.status = 'Deleted';
  user.email = `${user.email}_deleted_${Date.now()}`;
  const randomSecret = crypto.randomBytes(32).toString('hex');
  const salt = await bcrypt.genSalt(12);
  user.password = await bcrypt.hash(randomSecret, salt);
  await user.save();

  await RefreshToken.deleteMany({ user: user._id, userModel: canonicalRole });

  const clearOpts = getClearCookieOptions();
  res.clearCookie('accessToken', clearOpts);
  res.clearCookie('refreshToken', clearOpts);

  res.status(200).json(responseFormatter.success('Account deleted successfully', null));
};

module.exports = {
  getCurrentUser,
  updateProfile,
  updateProfileImage,
  deleteAccount
};
