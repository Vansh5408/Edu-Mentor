const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'userModel',
    required: true
  },
  userModel: {
    type: String,
    enum: ['Teacher', 'Admin'],
    required: true
  },
  type: {
    type: String,
    enum: ['StudentReport', 'TeacherReport', 'CourseReport', 'RevenueReport', 'PlatformReport'],
    required: true
  },
  format: {
    type: String,
    enum: ['PDF', 'CSV', 'Excel'],
    required: true
  },
  status: {
    type: String,
    enum: ['Processing', 'Completed', 'Failed'],
    default: 'Processing'
  },
  fileUrl: {
    type: String 
  },
  parameters: {
    type: mongoose.Schema.Types.Mixed 
  }
}, { timestamps: true });

module.exports = mongoose.models.Report || mongoose.model('Report', reportSchema);
