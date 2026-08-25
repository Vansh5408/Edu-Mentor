const Student = require('../models/Student/Student');
const Teacher = require('../models/Teacher/Teacher');
const Admin = require('../models/Admin/Admin');
const Course = require('../models/Course/Course');
const AuditLog = require('../models/Admin/AuditLog');
const Notification = require('../models/Admin/Notification');
const AppError = require('../utils/AppError');


const getPlatformStats = async () => {
  const [totalStudents, totalTeachers, totalCourses, publishedCourses, draftCourses] = await Promise.all([
    Student.countDocuments(),
    Teacher.countDocuments(),
    Course.countDocuments(),
    Course.countDocuments({ status: 'Published' }),
    Course.countDocuments({ status: 'Draft' })
  ]);

  return {
    totalStudents,
    totalTeachers,
    totalCourses,
    publishedCourses,
    draftCourses,
    dailyActiveUsers: 1450, 
    monthlyActiveUsers: 45000 
  };
};


const getUsers = async (roleFilter) => {
  let users = [];
  
  if (!roleFilter || roleFilter === 'Student') {
    const students = await Student.find({}).select('-password').sort({ createdAt: -1 }).lean();
    users = [...users, ...students.map(s => ({ ...s, role: 'Student' }))];
  }
  
  if (!roleFilter || roleFilter === 'Teacher') {
    const teachers = await Teacher.find({}).select('-password').sort({ createdAt: -1 }).lean();
    users = [...users, ...teachers.map(t => ({ ...t, role: 'Teacher' }))];
  }

  if (!roleFilter || roleFilter === 'Admin') {
    const admins = await Admin.find({}).select('-password').sort({ createdAt: -1 }).lean();
    users = [...users, ...admins.map(a => ({ ...a, role: 'Admin' }))];
  }

  return users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

const updateUserStatus = async (adminId, userId, newStatus) => {
  let user = await Student.findById(userId);
  let userModel = 'Student';
  
  if (!user) {
    user = await Teacher.findById(userId);
    userModel = 'Teacher';
  }
  
  if (!user) {
    user = await Admin.findById(userId);
    userModel = 'Admin';
  }

  if (!user) throw new AppError('User not found', 404);
  
  user.status = newStatus;
  await user.save();
  
  await AuditLog.create({
    adminId,
    actionType: newStatus === 'Suspended' ? 'User Suspended' : 'User Updated',
    resourceId: user._id,
    resourceModel: userModel,
    details: `Status changed to ${newStatus}`
  });

  return user;
};


const getPendingCourses = async () => {
  return await Course.find({ status: 'Pending' }).populate('createdBy', 'name email');
};

const approveCourse = async (adminId, courseId) => {
  const course = await Course.findByIdAndUpdate(courseId, { status: 'Published' }, { new: true });
  if (!course) throw new AppError('Course not found', 404);
  
  await AuditLog.create({
    adminId,
    actionType: 'Course Approved',
    resourceId: course._id,
    resourceModel: 'Course',
    details: `Course "${course.title}" approved for publishing.`
  });
  
  return course;
};


const getAuditLogs = async () => {
  return await AuditLog.find().populate('adminId', 'name email').sort({ createdAt: -1 }).limit(100);
};

module.exports = {
  getPlatformStats,
  getUsers,
  updateUserStatus,
  getPendingCourses,
  approveCourse,
  getAuditLogs
};
