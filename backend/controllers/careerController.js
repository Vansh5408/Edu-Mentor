const mongoose = require('mongoose');
const Career = require('../models/Career');
const CareerAssessment = require('../models/CareerAssessment');
const CareerRecommendation = require('../models/CareerRecommendation');
const CareerRoadmap = require('../models/CareerRoadmap');
const College = require('../models/College');
const Scholarship = require('../models/Scholarship');
const ResumeProfile = require('../models/ResumeProfile');
const Internship = require('../models/Internship');
const careerRecommendationEngine = require('../services/careerRecommendationEngine');
const { NotFoundError, BadRequestError, UnauthorizedError } = require('../utils/AppError');

const ALLOWED_SCORE_FIELDS = [
    'logicalReasoning',
    'communication',
    'creativity',
    'mathematics',
    'science',
    'technologyInterest',
    'leadership',
    'problemSolving'
];

const pickAllowed = (source, allowedKeys) => {
    const result = {};
    if (!source || typeof source !== 'object' || Array.isArray(source)) return result;
    for (const key of allowedKeys) {
        if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
            result[key] = source[key];
        }
    }
    return result;
};

const pickAllowedArray = (arr, allowedKeys) => {
    if (!Array.isArray(arr)) return undefined;
    return arr
        .filter((item) => item && typeof item === 'object' && !Array.isArray(item))
        .map((item) => pickAllowed(item, allowedKeys));
};

const buildCatalogFilter = (req) => {
    const filter = { isActive: true };
    if (req.tenant && req.tenant._id) {
        filter.$or = [
            { tenantId: req.tenant._id },
            { tenantId: { $exists: false } },
            { tenantId: null }
        ];
    }
    return filter;
};

const getStudentId = (req) => {
    const id = req.user && (req.user._id || req.user.id);
    if (!id) throw new UnauthorizedError('Authentication required');
    return id;
};

exports.getCareers = async (req, res, next) => {
    try {
        const careers = await Career.find(buildCatalogFilter(req));
        res.status(200).json({ success: true, data: careers });
    } catch (error) { next(error); }
};

exports.getCareerDetails = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            throw new BadRequestError('Invalid career ID');
        }
        const career = await Career.findById(req.params.id);
        if (!career || !career.isActive) throw new NotFoundError('Career not found');
        if (career.tenantId && req.tenant && req.tenant._id && career.tenantId.toString() !== req.tenant._id.toString()) {
            throw new NotFoundError('Career not found');
        }
        res.status(200).json({ success: true, data: career });
    } catch (error) { next(error); }
};

exports.submitAssessment = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
        const rawScores = pickAllowed(body.scores, ALLOWED_SCORE_FIELDS);
        const scores = {};
        for (const [key, value] of Object.entries(rawScores)) {
            const num = Number(value);
            if (!Number.isFinite(num) || num < 0 || num > 100) {
                throw new BadRequestError(`Score for ${key} must be a number between 0 and 100`);
            }
            scores[key] = num;
        }
        if (Object.keys(scores).length === 0) {
            throw new BadRequestError('At least one assessment score is required');
        }

        const learningPreferences = typeof body.learningPreferences === 'string'
            ? body.learningPreferences
            : undefined;

        const assessment = new CareerAssessment({
            studentId,
            tenantId: req.tenant?._id,
            scores,
            learningPreferences
        });
        await assessment.save();

        
        const recommendation = await careerRecommendationEngine.generateRecommendations(assessment);

        res.status(201).json({ success: true, data: recommendation });
    } catch (error) { next(error); }
};

exports.getRecommendations = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        const recs = await CareerRecommendation.findOne({ studentId })
            .populate('recommendations.careerId')
            .sort({ generatedAt: -1 });
        res.status(200).json({ success: true, data: recs });
    } catch (error) { next(error); }
};

exports.getRoadmaps = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        const roadmaps = await CareerRoadmap.find({ studentId }).populate('careerId');
        res.status(200).json({ success: true, data: roadmaps });
    } catch (error) { next(error); }
};

exports.getColleges = async (req, res, next) => {
    try {
        const colleges = await College.find(buildCatalogFilter(req));
        res.status(200).json({ success: true, data: colleges });
    } catch (error) { next(error); }
};

exports.getScholarships = async (req, res, next) => {
    try {
        const scholarships = await Scholarship.find(buildCatalogFilter(req));
        res.status(200).json({ success: true, data: scholarships });
    } catch (error) { next(error); }
};


exports.getResume = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        let resume = await ResumeProfile.findOne({ studentId });
        if (!resume) {
            resume = new ResumeProfile({ studentId, tenantId: req.tenant?._id });
            await resume.save();
        }
        res.status(200).json({ success: true, data: resume });
    } catch (error) { next(error); }
};

exports.updateResume = async (req, res, next) => {
    try {
        const studentId = getStudentId(req);
        const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
        const updateData = {};

        if (typeof body.summary === 'string') {
            updateData.summary = body.summary;
        }
        if (body.personalInfo && typeof body.personalInfo === 'object' && !Array.isArray(body.personalInfo)) {
            updateData.personalInfo = pickAllowed(body.personalInfo, [
                'fullName', 'email', 'phone', 'linkedin', 'github', 'portfolio'
            ]);
        }
        const education = pickAllowedArray(body.education, ['institution', 'degree', 'fieldOfStudy', 'startDate', 'endDate', 'score']);
        if (education !== undefined) updateData.education = education;

        const skills = pickAllowedArray(body.skills, ['name', 'level']);
        if (skills !== undefined) updateData.skills = skills;

        const projects = pickAllowedArray(body.projects, ['title', 'description', 'technologies', 'link']);
        if (projects !== undefined) updateData.projects = projects;

        const achievements = pickAllowedArray(body.achievements, ['title', 'date', 'description']);
        if (achievements !== undefined) updateData.achievements = achievements;

        const certificates = pickAllowedArray(body.certificates, ['name', 'issuer', 'date', 'url']);
        if (certificates !== undefined) updateData.certificates = certificates;

        const updateDoc = { $set: updateData };
        if (req.tenant && req.tenant._id) {
            updateDoc.$setOnInsert = { tenantId: req.tenant._id };
        }

        const resume = await ResumeProfile.findOneAndUpdate(
            { studentId },
            updateDoc,
            { returnDocument: 'after', runValidators: true, upsert: true }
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
        const studentId = getStudentId(req);
        const internships = await Internship.find({ studentId });
        res.status(200).json({ success: true, data: internships });
    } catch (error) { next(error); }
};
