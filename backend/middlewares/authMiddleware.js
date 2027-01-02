const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');
const roleMiddleware = require('./roleMiddleware');
const Student = require('../models/Student/Student');
const Teacher = require('../models/Teacher/Teacher');
const Admin = require('../models/Admin/Admin');
const Parent = require('../models/Parent/Parent');

const { normalizeRole } = roleMiddleware;

const CORE_ROLES = Object.freeze(['Student', 'Teacher', 'Admin']);
const ALL_ROLES = Object.freeze(['Student', 'Teacher', 'Admin', 'Parent']);
const JWT_ALGORITHM = 'HS256';
const ACCESS_TOKEN_TTL = process.env.JWT_EXPIRES_IN || '15m';
const REFRESH_TOKEN_TTL = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
const ACCESS_COOKIE_MAX_AGE = 15 * 60 * 1000;
const REFRESH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const ROLE_MODELS = {
  Student,
  Teacher,
  Admin,
  Parent,
  SuperAdmin: Admin,
  'Institute Owner': Admin
};

const getJwtSecret = () => {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim()) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production');
  }
  if (!globalThis.__EDUMENTOR_DEV_JWT_SECRET) {
    globalThis.__EDUMENTOR_DEV_JWT_SECRET = crypto.randomBytes(48).toString('hex');
  }
  return globalThis.__EDUMENTOR_DEV_JWT_SECRET;
};

const getRefreshSecret = () => {
  if (process.env.JWT_REFRESH_SECRET && process.env.JWT_REFRESH_SECRET.trim()) {
    return process.env.JWT_REFRESH_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_REFRESH_SECRET environment variable must be set in production');
  }
  return crypto
    .createHmac('sha256', getJwtSecret())
    .update('edumentor-refresh-token-key')
    .digest('hex');
};

const getUserModelByRole = (role) => {
  const canonical = normalizeRole(role);
  return ROLE_MODELS[canonical] || null;
};

const hashToken = (rawToken) =>
  crypto.createHash('sha256').update(String(rawToken)).digest('hex');

const signAccessToken = (user) => {
  const canonicalRole = normalizeRole(user.role);
  return jwt.sign(
    {
      id: (user._id || user.id).toString(),
      role: canonicalRole,
      type: 'access',
      jti: crypto.randomUUID()
    },
    getJwtSecret(),
    { algorithm: JWT_ALGORITHM, expiresIn: ACCESS_TOKEN_TTL }
  );
};

const signRefreshToken = (user) => {
  const canonicalRole = normalizeRole(user.role);
  return jwt.sign(
    {
      id: (user._id || user.id).toString(),
      role: canonicalRole,
      type: 'refresh',
      jti: crypto.randomUUID()
    },
    getRefreshSecret(),
    { algorithm: JWT_ALGORITHM, expiresIn: REFRESH_TOKEN_TTL }
  );
};

const verifyAccessToken = (token) => {
  const decoded = jwt.verify(token, getJwtSecret(), { algorithms: [JWT_ALGORITHM] });
  if (decoded.type && decoded.type !== 'access') {
    throw new ApiError(401, 'Invalid token type');
  }
  return decoded;
};

const verifyRefreshToken = (token) => {
  const decoded = jwt.verify(token, getRefreshSecret(), { algorithms: [JWT_ALGORITHM] });
  if (decoded.type !== 'refresh') {
    throw new ApiError(401, 'Invalid refresh token type');
  }
  return decoded;
};

const baseCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  const isTest = process.env.NODE_ENV === 'test';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : isTest ? 'strict' : 'lax',
    path: '/'
  };
};

const getAccessCookieOptions = () => ({
  ...baseCookieOptions(),
  maxAge: ACCESS_COOKIE_MAX_AGE
});

const getRefreshCookieOptions = () => ({
  ...baseCookieOptions(),
  maxAge: REFRESH_COOKIE_MAX_AGE
});

const getClearCookieOptions = () => baseCookieOptions();

const extractBearerToken = (req) => {
  const authHeader = req.headers && req.headers.authorization;
  if (typeof authHeader === 'string') {
    const parts = authHeader.trim().split(/\s+/);
    if (parts.length === 2 && parts[0].toLowerCase() === 'bearer' && parts[1]) {
      return parts[1];
    }
  }
  if (req.cookies && req.cookies.accessToken) {
    return req.cookies.accessToken;
  }
  return null;
};

