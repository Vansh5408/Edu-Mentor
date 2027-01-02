const mongoose = require('mongoose');
const Exam = require('../models/Exam');
const ExamAttempt = require('../models/ExamAttempt');
const ExamSession = require('../models/ExamSession');
const ProctoringConfiguration = require('../models/ProctoringConfiguration');
const ExamAuditReport = require('../models/ExamAuditReport');
const Student = require('../models/Student/Student');
const proctoringEngine = require('../services/proctoringEngine');
const { NotFoundError, BadRequestError, ForbiddenError } = require('../utils/AppError');
const logger = require('../utils/logger');

const getUserId = (req) => req.user?.id || req.user?._id;
const getRole = (req) => String(req.user?.role || '').toLowerCase();
const isAdmin = (req) => ['admin', 'superadmin'].includes(getRole(req));
const isSuperAdmin = (req) => getRole(req) === 'superadmin';
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const canManageExam = (exam, req) => {
    if (!exam) return false;
    if (isSuperAdmin(req)) return true;
    const reqTenantId = req.tenant?._id ? String(req.tenant._id) : null;
    if (reqTenantId && exam.tenantId && String(exam.tenantId) !== reqTenantId) return false;
    if (isAdmin(req)) return true;
    return Boolean(exam.createdBy && String(exam.createdBy) === String(getUserId(req)));
};

const pickConfigUpdates = (body = {}) => {
    const out = {};
    for (const key of ['requireFullscreen', 'requireWebcam', 'requireMicrophone', 'allowReconnect']) {
        if (body[key] !== undefined) out[key] = Boolean(body[key]);
    }
    if (body.thresholds && typeof body.thresholds === 'object') {
        const thresholds = {};
        for (const key of ['maxTabSwitches', 'maxDisconnectDuration', 'warningThreshold']) {
            if (body.thresholds[key] !== undefined) {
                const num = Number(body.thresholds[key]);
                if (!Number.isFinite(num) || num < 0) {
                    throw new BadRequestError(`thresholds.${key} must be a non-negative number`);
                }
                thresholds[key] = num;
            }
        }
        if (Object.keys(thresholds).length > 0) out.thresholds = thresholds;
    }
    if (body.autoSubmitRules && typeof body.autoSubmitRules === 'object') {
        const autoSubmitRules = {};
        for (const key of ['onMaxTabSwitches', 'onMaxDisconnect']) {
            if (body.autoSubmitRules[key] !== undefined) {
                autoSubmitRules[key] = Boolean(body.autoSubmitRules[key]);
            }
        }
        if (Object.keys(autoSubmitRules).length > 0) out.autoSubmitRules = autoSubmitRules;
    }
    return out;
};

