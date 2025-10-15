const { query } = require('../config/database');
const { hashPassword, comparePassword } = require('../utils/passwordHash');
const { generateToken } = require('../utils/tokenGenerator');
const logger = require('../utils/logger');

/**
 * Đăng ký người dùng mới
 */
const register = async (req, res, next) => {
    try {
        const { username, email, password, role = 'user' } = req.body;
        
        // Kiểm tra username đã tồn tại
        const userCheck = await query(
            'SELECT id FROM users WHERE username = $1 OR email = $2',
            [username, email]
        );
        
        if (userCheck.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Username hoặc email đã tồn tại'
            });
        }
        
        // Hash password
        const hashedPassword = await hashPassword(password);
        
        // Tạo user mới
        const result = await query(
            `INSERT INTO users (username, email, password, role) 
             VALUES ($1, $2, $3, $4) 
             RETURNING id, username, email, role, created_at`,
            [username, email, hashedPassword, role]
        );
        
        const newUser = result.rows[0];
        
        logger.success(`User registered: ${username}`);
        
        res.status(201).json({
            success: true,
            message: 'Đăng ký thành công',
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role
            }
        });
    } catch (error) {
        logger.error('Register error:', error);
        next(error);
    }
};

/**
 * Đăng nhập
 */
const login = async (req, res, next) => {
    try {
        const { username, password } = req.body;
        
        // Tìm user
        const result = await query(
            'SELECT * FROM users WHERE username = $1',
            [username]
        );
        
        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Username hoặc password không đúng'
            });
        }
        
        const user = result.rows[0];
        
        // Kiểm tra password
        const isPasswordValid = await comparePassword(password, user.password);
        
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Username hoặc password không đúng'
            });
        }
        
        // Tạo token
        const token = generateToken({
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role
        });
        
        logger.success(`User logged in: ${username}`);
        
        res.json({
            success: true,
            message: 'Đăng nhập thành công',
            token: token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        logger.error('Login error:', error);
        next(error);
    }
};

/**
 * Xác thực token
 */
const verify = async (req, res) => {
    try {
        // req.user đã được set bởi authMiddleware
        res.json({
            success: true,
            user: req.user
        });
    } catch (error) {
        logger.error('Verify error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi xác thực'
        });
    }
};

/**
 * Lấy thông tin profile
 */
const getProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;
        
        const result = await query(
            'SELECT id, username, email, role, created_at FROM users WHERE id = $1',
            [userId]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy người dùng'
            });
        }
        
        res.json({
            success: true,
            user: result.rows[0]
        });
    } catch (error) {
        logger.error('Get profile error:', error);
        next(error);
    }
};

module.exports = {
    register,
    login,
    verify,
    getProfile
};

