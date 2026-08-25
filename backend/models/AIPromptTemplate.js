const mongoose = require('mongoose');

const aiPromptTemplateSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: String,
  
  category: { type: String, enum: ['Lesson', 'Quiz', 'Report', 'Announcement', 'Feedback', 'General'], required: true },
  targetRole: { type: String, enum: ['Student', 'Teacher', 'Admin', 'Parent', 'Institute Owner', 'All'], required: true },
  
  templateString: { type: String, required: true }, 
  variables: [{ type: String }], 
  
  version: { type: Number, default: 1 },
  isActive: { type: Boolean, default: true },
  
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' }, 
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.models.AIPromptTemplate || mongoose.model('AIPromptTemplate', aiPromptTemplateSchema);
