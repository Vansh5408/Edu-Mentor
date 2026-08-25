const progressService = require('../services/progressService');
const responseFormatter = require('../utils/responseFormatter');

const markComplete = async (req, res) => {
  const { courseId } = req.body;
  const progress = await progressService.markLessonComplete(req.user.id, req.params.lessonId, courseId);
  res.status(200).json(responseFormatter.success('Lesson marked as complete', progress));
};

const getCourseProgress = async (req, res) => {
  const progress = await progressService.getCourseProgress(req.user.id, req.params.courseId);
  res.status(200).json(responseFormatter.success('Course progress fetched', progress));
};

const updateWatchHistory = async (req, res) => {
  const history = await progressService.updateWatchHistory(req.user.id, req.params.lessonId, req.body);
  res.status(200).json(responseFormatter.success('Watch history updated', history));
};

module.exports = {
  markComplete,
  getCourseProgress,
  updateWatchHistory
};
