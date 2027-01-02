const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinaryConfig');
const { createCloudinaryStorage } = require('../utils/cloudinaryStorage');
const AppError = require('../utils/AppError');

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']);
const ALLOWED_VIDEO_MIMES = new Set(['video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska']);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp4', '.webm', '.mov', '.mkv', '.pdf']);
const isProd = process.env.NODE_ENV === 'production';

let storage;
if (isCloudinaryConfigured || isProd) {
  storage = createCloudinaryStorage({
    cloudinary,
    isCloudinaryConfigured,
    getParams: (req, file) => {
      const mime = String(file.mimetype || '').toLowerCase();
      let folder = 'edumentor/misc';
      let resource_type = 'auto';

      if (mime.startsWith('video/')) {
        folder = 'edumentor/videos';
        resource_type = 'video';
      } else if (mime === 'application/pdf') {
        folder = 'edumentor/notes';
        resource_type = 'raw';
      } else if (mime.startsWith('image/')) {
        folder = 'edumentor/thumbnails';
        resource_type = 'image';
      }

      return { folder, resource_type };
    },
  });
} else {
  storage = multer.diskStorage({
    destination: (req, file, cb) => {
      const mime = String(file.mimetype || '').toLowerCase();
      let subDir = 'misc';
      if (mime.startsWith('video/')) subDir = 'videos';
      else if (mime === 'application/pdf') subDir = 'notes';
      else if (mime.startsWith('image/')) subDir = 'thumbnails';

      const uploadDir = path.join(__dirname, '..', 'uploads', subDir);
      fs.mkdirSync(uploadDir, { recursive: true });
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.bin';
      cb(null, `media-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
    },
  });
}

const fileFilter = (req, file, cb) => {
  const mime = String(file.mimetype || '').toLowerCase();
  const ext = path.extname(file.originalname || '').toLowerCase();

  if (mime === 'image/svg+xml' || ext === '.svg') {
    return cb(new AppError('SVG files are not allowed for security reasons.', 400), false);
  }
  const isAllowedMime =
    ALLOWED_IMAGE_MIMES.has(mime) ||
    ALLOWED_VIDEO_MIMES.has(mime) ||
    mime === 'application/pdf';

  if (isAllowedMime && (!ext || ALLOWED_EXTENSIONS.has(ext))) {
    return cb(null, true);
  }
  return cb(new AppError('Invalid file type! Only JPG, PNG, WEBP, GIF, MP4, WEBM, MOV, MKV, and PDF are allowed.', 400), false);
};

const mediaUploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
});

module.exports = mediaUploadMiddleware;
