const logger = require('../utils/logger');

/**
 * Email Service
 * 
 * Trong production, bạn có thể sử dụng:
 * - NodeMailer với Gmail/SMTP
 * - SendGrid
 * - AWS SES
 * - Mailgun
 * 
 * Hiện tại: Log ra console để test
 */

class EmailService {
    /**
     * Gửi email reset password
     */
    async sendPasswordResetEmail(email, username, resetLink) {
        try {
            // TODO: Implement real email sending
            // Hiện tại chỉ log ra console
            
            const emailContent = {
                to: email,
                subject: 'Quiz App - Đặt lại mật khẩu',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                        <h2 style="color: #4F46E5;">🔒 Đặt lại mật khẩu</h2>
                        <p>Xin chào <strong>${username}</strong>,</p>
                        <p>Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản Quiz App của mình.</p>
                        <p>Vui lòng click vào link dưới đây để đặt lại mật khẩu:</p>
                        <p style="margin: 20px 0;">
                            <a href="${resetLink}" 
                               style="background-color: #4F46E5; 
                                      color: white; 
                                      padding: 12px 24px; 
                                      text-decoration: none; 
                                      border-radius: 5px;
                                      display: inline-block;">
                                Đặt lại mật khẩu
                            </a>
                        </p>
                        <p>Hoặc copy link sau vào trình duyệt:</p>
                        <p style="background-color: #f3f4f6; padding: 10px; word-break: break-all;">
                            ${resetLink}
                        </p>
                        <p style="color: #EF4444; font-weight: bold;">
                            ⚠️ Link này sẽ hết hạn sau 1 giờ.
                        </p>
                        <p>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
                        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
                        <p style="color: #6B7280; font-size: 12px;">
                            Quiz App - Ứng dụng quản lý câu hỏi trắc nghiệm
                        </p>
                    </div>
                `
            };
            
            // Log email content (for development)
            logger.info('='.repeat(80));
            logger.info('📧 EMAIL SENT (Development Mode)');
            logger.info('='.repeat(80));
            logger.info(`To: ${emailContent.to}`);
            logger.info(`Subject: ${emailContent.subject}`);
            logger.info(`Reset Link: ${resetLink}`);
            logger.info('='.repeat(80));
            
            // Trong production, thay bằng code gửi email thật:
            /*
            const nodemailer = require('nodemailer');
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASSWORD
                }
            });
            
            await transporter.sendMail({
                from: process.env.EMAIL_FROM,
                to: emailContent.to,
                subject: emailContent.subject,
                html: emailContent.html
            });
            */
            
            return true;
            
        } catch (error) {
            logger.error('Email service error:', error);
            throw error;
        }
    }
    
    /**
     * Gửi email chào mừng
     */
    async sendWelcomeEmail(email, username) {
        try {
            logger.info('='.repeat(80));
            logger.info('📧 WELCOME EMAIL (Development Mode)');
            logger.info('='.repeat(80));
            logger.info(`To: ${email}`);
            logger.info(`Username: ${username}`);
            logger.info('='.repeat(80));
            
            return true;
        } catch (error) {
            logger.error('Welcome email error:', error);
            throw error;
        }
    }
}

module.exports = new EmailService();

