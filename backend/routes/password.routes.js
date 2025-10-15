const express = require('express');
const router = express.Router();
const passwordController = require('../controllers/passwordController');
const authMiddleware = require('../middleware/authMiddleware');

// Quên mật khẩu (không cần auth)
router.post('/forgot-password', passwordController.forgotPassword);

// Xác thực token reset
router.get('/verify-token/:token', passwordController.verifyResetToken);

// Reset password với token
router.post('/reset-password', passwordController.resetPassword);

// Đổi mật khẩu (cần auth)
router.post('/change-password', authMiddleware, passwordController.changePassword);

module.exports = router;

