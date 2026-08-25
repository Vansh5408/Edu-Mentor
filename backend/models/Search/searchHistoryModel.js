const mongoose = require('mongoose');

const searchHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'userModel',
    required: true,
  },
  userModel: {
    type: String,
    required: true,
    enum: ['Student', 'Teacher', 'Admin', 'Parent']
  },
  query: {
    type: String,
    required: true,
    trim: true
  },
  filters: {
    type: Map,
    of: String, 
    default: {}
  },
  resultCount: {
    type: Number,
    default: 0
  }
}, { timestamps: true });


searchHistorySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.models.SearchHistory || mongoose.model('SearchHistory', searchHistorySchema);
