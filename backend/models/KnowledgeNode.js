const mongoose = require('mongoose');

const knowledgeNodeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['Subject', 'Chapter', 'Topic', 'Concept', 'Skill', 'Question', 'Resource', 'Course', 'Career'], required: true },
  description: { type: String },
  aliases: [{ type: String }],
  status: { type: String, enum: ['Active', 'Draft', 'Deprecated'], default: 'Active' },
  metadata: { type: mongoose.Schema.Types.Mixed } 
}, { timestamps: true });


knowledgeNodeSchema.index({ name: 1, type: 1 }, { unique: true });

module.exports = mongoose.models.KnowledgeNode || mongoose.model('KnowledgeNode', knowledgeNodeSchema);
