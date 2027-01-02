const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const RefreshToken = require('../../models/Tokens/RefreshToken');
const PasswordResetToken = require('../../models/Tokens/PasswordResetToken');
const EmailVerificationToken = require('../../models/Tokens/EmailVerificationToken');
const Student = require('../../models/Student/Student');
const Teacher = require('../../models/Teacher/Teacher');
const Admin = require('../../models/Admin/Admin');
const Parent = require('../../models/Parent/Parent');
const emailService = require('../../services/emailService');
const asyncWrapper = require('../../utils/asyncWrapper');
const formatResponse = require('../../utils/responseFormatter');
const ApiError = require('../../utils/ApiError');
const logger = require('../../utils/logger');
const {
  normalizeRole,
  getUserModelByRole,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  getAccessCookieOptions,
  getRefreshCookieOptions,
  getClearCookieOptions
} = require('../../middlewares/authMiddleware');
const {
  recordLoginAttempt,
  clearFailedAttempts
} = require('../../middlewares/lockoutMiddleware');

const SALT_ROUNDS = 12;
const BCRYPT_HASH_RE = /^\$2[aby]\$\d{2}\$.{53}$/;
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;
const PRIVILEGED_ROLES = new Set(['Admin', 'SuperAdmin', 'Institute Owner']);
const SELF_REGISTER_ROLES = new Set(['Student', 'Teacher', 'Parent']);

const ROLE_MODEL_LIST = [
  { role: 'Student', Model: Student },
  { role: 'Teacher', Model: Teacher },
  { role: 'Admin', Model: Admin },
  { role: 'Parent', Model: Parent }
];

const sanitizeUser = (user) => {
  if (!user) return null;
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete obj.password;
  return {
    _id: obj._id,
    id: obj._id ? obj._id.toString() : undefined,
    name: obj.name || obj.fullName,
    fullName: obj.fullName || obj.name,
    email: obj.email,
    role: obj.role,
    status: obj.status,
    emailVerified: obj.emailVerified,
    profileImage: obj.profileImage,
    phoneNumber: obj.phoneNumber,
    phone: obj.phone,
    class: obj.class,
    schoolName: obj.schoolName,
    subjects: obj.subjects,
    qualification: obj.qualification,
    experience: obj.experience,
    bio: obj.bio,
    lastLogin: obj.lastLogin,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt
  };
};

const pickRegistrationFields = (body, role) => {
  const payload = {
    fullName: typeof body.fullName === 'string' ? body.fullName.trim() : '',
    email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : '',
    password: body.password,
    role
  };

  payload.name = payload.fullName;

  if (role === 'Student') {
    if (body.phoneNumber) payload.phoneNumber = String(body.phoneNumber).trim();
    if (body.schoolName) payload.schoolName = String(body.schoolName).trim();
    if (body.class) payload.class = String(body.class).trim();
    if (Array.isArray(body.subjects)) {
      payload.subjects = body.subjects.map((s) => String(s).trim()).filter(Boolean);
    }
    if (body.dateOfBirth) payload.dateOfBirth = body.dateOfBirth;
    if (body.gender) payload.gender = body.gender;
  } else if (role === 'Teacher') {
    if (body.phoneNumber) payload.phoneNumber = String(body.phoneNumber).trim();
    if (body.qualification) payload.qualification = String(body.qualification).trim();
    const exp = body.experience !== undefined ? body.experience : body.experienceYears;
    if (exp !== undefined && exp !== '' && Number.isFinite(Number(exp))) {
      payload.experience = Number(exp);
    }
    if (body.bio) payload.bio = String(body.bio).trim();
    if (Array.isArray(body.subjects)) {
      payload.subjects = body.subjects.map((s) => String(s).trim()).filter(Boolean);
    }
  } else if (role === 'Parent') {
    if (body.phone || body.phoneNumber) payload.phone = String(body.phone || body.phoneNumber).trim();
    if (body.address) payload.address = String(body.address).trim();
  }

  return payload;
};

const getBody = (req) => (req.body && typeof req.body === 'object' ? req.body : {});

