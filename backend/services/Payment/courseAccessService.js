const Order = require('../../models/Payment/orderModel');

class CourseAccessService {
    static async grantCourseAccess(userId, courseId, durationMonths) {
    
    
    console.log(`Granted access to course ${courseId} for user ${userId}`);
    return true;
  }

  static async hasCourseAccess(userId, courseId) {
    
    const order = await Order.findOne({
      user: userId,
      paymentStatus: 'Completed',
      'products.product': courseId 
    });

    return !!order;
  }
}

module.exports = CourseAccessService;
