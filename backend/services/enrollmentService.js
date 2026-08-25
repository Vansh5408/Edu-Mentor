const Enrollment = require('../models/Enrollment/Enrollment');
const Course = require('../models/Course/Course');
const AppError = require('../utils/AppError');

const enrollStudent = async (courseId, studentId) => {
  const course = await Course.findById(courseId);
  if (!course || !course.published) throw new AppError('Course not available for enrollment', 404);

  const existing = await Enrollment.findOne({ student: studentId, course: courseId });
  if (existing) throw new AppError('Already enrolled in this course', 400);

  const enrollment = new Enrollment({ student: studentId, course: courseId });
  await enrollment.save();

  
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
