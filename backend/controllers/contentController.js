const ContentProject = require('../models/ContentProject');
const { LessonDraft } = require('../models/LessonDraft');
const ContentReview = require('../models/ContentReview');
const ContentTemplate = require('../models/ContentTemplate');
const MediaAsset = require('../models/MediaAsset');
const LessonVersion = require('../models/LessonVersion');
const contentAuthoringEngine = require('../services/contentAuthoringEngine');
const publishingService = require('../services/publishingService');
const { NotFoundError, BadRequestError } = require('../utils/AppError');

exports.createProject = async (req, res, next) => {
    try {
        const project = new ContentProject({
            ...req.body,
            authorId: req.user._id,
            tenantId: req.tenant?._id
        });
        await project.save();
        res.status(201).json({ success: true, data: project });
    } catch (error) { next(error); }
};

exports.getProjects = async (req, res, next) => {
    try {
        const projects = await ContentProject.find({ authorId: req.user._id }).sort({ updatedAt: -1 });
        res.status(200).json({ success: true, data: projects });
    } catch (error) { next(error); }
};

exports.createLessonDraft = async (req, res, next) => {
    try {
        const draft = new LessonDraft({
            ...req.body,
            authorId: req.user._id,
            tenantId: req.tenant?._id,
            blocks: req.body.blocks || [{ type: 'heading', content: 'New Lesson' }]
        });
        await draft.save();
        res.status(201).json({ success: true, data: draft });
    } catch (error) { next(error); }
};

exports.getLessonDrafts = async (req, res, next) => {
    try {
        const drafts = await LessonDraft.find({ projectId: req.query.projectId });
        res.status(200).json({ success: true, data: drafts });
    } catch (error) { next(error); }
};

exports.updateLessonDraft = async (req, res, next) => {
    try {
        const draft = await contentAuthoringEngine.saveDraft(req.params.id, req.body);
        res.status(200).json({ success: true, data: draft });
    } catch (error) { next(error); }
};

exports.publishLesson = async (req, res, next) => {
    try {
        const { draftId } = req.body;
        
        
        const validation = await contentAuthoringEngine.validateDraft(draftId);
        if (!validation.isValid) {
            return res.status(400).json({ success: false, message: 'Validation failed', errors: validation.errors });
        }
        
        
        const job = await publishingService.queuePublishJob(draftId, req.user._id);
        res.status(202).json({ success: true, data: job, message: 'Publishing queued' });
    } catch (error) { next(error); }
};

exports.getVersions = async (req, res, next) => {
    try {
        const versions = await LessonVersion.find({ lessonId: req.params.lessonId }).sort({ versionNumber: -1 });
        res.status(200).json({ success: true, data: versions });
    } catch (error) { next(error); }
};

exports.submitForReview = async (req, res, next) => {
    try {
        const { draftId, reviewerId } = req.body;
        const review = new ContentReview({
            draftId,
            authorId: req.user._id,
            reviewerId,
            tenantId: req.tenant?._id,
            status: 'pending'
        });
        await review.save();
        
        await LessonDraft.findByIdAndUpdate(draftId, { status: 'in_review', currentReviewId: review._id });
        
        res.status(201).json({ success: true, data: review });
    } catch (error) { next(error); }
};

exports.getMediaLibrary = async (req, res, next) => {
    try {
        const media = await MediaAsset.find({ tenantId: req.tenant?._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: media });
    } catch (error) { next(error); }
};

exports.createTemplate = async (req, res, next) => {
    try {
        const template = new ContentTemplate({
            ...req.body,
            authorId: req.user._id,
            tenantId: req.tenant?._id
        });
        await template.save();
        res.status(201).json({ success: true, data: template });
    } catch (error) { next(error); }
};
