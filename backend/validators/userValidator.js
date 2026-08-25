const { body } = require('express-validator');
const validateRequest = require('../middlewares/validationMiddleware');

const updateProfileValidation = [
  body('fullName').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('phoneNumber').optional().trim(),
  
  
  body('dateOfBirth').optional().isISO8601().withMessage('Invalid date format'),
  body('gender').optional().isIn(['Male', 'Female', 'Other', 'Prefer not to say']),
  body('schoolName').optional().trim(),
  body('class').optional().isIn(['6', '7', '8', '9', '10', '11', '12']),
  body('subjects').optional().isArray().withMessage('Subjects must be an array'),

  
  body('qualification').optional().trim(),
  body('experience').optional().isNumeric().withMessage('Experience must be a number'),
  body('bio').optional().isLength({ max: 1000 }).withMessage('Bio cannot exceed 1000 characters'),

  validateRequest
];

module.exports = {
  updateProfileValidation
};
