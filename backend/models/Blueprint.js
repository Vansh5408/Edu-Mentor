const mongoose = require('mongoose');

const blueprintSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  subject: String,
  class: String,
  totalMarks: Number,
  totalQuestions: Number,
  
  rules: [{
    topic: String,
    weightagePercentage: Number, 
    difficultyDistribution: {
      easy: { type: Number, default: 30 }, 
      medium: { type: Number, default: 50 }, 
      hard: { type: Number, default: 20 }  
    },
    bloomDistribution: {
      remembering: Number,
      understanding: Number,
      applying: Number,
      analyzing: Number,
      evaluating: Number,
      creating: Number
    }
  }],
  
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' }
}, { timestamps: true });

module.exports = mongoose.models.Blueprint || mongoose.model('Blueprint', blueprintSchema);
