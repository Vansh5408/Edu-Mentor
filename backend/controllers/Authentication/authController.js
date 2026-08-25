const authService = require('../../services/authService');
const asyncWrapper = require('../../utils/asyncWrapper');
const formatResponse = require('../../utils/responseFormatter');
const ApiError = require('../../utils/ApiError');

const registerStudent = asyncWrapper(async (req, res) => {
  const user = await authService.register(req.body, 'Student');
  return formatResponse(res, 201, true, 'Student registered successfully. Please verify email.', { userId: user._id });
});

const registerTeacher = asyncWrapper(async (req, res) => {
  const user = await authService.register(req.body, 'Teacher');
  return formatResponse(res, 201, true, 'Teacher registered successfully. Please verify email.', { userId: user._id });
});

const registerParent = asyncWrapper(async (req, res) => {
  const user = await authService.register(req.body, 'Parent');
  return formatResponse(res, 201, true, 'Parent registered successfully. Please verify email.', { userId: user._id });
});

const login = asyncWrapper(async (req, res) => {
  const { email, password, role } = req.body;
  if (!role) throw new ApiError(400, 'Role is required for login');
  
  const { user, accessToken, refreshToken } = await authService.login(email, password, role);

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 
  });

  const userData = {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    profileImage: user.profileImage
  };

  return formatResponse(res, 200, true, 'Login successful', { user: userData, accessToken });
});

const logout = asyncWrapper(async (req, res) => {
  const { refreshToken } = req.cookies;
  if (refreshToken) {
    await authService.logout(refreshToken);
    res.clearCookie('refreshToken');
  }
  return formatResponse(res, 200, true, 'Logged out successfully');
});

const refresh = asyncWrapper(async (req, res) => {
  const { refreshToken } = req.cookies;
  if (!refreshToken) throw new ApiError(401, 'No refresh token provided');

  const tokens = await authService.refreshTokens(refreshToken);
  
  res.cookie('refreshToken', tokens.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  return formatResponse(res, 200, true, 'Token refreshed', { accessToken: tokens.accessToken });
});

const forgotPassword = asyncWrapper(async (req, res) => {
  const { email, role } = req.body;
  await authService.forgotPassword(email, role);
  return formatResponse(res, 200, true, 'Password reset email sent');
});

const resetPassword = asyncWrapper(async (req, res) => {
  const { token, newPassword } = req.body;
  await authService.resetPassword(token, newPassword);
  return formatResponse(res, 200, true, 'Password reset successfully');
});

const changePassword = asyncWrapper(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  await authService.changePassword(req.user.id, req.user.role, oldPassword, newPassword);
  return formatResponse(res, 200, true, 'Password changed successfully');
});

const verifyEmail = asyncWrapper(async (req, res) => {
  const { token } = req.query;
  await authService.verifyEmail(token);
  return formatResponse(res, 200, true, 'Email verified successfully');
});

const getMe = asyncWrapper(async (req, res) => {
  const user = await authService.getMe(req.user.id, req.user.role);
  return formatResponse(res, 200, true, 'Profile fetched', { user });
});

module.exports = {
  registerStudent,
  registerTeacher,
  registerParent,
  login,
  logout,
  refresh,
  forgotPassword,
  resetPassword,
  changePassword,
  verifyEmail,
  getMe
};
