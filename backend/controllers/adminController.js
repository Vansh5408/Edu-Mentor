const mongoose = require('mongoose');
const Student = require('../models/Student/Student');
const Teacher = require('../models/Teacher/Teacher');
const Admin = require('../models/Admin/Admin');
const Parent = require('../models/Parent/Parent');
const Course = require('../models/Course/Course');
const AuditLog = require('../models/Admin/AuditLog');
const RefreshToken = require('../models/Tokens/RefreshToken');
const responseFormatter = require('../utils/responseFormatter');
const ApiError = require('../utils/ApiError');
const { normalizeRole, getUserModelByRole, ALL_ROLES } = require('../middlewares/authMiddleware');

const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (_err) {
    return null;
  }
};

const Question = safeRequire('../models/Quiz/Question');
const Quiz = safeRequire('../models/Quiz/Quiz');
const QuizAttempt = safeRequire('../models/Quiz/QuizAttempt');

const ROLE_MODELS = [
  { role: 'Student', Model: Student },
  { role: 'Teacher', Model: Teacher },
  { role: 'Admin', Model: Admin },
  { role: 'Parent', Model: Parent }
];

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const sanitizeUser = (doc, role) => {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj.password;
  obj.role = role || obj.role;
  obj.name = obj.name || obj.fullName;
  obj.fullName = obj.fullName || obj.name;
  return obj;
};

const findUserAcrossCollections = async (userId, includePassword = false) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, 'Invalid user ID');
  }

  for (const entry of ROLE_MODELS) {
    const query = entry.Model.findById(userId);
    if (includePassword) query.select('+password');
    const user = await query;
    if (user) {
      return { user, role: entry.role, Model: entry.Model };
    }
  }
  return null;
};

const getDashboardStats = async (_req, res) => {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalStudents,
    totalTeachers,
    totalAdmins,
    totalParents,
    totalCourses,
    publishedCourses,
    draftCourses,
    archivedCourses,
    activeStudents,
    activeTeachers,
    suspendedStudents,
    suspendedTeachers,
    dauStudents,
    dauTeachers,
    mauStudents,
    mauTeachers,
    totalQuestions,
    totalQuizzes,
    totalAttempts
  ] = await Promise.all([
    Student.countDocuments({ status: { $ne: 'Deleted' } }),
    Teacher.countDocuments({ status: { $ne: 'Deleted' } }),
    Admin.countDocuments(),
    Parent.countDocuments({ status: { $ne: 'Deleted' } }),
    Course.countDocuments(),
    Course.countDocuments({ status: 'Published' }),
    Course.countDocuments({ status: 'Draft' }),
    Course.countDocuments({ status: 'Archived' }),
    Student.countDocuments({ status: 'Active' }),
    Teacher.countDocuments({ status: 'Active' }),
    Student.countDocuments({ status: 'Suspended' }),
    Teacher.countDocuments({ status: 'Suspended' }),
    Student.countDocuments({ lastLogin: { $gte: oneDayAgo } }),
    Teacher.countDocuments({ lastLogin: { $gte: oneDayAgo } }),
    Student.countDocuments({ lastLogin: { $gte: thirtyDaysAgo } }),
    Teacher.countDocuments({ lastLogin: { $gte: thirtyDaysAgo } }),
    Question ? Question.countDocuments() : Promise.resolve(0),
    Quiz ? Quiz.countDocuments() : Promise.resolve(0),
    QuizAttempt ? QuizAttempt.countDocuments() : Promise.resolve(0)
  ]);

  const stats = {
    totalStudents,
    totalTeachers,
    totalAdmins,
    totalParents,
    totalUsers: totalStudents + totalTeachers + totalAdmins + totalParents,
    activeUsers: activeStudents + activeTeachers + totalAdmins,
    suspendedUsers: suspendedStudents + suspendedTeachers,
    totalCourses,
    publishedCourses,
    draftCourses,
    archivedCourses,
    totalQuestions,
    totalQuizzes,
    totalAttempts,
    dailyActiveUsers: dauStudents + dauTeachers,
    monthlyActiveUsers: mauStudents + mauTeachers
  };

  res.status(200).json(responseFormatter.success('Platform stats fetched', stats));
};

const getUsers = async (req, res) => {
  const rawRole = req.query && req.query.role ? normalizeRole(req.query.role) : '';
  const statusFilter = req.query && typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const search = req.query && typeof req.query.search === 'string' ? req.query.search.trim() : '';

  if (rawRole && !ALL_ROLES.includes(rawRole)) {
    throw new ApiError(400, `Invalid role filter. Allowed roles: ${ALL_ROLES.join(', ')}`);
  }

  const filter = {};
  if (statusFilter && ['Active', 'Suspended', 'Deleted'].includes(statusFilter)) {
    filter.status = statusFilter;
  }
  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ fullName: safeRegex }, { name: safeRegex }, { email: safeRegex }];
  }

  const targets = rawRole ? ROLE_MODELS.filter((e) => e.role === rawRole) : ROLE_MODELS;
  const results = await Promise.all(
    targets.map(async ({ role, Model }) => {
      const docs = await Model.find(filter).select('-password').sort({ createdAt: -1 }).lean();
      return docs.map((doc) => sanitizeUser(doc, role));
    })
  );

  const users = results
    .flat()
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  res.status(200).json(responseFormatter.success('Users fetched', users));
};

