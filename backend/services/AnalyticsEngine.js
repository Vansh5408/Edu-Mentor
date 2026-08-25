const User = require('../models/Student/Student');
const Course = require('../models/Course/Course');
const Enrollment = require('../models/Enrollment/Enrollment');
const PaymentTransaction = require('../models/Payment/paymentModel');
const AIUsageMetric = require('../models/AIUsageMetric');
const EventLog = require('../models/EventLog');

class AnalyticsEngine {
    async getBusinessIntelligence() {
    const [
      totalUsers,
      totalCourses,
      activeEnrollments,
      totalRevenue
    ] = await Promise.all([
      User.countDocuments({ status: 'Active' }),
      Course.countDocuments({ status: 'Published' }),
      Enrollment.countDocuments({ status: 'Active' }),
      this._calculateTotalRevenue()
    ]);

    
    const distinctUsers = await EventLog.distinct('userId', {
      timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });
    const dailyActiveUsers = distinctUsers.length;

    return {
      metrics: {
        totalUsers,
        dailyActiveUsers,
        totalCourses,
        activeEnrollments,
        totalRevenue
      }
    };
  }

  async _calculateTotalRevenue() {
    const result = await PaymentTransaction.aggregate([
      { $match: { status: 'Completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    return result[0]?.total || 0;
  }

    async getAIPerformance() {
    const metrics = await AIUsageMetric.aggregate([
      {
        $group: {
          _id: null,
          totalTokens: { $sum: '$totalTokens' },
          totalCost: { $sum: '$costUSD' },
          avgLatency: { $avg: '$latencyMs' }
        }
      }
    ]);

    const errorRate = await EventLog.countDocuments({ category: 'AI', eventName: 'Inference Error' });
    const totalRequests = await EventLog.countDocuments({ category: 'AI', eventName: 'Inference Request' });

    return {
      usage: metrics[0] || { totalTokens: 0, totalCost: 0, avgLatency: 0 },
      reliability: {
        errorRate: totalRequests ? (errorRate / totalRequests) * 100 : 0,
        totalFailures: errorRate
      }
    };
  }
}

module.exports = new AnalyticsEngine();
