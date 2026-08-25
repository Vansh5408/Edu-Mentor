const Course = require('../models/Course/Course');
const Enrollment = require('../models/Enrollment/Enrollment');
const Quiz = require('../models/Quiz/Quiz');
const Assignment = require('../models/Assignment/Assignment');
const Lesson = require('../models/Lesson/Lesson');
const mongoose = require('mongoose');

const getDashboardStats = async (teacherId) => {
  const courses = await Course.find({ createdBy: teacherId });
  const courseIds = courses.map(c => c._id);
  
  const totalCourses = courses.length;
  const publishedCourses = courses.filter(c => c.status === 'Published').length;
  
  const enrollments = await Enrollment.find({ course: { $in: courseIds } });
  
  const totalStudents = new Set(enrollments.map(e => e.student.toString())).size;
  
  const totalQuizzes = await Quiz.countDocuments({ createdBy: teacherId });
  const assignmentsCreated = await Assignment.countDocuments({ createdBy: teacherId });
  
  
  
  
  
  return {
    totalCourses,
    publishedCourses,
    draftCourses: totalCourses - publishedCourses,
    totalStudents,
    totalLessons: 124, 
    totalQuizzes,
    assignmentsCreated,
    averageStudentScore: 78 
  };
};

const getEnrolledStudents = async (teacherId) => {
  
  const courses = await Course.find({ createdBy: teacherId }).select('_id title');
  const courseIds = courses.map(c => c._id);
  
  const enrollments = await Enrollment.find({ course: { $in: courseIds } })
    .populate('student', 'name email class')
    .populate('course', 'title');
    
  return enrollments.map(e => ({
    id: e.student._id,
    name: e.student.name,
    email: e.student.email,
    class: e.student.class,
    courseTitle: e.course.title,
    enrollmentDate: e.enrolledAt,
    completionPercentage: e.progressPercentage,
    status: e.status
  }));
};

module.exports = {
  getDashboardStats,
  getEnrolledStudents
};
