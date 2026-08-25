const mongoose = require('mongoose');

const academicRecordSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  
  academicSession: { type: String, required: true },
  term: { type: String }, 
  
  subjects: [{
    subjectName: String,
    maxMarks: Number,
    obtainedMarks: Number,
    grade: String,
    remarks: String
  }],
  
  totalMaxMarks: Number,
  totalObtainedMarks: Number,
  percentage: Number,
  overallGrade: String,
  
  attendancePercentage: Number,
  
  teacherRemarks: String,
  principalRemarks: String,
  
  isPublished: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.models.AcademicRecord || mongoose.model('AcademicRecord', academicRecordSchema);
