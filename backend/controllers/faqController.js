const FAQ = require('../models/FAQ');
const logger = require('../utils/logger');
const { NotFoundError } = require('../utils/AppError');

exports.createFAQ = async (req, res, next) => {
  try {
    const faq = await FAQ.create(req.body);
    res.status(201).json({ success: true, data: faq });
  } catch (error) {
    logger.error('Error creating FAQ:', error);
    next(error);
  }
};

exports.getFAQs = async (req, res, next) => {
  try {
    const query = req.user?.role === 'Admin' ? {} : { status: 'published' };
    const faqs = await FAQ.find(query).sort({ order: 1, createdAt: -1 });
    res.status(200).json({ success: true, data: faqs });
  } catch (error) {
    logger.error('Error fetching FAQs:', error);
    next(error);
  }
};

exports.updateFAQ = async (req, res, next) => {
  try {
    const faq = await FAQ.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!faq) {
      throw new NotFoundError('FAQ not found');
    }
    res.status(200).json({ success: true, data: faq });
  } catch (error) {
    logger.error(`Error updating FAQ ${req.params.id}:`, error);
    next(error);
  }
};

exports.deleteFAQ = async (req, res, next) => {
  try {
    const faq = await FAQ.findByIdAndDelete(req.params.id);
    if (!faq) {
      throw new NotFoundError('FAQ not found');
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    logger.error(`Error deleting FAQ ${req.params.id}:`, error);
    next(error);
  }
};
