# 🐘 Hướng dẫn PostgreSQL cho Người Mới Bắt Đầu

Hướng dẫn từng bước cài đặt và kết nối PostgreSQL cho dự án Quiz App.

---

## 📚 Mục lục

1. [PostgreSQL là gì?](#postgresql-là-gì)
2. [Cài đặt PostgreSQL](#cài-đặt-postgresql)
3. [Làm quen với PostgreSQL](#làm-quen-với-postgresql)
4. [Tạo Database cho dự án](#tạo-database-cho-dự-án)
5. [Kết nối từ Node.js](#kết-nối-từ-nodejs)
6. [Test kết nối](#test-kết-nối)
7. [Troubleshooting](#troubleshooting)

---

## PostgreSQL là gì?

**PostgreSQL** (hay Postgres) là một hệ quản trị cơ sở dữ liệu quan hệ (RDBMS) - nơi lưu trữ dữ liệu của ứng dụng.

**Ví dụ đơn giản:**
- **Excel**: Lưu dữ liệu trong file `.xlsx`
- **PostgreSQL**: Lưu dữ liệu trong **database** (giống như một file Excel siêu mạnh)

**Trong dự án Quiz App:**
- Lưu thông tin user (username, password, email)
- Lưu câu hỏi và đáp án
- Lưu điểm số, bảng xếp hạng
- v.v...

---

## Cài đặt PostgreSQL

### 🪟 Windows

#### Bước 1: Download PostgreSQL

1. Vào trang: https://www.postgresql.org/download/windows/
2. Click "Download the installer"
3. Chọn phiên bản mới nhất (vd: PostgreSQL 16.x)
4. Download file `.exe`

#### Bước 2: Cài đặt

1. **Chạy file installer** vừa download
2. Click "Next" → "Next"
3. **Chọn thư mục cài đặt** (để mặc định cũng được)
4. **Chọn components** - Tick tất cả:
   - ✅ PostgreSQL Server
   - ✅ pgAdmin 4 (công cụ quản lý database bằng giao diện)
   - ✅ Stack Builder
   - ✅ Command Line Tools

5. **Chọn thư mục lưu data** (để mặc định)

6. **⚠️ QUAN TRỌNG - Đặt Password cho user `postgres`:**
   ```
   Ví dụ: 123456
   ```
   **GHI NHỚ PASSWORD NÀY!** Bạn sẽ cần dùng nó sau.

7. **Chọn Port**: Để mặc định `5432`

8. **Chọn Locale**: Để mặc định

9. Click "Next" → "Next" → "Finish"

#### Bước 3: Kiểm tra cài đặt

Mở **Command Prompt** (CMD):

```cmd
psql --version
```

Nếu hiển thị version (vd: `psql (PostgreSQL) 16.1`) → **Thành công!** ✅

---

### 🍎 macOS

#### Sử dụng Homebrew (Khuyên dùng)

```bash
# Cài Homebrew (nếu chưa có)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Cài PostgreSQL
brew install postgresql@16

# Khởi động PostgreSQL
brew services start postgresql@16

# Kiểm tra
psql --version
```

#### Hoặc download App

1. Vào: https://postgresapp.com/
2. Download Postgres.app
3. Kéo vào Applications
4. Mở app và click "Initialize"

---

### 🐧 Linux (Ubuntu/Debian)

```bash
# Update package list
sudo apt update

# Cài PostgreSQL
sudo apt install postgresql postgresql-contrib

# Khởi động service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Kiểm tra
psql --version
```

---

## Làm quen với PostgreSQL

### 1️⃣ Mở PostgreSQL Shell

#### Windows:
```cmd
psql -U postgres
```

Nhập password bạn đã đặt lúc cài đặt.

#### macOS/Linux:
```bash
sudo -u postgres psql
```

**Bạn sẽ thấy:**
```
psql (16.1)
Type "help" for help.

postgres=#
```

Đây là **PostgreSQL prompt** - nơi bạn gõ lệnh SQL.

### 2️⃣ Các lệnh cơ bản

```sql
-- Xem danh sách databases
\l

-- Xem danh sách users
\du

-- Thoát
\q
```

**Gõ thử để làm quen!**

---

## Tạo Database cho dự án

### Cách 1: Dùng Command Line (Terminal/CMD)

```bash
# Tạo database tên "quiz_app"
createdb -U postgres quiz_app
```

Nhập password khi được hỏi.

### Cách 2: Dùng psql

```bash
# Mở psql
psql -U postgres

# Tạo database
CREATE DATABASE quiz_app;

# Kiểm tra
\l

# Thoát
\q
```

### Cách 3: Dùng pgAdmin 4 (Giao diện đồ họa)

1. **Mở pgAdmin 4** từ Start Menu
2. Nhập **Master Password** (lần đầu tạo password mới)
3. Click vào **Servers** → **PostgreSQL 16**
4. Nhập password của user `postgres`
5. Click chuột phải vào **Databases** → **Create** → **Database**
6. Nhập tên: `quiz_app`
7. Click **Save**

**✅ Xong! Bạn đã có database `quiz_app`**

---

## Kết nối từ Node.js

### Bước 1: Hiểu cách Node.js kết nối PostgreSQL

```
Node.js App  ←→  pg (thư viện)  ←→  PostgreSQL Database
```

**Thư viện `pg`**: Giúp Node.js "nói chuyện" với PostgreSQL

### Bước 2: Cài đặt thư viện

```bash
cd backend
npm install pg
```

### Bước 3: Tạo file cấu hình kết nối

File đã có sẵn: `backend/config/database.js`

**Giải thích code:**

```javascript
const { Pool } = require('pg');

// Pool = Nhóm kết nối tới database
const pool = new Pool({
    host: 'localhost',      // Database ở đâu? → Máy tính này
    port: 5432,             // Cổng nào? → 5432 (mặc định)
    database: 'quiz_app',   // Database nào? → quiz_app
    user: 'postgres',       // User nào? → postgres
    password: '123456',     // Password? → Password bạn đặt lúc cài
});
```

### Bước 4: Cấu hình file .env

Tạo file `backend/.env`:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=quiz_app
DB_USER=postgres
DB_PASSWORD=123456           # ← Thay bằng password của bạn!

# Server
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=my_super_secret_key_123
JWT_EXPIRE=24h

# TTS
TTS_SERVICE_URL=http://localhost:5000

# CORS
CORS_ORIGIN=http://localhost:8080
```

**⚠️ QUAN TRỌNG:**
- Thay `DB_PASSWORD=123456` bằng password bạn đặt lúc cài PostgreSQL
- Không share file `.env` cho ai (chứa thông tin bảo mật)

---

## Test kết nối

### Cách 1: Chạy Backend

```bash
cd backend
npm run dev
```

**Nếu thấy:**
```
✅ Đã kết nối tới PostgreSQL database
🚀 Server đang chạy tại http://localhost:3000
```

→ **Kết nối thành công!** 🎉

**Nếu thấy lỗi:**
```
❌ Lỗi kết nối database: ...
```

→ Xem phần [Troubleshooting](#troubleshooting) bên dưới.

### Cách 2: Test script đơn giản

Tạo file `backend/test-db.js`:

```javascript
const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'quiz_app',
    user: 'postgres',
    password: '123456'  // ← Thay password của bạn
});

async function testConnection() {
    try {
        const result = await pool.query('SELECT NOW()');
        console.log('✅ Kết nối thành công!');
        console.log('Thời gian server:', result.rows[0].now);
        process.exit(0);
    } catch (error) {
        console.error('❌ Lỗi kết nối:', error.message);
        process.exit(1);
    }
}

testConnection();
```

Chạy:
```bash
node test-db.js
```

---

## Import Schema (Tạo bảng)

Sau khi kết nối thành công, cần tạo các **bảng** (tables) trong database.

### Hiểu về Migration Files

**Migration** = File SQL chứa lệnh tạo bảng

Trong dự án có sẵn các file:
```
backend/database/migrations/
├── 001_create_users.sql
├── 002_create_topics.sql
├── 003_create_questions.sql
├── 004_create_answers.sql
├── 005_create_quiz_sessions.sql
├── 006_create_user_answers.sql
├── 007_create_leaderboards.sql
└── 008_add_password_reset.sql
```

### Import từng file

#### Windows (CMD):

```cmd
cd backend\database\migrations

psql -U postgres -d quiz_app -f 001_create_users.sql
psql -U postgres -d quiz_app -f 002_create_topics.sql
psql -U postgres -d quiz_app -f 003_create_questions.sql
psql -U postgres -d quiz_app -f 004_create_answers.sql
psql -U postgres -d quiz_app -f 005_create_quiz_sessions.sql
psql -U postgres -d quiz_app -f 006_create_user_answers.sql
psql -U postgres -d quiz_app -f 007_create_leaderboards.sql
psql -U postgres -d quiz_app -f 008_add_password_reset.sql
```

#### macOS/Linux:

```bash
cd backend/database/migrations

psql -U postgres -d quiz_app -f 001_create_users.sql
psql -U postgres -d quiz_app -f 002_create_topics.sql
psql -U postgres -d quiz_app -f 003_create_questions.sql
psql -U postgres -d quiz_app -f 004_create_answers.sql
psql -U postgres -d quiz_app -f 005_create_quiz_sessions.sql
psql -U postgres -d quiz_app -f 006_create_user_answers.sql
psql -U postgres -d quiz_app -f 007_create_leaderboards.sql
psql -U postgres -d quiz_app -f 008_add_password_reset.sql
```

### Kiểm tra bảng đã được tạo

```bash
psql -U postgres -d quiz_app
```

Trong psql prompt:
```sql
-- Xem danh sách bảng
\dt

-- Sẽ thấy:
-- users
-- topics
-- questions
-- answers
-- quiz_sessions
-- user_answers
-- leaderboards
-- password_resets
```

**✅ Hoàn tất!** Database đã sẵn sàng.

---

## Import dữ liệu mẫu (Optional)

Để có dữ liệu test:

```bash
cd backend/database/seeds

psql -U postgres -d quiz_app -f 002_seed_topics.sql
```

Kiểm tra:
```sql
psql -U postgres -d quiz_app

SELECT * FROM topics;
```

Sẽ thấy các chủ đề mẫu: Toán học, Tiếng Anh, Lịch sử, v.v.

---

## Hiểu về cấu trúc Database

### Bảng `users` - Lưu người dùng

| Cột | Kiểu dữ liệu | Ý nghĩa |
|-----|--------------|---------|
| id | INTEGER | ID tự tăng |
| username | VARCHAR(50) | Tên đăng nhập |
| password | VARCHAR(255) | Mật khẩu đã hash |
| email | VARCHAR(100) | Email |
| role | VARCHAR(10) | Vai trò: admin/user |
| created_at | TIMESTAMP | Ngày tạo |

**Ví dụ dữ liệu:**
```
id | username | email           | role  
---+----------+-----------------+-------
1  | admin    | admin@quiz.com  | admin
2  | user1    | user1@quiz.com  | user
```

### Bảng `questions` - Lưu câu hỏi

| Cột | Ý nghĩa |
|-----|---------|
| id | ID câu hỏi |
| topic_id | Thuộc chủ đề nào? |
| question_text | Nội dung câu hỏi |
| question_audio_url | Link file âm thanh |
| difficulty | Độ khó: easy/medium/hard |
| points | Điểm số |
| time_limit | Thời gian (giây) |

### Mối quan hệ giữa các bảng

```
users (1) ──< questions (nhiều)
           "1 user tạo nhiều câu hỏi"

topics (1) ──< questions (nhiều)
            "1 chủ đề có nhiều câu hỏi"

questions (1) ──< answers (nhiều)
               "1 câu hỏi có nhiều đáp án"
```

---

## Troubleshooting

### ❌ Lỗi: "psql command not found"

**Nguyên nhân**: PostgreSQL chưa được thêm vào PATH

**Cách fix (Windows):**

1. Mở **Environment Variables**
2. Thêm vào PATH: `C:\Program Files\PostgreSQL\16\bin`
3. Restart CMD/Terminal

### ❌ Lỗi: "password authentication failed"

**Nguyên nhân**: Password sai

**Cách fix:**

1. Kiểm tra lại password trong file `.env`
2. Reset password PostgreSQL:

```bash
# Windows
psql -U postgres
\password postgres
# Nhập password mới
```

### ❌ Lỗi: "database does not exist"

**Nguyên nhân**: Chưa tạo database

**Cách fix:**

```bash
createdb -U postgres quiz_app
```

### ❌ Lỗi: "port 5432 already in use"

**Nguyên nhân**: PostgreSQL đã chạy rồi hoặc port bị chiếm

**Cách fix:**

**Windows:**
```cmd
netstat -ano | findstr :5432
taskkill /PID <PID> /F
```

**macOS/Linux:**
```bash
lsof -ti:5432 | xargs kill -9
```

### ❌ Lỗi: "could not connect to server"

**Nguyên nhân**: PostgreSQL service chưa chạy

**Cách fix:**

**Windows:**
```cmd
# Mở Services (Win + R → services.msc)
# Tìm "postgresql-x64-16"
# Click chuột phải → Start
```

**macOS:**
```bash
brew services start postgresql@16
```

**Linux:**
```bash
sudo systemctl start postgresql
```

---

## Sử dụng pgAdmin 4 (GUI)

### Mở pgAdmin 4

1. **Start Menu** → **pgAdmin 4**
2. Nhập **Master Password**
3. Click **Servers** → **PostgreSQL 16**

### Xem Database

1. Expand **Databases** → **quiz_app**
2. Click **Schemas** → **public** → **Tables**
3. Click chuột phải vào bảng → **View/Edit Data** → **All Rows**

### Chạy Query

1. Click chuột phải **quiz_app** → **Query Tool**
2. Gõ query:
   ```sql
   SELECT * FROM users;
   ```
3. Click **Execute** (icon tam giác)

---

## Tóm tắt các lệnh quan trọng

### Quản lý Database

```bash
# Tạo database
createdb -U postgres quiz_app

# Xóa database
dropdb -U postgres quiz_app

# Backup database
pg_dump -U postgres quiz_app > backup.sql

# Restore database
psql -U postgres quiz_app < backup.sql
```

### Kết nối psql

```bash
# Kết nối database
psql -U postgres -d quiz_app

# Kết nối với host/port khác
psql -h localhost -p 5432 -U postgres -d quiz_app
```

### Lệnh trong psql

```sql
\l              -- Liệt kê databases
\c quiz_app     -- Chuyển sang database quiz_app
\dt             -- Liệt kê tables
\d users        -- Xem cấu trúc bảng users
\du             -- Liệt kê users
\q              -- Thoát
```

### Query cơ bản

```sql
-- Xem dữ liệu
SELECT * FROM users;
SELECT * FROM topics;

-- Thêm dữ liệu
INSERT INTO topics (name, description) VALUES ('Khoa học', 'Câu hỏi về khoa học');

-- Sửa dữ liệu
UPDATE users SET email = 'newemail@example.com' WHERE id = 1;

-- Xóa dữ liệu
DELETE FROM topics WHERE id = 5;

-- Đếm số lượng
SELECT COUNT(*) FROM users;
```

---

## Checklist Setup

- [ ] Cài đặt PostgreSQL
- [ ] Ghi nhớ password user `postgres`
- [ ] Test command `psql --version`
- [ ] Tạo database `quiz_app`
- [ ] Cập nhật file `backend/.env` với password đúng
- [ ] Chạy tất cả migration files
- [ ] Test kết nối từ Node.js (`npm run dev`)
- [ ] (Optional) Import seed data
- [ ] Làm quen với pgAdmin 4

---

## Tài nguyên học thêm

📚 **PostgreSQL:**
- [PostgreSQL Tutorial](https://www.postgresqltutorial.com/)
- [Official Docs](https://www.postgresql.org/docs/)

📚 **SQL Cơ bản:**
- [W3Schools SQL](https://www.w3schools.com/sql/)
- [SQLBolt](https://sqlbolt.com/)

🎥 **Video (Tiếng Việt):**
- YouTube: "Học PostgreSQL cơ bản"
- YouTube: "Hướng dẫn SQL cho người mới"

---

## Bước tiếp theo

Sau khi setup PostgreSQL xong:

1. ✅ Chạy Backend: `cd backend && npm run dev`
2. ✅ Chạy Python TTS: `cd python-tts && python main.py`
3. ✅ Chạy Frontend: `cd frontend && python -m http.server 8080`
4. ✅ Mở browser: `http://localhost:8080/pages/index.html`
5. ✅ Đăng ký tài khoản và bắt đầu sử dụng!

---

**Chúc bạn thành công! 🎉**

Nếu gặp vấn đề, hãy kiểm tra lại từng bước trong phần Troubleshooting.

