const { verifyToken } = require('../utils/tokenGenerator');
const logger = require('../utils/logger');

/**
 * Middleware xác thực JWT token
 */
const authMiddleware = (req, res, next) => {
    try {
        // Lấy token từ header Authorization
        const authHeader = req.headers.authorization;
        
        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: 'Không tìm thấy token xác thực'
            });
        }
        
        // Format: "Bearer TOKEN"
        const token = authHeader.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Token không hợp lệ'
            });
        }
        
        // Xác thực token
        const decoded = verifyToken(token);
        
        // Gắn thông tin user vào request
        req.user = {
            id: decoded.id,
            username: decoded.username,
            email: decoded.email,
            role: decoded.role
        };
        
        logger.debug('User authenticated:', req.user);
        
        next();
    } catch (error) {
        logger.error('Auth middleware error:', error.message);
        
        return res.status(401).json({
            success: false,
            message: error.message || 'Xác thực thất bại'
        });
    }
};

module.exports = authMiddleware;

