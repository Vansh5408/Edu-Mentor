const Exam = require('../models/Exam');
const ExamAttempt = require('../models/ExamAttempt');
const ExamResult = require('../models/ExamResult');
const examEngine = require('../services/examEngine');
const adaptiveEngine = require('../services/adaptiveEngine');
const { NotFoundError, BadRequestError } = require('../utils/AppError');
const logger = require('../utils/logger');

exports.createExam = async (req, res, next) => {
  try {
    const exam = new Exam({
      ...req.body,
      createdBy: req.user._id,
      tenantId: req.tenant?._id
    });
    await exam.save();
    res.status(201).json({ success: true, data: exam });
  } catch (error) {
    logger.error('Error creating exam:', error);
    next(error);
  }
};

exports.getExams = async (req, res, next) => {
  try {
    const exams = await Exam.find({ status: 'published' }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: exams });
  } catch (error) {
    logger.error('Error fetching exams:', error);
    next(error);
  }
};

exports.getExamDetails = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) throw new NotFoundError('Exam not found');
    res.status(200).json({ success: true, data: exam });
  } catch (error) {
    next(error);
  }
};

exports.startExam = async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) throw new NotFoundError('Exam not found');

    
    const attempts = await ExamAttempt.countDocuments({ examId: exam._id, studentId: req.user._id });
    if (exam.attemptsAllowed > 0 && attempts >= exam.attemptsAllowed) {
        throw new BadRequestError('Maximum attempts reached for this exam.');
    }

    const attempt = new ExamAttempt({
        examId: exam._id,
        studentId: req.user._id,
        tenantId: req.tenant?._id,
        status: 'in_progress',
        responses: []
    });
    
    await attempt.save();

    let firstQuestion = null;
    if (exam.isAdaptive) {
        
        firstQuestion = await adaptiveEngine.getNextQuestion(0, exam.blueprintId, []);
    }

    res.status(201).json({ success: true, data: { attempt, firstQuestion } });
  } catch (error) {
    logger.error('Error starting exam:', error);
    next(error);
  }
};

exports.submitExam = async (req, res, next) => {
  try {
    const { attemptId } = req.body;
    
    if (!attemptId) throw new BadRequestError('attemptId is required');

    const result = await examEngine.submitExam(attemptId);

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    logger.error('Error submitting exam:', error);
    next(error);
  }
};
