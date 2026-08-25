const ExamSession = require('../models/ExamSession');
const ProctoringConfiguration = require('../models/ProctoringConfiguration');
const ExamAuditReport = require('../models/ExamAuditReport');
const proctoringEngine = require('../services/proctoringEngine');
const { NotFoundError, BadRequestError } = require('../utils/AppError');
const logger = require('../utils/logger');

exports.startSession = async (req, res, next) => {
  try {
    const { examId, attemptId, deviceInfo, permissions } = req.body;

    const session = new ExamSession({
        examId,
        studentId: req.user._id,
        attemptId,
        tenantId: req.tenant?._id,
        status: 'active',
        deviceInfo,
        permissions
    });

    await session.save();

    res.status(201).json({ success: true, data: session });
  } catch (error) {
    logger.error('Error starting proctoring session:', error);
    next(error);
  }
};

exports.recordEvent = async (req, res, next) => {
    
    try {
        const { sessionId, eventType, metadata } = req.body;
        const event = await proctoringEngine.recordEvent({ sessionId, eventType, metadata });
        res.status(201).json({ success: true, data: event });
    } catch (error) {
        next(error);
    }
};

exports.getSessionDetails = async (req, res, next) => {
    try {
        const session = await ExamSession.findById(req.params.id);
        if (!session) throw new NotFoundError('Session not found');
        res.status(200).json({ success: true, data: session });
    } catch (error) {
        next(error);
    }
};

exports.getAuditReports = async (req, res, next) => {
    try {
        const filter = {};
        if (req.query.examId) filter.examId = req.query.examId;
        
        const reports = await ExamAuditReport.find(filter).populate('studentId', 'name email').sort({ generatedAt: -1 });
        res.status(200).json({ success: true, data: reports });
    } catch (error) {
        next(error);
    }
};

exports.getConfiguration = async (req, res, next) => {
    try {
        let config = await ProctoringConfiguration.findOne({ examId: req.query.examId });
        if (!config) {
            config = await ProctoringConfiguration.findOne({ tenantId: req.tenant?._id, examId: null });
        }
        res.status(200).json({ success: true, data: config });
    } catch (error) {
        next(error);
    }
};

exports.updateConfiguration = async (req, res, next) => {
    try {
        const filter = req.body.examId 
           ? { examId: req.body.examId } 
           : { tenantId: req.tenant?._id, examId: null };

        const config = await ProctoringConfiguration.findOneAndUpdate(
            filter,
            req.body,
            { new: true, upsert: true, runValidators: true }
        );
        res.status(200).json({ success: true, data: config });
    } catch (error) {
        next(error);
    }
};
