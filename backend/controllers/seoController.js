const SEOSetting = require('../models/SEOSetting');
const logger = require('../utils/logger');
const { NotFoundError } = require('../utils/AppError');

exports.createSEOSetting = async (req, res, next) => {
  try {
    const seoSetting = await SEOSetting.create(req.body);
    res.status(201).json({ success: true, data: seoSetting });
  } catch (error) {
    logger.error('Error creating SEO setting:', error);
    next(error);
  }
};

exports.getSEOSettings = async (req, res, next) => {
  try {
    const seoSettings = await SEOSetting.find();
    res.status(200).json({ success: true, data: seoSettings });
  } catch (error) {
    logger.error('Error fetching SEO settings:', error);
    next(error);
  }
};

exports.getSEOSettingByRoute = async (req, res, next) => {
  try {
    const { route } = req.query; 
    const setting = await SEOSetting.findOne({ pageRoute: route });
    if (!setting) {
      throw new NotFoundError('SEO setting not found for this route');
    }
    res.status(200).json({ success: true, data: setting });
  } catch (error) {
    logger.error(`Error fetching SEO setting for route ${req.query.route}:`, error);
    next(error);
  }
};

exports.updateSEOSetting = async (req, res, next) => {
  try {
    const seoSetting = await SEOSetting.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!seoSetting) {
      throw new NotFoundError('SEO setting not found');
    }
    res.status(200).json({ success: true, data: seoSetting });
  } catch (error) {
    logger.error(`Error updating SEO setting ${req.params.id}:`, error);
    next(error);
  }
};

exports.deleteSEOSetting = async (req, res, next) => {
  try {
    const seoSetting = await SEOSetting.findByIdAndDelete(req.params.id);
    if (!seoSetting) {
      throw new NotFoundError('SEO setting not found');
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    logger.error(`Error deleting SEO setting ${req.params.id}:`, error);
    next(error);
  }
};
