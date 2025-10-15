const { Pool } = require('pg');
require('dotenv').config();

// Cấu hình kết nối PostgreSQL
const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'quiz_app',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    max: 20, // Số lượng kết nối tối đa
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

// Test kết nối
pool.on('connect', () => {
    console.log('✅ Đã kết nối tới PostgreSQL database');
});

pool.on('error', (err) => {
    console.error('❌ Lỗi kết nối database:', err);
    process.exit(-1);
});

// Helper function để query
const query = async (text, params) => {
    const start = Date.now();
    try {
        const res = await pool.query(text, params);
        const duration = Date.now() - start;
        console.log('Executed query', { text, duration, rows: res.rowCount });
        return res;
    } catch (error) {
        console.error('Database query error:', error);
        throw error;
    }
};

// Helper function để transaction
const getClient = async () => {
    const client = await pool.connect();
    const query = client.query;
    const release = client.release;
    
    // Set timeout
    const timeout = setTimeout(() => {
        console.error('Client has been checked out for more than 5 seconds!');
    }, 5000);
    
    // Monkey patch để clear timeout
    client.release = () => {
        clearTimeout(timeout);
        client.query = query;
        client.release = release;
        return release.apply(client);
    };
    
    return client;
};

module.exports = {
    pool,
    query,
    getClient
};

