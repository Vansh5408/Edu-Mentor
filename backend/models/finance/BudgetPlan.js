const mongoose = require('mongoose');

const budgetPlanSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' }, 
  
  name: { type: String, required: true }, 
  periodStart: { type: Date, required: true },
  periodEnd: { type: Date, required: true },
  
  categories: [{
      name: String, 
      allocatedAmount: Number,
      spentAmount: { type: Number, default: 0 }
  }],
  
  totalAllocated: { type: Number, required: true },
  totalSpent: { type: Number, default: 0 },
  currency: { type: String, default: 'USD' }
}, { timestamps: true });

module.exports = mongoose.models.BudgetPlan || mongoose.model('BudgetPlan', budgetPlanSchema);
