const { verifyToken } = require('../utils/jwtHelper');
const ApiError = require('../utils/ApiError');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

const authMiddleware = (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new ApiError(401, 'Not authorized, no token provided'));
  }

  try {
    const decoded = verifyToken(token, JWT_SECRET);
    req.user = decoded; 
    next();
  } catch (error) {
    return next(new ApiError(401, 'Not authorized, token failed'));
  }
};

const roleMiddleware = require('./roleMiddleware');

authMiddleware.verifyToken = authMiddleware;
authMiddleware.protect = authMiddleware;
authMiddleware.authorize = roleMiddleware;
authMiddleware.restrictTo = roleMiddleware;
module.exports = authMiddleware;
