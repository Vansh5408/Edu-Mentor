const mongoose = require('mongoose');
const AssessmentRubric = require('../models/ai-teacher/AssessmentRubric');
const EvaluationResult = require('../models/ai-teacher/EvaluationResult');
const TeacherFeedback = require('../models/ai-teacher/TeacherFeedback');
const Student = require('../models/Student/Student');
const aiEvaluation = require('../services/aiEvaluationService');
const feedbackGenerator = require('../services/feedbackGeneratorService');

const requireTenantId = (req, res) => {
    const tenantId = req.tenant?._id;
    if (!tenantId) {
        res.status(403).json({ success: false, message: 'Tenant context is required' });
        return null;
    }
    return tenantId;
};

const isTeacherOrAdmin = (role) => {
    const r = (role || '').toLowerCase();
    return r === 'teacher' || r === 'admin' || r === 'super admin';
};

exports.createRubric = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const { title, description, subject, gradeLevel, criteria, isGlobal } = req.body || {};
        const role = (req.user?.role || '').toLowerCase();
        const allowGlobal = role === 'admin' || role === 'super admin';

        const rubric = await AssessmentRubric.create({
            title,
            description,
            subject,
            gradeLevel,
            criteria,
            isGlobal: allowGlobal ? Boolean(isGlobal) : false,
            teacherId: req.user._id,
            tenantId
        });
        res.status(201).json({ success: true, data: rubric });
    } catch (error) { next(error); }
};

exports.getRubrics = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const rubrics = await AssessmentRubric.find({
            tenantId,
            $or: [{ teacherId: req.user._id }, { isGlobal: true }]
        });
        res.status(200).json({ success: true, data: rubrics });
    } catch (error) { next(error); }
};



exports.evaluateSubmission = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;

        const { studentId, assignmentId, rubricId, submissionText } = req.body || {};
        if (!studentId || !mongoose.Types.ObjectId.isValid(studentId) || !assignmentId || !mongoose.Types.ObjectId.isValid(assignmentId)) {
            return res.status(400).json({ success: false, message: 'Valid studentId and assignmentId are required' });
        }
        if (rubricId && !mongoose.Types.ObjectId.isValid(rubricId)) {
            return res.status(400).json({ success: false, message: 'Invalid rubricId' });
        }
        if (typeof submissionText !== 'string' || !submissionText.trim()) {
            return res.status(400).json({ success: false, message: 'submissionText must be a non-empty string' });
        }

        const result = await aiEvaluation.evaluateSubmission(
            studentId, assignmentId, rubricId, tenantId, submissionText
        );

        res.status(201).json({ success: true, data: result });
    } catch (error) { next(error); }
};

exports.getPendingEvaluations = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;
        if (!isTeacherOrAdmin(req.user?.role)) {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        const results = await EvaluationResult.find({
            tenantId,
            status: 'Pending Teacher Approval'
        })
            .populate({ path: 'studentId', model: Student, select: 'fullName name email profileImage' })
            .populate('rubricId');

        res.status(200).json({ success: true, data: results });
    } catch (error) { next(error); }
};

exports.approveEvaluation = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;
        if (!isTeacherOrAdmin(req.user?.role)) {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: 'Invalid evaluation ID' });
        }

        const { finalScore, teacherFeedback } = req.body || {};
        if (typeof finalScore !== 'number' || !Number.isFinite(finalScore) || finalScore < 0) {
            return res.status(400).json({ success: false, message: 'finalScore must be a non-negative number' });
        }

        const result = await EvaluationResult.findOne({ _id: id, tenantId });
        if (!result) return res.status(404).json({ success: false, message: 'Not found' });

        result.finalScore = finalScore;
        if (teacherFeedback !== undefined) result.teacherFeedback = teacherFeedback;
        result.status = 'Approved';
        result.approvedAt = Date.now();
        result.approvedBy = req.user._id;

        await result.save();

        res.status(200).json({ success: true, data: result });
    } catch (error) { next(error); }
};



exports.generateFeedback = async (req, res, next) => {
    try {
        const tenantId = requireTenantId(req, res);
        if (!tenantId) return;
        if (!isTeacherOrAdmin(req.user?.role)) {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        const { evaluationId, evaluationScore } = req.body || {};
        if (!evaluationId || !mongoose.Types.ObjectId.isValid(evaluationId)) {
            return res.status(400).json({ success: false, message: 'Valid evaluationId is required' });
        }

        const feedback = await feedbackGenerator.generateFeedback(
            evaluationId, req.user._id, tenantId, evaluationScore
        );

        res.status(201).json({ success: true, data: feedback });
    } catch (error) { next(error); }
};
