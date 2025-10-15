const logger = require('../utils/logger');

/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
    logger.error('Error occurred:', {
        message: err.message,
        stack: err.stack,
        url: req.originalUrl,
        method: req.method
    });
    
    // Default error
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Đã xảy ra lỗi trên server';
    
    // Xử lý các loại lỗi cụ thể
    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = 'Dữ liệu không hợp lệ';
    } else if (err.name === 'UnauthorizedError') {
        statusCode = 401;
        message = 'Không có quyền truy cập';
    } else if (err.code === '23505') { // PostgreSQL unique violation
        statusCode = 409;
        message = 'Dữ liệu đã tồn tại';
    } else if (err.code === '23503') { // PostgreSQL foreign key violation
        statusCode = 400;
        message = 'Dữ liệu tham chiếu không tồn tại';
    }
    
    // Response
    res.status(statusCode).json({
        success: false,
        message: message,
        ...(process.env.NODE_ENV === 'development' && { 
            error: err.message,
            stack: err.stack 
        })
    });
};

/**
 * 404 Not Found handler
 */
const notFoundHandler = (req, res, next) => {
    res.status(404).json({
        success: false,
        message: 'Không tìm thấy endpoint này'
    });
};

module.exports = {
    errorHandler,
    notFoundHandler
};

