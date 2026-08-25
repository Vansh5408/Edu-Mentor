const { check } = require('express-validator');

const registerValidator = [
  check('fullName', 'Full Name is required').notEmpty().trim(),
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('password', 'Password must be at least 8 characters, include one uppercase, one lowercase, one number, and one special character')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
];

const loginValidator = [
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('password', 'Password is required').exists(),
  check('role', 'Role is required').isIn(['Student', 'Teacher', 'Admin', 'Parent'])
];

const forgotPasswordValidator = [
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('role', 'Role is required').isIn(['Student', 'Teacher', 'Admin', 'Parent'])
];

const resetPasswordValidator = [
  check('token', 'Token is required').notEmpty(),
  check('newPassword', 'Password must be at least 8 characters, include one uppercase, one lowercase, one number, and one special character')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
];

const changePasswordValidator = [
  check('oldPassword', 'Old password is required').notEmpty(),
  check('newPassword', 'Password must be at least 8 characters, include one uppercase, one lowercase, one number, and one special character')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
];

module.exports = {
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  changePasswordValidator
};
