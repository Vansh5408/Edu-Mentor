const mongoose = require('mongoose');

const navigationMenuSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true, 
    trim: true
  },
  items: [{
    label: { type: String, required: true },
    url: { type: String, required: true },
    icon: { type: String },
    target: { type: String, enum: ['_self', '_blank'], default: '_self' },
    order: { type: Number, default: 0 },
    children: [{
      label: { type: String, required: true },
      url: { type: String, required: true },
      icon: { type: String },
      target: { type: String, enum: ['_self', '_blank'], default: '_self' },
      order: { type: Number, default: 0 }
    }]
  }],
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  }
}, { timestamps: true });

module.exports = mongoose.models.NavigationMenu || mongoose.model('NavigationMenu', navigationMenuSchema);
