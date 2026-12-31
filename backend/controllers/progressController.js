const mongoose = require('mongoose');
const Progress = require('../models/Progress/Progress');
const Enrollment = require('../models/Enrollment/Enrollment');
const Lesson = require('../models/Lesson/Lesson');
const Chapter = require('../models/Chapter/Chapter');
const Topic = require('../models/Topic/Topic');
const WatchHistory = require('../models/WatchHistory/WatchHistory');
const responseFormatter = require('../utils/responseFormatter');
const { BadRequestError } = require('../utils/AppError');

const getUserId = (req) => req.user?.id || req.user?._id;
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const markComplete = async (req, res) => {
  const studentId = getUserId(req);
  const { lessonId } = req.params;
  const { courseId } = req.body;

  if (!isValidObjectId(lessonId) || !isValidObjectId(courseId)) {
    throw new BadRequestError('Valid lessonId and courseId are required');
  }

  let progress = await Progress.findOne({ studentRef: studentId, courseRef: courseId });
  if (!progress) {
    progress = new Progress({ studentRef: studentId, courseRef: courseId, completedLessons: [] });
  }

  if (!progress.completedLessons.some((id) => id.toString() === lessonId)) {
    progress.completedLessons.push(lessonId);
  }

  // Compute real total lesson count in this course
  const chapters = await Chapter.find({ courseRef: courseId }).select('_id').lean();
  const topics = await Topic.find({ chapterRef: { $in: chapters.map((c) => c._id) } }).select('_id').lean();
  const totalLessons = await Lesson.countDocuments({
    $or: [{ courseRef: courseId }, { topicRef: { $in: topics.map((t) => t._id) } }]
  });
  const denominator = totalLessons > 0 ? totalLessons : Math.max(1, progress.completedLessons.length);
  progress.completionPercentage = Math.min(100, Math.round((progress.completedLessons.length / denominator) * 100));
  progress.lastWatchedLesson = lessonId;
  await progress.save();

  await Enrollment.findOneAndUpdate(
    { student: studentId, course: courseId },
    {
      $addToSet: { completedLessons: lessonId },
      progressPercentage: progress.completionPercentage,
      status: progress.completionPercentage === 100 ? 'Completed' : 'Active'
    },
    { returnDocument: 'after' }
  );

  res.status(200).json(responseFormatter.success('Lesson marked as complete', progress));
};

const getCourseProgress = async (req, res) => {
  if (!isValidObjectId(req.params.courseId)) throw new BadRequestError('Invalid courseId');
  const progress = await Progress.findOne({
    studentRef: getUserId(req),
    courseRef: req.params.courseId
  }).lean();
  res.status(200).json(
    responseFormatter.success(
      'Course progress fetched',
      progress || { completedLessons: [], completionPercentage: 0 }
    )
  );
};

const updateWatchHistory = async (req, res) => {
  if (!isValidObjectId(req.params.lessonId)) throw new BadRequestError('Invalid lessonId');
  const studentId = getUserId(req);
  const { watchedDuration = 0, lastPosition = 0 } = req.body;

  let history = await WatchHistory.findOne({ studentRef: studentId, lessonRef: req.params.lessonId });
  if (!history) {
    history = new WatchHistory({ studentRef: studentId, lessonRef: req.params.lessonId });
  }
  if (Number(watchedDuration) > (history.watchedDuration || 0)) {
    history.watchedDuration = Number(watchedDuration);
  }
  history.lastPosition = Number(lastPosition) || 0;
  history.lastViewedDate = new Date();
  await history.save();

  res.status(200).json(responseFormatter.success('Watch history updated', history));
};

module.exports = {
  markComplete,
  getCourseProgress,
  updateWatchHistory
};
