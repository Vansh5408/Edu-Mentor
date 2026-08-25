const parentService = require('../services/Parent/parentService');
const responseFormatter = require('../utils/responseFormatter');
const AppError = require('../utils/AppError');

const linkStudent = async (req, res) => {
  const { studentEmail, relationType } = req.body;
  if (!studentEmail) throw new AppError('Student email is required', 400);

  const relation = await parentService.linkStudent(req.user.id, studentEmail, relationType || 'Guardian');
  res.status(201).json(responseFormatter.success('Link request sent', relation));
};

const getChildren = async (req, res) => {
  const children = await parentService.getChildren(req.user.id);
  res.status(200).json(responseFormatter.success('Children fetched', children));
};

const getStudentPerformance = async (req, res) => {
  const performance = await parentService.getStudentPerformance(req.user.id, req.params.id);
  res.status(200).json(responseFormatter.success('Performance fetched', performance));
};

module.exports = {
  linkStudent,
  getChildren,
  getStudentPerformance
};
