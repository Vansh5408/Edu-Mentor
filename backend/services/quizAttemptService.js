const Quiz = require('../models/Quiz/Quiz');
const Question = require('../models/Quiz/Question');
const QuizAttempt = require('../models/Quiz/QuizAttempt');
const QuizResult = require('../models/Quiz/QuizResult');
const AppError = require('../utils/AppError');

const startQuiz = async (studentId, quizId) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz || quiz.status !== 'Active' || !quiz.published) {
    throw new AppError('Quiz is not available', 403);
  }

  
  let attempt = await QuizAttempt.findOne({ studentRef: studentId, quizRef: quizId });
  
  if (attempt && attempt.status === 'In Progress') {
    
    const timeElapsed = (Date.now() - attempt.startedAt.getTime()) / 1000;
    const timeLimit = quiz.duration * 60;
    if (timeElapsed >= timeLimit) {
      await autoSubmitQuiz(attempt._id);
      throw new AppError('Time limit exceeded. Quiz auto-submitted.', 403);
    }
    
    attempt.remainingTime = Math.max(0, timeLimit - timeElapsed);
    await attempt.save();
    return attempt;
  }

  if (attempt && attempt.status !== 'In Progress') {
    throw new AppError('You have already attempted this quiz.', 403);
  }

  
  attempt = new QuizAttempt({
    studentRef: studentId,
    quizRef: quizId,
    remainingTime: quiz.duration * 60, 
    startedAt: Date.now()
  });

  await attempt.save();
  return attempt;
};

const autoSaveAttempt = async (studentId, quizId, payload) => {
  const { currentQuestionIndex, answers, markedForReview, visitedQuestions } = payload;
  
  const attempt = await QuizAttempt.findOne({ studentRef: studentId, quizRef: quizId });
  if (!attempt || attempt.status !== 'In Progress') {
    throw new AppError('No active quiz attempt found', 404);
  }

  const quiz = await Quiz.findById(quizId);
  const timeElapsed = (Date.now() - attempt.startedAt.getTime()) / 1000;
  const timeLimit = quiz.duration * 60;

  if (timeElapsed >= timeLimit) {
    await autoSubmitQuiz(attempt._id);
    return { status: 'Auto-Submitted' };
  }

  attempt.currentQuestionIndex = currentQuestionIndex;
  attempt.answers = answers;
  attempt.markedForReview = markedForReview;
  attempt.visitedQuestions = visitedQuestions;
  attempt.remainingTime = Math.max(0, timeLimit - timeElapsed);

  await attempt.save();
  return attempt;
};

const submitQuiz = async (studentId, quizId) => {
  const attempt = await QuizAttempt.findOne({ studentRef: studentId, quizRef: quizId });
  if (!attempt || attempt.status !== 'In Progress') {
    throw new AppError('No active quiz attempt found', 404);
  }
  return await autoSubmitQuiz(attempt._id);
};


const autoSubmitQuiz = async (attemptId) => {
  const attempt = await QuizAttempt.findById(attemptId).populate('quizRef');
  const quiz = attempt.quizRef;
  const questions = await Question.find({ quizRef: quiz._id });

  let correctAnswers = 0;
  let wrongAnswers = 0;
  let skipped = 0;
  let marksObtained = 0;

  
  questions.forEach(q => {
    const studentAnswerIds = attempt.answers.get(q._id.toString()) || [];
    
    if (studentAnswerIds.length === 0) {
      skipped++;
    } else {
      
      const correctOptionIds = q.options.filter(o => o.isCorrect).map(o => o._id.toString());
      
      
      const isCorrect = studentAnswerIds.length === correctOptionIds.length && 
                        studentAnswerIds.every(id => correctOptionIds.includes(id));
      
      if (isCorrect) {
        correctAnswers++;
        marksObtained += q.marks;
      } else {
        wrongAnswers++;
        if (quiz.negativeMarking) {
          marksObtained -= quiz.negativeMarksPerQuestion;
        }
      }
    }
  });

  const totalQuestions = questions.length;
  const maximumMarks = quiz.maximumMarks || (totalQuestions * 1); 
  const percentage = Math.max(0, (marksObtained / maximumMarks) * 100);
  const accuracy = (correctAnswers + wrongAnswers) > 0 
    ? (correctAnswers / (correctAnswers + wrongAnswers)) * 100 
    : 0;
  const timeTaken = Math.floor((Date.now() - attempt.startedAt.getTime()) / 1000);

  attempt.status = 'Submitted';
  attempt.submittedAt = Date.now();
  await attempt.save();

  const result = new QuizResult({
    studentRef: attempt.studentRef,
    quizRef: quiz._id,
    attemptRef: attempt._id,
    totalQuestions,
    correctAnswers,
    wrongAnswers,
    skipped,
    marks: marksObtained,
    maximumMarks,
    percentage,
    timeTaken,
    accuracy,
    passed: marksObtained >= quiz.passingMarks
  });

  await result.save();
  return result;
};

const getQuizResult = async (studentId, quizId) => {
  const result = await QuizResult.findOne({ studentRef: studentId, quizRef: quizId });
  if (!result) throw new AppError('Result not found', 404);
  return result;
};

module.exports = {
  startQuiz, autoSaveAttempt, submitQuiz, getQuizResult
};
