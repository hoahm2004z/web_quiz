/**
 * Script để tạo user admin mặc định
 * Chạy: node scripts/seedAdmin.js
 */

const bcrypt = require('bcrypt');
const pool = require('../config/database');

async function seedAdmin() {
    try {
        console.log('🌱 Đang tạo user admin...\n');

        // Hash passwords
        const adminPassword = await bcrypt.hash('admin123', 10);
        const userPassword = await bcrypt.hash('123456', 10);

        // Insert admin user
        const adminResult = await pool.query(`
            INSERT INTO users (username, email, password, role)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (username) 
            DO UPDATE SET password = $3
            RETURNING id, username, email, role
        `, ['admin', 'admin@quiz.com', adminPassword, 'admin']);

        console.log('✅ Admin user created:');
        console.log(`   Username: admin`);
        console.log(`   Password: admin123`);
        console.log(`   Email: admin@quiz.com`);
        console.log(`   Role: admin\n`);

        // Insert sample users
        const user1Result = await pool.query(`
            INSERT INTO users (username, email, password, role)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (username) 
            DO UPDATE SET password = $3
            RETURNING id, username, email, role
        `, ['user1', 'user1@quiz.com', userPassword, 'user']);

        console.log('✅ Sample user created:');
        console.log(`   Username: user1`);
        console.log(`   Password: 123456`);
        console.log(`   Email: user1@quiz.com`);
        console.log(`   Role: user\n`);

        console.log('🎉 Seeding completed successfully!\n');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding data:', error.message);
        process.exit(1);
    }
}

seedAdmin();

