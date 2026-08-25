const certificateService = require('../services/certificateService');
const responseFormatter = require('../utils/responseFormatter');
const AppError = require('../utils/AppError');


const generateCertificate = async (req, res) => {
  const certificate = await certificateService.generateCertificate(req.user.id, req.params.courseId);
  res.status(201).json(responseFormatter.success('Certificate generated', certificate));
};

const getStudentCertificates = async (req, res) => {
  const certificates = await certificateService.getStudentCertificates(req.user.id);
  res.status(200).json(responseFormatter.success('Certificates fetched', certificates));
};

const getCertificateDetails = async (req, res) => {
  const certificate = await certificateService.getCertificateDetails(req.params.id, req.user.id);
  res.status(200).json(responseFormatter.success('Certificate details fetched', certificate));
};


const verifyCertificate = async (req, res) => {
  const reqInfo = {
    ip: req.ip,
    userAgent: req.headers['user-agent']
  };
  const result = await certificateService.verifyCertificate(req.params.token, reqInfo);
  res.status(200).json(responseFormatter.success('Certificate verified', result));
};


const revokeCertificate = async (req, res) => {
  const certificate = await certificateService.revokeCertificate(req.params.id);
  res.status(200).json(responseFormatter.success('Certificate revoked', certificate));
};

const getAllCertificatesAdmin = async (req, res) => {
  const certificates = await certificateService.getAllCertificatesAdmin();
  res.status(200).json(responseFormatter.success('All certificates fetched', certificates));
};

module.exports = {
  generateCertificate,
  getStudentCertificates,
  getCertificateDetails,
  verifyCertificate,
  revokeCertificate,
  getAllCertificatesAdmin
};
