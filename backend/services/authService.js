const studentRepository = require('../repositories/Students/studentRepository');
const teacherRepository = require('../repositories/Teachers/teacherRepository');
const adminRepository = require('../repositories/Admins/adminRepository');
const parentRepository = require('../repositories/Parents/parentRepository');
const RefreshToken = require('../models/Tokens/RefreshToken');
const PasswordResetToken = require('../models/Tokens/PasswordResetToken');
const EmailVerificationToken = require('../models/Tokens/EmailVerificationToken');
const { hashPassword, comparePassword } = require('../utils/passwordHelper');
const { generateToken, verifyToken } = require('../utils/jwtHelper');
const emailService = require('./emailService');
const crypto = require('crypto');
const ApiError = require('../utils/ApiError');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'superrefreshsecret';

class AuthService {
  _getRepository(role) {
    if (role === 'Student') return studentRepository;
    if (role === 'Teacher') return teacherRepository;
    if (role === 'Admin') return adminRepository;
    if (role === 'Parent') return parentRepository;
    throw new ApiError(400, 'Invalid role');
  }

  async register(data, role) {
    const repo = this._getRepository(role);
    const existingUser = await repo.findByEmail(data.email);
    if (existingUser) {
      throw new ApiError(400, 'Email already in use');
    }

    const hashedPassword = await hashPassword(data.password);
    
    // In development mode, auto-verify the email so developers can log in immediately
    const isDev = process.env.NODE_ENV === 'development';
    const user = await repo.create({ 
      ...data, 
      password: hashedPassword, 
      role,
      emailVerified: isDev
    });

    
    const token = crypto.randomBytes(32).toString('hex');
    await EmailVerificationToken.create({
      token,
      user: user._id,
      userModel: role,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) 
    });

    try {
      await emailService.sendVerificationEmail(user.email, token, role);
      await emailService.sendWelcomeEmail(user.email, user.fullName || user.name);
    } catch (err) {
      console.error(`Failed to send registration emails to ${user.email}:`, err.message);
    }
    return user;
  }

  async login(email, password, role) {
    const repo = this._getRepository(role);
    const user = await repo.findByEmail(email);
    if (!user) {
      throw new ApiError(401, 'Invalid credentials');
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid credentials');
    }

    if (!user.emailVerified) {
      throw new ApiError(403, 'Please verify your email first');
    }

    if (user.status !== 'Active') {
      throw new ApiError(403, `Account is ${user.status}`);
    }

    
    await repo.updateById(user._id, { lastLogin: new Date() });

    const accessToken = generateToken({ id: user._id, role: user.role }, JWT_SECRET, '15m');
    const refreshToken = generateToken({ id: user._id, role: user.role }, JWT_REFRESH_SECRET, '7d');

    
    await RefreshToken.create({
      token: refreshToken,
      user: user._id,
      userModel: user.role,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    return { user, accessToken, refreshToken };
  }

  async logout(refreshToken) {
    await RefreshToken.findOneAndDelete({ token: refreshToken });
  }

  async refreshTokens(oldRefreshToken) {
    try {
      const decoded = verifyToken(oldRefreshToken, JWT_REFRESH_SECRET);
      const tokenDoc = await RefreshToken.findOne({ token: oldRefreshToken });
      if (!tokenDoc) {
        throw new ApiError(401, 'Refresh token not found or invalidated');
      }

      await RefreshToken.findByIdAndDelete(tokenDoc._id);

      const accessToken = generateToken({ id: decoded.id, role: decoded.role }, JWT_SECRET, '15m');
      const newRefreshToken = generateToken({ id: decoded.id, role: decoded.role }, JWT_REFRESH_SECRET, '7d');

      await RefreshToken.create({
        token: newRefreshToken,
        user: decoded.id,
        userModel: decoded.role,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      });

      return { accessToken, refreshToken: newRefreshToken };
    } catch (error) {
      throw new ApiError(401, 'Invalid refresh token');
    }
  }

  async forgotPassword(email, role) {
    const repo = this._getRepository(role);
    const user = await repo.findByEmail(email);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const token = crypto.randomBytes(32).toString('hex');
    await PasswordResetToken.create({
      token,
      user: user._id,
      userModel: role,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000) 
    });

    await emailService.sendPasswordResetEmail(user.email, token, role);
  }

  async resetPassword(token, newPassword) {
    const resetToken = await PasswordResetToken.findOne({ token }).populate('user');
    if (!resetToken) {
      throw new ApiError(400, 'Invalid or expired token');
    }

    const hashedPassword = await hashPassword(newPassword);
    const repo = this._getRepository(resetToken.userModel);
    await repo.updateById(resetToken.user._id, { password: hashedPassword });

    await PasswordResetToken.findByIdAndDelete(resetToken._id);
  }

  async changePassword(userId, role, oldPassword, newPassword) {
    const repo = this._getRepository(role);
    const user = await repo.findById(userId);
    if (!user) throw new ApiError(404, 'User not found');

    const isMatch = await comparePassword(oldPassword, user.password);
    if (!isMatch) throw new ApiError(400, 'Incorrect old password');

    const hashedPassword = await hashPassword(newPassword);
    await repo.updateById(userId, { password: hashedPassword });
  }

  async verifyEmail(token) {
    const verifyToken = await EmailVerificationToken.findOne({ token }).populate('user');
    if (!verifyToken) {
      throw new ApiError(400, 'Invalid or expired token');
    }

    const repo = this._getRepository(verifyToken.userModel);
    await repo.updateById(verifyToken.user._id, { emailVerified: true });

    await EmailVerificationToken.findByIdAndDelete(verifyToken._id);
  }

  async getMe(userId, role) {
    const repo = this._getRepository(role);
    const user = await repo.findById(userId);
    user.password = undefined;
    return user;
  }
}

module.exports = new AuthService();
