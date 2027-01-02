const crypto = require('crypto');
const Certificate = require('../models/Certificate/Certificate');
const CertificateVerification = require('../models/Certificate/CertificateVerification');
const Course = require('../models/Course/Course');
const Chapter = require('../models/Chapter/Chapter');
const Topic = require('../models/Topic/Topic');
const Lesson = require('../models/Lesson/Lesson');
const Enrollment = require('../models/Enrollment/Enrollment');
const User = require('../models/Student/Student'); 
const AppError = require('../utils/AppError');
const pdfService = require('./pdfService');


const generateCertificate = async (studentId, courseId) => {
  
  const existing = await Certificate.findOne({ studentRef: studentId, courseRef: courseId, status: 'Valid' });
  if (existing) throw new AppError('Certificate already exists for this course', 400);

  const course = await Course.findById(courseId).populate('teacherRef');
  const student = await User.findById(studentId);

  if (!course || !student) throw new AppError('Student or Course not found', 404);

  const enrollment = await Enrollment.findOne({
    student: studentId,
    course: courseId,
    status: { $in: ['Active', 'Completed'] }
  });
  if (!enrollment) {
    throw new AppError('Student must be enrolled in this course to earn a certificate', 403);
  }

  let isCompleted = (enrollment.progressPercentage || 0) >= 100;
  if (!isCompleted) {
    const chapters = await Chapter.find({ courseRef: courseId }).select('_id').lean();
    const chapterIds = chapters.map((ch) => ch._id);
    const topics = chapterIds.length > 0
      ? await Topic.find({ chapterRef: { $in: chapterIds } }).select('_id').lean()
      : [];
    const topicIds = topics.map((t) => t._id);

    const publishedLessons = await Lesson.find({
      status: 'Published',
      $or: [
        { courseRef: courseId },
        ...(topicIds.length > 0 ? [{ topicRef: { $in: topicIds } }] : [])
      ]
    }).select('_id').lean();

    if (publishedLessons.length > 0) {
      const completedSet = new Set((enrollment.completedLessons || []).map((id) => id.toString()));
      isCompleted = publishedLessons.every((lesson) => completedSet.has(lesson._id.toString()));
    }
  }

  if (!isCompleted) {
    throw new AppError('Course must be completed before generating a certificate', 400);
  }

  
  const certificateNumber = `CERT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const verificationToken = crypto.randomBytes(16).toString('hex');

  
  const pdfUrl = await pdfService.generateCertificatePDF({
    studentName: student.fullName || student.name,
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
  if (cert.studentRef.toString() !== String(studentId)) throw new AppError('Unauthorized', 403);
  return cert;
};

const verifyCertificate = async (identifier, reqInfo = {}) => {
  
  const cert = await Certificate.findOne({
    $or: [{ verificationToken: identifier }, { certificateNumber: identifier }]
  })
    .populate('courseRef', 'title')
    .populate({ path: 'studentRef', model: User, select: 'fullName name email' });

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
    studentName: cert.studentRef?.fullName || cert.studentRef?.name,
    courseName: cert.courseRef?.title,
    issueDate: cert.issueDate,
    pdfUrl: cert.certificatePdfUrl
  };
};

const revokeCertificate = async (certId) => {
  const cert = await Certificate.findByIdAndUpdate(certId, { status: 'Revoked' }, { returnDocument: 'after' });
  if (!cert) throw new AppError('Certificate not found', 404);
  return cert;
};

const getAllCertificatesAdmin = async () => {
  return await Certificate.find()
    .populate('courseRef', 'title')
    .populate({ path: 'studentRef', model: User, select: 'fullName name email' })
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
