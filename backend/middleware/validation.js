const logger = require('../utils/logger');

/**
 * Validate email format
 */
const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate password strength
 */
const validatePassword = (password) => {
    // Ít nhất 6 ký tự
    return password && password.length >= 6;
};

/**
 * Validate username
 */
const validateUsername = (username) => {
    // Chỉ chứa chữ, số và underscore, 3-50 ký tự
    const usernameRegex = /^[a-zA-Z0-9_]{3,50}$/;
    return usernameRegex.test(username);
};

/**
 * Middleware validate đăng ký
 */
const validateRegister = (req, res, next) => {
    const { username, email, password } = req.body;
    
    const errors = [];
    
    if (!username) {
        errors.push('Username là bắt buộc');
    } else if (!validateUsername(username)) {
        errors.push('Username phải có 3-50 ký tự và chỉ chứa chữ, số, underscore');
    }
    
    if (!email) {
        errors.push('Email là bắt buộc');
    } else if (!validateEmail(email)) {
        errors.push('Email không hợp lệ');
    }
    
    if (!password) {
        errors.push('Password là bắt buộc');
    } else if (!validatePassword(password)) {
        errors.push('Password phải có ít nhất 6 ký tự');
    }
    
    if (errors.length > 0) {
        logger.warning('Validation failed:', errors);
        return res.status(400).json({
            success: false,
            message: 'Dữ liệu không hợp lệ',
            errors: errors
        });
    }
    
    next();
};

/**
 * Middleware validate đăng nhập
 */
const validateLogin = (req, res, next) => {
    const { username, password } = req.body;
    
    const errors = [];
    
    if (!username) {
        errors.push('Username là bắt buộc');
    }
    
    if (!password) {
        errors.push('Password là bắt buộc');
    }
    
    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Dữ liệu không hợp lệ',
            errors: errors
        });
    }
    
    next();
};

/**
 * Middleware validate tạo câu hỏi
 */
const validateQuestion = (req, res, next) => {
    const { topic_id, question_text, answers } = req.body;
    
    const errors = [];
    
    if (!topic_id) {
        errors.push('Topic ID là bắt buộc');
    }
    
    if (!question_text || question_text.trim() === '') {
        errors.push('Nội dung câu hỏi là bắt buộc');
    }
    
    if (!answers || !Array.isArray(answers) || answers.length < 2) {
        errors.push('Phải có ít nhất 2 câu trả lời');
    } else {
        const correctAnswers = answers.filter(a => a.is_correct);
        if (correctAnswers.length === 0) {
            errors.push('Phải có ít nhất 1 câu trả lời đúng');
        }
    }
    
    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Dữ liệu không hợp lệ',
            errors: errors
        });
    }
    
    next();
};

module.exports = {
    validateEmail,
    validatePassword,
    validateUsername,
    validateRegister,
    validateLogin,
    validateQuestion
};

