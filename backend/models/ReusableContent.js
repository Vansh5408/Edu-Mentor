const mongoose = require('mongoose');
const { contentBlockSchema } = require('./LessonDraft');

const reusableContentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  block: contentBlockSchema, 
  
  tags: [String],
  usageCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.models.ReusableContent || mongoose.model('ReusableContent', reusableContentSchema);
