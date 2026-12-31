const { v2: cloudinary } = require('cloudinary');

const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

const PLACEHOLDERS = new Set(['demo_cloud', 'demo_key', 'demo_secret', 'your_cloud_name', 'your_api_key', 'your_api_secret']);

const isCloudinaryConfigured = Boolean(
  cloudName &&
  apiKey &&
  apiSecret &&
  !PLACEHOLDERS.has(cloudName) &&
  !PLACEHOLDERS.has(apiKey) &&
  !PLACEHOLDERS.has(apiSecret)
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });
}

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
  extractPublicId,
  isCloudinaryConfigured,
};
