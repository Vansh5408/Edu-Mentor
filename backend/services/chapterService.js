const Chapter = require('../models/Chapter/Chapter');
const Course = require('../models/Course/Course');
const AppError = require('../utils/AppError');

const verifyCourseOwnership = async (courseId, teacherId) => {
  const course = await Course.findOne({ _id: courseId, teacherRef: teacherId });
  if (!course) throw new AppError('Course not found or unauthorized', 404);
  return course;
};

const createChapter = async (courseId, teacherId, chapterData) => {
  await verifyCourseOwnership(courseId, teacherId);
  const chapter = new Chapter({ ...chapterData, courseRef: courseId });
  await chapter.save();
  
  await Course.findByIdAndUpdate(courseId, { $inc: { totalChapters: 1 } });
  return chapter;
};

const getChaptersForCourse = async (courseId) => {
  return await Chapter.find({ courseRef: courseId }).sort({ sequenceNumber: 1 });
};

const updateChapter = async (chapterId, courseId, teacherId, updateData) => {
  await verifyCourseOwnership(courseId, teacherId);
  const chapter = await Chapter.findOneAndUpdate(
    { _id: chapterId, courseRef: courseId },
    { $set: updateData },
    { returnDocument: 'after', runValidators: true }
  );
  if (!chapter) throw new AppError('Chapter not found', 404);
  return chapter;
};

const deleteChapter = async (chapterId, courseId, teacherId) => {
  await verifyCourseOwnership(courseId, teacherId);
  const chapter = await Chapter.findOneAndDelete({ _id: chapterId, courseRef: courseId });
  if (!chapter) throw new AppError('Chapter not found', 404);
  
  await Course.findByIdAndUpdate(courseId, { $inc: { totalChapters: -1 } });
  return chapter;
};

module.exports = { createChapter, getChaptersForCourse, updateChapter, deleteChapter };
