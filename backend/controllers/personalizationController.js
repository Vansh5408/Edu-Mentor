const StudentLearningProfile = require('../models/personalization/StudentLearningProfile');
const KnowledgeGap = require('../models/personalization/KnowledgeGap');
const Recommendation = require('../models/personalization/Recommendation');
const LearningPath = require('../models/personalization/LearningPath');
const learningIntelligence = require('../services/learningIntelligenceService');
const aiRecommendation = require('../services/aiRecommendationService');



exports.getProfile = async (req, res, next) => {
    try {
        let profile = await StudentLearningProfile.findOne({ userId: req.user._id });
        if (!profile) profile = await StudentLearningProfile.create({ userId: req.user._id, tenantId: req.tenant?._id });
        
        res.status(200).json({ success: true, data: profile });
    } catch (error) { next(error); }
};


exports.simulateAssessment = async (req, res, next) => {
    try {
        const { subject, topic, score } = req.body;
        await learningIntelligence.analyzePerformanceEvent(req.user._id, req.tenant?._id, subject, topic, score);
        res.status(200).json({ success: true, message: 'Performance analyzed and profile updated.' });
    } catch (error) { next(error); }
};



exports.getKnowledgeGaps = async (req, res, next) => {
    try {
        const gaps = await KnowledgeGap.find({ userId: req.user._id, status: { $ne: 'Resolved' } });
        res.status(200).json({ success: true, data: gaps });
    } catch (error) { next(error); }
};

exports.getRecommendations = async (req, res, next) => {
    try {
        
        await aiRecommendation.generateInterventions(req.user._id, req.tenant?._id);
        
        const recommendations = await Recommendation.find({ userId: req.user._id, status: { $ne: 'Dismissed' } })
            .populate('itemId')
            .sort({ createdAt: -1 });
            
        res.status(200).json({ success: true, data: recommendations });
    } catch (error) { next(error); }
};



exports.getLearningPath = async (req, res, next) => {
    try {
        const path = await LearningPath.findOne({ userId: req.user._id, isActive: true });
        res.status(200).json({ success: true, data: path });
    } catch (error) { next(error); }
};

exports.generateRevisionPlan = async (req, res, next) => {
    try {
        const { examName } = req.body;
        const path = await aiRecommendation.generateRevisionPath(req.user._id, req.tenant?._id, examName);
        res.status(200).json({ success: true, data: path });
    } catch (error) { next(error); }
};