const performRegistration = async (body, role) => {
  const safeBody = body && typeof body === 'object' ? body : {};
  const canonicalRole = normalizeRole(role);
  if (PRIVILEGED_ROLES.has(canonicalRole)) {
    throw new ApiError(403, 'Admin self-registration is forbidden');
  }
  if (!SELF_REGISTER_ROLES.has(canonicalRole)) {
    throw new ApiError(400, 'Invalid registration role. Allowed roles: Student, Teacher, Parent');
  }

  const Model = getUserModelByRole(canonicalRole);
  const payload = pickRegistrationFields(safeBody, canonicalRole);

  if (!payload.fullName || !payload.email || !payload.password) {
    throw new ApiError(400, 'Full name, email, and password are required');
  }

  const existingUser = await Model.findOne({ email: payload.email }).lean();
  if (existingUser) {
    throw new ApiError(409, 'Email already in use');
  }

  // Ensure Parent password is also hashed with bcryptjs (12 rounds)
  if (canonicalRole === 'Parent' && !BCRYPT_HASH_RE.test(payload.password)) {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    payload.password = await bcrypt.hash(payload.password, salt);
  }

  const env = process.env.NODE_ENV;
  const autoVerifyInProd = env === 'production' && process.env.AUTO_VERIFY_EMAIL === 'true';
  payload.emailVerified = env === 'development' || autoVerifyInProd;
  payload.status = 'Active';

  let user;
  try {
    user = await Model.create(payload);
  } catch (err) {
    if (err && err.code === 11000) {
      throw new ApiError(409, 'Email already in use');
    }
    throw err;
  }

  let emailVerificationSent = false;
  if (!user.emailVerified) {
    const rawVerifyToken = crypto.randomBytes(32).toString('hex');
    await EmailVerificationToken.create({
      token: hashToken(rawVerifyToken),
      user: user._id,
      userModel: canonicalRole,
      expiresAt: new Date(Date.now() + VERIFY_TOKEN_TTL_MS)
    });

    if (env === 'test') {
      emailVerificationSent = false;
    } else if (!emailService.isConfigured()) {
      logger.error(
        `Registration created unverified ${canonicalRole} (${user.email}) while email service is not configured. Set BREVO_API_KEY + EMAIL_FROM (or AUTO_VERIFY_EMAIL=true) to avoid locking out users.`
      );
    } else {
      try {
        emailVerificationSent = Boolean(
          await emailService.sendVerificationEmail(user.email, rawVerifyToken, canonicalRole, {
            retries: 1,
            timeoutMs: 6000
          })
        );
      } catch (err) {
        logger.error(`Failed to send verification email to ${user.email}: ${err.message}`);
      }
      // Welcome email is non-critical — send asynchronously without blocking registration
      emailService
        .sendWelcomeEmail(user.email, user.fullName || user.name)
        .catch((err) => logger.warn(`Failed to send welcome email to ${user.email}: ${err.message}`));
    }
  } else if (env !== 'test' && emailService.isConfigured()) {
    emailService
      .sendWelcomeEmail(user.email, user.fullName || user.name)
      .catch((err) => logger.warn(`Failed to send welcome email to ${user.email}: ${err.message}`));
  }

  return {
    user: sanitizeUser(user),
    emailVerificationSent,
    emailVerificationRequired: !user.emailVerified
  };
};

const register = asyncWrapper(async (req, res) => {
  const body = getBody(req);
  const requestedRole = body.role ? normalizeRole(body.role) : 'Student';
  if (PRIVILEGED_ROLES.has(requestedRole)) {
    throw new ApiError(403, 'Admin self-registration is forbidden');
  }
  const result = await performRegistration(body, requestedRole);
  const msg = result.emailVerificationRequired
    ? `${requestedRole} registered successfully. Please verify email.`
    : `${requestedRole} registered successfully.`;
  return formatResponse(res, 201, true, msg, {
    userId: result.user._id,
    user: result.user,
    emailVerificationSent: result.emailVerificationSent,
    emailVerificationRequired: result.emailVerificationRequired
  });
});

const registerStudent = asyncWrapper(async (req, res) => {
  const result = await performRegistration(getBody(req), 'Student');
  const msg = result.emailVerificationRequired
    ? 'Student registered successfully. Please verify email.'
    : 'Student registered successfully.';
  return formatResponse(res, 201, true, msg, {
    userId: result.user._id,
    user: result.user,
    emailVerificationSent: result.emailVerificationSent,
    emailVerificationRequired: result.emailVerificationRequired
  });
});

