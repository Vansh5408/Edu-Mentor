const Course = require('../models/Course/Course');
const AppError = require('../utils/AppError');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const ALLOWED_COURSE_FIELDS = [
  'title',
  'description',
  'thumbnail',
  'bannerImage',
  'board',
  'classLevel',
  'subject',
  'classRef',
  'subjectRef',
  'difficultyLevel',
  'language',
  'duration',
  'status',
  'published',
  'isPublished'
];

const pickAllowed = (source, allowedKeys) => {
  const result = {};
  if (!source || typeof source !== 'object' || Array.isArray(source)) return result;
  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
};

const createCourse = async (courseData, teacherId) => {
  const payload = pickAllowed(courseData, ALLOWED_COURSE_FIELDS);
  const course = new Course({ ...payload, teacherRef: teacherId });
  await course.save();
  return course;
};

const updateCourse = async (courseId, teacherId, updateData) => {
  const payload = pickAllowed(updateData, ALLOWED_COURSE_FIELDS);
  const course = await Course.findOneAndUpdate(
    { _id: courseId, teacherRef: teacherId },
    { $set: payload },
    { returnDocument: 'after', runValidators: true }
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
    { $set: { published: Boolean(isPublished), isPublished: Boolean(isPublished), status: isPublished ? 'Published' : 'Draft' } },
    { returnDocument: 'after', runValidators: true }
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
  
  if (typeof search === 'string' && search.trim()) {
    filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }
  if (typeof classRef === 'string' && classRef.trim()) filter.classRef = classRef.trim();
  if (typeof subjectRef === 'string' && subjectRef.trim()) filter.subjectRef = subjectRef.trim();
  if (typeof difficultyLevel === 'string' && difficultyLevel.trim() && difficultyLevel !== 'All') {
    filter.difficultyLevel = difficultyLevel.trim();
  }

  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (safePage - 1) * safeLimit;

  const courses = await Course.find(filter)
    .populate('teacherRef', 'fullName profileImage')
    .populate('classRef', 'name number')
    .populate('subjectRef', 'name')
    .skip(skip)
    .limit(safeLimit)
    .sort({ createdAt: -1 });

  const total = await Course.countDocuments(filter);

  return { courses, total, page: safePage, totalPages: Math.ceil(total / safeLimit) };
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
