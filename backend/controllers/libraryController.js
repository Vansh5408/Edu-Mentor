const mongoose = require('mongoose');
const LibraryResource = require('../models/library/LibraryResource');
const ResourceCollection = require('../models/library/ResourceCollection');
const ResourceBookmark = require('../models/library/ResourceBookmark');
const KnowledgeArticle = require('../models/library/KnowledgeArticle');
const searchService = require('../services/librarySearchService');
const recommendationService = require('../services/libraryRecommendationService');
const { BadRequestError, UnauthorizedError } = require('../utils/AppError');

const ALLOWED_RESOURCE_FIELDS = [
    'title',
    'description',
    'type',
    'author',
    'subject',
    'classLevel',
    'chapter',
    'language',
    'difficulty',
    'tags',
    'fileUrl',
    'thumbnailUrl',
    'mimeType',
    'sizeBytes',
    'durationSeconds',
    'accessLevel'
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

const isSafeHttpUrl = (value) => {
    if (typeof value !== 'string' || !value.trim()) return false;
    try {
        const parsed = new URL(value.trim());
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch (_err) {
        return false;
    }
};

const getUserId = (req) => {
    const id = req.user && (req.user._id || req.user.id);
    if (!id) throw new UnauthorizedError('Authentication required');
    return id;
};

exports.uploadResource = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        if (!req.tenant || !req.tenant._id) {
            throw new BadRequestError('Tenant context missing');
        }

        const payload = pickAllowed(req.body, ALLOWED_RESOURCE_FIELDS);
        if (!isSafeHttpUrl(payload.fileUrl)) {
            throw new BadRequestError('fileUrl must be a valid http or https URL');
        }
        if (payload.thumbnailUrl !== undefined && !isSafeHttpUrl(payload.thumbnailUrl)) {
            throw new BadRequestError('thumbnailUrl must be a valid http or https URL');
        }
        if (payload.tags !== undefined) {
            if (!Array.isArray(payload.tags) || payload.tags.some((t) => typeof t !== 'string')) {
                throw new BadRequestError('tags must be an array of strings');
            }
        }

        const resource = new LibraryResource({
            ...payload,
            creatorId: userId,
            tenantId: req.tenant._id
        });
        await resource.save();
        res.status(201).json({ success: true, data: resource });
    } catch (error) { next(error); }
};

exports.getResourceDetails = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            throw new BadRequestError('Invalid resource ID');
        }
        const filter = { _id: req.params.id, isActive: true };
        if (req.tenant && req.tenant._id) {
            filter.tenantId = req.tenant._id;
        }
        const resource = await LibraryResource.findOne(filter);
        if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
        
        // Fix: Added await to prevent Unhandled Promise Rejection
        await LibraryResource.findByIdAndUpdate(resource._id, { $inc: { viewCount: 1 } }).exec();
        
        res.status(200).json({ success: true, data: resource });
    } catch (error) { next(error); }
};



exports.searchResources = async (req, res, next) => {
    try {
        if (!req.tenant || !req.tenant._id) {
            throw new BadRequestError('Tenant context missing');
        }
        const safeQuery = {};
        for (const key of ['q', 'subject', 'difficulty', 'type']) {
            const val = req.query[key];
            if (val !== undefined) {
                if (typeof val !== 'string') {
                    throw new BadRequestError(`Query parameter "${key}" must be a string`);
                }
                if (val.trim()) safeQuery[key] = val.trim();
            }
        }
        safeQuery.page = Math.max(1, parseInt(req.query.page, 10) || 1);
        safeQuery.limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));

        const result = await searchService.searchResources(safeQuery, req.tenant._id);
        res.status(200).json({ success: true, ...result });
    } catch (error) { next(error); }
};

exports.getRecommendations = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        const recs = await recommendationService.getRecommendations(userId, req.tenant?._id);
        res.status(200).json({ success: true, data: recs });
    } catch (error) { next(error); }
};



exports.bookmarkResource = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        const { resourceId } = req.body || {};
        if (!resourceId || typeof resourceId !== 'string' || !mongoose.Types.ObjectId.isValid(resourceId)) {
            throw new BadRequestError('Valid resourceId is required');
        }

        const resourceFilter = { _id: resourceId, isActive: true };
        if (req.tenant && req.tenant._id) {
            resourceFilter.tenantId = req.tenant._id;
        }
        const resourceExists = await LibraryResource.findOne(resourceFilter).select('_id');
        if (!resourceExists) {
            return res.status(404).json({ success: false, message: 'Resource not found' });
        }
        
        
        const existing = await ResourceBookmark.findOne({ resourceId, userId });
        if (existing) {
            await ResourceBookmark.findByIdAndDelete(existing._id);
            return res.status(200).json({ success: true, message: 'Bookmark removed', isBookmarked: false });
        }
        
        await ResourceBookmark.create({ resourceId, userId });
        res.status(201).json({ success: true, message: 'Resource bookmarked', isBookmarked: true });
    } catch (error) { next(error); }
};

exports.getCollections = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        const filter = { ownerId: userId };
        if (req.tenant && req.tenant._id) {
            filter.tenantId = req.tenant._id;
        }
        const collections = await ResourceCollection.find(filter).populate('resources');
        res.status(200).json({ success: true, data: collections });
    } catch (error) { next(error); }
};



exports.getKnowledgeArticles = async (req, res, next) => {
    try {
        if (!req.tenant || !req.tenant._id) {
            throw new BadRequestError('Tenant context missing');
        }
        const articles = await KnowledgeArticle.find({ tenantId: req.tenant._id, isPublished: true })
            .select('-content') 
            .sort({ viewCount: -1 })
            .limit(20);
        res.status(200).json({ success: true, data: articles });
    } catch (error) { next(error); }
};
