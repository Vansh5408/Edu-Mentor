const mongoose = require('mongoose');

const difficultyRuleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  logic: {
    
    consecutiveCorrectToIncrease: { type: Number, default: 2 },
    consecutiveWrongToDecrease: { type: Number, default: 1 },
    increaseDelta: { type: Number, default: 0.5 }, 
    decreaseDelta: { type: Number, default: 0.5 }
  },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' }
}, { timestamps: true });

module.exports = mongoose.models.DifficultyRule || mongoose.model('DifficultyRule', difficultyRuleSchema);
