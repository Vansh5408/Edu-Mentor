const userService = require('../services/userService');
const responseFormatter = require('../utils/responseFormatter');

const getCurrentUser = async (req, res) => {
  const { id, role } = req.user;
  
  const user = await userService.getCurrentUser(id, role);
  
  res.status(200).json(
    responseFormatter.success('User retrieved successfully', user)
  );
};

const updateProfile = async (req, res) => {
  const { id, role } = req.user;
  const updateData = req.body;
  
  const updatedUser = await userService.updateProfile(id, role, updateData);
  
  res.status(200).json(
    responseFormatter.success('Profile updated successfully', updatedUser)
  );
};

const updateProfileImage = async (req, res) => {
  const { id, role } = req.user;
  const file = req.file;
  
  const result = await userService.updateProfileImage(id, role, file);
  
  res.status(200).json(
    responseFormatter.success('Profile image updated successfully', result)
  );
};

const deleteAccount = async (req, res) => {
  const { id, role } = req.user;
  
  await userService.deleteAccount(id, role);
  
  
  res.cookie('accessToken', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });
  
  res.cookie('refreshToken', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });

  res.status(200).json(
    responseFormatter.success('Account deleted successfully', null)
  );
};

module.exports = {
  getCurrentUser,
  updateProfile,
  updateProfileImage,
  deleteAccount
};
