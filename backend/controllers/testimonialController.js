const Testimonial = require('../models/Testimonial');
const logger = require('../utils/logger');
const { NotFoundError } = require('../utils/AppError');

exports.createTestimonial = async (req, res, next) => {
  try {
    const testimonial = await Testimonial.create(req.body);
    res.status(201).json({ success: true, data: testimonial });
  } catch (error) {
    logger.error('Error creating testimonial:', error);
    next(error);
  }
};

exports.getTestimonials = async (req, res, next) => {
  try {
    const query = req.user?.role === 'Admin' ? {} : { status: 'published' };
    const testimonials = await Testimonial.find(query).sort({ rating: -1, createdAt: -1 });
    res.status(200).json({ success: true, data: testimonials });
  } catch (error) {
    logger.error('Error fetching testimonials:', error);
    next(error);
  }
};

exports.updateTestimonial = async (req, res, next) => {
  try {
    const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!testimonial) {
      throw new NotFoundError('Testimonial not found');
    }
    res.status(200).json({ success: true, data: testimonial });
  } catch (error) {
    logger.error(`Error updating testimonial ${req.params.id}:`, error);
    next(error);
  }
};

exports.deleteTestimonial = async (req, res, next) => {
  try {
    const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
    if (!testimonial) {
      throw new NotFoundError('Testimonial not found');
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    logger.error(`Error deleting testimonial ${req.params.id}:`, error);
    next(error);
  }
};
