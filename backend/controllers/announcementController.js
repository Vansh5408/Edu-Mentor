const Announcement = require('../models/Announcement');
const logger = require('../utils/logger');
const { NotFoundError, ForbiddenError } = require('../utils/AppError');

const ALLOWED_FIELDS = [
  'title',
  'content',
  'audience',
  'priority',
  'startDate',
  'endDate',
  'pinned',
  'status'
];

const ALLOWED_AUDIENCES = new Set(['all', 'students', 'teachers', 'parents', 'guests']);

const pickAnnouncementFields = (body) => {
  const payload = {};
  if (!body || typeof body !== 'object') return payload;
  for (const field of ALLOWED_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field) && body[field] !== undefined) {
      payload[field] = body[field];
    }
  }
  return payload;
};

const isAdmin = (req) => Boolean(req.user && (req.user.role || '').toLowerCase() === 'admin');

exports.createAnnouncement = async (req, res, next) => {
  try {
    if (!isAdmin(req)) {
      throw new ForbiddenError('Admin access required');
    }
    const payload = pickAnnouncementFields(req.body);
    const announcement = await Announcement.create(payload);
    res.status(201).json({ success: true, data: announcement });
  } catch (error) {
    logger.error('Error creating announcement:', error);
    next(error);
  }
};

exports.getAnnouncements = async (req, res, next) => {
  try {
    const { audience } = req.query;
    const adminUser = isAdmin(req);
    let query = adminUser ? {} : { status: 'published' };

    if (typeof audience === 'string') {
      const normalizedAudience = audience.trim().toLowerCase();
      if (ALLOWED_AUDIENCES.has(normalizedAudience)) {
        query.audience = { $in: [normalizedAudience, 'all'] };
      }
    }

    if (!adminUser) {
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
    if (!isAdmin(req)) {
      throw new ForbiddenError('Admin access required');
    }
    const payload = pickAnnouncementFields(req.body);
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      payload,
      { returnDocument: 'after', runValidators: true }
    );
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
    if (!isAdmin(req)) {
      throw new ForbiddenError('Admin access required');
    }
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
