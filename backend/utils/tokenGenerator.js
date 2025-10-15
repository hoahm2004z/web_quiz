const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');

/**
 * Tạo JWT token
 * @param {Object} payload - Dữ liệu để mã hóa trong token
 * @returns {string} - JWT token
 */
const generateToken = (payload) => {
    try {
        const token = jwt.sign(payload, jwtConfig.secret, jwtConfig.signOptions);
        return token;
    } catch (error) {
        console.error('Lỗi khi tạo token:', error);
        throw new Error('Không thể tạo token');
    }
};

/**
 * Xác thực JWT token
 * @param {string} token - JWT token
 * @returns {Object} - Decoded payload
 */
const verifyToken = (token) => {
    try {
        const decoded = jwt.verify(token, jwtConfig.secret, jwtConfig.verifyOptions);
        return decoded;
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw new Error('Token đã hết hạn');
        } else if (error.name === 'JsonWebTokenError') {
            throw new Error('Token không hợp lệ');
        } else {
            throw new Error('Không thể xác thực token');
        }
    }
};

/**
 * Decode token mà không xác thực
 * @param {string} token - JWT token
 * @returns {Object} - Decoded payload
 */
const decodeToken = (token) => {
    return jwt.decode(token);
};

module.exports = {
    generateToken,
    verifyToken,
    decodeToken
};

