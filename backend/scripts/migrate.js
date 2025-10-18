const { exec } = require('child_process');
require('dotenv').config({ path: require('path').resolve(process.cwd(), '.env') });

// Lấy các biến môi trường
const { DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_NAME } = process.env;

// Kiểm tra xem các biến cần thiết đã được định nghĩa chưa
if (!DB_USER || !DB_PASSWORD || !DB_HOST || !DB_PORT || !DB_NAME) {
    console.error('Lỗi: Một hoặc nhiều biến môi trường database (DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_NAME) chưa được thiết lập trong file .env.');
    process.exit(1);
}

// Tạo chuỗi DATABASE_URL
const DATABASE_URL = `postgres://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}`;

// Lấy các tham số truyền vào cho node-pg-migrate (vd: "up", "down")
const args = process.argv.slice(2).join(' ');

// Tạo câu lệnh hoàn chỉnh, chỉ định rõ đường dẫn thư mục migrations
const command = `cross-env DATABASE_URL=${DATABASE_URL} node-pg-migrate --migrations-dir database/migrations ${args}`;

console.log(`Đang chạy lệnh migration: node-pg-migrate --migrations-dir database/migrations ${args}`);

// Thực thi câu lệnh
const migrateProcess = exec(command);

// Hiển thị output của tiến trình
migrateProcess.stdout.pipe(process.stdout);
migrateProcess.stderr.pipe(process.stderr);

// Xử lý khi tiến trình kết thúc
migrateProcess.on('exit', (code) => {
    if (code !== 0) {
        console.error(`Lệnh миграции thất bại với mã lỗi ${code}`);
    } else {
        console.log('Lệnh миграции đã hoàn thành thành công.');
    }
    process.exit(code);
});
