const mongoose = require('mongoose');

const recruitmentApplicationSchema = new mongoose.Schema({
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  
  jobTitle: { type: String, required: true },
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'StaffDepartment' },
  
  applicantName: { type: String, required: true },
  applicantEmail: { type: String, required: true },
  applicantPhone: String,
  
  resumeUrl: String,
  coverLetter: String,
  
  status: { type: String, enum: ['Applied', 'Screening', 'Interviewing', 'Offered', 'Hired', 'Rejected'], default: 'Applied' },
  
  interviewerIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  
  feedback: [{
      interviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      comments: String,
      recommendation: { type: String, enum: ['Hire', 'Reject', 'Hold'] }
  }]
}, { timestamps: true });

module.exports = mongoose.models.RecruitmentApplication || mongoose.model('RecruitmentApplication', recruitmentApplicationSchema);
