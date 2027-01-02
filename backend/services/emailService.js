const axios = require('axios');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PLACEHOLDER_KEYS = new Set([
  'mock',
  'your_brevo_api_key',
  'YOUR_BREVO_API_KEY',
  'placeholder',
  'changeme'
]);

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const maskEmail = (email = '') => {
  const clean = String(email).trim();
  const at = clean.indexOf('@');
  if (at <= 1) return '***';
  return `${clean.slice(0, 2)}***${clean.slice(at)}`;
};

const isTransientError = (error) => {
  if (!error) return false;
  if (!error.response) return true;
  const status = error.response.status;
  return status === 429 || status >= 500;
};

class EmailService {
  getConfig() {
    const apiKey = (process.env.BREVO_API_KEY || '').trim();
    const senderEmail = (process.env.BREVO_SENDER_EMAIL || '').trim();
    const senderName = (process.env.BREVO_SENDER_NAME || 'EduMentor').trim() || 'EduMentor';
    const rawFrontendUrl = (process.env.FRONTEND_URL || '').trim().replace(/\/+$/, '');
    const frontendUrl =
      rawFrontendUrl ||
      (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173');

    return {
      apiKey,
      apiUrl: BREVO_API_URL,
      senderEmail,
      senderName,
      frontendUrl
    };
  }

  getConfigError() {
    const { apiKey, senderEmail, frontendUrl } = this.getConfig();
    if (!apiKey || PLACEHOLDER_KEYS.has(apiKey)) {
      return 'Email service is not configured: BREVO_API_KEY is missing.';
    }
    if (apiKey.startsWith('xsmtpsib-')) {
      return 'Email service is misconfigured: BREVO_API_KEY must be a Brevo REST API key (xkeysib-...), not an SMTP key (xsmtpsib-...).';
    }
    if (!senderEmail || !EMAIL_RE.test(senderEmail)) {
      return 'Email service is not configured: a valid verified BREVO_SENDER_EMAIL is required.';
    }
    if (!frontendUrl) {
      return 'Email service is not configured: FRONTEND_URL is required in production.';
    }
    return null;
  }

  isConfigured() {
    return this.getConfigError() === null;
  }

  classifyBrevoError(error, recipientEmail) {
    const status = error?.response?.status;
    const data = error?.response?.data;
    const code = String(data?.code || '').toLowerCase();
    const brevoMessage = typeof data?.message === 'string' ? data.message : String(error?.message || '');
    const lowerMsg = brevoMessage.toLowerCase();

    logger.error('Brevo transactional email API error', {
      status: status || null,
      code: code || null,
      recipient: maskEmail(recipientEmail),
      message: brevoMessage
    });

    if (!error?.response) {
      if (error?.code === 'ECONNABORTED' || lowerMsg.includes('timeout')) {
        return new ApiError(503, 'Email service timed out while contacting Brevo. Please try again.');
      }
      return new ApiError(503, 'Unable to reach Brevo email service due to a network error. Please try again.');
    }

    if (
      code === 'permission_denied' ||
      lowerMsg.includes('not yet activated') ||
      lowerMsg.includes('smtp account')
    ) {
      return new ApiError(
        503,
        'Brevo transactional email sending is not yet activated on this account (permission_denied). Please contact contact@brevo.com to activate transactional email sending.'
      );
    }

    if (
      lowerMsg.includes('unrecognised ip') ||
      lowerMsg.includes('unrecognized ip') ||
      lowerMsg.includes('unauthorized ip') ||
      lowerMsg.includes('authorised_ips') ||
      lowerMsg.includes('authorized ip')
    ) {
      return new ApiError(
        503,
        'Email service rejected this server outbound IP address. Please verify the IP is authorized in Brevo Security settings.'
      );
    }

    if (status === 401 || status === 403 || code === 'unauthorized' || lowerMsg.includes('invalid api key') || lowerMsg.includes('key not found')) {
      return new ApiError(503, 'Email service authentication failed. Please check BREVO_API_KEY in backend environment variables.');
    }

    if (lowerMsg.includes('sender')) {
      return new ApiError(
        502,
        'Email sender address is invalid or not verified in Brevo. Please verify BREVO_SENDER_EMAIL in your Brevo dashboard.'
      );
    }

    if (
      status === 400 &&
      (lowerMsg.includes('recipient') || lowerMsg.includes('to.email') || lowerMsg.includes('email is not valid') || lowerMsg.includes('invalid email'))
    ) {
      return new ApiError(400, 'The recipient email address is invalid and cannot receive emails.');
    }

    if (status === 429) {
      return new ApiError(429, 'Email service rate limit reached. Please wait a moment and try again.');
    }

    if (status >= 400 && status < 500) {
      return new ApiError(400, brevoMessage || 'Email request was rejected by Brevo.');
    }

    return new ApiError(502, 'Brevo email service is temporarily unavailable. Please try again later.');
  }

  async sendEmailWithRetry(mailData, retries = 2, timeoutMs = 10000) {
    const configError = this.getConfigError();
    if (configError) {
      throw new ApiError(503, configError);
    }

    const { apiKey, apiUrl } = this.getConfig();
    const recipientEmail = mailData?.to?.[0]?.email || '';
    const maxAttempts = Math.max(1, Number(retries) || 1);

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await axios.post(apiUrl, mailData, {
          timeout: timeoutMs,
          headers: {
            accept: 'application/json',
            'api-key': apiKey,
            'content-type': 'application/json'
          }
        });

        const messageId = response?.data?.messageId;
        if (!response || response.status < 200 || response.status >= 300 || !messageId) {
          throw new ApiError(502, 'Brevo did not confirm email delivery (missing messageId).');
        }

        logger.info('Brevo email accepted', {
          status: response.status,
          messageId,
          recipient: maskEmail(recipientEmail),
          subject: mailData.subject,
          attempt
        });

        return { sent: true, messageId, status: response.status };
      } catch (error) {
        if (error instanceof ApiError) {
          throw error;
        }
        if (attempt === maxAttempts || !isTransientError(error)) {
          throw this.classifyBrevoError(error, recipientEmail);
        }
        logger.warn('Retrying transient Brevo API failure', {
          attempt,
          maxAttempts,
          status: error?.response?.status || null,
          recipient: maskEmail(recipientEmail)
        });
        await new Promise((resolve) => setTimeout(resolve, attempt * 600));
      }
    }

