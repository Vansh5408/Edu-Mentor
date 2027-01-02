const Course = require('../models/Course/Course');
const Chapter = require('../models/Chapter/Chapter');
const Topic = require('../models/Topic/Topic');
const Enrollment = require('../models/Enrollment/Enrollment');
const Quiz = require('../models/Quiz/Quiz');
const QuizAttempt = require('../models/Quiz/QuizAttempt');
const Assignment = require('../models/Assignment/Assignment');
const Lesson = require('../models/Lesson/Lesson');
const mongoose = require('mongoose');

const getDashboardStats = async (teacherId) => {
  const courses = await Course.find({ teacherRef: teacherId }).select('_id status').lean();
  const courseIds = courses.map(c => c._id);

  const totalCourses = courses.length;
  const publishedCourses = courses.filter(c => c.status === 'Published').length;

  const [enrollments, quizzes, assignmentsCreated] = await Promise.all([
    courseIds.length > 0
      ? Enrollment.find({ course: { $in: courseIds } }).select('student').lean()
      : Promise.resolve([]),
    Quiz.find({ createdBy: teacherId }).select('_id').lean(),
    Assignment.countDocuments({ createdBy: teacherId })
  ]);

  const totalStudents = new Set(
    enrollments.map(e => e.student && e.student.toString()).filter(Boolean)
  ).size;

  let totalLessons = 0;
  if (courseIds.length > 0) {
    const chapters = await Chapter.find({ courseRef: { $in: courseIds } }).select('_id').lean();
    const chapterIds = chapters.map(ch => ch._id);
    const topics = chapterIds.length > 0
      ? await Topic.find({ chapterRef: { $in: chapterIds } }).select('_id').lean()
      : [];
    const topicIds = topics.map(t => t._id);

    totalLessons = await Lesson.countDocuments({
      $or: [
        { courseRef: { $in: courseIds } },
        ...(topicIds.length > 0 ? [{ topicRef: { $in: topicIds } }] : [])
      ]
    });
  }

  let averageStudentScore = 0;
  const quizIds = quizzes.map(q => q._id);
  if (quizIds.length > 0) {
    const agg = await QuizAttempt.aggregate([
      { $match: { quizRef: { $in: quizIds }, status: { $in: ['Submitted', 'Auto-Submitted'] } } },
      { $group: { _id: null, avgScore: { $avg: '$percentage' } } }
    ]);
    if (agg.length > 0 && typeof agg[0].avgScore === 'number') {
      averageStudentScore = Math.round(agg[0].avgScore * 100) / 100;
    }
  }

  return {
    totalCourses,
    publishedCourses,
    draftCourses: totalCourses - publishedCourses,
    totalStudents,
    totalLessons,
    totalQuizzes: quizzes.length,
    assignmentsCreated,
    averageStudentScore
  };
};

const getEnrolledStudents = async (teacherId) => {
  const courses = await Course.find({ teacherRef: teacherId }).select('_id title').lean();
  const courseIds = courses.map(c => c._id);

  if (courseIds.length === 0) {
    return [];
  }

  const enrollments = await Enrollment.find({ course: { $in: courseIds } })
    .populate('student', 'fullName name email class')
    .populate('course', 'title')
    .lean();

  return enrollments
    .filter(e => e.student && e.course)
    .map(e => ({
      id: e.student._id,
      name: e.student.fullName || e.student.name,
      email: e.student.email,
      class: e.student.class,
      courseTitle: e.course.title,
      enrollmentDate: e.enrollmentDate || e.createdAt,
      completionPercentage: e.progressPercentage,
      status: e.status
    }));
};

module.exports = {
  getDashboardStats,
  getEnrolledStudents
};
