const { body } = require('express-validator');
const validateRequest = require('../middlewares/validationMiddleware');

const updateProfileValidation = [
  body('fullName').optional().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 120 }),
  body('phoneNumber').optional().trim().isLength({ max: 20 }),
  body('phone').optional().trim().isLength({ max: 20 }),
  body('address').optional().trim().isLength({ max: 300 }),

  body('dateOfBirth').optional().isISO8601().withMessage('Invalid date format'),
  body('gender').optional().isIn(['Male', 'Female', 'Other', 'Prefer not to say']),
  body('schoolName').optional().trim().isLength({ max: 200 }),
  body('class').optional().isIn(['6', '7', '8', '9', '10', '11', '12']),
  body('subjects').optional().isArray().withMessage('Subjects must be an array'),
  body('subjects.*').optional().isString().trim().isLength({ max: 80 }),

  body('qualification').optional().trim().isLength({ max: 200 }),
  body('experience').optional().isFloat({ min: 0, max: 80 }).withMessage('Experience must be a valid number'),
  body('bio').optional().isLength({ max: 1000 }).withMessage('Bio cannot exceed 1000 characters'),

  validateRequest
];

module.exports = {
  updateProfileValidation
};
