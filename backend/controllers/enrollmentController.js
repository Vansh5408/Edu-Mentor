const enrollmentService = require('../services/enrollmentService');
const responseFormatter = require('../utils/responseFormatter');

const enrollCourse = async (req, res) => {
  const studentId = req.user.id;
  const courseId = req.params.courseId;

  const enrollment = await enrollmentService.enrollStudent(courseId, studentId);
  res.status(201).json(responseFormatter.success('Successfully enrolled in course', enrollment));
};

const getMyCourses = async (req, res) => {
  const studentId = req.user.id;
  const result = await enrollmentService.getStudentCourses(studentId, req.query);
  res.status(200).json(responseFormatter.success('Enrolled courses fetched', result));
};

module.exports = { enrollCourse, getMyCourses };
