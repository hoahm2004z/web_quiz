const logger = require('../utils/logger');

/**
 * Middleware kiểm tra quyền truy cập
 * @param {Array<string>} allowedRoles - Danh sách roles được phép
 */
const roleMiddleware = (allowedRoles) => {
    return (req, res, next) => {
        try {
            // Kiểm tra xem user đã được xác thực chưa
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'Chưa xác thực người dùng'
                });
            }
            
            // Kiểm tra role
            if (!allowedRoles.includes(req.user.role)) {
                logger.warning(`User ${req.user.username} tried to access restricted resource`);
                
                return res.status(403).json({
                    success: false,
                    message: 'Bạn không có quyền truy cập chức năng này'
                });
            }
            
            logger.debug(`User ${req.user.username} authorized with role ${req.user.role}`);
            
            next();
        } catch (error) {
            logger.error('Role middleware error:', error);
            
            return res.status(500).json({
                success: false,
                message: 'Lỗi khi kiểm tra quyền truy cập'
            });
        }
    };
};

module.exports = roleMiddleware;

