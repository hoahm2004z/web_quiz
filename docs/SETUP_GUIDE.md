# 📚 Hướng dẫn Cài đặt Chi tiết

## Mục lục
1. [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
2. [Cài đặt PostgreSQL](#cài-đặt-postgresql)
3. [Cài đặt Backend](#cài-đặt-backend)
4. [Cài đặt Python TTS](#cài-đặt-python-tts)
5. [Cài đặt Frontend](#cài-đặt-frontend)
6. [Kiểm tra cài đặt](#kiểm-tra-cài-đặt)

## Yêu cầu hệ thống

### Phần mềm cần thiết
- **Node.js** >= 14.x ([Download](https://nodejs.org/))
- **Python** >= 3.8 ([Download](https://www.python.org/))
- **PostgreSQL** >= 12 ([Download](https://www.postgresql.org/))
- **Git** ([Download](https://git-scm.com/))

### Kiểm tra phiên bản
```bash
node --version    # v14.x trở lên
npm --version     # 6.x trở lên
python --version  # 3.8 trở lên
psql --version    # 12.x trở lên
```

## Cài đặt PostgreSQL

### Windows

1. Download PostgreSQL từ [trang chủ](https://www.postgresql.org/download/windows/)
2. Chạy installer và làm theo hướng dẫn
3. Ghi nhớ password của user `postgres`
4. Cài đặt pgAdmin (đi kèm với installer)

### Mac (sử dụng Homebrew)

```bash
brew install postgresql@14
brew services start postgresql@14
```

### Linux (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Tạo Database

```bash
# Đăng nhập vào PostgreSQL
psql -U postgres

# Tạo database
CREATE DATABASE quiz_app;

# Tạo user (tùy chọn)
CREATE USER quiz_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE quiz_app TO quiz_user;

# Thoát
\q
```

### Import Schema

```bash
# Di chuyển đến thư mục dự án
cd quiz-app

# Import từng migration file
psql -U postgres -d quiz_app -f backend/database/migrations/001_create_users.sql
psql -U postgres -d quiz_app -f backend/database/migrations/002_create_topics.sql
psql -U postgres -d quiz_app -f backend/database/migrations/003_create_questions.sql
psql -U postgres -d quiz_app -f backend/database/migrations/004_create_answers.sql
psql -U postgres -d quiz_app -f backend/database/migrations/005_create_quiz_sessions.sql
psql -U postgres -d quiz_app -f backend/database/migrations/006_create_user_answers.sql
psql -U postgres -d quiz_app -f backend/database/migrations/007_create_leaderboards.sql

# Import dữ liệu mẫu (tùy chọn)
psql -U postgres -d quiz_app -f backend/database/seeds/002_seed_topics.sql
```

### Kiểm tra Database

```bash
psql -U postgres -d quiz_app

# Liệt kê các bảng
\dt

# Kiểm tra cấu trúc bảng users
\d users

# Thoát
\q
```

## Cài đặt Backend

### 1. Cài đặt Dependencies

```bash
cd backend
npm install
```

### 2. Cấu hình Environment

```bash
# Copy file .env.example
cp .env.example .env

# Chỉnh sửa file .env với trình soạn thảo
# Windows: notepad .env
# Mac/Linux: nano .env hoặc vim .env
```

**Nội dung file `.env`:**
```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=quiz_app
DB_USER=postgres
DB_PASSWORD=your_password_here

# JWT
JWT_SECRET=your_super_secret_key_change_this_in_production
JWT_EXPIRE=24h

# Python TTS Service
TTS_SERVICE_URL=http://localhost:5000

# CORS
CORS_ORIGIN=http://localhost:8080
```

> ⚠️ **Quan trọng**: Đổi `JWT_SECRET` thành một chuỗi ngẫu nhiên mạnh!

### 3. Tạo thư mục uploads

```bash
# Từ thư mục backend
mkdir -p uploads/audio/questions
mkdir -p uploads/audio/answers
```

### 4. Khởi chạy Server

```bash
# Development mode (auto-reload)
npm run dev

# Production mode
npm start
```

**Kiểm tra:**
- Mở trình duyệt: `http://localhost:3000`
- Bạn sẽ thấy thông báo API đang chạy

## Cài đặt Python TTS

### 1. Tạo Virtual Environment

```bash
cd python-tts

# Windows
python -m venv venv
venv\Scripts\activate

# Mac/Linux
python3 -m venv venv
source venv/bin/activate
```

### 2. Cài đặt Dependencies

```bash
# Đảm bảo venv đã được activate (sẽ thấy (venv) ở đầu dòng)
pip install -r requirements.txt
```

### 3. Cấu hình Environment

```bash
# Copy file .env.example
cp .env.example .env
```

**Nội dung file `.env`:**
```env
FLASK_PORT=5000
FLASK_ENV=development
OUTPUT_DIR=./output
DEFAULT_VOICE=vi-VN-HoaiMyNeural
ALLOWED_ORIGINS=http://localhost:3000
```

### 4. Tạo thư mục output

```bash
mkdir -p output/questions
mkdir -p output/answers
```

### 5. Khởi chạy Service

```bash
python main.py
```

**Kiểm tra:**
- Mở trình duyệt: `http://localhost:5000/health`
- Bạn sẽ thấy: `{"success": true, "message": "TTS Service is running"}`

### 6. Test TTS

```bash
# Sử dụng curl hoặc Postman
curl -X POST http://localhost:5000/generate \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Xin chào, đây là test",
    "type": "question"
  }'
```

## Cài đặt Frontend

### Option 1: Sử dụng Python HTTP Server

```bash
cd frontend
python -m http.server 8080
```

### Option 2: Sử dụng Node.js serve

```bash
cd frontend
npx serve -p 8080
```

### Option 3: Sử dụng Live Server (VS Code)

1. Cài extension "Live Server" trong VS Code
2. Mở file `frontend/pages/index.html`
3. Click chuột phải → "Open with Live Server"

**Truy cập:**
- Mở trình duyệt: `http://localhost:8080/pages/index.html`

## Kiểm tra Cài đặt

### 1. Kiểm tra Backend

```bash
# Test health endpoint
curl http://localhost:3000/health

# Expected response:
# {"success":true,"message":"Server is running","timestamp":"..."}
```

### 2. Kiểm tra TTS Service

```bash
curl http://localhost:5000/health

# Expected response:
# {"success":true,"message":"TTS Service is running","voice":"vi-VN-HoaiMyNeural"}
```

### 3. Kiểm tra Database Connection

```bash
# Thử đăng ký user mới
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "123456",
    "role": "user"
  }'

# Expected response:
# {"success":true,"message":"Đăng ký thành công",...}
```

### 4. Test toàn bộ hệ thống

1. Mở `http://localhost:8080/pages/register.html`
2. Đăng ký tài khoản admin
3. Đăng nhập
4. Tạo chủ đề
5. Tạo câu hỏi với TTS
6. Kiểm tra file audio đã được tạo trong `python-tts/output/`

## Troubleshooting

### Lỗi: "Port already in use"

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

### Lỗi: "Cannot connect to database"

1. Kiểm tra PostgreSQL đang chạy:
   ```bash
   # Windows
   net start postgresql
   
   # Mac
   brew services start postgresql
   
   # Linux
   sudo systemctl start postgresql
   ```

2. Kiểm tra credentials trong `.env`
3. Test connection:
   ```bash
   psql -U postgres -d quiz_app
   ```

### Lỗi: "edge-tts not found"

```bash
# Activate venv trước
cd python-tts
source venv/bin/activate  # Mac/Linux
venv\Scripts\activate     # Windows

# Cài lại edge-tts
pip install edge-tts --upgrade
```

### Lỗi CORS trên Frontend

1. Kiểm tra `CORS_ORIGIN` trong backend `.env`
2. Đảm bảo frontend đang chạy đúng port (8080)
3. Restart backend sau khi đổi .env

## Next Steps

Sau khi cài đặt thành công:

1. Đọc [API Documentation](API_DOCUMENTATION.md)
2. Xem [User Guide](USER_GUIDE.md)
3. Tìm hiểu [Database Schema](DATABASE_SCHEMA.md)

---

**Chúc bạn cài đặt thành công! 🎉**

