const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema({
  resource: { type: String, required: true }, 
  action: { type: String, enum: ['create', 'read', 'update', 'delete', 'manage', 'publish', 'approve'], required: true },
  
  description: String
}, { timestamps: true });


permissionSchema.index({ resource: 1, action: 1 }, { unique: true });

module.exports = mongoose.models.Permission || mongoose.model('Permission', permissionSchema);
