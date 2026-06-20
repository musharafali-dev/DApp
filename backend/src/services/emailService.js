const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
      port: parseInt(process.env.SMTP_PORT) || 2525,
      auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || ''
      }
    });
  }

  /**
   * Send an email notification
   */
  async sendEmail(to, subject, text, html) {
    try {
      // In development, if credentials are empty, log and simulate
      if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        logger.info(`[Email Simulation] To: ${to} | Subject: ${subject}`);
        logger.info(`[Email Body]: ${text}`);
        return { messageId: 'simulated_id' };
      }

      const mailOptions = {
        from: `"Decentralized Marketplace DApp" <${process.env.SMTP_USER}>`,
        to,
        subject,
        text,
        html
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info(`Email sent successfully: ${info.messageId}`);
      return info;
    } catch (error) {
      logger.error('Send email error:', error);
      // Don't throw, just return null so it doesn't break the application flow
      return null;
    }
  }

  /**
   * Notify buyer about order updates
   */
  async notifyOrderStatus(userEmail, orderId, status) {
    const subject = `Order #${orderId} Updated`;
    const text = `Hello,\n\nYour order #${orderId} status has been updated to: ${status}.\n\nBest regards,\nDecentralized Marketplace Team`;
    const html = `<p>Hello,</p><p>Your order <strong>#${orderId}</strong> status has been updated to: <strong>${status}</strong>.</p><br/><p>Best regards,<br/>Decentralized Marketplace Team</p>`;
    return this.sendEmail(userEmail, subject, text, html);
  }
}

module.exports = new EmailService();
