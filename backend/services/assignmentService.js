const Assignment = require('../models/Assignment/Assignment');
const AssignmentSubmission = require('../models/Assignment/AssignmentSubmission');
const AssignmentFeedback = require('../models/Assignment/AssignmentFeedback');
const AppError = require('../utils/AppError');
const notificationService = require('./notificationService');



const createAssignment = async (data) => {
  return await Assignment.create(data);
};

const getTeacherAssignments = async (teacherId) => {
  return await Assignment.find({ createdBy: teacherId }).sort({ createdAt: -1 });
};

const getCourseAssignments = async (courseId) => {
  return await Assignment.find({ courseRef: courseId }).populate('createdBy', 'name');
};

const getSubmissionsForAssignment = async (assignmentId, teacherId) => {
  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) throw new AppError('Assignment not found', 404);
  if (assignment.createdBy.toString() !== teacherId) throw new AppError('Unauthorized', 403);
  
  return await AssignmentSubmission.find({ assignmentRef: assignmentId })
    .populate('studentRef', 'name email')
    .sort({ submittedAt: -1 });
};

const gradeSubmission = async (teacherId, submissionId, marks, feedbackText) => {
  const submission = await AssignmentSubmission.findById(submissionId).populate('assignmentRef');
  if (!submission) throw new AppError('Submission not found', 404);
  
  if (submission.assignmentRef.createdBy.toString() !== teacherId) {
    throw new AppError('Unauthorized to grade this assignment', 403);
  }

  submission.marks = marks;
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
    message: `Your submission for "${submission.assignmentRef.title}" has been graded: ${marks} marks.`,
    type: 'Assignment',
    targetUser: submission.studentRef,
    relatedAssignment: submission.assignmentRef._id
  });

  return submission;
};



const submitAssignment = async (studentId, assignmentId, files, text) => {
  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) throw new AppError('Assignment not found', 404);
  
  const isLate = new Date() > new Date(assignment.deadline);

  let submission = await AssignmentSubmission.findOne({ assignmentRef: assignmentId, studentRef: studentId });
  
  if (submission) {
    if (!assignment.allowResubmission) throw new AppError('Resubmission is not allowed', 400);
    if (submission.attemptNumber >= assignment.maximumAttempts) throw new AppError('Maximum attempts reached', 400);
    
    submission.submissionFiles = files;
    submission.submissionText = text;
    submission.attemptNumber += 1;
    submission.submissionStatus = 'Pending';
    submission.lateSubmission = isLate;
    submission.submittedAt = Date.now();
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
