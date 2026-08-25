const mongoose = require('mongoose');

const resumeProfileSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  personalInfo: {
    fullName: String,
    email: String,
    phone: String,
    linkedin: String,
    github: String,
    portfolio: String
  },
  
  summary: String,
  
  education: [{
    institution: String,
    degree: String, 
    fieldOfStudy: String,
    startDate: Date,
    endDate: Date, 
    score: String 
  }],
  
  skills: [{
    name: String,
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'] }
  }],
  
  projects: [{
    title: String,
    description: String,
    technologies: [String],
    link: String
  }],
  
  achievements: [{
    title: String,
    date: Date,
    description: String
  }],
  
  certificates: [{
    name: String,
    issuer: String,
    date: Date,
    url: String
  }]
}, { timestamps: true });

module.exports = mongoose.models.ResumeProfile || mongoose.model('ResumeProfile', resumeProfileSchema);
