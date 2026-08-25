const mongoose = require('mongoose');
const { contentBlockSchema } = require('./LessonDraft');

const contentTemplateSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  
  type: {
    type: String,
    enum: ['lesson', 'chapter', 'quiz', 'assignment', 'interactive_session'],
    required: true
  },
  
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  
  blocks: [contentBlockSchema],
  
  isGlobal: { type: Boolean, default: false }, 
  tags: [String]
}, { timestamps: true });

module.exports = mongoose.models.ContentTemplate || mongoose.model('ContentTemplate', contentTemplateSchema);
