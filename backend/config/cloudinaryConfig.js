const { v2: cloudinary } = require('cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'demo_cloud',
  api_key: process.env.CLOUDINARY_API_KEY || 'demo_key',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'demo_secret'
});

const extractPublicId = (url) => {
  if (!url) return null;
  try {
    const parts = url.split('/');
    const lastPart = parts[parts.length - 1];
    const publicId = lastPart.split('.')[0];
    return `edumentor/profiles/${publicId}`;
  } catch (error) {
    return null;
  }
};

module.exports = {
  cloudinary,
  extractPublicId
};
