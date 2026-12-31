const jwt = require('jsonwebtoken');

const JWT_ALGORITHM = 'HS256';

const generateToken = (payload, secret, expiresIn) => {
  return jwt.sign(payload, secret, { expiresIn, algorithm: JWT_ALGORITHM });
};

const verifyToken = (token, secret) => {
  return jwt.verify(token, secret, { algorithms: [JWT_ALGORITHM] });
};

module.exports = {
  generateToken,
  verifyToken,
};
