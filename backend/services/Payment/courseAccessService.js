const mongoose = require('mongoose');
const Enrollment = require('../../models/Enrollment/Enrollment');
const Course = require('../../models/Course/Course');
const Student = require('../../models/Student/Student');
const Order = require('../../models/Payment/orderModel');
const Product = require('../../models/Payment/productModel');
const AppError = require('../../utils/AppError');

class CourseAccessService {
  static async grantCourseAccess(userId, courseId, _durationMonths) {
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      throw new AppError('Valid userId is required', 400);
    }
    if (!courseId || !mongoose.Types.ObjectId.isValid(courseId)) {
      throw new AppError('Valid courseId is required', 400);
    }

    const existingBefore = await Enrollment.findOneAndUpdate(
      { student: userId, course: courseId },
      {
        $setOnInsert: {
          student: userId,
          course: courseId,
          enrollmentDate: new Date(),
          progressPercentage: 0,
          completedLessons: [],
          status: 'Active'
        }
      },
      { upsert: true, returnDocument: 'before' }
    );

    if (!existingBefore) {
      await Promise.all([
        Course.findByIdAndUpdate(courseId, { $inc: { enrollmentCount: 1 } }),
        Student.findByIdAndUpdate(userId, { $addToSet: { enrolledCourses: courseId } })
      ]);
    } else if (existingBefore.status === 'Dropped') {
      await Enrollment.findByIdAndUpdate(existingBefore._id, { status: 'Active' });
    }

    return Enrollment.findOne({ student: userId, course: courseId });
  }

  static async hasCourseAccess(userId, courseId) {
    if (!userId || !courseId || !mongoose.Types.ObjectId.isValid(courseId)) {
      return false;
    }

    const enrollment = await Enrollment.findOne({
      student: userId,
      course: courseId,
      status: { $in: ['Active', 'Completed'] }
    }).select('_id').lean();

    if (enrollment) return true;

    const courseProducts = await Product.find({ course: courseId }).select('_id').lean();
    if (courseProducts.length === 0) return false;

    const productIds = courseProducts.map(p => p._id);
    const order = await Order.findOne({
      user: userId,
      paymentStatus: 'Completed',
      'products.product': { $in: productIds }
    }).select('_id').lean();

    return Boolean(order);
  }
}

module.exports = CourseAccessService;
