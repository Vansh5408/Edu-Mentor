const mongoose = require('mongoose');
const ContentProject = require('../models/ContentProject');
const { LessonDraft } = require('../models/LessonDraft');
const ContentReview = require('../models/ContentReview');
const ContentTemplate = require('../models/ContentTemplate');
const MediaAsset = require('../models/MediaAsset');
const LessonVersion = require('../models/LessonVersion');
const Course = require('../models/Course/Course');
const Lesson = require('../models/Lesson/Lesson');
const contentAuthoringEngine = require('../services/contentAuthoringEngine');
const publishingService = require('../services/publishingService');
const { NotFoundError, BadRequestError, ForbiddenError } = require('../utils/AppError');

const getUserId = (req) => req.user?.id || req.user?._id;
const getRole = (req) => String(req.user?.role || '').toLowerCase();
const isAdmin = (req) => ['admin', 'superadmin'].includes(getRole(req));
const isSuperAdmin = (req) => getRole(req) === 'superadmin';
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const pickFields = (body = {}, allowedKeys = []) => {
    const out = {};
    for (const key of allowedKeys) {
        if (body[key] !== undefined) out[key] = body[key];
    }
    return out;
};

const ensureTenantAccess = (doc, req) => {
    if (isSuperAdmin(req)) return;
    const reqTenantId = req.tenant?._id ? String(req.tenant._id) : null;
    const docTenantId = doc?.tenantId ? String(doc.tenantId) : null;
    if (reqTenantId && docTenantId !== reqTenantId) {
        throw new ForbiddenError('Cross-tenant access denied');
    }
    if (!reqTenantId && docTenantId) {
        throw new ForbiddenError('Tenant context required');
    }
};

const ensureAuthorOrAdmin = (doc, req, resourceName = 'resource') => {
    ensureTenantAccess(doc, req);
    if (!isAdmin(req) && (!doc.authorId || String(doc.authorId) !== String(getUserId(req)))) {
        throw new ForbiddenError(`Unauthorized to access this ${resourceName}`);
    }
};

exports.createProject = async (req, res, next) => {
    try {
        const data = pickFields(req.body, [
            'title', 'description', 'courseId', 'status', 'structure', 'targetAudience', 'learningObjectives'
        ]);
        if (!data.title) throw new BadRequestError('Project title is required');
        if (data.courseId !== undefined) {
            if (!isValidObjectId(data.courseId)) throw new BadRequestError('Invalid courseId');
            const course = await Course.findById(data.courseId).select('teacherRef').lean();
            if (!course) throw new NotFoundError('Course not found');
            if (!isAdmin(req) && (!course.teacherRef || String(course.teacherRef) !== String(getUserId(req)))) {
                throw new ForbiddenError('Unauthorized to link project to this course');
            }
        }
        const project = new ContentProject({
            ...data,
            authorId: getUserId(req),
            tenantId: req.tenant?._id
        });
        await project.save();
        res.status(201).json({ success: true, data: project });
    } catch (error) { next(error); }
};

exports.getProjects = async (req, res, next) => {
    try {
        const filter = {};
        if (!isAdmin(req)) {
            filter.authorId = getUserId(req);
        }
        if (req.tenant?._id) {
            filter.tenantId = req.tenant._id;
        }
        const projects = await ContentProject.find(filter).sort({ updatedAt: -1 });
        res.status(200).json({ success: true, data: projects });
    } catch (error) { next(error); }
};

exports.createLessonDraft = async (req, res, next) => {
    try {
        const data = pickFields(req.body, ['projectId', 'title', 'blocks']);
        if (!data.projectId || !isValidObjectId(data.projectId)) {
            throw new BadRequestError('Valid projectId is required');
        }
        if (!data.title) throw new BadRequestError('Draft title is required');

        const project = await ContentProject.findById(data.projectId).lean();
        if (!project) throw new NotFoundError('Content project not found');
        ensureAuthorOrAdmin(project, req, 'project');

        const draft = new LessonDraft({
            projectId: project._id,
            title: data.title,
            authorId: getUserId(req),
            tenantId: project.tenantId || req.tenant?._id,
            blocks: Array.isArray(data.blocks) && data.blocks.length > 0
                ? data.blocks
                : [{ type: 'heading', content: 'New Lesson' }],
            status: 'draft'
        });
        await draft.save();
        res.status(201).json({ success: true, data: draft });
    } catch (error) { next(error); }
};

exports.getLessonDrafts = async (req, res, next) => {
    try {
        const { projectId } = req.query;
        if (!projectId || !isValidObjectId(projectId)) {
            throw new BadRequestError('Valid projectId query parameter is required');
        }
        const project = await ContentProject.findById(projectId).lean();
        if (!project) throw new NotFoundError('Content project not found');
        ensureAuthorOrAdmin(project, req, 'project');

        const filter = { projectId: project._id };
        if (req.tenant?._id) filter.tenantId = req.tenant._id;
        const drafts = await LessonDraft.find(filter);
        res.status(200).json({ success: true, data: drafts });
    } catch (error) { next(error); }
};

