const Lesson = require('../models/Lesson/Lesson');
const Video = require('../models/Video/Video');
const Notes = require('../models/Notes/Notes');
const AppError = require('../utils/AppError');

const createLesson = async (teacherId, lessonData) => {
  
  
  const lesson = new Lesson(lessonData);
  await lesson.save();
  return lesson;
};

const getCourseLessons = async (courseId) => {
  
  
  
  
  const Chapter = require('../models/Chapter/Chapter');
  const Topic = require('../models/Topic/Topic');
  
  const chapters = await Chapter.find({ courseRef: courseId }).select('_id');
  const chapterIds = chapters.map(c => c._id);
  const topics = await Topic.find({ chapterRef: { $in: chapterIds } }).select('_id');
  const topicIds = topics.map(t => t._id);

  return await Lesson.find({ topicRef: { $in: topicIds } })
    .populate('videoRef')
    .populate('notesRef')
    .sort({ sequenceNumber: 1 });
};

const getLessonDetails = async (lessonId) => {
  const lesson = await Lesson.findById(lessonId)
    .populate('videoRef')
    .populate('notesRef');
  if (!lesson) throw new AppError('Lesson not found', 404);
  return lesson;
};

const updateLesson = async (teacherId, lessonId, updateData) => {
  const lesson = await Lesson.findByIdAndUpdate(lessonId, updateData, { returnDocument: 'after', runValidators: true });
  if (!lesson) throw new AppError('Lesson not found', 404);
  return lesson;
};

const deleteLesson = async (teacherId, lessonId) => {
  const lesson = await Lesson.findByIdAndDelete(lessonId);
  if (!lesson) throw new AppError('Lesson not found', 404);
  return lesson;
};

const uploadVideo = async (teacherId, lessonId, videoData) => {
  const video = new Video({ ...videoData, lessonRef: lessonId });
  await video.save();
  await Lesson.findByIdAndUpdate(lessonId, { videoRef: video._id });
  return video;
};

const uploadNotes = async (teacherId, lessonId, notesData) => {
  const notes = new Notes({ ...notesData, lessonRef: lessonId, uploadedBy: teacherId });
  await notes.save();
  await Lesson.findByIdAndUpdate(lessonId, { notesRef: notes._id });
  return notes;
};

module.exports = {
  createLesson, getCourseLessons, getLessonDetails, updateLesson, deleteLesson,
  uploadVideo, uploadNotes
};
