const express = require('express');
const router = express.Router();
const authController = require('../../controllers/Authentication/authController');
const { 
  registerValidator, 
  loginValidator, 
  forgotPasswordValidator, 
  resetPasswordValidator, 
  changePasswordValidator 
} = require('../../validators/Authentication/authValidator');
const validateRequest = require('../../middlewares/validationMiddleware');
const authMiddleware = require('../../middlewares/authMiddleware');

router.post('/register/student', registerValidator, validateRequest, authController.registerStudent);
router.post('/register/teacher', registerValidator, validateRequest, authController.registerTeacher);
router.post('/register/parent', registerValidator, validateRequest, authController.registerParent);
router.post('/login', loginValidator, validateRequest, authController.login);
router.post('/logout', authController.logout);
router.post('/refresh', authController.refresh);
router.post('/forgot-password', forgotPasswordValidator, validateRequest, authController.forgotPassword);
router.post('/reset-password', resetPasswordValidator, validateRequest, authController.resetPassword);
router.post('/change-password', authMiddleware, changePasswordValidator, validateRequest, authController.changePassword);
router.get('/verify-email', authController.verifyEmail);
router.get('/me', authMiddleware, authController.getMe);

module.exports = router;
