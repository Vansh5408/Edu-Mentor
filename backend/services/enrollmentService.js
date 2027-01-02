const mongoose = require('mongoose');
const Enrollment = require('../models/Enrollment/Enrollment');
const Course = require('../models/Course/Course');
const Product = require('../models/Payment/productModel');
const AppError = require('../utils/AppError');

const enrollStudent = async (courseId, studentId) => {
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    throw new AppError('Invalid courseId', 400);
  }
  const course = await Course.findById(courseId).lean();
  if (!course) {
    throw new AppError('Course not found', 404);
  }
  const isCoursePublished =
    course.status === 'Published' && (course.published === true || course.isPublished === true);
  if (!isCoursePublished) {
    throw new AppError('Course not available for enrollment', 404);
  }

  // Reject direct free enrollment for paid courses (course flags or active linked Product)
  const coursePrice = Number(course.price ?? 0);
  if (
    course.isFree === false ||
    course.isPaid === true ||
    (Number.isFinite(coursePrice) && coursePrice > 0)
  ) {
    throw new AppError('This course requires payment before enrollment', 402);
  }

  const paidProduct = await Product.findOne({
    course: courseId,
    status: 'Active'
  }).select('price discountPrice').lean();
  if (paidProduct) {
    const effectivePrice =
      paidProduct.discountPrice !== undefined && paidProduct.discountPrice !== null
        ? Number(paidProduct.discountPrice)
        : Number(paidProduct.price);
    if (Number.isFinite(effectivePrice) && effectivePrice > 0) {
      throw new AppError('This course requires payment before enrollment', 402);
    }
  }

  const existing = await Enrollment.findOne({ student: studentId, course: courseId });
  if (existing) throw new AppError('Already enrolled in this course', 400);

  let enrollment;
  try {
    enrollment = await Enrollment.create({ student: studentId, course: courseId });
  } catch (err) {
    if (err?.code === 11000) {
      throw new AppError('Already enrolled in this course', 400);
    }
    throw err;
  }

  await Course.findByIdAndUpdate(courseId, { $inc: { enrollmentCount: 1 } });

  const Student = require('../models/Student/Student');
  await Student.findByIdAndUpdate(studentId, { $addToSet: { enrolledCourses: courseId } });

  return enrollment;
};

const getStudentCourses = async (studentId, query = {}) => {
  const { limit = 10, page = 1 } = query;
  const skip = (page - 1) * limit;

  const enrollments = await Enrollment.find({ student: studentId })
    .populate({
      path: 'course',
      populate: [
        { path: 'teacherRef', select: 'fullName profileImage' },
        { path: 'classRef', select: 'name number' },
        { path: 'subjectRef', select: 'name' }
      ]
    })
    .skip(skip)
    .limit(Number(limit))
    .sort({ createdAt: -1 });

  const total = await Enrollment.countDocuments({ student: studentId });

  return { 
    enrollments, 
    total, 
    page: Number(page), 
    totalPages: Math.ceil(total / limit) 
  };
};

module.exports = { enrollStudent, getStudentCourses };
