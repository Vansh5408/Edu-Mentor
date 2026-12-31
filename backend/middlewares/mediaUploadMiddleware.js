const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinaryConfig');
const AppError = require('../utils/AppError');

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp4', '.webm', '.mov', '.pdf']);

let storage;
if (isCloudinaryConfigured) {
  storage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => {
      let folder = 'edumentor/misc';
      let resource_type = 'auto';

      if (file.mimetype.startsWith('video/')) {
        folder = 'edumentor/videos';
        resource_type = 'video';
      } else if (file.mimetype === 'application/pdf') {
        folder = 'edumentor/notes';
        resource_type = 'raw';
      } else if (file.mimetype.startsWith('image/')) {
        folder = 'edumentor/thumbnails';
        resource_type = 'image';
      }

      return { folder, resource_type };
    },
  });
} else {
  storage = multer.diskStorage({
    destination: (req, file, cb) => {
      let subDir = 'misc';
      if (file.mimetype.startsWith('video/')) subDir = 'videos';
      else if (file.mimetype === 'application/pdf') subDir = 'notes';
      else if (file.mimetype.startsWith('image/')) subDir = 'thumbnails';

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
  if (
    file.mimetype &&
    (file.mimetype.startsWith('image/') ||
      file.mimetype.startsWith('video/') ||
      file.mimetype === 'application/pdf')
  ) {
    cb(null, true);
  } else {
    cb(new AppError('Invalid file type! Only images, videos, and PDFs are allowed.', 400), false);
  }
};

const mediaUploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
});

module.exports = mediaUploadMiddleware;
