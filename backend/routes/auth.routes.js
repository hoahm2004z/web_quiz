const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateRegister, validateLogin } = require('../middleware/validation');

// Đăng ký
router.post('/register', validateRegister, authController.register);

// Đăng nhập
router.post('/login', validateLogin, authController.login);

// Xác thực token
router.get('/verify', authMiddleware, authController.verify);

// Lấy profile
router.get('/profile', authMiddleware, authController.getProfile);

module.exports = router;