    throw new ApiError(502, 'Email delivery failed unexpectedly.');
  }

  async sendEmail({ to, subject, html, text, attachments = [], retries = 2, timeoutMs = 10000 }) {
    const recipient = typeof to === 'string' ? to.trim().toLowerCase() : '';
    if (!EMAIL_RE.test(recipient)) {
      throw new ApiError(400, 'Please provide a valid recipient email address.');
    }

    const configError = this.getConfigError();
    if (configError) {
      throw new ApiError(503, configError);
    }

    const { senderEmail, senderName } = this.getConfig();
    const formattedAttachments = attachments.map((att) => {
      if (att.content && att.filename) {
        return {
          content: Buffer.isBuffer(att.content)
            ? att.content.toString('base64')
            : Buffer.from(att.content).toString('base64'),
          name: att.filename
        };
      }
      return att;
    });

    const mailData = {
      sender: {
        name: senderName,
        email: senderEmail
      },
      to: [{ email: recipient }],
      subject,
      htmlContent: html
    };

    if (text) {
      mailData.textContent = text;
    }

    if (formattedAttachments.length > 0) {
      mailData.attachment = formattedAttachments;
    }

    return this.sendEmailWithRetry(mailData, retries, timeoutMs);
  }

  async sendVerificationEmail(to, token, role, options = {}) {
    const configError = this.getConfigError();
    if (configError) {
      throw new ApiError(503, configError);
    }

    const { frontendUrl } = this.getConfig();
    const link = `${frontendUrl}/verify-email?token=${encodeURIComponent(token || '')}&role=${encodeURIComponent(role || '')}`;
    const otp = options.otp ? String(options.otp).trim() : '';

    const otpHtmlBlock = otp
      ? `
        <p style="margin-top: 24px;">Or enter this 6-digit verification code on the verification page (expires in 10 minutes):</p>
        <div style="text-align: center; margin: 20px 0;">
          <span style="display: inline-block; padding: 12px 24px; background: #F1F5F9; border-radius: 8px; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #0F172A;">${escapeHtml(otp)}</span>
        </div>`
      : '';

    const otpTextBlock = otp
      ? `\n\nOr enter this 6-digit verification code (expires in 10 minutes): ${otp}`
      : '';

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1E293B;">
        <h1 style="color: #312E81; margin-bottom: 12px;">Verify your EduMentor Account</h1>
        <p>Thank you for registering with EduMentor. Please verify your email address to activate your login.</p>
        <div style="text-align: center; margin: 28px 0;">
          <a href="${escapeHtml(link)}" style="background-color: #4F46E5; color: #FFFFFF; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Verify Email</a>
        </div>
        <p style="font-size: 13px; color: #64748B;">This verification link expires in 24 hours. If the button does not work, copy and paste this URL into your browser:</p>
        <p style="font-size: 12px; color: #475569; word-break: break-all;">${escapeHtml(link)}</p>
        ${otpHtmlBlock}
        <p style="margin-top: 24px; font-size: 13px; color: #64748B;">If you did not create this account, you can safely ignore this email.</p>
        <p style="margin-top: 16px;">Best regards,<br>The EduMentor Team</p>
      </div>`;

    const text = `Verify your EduMentor Account\n\nThank you for registering. Open this link to verify your email (expires in 24 hours):\n${link}${otpTextBlock}\n\nIf you did not create this account, ignore this email.\n\nThe EduMentor Team`;

    return this.sendEmail({
      to,
      subject: 'Verify your EduMentor Account',
      html,
      text,
      retries: options.retries ?? 2,
      timeoutMs: options.timeoutMs ?? 10000
    });
  }

  async sendPasswordResetEmail(to, token, role, options = {}) {
    const configError = this.getConfigError();
    if (configError) {
      throw new ApiError(503, configError);
    }

    const { frontendUrl } = this.getConfig();
    const link = `${frontendUrl}/reset-password?token=${encodeURIComponent(token || '')}&role=${encodeURIComponent(role || '')}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1E293B;">
        <h1 style="color: #312E81; margin-bottom: 12px;">Reset your EduMentor Password</h1>
        <p>We received a request to reset your password. Click the button below to choose a new one:</p>
        <div style="text-align: center; margin: 28px 0;">
          <a href="${escapeHtml(link)}" style="background-color: #2563EB; color: #FFFFFF; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Reset Password</a>
        </div>
        <p style="font-size: 13px; color: #64748B;">This link expires in 15 minutes.</p>
        <p style="font-size: 12px; color: #475569; word-break: break-all;">${escapeHtml(link)}</p>
        <p style="margin-top: 20px; font-size: 13px; color: #64748B;">If you did not request a password reset, you can safely ignore this email.</p>
        <p style="margin-top: 16px;">Best regards,<br>The EduMentor Team</p>
      </div>`;

    const text = `Reset your EduMentor Password\n\nOpen this link to reset your password (expires in 15 minutes):\n${link}\n\nIf you did not request this, ignore this email.\n\nThe EduMentor Team`;

    return this.sendEmail({
      to,
      subject: 'Reset your EduMentor Password',
      html,
      text,
      retries: options.retries ?? 2,
      timeoutMs: options.timeoutMs ?? 10000
    });
  }

  async sendOtpEmail(to, otp, options = {}) {
    const cleanOtp = String(otp || '').trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      throw new ApiError(400, 'OTP must be a 6-digit code.');
    }

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1E293B;">
        <h1 style="color: #312E81; margin-bottom: 12px;">Your Verification Code</h1>
        <p>Here is your One-Time Password (OTP) for EduMentor:</p>
        <div style="text-align: center; margin: 28px 0;">
          <span style="display: inline-block; padding: 12px 24px; background: #F1F5F9; border-radius: 8px; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #0F172A;">${escapeHtml(cleanOtp)}</span>
        </div>
        <p style="font-size: 13px; color: #64748B;">This code expires in 10 minutes. Do not share it with anyone.</p>
        <p style="margin-top: 16px;">Best regards,<br>The EduMentor Team</p>
      </div>`;

    const text = `Your EduMentor OTP Code\n\nYour 6-digit verification code is: ${cleanOtp}\n\nThis code expires in 10 minutes. Do not share it with anyone.\n\nThe EduMentor Team`;

    return this.sendEmail({
      to,
      subject: 'EduMentor - Your OTP Code',
      html,
      text,
      retries: options.retries ?? 2,
      timeoutMs: options.timeoutMs ?? 10000
    });
  }

  async sendWelcomeEmail(to, name, options = {}) {
    const configError = this.getConfigError();
    if (configError) {
      throw new ApiError(503, configError);
    }

    const { frontendUrl } = this.getConfig();
    const loginUrl = `${frontendUrl}/login`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #1E293B;">
        <h1 style="color: #312E81; margin-bottom: 12px;">Welcome to EduMentor!</h1>
        <p>Hi ${escapeHtml(name || 'there')},</p>
        <p>Your email address has been verified and your account is now active.</p>
        <p>Start exploring structured CBSE &amp; ICSE courses, mock tests, and personalized analytics.</p>
        <div style="text-align: center; margin: 28px 0;">
          <a href="${escapeHtml(loginUrl)}" style="background-color: #4F46E5; color: #FFFFFF; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Sign in to EduMentor</a>
        </div>
        <p style="margin-top: 16px;">Best regards,<br>The EduMentor Team</p>
      </div>`;

    const text = `Welcome to EduMentor!\n\nHi ${name || 'there'},\n\nYour email has been verified and your account is now active. Sign in at: ${loginUrl}\n\nThe EduMentor Team`;

    return this.sendEmail({
      to,
      subject: 'Welcome to EduMentor!',
      html,
      text,
      retries: options.retries ?? 1,
      timeoutMs: options.timeoutMs ?? 10000
    });
  }
}

module.exports = new EmailService();
