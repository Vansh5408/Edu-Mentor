const mongoose = require('mongoose');

const dashboardLayoutSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  roleTarget: { type: String, enum: ['Admin', 'Super Admin', 'Teacher', 'Institute Owner', 'Specific User'] },
  
  name: { type: String, required: true },
  
  widgets: [{
    metricId: { type: mongoose.Schema.Types.ObjectId, ref: 'BusinessMetric' },
    type: { type: String, enum: ['NumberCard', 'LineChart', 'BarChart', 'PieChart', 'DataTable'] },
    position: { x: Number, y: Number, w: Number, h: Number },
    config: mongoose.Schema.Types.Mixed
  }]
}, { timestamps: true });

module.exports = mongoose.models.DashboardLayout || mongoose.model('DashboardLayout', dashboardLayoutSchema);
