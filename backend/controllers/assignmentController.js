const mongoose = require('mongoose');
const Assignment = require('../models/Assignment/Assignment');
const AssignmentSubmission = require('../models/Assignment/AssignmentSubmission');
const Course = require('../models/Course/Course');
const Student = require('../models/Student/Student');
const Enrollment = require('../models/Enrollment/Enrollment');
const assignmentService = require('../services/assignmentService');
const responseFormatter = require('../utils/responseFormatter');
const { BadRequestError, NotFoundError, ForbiddenError } = require('../utils/AppError');

const getUserId = (req) => req.user?.id || req.user?._id;
const isAdmin = (req) => ['admin', 'superadmin'].includes(String(req.user?.role || '').toLowerCase());
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const verifyCourseOwnership = async (courseId, req) => {
  if (!isValidObjectId(courseId)) throw new BadRequestError('Invalid courseRef');
  const course = await Course.findById(courseId).select('teacherRef').lean();
  if (!course) throw new NotFoundError('Course not found');
  if (!isAdmin(req) && (!course.teacherRef || String(course.teacherRef) !== String(getUserId(req)))) {
    throw new ForbiddenError('Unauthorized to manage assignments for this course');
  }
  return course;
};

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
  if (!data.title || !data.description || !data.courseRef || data.maximumMarks === undefined || !data.deadline) {
    throw new BadRequestError('title, description, courseRef, maximumMarks, and deadline are required');
  }
  const maxMarks = Number(data.maximumMarks);
  if (!Number.isFinite(maxMarks) || maxMarks <= 0) {
    throw new BadRequestError('maximumMarks must be a positive number');
  }
  data.maximumMarks = maxMarks;
  if (data.passingMarks !== undefined) {
    const passMarks = Number(data.passingMarks);
    if (!Number.isFinite(passMarks) || passMarks < 0 || passMarks > maxMarks) {
      throw new BadRequestError('passingMarks must be between 0 and maximumMarks');
    }
    data.passingMarks = passMarks;
  }
  await verifyCourseOwnership(data.courseRef, req);

  const assignment = await assignmentService.createAssignment(
    {
      ...data,
      createdBy: getUserId(req)
    },
    { isAdmin: isAdmin(req) }
  );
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
  if (!isAdmin(req) && (!assignment.createdBy || String(assignment.createdBy) !== String(getUserId(req)))) {
    throw new ForbiddenError('Unauthorized');
  }
  const submissions = await AssignmentSubmission.find({ assignmentRef: req.params.id })
    .populate({ path: 'studentRef', model: Student, select: 'fullName name email' })
    .sort({ createdAt: -1 })
    .lean();
  res.status(200).json(responseFormatter.success('Submissions fetched', submissions));
};

const gradeSubmission = async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid submission ID');
  const { marks, feedbackText } = req.body;
  const numericMarks = Number(marks);
  if (marks === undefined || marks === null || marks === '' || !Number.isFinite(numericMarks)) {
    throw new BadRequestError('Valid marks are required');
  }

  const submission = await assignmentService.gradeSubmission(
    String(getUserId(req)),
    req.params.id,
    numericMarks,
    feedbackText,
    isAdmin(req)
  );
  res.status(200).json(responseFormatter.success('Submission graded', submission));
};

const getStudentAssignments = async (req, res) => {
  const studentId = getUserId(req);
  const enrollments = await Enrollment.find({
    student: studentId,
    status: { $in: ['Active', 'Completed'] }
  }).select('course').lean();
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
  if (!isAdmin(req) && (!existing.createdBy || String(existing.createdBy) !== String(getUserId(req)))) {
    throw new ForbiddenError('Unauthorized to update this assignment');
  }
  const updates = pickAssignmentFields(req.body);
  if (updates.courseRef !== undefined) {
    await verifyCourseOwnership(updates.courseRef, req);
  }
  const targetMax = updates.maximumMarks !== undefined ? Number(updates.maximumMarks) : existing.maximumMarks;
  if (!Number.isFinite(targetMax) || targetMax <= 0) {
    throw new BadRequestError('maximumMarks must be a positive number');
  }
  if (updates.maximumMarks !== undefined) updates.maximumMarks = targetMax;
  if (updates.passingMarks !== undefined) {
    const passMarks = Number(updates.passingMarks);
    if (!Number.isFinite(passMarks) || passMarks < 0 || passMarks > targetMax) {
      throw new BadRequestError('passingMarks must be between 0 and maximumMarks');
    }
    updates.passingMarks = passMarks;
  }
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
  if (!isAdmin(req) && (!existing.createdBy || String(existing.createdBy) !== String(getUserId(req)))) {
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
