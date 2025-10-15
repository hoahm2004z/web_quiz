/**
 * Script to setup topics table and seed initial data
 */

const pool = require('../config/database');

async function setupTopics() {
    try {
        console.log('🔧 Setting up topics table...\n');

        // Check if table exists
        const checkTable = await pool.query(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name = 'topics'
            );
        `);

        if (!checkTable.rows[0].exists) {
            console.log('❌ Table "topics" does not exist!');
            console.log('ℹ️  Please run migration files first:\n');
            console.log('   psql -U postgres -d quiz_app -p 5433 -f backend/database/migrations/002_create_topics.sql\n');
            process.exit(1);
        }

        console.log('✅ Table "topics" exists');

        // Check if there are any topics
        const countResult = await pool.query('SELECT COUNT(*) FROM topics');
        const count = parseInt(countResult.rows[0].count);

        console.log(`📊 Current topics count: ${count}\n`);

        if (count === 0) {
            console.log('📝 Seeding initial topics...\n');

            // Get admin user ID (first user with role admin)
            const adminResult = await pool.query(`
                SELECT id FROM users WHERE role = 'admin' LIMIT 1
            `);

            if (adminResult.rows.length === 0) {
                console.log('⚠️  No admin user found!');
                console.log('ℹ️  Topics will be created without created_by reference\n');
            }

            const adminId = adminResult.rows.length > 0 ? adminResult.rows[0].id : null;

            // Insert sample topics
            const topics = [
                { name: 'Toán học', description: 'Câu hỏi về toán học cơ bản và nâng cao' },
                { name: 'Tiếng Anh', description: 'Câu hỏi về ngữ pháp và từ vựng tiếng Anh' },
                { name: 'Lịch sử', description: 'Câu hỏi về lịch sử Việt Nam và thế giới' },
                { name: 'Địa lý', description: 'Câu hỏi về địa lý tự nhiên và kinh tế' },
                { name: 'Khoa học', description: 'Câu hỏi về vật lý, hóa học, sinh học' }
            ];

            for (const topic of topics) {
                await pool.query(`
                    INSERT INTO topics (name, description, created_by)
                    VALUES ($1, $2, $3)
                `, [topic.name, topic.description, adminId]);
                console.log(`   ✅ Created topic: ${topic.name}`);
            }

            console.log('\n🎉 Seeding completed successfully!\n');
        } else {
            console.log('ℹ️  Topics already exist. Skipping seed.\n');
        }

        // Display all topics
        const allTopics = await pool.query(`
            SELECT t.id, t.name, t.description, u.username as created_by
            FROM topics t
            LEFT JOIN users u ON t.created_by = u.id
            ORDER BY t.id
        `);

        console.log('📚 Current topics in database:');
        console.log('─'.repeat(60));
        allTopics.rows.forEach(topic => {
            console.log(`ID: ${topic.id} | ${topic.name}`);
            console.log(`   Description: ${topic.description || 'N/A'}`);
            console.log(`   Created by: ${topic.created_by || 'N/A'}`);
            console.log('─'.repeat(60));
        });

        console.log('\n✅ Setup completed successfully!');
        process.exit(0);

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error('\nDetails:', error);
        process.exit(1);
    }
}

setupTopics();