const registerTeacher = asyncWrapper(async (req, res) => {
  const result = await performRegistration(getBody(req), 'Teacher');
  const msg = result.emailVerificationRequired
    ? 'Teacher registered successfully. Please verify email.'
    : 'Teacher registered successfully.';
  return formatResponse(res, 201, true, msg, {
    userId: result.user._id,
    user: result.user,
    emailVerificationSent: result.emailVerificationSent,
    emailVerificationRequired: result.emailVerificationRequired
  });
});

const registerParent = asyncWrapper(async (req, res) => {
  const result = await performRegistration(getBody(req), 'Parent');
  const msg = result.emailVerificationRequired
    ? 'Parent registered successfully. Please verify email.'
    : 'Parent registered successfully.';
  return formatResponse(res, 201, true, msg, {
    userId: result.user._id,
    user: result.user,
    emailVerificationSent: result.emailVerificationSent,
    emailVerificationRequired: result.emailVerificationRequired
  });
});

const registerAdmin = asyncWrapper(async () => {
  throw new ApiError(403, 'Admin self-registration is forbidden');
});

const findUserForLogin = async (email, role) => {
  if (role) {
    const canonicalRole = normalizeRole(role);
    const Model = getUserModelByRole(canonicalRole);
    if (!Model) throw new ApiError(400, 'Invalid role');
    const user = await Model.findOne({ email }).select('+password');
    return { user, Model, role: canonicalRole };
  }

  const matches = [];
  for (const entry of ROLE_MODEL_LIST) {
    const found = await entry.Model.findOne({ email }).select('+password');
    if (found) matches.push({ user: found, Model: entry.Model, role: entry.role });
  }

  if (matches.length > 1) {
    throw new ApiError(400, 'Multiple accounts found for this email. Please specify your role.');
  }
  return matches[0] || { user: null, Model: null, role: null };
};

const login = asyncWrapper(async (req, res) => {
  const body = getBody(req);
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const { password, role } = body;
  const ip = req.ip;
  const userAgent = req.headers['user-agent'];

  const { user, Model } = await findUserForLogin(email, role);
  if (!user) {
    await recordLoginAttempt(email, ip, userAgent, false, 'User not found');
    throw new ApiError(401, 'Invalid credentials');
  }

  const isMatch = typeof user.comparePassword === 'function'
    ? await user.comparePassword(password)
    : await bcrypt.compare(password, user.password);

  if (!isMatch) {
    await recordLoginAttempt(email, ip, userAgent, false, 'Invalid password');
    throw new ApiError(401, 'Invalid credentials');
  }

  if (!user.emailVerified) {
    await recordLoginAttempt(email, ip, userAgent, false, 'Email not verified');
    const msg =
      process.env.NODE_ENV === 'production' && !emailService.isConfigured()
        ? 'Please verify your email first. Email delivery is currently unavailable — please contact support.'
        : 'Please verify your email first';
    throw new ApiError(403, msg);
  }

  if (user.status !== 'Active') {
    await recordLoginAttempt(email, ip, userAgent, false, `Account status: ${user.status}`);
    throw new ApiError(403, `Account is ${user.status}`);
  }

  await clearFailedAttempts(email);
  await recordLoginAttempt(email, ip, userAgent, true);
  await Model.findByIdAndUpdate(user._id, { lastLogin: new Date() });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  await RefreshToken.create({
    token: hashToken(refreshToken),
    user: user._id,
    userModel: user.role,
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS)
  });

  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());
  res.cookie('accessToken', accessToken, getAccessCookieOptions());

  return formatResponse(res, 200, true, 'Login successful', {
    user: sanitizeUser(user),
    accessToken
  });
});

const logout = asyncWrapper(async (req, res) => {
  const rawToken = (req.cookies && req.cookies.refreshToken) || (req.body && req.body.refreshToken);
  if (rawToken) {
    await RefreshToken.findOneAndDelete({ token: hashToken(rawToken) });
  }
  const clearOpts = getClearCookieOptions();
  res.clearCookie('refreshToken', clearOpts);
  res.clearCookie('accessToken', clearOpts);
  return formatResponse(res, 200, true, 'Logged out successfully');
});

