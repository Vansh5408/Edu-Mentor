const mongoose = require('mongoose');
const Progress = require('../models/Progress/Progress');
const Enrollment = require('../models/Enrollment/Enrollment');
const Lesson = require('../models/Lesson/Lesson');
const Chapter = require('../models/Chapter/Chapter');
const Topic = require('../models/Topic/Topic');
const WatchHistory = require('../models/WatchHistory/WatchHistory');
const responseFormatter = require('../utils/responseFormatter');
const { BadRequestError, NotFoundError, ForbiddenError } = require('../utils/AppError');

const getUserId = (req) => req.user?.id || req.user?._id;
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const resolveLessonCourseId = (lesson) => {
  if (!lesson) return null;
  if (lesson.courseRef) return String(lesson.courseRef);
  if (lesson.topicRef?.chapterRef?.courseRef) return String(lesson.topicRef.chapterRef.courseRef);
  if (lesson.chapterRef?.courseRef) return String(lesson.chapterRef.courseRef);
  return null;
};

const markComplete = async (req, res) => {
  const studentId = getUserId(req);
  const { lessonId } = req.params;
  const { courseId } = req.body;

  if (!isValidObjectId(lessonId) || !isValidObjectId(courseId)) {
    throw new BadRequestError('Valid lessonId and courseId are required');
  }

  const enrollment = await Enrollment.findOne({
    student: studentId,
    course: courseId,
    status: { $in: ['Active', 'Completed'] }
  }).lean();
  if (!enrollment) {
    throw new ForbiddenError('You must be actively enrolled in this course to update progress');
  }

  const lesson = await Lesson.findById(lessonId)
    .populate({
      path: 'topicRef',
      select: 'chapterRef',
      populate: { path: 'chapterRef', select: 'courseRef' }
    })
    .populate({ path: 'chapterRef', select: 'courseRef' })
    .lean();
  if (!lesson) {
    throw new NotFoundError('Lesson not found');
  }

  const directCourseId = lesson.courseRef ? String(lesson.courseRef) : null;
  const topicCourseId = lesson.topicRef?.chapterRef?.courseRef ? String(lesson.topicRef.chapterRef.courseRef) : null;
  const chapterCourseId = lesson.chapterRef?.courseRef ? String(lesson.chapterRef.courseRef) : null;
  const targetCourseId = String(courseId);

  const belongsToCourse =
    (directCourseId === targetCourseId || topicCourseId === targetCourseId || chapterCourseId === targetCourseId) &&
    (!directCourseId || directCourseId === targetCourseId) &&
    (!topicCourseId || topicCourseId === targetCourseId) &&
    (!chapterCourseId || chapterCourseId === targetCourseId);

  if (!belongsToCourse) {
    throw new BadRequestError('Lesson does not belong to the specified course');
  }

  let progress = await Progress.findOne({ studentRef: studentId, courseRef: courseId });
  if (!progress) {
    progress = new Progress({ studentRef: studentId, courseRef: courseId, completedLessons: [] });
  }

  if (!progress.completedLessons.some((id) => String(id) === String(lessonId))) {
    progress.completedLessons.push(lessonId);
  }

  // Compute real total lesson count in this course
  const chapters = await Chapter.find({ courseRef: courseId }).select('_id').lean();
  const chapterIds = chapters.map((c) => c._id);
  const topics = await Topic.find({ chapterRef: { $in: chapterIds } }).select('_id').lean();
  const totalLessons = await Lesson.countDocuments({
    $or: [
      { courseRef: courseId },
      { chapterRef: { $in: chapterIds } },
      { topicRef: { $in: topics.map((t) => t._id) } }
    ]
  });
  const denominator = totalLessons > 0 ? totalLessons : Math.max(1, progress.completedLessons.length);
  progress.completionPercentage = Math.min(100, Math.round((progress.completedLessons.length / denominator) * 100));
  progress.lastWatchedLesson = lessonId;
  await progress.save();

  await Enrollment.findOneAndUpdate(
    { student: studentId, course: courseId, status: { $in: ['Active', 'Completed'] } },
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
  const studentId = getUserId(req);
  const enrollment = await Enrollment.findOne({
    student: studentId,
    course: req.params.courseId,
    status: { $in: ['Active', 'Completed'] }
  }).lean();
  if (!enrollment) {
    throw new ForbiddenError('You must be actively enrolled in this course to view progress');
  }
  const progress = await Progress.findOne({
    studentRef: studentId,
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

  const parsedWatched = Number(watchedDuration);
  const parsedPosition = Number(lastPosition);
  if (!Number.isFinite(parsedWatched) || parsedWatched < 0) {
    throw new BadRequestError('watchedDuration must be a non-negative number');
  }
  if (!Number.isFinite(parsedPosition) || parsedPosition < 0) {
    throw new BadRequestError('lastPosition must be a non-negative number');
  }

  const lesson = await Lesson.findById(req.params.lessonId)
    .populate({
      path: 'topicRef',
      select: 'chapterRef',
      populate: { path: 'chapterRef', select: 'courseRef' }
    })
    .populate({ path: 'chapterRef', select: 'courseRef' })
    .lean();
  if (!lesson) {
    throw new NotFoundError('Lesson not found');
  }

  const lessonCourseId = resolveLessonCourseId(lesson);
  if (!lesson.isPreview && lessonCourseId) {
    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: lessonCourseId,
      status: { $in: ['Active', 'Completed'] }
    }).lean();
    if (!enrollment) {
      throw new ForbiddenError('You must be actively enrolled in this course to update watch history');
    }
  }

  let history = await WatchHistory.findOne({ studentRef: studentId, lessonRef: req.params.lessonId });
  if (!history) {
    history = new WatchHistory({ studentRef: studentId, lessonRef: req.params.lessonId });
  }
  if (parsedWatched > (history.watchedDuration || 0)) {
    history.watchedDuration = parsedWatched;
  }
  history.lastPosition = parsedPosition;
  history.lastViewedDate = new Date();
  await history.save();

  res.status(200).json(responseFormatter.success('Watch history updated', history));
};

module.exports = {
  markComplete,
  getCourseProgress,
  updateWatchHistory
};
