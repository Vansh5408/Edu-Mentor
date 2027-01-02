const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const authController = require('../../controllers/Authentication/authController');
const {
  registerValidator,
  genericRegisterValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  changePasswordValidator
} = require('../../validators/Authentication/authValidator');
const validateRequest = require('../../middlewares/validationMiddleware');
const authMiddleware = require('../../middlewares/authMiddleware');
const { checkAccountLockout } = require('../../middlewares/lockoutMiddleware');

const isTest = process.env.NODE_ENV === 'test';

const resendVerificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skip: () => isTest,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many verification email requests. Please try again after 15 minutes.'
    });
  }
});

const verifyEmailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  skip: () => isTest,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many verification attempts. Please try again after 15 minutes.'
    });
  }
});

router.post('/register', genericRegisterValidator, validateRequest, authController.register);
router.post('/register/student', registerValidator, validateRequest, authController.registerStudent);
router.post('/register/teacher', registerValidator, validateRequest, authController.registerTeacher);
router.post('/register/parent', registerValidator, validateRequest, authController.registerParent);
router.post('/register/admin', authController.registerAdmin);

router.post('/login', checkAccountLockout, loginValidator, validateRequest, authController.login);
router.post('/logout', authController.logout);
router.post('/refresh', authController.refresh);

router.post('/forgot-password', forgotPasswordValidator, validateRequest, authController.forgotPassword);
router.post('/reset-password', resetPasswordValidator, validateRequest, authController.resetPassword);
router.post('/change-password', authMiddleware, changePasswordValidator, validateRequest, authController.changePassword);

router.get('/verify-email', verifyEmailLimiter, authController.verifyEmail);
router.post('/verify-email', verifyEmailLimiter, authController.verifyEmail);
router.post('/resend-verification', resendVerificationLimiter, forgotPasswordValidator, validateRequest, authController.resendVerification);
router.get('/me', authMiddleware, authController.getMe);

module.exports = router;