const refresh = asyncWrapper(async (req, res) => {
  const rawRefreshToken = (req.cookies && req.cookies.refreshToken) || (req.body && req.body.refreshToken);
  if (!rawRefreshToken) {
    throw new ApiError(401, 'No refresh token provided');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(rawRefreshToken);
  } catch (_err) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const hashed = hashToken(rawRefreshToken);
  const tokenDoc = await RefreshToken.findOne({
    token: hashed,
    expiresAt: { $gt: new Date() }
  });

  if (!tokenDoc) {
    throw new ApiError(401, 'Refresh token not found or invalidated');
  }

  await RefreshToken.findByIdAndDelete(tokenDoc._id);

  const canonicalRole = normalizeRole(decoded.role);
  const Model = getUserModelByRole(canonicalRole);
  if (!Model) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const user = await Model.findById(decoded.id).select('-password').lean();
  if (!user || user.status !== 'Active') {
    throw new ApiError(401, 'Account is no longer active');
  }

  const newAccessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user);

  await RefreshToken.create({
    token: hashToken(newRefreshToken),
    user: user._id,
    userModel: canonicalRole,
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS)
  });

  res.cookie('refreshToken', newRefreshToken, getRefreshCookieOptions());
  res.cookie('accessToken', newAccessToken, getAccessCookieOptions());

  return formatResponse(res, 200, true, 'Token refreshed', { accessToken: newAccessToken });
});

const forgotPassword = asyncWrapper(async (req, res) => {
  const body = getBody(req);
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const { role } = body;
  const genericMessage = 'If an account exists with that email, a password reset link has been sent.';

  const targetRoles = role
    ? [{ role: normalizeRole(role), Model: getUserModelByRole(role) }].filter((e) => e.Model)
    : ROLE_MODEL_LIST;

  for (const entry of targetRoles) {
    const user = await entry.Model.findOne({ email }).lean();
    if (user && user.status === 'Active') {
      const rawToken = crypto.randomBytes(32).toString('hex');
      await PasswordResetToken.deleteMany({ user: user._id, userModel: entry.role });
      await PasswordResetToken.create({
        token: hashToken(rawToken),
        user: user._id,
        userModel: entry.role,
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS)
      });

      if (process.env.NODE_ENV !== 'test' && emailService.isConfigured()) {
        emailService
          .sendPasswordResetEmail(user.email, rawToken, entry.role, { retries: 1, timeoutMs: 6000 })
          .catch((err) => logger.error(`Failed to send password reset email to ${user.email}: ${err.message}`));
      }
      break;
    }
  }

  return formatResponse(res, 200, true, genericMessage);
});

const resetPassword = asyncWrapper(async (req, res) => {
  const { token, newPassword } = getBody(req);
  const hashed = hashToken(token);

  const resetTokenDoc = await PasswordResetToken.findOne({
    token: hashed,
    expiresAt: { $gt: new Date() }
  });

  if (!resetTokenDoc) {
    throw new ApiError(400, 'Invalid or expired token');
  }

  const Model = getUserModelByRole(resetTokenDoc.userModel);
  if (!Model) {
    await PasswordResetToken.findByIdAndDelete(resetTokenDoc._id);
    throw new ApiError(400, 'Invalid reset token');
  }

  const user = await Model.findById(resetTokenDoc.user).select('+password');
  if (!user) {
    await PasswordResetToken.findByIdAndDelete(resetTokenDoc._id);
    throw new ApiError(404, 'User not found');
  }

  if (resetTokenDoc.userModel === 'Parent') {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    user.password = await bcrypt.hash(newPassword, salt);
  } else {
    user.password = newPassword;
  }
  await user.save();

  await PasswordResetToken.deleteMany({ user: user._id, userModel: resetTokenDoc.userModel });
  await RefreshToken.deleteMany({ user: user._id, userModel: resetTokenDoc.userModel });

  return formatResponse(res, 200, true, 'Password reset successfully');
});

