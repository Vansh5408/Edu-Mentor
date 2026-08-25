const LibraryResource = require('../models/library/LibraryResource');
const ResourceCollection = require('../models/library/ResourceCollection');
const ResourceBookmark = require('../models/library/ResourceBookmark');
const KnowledgeArticle = require('../models/library/KnowledgeArticle');
const searchService = require('../services/librarySearchService');
const recommendationService = require('../services/libraryRecommendationService');



exports.uploadResource = async (req, res, next) => {
    try {
        const resource = new LibraryResource({
            ...req.body,
            creatorId: req.user._id,
            tenantId: req.tenant?._id
        });
        await resource.save();
        res.status(201).json({ success: true, data: resource });
    } catch (error) { next(error); }
};

exports.getResourceDetails = async (req, res, next) => {
    try {
        const resource = await LibraryResource.findById(req.params.id);
        if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
        
        // Fix: Added await to prevent Unhandled Promise Rejection
        await LibraryResource.findByIdAndUpdate(resource._id, { $inc: { viewCount: 1 } }).exec();
        
        res.status(200).json({ success: true, data: resource });
    } catch (error) { next(error); }
};



exports.searchResources = async (req, res, next) => {
    try {
        const result = await searchService.searchResources(req.query, req.tenant?._id);
        res.status(200).json({ success: true, ...result });
    } catch (error) { next(error); }
};

exports.getRecommendations = async (req, res, next) => {
    try {
        const recs = await recommendationService.getRecommendations(req.user._id, req.tenant?._id);
        res.status(200).json({ success: true, data: recs });
    } catch (error) { next(error); }
};



exports.bookmarkResource = async (req, res, next) => {
    try {
        const { resourceId } = req.body;
        
        
        const existing = await ResourceBookmark.findOne({ resourceId, userId: req.user._id });
        if (existing) {
            await ResourceBookmark.findByIdAndDelete(existing._id);
            return res.status(200).json({ success: true, message: 'Bookmark removed', isBookmarked: false });
        }
        
        await ResourceBookmark.create({ resourceId, userId: req.user._id });
        res.status(201).json({ success: true, message: 'Resource bookmarked', isBookmarked: true });
    } catch (error) { next(error); }
};

exports.getCollections = async (req, res, next) => {
    try {
        const collections = await ResourceCollection.find({ ownerId: req.user._id }).populate('resources');
        res.status(200).json({ success: true, data: collections });
    } catch (error) { next(error); }
};



exports.getKnowledgeArticles = async (req, res, next) => {
    try {
        const articles = await KnowledgeArticle.find({ tenantId: req.tenant?._id, isPublished: true })
            .select('-content') 
            .sort({ viewCount: -1 })
            .limit(20);
        res.status(200).json({ success: true, data: articles });
    } catch (error) { next(error); }
};
