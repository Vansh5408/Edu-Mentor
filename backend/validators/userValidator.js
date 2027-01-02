const { body } = require('express-validator');
const validateRequest = require('../middlewares/validationMiddleware');

const updateProfileValidation = [
  body('fullName').optional().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 120 }),
  body('phoneNumber').optional({ values: 'falsy' }).trim().isLength({ max: 20 }),
  body('phone').optional({ values: 'falsy' }).trim().isLength({ max: 20 }),
  body('address').optional({ values: 'falsy' }).trim().isLength({ max: 300 }),

  body('dateOfBirth').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid date format'),
  body('gender').optional({ values: 'falsy' }).isIn(['Male', 'Female', 'Other', 'Prefer not to say']),
  body('schoolName').optional({ values: 'falsy' }).trim().isLength({ max: 200 }),
  body('class').optional({ values: 'falsy' }).isIn(['6', '7', '8', '9', '10', '11', '12']),
  body('subjects').optional().isArray().withMessage('Subjects must be an array'),
  body('subjects.*').optional().isString().trim().isLength({ max: 80 }),

  body('qualification').optional({ values: 'falsy' }).trim().isLength({ max: 200 }),
  body('experience').optional({ values: 'falsy' }).isFloat({ min: 0, max: 80 }).withMessage('Experience must be a valid number'),
  body('experienceYears').optional({ values: 'falsy' }).isFloat({ min: 0, max: 80 }).withMessage('Experience must be a valid number'),
  body('bio').optional({ values: 'falsy' }).trim().isLength({ max: 1000 }).withMessage('Bio cannot exceed 1000 characters'),

  validateRequest
];

module.exports = {
  updateProfileValidation
};
