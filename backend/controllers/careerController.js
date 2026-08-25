const Career = require('../models/Career');
const CareerAssessment = require('../models/CareerAssessment');
const CareerRecommendation = require('../models/CareerRecommendation');
const CareerRoadmap = require('../models/CareerRoadmap');
const College = require('../models/College');
const Scholarship = require('../models/Scholarship');
const ResumeProfile = require('../models/ResumeProfile');
const InterviewSession = require('../models/InterviewSession');
const Internship = require('../models/Internship');
const careerRecommendationEngine = require('../services/careerRecommendationEngine');
const { NotFoundError, BadRequestError } = require('../utils/AppError');

exports.getCareers = async (req, res, next) => {
    try {
        const careers = await Career.find({ isActive: true });
        res.status(200).json({ success: true, data: careers });
    } catch (error) { next(error); }
};

exports.getCareerDetails = async (req, res, next) => {
    try {
        const career = await Career.findById(req.params.id);
        if (!career) throw new NotFoundError('Career not found');
        res.status(200).json({ success: true, data: career });
    } catch (error) { next(error); }
};

exports.submitAssessment = async (req, res, next) => {
    try {
        const assessment = new CareerAssessment({
            studentId: req.user._id,
            tenantId: req.tenant?._id,
            scores: req.body.scores,
            learningPreferences: req.body.learningPreferences
        });
        await assessment.save();

        
        const recommendation = await careerRecommendationEngine.generateRecommendations(assessment);

        res.status(201).json({ success: true, data: recommendation });
    } catch (error) { next(error); }
};

exports.getRecommendations = async (req, res, next) => {
    try {
        const recs = await CareerRecommendation.findOne({ studentId: req.user._id })
            .populate('recommendations.careerId')
            .sort({ generatedAt: -1 });
        res.status(200).json({ success: true, data: recs });
    } catch (error) { next(error); }
};

exports.getRoadmaps = async (req, res, next) => {
    try {
        const roadmaps = await CareerRoadmap.find({ studentId: req.user._id }).populate('careerId');
        res.status(200).json({ success: true, data: roadmaps });
    } catch (error) { next(error); }
};

exports.getColleges = async (req, res, next) => {
    try {
        const colleges = await College.find({ isActive: true });
        res.status(200).json({ success: true, data: colleges });
    } catch (error) { next(error); }
};

exports.getScholarships = async (req, res, next) => {
    try {
        const scholarships = await Scholarship.find({ isActive: true });
        res.status(200).json({ success: true, data: scholarships });
    } catch (error) { next(error); }
};


exports.getResume = async (req, res, next) => {
    try {
        let resume = await ResumeProfile.findOne({ studentId: req.user._id });
        if (!resume) {
            resume = new ResumeProfile({ studentId: req.user._id, tenantId: req.tenant?._id });
            await resume.save();
        }
        res.status(200).json({ success: true, data: resume });
    } catch (error) { next(error); }
};

exports.updateResume = async (req, res, next) => {
    try {
        const resume = await ResumeProfile.findOneAndUpdate(
            { studentId: req.user._id },
            req.body,
            { new: true, upsert: true }
        );
        res.status(200).json({ success: true, data: resume });
    } catch (error) { next(error); }
};


exports.getInterviewQuestions = async (req, res, next) => {
    
    res.status(200).json({ success: true, data: [
        { id: 1, text: "Tell me about yourself.", category: "HR" },
        { id: 2, text: "What is your greatest weakness?", category: "HR" }
    ]});
};

exports.getInternships = async (req, res, next) => {
    try {
        const internships = await Internship.find({ studentId: req.user._id });
        res.status(200).json({ success: true, data: internships });
    } catch (error) { next(error); }
};
