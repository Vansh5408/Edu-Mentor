const Progress = require('../models/Progress/Progress');
const WatchHistory = require('../models/WatchHistory/WatchHistory');
const Enrollment = require('../models/Enrollment/Enrollment');
const Course = require('../models/Course/Course');
const AppError = require('../utils/AppError');

const markLessonComplete = async (studentId, lessonId, courseId) => {
  let progress = await Progress.findOne({ studentRef: studentId, courseRef: courseId });
  
  if (!progress) {
    progress = new Progress({ studentRef: studentId, courseRef: courseId });
  }

  
  if (!progress.completedLessons.includes(lessonId)) {
    progress.completedLessons.push(lessonId);
  }

  
  
  const course = await Course.findById(courseId);
  
  
  
  progress.completionPercentage = Math.min(100, Math.round((progress.completedLessons.length / 10) * 100));
  progress.lastWatchedLesson = lessonId;
  await progress.save();

  
  await Enrollment.findOneAndUpdate(
    { student: studentId, course: courseId },
    { 
      $addToSet: { completedLessons: lessonId },
      progressPercentage: progress.completionPercentage,
      status: progress.completionPercentage === 100 ? 'Completed' : 'Active'
    }
  );

  return progress;
};

const getCourseProgress = async (studentId, courseId) => {
  const progress = await Progress.findOne({ studentRef: studentId, courseRef: courseId });
  return progress || { completedLessons: [], completionPercentage: 0 };
};

const updateWatchHistory = async (studentId, lessonId, data) => {
  const { watchedDuration, lastPosition } = data;
  let history = await WatchHistory.findOne({ studentRef: studentId, lessonRef: lessonId });
  
  if (!history) {
    history = new WatchHistory({ studentRef: studentId, lessonRef: lessonId });
  }

  if (watchedDuration > history.watchedDuration) history.watchedDuration = watchedDuration;
  history.lastPosition = lastPosition;
  history.lastViewedDate = Date.now();
  
  await history.save();
  return history;
};

module.exports = {
  markLessonComplete,
  getCourseProgress,
  updateWatchHistory
};
