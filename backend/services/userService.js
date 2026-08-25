const Student = require('../models/Student/Student');
const Teacher = require('../models/Teacher/Teacher');
const Admin = require('../models/Admin/Admin');
const AppError = require('../utils/AppError');
const { cloudinary, extractPublicId } = require('../config/cloudinaryConfig');

const getModelByRole = (role) => {
  switch (role) {
    case 'Student': return Student;
    case 'Teacher': return Teacher;
    case 'Admin': return Admin;
    default: throw new AppError('Invalid role', 400);
  }
};

const getCurrentUser = async (userId, role) => {
  const Model = getModelByRole(role);
  
  const user = await Model.findById(userId)
    .select('-password')
    .lean();
    
  if (!user) {
    throw new AppError('User not found', 404);
  }
  
  return user;
};

const updateProfile = async (userId, role, updateData) => {
  const Model = getModelByRole(role);
  
  
  const restrictedFields = ['email', 'password', 'role', 'status', 'emailVerified', 'permissions', 'rating', 'reviewsCount', 'coursesCreated', 'learningProgress', 'enrolledCourses', 'bookmarks'];
  restrictedFields.forEach(field => delete updateData[field]);

  const updatedUser = await Model.findByIdAndUpdate(
    userId,
    { $set: updateData },
    { new: true, runValidators: true }
  ).select('-password');

  if (!updatedUser) {
    throw new AppError('User not found', 404);
  }

  return updatedUser;
};

const updateProfileImage = async (userId, role, file) => {
  if (!file) {
    throw new AppError('No image file provided', 400);
  }

  const Model = getModelByRole(role);
  const user = await Model.findById(userId);

  if (!user) {
    
    if (file.filename) await cloudinary.uploader.destroy(file.filename);
    throw new AppError('User not found', 404);
  }

  
  if (user.profileImage) {
    const publicId = extractPublicId(user.profileImage);
    if (publicId) {
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch (err) {
        console.error('Error deleting old image from cloudinary:', err);
      }
    }
  }

  user.profileImage = file.path;
  await user.save();

  return { profileImage: user.profileImage };
};

const deleteAccount = async (userId, role) => {
  const Model = getModelByRole(role);
  
  const user = await Model.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  
  
  
  
  
  if (role === 'Admin') {
    throw new AppError('Admin accounts cannot be deleted via this endpoint', 403);
  }

  user.status = 'Deleted';
  user.email = `${user.email}_deleted_${Date.now()}`; 
  user.password = 'DELETED';
  
  await user.save();

  return null;
};

module.exports = {
  getCurrentUser,
  updateProfile,
  updateProfileImage,
  deleteAccount
};
