const mongoose = require('mongoose');
const Assignment = require('../models/Assignment/Assignment');
const AssignmentSubmission = require('../models/Assignment/AssignmentSubmission');
const Enrollment = require('../models/Enrollment/Enrollment');
const assignmentService = require('../services/assignmentService');
const responseFormatter = require('../utils/responseFormatter');
const { BadRequestError, NotFoundError, ForbiddenError } = require('../utils/AppError');

const getUserId = (req) => req.user?.id || req.user?._id;
const isAdmin = (req) => String(req.user?.role || '').toLowerCase() === 'admin';
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const pickAssignmentFields = (body = {}) => {
  const allowed = {};
  const keys = [
    'title', 'description', 'instructions', 'courseRef', 'chapterRef', 'lessonRef',
    'pdfUrl', 'maximumMarks', 'passingMarks', 'availableFrom', 'deadline',
    'allowedFileTypes', 'maximumFileSize', 'allowResubmission', 'maximumAttempts', 'status'
  ];
  for (const k of keys) {
    if (body[k] !== undefined) allowed[k] = body[k];
  }
  return allowed;
};

const createAssignment = async (req, res) => {
  const data = pickAssignmentFields(req.body);
  if (!data.title || !data.description || !data.courseRef || !data.maximumMarks || !data.deadline) {
    throw new BadRequestError('title, description, courseRef, maximumMarks, and deadline are required');
  }
  if (!isValidObjectId(data.courseRef)) throw new BadRequestError('Invalid courseRef');

  const assignment = await assignmentService.createAssignment({
    ...data,
    createdBy: getUserId(req)
  });
  res.status(201).json(responseFormatter.success('Assignment created', assignment));
};

const getTeacherAssignments = async (req, res) => {
  const assignments = isAdmin(req)
    ? await Assignment.find({}).sort({ createdAt: -1 }).lean()
    : await assignmentService.getTeacherAssignments(getUserId(req));
  res.status(200).json(responseFormatter.success('Teacher assignments fetched', assignments));
};

const getSubmissionsForAssignment = async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid assignment ID');
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) throw new NotFoundError('Assignment not found');
  if (!isAdmin(req) && assignment.createdBy.toString() !== String(getUserId(req))) {
    throw new ForbiddenError('Unauthorized');
  }
  const submissions = await AssignmentSubmission.find({ assignmentRef: req.params.id })
    .populate('studentRef', 'fullName name email')
    .sort({ createdAt: -1 })
    .lean();
  res.status(200).json(responseFormatter.success('Submissions fetched', submissions));
};

const gradeSubmission = async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid submission ID');
  const { marks, feedbackText } = req.body;
  if (marks === undefined || Number.isNaN(Number(marks))) {
    throw new BadRequestError('Valid marks are required');
  }

  const submission = await assignmentService.gradeSubmission(
    String(getUserId(req)),
    req.params.id,
    Number(marks),
    feedbackText
  );
  res.status(200).json(responseFormatter.success('Submission graded', submission));
};

const getStudentAssignments = async (req, res) => {
  const studentId = getUserId(req);
  const enrollments = await Enrollment.find({ student: studentId }).select('course').lean();
  const courseIds = enrollments.map((e) => e.course);

  const assignments = courseIds.length > 0
    ? await assignmentService.getStudentAssignments(courseIds)
    : [];
  res.status(200).json(responseFormatter.success('Student assignments fetched', assignments));
};

const submitAssignment = async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid assignment ID');
  const { submissionText } = req.body;
  const files = req.files ? req.files.map((f) => f.path) : [];

  if (files.length === 0 && !submissionText) {
    throw new BadRequestError('Please provide a file or text submission');
  }

  const submission = await assignmentService.submitAssignment(
    getUserId(req),
    req.params.id,
    files,
    submissionText
  );
  res.status(201).json(responseFormatter.success('Assignment submitted', submission));
};

const getStudentSubmissions = async (req, res) => {
  const submissions = await assignmentService.getStudentSubmissions(getUserId(req));
  res.status(200).json(responseFormatter.success('Submissions fetched', submissions));
};

const updateAssignment = async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid assignment ID');
  const existing = await Assignment.findById(req.params.id);
  if (!existing) throw new NotFoundError('Assignment not found');
  if (!isAdmin(req) && existing.createdBy.toString() !== String(getUserId(req))) {
    throw new ForbiddenError('Unauthorized to update this assignment');
  }
  const updates = pickAssignmentFields(req.body);
  const assignment = await Assignment.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );
  res.status(200).json(responseFormatter.success('Assignment updated', assignment));
};

const deleteAssignment = async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid assignment ID');
  const existing = await Assignment.findById(req.params.id);
  if (!existing) throw new NotFoundError('Assignment not found');
  if (!isAdmin(req) && existing.createdBy.toString() !== String(getUserId(req))) {
    throw new ForbiddenError('Unauthorized to delete this assignment');
  }
  await Assignment.findByIdAndDelete(req.params.id);
  await AssignmentSubmission.deleteMany({ assignmentRef: req.params.id });
  res.status(200).json(responseFormatter.success('Assignment deleted', null));
};

module.exports = {
  createAssignment,
  updateAssignment,
  deleteAssignment,
  getTeacherAssignments,
  getSubmissionsForAssignment,
  gradeSubmission,
  getStudentAssignments,
  submitAssignment,
  getStudentSubmissions
};
