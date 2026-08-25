const mongoose = require('mongoose');

const localizedContentSchema = new mongoose.Schema({
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  entityType: {
    type: String,
    enum: ['Course', 'Lesson', 'Assignment', 'QuizQuestion', 'Announcement'],
    required: true
  },
  language: {
    type: String, 
    required: true
  },
  field: {
    type: String, 
    required: true
  },
  translatedValue: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Auto', 'Manual', 'Approved'],
    default: 'Auto' 
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher' 
  }
}, { timestamps: true });


localizedContentSchema.index({ entityId: 1, entityType: 1, language: 1, field: 1 }, { unique: true });

module.exports = mongoose.models.LocalizedContent || mongoose.model('LocalizedContent', localizedContentSchema);
