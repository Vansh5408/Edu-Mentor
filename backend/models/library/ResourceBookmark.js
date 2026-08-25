const mongoose = require('mongoose');

const resourceBookmarkSchema = new mongoose.Schema({
  resourceId: { type: mongoose.Schema.Types.ObjectId, ref: 'LibraryResource', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

resourceBookmarkSchema.index({ resourceId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.models.ResourceBookmark || mongoose.model('ResourceBookmark', resourceBookmarkSchema);
