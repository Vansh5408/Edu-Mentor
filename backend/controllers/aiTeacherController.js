const AssessmentRubric = require('../models/ai-teacher/AssessmentRubric');
const EvaluationResult = require('../models/ai-teacher/EvaluationResult');
const TeacherFeedback = require('../models/ai-teacher/TeacherFeedback');
const aiEvaluation = require('../services/aiEvaluationService');
const feedbackGenerator = require('../services/feedbackGeneratorService');



exports.createRubric = async (req, res, next) => {
    try {
        const rubric = await AssessmentRubric.create({
            ...req.body,
            teacherId: req.user._id,
            tenantId: req.tenant?._id
        });
        res.status(201).json({ success: true, data: rubric });
    } catch (error) { next(error); }
};

exports.getRubrics = async (req, res, next) => {
    try {
        const rubrics = await AssessmentRubric.find({ 
            tenantId: req.tenant?._id,
            $or: [{ teacherId: req.user._id }, { isGlobal: true }]
        });
        res.status(200).json({ success: true, data: rubrics });
    } catch (error) { next(error); }
};



exports.evaluateSubmission = async (req, res, next) => {
    try {
        const { studentId, assignmentId, rubricId, submissionText } = req.body;
        
        
        const result = await aiEvaluation.evaluateSubmission(
            studentId, assignmentId, rubricId, req.tenant?._id, submissionText
        );
        
        res.status(201).json({ success: true, data: result });
    } catch (error) { next(error); }
};

exports.getPendingEvaluations = async (req, res, next) => {
    try {
        
        const results = await EvaluationResult.find({ 
            tenantId: req.tenant?._id,
            status: 'Pending Teacher Approval'
        }).populate('studentId rubricId');
        
        res.status(200).json({ success: true, data: results });
    } catch (error) { next(error); }
};

exports.approveEvaluation = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { finalScore, teacherFeedback } = req.body;
        
        const result = await EvaluationResult.findById(id);
        if (!result) return res.status(404).json({ success: false, message: 'Not found' });
        
        result.finalScore = finalScore;
        result.teacherFeedback = teacherFeedback;
        result.status = 'Approved';
        result.approvedAt = Date.now();
        result.approvedBy = req.user._id;
        
        await result.save();
        
        res.status(200).json({ success: true, data: result });
    } catch (error) { next(error); }
};



exports.generateFeedback = async (req, res, next) => {
    try {
        const { evaluationId, evaluationScore } = req.body;
        
        const feedback = await feedbackGenerator.generateFeedback(
            evaluationId, req.user._id, req.tenant?._id, evaluationScore
        );
        
        res.status(201).json({ success: true, data: feedback });
    } catch (error) { next(error); }
};
