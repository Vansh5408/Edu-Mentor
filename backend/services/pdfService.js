const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinaryConfig');
const AppError = require('../utils/AppError');
const qrCodeService = require('./qrCodeService');

const getFrontendUrl = () => (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '');

const generateCertificatePDF = async (certificateData) => {
  if (!isCloudinaryConfigured && process.env.NODE_ENV === 'production') {
    throw new AppError('Certificate storage (Cloudinary) is not configured in production', 503);
  }

  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        layout: 'landscape',
        size: 'A4',
        margin: 50
      });
      doc.on('error', reject);

      const safeCertNum = String(certificateData.certificateNumber || 'certificate').replace(/[^a-zA-Z0-9_-]/g, '_');
      const frontendUrl = getFrontendUrl();

      if (isCloudinaryConfigured) {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: 'edumentor/certificates',
            resource_type: 'raw',
            format: 'pdf',
            public_id: `cert_${safeCertNum}`
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result.secure_url);
          }
        );
        doc.pipe(uploadStream);
      } else {
        const certDir = path.join(__dirname, '..', 'uploads', 'certificates');
        fs.mkdirSync(certDir, { recursive: true });
        const fileName = `cert_${safeCertNum}.pdf`;
        const filePath = path.join(certDir, fileName);
        const writeStream = fs.createWriteStream(filePath);
        writeStream.on('finish', () => resolve(`/uploads/certificates/${fileName}`));
        writeStream.on('error', reject);
        doc.pipe(writeStream);
      }

      
      
      
      doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(10).stroke('#1e3a8a');
      doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60).lineWidth(2).stroke('#3b82f6');

      
      doc.font('Helvetica-Bold').fontSize(40).fillColor('#0f172a').text('CERTIFICATE OF COMPLETION', 0, 100, { align: 'center' });
      doc.font('Helvetica').fontSize(16).fillColor('#64748b').text('THIS IS PROUDLY PRESENTED TO', 0, 160, { align: 'center' });

      
      doc.font('Helvetica-Bold').fontSize(36).fillColor('#2563eb').text(certificateData.studentName, 0, 210, { align: 'center' });
      
      doc.moveTo(250, 255).lineTo(doc.page.width - 250, 255).lineWidth(1).stroke('#cbd5e1');

      
      doc.font('Helvetica').fontSize(14).fillColor('#475569').text(
        `For successfully completing the course`,
        0, 280, { align: 'center' }
      );
      
      doc.font('Helvetica-Bold').fontSize(24).fillColor('#0f172a').text(
        certificateData.courseName,
        0, 310, { align: 'center' }
      );

      
      const issueDateStr = new Date(certificateData.issueDate).toLocaleDateString();
      doc.font('Helvetica').fontSize(12).fillColor('#64748b');
      
      doc.text(`Date of Issue: ${issueDateStr}`, 100, 420);
      doc.moveTo(100, 440).lineTo(250, 440).stroke();
      doc.text(`Authorized Signature`, 100, 450);

      
      doc.text(`Certificate No: ${certificateData.certificateNumber}`, doc.page.width - 250, 420, { align: 'right' });
      doc.text(`Verify at: ${frontendUrl}/verify`, doc.page.width - 250, 435, { align: 'right' });

      
      const qrDataUri = await qrCodeService.generateQRCodeBase64(`${frontendUrl}/verify/${certificateData.verificationToken}`);
      
      
      doc.image(qrDataUri, doc.page.width / 2 - 50, 400, { width: 100 });

      doc.end();

    } catch (err) {
      reject(err);
    }
  });
};

module.exports = {
  generateCertificatePDF
};
