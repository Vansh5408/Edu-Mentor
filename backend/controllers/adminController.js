const adminService = require('../services/adminService');
const responseFormatter = require('../utils/responseFormatter');

const getDashboardStats = async (req, res) => {
  const stats = await adminService.getPlatformStats();
  res.status(200).json(responseFormatter.success('Platform stats fetched', stats));
};

const getUsers = async (req, res) => {
  const users = await adminService.getUsers(req.query.role);
  res.status(200).json(responseFormatter.success('Users fetched', users));
};

const suspendUser = async (req, res) => {
  const user = await adminService.updateUserStatus(req.user.id, req.params.id, 'Suspended');
  res.status(200).json(responseFormatter.success('User suspended', user));
};

const getPendingCourses = async (req, res) => {
  const courses = await adminService.getPendingCourses();
  res.status(200).json(responseFormatter.success('Pending courses fetched', courses));
};

const approveCourse = async (req, res) => {
  const course = await adminService.approveCourse(req.user.id, req.params.id);
  res.status(200).json(responseFormatter.success('Course approved', course));
};

const getAuditLogs = async (req, res) => {
  const logs = await adminService.getAuditLogs();
  res.status(200).json(responseFormatter.success('Audit logs fetched', logs));
};

module.exports = {
  getDashboardStats, getUsers, suspendUser, getPendingCourses, approveCourse, getAuditLogs
};
