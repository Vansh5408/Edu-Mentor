const formatResponse = require('../utils/responseFormatter');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Server Error';
  let data = err.data ?? null;

  if (err.name === 'CastError') {
    const handled = new ApiError(404, 'Resource not found');
    statusCode = handled.statusCode;
    message = handled.message;
  } else if (err.code === 11000) {
    const fields = err.keyValue ? Object.keys(err.keyValue).join(', ') : '';
    const handled = new ApiError(
      409,
      fields ? `Duplicate value entered for: ${fields}` : 'Duplicate field value entered'
    );
    statusCode = handled.statusCode;
    message = handled.message;
  } else if (err.name === 'ValidationError' && err.errors) {
    const combined = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
    const handled = new ApiError(400, combined || 'Validation failed');
    statusCode = handled.statusCode;
    message = handled.message;
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.message || 'File upload error';
  } else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload';
  }

  const safeUrl = (req.originalUrl || req.url || '').replace(/([?&](?:token|otp)=)[^&]+/gi, '$1[REDACTED]');

  if (statusCode >= 500) {
    logger.error(`${req.method} ${safeUrl} -> ${statusCode}: ${message}`, {
      name: err.name,
      stack: err.stack,
    });
    if (process.env.NODE_ENV === 'production' && !err.isOperational) {
      message = 'Internal server error';
    }
  } else if (process.env.NODE_ENV !== 'test') {
    logger.warn(`${req.method} ${safeUrl} -> ${statusCode}: ${message}`);
  }

  return formatResponse(res, statusCode, false, message, data);
};

module.exports = errorHandler;
