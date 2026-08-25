const teacherService = require('../services/teacherService');
const responseFormatter = require('../utils/responseFormatter');

const getDashboardStats = async (req, res) => {
  const stats = await teacherService.getDashboardStats(req.user.id);
  res.status(200).json(responseFormatter.success('Dashboard stats fetched', stats));
};

const getStudents = async (req, res) => {
  const students = await teacherService.getEnrolledStudents(req.user.id);
  res.status(200).json(responseFormatter.success('Students fetched', students));
};

module.exports = {
  getDashboardStats,
  getStudents
};
