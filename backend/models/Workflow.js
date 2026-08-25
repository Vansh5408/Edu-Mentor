const mongoose = require('mongoose');

const nodeSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, required: true }, 
  position: {
    x: { type: Number, required: true },
    y: { type: Number, required: true }
  },
  data: { type: mongoose.Schema.Types.Mixed, default: {} } 
}, { _id: false });

const edgeSchema = new mongoose.Schema({
  id: { type: String, required: true },
  source: { type: String, required: true },
  target: { type: String, required: true },
  sourceHandle: { type: String }, 
  targetHandle: { type: String },
  label: { type: String }
}, { _id: false });

const workflowSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  triggerEvent: { type: String, required: true }, 
  nodes: [nodeSchema],
  edges: [edgeSchema],
  isActive: { type: Boolean, default: false },
  version: { type: Number, default: 1 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' },
}, { timestamps: true });

module.exports = mongoose.models.Workflow || mongoose.model('Workflow', workflowSchema);
