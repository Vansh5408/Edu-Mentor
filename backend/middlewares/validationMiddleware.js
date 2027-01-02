const { validationResult } = require('express-validator');
const formatResponse = require('../utils/responseFormatter');

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorList = errors.array();
    const firstMsg = errorList[0] && errorList[0].msg;
    return formatResponse(res, 400, false, firstMsg || 'Validation failed', errorList);
  }
  next();
};

module.exports = validateRequest;