const updateUserStatus = async (req, res) => {
  const requestedStatus = req.body && req.body.status;
  const allowedStatuses = ['Active', 'Suspended'];
  if (!allowedStatuses.includes(requestedStatus)) {
    throw new ApiError(400, 'Status must be Active or Suspended');
  }

  if (req.params.id === req.user.id && requestedStatus === 'Suspended') {
    throw new ApiError(400, 'Admins cannot suspend their own account');
  }

  const found = await findUserAcrossCollections(req.params.id, false);
  if (!found) throw new ApiError(404, 'User not found');

  found.user.status = requestedStatus;
  await found.user.save();

  if (requestedStatus === 'Suspended') {
    await RefreshToken.deleteMany({ user: found.user._id, userModel: found.role });
  }

  await AuditLog.create({
    adminId: req.user.id,
    actionType: requestedStatus === 'Suspended' ? 'User Suspended' : 'User Activated',
    resourceId: found.user._id.toString(),
    resourceModel: found.role,
    details: `Status changed to ${requestedStatus}`
  });

  res.status(200).json(
    responseFormatter.success(
      `User ${requestedStatus === 'Suspended' ? 'suspended' : 'activated'}`,
      sanitizeUser(found.user, found.role)
    )
  );
};

const suspendUser = async (req, res) => {
  req.body = { ...(req.body || {}), status: 'Suspended' };
  return updateUserStatus(req, res);
};

const activateUser = async (req, res) => {
  req.body = { ...(req.body || {}), status: 'Active' };
  return updateUserStatus(req, res);
};

const updateUserRole = async (req, res) => {
  const targetRole = normalizeRole(req.body && req.body.role);
  if (!ALL_ROLES.includes(targetRole)) {
    throw new ApiError(400, `Invalid target role. Allowed roles: ${ALL_ROLES.join(', ')}`);
  }

  if (req.params.id === req.user.id && targetRole !== 'Admin') {
    throw new ApiError(400, 'Admins cannot demote their own account');
  }

  const found = await findUserAcrossCollections(req.params.id, true);
  if (!found) throw new ApiError(404, 'User not found');

  if (found.role === targetRole) {
    return res.status(200).json(
      responseFormatter.success('User already has the requested role', sanitizeUser(found.user, found.role))
    );
  }

  const TargetModel = getUserModelByRole(targetRole);
  const existingConflict = await TargetModel.findOne({ email: found.user.email }).lean();
  if (existingConflict) {
    throw new ApiError(400, `An account with email ${found.user.email} already exists in ${targetRole}`);
  }

  const migratedData = {
    _id: found.user._id,
    name: found.user.name || found.user.fullName,
    fullName: found.user.fullName || found.user.name,
    email: found.user.email,
    password: found.user.password,
    profileImage: found.user.profileImage,
    role: targetRole,
    status: found.user.status === 'Deleted' ? 'Suspended' : found.user.status,
    emailVerified: found.user.emailVerified,
    lastLogin: found.user.lastLogin
  };

  if (found.user.phoneNumber && (targetRole === 'Student' || targetRole === 'Teacher')) {
    migratedData.phoneNumber = found.user.phoneNumber;
  }

  const newUser = await TargetModel.create(migratedData);
  await found.Model.findByIdAndDelete(found.user._id);
  await RefreshToken.deleteMany({ user: found.user._id, userModel: found.role });

  await AuditLog.create({
    adminId: req.user.id,
    actionType: 'Role Changed',
    resourceId: newUser._id.toString(),
    resourceModel: targetRole,
    details: `Role changed from ${found.role} to ${targetRole}`
  });

  return res.status(200).json(
    responseFormatter.success('User role updated', sanitizeUser(newUser, targetRole))
  );
};

const getPendingCourses = async (_req, res) => {
  const courses = await Course.find({ status: { $in: ['Draft', 'Pending'] } })
    .populate('teacherRef', 'name fullName email')
    .sort({ createdAt: -1 })
    .lean();
  res.status(200).json(responseFormatter.success('Pending courses fetched', courses));
};

const approveCourse = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new ApiError(400, 'Invalid course ID');
  }

  const course = await Course.findByIdAndUpdate(
    req.params.id,
    { status: 'Published', published: true },
    { returnDocument: 'after' }
  );
  if (!course) throw new ApiError(404, 'Course not found');

  await AuditLog.create({
    adminId: req.user.id,
    actionType: 'Course Approved',
    resourceId: course._id.toString(),
    resourceModel: 'Course',
    details: `Course "${course.title}" approved for publishing.`
  });

  res.status(200).json(responseFormatter.success('Course approved', course));
};

const getAuditLogs = async (_req, res) => {
  const logs = await AuditLog.find()
    .populate('adminId', 'name fullName email')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  res.status(200).json(responseFormatter.success('Audit logs fetched', logs));
};

module.exports = {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  suspendUser,
  activateUser,
  updateUserRole,
  getPendingCourses,
  approveCourse,
  getAuditLogs
};
