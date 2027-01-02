const Student = require('../models/Student/Student');
const Teacher = require('../models/Teacher/Teacher');
const Admin = require('../models/Admin/Admin');
const Course = require('../models/Course/Course');
const AuditLog = require('../models/Admin/AuditLog');
const Notification = require('../models/Admin/Notification');
const AppError = require('../utils/AppError');


const getPlatformStats = async () => {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalStudents,
    totalTeachers,
    totalCourses,
    publishedCourses,
    draftCourses,
    dauStudents,
    dauTeachers,
    mauStudents,
    mauTeachers
  ] = await Promise.all([
    Student.countDocuments({ status: { $ne: 'Deleted' } }),
    Teacher.countDocuments({ status: { $ne: 'Deleted' } }),
    Course.countDocuments(),
    Course.countDocuments({ status: 'Published' }),
    Course.countDocuments({ status: 'Draft' }),
    Student.countDocuments({ lastLogin: { $gte: oneDayAgo } }),
    Teacher.countDocuments({ lastLogin: { $gte: oneDayAgo } }),
    Student.countDocuments({ lastLogin: { $gte: thirtyDaysAgo } }),
    Teacher.countDocuments({ lastLogin: { $gte: thirtyDaysAgo } })
  ]);

  return {
    totalStudents,
    totalTeachers,
    totalCourses,
    publishedCourses,
    draftCourses,
    dailyActiveUsers: dauStudents + dauTeachers,
    monthlyActiveUsers: mauStudents + mauTeachers
  };
};


const getUsers = async (roleFilter) => {
  const normalizedRole = roleFilter ? String(roleFilter).trim().toLowerCase() : '';
  let users = [];
  
  if (!normalizedRole || normalizedRole === 'student') {
    const students = await Student.find({}).select('-password').sort({ createdAt: -1 }).lean();
    users = [...users, ...students.map(s => ({ ...s, role: 'Student' }))];
  }
  
  if (!normalizedRole || normalizedRole === 'teacher') {
    const teachers = await Teacher.find({}).select('-password').sort({ createdAt: -1 }).lean();
    users = [...users, ...teachers.map(t => ({ ...t, role: 'Teacher' }))];
  }

  if (!normalizedRole || normalizedRole === 'admin') {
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
  
  const actionType = newStatus === 'Suspended'
    ? 'User Suspended'
    : newStatus === 'Active'
      ? 'User Activated'
      : 'User Updated';

  await AuditLog.create({
    adminId,
    actionType,
    resourceId: user._id.toString(),
    resourceModel: userModel,
    details: `Status changed to ${newStatus}`
  });

  return user;
};


const getPendingCourses = async () => {
  return await Course.find({ status: 'Pending' }).populate('teacherRef', 'fullName name email');
};

const approveCourse = async (adminId, courseId) => {
  const course = await Course.findByIdAndUpdate(
    courseId,
    { status: 'Published', published: true, isPublished: true },
    { returnDocument: 'after' }
  );
  if (!course) throw new AppError('Course not found', 404);
  
  await AuditLog.create({
    adminId,
    actionType: 'Course Approved',
    resourceId: course._id.toString(),
    resourceModel: 'Course',
    details: `Course "${course.title}" approved for publishing.`
  });
  
  return course;
};


const getAuditLogs = async () => {
  return await AuditLog.find().populate('adminId', 'fullName name email').sort({ createdAt: -1 }).limit(100);
};

module.exports = {
  getPlatformStats,
  getUsers,
  updateUserStatus,
  getPendingCourses,
  approveCourse,
  getAuditLogs
};
