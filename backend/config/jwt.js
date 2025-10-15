require('dotenv').config();

module.exports = {
    secret: process.env.JWT_SECRET || 'your_super_secret_key_change_this',
    expiresIn: process.env.JWT_EXPIRE || '24h',
    
    // Options cho JWT
    signOptions: {
        expiresIn: process.env.JWT_EXPIRE || '24h',
        algorithm: 'HS256'
    },
    
    verifyOptions: {
        algorithms: ['HS256']
    }
};

