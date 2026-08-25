const Course = require('../models/Course/Course');
const AppError = require('../utils/AppError');

const createCourse = async (courseData, teacherId) => {
  const course = new Course({ ...courseData, teacherRef: teacherId });
  await course.save();
  return course;
};

const updateCourse = async (courseId, teacherId, updateData) => {
  const course = await Course.findOneAndUpdate(
    { _id: courseId, teacherRef: teacherId },
    { $set: updateData },
    { new: true, runValidators: true }
  );
  if (!course) throw new AppError('Course not found or unauthorized', 404);
  return course;
};

const deleteCourse = async (courseId, teacherId) => {
  const course = await Course.findOneAndDelete({ _id: courseId, teacherRef: teacherId });
  if (!course) throw new AppError('Course not found or unauthorized', 404);
  return course;
};

const publishCourse = async (courseId, teacherId, isPublished = true) => {
  const course = await Course.findOneAndUpdate(
    { _id: courseId, teacherRef: teacherId },
    { $set: { published: isPublished, status: isPublished ? 'Published' : 'Draft' } },
    { new: true }
  );
  if (!course) throw new AppError('Course not found or unauthorized', 404);
  return course;
};

const getTeacherCourses = async (teacherId) => {
  return await Course.find({ teacherRef: teacherId })
    .populate('classRef', 'name number')
    .populate('subjectRef', 'name')
    .sort({ createdAt: -1 });
};


const getAllCourses = async (query = {}) => {
  const { search, classRef, subjectRef, difficultyLevel, limit = 10, page = 1 } = query;
  
  const filter = { published: true, status: 'Published' };
  
  if (search) {
    filter.title = { $regex: search, $options: 'i' };
  }
  if (classRef) filter.classRef = classRef;
  if (subjectRef) filter.subjectRef = subjectRef;
  if (difficultyLevel && difficultyLevel !== 'All') filter.difficultyLevel = difficultyLevel;

  const skip = (page - 1) * limit;

  const courses = await Course.find(filter)
    .populate('teacherRef', 'fullName profileImage')
    .populate('classRef', 'name number')
    .populate('subjectRef', 'name')
    .skip(skip)
    .limit(Number(limit))
    .sort({ createdAt: -1 });

  const total = await Course.countDocuments(filter);

  return { courses, total, page: Number(page), totalPages: Math.ceil(total / limit) };
};

const getCourseDetails = async (courseId) => {
  const course = await Course.findById(courseId)
    .populate('teacherRef', 'fullName profileImage bio qualification')
    .populate('classRef', 'name number')
    .populate('subjectRef', 'name');
    
  if (!course) throw new AppError('Course not found', 404);
  return course;
};

module.exports = {
  createCourse, updateCourse, deleteCourse, publishCourse, getTeacherCourses,
  getAllCourses, getCourseDetails
};
