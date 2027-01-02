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
  getJwtSecret,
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
const VERIFY_OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const RESEND_WINDOW_MS = 60 * 60 * 1000;
const MAX_RESENDS_PER_WINDOW = 5;
const MAX_OTP_ATTEMPTS = 5;
const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;
const OTP_RE = /^\d{6}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PRIVILEGED_ROLES = new Set(['Admin', 'SuperAdmin', 'Institute Owner']);
const SELF_REGISTER_ROLES = new Set(['Student', 'Teacher', 'Parent']);

const generateOtp = () => crypto.randomInt(100000, 1000000).toString();

const hashOtp = (otp, userId) =>
  crypto
    .createHmac('sha256', getJwtSecret())
    .update(`${String(userId)}:${String(otp)}`)
    .digest('hex');

const safeHashEquals = (expectedHex, actualHex) => {
  if (typeof expectedHex !== 'string' || typeof actualHex !== 'string') return false;
  const a = Buffer.from(expectedHex, 'hex');
  const b = Buffer.from(actualHex, 'hex');
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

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
  payload.emailVerified = false;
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

  const rawVerifyToken = crypto.randomBytes(32).toString('hex');
  const rawOtp = generateOtp();
  const now = new Date();
  const verificationDoc = await EmailVerificationToken.create({
    token: hashToken(rawVerifyToken),
    otpHash: hashOtp(rawOtp, user._id),
    otpExpiresAt: new Date(now.getTime() + VERIFY_OTP_TTL_MS),
    attempts: 0,
    lastSentAt: now,
    resendCount: 0,
    resendWindowStart: now,
    user: user._id,
    userModel: canonicalRole,
    expiresAt: new Date(now.getTime() + VERIFY_TOKEN_TTL_MS)
  });

  let emailVerificationSent = false;
  if (env !== 'test') {
    try {
      const delivery = await emailService.sendVerificationEmail(
        user.email,
        rawVerifyToken,
        canonicalRole,
        { otp: rawOtp, retries: 2, timeoutMs: 10000 }
      );
      emailVerificationSent = Boolean(delivery && delivery.sent);
      if (!emailVerificationSent) {
        throw new ApiError(502, 'Verification email could not be delivered.');
      }
    } catch (err) {
      // Roll back newly created unverified account & token so retries are never blocked by 409
      await Promise.allSettled([
        EmailVerificationToken.findByIdAndDelete(verificationDoc._id),
        Model.findByIdAndDelete(user._id)
      ]);
      throw err;
    }
  }

  return {
    user: sanitizeUser(user),
    emailVerificationSent,
    emailVerificationRequired: true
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
    throw new ApiError(403, 'Please verify your email before signing in.');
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
      const resetDoc = await PasswordResetToken.create({
        token: hashToken(rawToken),
        user: user._id,
        userModel: entry.role,
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS)
      });

      if (process.env.NODE_ENV !== 'test') {
        try {
          await emailService.sendPasswordResetEmail(user.email, rawToken, entry.role, {
            retries: 2,
            timeoutMs: 10000
          });
        } catch (err) {
          await PasswordResetToken.findByIdAndDelete(resetDoc._id);
          throw err;
        }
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
  const body = getBody(req);
  const rawToken = (req.query && req.query.token) || body.token;
  const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const rawOtp = body.otp !== undefined && body.otp !== null ? String(body.otp).trim() : '';
  const now = new Date();

  let targetUserId = null;
  let targetUserModel = null;

  if (rawToken) {
    if (typeof rawToken !== 'string' || rawToken.length < 16) {
      throw new ApiError(400, 'Invalid or expired verification token');
    }

    const verifyTokenDoc = await EmailVerificationToken.findOne({
      token: hashToken(rawToken)
    });

    if (!verifyTokenDoc) {
      throw new ApiError(400, 'Invalid or expired verification token');
    }

    if (verifyTokenDoc.expiresAt <= now) {
      await EmailVerificationToken.findByIdAndDelete(verifyTokenDoc._id);
      throw new ApiError(400, 'Verification link has expired. Please request a new verification email.');
    }

    targetUserId = verifyTokenDoc.user;
    targetUserModel = verifyTokenDoc.userModel;
  } else if (rawEmail || rawOtp) {
    if (!EMAIL_RE.test(rawEmail)) {
      throw new ApiError(400, 'Please enter a valid email address');
    }
    if (!OTP_RE.test(rawOtp)) {
      throw new ApiError(400, 'Please enter a valid 6-digit verification code');
    }

    const targetRoles = body.role
      ? [{ role: normalizeRole(body.role), Model: getUserModelByRole(body.role) }].filter((e) => e.Model)
      : ROLE_MODEL_LIST.filter((e) => SELF_REGISTER_ROLES.has(e.role));

    if (targetRoles.length === 0) {
      throw new ApiError(400, 'Invalid role');
    }

    const matches = [];
    for (const entry of targetRoles) {
      const found = await entry.Model.findOne({ email: rawEmail }).select('_id email emailVerified status').lean();
      if (found) matches.push({ user: found, role: entry.role });
    }

    if (matches.length > 1) {
      throw new ApiError(400, 'Multiple accounts found for this email. Please specify your role.');
    }
    if (matches.length === 0) {
      throw new ApiError(400, 'Invalid or expired verification code');
    }

    const matched = matches[0];
    if (matched.user.emailVerified) {
      throw new ApiError(409, 'Email is already verified. Please sign in.');
    }

    const tokenDoc = await EmailVerificationToken.findOne({
      user: matched.user._id,
      userModel: matched.role
    }).select('+otpHash');

    if (!tokenDoc || !tokenDoc.otpHash) {
      throw new ApiError(400, 'Verification code not found or expired. Please request a new verification email.');
    }

    if (!tokenDoc.otpExpiresAt || tokenDoc.otpExpiresAt <= now) {
      throw new ApiError(400, 'Verification code has expired. Please request a new verification email.');
    }

    if ((tokenDoc.attempts || 0) >= MAX_OTP_ATTEMPTS) {
      await EmailVerificationToken.findByIdAndDelete(tokenDoc._id);
      throw new ApiError(429, 'Too many invalid verification attempts. Please request a new verification email.');
    }

    const expectedHash = hashOtp(rawOtp, matched.user._id);
    if (!safeHashEquals(expectedHash, tokenDoc.otpHash)) {
      const updatedDoc = await EmailVerificationToken.findByIdAndUpdate(
        tokenDoc._id,
        { $inc: { attempts: 1 } },
        { returnDocument: 'after' }
      );
      if (updatedDoc && updatedDoc.attempts >= MAX_OTP_ATTEMPTS) {
        await EmailVerificationToken.findByIdAndDelete(tokenDoc._id);
        throw new ApiError(429, 'Too many invalid verification attempts. Please request a new verification email.');
      }
      throw new ApiError(400, 'Invalid verification code.');
    }

    targetUserId = matched.user._id;
    targetUserModel = matched.role;
  } else {
    throw new ApiError(400, 'Verification token or email with 6-digit OTP is required');
  }

  const Model = getUserModelByRole(targetUserModel);
  if (!Model) {
    await EmailVerificationToken.deleteMany({ user: targetUserId, userModel: targetUserModel });
    throw new ApiError(400, 'Invalid verification token');
  }

  const updated = await Model.findOneAndUpdate(
    { _id: targetUserId, emailVerified: false },
    { emailVerified: true },
    { returnDocument: 'after' }
  );

  if (!updated) {
    await EmailVerificationToken.deleteMany({ user: targetUserId, userModel: targetUserModel });
    const existing = await Model.findById(targetUserId).select('emailVerified').lean();
    if (existing && existing.emailVerified) {
      throw new ApiError(409, 'Email is already verified. Please sign in.');
    }
    throw new ApiError(404, 'User not found');
  }

  await EmailVerificationToken.deleteMany({
    user: targetUserId,
    userModel: targetUserModel
  });

  // Send welcome email ONLY after successful verification (never during registration)
  let welcomeEmailSent = false;
  let welcomeEmailError = null;
  if (process.env.NODE_ENV !== 'test') {
    try {
      const delivery = await emailService.sendWelcomeEmail(
        updated.email,
        updated.fullName || updated.name,
        { retries: 1, timeoutMs: 10000 }
      );
      welcomeEmailSent = Boolean(delivery && delivery.sent);
    } catch (err) {
      welcomeEmailError = err.message || 'Welcome email could not be delivered.';
      logger.error(`Verification succeeded but welcome email failed for user ${updated._id}: ${err.message}`);
    }
  }

  const message = welcomeEmailError
    ? 'Email verified successfully. You can now sign in, though we could not deliver the welcome email.'
    : 'Email verified successfully. You can now sign in.';

  return formatResponse(res, 200, true, message, {
    emailVerified: true,
    welcomeEmailSent,
    ...(welcomeEmailError ? { welcomeEmailWarning: welcomeEmailError } : {})
  });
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
  if (!EMAIL_RE.test(email)) {
    throw new ApiError(400, 'A valid email is required');
  }

  const targetRoles = role
    ? [{ role: normalizeRole(role), Model: getUserModelByRole(role) }].filter((e) => e.Model && SELF_REGISTER_ROLES.has(e.role))
    : ROLE_MODEL_LIST.filter((e) => SELF_REGISTER_ROLES.has(e.role));

  if (targetRoles.length === 0) {
    throw new ApiError(400, 'Invalid role');
  }

  const matches = [];
  for (const entry of targetRoles) {
    const found = await entry.Model.findOne({ email }).select('_id email status emailVerified').lean();
    if (found) matches.push({ user: found, role: entry.role });
  }

  if (matches.length > 1) {
    throw new ApiError(400, 'Multiple accounts found for this email. Please specify your role.');
  }

  if (matches.length === 0 || matches[0].user.status !== 'Active') {
    return formatResponse(
      res,
      200,
      true,
      'If an unverified account exists with that email, a verification link has been sent.',
      { emailVerificationSent: false }
    );
  }

  const { user, role: userRole } = matches[0];
  if (user.emailVerified) {
    throw new ApiError(409, 'This email is already verified. Please sign in.');
  }

  const now = new Date();
  const previousDoc = await EmailVerificationToken.findOne({
    user: user._id,
    userModel: userRole
  }).lean();

  let resendCount = 1;
  let resendWindowStart = now;

  if (previousDoc) {
    const lastSentMs = previousDoc.lastSentAt ? new Date(previousDoc.lastSentAt).getTime() : 0;
    if (process.env.NODE_ENV !== 'test' && lastSentMs && now.getTime() - lastSentMs < RESEND_COOLDOWN_MS) {
      const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - (now.getTime() - lastSentMs)) / 1000);
      throw new ApiError(429, `Please wait ${waitSeconds} seconds before requesting another verification email.`);
    }

    const windowStartMs = previousDoc.resendWindowStart
      ? new Date(previousDoc.resendWindowStart).getTime()
      : 0;
    if (windowStartMs && now.getTime() - windowStartMs < RESEND_WINDOW_MS) {
      const nextCount = (previousDoc.resendCount || 0) + 1;
      if (nextCount > MAX_RESENDS_PER_WINDOW) {
        throw new ApiError(429, 'Too many verification email requests for this account. Please try again in an hour.');
      }
      resendCount = nextCount;
      resendWindowStart = previousDoc.resendWindowStart;
    }
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const rawOtp = generateOtp();

  await EmailVerificationToken.deleteMany({ user: user._id, userModel: userRole });
  const newTokenDoc = await EmailVerificationToken.create({
    token: hashToken(rawToken),
    otpHash: hashOtp(rawOtp, user._id),
    otpExpiresAt: new Date(now.getTime() + VERIFY_OTP_TTL_MS),
    attempts: 0,
    lastSentAt: now,
    resendCount,
    resendWindowStart,
    user: user._id,
    userModel: userRole,
    expiresAt: new Date(now.getTime() + VERIFY_TOKEN_TTL_MS)
  });

  let emailVerificationSent = false;
  if (process.env.NODE_ENV !== 'test') {
    try {
      const delivery = await emailService.sendVerificationEmail(
        user.email,
        rawToken,
        userRole,
        { otp: rawOtp, retries: 2, timeoutMs: 10000 }
      );
      emailVerificationSent = Boolean(delivery && delivery.sent);
      if (!emailVerificationSent) {
        throw new ApiError(502, 'Verification email could not be delivered.');
      }
    } catch (err) {
      // Restore previous token (if any) without penalizing the user's cooldown
      await EmailVerificationToken.findByIdAndDelete(newTokenDoc._id);
      if (previousDoc) {
        const restoreData = { ...previousDoc };
        delete restoreData._id;
        await EmailVerificationToken.create(restoreData).catch(() => {});
      }
      throw err;
    }
  }

  return formatResponse(
    res,
    200,
    true,
    emailVerificationSent
      ? 'Verification email sent! Please check your inbox and spam folder.'
      : 'Verification token refreshed.',
    { emailVerificationSent }
  );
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
