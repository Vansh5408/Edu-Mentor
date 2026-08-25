const mongoose = require('mongoose');

const businessMetricSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    unique: true
  },
  totalRevenue: {
    type: Number,
    default: 0
  },
  activeUsers: {
    type: Number,
    default: 0
  },
  newSignups: {
    type: Number,
    default: 0
  },
  courseEnrollments: {
    type: Number,
    default: 0
  },
  churnRate: {
    type: Number,
    default: 0
  },
  retentionRate: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.models.BusinessMetric || mongoose.model('BusinessMetric', businessMetricSchema);
