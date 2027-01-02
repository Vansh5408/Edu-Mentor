const ExamResult = require('../models/ExamResult');
const ExamAttempt = require('../models/ExamAttempt');
const Exam = require('../models/Exam');
const QuestionBank = require('../models/QuestionBank');
const logger = require('../utils/logger');

class ExamEngine {
  
  async submitExam(attemptId) {
    const attempt = await ExamAttempt.findById(attemptId).populate('examId');
    if (!attempt) throw new Error('Attempt not found');
    
    if (attempt.status === 'submitted') return attempt; 

    const exam = attempt.examId;
    
    let totalMarks = 0;
    let marksObtained = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let attemptedCount = 0;

    
    const questionIds = attempt.responses.map(r => r.questionId);
    const questions = await QuestionBank.find({ _id: { $in: questionIds } });
    
    const questionMap = {};
    questions.forEach(q => { questionMap[q._id.toString()] = q; });

    for (let response of attempt.responses) {
       if (!response.questionId) continue;
       const question = questionMap[response.questionId.toString()];
       if (!question) continue;

       const qMarks = question.metadata?.marks ?? 1;
       const qNegMarks = question.metadata?.negativeMarks ?? 0;
       totalMarks += qMarks;

       const isAnswered =
         response.answer !== undefined &&
         response.answer !== null &&
         response.answer !== '' &&
         !(Array.isArray(response.answer) && response.answer.length === 0);

       if (isAnswered) {
           attemptedCount++;
           const isCorrect = this._evaluateAnswer(response.answer, question.content?.correctAnswer, question.type);
           response.isCorrect = isCorrect;

           if (isCorrect) {
               response.marksAwarded = qMarks;
               marksObtained += qMarks;
               correctCount++;
           } else {
               response.marksAwarded = -qNegMarks;
               marksObtained -= qNegMarks;
               wrongCount++;
           }
       } else {
           response.isCorrect = false;
           response.marksAwarded = 0;
       }
    }

    attempt.status = 'submitted';
    attempt.endTime = new Date();
    await attempt.save();

    const percentage = totalMarks > 0 ? (marksObtained / totalMarks) * 100 : 0;
    const isPass = percentage >= (exam?.passingPercentage ?? 40);

    const result = new ExamResult({
        attemptId: attempt._id,
        examId: exam._id,
        studentId: attempt.studentId,
        tenantId: attempt.tenantId,
        totalMarks,
        marksObtained,
        percentage,
        isPass,
        totalQuestions: attempt.responses.length,
        attemptedQuestions: attemptedCount,
        correctAnswers: correctCount,
        wrongAnswers: wrongCount
    });

    await result.save();
    return result;
  }

  _evaluateAnswer(studentAnswer, correctAnswer, questionType) {
    if (questionType === 'multiple_choice' || questionType === 'true_false') {
        return studentAnswer === correctAnswer;
    }

    return studentAnswer === correctAnswer;
  }

}

module.exports = new ExamEngine();