exports.startSession = async (req, res, next) => {
  try {
    const { examId, attemptId, deviceInfo, permissions } = req.body;
    if (!examId || !isValidObjectId(examId) || !attemptId || !isValidObjectId(attemptId)) {
        throw new BadRequestError('Valid examId and attemptId are required');
    }

    const attempt = await ExamAttempt.findById(attemptId).lean();
    if (!attempt) throw new NotFoundError('Exam attempt not found');
    if (String(attempt.studentId) !== String(getUserId(req))) {
        throw new ForbiddenError('You can only start a proctoring session for your own attempt');
    }
    if (String(attempt.examId) !== String(examId)) {
        throw new BadRequestError('attemptId does not belong to the specified examId');
    }

    const safeDeviceInfo = deviceInfo && typeof deviceInfo === 'object'
        ? {
            browser: deviceInfo.browser,
            os: deviceInfo.os,
            userAgent: deviceInfo.userAgent,
            ipAddress: deviceInfo.ipAddress,
            screenResolution: deviceInfo.screenResolution
        }
        : undefined;
    const safePermissions = permissions && typeof permissions === 'object'
        ? {
            webcam: Boolean(permissions.webcam),
            microphone: Boolean(permissions.microphone)
        }
        : undefined;

    const session = new ExamSession({
        examId: attempt.examId,
        studentId: getUserId(req),
        attemptId: attempt._id,
        tenantId: attempt.tenantId || req.tenant?._id,
        status: 'active',
        deviceInfo: safeDeviceInfo,
        permissions: safePermissions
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
        if (!sessionId || !isValidObjectId(sessionId)) {
            throw new BadRequestError('Valid sessionId is required');
        }
        if (!eventType || typeof eventType !== 'string') {
            throw new BadRequestError('Valid eventType is required');
        }

        const session = await ExamSession.findById(sessionId).lean();
        if (!session) throw new NotFoundError('Session not found');

        const isOwner = String(session.studentId) === String(getUserId(req));
        if (!isOwner) {
            const exam = await Exam.findById(session.examId).select('createdBy tenantId').lean();
            if (!canManageExam(exam, req)) {
                throw new ForbiddenError('Unauthorized to record events for this session');
            }
        }

        const event = await proctoringEngine.recordEvent({ sessionId, eventType, metadata });
        res.status(201).json({ success: true, data: event });
    } catch (error) {
        next(error);
    }
};

exports.getSessionDetails = async (req, res, next) => {
    try {
        if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid session ID');
        const session = await ExamSession.findById(req.params.id);
        if (!session) throw new NotFoundError('Session not found');

        const isOwner = String(session.studentId) === String(getUserId(req));
        if (!isOwner) {
            const exam = await Exam.findById(session.examId).select('createdBy tenantId').lean();
            if (!canManageExam(exam, req)) {
                throw new ForbiddenError('Unauthorized to view this proctoring session');
            }
        }

        res.status(200).json({ success: true, data: session });
    } catch (error) {
        next(error);
    }
};

exports.getAuditReports = async (req, res, next) => {
    try {
        const filter = {};
        if (req.tenant?._id && !isSuperAdmin(req)) {
            filter.tenantId = req.tenant._id;
        }
        if (req.query.examId) {
            if (!isValidObjectId(req.query.examId)) throw new BadRequestError('Invalid examId');
            const exam = await Exam.findById(req.query.examId).select('createdBy tenantId').lean();
            if (!exam) throw new NotFoundError('Exam not found');
            if (!canManageExam(exam, req)) {
                throw new ForbiddenError('Unauthorized to view audit reports for this exam');
            }
            filter.examId = req.query.examId;
        } else if (!isAdmin(req)) {
            const ownedExamIds = await Exam.find({ createdBy: getUserId(req) }).distinct('_id');
            filter.examId = { $in: ownedExamIds };
        }

        const reports = await ExamAuditReport.find(filter)
            .populate({ path: 'studentId', model: Student, select: 'fullName name email' })
            .sort({ generatedAt: -1 });
        res.status(200).json({ success: true, data: reports });
    } catch (error) {
        next(error);
    }
};

exports.getConfiguration = async (req, res, next) => {
    try {
        let config = null;
        if (req.query.examId) {
            if (!isValidObjectId(req.query.examId)) throw new BadRequestError('Invalid examId');
            const exam = await Exam.findById(req.query.examId).select('createdBy tenantId').lean();
            if (!exam) throw new NotFoundError('Exam not found');
            if (!canManageExam(exam, req)) {
                throw new ForbiddenError('Unauthorized to view configuration for this exam');
            }
            config = await ProctoringConfiguration.findOne({ examId: req.query.examId });
        }
        if (!config) {
            if (!isAdmin(req) && !req.query.examId) {
                throw new ForbiddenError('Only admins can access tenant-wide proctoring configuration');
            }
            config = await ProctoringConfiguration.findOne({ tenantId: req.tenant?._id, examId: null });
        }
        res.status(200).json({ success: true, data: config });
    } catch (error) {
        next(error);
    }
};

exports.updateConfiguration = async (req, res, next) => {
    try {
        const updates = pickConfigUpdates(req.body);
        let filter;
        let tenantId = req.tenant?._id;

        if (req.body.examId) {
            if (!isValidObjectId(req.body.examId)) throw new BadRequestError('Invalid examId');
            const exam = await Exam.findById(req.body.examId).select('createdBy tenantId').lean();
            if (!exam) throw new NotFoundError('Exam not found');
            if (!canManageExam(exam, req)) {
                throw new ForbiddenError('Unauthorized to update configuration for this exam');
            }
            filter = { examId: exam._id };
            updates.examId = exam._id;
            tenantId = exam.tenantId || tenantId;
        } else {
            if (!isAdmin(req)) {
                throw new ForbiddenError('Only admins can update tenant-wide proctoring configuration');
            }
            filter = { tenantId: req.tenant?._id, examId: null };
            updates.examId = null;
        }

        if (!tenantId) {
            throw new BadRequestError('tenantId is required for proctoring configuration');
        }
        updates.tenantId = tenantId;

        const config = await ProctoringConfiguration.findOneAndUpdate(
            filter,
            { $set: updates },
            { returnDocument: 'after', upsert: true, runValidators: true }
        );
        res.status(200).json({ success: true, data: config });
    } catch (error) {
        next(error);
    }
};
