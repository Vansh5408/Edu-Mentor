const mongoose = require('mongoose');

const skillProfileSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  
  technicalSkills: [{
      name: String, 
      proficiencyLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Expert'] }
  }],
  
  teachingSkills: [{
      name: String, 
      proficiencyLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Expert'] }
  }],
  
  certifications: [{
      name: String,
      issuer: String,
      issueDate: Date,
      expiryDate: Date,
      credentialUrl: String
  }]
}, { timestamps: true });

module.exports = mongoose.models.SkillProfile || mongoose.model('SkillProfile', skillProfileSchema);
