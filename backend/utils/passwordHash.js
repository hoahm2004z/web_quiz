const bcrypt = require('bcrypt');

// Số rounds để hash (càng cao càng an toàn nhưng chậm hơn)
const SALT_ROUNDS = 10;

/**
 * Hash password
 * @param {string} password - Password gốc
 * @returns {Promise<string>} - Password đã hash
 */
const hashPassword = async (password) => {
    try {
        const salt = await bcrypt.genSalt(SALT_ROUNDS);
        const hashedPassword = await bcrypt.hash(password, salt);
        return hashedPassword;
    } catch (error) {
        console.error('Lỗi khi hash password:', error);
        throw new Error('Không thể hash password');
    }
};

/**
 * So sánh password với hash
 * @param {string} password - Password gốc
 * @param {string} hashedPassword - Password đã hash
 * @returns {Promise<boolean>} - True nếu khớp
 */
const comparePassword = async (password, hashedPassword) => {
    try {
        const isMatch = await bcrypt.compare(password, hashedPassword);
        return isMatch;
    } catch (error) {
        console.error('Lỗi khi so sánh password:', error);
        throw new Error('Không thể xác thực password');
    }
};

module.exports = {
    hashPassword,
    comparePassword
};

