const { query } = require('../config/database');
const { hashPassword } = require('../utils/passwordHash');
const crypto = require('crypto');
const logger = require('../utils/logger');
const emailService = require('../services/emailService');

/**
 * Tạo token reset password ngẫu nhiên
 */
const generateResetToken = () => {
    return crypto.randomBytes(32).toString('hex');
};

/**
 * Yêu cầu reset password (Quên mật khẩu)
 */
const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email là bắt buộc'
            });
        }
        
        // Tìm user theo email
        const userResult = await query(
            'SELECT id, username, email FROM users WHERE email = $1',
            [email]
        );
        
        if (userResult.rows.length === 0) {
            // Vẫn trả về success để tránh lộ thông tin user có tồn tại không
            return res.json({
                success: true,
                message: 'Nếu email tồn tại, link reset password đã được gửi'
            });
        }
        
        const user = userResult.rows[0];
        
        // Tạo reset token
        const resetToken = generateResetToken();
        const expiresAt = new Date(Date.now() + 3600000); // 1 giờ
        
        // Xóa các token cũ của user này
        await query(
            'DELETE FROM password_resets WHERE user_id = $1',
            [user.id]
        );
        
        // Lưu token mới
        await query(
            `INSERT INTO password_resets (user_id, token, expires_at)
             VALUES ($1, $2, $3)`,
            [user.id, resetToken, expiresAt]
        );
        
        // Tạo reset link
        const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:8080'}/pages/reset-password.html?token=${resetToken}`;
        
        // Gửi email (hoặc log nếu không có email service)
        try {
            await emailService.sendPasswordResetEmail(user.email, user.username, resetLink);
        } catch (emailError) {
            logger.warning('Email service failed, logging reset link:', resetLink);
            logger.info(`Reset link for ${user.email}: ${resetLink}`);
        }
        
        logger.info(`Password reset requested for user: ${user.username}`);
        
        res.json({
            success: true,
            message: 'Nếu email tồn tại, link reset password đã được gửi',
            // Trong môi trường development, có thể trả về link
            ...(process.env.NODE_ENV === 'development' && { resetLink })
        });
        
    } catch (error) {
        logger.error('Forgot password error:', error);
        next(error);
    }
};

/**
 * Xác thực token reset password
 */
const verifyResetToken = async (req, res, next) => {
    try {
        const { token } = req.params;
        
        if (!token) {
            return res.status(400).json({
                success: false,
                message: 'Token là bắt buộc'
            });
        }
        
        // Tìm token
        const result = await query(`
            SELECT pr.*, u.username, u.email
            FROM password_resets pr
            JOIN users u ON pr.user_id = u.id
            WHERE pr.token = $1 AND pr.used = FALSE AND pr.expires_at > NOW()
        `, [token]);
        
        if (result.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Token không hợp lệ hoặc đã hết hạn'
            });
        }
        
        const resetData = result.rows[0];
        
        res.json({
            success: true,
            message: 'Token hợp lệ',
            data: {
                username: resetData.username,
                email: resetData.email
            }
        });
        
    } catch (error) {
        logger.error('Verify reset token error:', error);
        next(error);
    }
};

/**
 * Reset password với token
 */
const resetPassword = async (req, res, next) => {
    try {
        const { token, newPassword } = req.body;
        
        if (!token || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Token và mật khẩu mới là bắt buộc'
            });
        }
        
        // Validate password
        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Mật khẩu phải có ít nhất 6 ký tự'
            });
        }
        
        // Tìm token
        const tokenResult = await query(`
            SELECT pr.*, u.id as user_id, u.username
            FROM password_resets pr
            JOIN users u ON pr.user_id = u.id
            WHERE pr.token = $1 AND pr.used = FALSE AND pr.expires_at > NOW()
        `, [token]);
        
        if (tokenResult.rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Token không hợp lệ hoặc đã hết hạn'
            });
        }
        
        const resetData = tokenResult.rows[0];
        
        // Hash password mới
        const hashedPassword = await hashPassword(newPassword);
        
        // Cập nhật password
        await query(
            'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
            [hashedPassword, resetData.user_id]
        );
        
        // Đánh dấu token đã sử dụng
        await query(
            'UPDATE password_resets SET used = TRUE WHERE token = $1',
            [token]
        );
        
        logger.success(`Password reset successfully for user: ${resetData.username}`);
        
        res.json({
            success: true,
            message: 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập ngay bây giờ.'
        });
        
    } catch (error) {
        logger.error('Reset password error:', error);
        next(error);
    }
};

/**
 * Đổi mật khẩu (khi đã đăng nhập)
 */
const changePassword = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { currentPassword, newPassword } = req.body;
        
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Mật khẩu hiện tại và mật khẩu mới là bắt buộc'
            });
        }
        
        // Validate new password
        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Mật khẩu mới phải có ít nhất 6 ký tự'
            });
        }
        
        // Lấy thông tin user
        const userResult = await query(
            'SELECT * FROM users WHERE id = $1',
            [userId]
        );
        
        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy người dùng'
            });
        }
        
        const user = userResult.rows[0];
        
        // Kiểm tra password hiện tại
        const { comparePassword } = require('../utils/passwordHash');
        const isPasswordValid = await comparePassword(currentPassword, user.password);
        
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Mật khẩu hiện tại không đúng'
            });
        }
        
        // Hash password mới
        const hashedPassword = await hashPassword(newPassword);
        
        // Cập nhật password
        await query(
            'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
            [hashedPassword, userId]
        );
        
        logger.success(`Password changed successfully for user: ${user.username}`);
        
        res.json({
            success: true,
            message: 'Đổi mật khẩu thành công'
        });
        
    } catch (error) {
        logger.error('Change password error:', error);
        next(error);
    }
};

module.exports = {
    forgotPassword,
    verifyResetToken,
    resetPassword,
    changePassword
};

