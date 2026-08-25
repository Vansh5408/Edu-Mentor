const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const { cloudinary } = require('../config/cloudinaryConfig');
const AppError = require('../utils/AppError');

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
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

    return {
      folder: folder,
      resource_type: resource_type
    };
  }
});

const fileFilter = (req, file, cb) => {
  if (
    file.mimetype.startsWith('image/') || 
    file.mimetype.startsWith('video/') || 
    file.mimetype === 'application/pdf'
  ) {
    cb(null, true);
  } else {
    cb(new AppError('Invalid file type! Only images, videos, and PDFs are allowed.', 400), false);
  }
};

const mediaUploadMiddleware = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024 
  }
});

module.exports = mediaUploadMiddleware;
