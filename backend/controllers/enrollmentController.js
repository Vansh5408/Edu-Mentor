const mongoose = require('mongoose');
const enrollmentService = require('../services/enrollmentService');
const responseFormatter = require('../utils/responseFormatter');
const { BadRequestError } = require('../utils/AppError');

const enrollCourse = async (req, res) => {
  const studentId = req.user?.id || req.user?._id;
  const { courseId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    throw new BadRequestError('Invalid courseId');
  }

  const enrollment = await enrollmentService.enrollStudent(courseId, studentId);
  res.status(201).json(responseFormatter.success('Successfully enrolled in course', enrollment));
};

const getMyCourses = async (req, res) => {
  const studentId = req.user?.id || req.user?._id;
  const result = await enrollmentService.getStudentCourses(studentId, req.query);
  res.status(200).json(responseFormatter.success('Enrolled courses fetched', result));
};

module.exports = { enrollCourse, getMyCourses };
