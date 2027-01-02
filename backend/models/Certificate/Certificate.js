const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  certificateNumber: { type: String, required: true, unique: true },
  
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  courseRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  issuedByRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, 
  
  issueDate: { type: Date, default: Date.now },
  completionDate: { type: Date, required: true },
  
  grade: { type: String }, 
  score: { type: Number }, 
  
  status: { type: String, enum: ['Valid', 'Revoked', 'Pending Reissue'], default: 'Valid' },
  
  verificationToken: { type: String, required: true, unique: true },
  qrCodeUrl: { type: String },
  certificatePdfUrl: { type: String, required: true },
  
  templateRef: { type: mongoose.Schema.Types.ObjectId, ref: 'CertificateTemplate' },
}, { timestamps: true });

certificateSchema.index({ studentRef: 1, courseRef: 1 }, { unique: true }); 



module.exports = mongoose.models.Certificate || mongoose.model('Certificate', certificateSchema);
