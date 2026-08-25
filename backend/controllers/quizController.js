const quizService = require('../services/quizService');
const responseFormatter = require('../utils/responseFormatter');


const createQuiz = async (req, res) => {
  const quiz = await quizService.createQuiz(req.user.id, req.body);
  res.status(201).json(responseFormatter.success('Quiz created successfully', quiz));
};

const getQuizzesForCourse = async (req, res) => {
  const isStudent = req.user.role === 'Student';
  const quizzes = await quizService.getQuizzesForCourse(req.params.courseId, isStudent);
  res.status(200).json(responseFormatter.success('Quizzes fetched', quizzes));
};

const getQuizById = async (req, res) => {
  const quiz = await quizService.getQuizById(req.params.id);
  res.status(200).json(responseFormatter.success('Quiz fetched', quiz));
};

const updateQuiz = async (req, res) => {
  const quiz = await quizService.updateQuiz(req.user.id, req.params.id, req.body);
  res.status(200).json(responseFormatter.success('Quiz updated', quiz));
};

const deleteQuiz = async (req, res) => {
  await quizService.deleteQuiz(req.user.id, req.params.id);
  res.status(200).json(responseFormatter.success('Quiz deleted', null));
};


const addQuestion = async (req, res) => {
  const question = await quizService.addQuestionToQuiz(req.user.id, req.params.quizId, req.body);
  res.status(201).json(responseFormatter.success('Question added', question));
};

const getQuizQuestions = async (req, res) => {
  const questions = await quizService.getQuizQuestions(req.params.quizId);
  res.status(200).json(responseFormatter.success('Questions fetched', questions));
};

const updateQuestion = async (req, res) => {
  const question = await quizService.updateQuestion(req.user.id, req.params.id, req.body);
  res.status(200).json(responseFormatter.success('Question updated', question));
};

const deleteQuestion = async (req, res) => {
  await quizService.deleteQuestion(req.user.id, req.params.id);
  res.status(200).json(responseFormatter.success('Question deleted', null));
};

module.exports = {
  createQuiz, getQuizzesForCourse, getQuizById, updateQuiz, deleteQuiz,
  addQuestion, getQuizQuestions, updateQuestion, deleteQuestion
};
