const mongoose = require('mongoose');

const announcementReadStatusSchema = new mongoose.Schema({
  userRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  announcementRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Announcement', required: true }
}, { timestamps: true });

announcementReadStatusSchema.index({ userRef: 1, announcementRef: 1 }, { unique: true });

module.exports = mongoose.models.AnnouncementReadStatus || mongoose.model('AnnouncementReadStatus', announcementReadStatusSchema);
