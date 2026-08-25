const quizAttemptService = require('../services/quizAttemptService');
const responseFormatter = require('../utils/responseFormatter');

const startQuiz = async (req, res) => {
  const attempt = await quizAttemptService.startQuiz(req.user.id, req.params.quizId);
  res.status(200).json(responseFormatter.success('Quiz started successfully', attempt));
};

const autoSave = async (req, res) => {
  const result = await quizAttemptService.autoSaveAttempt(req.user.id, req.params.quizId, req.body);
  res.status(200).json(responseFormatter.success('Progress saved', result));
};

const submitQuiz = async (req, res) => {
  const result = await quizAttemptService.submitQuiz(req.user.id, req.params.quizId);
  res.status(200).json(responseFormatter.success('Quiz submitted successfully', result));
};

const getQuizResult = async (req, res) => {
  const result = await quizAttemptService.getQuizResult(req.user.id, req.params.quizId);
  res.status(200).json(responseFormatter.success('Result fetched', result));
};

module.exports = {
  startQuiz, autoSave, submitQuiz, getQuizResult
};
