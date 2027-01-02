const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinaryConfig');
const { createCloudinaryStorage } = require('../utils/cloudinaryStorage');
const AppError = require('../utils/AppError');

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.pdf', '.doc', '.docx', '.zip']);
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/jpg',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/zip',
  'application/x-zip-compressed',
]);
const isProd = process.env.NODE_ENV === 'production';

let storage;
if (isCloudinaryConfigured || isProd) {
  storage = createCloudinaryStorage({
    cloudinary,
    isCloudinaryConfigured,
    getParams: (req, file) => {
      const mime = String(file.mimetype || '').toLowerCase();
      const isImage = mime.startsWith('image/');
      return {
        folder: 'edumentor/assignments',
        resource_type: isImage ? 'image' : 'raw',
      };
    },
  });
} else {
  const uploadDir = path.join(__dirname, '..', 'uploads', 'assignments');
  storage = multer.diskStorage({
    destination: (req, file, cb) => {
      fs.mkdirSync(uploadDir, { recursive: true });
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.bin';
      cb(null, `doc-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
    },
  });
}

const fileFilter = (req, file, cb) => {
  const mime = String(file.mimetype || '').toLowerCase();
  const ext = path.extname(file.originalname || '').toLowerCase();

  if (mime === 'image/svg+xml' || ext === '.svg') {
    return cb(new AppError('SVG files are not allowed for security reasons.', 400), false);
  }
  if (ALLOWED_MIME_TYPES.has(mime) && (!ext || ALLOWED_EXTENSIONS.has(ext))) {
    return cb(null, true);
  }
  return cb(new AppError('Invalid file type! Allowed types are JPG, PNG, PDF, DOC, DOCX, ZIP.', 400), false);
};

const documentUploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

module.exports = documentUploadMiddleware;
