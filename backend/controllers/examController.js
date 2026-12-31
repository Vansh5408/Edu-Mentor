const mongoose = require('mongoose');
const Exam = require('../models/Exam');
const ExamAttempt = require('../models/ExamAttempt');
const ExamResult = require('../models/ExamResult');
const examEngine = require('../services/examEngine');
const adaptiveEngine = require('../services/adaptiveEngine');
const { NotFoundError, BadRequestError, ForbiddenError } = require('../utils/AppError');
const logger = require('../utils/logger');

const getUserId = (req) => req.user?.id || req.user?._id;
const isTeacherOrAdmin = (req) => ['teacher', 'admin'].includes(String(req.user?.role || '').toLowerCase());
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const pickExamFields = (body = {}) => {
  const fields = [
    'title', 'description', 'board', 'classLevel', 'subject', 'type',
    'instructions', 'startDate', 'endDate', 'timeLimit', 'attemptsAllowed',
    'isAdaptive', 'randomizeQuestions', 'randomizeSections', 'autoSubmit',
    'calculatorPermission', 'openBookMode', 'passingPercentage',
    'templateId', 'questionPoolSize', 'blueprintId', 'status'
  ];
  const out = {};
  for (const key of fields) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  return out;
};

exports.createExam = async (req, res, next) => {
  try {
    const exam = new Exam({
      ...pickExamFields(req.body),
      createdBy: getUserId(req),
      tenantId: req.tenant?._id
    });
    await exam.save();
    res.status(201).json({ success: true, message: 'Exam created successfully', data: exam });
  } catch (error) {
    logger.error('Error creating exam:', error);
    next(error);
  }
};

exports.getExams = async (req, res, next) => {
  try {
    const filter = isTeacherOrAdmin(req) && req.query.includeDrafts === 'true'
      ? {}
      : { status: 'published' };
    if (req.query.board) filter.board = String(req.query.board).toUpperCase();
    if (req.query.classLevel) filter.classLevel = String(req.query.classLevel);
    if (req.query.subject) filter.subject = req.query.subject;

    const exams = await Exam.find(filter).sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, message: 'Exams fetched', data: exams });
  } catch (error) {
    logger.error('Error fetching exams:', error);
    next(error);
  }
};

exports.getExamDetails = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid exam ID');
    const exam = await Exam.findById(req.params.id).lean();
    if (!exam) throw new NotFoundError('Exam not found');
    if (!isTeacherOrAdmin(req) && exam.status !== 'published') {
      throw new ForbiddenError('Exam is not published');
    }
    res.status(200).json({ success: true, message: 'Exam details fetched', data: exam });
  } catch (error) {
    next(error);
  }
};

exports.startExam = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid exam ID');
    const exam = await Exam.findById(req.params.id);
    if (!exam) throw new NotFoundError('Exam not found');
    if (exam.status !== 'published') throw new ForbiddenError('Exam is not available');

    const studentId = getUserId(req);
    const attempts = await ExamAttempt.countDocuments({ examId: exam._id, studentId });
    if (exam.attemptsAllowed > 0 && attempts >= exam.attemptsAllowed) {
      throw new BadRequestError('Maximum attempts reached for this exam.');
    }

    const attempt = new ExamAttempt({
      examId: exam._id,
      studentId,
      tenantId: req.tenant?._id,
      status: 'in_progress',
      responses: []
    });
    await attempt.save();

    let firstQuestion = null;
    if (exam.isAdaptive) {
      firstQuestion = await adaptiveEngine.getNextQuestion(0, exam.blueprintId, []);
      if (firstQuestion) {
        const safeQ = firstQuestion.toObject ? firstQuestion.toObject() : { ...firstQuestion };
        if (safeQ.content && typeof safeQ.content === 'object') {
          delete safeQ.content.correctAnswer;
        }
        delete safeQ.explanation;
        firstQuestion = safeQ;
      }
    }

    res.status(201).json({ success: true, message: 'Exam started', data: { attempt, firstQuestion } });
  } catch (error) {
    logger.error('Error starting exam:', error);
    next(error);
  }
};

exports.submitExam = async (req, res, next) => {
  try {
    const { attemptId, responses } = req.body;
    if (!attemptId || !isValidObjectId(attemptId)) {
      throw new BadRequestError('Valid attemptId is required');
    }

    const attempt = await ExamAttempt.findById(attemptId);
    if (!attempt) throw new NotFoundError('Exam attempt not found');

    if (!isTeacherOrAdmin(req) && attempt.studentId.toString() !== String(getUserId(req))) {
      throw new ForbiddenError('You can only submit your own exam attempt');
    }

    if (Array.isArray(responses) && attempt.status !== 'submitted') {
      attempt.responses = responses;
      await attempt.save();
    }

    const result = await examEngine.submitExam(attemptId);
    res.status(200).json({ success: true, message: 'Exam submitted', data: result });
  } catch (error) {
    logger.error('Error submitting exam:', error);
    next(error);
  }
};

exports.getMyExamAttempts = async (req, res, next) => {
  try {
    const studentId = getUserId(req);
    const attempts = await ExamAttempt.find({ studentId })
      .populate('examId', 'title board classLevel subject type timeLimit')
      .sort({ createdAt: -1 })
      .lean();
    res.status(200).json({ success: true, message: 'Exam attempts fetched', data: attempts });
  } catch (error) {
    next(error);
  }
};

exports.getExamResult = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid exam ID');
    const studentId = isTeacherOrAdmin(req) && req.query.studentId ? req.query.studentId : getUserId(req);
    const result = await ExamResult.findOne({ examId: req.params.id, studentId })
      .sort({ createdAt: -1 })
      .lean();
    if (!result) throw new NotFoundError('Exam result not found');
    res.status(200).json({ success: true, message: 'Exam result fetched', data: result });
  } catch (error) {
    next(error);
  }
};
