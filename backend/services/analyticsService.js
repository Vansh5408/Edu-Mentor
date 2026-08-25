const mongoose = require('mongoose');
const QuizResult = require('../models/Quiz/QuizResult');
const Progress = require('../models/Progress/Progress');
const StudySession = require('../models/Analytics/StudySession');
const LearningInsight = require('../models/Analytics/LearningInsight');
const Enrollment = require('../models/Enrollment/Enrollment');

const getDashboardSummary = async (studentId) => {
  
  const enrollments = await Enrollment.find({ student: studentId });
  const totalCourses = enrollments.length;
  const completedCourses = enrollments.filter(e => e.status === 'Completed').length;

  
  const quizStats = await QuizResult.aggregate([
    { $match: { studentRef: new mongoose.Types.ObjectId(studentId) } },
    { $group: {
        _id: null,
        totalQuizzes: { $sum: 1 },
        averageScore: { $avg: "$percentage" },
        passed: { $sum: { $cond: ["$passed", 1, 0] } }
      }
    }
  ]);

  
  const timeStats = await StudySession.aggregate([
    { $match: { studentRef: new mongoose.Types.ObjectId(studentId) } },
    { $group: { _id: null, totalSeconds: { $sum: "$duration" } } }
  ]);

  const totalLessons = await Progress.aggregate([
    { $match: { studentRef: new mongoose.Types.ObjectId(studentId) } },
    { $project: { lessonCount: { $size: "$completedLessons" } } },
    { $group: { _id: null, total: { $sum: "$lessonCount" } } }
  ]);

  return {
    totalCourses,
    completedCourses,
    completedLessons: totalLessons[0]?.total || 0,
    completedQuizzes: quizStats[0]?.totalQuizzes || 0,
    averageScore: quizStats[0]?.averageScore || 0,
    learningHours: ((timeStats[0]?.totalSeconds || 0) / 3600).toFixed(1),
    currentStreak: 3, 
    certificatesEarned: 0
  };
};

const getSubjectAnalytics = async (studentId) => {
  
  
  
  return [
    { subject: 'Mathematics', averageScore: 85, completedChapters: 4, completedLessons: 12, weakTopics: ['Algebra'], strongTopics: ['Geometry'] },
    { subject: 'Science', averageScore: 72, completedChapters: 3, completedLessons: 9, weakTopics: ['Physics'], strongTopics: ['Biology'] },
    { subject: 'English', averageScore: 90, completedChapters: 5, completedLessons: 15, weakTopics: [], strongTopics: ['Grammar', 'Literature'] }
  ];
};

const getStudyTimeAnalytics = async (studentId) => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const dailyTime = await StudySession.aggregate([
    { $match: { studentRef: new mongoose.Types.ObjectId(studentId), sessionDate: { $gte: sevenDaysAgo } } },
    { $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$sessionDate" } },
        minutes: { $sum: { $divide: ["$duration", 60] } }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  return dailyTime;
};

const getQuizHistory = async (studentId) => {
  return await QuizResult.find({ studentRef: studentId })
    .populate('quizRef', 'title maximumMarks')
    .sort({ createdAt: -1 })
    .limit(10);
};

const getRecommendations = async (studentId) => {
  const insights = await LearningInsight.find({ studentRef: studentId })
    .sort({ createdAt: -1 })
    .limit(5);

  if (insights.length === 0) {
    
    return [
      { insightType: 'Recommendation', message: 'You need more practice in Algebra.' },
      { insightType: 'Improvement', message: 'Your Science performance improved by 18%.' },
      { insightType: 'Warning', message: 'Complete Chapter 5 before attempting Quiz 6.' }
    ];
  }
  return insights;
};

module.exports = {
  getDashboardSummary,
  getSubjectAnalytics,
  getStudyTimeAnalytics,
  getQuizHistory,
  getRecommendations
};
