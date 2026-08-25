const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    trim: true,
    enum: ['Mathematics', 'Science', 'English', 'Hindi', 'Social Science', 'Computer', 'Sanskrit']
  },
  description: { type: String, trim: true },
  classRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  icon: { type: String }, 
  status: { type: String, default: 'Active', enum: ['Active', 'Inactive'] }
}, { timestamps: true });

subjectSchema.index({ classRef: 1 });

module.exports = mongoose.models.Subject || mongoose.model('Subject', subjectSchema);
