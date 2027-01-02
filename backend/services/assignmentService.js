const mongoose = require('mongoose');
const Assignment = require('../models/Assignment/Assignment');
const AssignmentSubmission = require('../models/Assignment/AssignmentSubmission');
const AssignmentFeedback = require('../models/Assignment/AssignmentFeedback');
const Course = require('../models/Course/Course');
const Enrollment = require('../models/Enrollment/Enrollment');
const Student = require('../models/Student/Student');
const Teacher = require('../models/Teacher/Teacher');
const Admin = require('../models/Admin/Admin');
const AppError = require('../utils/AppError');
const notificationService = require('./notificationService');

const createAssignment = async (data, options = {}) => {
  if (!data.courseRef || !mongoose.Types.ObjectId.isValid(data.courseRef)) {
    throw new AppError('Invalid courseRef', 400);
  }
  const course = await Course.findById(data.courseRef).select('teacherRef').lean();
  if (!course) throw new AppError('Course not found', 404);
  if (!options.isAdmin && (!course.teacherRef || String(course.teacherRef) !== String(data.createdBy))) {
    throw new AppError('Unauthorized to create assignment for this course', 403);
  }
  return await Assignment.create(data);
};

const getTeacherAssignments = async (teacherId) => {
  return await Assignment.find({ createdBy: teacherId }).sort({ createdAt: -1 });
};

const getCourseAssignments = async (courseId) => {
  const assignments = await Assignment.find({ courseRef: courseId }).lean();
  const creatorIds = [...new Set(assignments.map((a) => a.createdBy).filter(Boolean).map(String))];
  if (creatorIds.length === 0) return assignments;

  const teachers = await Teacher.find({ _id: { $in: creatorIds } }).select('fullName name').lean();
  const creatorMap = new Map(teachers.map((t) => [String(t._id), { _id: t._id, name: t.name || t.fullName, fullName: t.fullName }]));

  const missingIds = creatorIds.filter((id) => !creatorMap.has(id));
  if (missingIds.length > 0) {
    const admins = await Admin.find({ _id: { $in: missingIds } }).select('fullName name').lean();
    for (const a of admins) {
      creatorMap.set(String(a._id), { _id: a._id, name: a.name || a.fullName, fullName: a.fullName });
    }
  }

  return assignments.map((a) => ({
    ...a,
    createdBy: a.createdBy ? (creatorMap.get(String(a.createdBy)) || null) : null
  }));
};

const getSubmissionsForAssignment = async (assignmentId, teacherId, isAdminUser = false) => {
  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) throw new AppError('Assignment not found', 404);
  if (!isAdminUser && (!assignment.createdBy || String(assignment.createdBy) !== String(teacherId))) {
    throw new AppError('Unauthorized', 403);
  }

  return await AssignmentSubmission.find({ assignmentRef: assignmentId })
    .populate({ path: 'studentRef', model: Student, select: 'fullName name email' })
    .sort({ createdAt: -1 });
};

const gradeSubmission = async (teacherId, submissionId, marks, feedbackText, isAdminUser = false) => {
  const submission = await AssignmentSubmission.findById(submissionId).populate('assignmentRef');
  if (!submission) throw new AppError('Submission not found', 404);
  if (!submission.assignmentRef) throw new AppError('Associated assignment not found', 404);

  if (
    !isAdminUser &&
    (!submission.assignmentRef.createdBy || String(submission.assignmentRef.createdBy) !== String(teacherId))
  ) {
    throw new AppError('Unauthorized to grade this assignment', 403);
  }

  const numericMarks = Number(marks);
  const maxMarks = Number(submission.assignmentRef.maximumMarks);
  if (!Number.isFinite(numericMarks)) {
    throw new AppError('Valid numeric marks are required', 400);
  }
  if (numericMarks < 0 || (Number.isFinite(maxMarks) && numericMarks > maxMarks)) {
    throw new AppError(`Marks must be between 0 and ${submission.assignmentRef.maximumMarks}`, 400);
  }

  submission.marks = numericMarks;
  submission.submissionStatus = 'Graded';
  submission.reviewedBy = teacherId;
  submission.reviewedAt = Date.now();
  await submission.save();

  if (feedbackText) {
    await AssignmentFeedback.create({
      submissionRef: submission._id,
      teacherRef: teacherId,
      studentRef: submission.studentRef,
      overallComments: feedbackText
    });
  }

  await notificationService.createNotification({
    title: 'Assignment Graded',
    message: `Your submission for "${submission.assignmentRef.title}" has been graded: ${numericMarks} marks.`,
    type: 'Assignment',
    targetUser: submission.studentRef,
    relatedAssignment: submission.assignmentRef._id
  });

  return submission;
};

const submitAssignment = async (studentId, assignmentId, files, text) => {
  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) throw new AppError('Assignment not found', 404);

  if (assignment.status !== 'Published') {
    throw new AppError('Assignment is not open for submissions', 400);
  }

  const now = new Date();
  if (assignment.availableFrom && now < new Date(assignment.availableFrom)) {
    throw new AppError('Assignment is not yet available for submission', 400);
  }

  const enrollment = await Enrollment.findOne({
    student: studentId,
    course: assignment.courseRef,
    status: { $in: ['Active', 'Completed'] }
  }).lean();
  if (!enrollment) {
    throw new AppError('You must be actively enrolled in this course to submit this assignment', 403);
  }

  const isLate = now > new Date(assignment.deadline);

  let submission = await AssignmentSubmission.findOne({ assignmentRef: assignmentId, studentRef: studentId });

  if (submission) {
    if (!assignment.allowResubmission) throw new AppError('Resubmission is not allowed', 400);
    if (submission.attemptNumber >= assignment.maximumAttempts) throw new AppError('Maximum attempts reached', 400);

    submission.submissionFiles = files;
    submission.submissionText = text;
    submission.attemptNumber += 1;
    submission.submissionStatus = 'Pending';
    submission.lateSubmission = isLate;
    await submission.save();
  } else {
    submission = await AssignmentSubmission.create({
      assignmentRef: assignmentId,
      studentRef: studentId,
      submissionFiles: files,
      submissionText: text,
      lateSubmission: isLate
    });
  }

  await notificationService.createNotification({
    title: 'New Assignment Submission',
    message: `A student has submitted "${assignment.title}".`,
    type: 'Assignment',
    targetUser: assignment.createdBy,
    relatedAssignment: assignment._id
  });

  return submission;
};

const getStudentSubmissions = async (studentId) => {
  return await AssignmentSubmission.find({ studentRef: studentId }).populate('assignmentRef');
};

const getStudentAssignments = async (courseIds) => {
  return await Assignment.find({ courseRef: { $in: courseIds }, status: 'Published' }).sort({ deadline: 1 });
};

module.exports = {
  createAssignment,
  getTeacherAssignments,
  getCourseAssignments,
  getSubmissionsForAssignment,
  gradeSubmission,
  submitAssignment,
  getStudentSubmissions,
  getStudentAssignments
};
