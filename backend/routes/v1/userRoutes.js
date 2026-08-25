const express = require('express');
const router = express.Router();
const userController = require('../../controllers/userController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const uploadMiddleware = require('../../middlewares/uploadMiddleware');
const { updateProfileValidation } = require('../../validators/userValidator');


router.use(verifyToken);


router.get('/me', asyncWrapper(userController.getCurrentUser));


router.put(
  '/profile', 
  updateProfileValidation, 
  asyncWrapper(userController.updateProfile)
);


router.put(
  '/profile-image', 
  uploadMiddleware.single('profileImage'), 
  asyncWrapper(userController.updateProfileImage)
);


router.delete('/account', asyncWrapper(userController.deleteAccount));

module.exports = router;
