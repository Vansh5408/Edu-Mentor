const { check } = require('express-validator');

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,128}$/;
const PASSWORD_MESSAGE =
  'Password must be 8-128 characters and include uppercase, lowercase, number, and special character';

const ALLOWED_LOGIN_ROLES = new Set(['student', 'teacher', 'admin', 'parent']);

const isAllowedRole = (value) => {
  if (typeof value !== 'string') return false;
  return ALLOWED_LOGIN_ROLES.has(value.trim().toLowerCase());
};

const registerValidator = [
  check('fullName', 'Full Name is required').notEmpty().trim().isLength({ max: 120 }),
  check('email', 'Please include a valid email').isEmail().trim().toLowerCase(),
  check('password', PASSWORD_MESSAGE).matches(PASSWORD_REGEX),
  check('phoneNumber').optional().trim().isLength({ max: 20 }),
  check('phone').optional().trim().isLength({ max: 20 }),
  check('class').optional().isIn(['6', '7', '8', '9', '10', '11', '12']),
  check('schoolName').optional().trim().isLength({ max: 200 }),
  check('qualification').optional().trim().isLength({ max: 200 }),
  check('experience').optional().isFloat({ min: 0, max: 80 }),
  check('experienceYears').optional().isFloat({ min: 0, max: 80 }),
  check('bio').optional().trim().isLength({ max: 1000 })
];

const genericRegisterValidator = [
  ...registerValidator,
  check('role')
    .optional()
    .isString()
    .trim()
];

const loginValidator = [
  check('email', 'Please include a valid email').isEmail().trim().toLowerCase(),
  check('password', 'Password is required').isString().notEmpty(),
  check('role', 'Role must be Student, Teacher, Admin, or Parent')
    .optional()
    .custom(isAllowedRole)
];

const forgotPasswordValidator = [
  check('email', 'Please include a valid email').isEmail().trim().toLowerCase(),
  check('role', 'Role must be Student, Teacher, Admin, or Parent')
    .optional()
    .custom(isAllowedRole)
];

const resetPasswordValidator = [
  check('token', 'Token is required').isString().notEmpty(),
  check('newPassword', PASSWORD_MESSAGE).matches(PASSWORD_REGEX)
];

const changePasswordValidator = [
  check('oldPassword', 'Old password is required').isString().notEmpty(),
  check('newPassword', PASSWORD_MESSAGE).matches(PASSWORD_REGEX)
];

module.exports = {
  registerValidator,
  genericRegisterValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  changePasswordValidator
};
