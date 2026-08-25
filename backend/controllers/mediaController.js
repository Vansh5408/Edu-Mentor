const MediaAsset = require('../models/MediaAsset');
const logger = require('../utils/logger');
const { NotFoundError, BadRequestError } = require('../utils/AppError');




exports.uploadMedia = async (req, res, next) => {
  try {
    
    
    
    
    
    const { filename, originalName, mimeType, size, url, altText, folder } = req.body;
    
    if (!url) {
      throw new BadRequestError('Media URL is required');
    }

    const asset = new MediaAsset({
      filename: filename || originalName || 'uploaded_file',
      originalName: originalName || 'uploaded_file',
      mimeType: mimeType || 'image/jpeg',
      size: size || 0,
      url,
      altText,
      folder,
      uploadedBy: req.user ? req.user.id : null
    });

    await asset.save();
    res.status(201).json({ success: true, data: asset });
  } catch (error) {
    logger.error('Error uploading media asset:', error);
    next(error);
  }
};

exports.getMediaAssets = async (req, res, next) => {
  try {
    const { folder, page = 1, limit = 50 } = req.query;
    const query = {};
    if (folder) query.folder = folder;

    const assets = await MediaAsset.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await MediaAsset.countDocuments(query);

    res.status(200).json({ 
      success: true, 
      data: assets,
      totalPages: Math.ceil(count / limit),
      currentPage: page
    });
  } catch (error) {
    logger.error('Error fetching media assets:', error);
    next(error);
  }
};

exports.deleteMediaAsset = async (req, res, next) => {
  try {
    const asset = await MediaAsset.findById(req.params.id);
    if (!asset) {
      throw new NotFoundError('Media asset not found');
    }

    
    
    await asset.deleteOne();
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    logger.error(`Error deleting media asset ${req.params.id}:`, error);
    next(error);
  }
};
