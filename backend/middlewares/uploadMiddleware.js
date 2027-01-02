const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinaryConfig');
const { createCloudinaryStorage } = require('../utils/cloudinaryStorage');
const AppError = require('../utils/AppError');

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const isProd = process.env.NODE_ENV === 'production';

let storage;
if (isCloudinaryConfigured || isProd) {
  storage = createCloudinaryStorage({
    cloudinary,
    isCloudinaryConfigured,
    getParams: () => ({
      folder: 'edumentor/profiles',
      resource_type: 'image',
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      transformation: [{ width: 500, height: 500, crop: 'limit' }],
    }),
  });
} else {
  const uploadDir = path.join(__dirname, '..', 'uploads', 'profiles');
  storage = multer.diskStorage({
    destination: (req, file, cb) => {
      fs.mkdirSync(uploadDir, { recursive: true });
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.png';
      cb(null, `profile-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
    },
  });
}

const fileFilter = (req, file, cb) => {
  const mime = String(file.mimetype || '').toLowerCase();
  const ext = path.extname(file.originalname || '').toLowerCase();

  if (mime === 'image/svg+xml' || ext === '.svg') {
    return cb(new AppError('SVG images are not allowed for security reasons.', 400), false);
  }
  if (ALLOWED_MIME_TYPES.has(mime) && (!ext || ALLOWED_EXTENSIONS.has(ext))) {
    return cb(null, true);
  }
  return cb(new AppError('Invalid image type! Allowed types are JPG, PNG, and WEBP.', 400), false);
};

const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

module.exports = uploadMiddleware;
