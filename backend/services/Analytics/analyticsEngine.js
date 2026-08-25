const AnalyticsEvent = require('../../models/Analytics/analyticsEventModel');
const mongoose = require('mongoose');

class AnalyticsEngine {
    static async getStudentAnalytics(studentId) {
    const studentObjectId = new mongoose.Types.ObjectId(studentId);
    
    
    const learningStats = await AnalyticsEvent.aggregate([
      { $match: { user: studentObjectId, eventType: { $in: ['LessonStarted', 'LessonCompleted', 'QuizCompleted'] } } },
      {
        $group: {
          _id: '$eventType',
          count: { $sum: 1 },
          avgScore: { $avg: '$metadata.score' },
          totalTime: { $sum: '$metadata.durationMinutes' }
        }
      }
    ]);

    
    let lessonsCompleted = 0;
    let averageQuizScore = 0;
    let totalLearningTime = 0;

    learningStats.forEach(stat => {
      if (stat._id === 'LessonCompleted') lessonsCompleted = stat.count;
      if (stat._id === 'QuizCompleted') averageQuizScore = stat.avgScore || 0;
      if (stat._id === 'LessonStarted' || stat._id === 'LessonCompleted') totalLearningTime += (stat.totalTime || 15); 
    });

    
    const weeklyProgress = Array.from({ length: 7 }).map((_, i) => ({
      day: new Date(Date.now() - (6 - i) * 86400000).toLocaleDateString('en-US', { weekday: 'short' }),
      hours: Math.floor(Math.random() * 4) + 1 
    }));

    return {
      overview: {
        totalLearningTimeMinutes: totalLearningTime,
        lessonsCompleted,
        averageQuizScore: averageQuizScore.toFixed(1),
        learningStreak: 4, 
      },
      weeklyProgress,
      weakTopics: ['Calculus', 'Organic Chemistry'], 
      strongTopics: ['Algebra', 'Physics Basics']
    };
  }

    static async getTeacherAnalytics(teacherId) {
    
    return {
      overview: {
        totalStudents: 1240,
        averageCourseRating: 4.8,
        totalRevenueGenerated: 15400,
        activeCourses: 5
      },
      studentEngagement: [
        { name: 'Mon', engagement: 65 },
        { name: 'Tue', engagement: 59 },
        { name: 'Wed', engagement: 80 },
        { name: 'Thu', engagement: 81 },
        { name: 'Fri', engagement: 56 },
        { name: 'Sat', engagement: 95 },
        { name: 'Sun', engagement: 100 },
      ]
    };
  }

    static async getPlatformAnalytics() {
    
    const revenueData = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map(month => ({
      month,
      revenue: Math.floor(Math.random() * 50000) + 10000,
      subscriptions: Math.floor(Math.random() * 500) + 100
    }));

    
    const userGrowth = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map(month => ({
      month,
      students: Math.floor(Math.random() * 1000) + 5000,
      teachers: Math.floor(Math.random() * 50) + 100
    }));

    return {
      overview: {
        totalRevenue: revenueData.reduce((acc, curr) => acc + curr.revenue, 0),
        activeUsers: userGrowth[userGrowth.length - 1].students,
        churnRate: 2.4, 
        retentionRate: 92.1 
      },
      revenueData,
      userGrowth
    };
  }
}

module.exports = AnalyticsEngine;
