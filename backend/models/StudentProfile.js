const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  admissionNumber: { type: String, required: true, unique: true },
  rollNumber: { type: String },
  class: { type: String, required: true },
  section: { type: String, required: true },
  academicSession: { type: String, required: true }, 
  
  bloodGroup: String,
  address: String,
  profilePhotoUrl: String,
  
  status: { type: String, enum: ['Active', 'Inactive', 'Graduated', 'Suspended'], default: 'Active' },
  
  
  guardian: {
    fatherName: String,
    fatherPhone: String,
    motherName: String,
    motherPhone: String,
    primaryEmail: String
  },

  
  emergencyContacts: [{
    name: String,
    relationship: String,
    phone: String
  }],

  
  healthRecord: {
    medicalConditions: [String],
    allergies: [String],
    vaccinationNotes: String,
    medicationNotes: String,
    emergencyInstructions: String
  },

  
  behaviorRecord: {
    warnings: [{
      date: Date,
      reason: String,
      issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      parentAcknowledged: { type: Boolean, default: false }
    }],
    achievements: [{
      date: Date,
      title: String,
      description: String
    }],
    remarks: String
  }
}, { timestamps: true });

studentProfileSchema.index({ class: 1, section: 1 });

module.exports = mongoose.models.StudentProfile || mongoose.model('StudentProfile', studentProfileSchema);