const authMiddleware = async (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return next(new ApiError(401, 'Not authorized, no token provided'));
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    const message = error.name === 'TokenExpiredError'
      ? 'Not authorized, token expired'
      : 'Not authorized, token failed';
    return next(new ApiError(401, message));
  }

  const userId = decoded.id || decoded._id;
  const canonicalRole = normalizeRole(decoded.role);
  const Model = ROLE_MODELS[canonicalRole];

  if (!userId || !mongoose.Types.ObjectId.isValid(userId) || !Model) {
    return next(new ApiError(401, 'Not authorized, invalid token payload'));
  }

  try {
    if (mongoose.connection.readyState !== 1) {
      return next(new ApiError(503, 'Authentication service temporarily unavailable'));
    }

    const user = await Model.findById(userId).select('-password').lean();
    if (!user) {
      return next(new ApiError(401, 'Not authorized, account no longer exists'));
    }

    if (user.status !== 'Active') {
      return next(new ApiError(403, `Account is ${user.status}`));
    }

    req.user = {
      id: user._id.toString(),
      _id: user._id,
      role: user.role || canonicalRole,
      email: user.email,
      fullName: user.fullName,
      name: user.name || user.fullName,
      status: user.status
    };

    return next();
  } catch (error) {
    return next(error);
  }
};

authMiddleware.verifyToken = authMiddleware;
authMiddleware.protect = authMiddleware;
authMiddleware.authorize = roleMiddleware;
authMiddleware.restrictTo = roleMiddleware;
authMiddleware.normalizeRole = normalizeRole;
authMiddleware.CORE_ROLES = CORE_ROLES;
authMiddleware.ALL_ROLES = ALL_ROLES;
authMiddleware.getUserModelByRole = getUserModelByRole;
authMiddleware.signAccessToken = signAccessToken;
authMiddleware.signRefreshToken = signRefreshToken;
authMiddleware.verifyAccessToken = verifyAccessToken;
authMiddleware.verifyRefreshToken = verifyRefreshToken;
authMiddleware.hashToken = hashToken;
authMiddleware.getAccessCookieOptions = getAccessCookieOptions;
authMiddleware.getRefreshCookieOptions = getRefreshCookieOptions;
authMiddleware.getClearCookieOptions = getClearCookieOptions;
const parseCookieHeader = (cookieHeader, name) => {
  if (typeof cookieHeader !== 'string' || !cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      const value = pair.slice(idx + 1).trim();
      try {
        return decodeURIComponent(value);
      } catch (_err) {
        return value;
      }
    }
  }
  return null;
};

const extractSocketToken = (socket) => {
  const handshake = socket && socket.handshake;
  if (handshake && handshake.auth && handshake.auth.token) {
    return handshake.auth.token;
  }
  const cookieHeader = handshake && handshake.headers && handshake.headers.cookie;
  return parseCookieHeader(cookieHeader, 'accessToken');
};

const authenticateSocketUser = async (socket) => {
  const token = extractSocketToken(socket);
  if (!token) {
    throw new Error('Authentication error');
  }

  const decoded = verifyAccessToken(token);
  const userId = decoded.id || decoded._id || decoded.userId;
  const canonicalRole = normalizeRole(decoded.role);
  const Model = ROLE_MODELS[canonicalRole];

  if (!userId || !mongoose.Types.ObjectId.isValid(userId) || !Model) {
    throw new Error('Authentication error');
  }

  if (mongoose.connection.readyState === 1) {
    const user = await Model.findById(userId).select('role status').lean();
    if (!user || user.status !== 'Active') {
      throw new Error('Authentication error');
    }
  }

  return {
    ...decoded,
    id: String(userId),
    role: String(canonicalRole || decoded.role || '').toLowerCase()
  };
};

authMiddleware.extractSocketToken = extractSocketToken;
authMiddleware.authenticateSocketUser = authenticateSocketUser;
authMiddleware.getJwtSecret = getJwtSecret;
authMiddleware.getRefreshSecret = getRefreshSecret;

module.exports = authMiddleware;
