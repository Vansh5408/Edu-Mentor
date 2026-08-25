const crypto = require('crypto');
const Certificate = require('../models/Certificate/Certificate');
const CertificateVerification = require('../models/Certificate/CertificateVerification');
const Course = require('../models/Course/Course');
const User = require('../models/Student/Student'); 
const AppError = require('../utils/AppError');
const pdfService = require('./pdfService');


const generateCertificate = async (studentId, courseId) => {
  
  const existing = await Certificate.findOne({ studentRef: studentId, courseRef: courseId, status: 'Valid' });
  if (existing) throw new AppError('Certificate already exists for this course', 400);

  const course = await Course.findById(courseId).populate('instructor');
  
  const mongoose = require('mongoose');
  const User = mongoose.model('User');
  const student = await User.findById(studentId);

  if (!course || !student) throw new AppError('Student or Course not found', 404);

  
  const certificateNumber = `CERT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const verificationToken = crypto.randomBytes(16).toString('hex');

  
  const pdfUrl = await pdfService.generateCertificatePDF({
    studentName: student.name,
    courseName: course.title,
    certificateNumber: certificateNumber,
    verificationToken: verificationToken,
    issueDate: new Date()
  });

  const certificate = await Certificate.create({
    certificateNumber,
    studentRef: studentId,
    courseRef: courseId,
    completionDate: new Date(),
    verificationToken,
    certificatePdfUrl: pdfUrl
  });

  return certificate;
};

const getStudentCertificates = async (studentId) => {
  return await Certificate.find({ studentRef: studentId }).populate('courseRef', 'title thumbnail');
};

const getCertificateDetails = async (certId, studentId) => {
  const cert = await Certificate.findById(certId).populate('courseRef', 'title');
  if (!cert) throw new AppError('Certificate not found', 404);
  if (cert.studentRef.toString() !== studentId) throw new AppError('Unauthorized', 403);
  return cert;
};

const verifyCertificate = async (identifier, reqInfo = {}) => {
  
  const cert = await Certificate.findOne({
    $or: [{ verificationToken: identifier }, { certificateNumber: identifier }]
  }).populate('courseRef', 'title').populate('studentRef', 'name');

  if (!cert) throw new AppError('Invalid Certificate', 404);

  
  await CertificateVerification.create({
    certificateRef: cert._id,
    ipAddress: reqInfo.ip,
    userAgent: reqInfo.userAgent,
    statusReturned: cert.status
  });

  return {
    certificateNumber: cert.certificateNumber,
    status: cert.status,
    studentName: cert.studentRef?.name,
    courseName: cert.courseRef?.title,
    issueDate: cert.issueDate,
    pdfUrl: cert.certificatePdfUrl
  };
};

const revokeCertificate = async (certId) => {
  const cert = await Certificate.findByIdAndUpdate(certId, { status: 'Revoked' }, { new: true });
  if (!cert) throw new AppError('Certificate not found', 404);
  return cert;
};

const getAllCertificatesAdmin = async () => {
  return await Certificate.find()
    .populate('courseRef', 'title')
    .populate('studentRef', 'name email')
    .sort({ issueDate: -1 });
};

module.exports = {
  generateCertificate,
  getStudentCertificates,
  getCertificateDetails,
  verifyCertificate,
  revokeCertificate,
  getAllCertificatesAdmin
};
