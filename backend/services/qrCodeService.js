const QRCode = require('qrcode');

const generateQRCodeBase64 = async (url) => {
  try {
    return await QRCode.toDataURL(url, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      }
    });
  } catch (err) {
    console.error('Failed to generate QR Code:', err);
    throw new Error('QR Code Generation Failed');
  }
};

module.exports = {
  generateQRCodeBase64
};
