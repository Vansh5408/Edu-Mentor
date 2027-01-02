const Quiz = require('../models/Quiz/Quiz');
const Question = require('../models/Quiz/Question');
const QuestionBank = require('../models/Quiz/QuestionBank');
const AppError = require('../utils/AppError');



const createQuiz = async (teacherId, quizData) => {
  const quiz = new Quiz({ ...quizData, createdBy: teacherId });
  await quiz.save();
  return quiz;
};

const getQuizzesForCourse = async (courseId, isStudent = false) => {
  const filter = { courseRef: courseId };
  if (isStudent) {
    filter.status = 'Active';
    filter.published = true;
    
  }
  return await Quiz.find(filter).sort({ createdAt: -1 });
};

const getQuizById = async (quizId) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) throw new AppError('Quiz not found', 404);
  return quiz;
};

const updateQuiz = async (teacherId, quizId, updateData) => {
  const quiz = await Quiz.findOneAndUpdate(
    { _id: quizId, createdBy: teacherId },
    updateData,
    { returnDocument: 'after', runValidators: true }
  );
  if (!quiz) throw new AppError('Quiz not found or unauthorized', 404);
  return quiz;
};

const deleteQuiz = async (teacherId, quizId) => {
  const quiz = await Quiz.findOneAndDelete({ _id: quizId, createdBy: teacherId });
  if (!quiz) throw new AppError('Quiz not found or unauthorized', 404);
  
  
  await Question.deleteMany({ quizRef: quizId });
  return quiz;
};



const addQuestionToQuiz = async (teacherId, quizId, questionData) => {
  
  const quiz = await Quiz.findOne({ _id: quizId, createdBy: teacherId });
  if (!quiz) throw new AppError('Quiz not found or unauthorized', 404);

  const question = new Question({ ...questionData, quizRef: quizId });
  await question.save();
  return question;
};

const getQuizQuestions = async (quizId) => {
  return await Question.find({ quizRef: quizId }).sort({ order: 1 });
};

const updateQuestion = async (teacherId, questionId, updateData) => {
  
  const question = await Question.findByIdAndUpdate(questionId, updateData, { returnDocument: 'after', runValidators: true });
  if (!question) throw new AppError('Question not found', 404);
  return question;
};

const deleteQuestion = async (teacherId, questionId) => {
  const question = await Question.findByIdAndDelete(questionId);
  if (!question) throw new AppError('Question not found', 404);
  return question;
};

module.exports = {
  createQuiz, getQuizzesForCourse, getQuizById, updateQuiz, deleteQuiz,
  addQuestionToQuiz, getQuizQuestions, updateQuestion, deleteQuestion
};
