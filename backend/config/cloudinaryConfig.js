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
  if (!url || typeof url !== 'string') return null;
  try {
    const cleanUrl = url.split('?')[0].split('#')[0];
    const marker = '/upload/';
    const uploadIdx = cleanUrl.indexOf(marker);
    if (uploadIdx === -1) return null;

    let assetPath = cleanUrl.slice(uploadIdx + marker.length);
    // Strip optional transformation/version segments (e.g. "c_limit,w_500/v1700000000/")
    const versionMatch = assetPath.match(/(?:^|\/)v\d+\/(.+)$/);
    if (versionMatch) {
      assetPath = versionMatch[1];
    }

    const isRaw = cleanUrl.includes('/raw/upload/');
    const publicId = isRaw ? assetPath : assetPath.replace(/\.[^/.]+$/, '');
    return publicId || null;
  } catch (_error) {
    return null;
  }
};

module.exports = {
  cloudinary,
  extractPublicId,
  isCloudinaryConfigured,
};
