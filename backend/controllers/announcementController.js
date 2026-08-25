const Announcement = require('../models/Announcement');
const logger = require('../utils/logger');
const { NotFoundError } = require('../utils/AppError');

exports.createAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.create(req.body);
    res.status(201).json({ success: true, data: announcement });
  } catch (error) {
    logger.error('Error creating announcement:', error);
    next(error);
  }
};

exports.getAnnouncements = async (req, res, next) => {
  try {
    const { audience } = req.query;
    let query = { status: 'published' };
    
    
    if (req.user && req.user.role === 'Admin') {
       query = {};
    }

    if (audience) {
      query.audience = { $in: [audience, 'all'] };
    }

    
    if (!req.user || req.user.role !== 'Admin') {
        query.$or = [
            { endDate: null },
            { endDate: { $gt: Date.now() } }
        ];
    }

    const announcements = await Announcement.find(query).sort({ pinned: -1, startDate: -1 });
    res.status(200).json({ success: true, data: announcements });
  } catch (error) {
    logger.error('Error fetching announcements:', error);
    next(error);
  }
};

exports.updateAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!announcement) {
      throw new NotFoundError('Announcement not found');
    }
    res.status(200).json({ success: true, data: announcement });
  } catch (error) {
    logger.error(`Error updating announcement ${req.params.id}:`, error);
    next(error);
  }
};

exports.deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) {
      throw new NotFoundError('Announcement not found');
    }
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    logger.error(`Error deleting announcement ${req.params.id}:`, error);
    next(error);
  }
};
