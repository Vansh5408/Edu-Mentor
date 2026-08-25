const assignmentService = require('../services/assignmentService');
const responseFormatter = require('../utils/responseFormatter');
const AppError = require('../utils/AppError');



const createAssignment = async (req, res) => {
  const assignment = await assignmentService.createAssignment({
    ...req.body,
    createdBy: req.user.id
  });
  res.status(201).json(responseFormatter.success('Assignment created', assignment));
};

const getTeacherAssignments = async (req, res) => {
  const assignments = await assignmentService.getTeacherAssignments(req.user.id);
  res.status(200).json(responseFormatter.success('Teacher assignments fetched', assignments));
};

const getSubmissionsForAssignment = async (req, res) => {
  const submissions = await assignmentService.getSubmissionsForAssignment(req.params.id, req.user.id);
  res.status(200).json(responseFormatter.success('Submissions fetched', submissions));
};

const gradeSubmission = async (req, res) => {
  const { marks, feedbackText } = req.body;
  if (marks === undefined) throw new AppError('Marks are required', 400);
  
  const submission = await assignmentService.gradeSubmission(req.user.id, req.params.id, marks, feedbackText);
  res.status(200).json(responseFormatter.success('Submission graded', submission));
};



const getStudentAssignments = async (req, res) => {
  
  
  
  
  const assignments = await assignmentService.getStudentAssignments([]);
  res.status(200).json(responseFormatter.success('Student assignments fetched', assignments));
};

const submitAssignment = async (req, res) => {
  const { submissionText } = req.body;
  const files = req.files ? req.files.map(f => f.path) : [];
  
  if (files.length === 0 && !submissionText) {
    throw new AppError('Please provide a file or text submission', 400);
  }

  const submission = await assignmentService.submitAssignment(
    req.user.id, 
    req.params.id, 
    files, 
    submissionText
  );
  res.status(201).json(responseFormatter.success('Assignment submitted', submission));
};

const getStudentSubmissions = async (req, res) => {
  const submissions = await assignmentService.getStudentSubmissions(req.user.id);
  res.status(200).json(responseFormatter.success('Submissions fetched', submissions));
};

module.exports = {
  createAssignment,
  getTeacherAssignments,
  getSubmissionsForAssignment,
  gradeSubmission,
  getStudentAssignments,
  submitAssignment,
  getStudentSubmissions
};