exports.updateLessonDraft = async (req, res, next) => {
    try {
        if (!isValidObjectId(req.params.id)) throw new BadRequestError('Invalid draft ID');
        const existing = await LessonDraft.findById(req.params.id).lean();
        if (!existing) throw new NotFoundError('Draft not found');
        ensureAuthorOrAdmin(existing, req, 'draft');

        const updates = pickFields(req.body, ['title', 'blocks']);
        const draft = await contentAuthoringEngine.saveDraft(req.params.id, updates);
        res.status(200).json({ success: true, data: draft });
    } catch (error) { next(error); }
};

exports.publishLesson = async (req, res, next) => {
    try {
        const { draftId } = req.body;
        if (!draftId || !isValidObjectId(draftId)) throw new BadRequestError('Valid draftId is required');

        const draft = await LessonDraft.findById(draftId).lean();
        if (!draft) throw new NotFoundError('Draft not found');
        ensureAuthorOrAdmin(draft, req, 'draft');

        const validation = await contentAuthoringEngine.validateDraft(draftId);
        if (!validation.isValid) {
            return res.status(400).json({ success: false, message: 'Validation failed', errors: validation.errors });
        }

        const job = await publishingService.queuePublishJob(draftId, getUserId(req));
        res.status(202).json({ success: true, data: job, message: 'Publishing queued' });
    } catch (error) { next(error); }
};

exports.getVersions = async (req, res, next) => {
    try {
        const { lessonId } = req.params;
        if (!isValidObjectId(lessonId)) throw new BadRequestError('Invalid lessonId');

        const draft = await LessonDraft.findById(lessonId).lean();
        if (draft) {
            ensureAuthorOrAdmin(draft, req, 'draft');
        } else {
            const lesson = await Lesson.findById(lessonId)
                .populate({ path: 'topicRef', select: 'chapterRef', populate: { path: 'chapterRef', select: 'courseRef' } })
                .populate({ path: 'courseRef', select: 'teacherRef' })
                .lean();
            if (lesson) {
                const courseId = lesson.courseRef?._id || lesson.topicRef?.chapterRef?.courseRef;
                const course = lesson.courseRef?.teacherRef
                    ? lesson.courseRef
                    : (courseId ? await Course.findById(courseId).select('teacherRef').lean() : null);
                if (!isAdmin(req) && (!course || !course.teacherRef || String(course.teacherRef) !== String(getUserId(req)))) {
                    throw new ForbiddenError('Unauthorized to access versions for this lesson');
                }
            }
        }

        const filter = { lessonId };
        if (req.tenant?._id && !isSuperAdmin(req)) filter.tenantId = req.tenant._id;
        if (!draft && !isAdmin(req)) filter.authorId = getUserId(req);

        const versions = await LessonVersion.find(filter).sort({ versionNumber: -1 });
        res.status(200).json({ success: true, data: versions });
    } catch (error) { next(error); }
};

exports.submitForReview = async (req, res, next) => {
    try {
        const { draftId, reviewerId } = req.body;
        if (!draftId || !isValidObjectId(draftId)) throw new BadRequestError('Valid draftId is required');
        if (reviewerId !== undefined && !isValidObjectId(reviewerId)) {
            throw new BadRequestError('Invalid reviewerId');
        }

        const draft = await LessonDraft.findById(draftId).lean();
        if (!draft) throw new NotFoundError('Draft not found');
        ensureAuthorOrAdmin(draft, req, 'draft');

        const review = new ContentReview({
            draftId: draft._id,
            projectId: draft.projectId,
            authorId: getUserId(req),
            reviewerId: reviewerId || undefined,
            tenantId: draft.tenantId || req.tenant?._id,
            status: 'pending'
        });
        await review.save();

        await LessonDraft.findByIdAndUpdate(draft._id, { status: 'in_review', currentReviewId: review._id });

        res.status(201).json({ success: true, data: review });
    } catch (error) { next(error); }
};

exports.getMediaLibrary = async (req, res, next) => {
    try {
        const filter = {};
        if (req.tenant?._id) {
            filter.tenantId = req.tenant._id;
        }
        if (!isAdmin(req)) {
            filter.uploadedBy = getUserId(req);
        }
        const media = await MediaAsset.find(filter).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: media });
    } catch (error) { next(error); }
};

exports.createTemplate = async (req, res, next) => {
    try {
        const data = pickFields(req.body, ['title', 'description', 'type', 'blocks', 'tags']);
        if (!data.title || !data.type) {
            throw new BadRequestError('Template title and type are required');
        }
        if (isAdmin(req) && req.body.isGlobal !== undefined) {
            data.isGlobal = Boolean(req.body.isGlobal);
        }
        const template = new ContentTemplate({
            ...data,
            authorId: getUserId(req),
            tenantId: req.tenant?._id
        });
        await template.save();
        res.status(201).json({ success: true, data: template });
    } catch (error) { next(error); }
};