const changePassword = asyncWrapper(async (req, res) => {
  const { oldPassword, newPassword } = getBody(req);
  const canonicalRole = normalizeRole(req.user.role);
  const Model = getUserModelByRole(canonicalRole);
  if (!Model) throw new ApiError(400, 'Invalid role');

  const user = await Model.findById(req.user.id).select('+password');
  if (!user) throw new ApiError(404, 'User not found');

  const isMatch = typeof user.comparePassword === 'function'
    ? await user.comparePassword(oldPassword)
    : await bcrypt.compare(oldPassword, user.password);

  if (!isMatch) throw new ApiError(400, 'Incorrect old password');

  if (canonicalRole === 'Parent') {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    user.password = await bcrypt.hash(newPassword, salt);
  } else {
    user.password = newPassword;
  }
  await user.save();

  await RefreshToken.deleteMany({ user: user._id, userModel: canonicalRole });

  const clearOpts = getClearCookieOptions();
  res.clearCookie('refreshToken', clearOpts);
  res.clearCookie('accessToken', clearOpts);

  return formatResponse(res, 200, true, 'Password changed successfully');
});

const verifyEmail = asyncWrapper(async (req, res) => {
  const rawToken = (req.query && req.query.token) || (req.body && req.body.token);
  if (!rawToken || typeof rawToken !== 'string') {
    throw new ApiError(400, 'Verification token is required');
  }

  const verifyTokenDoc = await EmailVerificationToken.findOne({
    token: hashToken(rawToken),
    expiresAt: { $gt: new Date() }
  });

  if (!verifyTokenDoc) {
    throw new ApiError(400, 'Invalid or expired token');
  }

  const Model = getUserModelByRole(verifyTokenDoc.userModel);
  if (!Model) {
    await EmailVerificationToken.findByIdAndDelete(verifyTokenDoc._id);
    throw new ApiError(400, 'Invalid verification token');
  }

  const updated = await Model.findByIdAndUpdate(
    verifyTokenDoc.user,
    { emailVerified: true },
    { returnDocument: 'after' }
  );
  if (!updated) {
    await EmailVerificationToken.findByIdAndDelete(verifyTokenDoc._id);
    throw new ApiError(404, 'User not found');
  }

  await EmailVerificationToken.deleteMany({
    user: verifyTokenDoc.user,
    userModel: verifyTokenDoc.userModel
  });

  return formatResponse(res, 200, true, 'Email verified successfully');
});

const getMe = asyncWrapper(async (req, res) => {
  const canonicalRole = normalizeRole(req.user.role);
  const Model = getUserModelByRole(canonicalRole);
  if (!Model) throw new ApiError(400, 'Invalid role');

  const user = await Model.findById(req.user.id).select('-password').lean();
  if (!user) throw new ApiError(404, 'User not found');

  return formatResponse(res, 200, true, 'Profile fetched', { user: sanitizeUser(user) });
});

const resendVerification = asyncWrapper(async (req, res) => {
  const body = getBody(req);
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const { role } = body;
  if (!email) {
    throw new ApiError(400, 'Email is required');
  }

  if (process.env.NODE_ENV !== 'test' && !emailService.isConfigured()) {
    throw new ApiError(503, 'Email verification service is currently unavailable. Please contact support.');
  }

  const genericMessage = 'If an unverified account exists with that email, a verification link has been sent.';
  const targetRoles = role
    ? [{ role: normalizeRole(role), Model: getUserModelByRole(role) }].filter((e) => e.Model)
    : ROLE_MODEL_LIST.filter((e) => SELF_REGISTER_ROLES.has(e.role));

  let emailVerificationSent = false;
  for (const entry of targetRoles) {
    const user = await entry.Model.findOne({ email }).lean();
    if (user && user.status === 'Active' && !user.emailVerified) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      await EmailVerificationToken.deleteMany({ user: user._id, userModel: entry.role });
      await EmailVerificationToken.create({
        token: hashToken(rawToken),
        user: user._id,
        userModel: entry.role,
        expiresAt: new Date(Date.now() + VERIFY_TOKEN_TTL_MS)
      });

      if (process.env.NODE_ENV !== 'test') {
        try {
          emailVerificationSent = Boolean(
            await emailService.sendVerificationEmail(user.email, rawToken, entry.role, {
              retries: 1,
              timeoutMs: 6000
            })
          );
        } catch (err) {
          logger.error(`Failed to resend verification email to ${user.email}: ${err.message}`);
        }
      }
      break;
    }
  }

  return formatResponse(res, 200, true, genericMessage, { emailVerificationSent });
});

module.exports = {
  register,
  registerStudent,
  registerTeacher,
  registerParent,
  registerAdmin,
  login,
  logout,
  refresh,
  forgotPassword,
  resetPassword,
  changePassword,
  verifyEmail,
  resendVerification,
  getMe
};
