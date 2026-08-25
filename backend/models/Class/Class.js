const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  number: { 
    type: Number, 
    required: true, 
    enum: [6, 7, 8, 9, 10, 11, 12] 
  },
  description: { type: String, trim: true },
  subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
  status: { type: String, default: 'Active', enum: ['Active', 'Inactive'] }
}, { timestamps: true });

module.exports = mongoose.models.Class || mongoose.model('Class', classSchema);
