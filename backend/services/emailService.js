const axios = require('axios');
const logger = require('../utils/logger');

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

class EmailService {
  constructor() {
    this.apiKey = (process.env.BREVO_API_KEY || process.env.SMTP_PASS || '').trim();
    this.apiUrl = 'https://api.brevo.com/v3/smtp/email';
    this.fromEmail = process.env.EMAIL_FROM || process.env.SMTP_FROM || 'noreply@edumentor.com';
    this.fromName = 'EduMentor';
    
    // Parse EMAIL_FROM/SMTP_FROM if it looks like "Name <email@domain.com>"
    if (this.fromEmail.includes('<') && this.fromEmail.includes('>')) {
      const match = this.fromEmail.match(/(.*)<(.*)>/);
      if (match) {
        this.fromName = match[1].replace(/"/g, '').trim() || this.fromName;
        this.fromEmail = match[2].trim();
      }
    }
  }

  /**
   * Helper function with retry logic to send emails via Brevo API
   */
  async sendEmailWithRetry(mailData, retries = 3) {
    const isPlaceholder = !this.apiKey || this.apiKey === 'mock' || this.apiKey === 'your_brevo_api_key';
    if (isPlaceholder) {
      logger.warn(`Email not sent (API key not configured). To: ${mailData.to[0].email}, Subject: ${mailData.subject}`);
      return false;
    }

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const response = await axios.post(this.apiUrl, mailData, {
          timeout: 10000,
          headers: {
            'accept': 'application/json',
            'api-key': this.apiKey,
            'content-type': 'application/json'
          }
        });
        logger.info(`Email sent successfully: ${response.data.messageId || 'unknown'} on attempt ${attempt}`);
        return true;
      } catch (error) {
        logger.error(`Error sending email (Attempt ${attempt}/${retries}):`, error.response?.data || error.message);
        if (attempt === retries) {
          throw new Error(`Failed to send email after ${retries} attempts.`);
        }
        // Wait before retrying (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, attempt * 1000));
      }
    }
  }

  async sendEmail({ to, subject, html, attachments = [] }) {
    // Format attachments for Brevo API if any exist
    const formattedAttachments = attachments.map(att => {
       if (att.content && att.filename) {
          return {
             content: Buffer.isBuffer(att.content) ? att.content.toString('base64') : Buffer.from(att.content).toString('base64'),
             name: att.filename
          };
       }
       return att;
    });

    const mailData = {
      sender: {
        name: this.fromName,
        email: this.fromEmail
      },
      to: [
        { email: to }
      ],
      subject: subject,
      htmlContent: html,
    };
    
    if (formattedAttachments.length > 0) {
       mailData.attachment = formattedAttachments;
    }

    return this.sendEmailWithRetry(mailData);
  }

  async sendVerificationEmail(to, token, role) {
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5175';
    const link = `${baseUrl}/verify-email?token=${encodeURIComponent(token || '')}&role=${encodeURIComponent(role || '')}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #333;">Verify your EduMentor Account</h1>
        <p>Thank you for registering. Please click the button below to verify your account:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${link}" style="background-color: #4CAF50; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">Verify Email</a>
        </div>
        <p>If you did not request this, please ignore this email.</p>
        <p>Best regards,<br>The EduMentor Team</p>
      </div>`;
    await this.sendEmail({ to, subject: 'Verify your EduMentor Account', html });
  }

  async sendPasswordResetEmail(to, token, role) {
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5175';
    const link = `${baseUrl}/reset-password?token=${encodeURIComponent(token || '')}&role=${encodeURIComponent(role || '')}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #333;">Reset your EduMentor Password</h1>
        <p>We received a request to reset your password. Click the button below to choose a new one:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${link}" style="background-color: #2196F3; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">Reset Password</a>
        </div>
        <p>This link will expire in 15 minutes.</p>
        <p>If you did not request a password reset, you can safely ignore this email.</p>
        <p>Best regards,<br>The EduMentor Team</p>
      </div>`;
    await this.sendEmail({ to, subject: 'Reset your EduMentor Password', html });
  }

  async sendOtpEmail(to, otp) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #333;">Your Authentication Code</h1>
        <p>Here is your One-Time Password (OTP) for EduMentor:</p>
        <div style="text-align: center; margin: 30px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #333;">${escapeHtml(otp)}</span>
        </div>
        <p>This code will expire in 10 minutes. Do not share it with anyone.</p>
        <p>Best regards,<br>The EduMentor Team</p>
      </div>`;
    await this.sendEmail({ to, subject: 'EduMentor - Your OTP Code', html });
  }

  async sendWelcomeEmail(to, name) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #333;">Welcome to EduMentor!</h1>
        <p>Hi ${escapeHtml(name || 'there')},</p>
        <p>We are thrilled to have you on board. EduMentor is here to help you achieve your learning goals.</p>
        <p>Get started by exploring our platform and discovering the courses tailored for you.</p>
        <p>Best regards,<br>The EduMentor Team</p>
      </div>`;
    await this.sendEmail({ to, subject: 'Welcome to EduMentor!', html });
  }
}

module.exports = new EmailService();
