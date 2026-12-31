const Course = require('../models/Course/Course');
const Enrollment = require('../models/Enrollment/Enrollment');
const Quiz = require('../models/Quiz/Quiz');
const Assignment = require('../models/Assignment/Assignment');
const responseFormatter = require('../utils/responseFormatter');

const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (_err) {
    return null;
  }
};

const Chapter = safeRequire('../models/Chapter/Chapter');
const Topic = safeRequire('../models/Topic/Topic');
const Lesson = safeRequire('../models/Lesson/Lesson');
const QuizAttempt = safeRequire('../models/Quiz/QuizAttempt');

const getDashboardStats = async (req, res) => {
  const teacherId = req.user.id;
  const courses = await Course.find({ teacherRef: teacherId }).select('_id status').lean();
  const courseIds = courses.map((c) => c._id);

  const totalCourses = courses.length;
  const publishedCourses = courses.filter((c) => c.status === 'Published').length;

  const [enrollments, quizzes, assignmentsCreated] = await Promise.all([
    courseIds.length > 0 ? Enrollment.find({ course: { $in: courseIds } }).select('student').lean() : Promise.resolve([]),
    Quiz.find({ createdBy: teacherId }).select('_id').lean(),
    Assignment.countDocuments({ createdBy: teacherId })
  ]);

  const totalStudents = new Set(
    enrollments.map((e) => e.student && e.student.toString()).filter(Boolean)
  ).size;

  let totalLessons = 0;
  if (courseIds.length > 0 && Chapter && Topic && Lesson) {
    try {
      const chapters = await Chapter.find({ courseRef: { $in: courseIds } }).select('_id').lean();
      const chapterIds = chapters.map((ch) => ch._id);
      if (chapterIds.length > 0) {
        const topics = await Topic.find({ chapterRef: { $in: chapterIds } }).select('_id').lean();
        const topicIds = topics.map((t) => t._id);
        if (topicIds.length > 0) {
          totalLessons = await Lesson.countDocuments({ topicRef: { $in: topicIds } });
        }
      }
    } catch (_err) {
      totalLessons = 0;
    }
  }

  let totalAttempts = 0;
  let averageStudentScore = 0;
  const quizIds = quizzes.map((q) => q._id);
  if (quizIds.length > 0 && QuizAttempt) {
    try {
      const agg = await QuizAttempt.aggregate([
        { $match: { quizRef: { $in: quizIds }, status: { $in: ['Submitted', 'Auto-Submitted'] } } },
        { $group: { _id: null, count: { $sum: 1 }, avgScore: { $avg: '$percentage' } } }
      ]);
      if (agg.length > 0) {
        totalAttempts = agg[0].count || 0;
        averageStudentScore = Math.round((agg[0].avgScore || 0) * 100) / 100;
      }
    } catch (_err) {
      totalAttempts = 0;
      averageStudentScore = 0;
    }
  }

  res.status(200).json(
    responseFormatter.success('Dashboard stats fetched', {
      totalCourses,
      publishedCourses,
      draftCourses: totalCourses - publishedCourses,
      totalStudents,
      totalLessons,
      totalQuizzes: quizzes.length,
      assignmentsCreated,
      totalAttempts,
      averageStudentScore
    })
  );
};

const getStudents = async (req, res) => {
  const teacherId = req.user.id;
  const courses = await Course.find({ teacherRef: teacherId }).select('_id title').lean();
  const courseIds = courses.map((c) => c._id);

  if (courseIds.length === 0) {
    return res.status(200).json(responseFormatter.success('Students fetched', []));
  }

  const enrollments = await Enrollment.find({ course: { $in: courseIds } })
    .populate('student', 'name fullName email class')
    .populate('course', 'title')
    .sort({ enrollmentDate: -1 })
    .lean();

  const students = enrollments
    .filter((e) => e.student && e.course)
    .map((e) => ({
      id: e.student._id,
      _id: e.student._id,
      name: e.student.name || e.student.fullName,
      fullName: e.student.fullName || e.student.name,
      email: e.student.email,
      class: e.student.class,
      courseTitle: e.course.title,
      enrollmentDate: e.enrollmentDate || e.createdAt,
      completionPercentage: e.progressPercentage,
      status: e.status
    }));

  return res.status(200).json(responseFormatter.success('Students fetched', students));
};

module.exports = {
  getDashboardStats,
  getStudents
};
